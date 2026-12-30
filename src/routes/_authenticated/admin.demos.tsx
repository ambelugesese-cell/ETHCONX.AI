import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { supabase } from "@/integrations/supabase/client";
import { DashboardShell } from "@/components/DashboardShell";
import { useAuth } from "@/hooks/use-auth";
import { Download, FileSpreadsheet, Search } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/demos")({
  component: AdminDemos,
});

type Status = "new" | "contacted" | "scheduled" | "completed";
type DemoRow = {
  id: string;
  full_name: string;
  organization_name: string;
  job_title: string | null;
  country: string | null;
  email: string;
  phone: string | null;
  organization_type: string | null;
  employees_range: string | null;
  interested_modules: string[] | null;
  preferred_demo_date: string | null;
  message: string | null;
  internal_notes: string | null;
  contacted_at: string | null;
  status: Status;
  created_at: string;
};

function AdminDemos() {
  const { user, role, loading } = useAuth();
  const [rows, setRows] = useState<DemoRow[]>([]);
  const [loadingRows, setLoadingRows] = useState(true);
  const [search, setSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [orgTypeFilter, setOrgTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<Status | "">("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && role !== "super_admin") return;
    if (role === "super_admin") load();
  }, [role, loading]);

  async function load() {
    setLoadingRows(true);
    const { data, error } = await supabase
      .from("demo_requests")
      .select("*")
      .order("created_at", { ascending: false });
    setLoadingRows(false);
    if (error) return toast.error(error.message);
    setRows((data ?? []) as DemoRow[]);
  }

  async function logAudit(action: string, entity_id: string, metadata: Record<string, string | number | boolean | null>) {
    if (!user) return;
    await supabase.from("audit_logs").insert({
      actor_id: user.id,
      action,
      entity: "demo_request",
      entity_id,
      metadata: metadata as never,
    });
  }

  async function updateStatus(id: string, status: Status) {
    const prev = rows.find((r) => r.id === id);
    const patch: { status: Status; contacted_at?: string } = { status };
    if (status === "contacted" && !prev?.contacted_at) patch.contacted_at = new Date().toISOString();
    const { error } = await supabase.from("demo_requests").update(patch).eq("id", id);
    if (error) return toast.error(error.message);
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } as DemoRow : x)));
    await logAudit("status_change", id, { from: prev?.status ?? null, to: status });
    toast.success("Status updated");
  }

  async function saveNotes(id: string, notes: string) {
    const { error } = await supabase.from("demo_requests").update({ internal_notes: notes }).eq("id", id);
    if (error) return toast.error(error.message);
    setRows((r) => r.map((x) => (x.id === id ? { ...x, internal_notes: notes } : x)));
    await logAudit("notes_updated", id, {});
    toast.success("Notes saved");
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (q && ![r.full_name, r.email, r.organization_name].some((v) => v.toLowerCase().includes(q))) return false;
      if (countryFilter && !(r.country ?? "").toLowerCase().includes(countryFilter.toLowerCase())) return false;
      if (orgTypeFilter && r.organization_type !== orgTypeFilter) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      if (fromDate && new Date(r.created_at) < new Date(fromDate)) return false;
      if (toDate && new Date(r.created_at) > new Date(toDate + "T23:59:59")) return false;
      return true;
    });
  }, [rows, search, countryFilter, orgTypeFilter, statusFilter, fromDate, toDate]);

  const orgTypes = useMemo(
    () => Array.from(new Set(rows.map((r) => r.organization_type).filter(Boolean) as string[])),
    [rows]
  );

  function buildRows() {
    return filtered.map((r) => ({
      Created: new Date(r.created_at).toISOString(),
      Name: r.full_name,
      Email: r.email,
      Organization: r.organization_name,
      "Job Title": r.job_title ?? "",
      Country: r.country ?? "",
      Phone: r.phone ?? "",
      "Org Type": r.organization_type ?? "",
      Employees: r.employees_range ?? "",
      Modules: (r.interested_modules ?? []).join("; "),
      "Preferred Date": r.preferred_demo_date ?? "",
      Status: r.status,
      "Contacted At": r.contacted_at ?? "",
      Message: (r.message ?? "").replace(/\n/g, " "),
    }));
  }

  function exportCsv() {
    const data = buildRows();
    const ws = XLSX.utils.json_to_sheet(data);
    const csv = XLSX.utils.sheet_to_csv(ws);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    download(blob, "csv");
  }

  function exportXlsx() {
    const data = buildRows();
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Demo Requests");
    const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" });
    download(new Blob([buf], { type: "application/octet-stream" }), "xlsx");
  }

  function download(blob: Blob, ext: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `etconx-demo-requests-${new Date().toISOString().slice(0, 10)}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!loading && role !== "super_admin") {
    return (
      <DashboardShell title="Access denied" subtitle="You need super admin permissions to view this page.">
        <p className="text-sm text-muted-foreground">If you should have access, contact an ETCONX administrator.</p>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="Demo requests" subtitle={`${rows.length} total · ${filtered.length} shown`}>
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card/60 p-4">
        <div className="flex-1 min-w-[200px]">
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Search</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, email, organization…"
              className="w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Country</label>
          <input value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)} placeholder="Filter…" className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Org type</label>
          <select value={orgTypeFilter} onChange={(e) => setOrgTypeFilter(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm">
            <option value="">All</option>
            {orgTypes.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Status</label>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as Status | "")} className="rounded-lg border border-border bg-background px-3 py-2 text-sm">
            <option value="">All</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">From</label>
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">To</label>
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm" />
        </div>
        <div className="ml-auto flex gap-2">
          <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-semibold hover:bg-accent">
            <Download className="h-4 w-4" /> CSV
          </button>
          <button onClick={exportXlsx} className="inline-flex items-center gap-2 rounded-lg bg-gradient-primary px-3 py-2 text-sm font-semibold text-primary-foreground shadow-gold hover:opacity-90">
            <FileSpreadsheet className="h-4 w-4" /> Excel
          </button>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card/60">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-background/40 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Organization</th>
              <th className="px-4 py-3">Country</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {loadingRows && <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Loading…</td></tr>}
            {!loadingRows && filtered.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">No requests.</td></tr>}
            {filtered.flatMap((r) => {
              const isExp = expandedId === r.id;
              const rows: React.ReactNode[] = [
                <tr key={r.id} className="cursor-pointer border-b border-border/60 last:border-0 hover:bg-background/40" onClick={() => setExpandedId(isExp ? null : r.id)}>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3 font-medium">{r.full_name}<div className="text-xs text-muted-foreground">{r.job_title}</div></td>
                  <td className="px-4 py-3">{r.organization_name}<div className="text-xs text-muted-foreground">{r.organization_type}</div></td>
                  <td className="px-4 py-3">{r.country}</td>
                  <td className="px-4 py-3"><a href={`mailto:${r.email}`} onClick={(e) => e.stopPropagation()} className="text-primary hover:underline">{r.email}</a></td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <select value={r.status} onChange={(e) => updateStatus(r.id, e.target.value as Status)} className="rounded-lg border border-border bg-background px-2 py-1 text-xs">
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="completed">Completed</option>
                    </select>
                  </td>
                </tr>,
              ];
              if (isExp) {
                rows.push(
                  <tr key={r.id + "-exp"} className="border-b border-border/60 bg-background/30">
                    <td colSpan={6} className="px-4 py-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2 text-sm">
                          <div><span className="text-muted-foreground">Phone:</span> {r.phone || "—"}</div>
                          <div><span className="text-muted-foreground">Employees:</span> {r.employees_range || "—"}</div>
                          <div><span className="text-muted-foreground">Preferred date:</span> {r.preferred_demo_date || "—"}</div>
                          <div><span className="text-muted-foreground">Modules:</span> {(r.interested_modules ?? []).join(", ") || "—"}</div>
                          <div><span className="text-muted-foreground">Message:</span><p className="mt-1 whitespace-pre-wrap rounded border border-border bg-background p-2 text-xs">{r.message || "—"}</p></div>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium text-muted-foreground">Internal notes</label>
                          <NotesEditor initial={r.internal_notes ?? ""} onSave={(v) => saveNotes(r.id, v)} />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              }
              return rows;
            })}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}

function NotesEditor({ initial, onSave }: { initial: string; onSave: (v: string) => void }) {
  const [value, setValue] = useState(initial);
  return (
    <div>
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={5}
        placeholder="Add internal notes…"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
      />
      <button
        onClick={() => onSave(value)}
        className="mt-2 rounded-lg bg-gradient-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-gold hover:opacity-90"
      >
        Save notes
      </button>
    </div>
  );
}

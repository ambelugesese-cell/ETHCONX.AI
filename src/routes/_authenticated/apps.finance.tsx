import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, Plus, Pencil, Trash2, Download, RefreshCw, Sparkles, Printer } from "lucide-react";
import { listProjects } from "@/lib/projects.functions";
import {
  listFinRows, upsertFinRow, deleteFinRow, finTransition, finSummary, generateForecast, computeTaxFiling,
  convertCurrency, financialReport, runErpSync, seedChartOfAccounts, askFinanceAi, FIN_ACTIONS, type FinTable,
} from "@/lib/finance.functions";

export const Route = createFileRoute("/_authenticated/apps/finance")({
  head: () => ({ meta: [
    { title: "ETCONX Finance — Construction Financial Management" },
    { name: "description", content: "Project accounting, budgets, forecasting, cash flow, invoices, payment certificates, tax and ERP integration." },
    { property: "og:title", content: "ETCONX Finance" },
    { property: "og:description", content: "Construction and infrastructure financial management." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: FinancePage,
});

type Row = Record<string, unknown>;
type Field = { key: string; label: string; type?: "text" | "number" | "date" | "textarea" | "select" | "bool"; options?: string[]; required?: boolean; table?: boolean };
const s = (v: unknown) => (v == null ? "" : String(v));
const money = (v: unknown) => Number(v ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 });
const PAGE = 25;

function toCsv(rows: Row[], cols: string[]) {
  const esc = (v: unknown) => `"${s(typeof v === "object" && v ? JSON.stringify(v) : v).replace(/"/g, '""')}"`;
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
}
function download(name: string, text: string, type = "text/csv") {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
}
function printTable(title: string, cols: string[], rows: Row[]) {
  const w = window.open("", "_blank"); if (!w) return;
  w.document.write(`<html><head><title>${title}</title><style>body{font-family:sans-serif;font-size:12px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:4px;text-align:left}</style></head><body><h2>${title}</h2><p>Generated ${new Date().toLocaleString()}</p><table><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr>${rows.map((r) => `<tr>${cols.map((c) => `<td>${s(r[c])}</td>`).join("")}</tr>`).join("")}</table></body></html>`);
  w.document.close(); w.print();
}
const statusColor = (st: string) => ["posted", "approved", "paid", "matched", "closed", "filed", "connected", "success", "certified"].includes(st) ? "default" : ["rejected", "exception", "reversed", "error", "failed"].includes(st) ? "destructive" : "secondary";

function useRows(table: FinTable, projectId: string) {
  const fn = useServerFn(listFinRows);
  return useQuery({ queryKey: ["fin", table, projectId], queryFn: () => fn({ data: { table, projectId } }) as Promise<Row[]>, enabled: !!projectId });
}

function Register({ table, projectId, title, fields, readOnly, rowActions, extra, filter }: {
  table: FinTable; projectId: string; title: string; fields: Field[]; readOnly?: boolean;
  rowActions?: (r: Row) => React.ReactNode; extra?: React.ReactNode; filter?: (r: Row) => boolean;
}) {
  const { data = [], isLoading } = useRows(table, projectId);
  const qc = useQueryClient();
  const inv = () => qc.invalidateQueries({ queryKey: ["fin"] });
  const upsert = useServerFn(upsertFinRow), del = useServerFn(deleteFinRow), tr = useServerFn(finTransition);
  const [q, setQ] = useState(""); const [st, setSt] = useState(""); const [sort, setSort] = useState(""); const [desc, setDesc] = useState(false); const [page, setPage] = useState(0);
  const [edit, setEdit] = useState<Row | null>(null);
  const statuses = [...new Set(data.map((r) => s(r.status)).filter(Boolean))];
  const rows = useMemo(() => {
    let r = data.filter((x) => (filter ? filter(x) : true)).filter((x) => !st || x.status === st).filter((x) => !q || JSON.stringify(x).toLowerCase().includes(q.toLowerCase()));
    if (sort) r = [...r].sort((a, b) => (desc ? -1 : 1) * s(a[sort]).localeCompare(s(b[sort]), undefined, { numeric: true }));
    return r;
  }, [data, q, st, sort, desc, filter]);
  const save = useMutation({ mutationFn: (row: Row) => upsert({ data: { table, projectId, row } }), onSuccess: () => { toast.success("Saved"); setEdit(null); inv(); }, onError: (e) => toast.error((e as Error).message) });
  const remove = useMutation({ mutationFn: (id: string) => del({ data: { table, projectId, id } }), onSuccess: () => { toast.success("Deleted"); inv(); }, onError: (e) => toast.error((e as Error).message) });
  const act = useMutation({ mutationFn: (v: { id: string; action: string; amount?: number }) => tr({ data: { table, projectId, ...v } }), onSuccess: (r) => { toast.success(r.message); inv(); }, onError: (e) => toast.error((e as Error).message) });
  const cols = fields.filter((f) => f.table !== false);
  const actions = FIN_ACTIONS[table] ?? [];
  const pageRows = rows.slice(page * PAGE, page * PAGE + PAGE);
  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle className="text-base">{title} <span className="text-sm font-normal text-muted-foreground">({rows.length})</span></CardTitle>
        <div className="flex flex-wrap gap-2">
          <Input placeholder="Search…" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} className="h-8 w-44" />
          {statuses.length > 0 && <select className="h-8 rounded-md border border-input bg-background px-2 text-sm" value={st} onChange={(e) => setSt(e.target.value)}><option value="">All statuses</option>{statuses.map((x) => <option key={x}>{x}</option>)}</select>}
          {extra}
          <Button size="sm" variant="outline" onClick={() => download(`${table}.csv`, toCsv(rows, ["id", ...fields.map((f) => f.key), "status", "created_at"]))}><Download className="mr-1 h-3.5 w-3.5" />CSV</Button>
          <Button size="sm" variant="outline" onClick={() => printTable(title, cols.map((c) => c.key), rows)}><Printer className="mr-1 h-3.5 w-3.5" />PDF</Button>
          {!readOnly && <Button size="sm" onClick={() => setEdit(Object.fromEntries(fields.map((f) => [f.key, f.type === "bool" ? true : f.options?.[0] ?? ""])))}><Plus className="mr-1 h-3.5 w-3.5" />New</Button>}
        </div>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border text-left text-xs text-muted-foreground">
            {cols.map((f) => <th key={f.key} className="cursor-pointer whitespace-nowrap p-2" onClick={() => { setDesc(sort === f.key ? !desc : false); setSort(f.key); }}>{f.label}{sort === f.key ? (desc ? " ↓" : " ↑") : ""}</th>)}
            {data.some((r) => r.status) && <th className="p-2">Status</th>}<th className="p-2" />
          </tr></thead>
          <tbody>
            {pageRows.map((r) => (
              <tr key={s(r.id)} className="border-b border-border/50">
                {cols.map((f) => <td key={f.key} className="max-w-52 truncate p-2">{f.type === "number" ? money(r[f.key]) : f.type === "bool" ? (r[f.key] ? "Yes" : "No") : s(r[f.key]) || "—"}</td>)}
                {data.some((x) => x.status) && <td className="p-2"><Badge variant={statusColor(s(r.status))}>{s(r.status) || "—"}</Badge></td>}
                <td className="whitespace-nowrap p-2 text-right">
                  {actions.filter((a) => a.from.includes(s(r.status))).map((a) => (
                    <Button key={a.action} size="sm" variant="outline" className="mr-1 h-7 px-2 text-xs capitalize" disabled={act.isPending} onClick={() => {
                      if (a.action === "pay" && table === "fin_invoices") { const v = prompt("Payment amount (blank = full outstanding)"); if (v === null) return; act.mutate({ id: s(r.id), action: a.action, amount: v ? Number(v) : undefined }); }
                      else if (["reverse", "reject", "close"].includes(a.action) && !confirm(`Confirm ${a.action}?`)) return;
                      else act.mutate({ id: s(r.id), action: a.action });
                    }}>{a.action}</Button>
                  ))}
                  {rowActions?.(r)}
                  {!readOnly && <><Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEdit(r)}><Pencil className="h-3.5 w-3.5" /></Button>
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => confirm("Delete this record?") && remove.mutate(s(r.id))}><Trash2 className="h-3.5 w-3.5" /></Button></>}
                </td>
              </tr>
            ))}
            {!isLoading && rows.length === 0 && <tr><td colSpan={cols.length + 2} className="p-6 text-center text-muted-foreground">No records yet.</td></tr>}
            {isLoading && <tr><td colSpan={cols.length + 2} className="p-6 text-center text-muted-foreground">Loading…</td></tr>}
          </tbody>
        </table>
        {rows.length > PAGE && <div className="mt-3 flex items-center justify-end gap-2 text-xs">
          <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Prev</Button>
          <span>Page {page + 1} / {Math.ceil(rows.length / PAGE)}</span>
          <Button size="sm" variant="outline" disabled={(page + 1) * PAGE >= rows.length} onClick={() => setPage(page + 1)}>Next</Button></div>}
      </CardContent>
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>{edit?.id ? "Edit" : "New"} — {title}</DialogTitle></DialogHeader>
          {edit && <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => {
            e.preventDefault();
            for (const f of fields) if (f.required && !s(edit[f.key])) return toast.error(`${f.label} is required`);
            const row: Row = { ...edit };
            for (const f of fields) if (f.type === "number" && s(row[f.key]) !== "") { const v = Number(row[f.key]); if (Number.isNaN(v)) return toast.error(`${f.label} must be a number`); row[f.key] = v; }
            save.mutate(row);
          }}>
            {fields.map((f) => <label key={f.key} className={`text-xs ${f.type === "textarea" ? "sm:col-span-2" : ""}`}>
              <span className="mb-1 block text-muted-foreground">{f.label}{f.required && " *"}</span>
              {f.type === "textarea" ? <Textarea value={s(edit[f.key])} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} />
                : f.type === "bool" ? <input type="checkbox" checked={!!edit[f.key]} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.checked })} />
                : f.type === "select" ? <select className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm" value={s(edit[f.key])} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
                : <Input type={f.type === "date" ? "date" : f.type === "number" ? "number" : "text"} step="any" value={s(edit[f.key])} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} />}
            </label>)}
            <div className="sm:col-span-2 flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setEdit(null)}>Cancel</Button><Button type="submit" disabled={save.isPending}>Save</Button></div>
          </form>}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

const CUR = ["USD", "EUR", "GBP", "ETB", "KES", "NGN", "ZAR", "XOF", "EGP", "MAD", "GHS", "TZS", "UGX", "RWF", "AED", "SAR", "CNY", "INR"];

function Kpi({ label, value, tone }: { label: string; value: string; tone?: "bad" | "warn" | "ok" }) {
  return <div className="rounded-xl border border-border bg-card/40 p-4"><p className="text-xs text-muted-foreground">{label}</p>
    <p className={`mt-1 font-display text-xl font-bold ${tone === "bad" ? "text-destructive" : tone === "warn" ? "text-primary" : ""}`}>{value}</p></div>;
}

function CommandCenter({ projectId }: { projectId: string }) {
  const fn = useServerFn(finSummary);
  const { data: d, refetch, isFetching } = useQuery({ queryKey: ["fin", "summary", projectId], queryFn: () => fn({ data: { projectId } }) });
  if (!d) return <p className="text-sm text-muted-foreground">Loading…</p>;
  const max = Math.max(1, ...d.cashSeries.flatMap((c: Row) => [Number(c.inPlan), Number(c.outPlan), Number(c.inAct), Number(c.outAct)]));
  return <div className="space-y-6">
    <div className="flex justify-end"><Button size="sm" variant="outline" onClick={() => refetch()}><RefreshCw className={`mr-1 h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />Refresh</Button></div>
    {d.alerts.length > 0 && <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm"><p className="font-semibold">Financial compliance alerts</p><ul className="ml-4 list-disc">{d.alerts.map((a: string) => <li key={a}>{a}</li>)}</ul></div>}
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <Kpi label="Total budget" value={money(d.totalBudget)} /><Kpi label="Approved budget" value={money(d.approvedBudget)} />
      <Kpi label="Committed (POs)" value={money(d.committed)} /><Kpi label="Actual cost" value={money(d.actual)} />
      <Kpi label="Forecast EAC" value={money(d.eac)} /><Kpi label="Budget variance" value={money(d.variance)} tone={d.variance < 0 ? "bad" : "ok"} />
      <Kpi label="Accounts payable" value={money(d.ap)} /><Kpi label="Accounts receivable" value={money(d.ar)} />
      <Kpi label="Cash position" value={money(d.cash)} tone={d.cash < 0 ? "bad" : "ok"} /><Kpi label="Pending invoices" value={String(d.pendingInvoices)} />
      <Kpi label="Pending certificates" value={String(d.pendingCerts)} /><Kpi label="Retention balance" value={money(d.retention)} />
      <Kpi label="Advance balance" value={money(d.advance)} /><Kpi label="Tax liability" value={money(d.taxLiability)} />
      <Kpi label="Profit / margin" value={`${money(d.profit)} · ${d.margin}%`} tone={d.profit < 0 ? "bad" : "ok"} />
      <Kpi label="Cost overrun risk" value={d.overrunRisk} tone={d.overrunRisk === "high" ? "bad" : d.overrunRisk === "medium" ? "warn" : "ok"} />
      <Kpi label="Cash flow risk" value={d.cashRisk} tone={d.cashRisk === "high" ? "bad" : d.cashRisk === "medium" ? "warn" : "ok"} />
      <Kpi label="ERP connections" value={d.erp.length ? d.erp.map((e: Row) => `${s(e.name)}: ${s(e.status)}`).join(", ") : "none"} />
    </div>
    <Card><CardHeader><CardTitle className="text-base">Cash flow — planned vs actual</CardTitle></CardHeader><CardContent>
      {d.cashSeries.length === 0 ? <p className="text-sm text-muted-foreground">Add cash flow lines or record payments to see the curve.</p> :
      <div className="flex h-48 items-end gap-3 overflow-x-auto">{d.cashSeries.map((c: Row) => <div key={s(c.month)} className="flex flex-col items-center gap-1">
        <div className="flex h-40 items-end gap-0.5">
          {(["inPlan", "inAct", "outPlan", "outAct"] as const).map((k, i) => <div key={k} title={`${k}: ${money(c[k])}`} className={`w-3 rounded-t ${i < 2 ? "bg-primary" : "bg-destructive"} ${i % 2 === 0 ? "opacity-40" : ""}`} style={{ height: `${(Number(c[k]) / max) * 100}%` }} />)}
        </div><span className="text-[10px] text-muted-foreground">{s(c.month)}</span></div>)}</div>}
      <p className="mt-2 text-xs text-muted-foreground">Light = planned, solid = actual. Gold = inflow, red = outflow.</p>
    </CardContent></Card>
  </div>;
}

function Reports({ projectId }: { projectId: string }) {
  const fn = useServerFn(financialReport);
  const [kind, setKind] = useState<"trial_balance" | "income" | "budget_vs_actual" | "aged_ap" | "aged_ar" | "retention">("trial_balance");
  const m = useMutation({ mutationFn: () => fn({ data: { projectId, kind } }), onError: (e) => toast.error((e as Error).message) });
  const r = m.data as { columns: string[]; rows: Row[] } | undefined;
  return <Card><CardHeader className="flex flex-row flex-wrap items-center gap-2"><CardTitle className="mr-auto text-base">Financial reports</CardTitle>
    <select className="h-8 rounded-md border border-input bg-background px-2 text-sm" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
      <option value="trial_balance">Trial balance</option><option value="income">Project income statement</option><option value="budget_vs_actual">Budget vs actual</option>
      <option value="aged_ap">Aged payables</option><option value="aged_ar">Aged receivables</option><option value="retention">Retention register</option></select>
    <Button size="sm" onClick={() => m.mutate()} disabled={m.isPending}>Run</Button>
    {r && <><Button size="sm" variant="outline" onClick={() => download(`${kind}.csv`, toCsv(r.rows, r.columns))}>CSV</Button><Button size="sm" variant="outline" onClick={() => printTable(kind, r.columns, r.rows)}>PDF</Button></>}
  </CardHeader><CardContent className="overflow-x-auto">
    {!r ? <p className="text-sm text-muted-foreground">Choose a report and click Run. Reports use posted ledger entries only.</p> :
    <table className="w-full text-sm"><thead><tr className="border-b text-left text-xs text-muted-foreground">{r.columns.map((c) => <th key={c} className="p-2">{c}</th>)}</tr></thead>
      <tbody>{r.rows.map((x, i) => <tr key={i} className="border-b border-border/50">{r.columns.map((c) => <td key={c} className="p-2">{typeof x[c] === "number" ? money(x[c]) : s(x[c])}</td>)}</tr>)}
      {r.rows.length === 0 && <tr><td className="p-4 text-muted-foreground" colSpan={r.columns.length}>No data.</td></tr>}</tbody></table>}
  </CardContent></Card>;
}

function FinancePage() {
  const lp = useServerFn(listProjects);
  const { data: projects = [] } = useQuery({ queryKey: ["projects-list"], queryFn: () => lp() as Promise<Row[]> });
  const [projectId, setProjectId] = useState("");
  useEffect(() => { if (!projectId && projects.length) setProjectId(s(projects[0].id)); }, [projects, projectId]);
  const qc = useQueryClient(); const inv = () => qc.invalidateQueries({ queryKey: ["fin"] });
  const seed = useServerFn(seedChartOfAccounts), gen = useServerFn(generateForecast), tax = useServerFn(computeTaxFiling), conv = useServerFn(convertCurrency), erp = useServerFn(runErpSync), ai = useServerFn(askFinanceAi);
  const run = (p: Promise<unknown>, ok: string) => p.then(() => { toast.success(ok); inv(); }).catch((e) => toast.error((e as Error).message));
  const [fx, setFx] = useState({ from: "USD", to: "ETB", amount: "1000" }); const [fxRes, setFxRes] = useState("");
  const [taxP, setTaxP] = useState({ start: "", end: "" });
  const [question, setQuestion] = useState(""); const askM = useMutation({ mutationFn: (q: string) => ai({ data: { projectId, question: q } }), onError: (e) => toast.error((e as Error).message) });
  const { data: budgets = [] } = useRows("fin_budgets", projectId);

  return <DashboardShell title="ETCONX Finance" subtitle="Construction financial management — accounting, budgets, cash, invoices, certification, tax and ERP.">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <Link to="/apps" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> All super apps</Link>
      <label className="text-sm">Project:{" "}
        <select className="h-9 rounded-md border border-input bg-background px-2 text-sm" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
          {projects.length === 0 && <option value="">No projects — create one in ETCONX Projects</option>}
          {projects.map((p) => <option key={s(p.id)} value={s(p.id)}>{s(p.name)} {p.country ? `· ${s(p.country)}` : ""}</option>)}
        </select></label>
    </div>
    {!projectId ? <p className="text-sm text-muted-foreground">Create a project in ETCONX Projects first, then return here.</p> :
    <Tabs defaultValue="command">
      <TabsList className="mb-4 flex h-auto flex-wrap justify-start">
        {[["command", "Command Center"], ["accounting", "Project Accounting"], ["budget", "Budgets"], ["forecast", "Cost Forecasting"], ["cash", "Cash Flow"], ["invoices", "Invoices"], ["certs", "Payment Certification"], ["reports", "Financial Reporting"], ["fx", "Multi-Currency"], ["tax", "Tax Compliance"], ["erp", "ERP Integration"], ["audit", "Audit Trail"], ["ai", "AI Finance"]].map(([v, l]) => <TabsTrigger key={v} value={v}>{l}</TabsTrigger>)}
      </TabsList>
      <TabsContent value="command"><CommandCenter projectId={projectId} /></TabsContent>
      <TabsContent value="accounting" className="space-y-6">
        <Register table="fin_accounts" projectId={projectId} title="Chart of accounts" extra={<Button size="sm" variant="outline" onClick={() => run(seed({ data: { projectId } }), "Standard accounts added")}>Load standard chart</Button>} fields={[
          { key: "code", label: "Code", required: true }, { key: "name", label: "Name", required: true }, { key: "account_type", label: "Type", type: "select", options: ["expense", "revenue", "asset", "liability", "equity"] },
          { key: "cost_code", label: "Cost code" }, { key: "cost_center", label: "Cost center" }, { key: "category", label: "Category" }, { key: "wbs", label: "WBS" }, { key: "work_package", label: "Work package", table: false }, { key: "active", label: "Active", type: "bool" }]} />
        <Register table="fin_periods" projectId={projectId} title="Financial periods (month-end / year-end close)" fields={[
          { key: "name", label: "Name", required: true }, { key: "start_date", label: "Start", type: "date", required: true }, { key: "end_date", label: "End", type: "date", required: true }, { key: "fiscal_year", label: "Fiscal year", type: "number" }]} />
        <Register table="fin_journal_entries" projectId={projectId} title="General ledger — journal entries" fields={[
          { key: "txn_no", label: "Txn ID", table: true }, { key: "txn_date", label: "Date", type: "date", required: true },
          { key: "txn_type", label: "Type", type: "select", options: ["actual", "accrual", "commitment", "adjustment", "retention", "advance", "advance_recovery", "variation", "reclassification"] },
          { key: "ledger", label: "Ledger", type: "select", options: ["GL", "AP", "AR"] }, { key: "account_code", label: "Account", required: true }, { key: "cost_code", label: "Cost code" }, { key: "wbs", label: "WBS" },
          { key: "contract_ref", label: "Contract", table: false }, { key: "party", label: "Supplier / client" }, { key: "debit", label: "Debit", type: "number" }, { key: "credit", label: "Credit", type: "number" },
          { key: "currency", label: "Currency", type: "select", options: CUR }, { key: "fx_rate", label: "FX rate to base", type: "number", table: false }, { key: "tax", label: "Tax", type: "number", table: false },
          { key: "description", label: "Description", type: "textarea" }]} />
      </TabsContent>
      <TabsContent value="budget" className="space-y-6">
        <Register table="fin_budgets" projectId={projectId} title="Budget lines" fields={[
          { key: "cost_code", label: "Cost code", required: true }, { key: "name", label: "Name", required: true }, { key: "category", label: "Category" }, { key: "wbs", label: "WBS" },
          { key: "original_budget", label: "Original", type: "number" }, { key: "approved_changes", label: "Approved changes", type: "number" }, { key: "transfers", label: "Transfers", type: "number" },
          { key: "contingency", label: "Contingency", type: "number" }, { key: "currency", label: "Currency", type: "select", options: CUR }, { key: "version", label: "Version", type: "number", table: false }, { key: "notes", label: "Notes", type: "textarea", table: false }]} />
        <Card><CardContent className="pt-4 text-xs text-muted-foreground">Budget IDs for transfers: {budgets.map((b) => `${s(b.cost_code)} = ${s(b.id)}`).join(" · ") || "none yet"}</CardContent></Card>
        <Register table="fin_budget_transfers" projectId={projectId} title="Budget transfers (approval moves funds between lines)" fields={[
          { key: "from_budget_id", label: "From budget ID" }, { key: "to_budget_id", label: "To budget ID" }, { key: "amount", label: "Amount", type: "number", required: true }, { key: "reason", label: "Reason", type: "textarea" }]} />
      </TabsContent>
      <TabsContent value="forecast">
        <Register table="fin_forecasts" projectId={projectId} title="Cost forecasts (EAC / ETC / VAC)" extra={<Button size="sm" variant="outline" onClick={() => run(gen({ data: { projectId } }), "Forecast generated from ledger + CPI")}>Generate from actuals</Button>} fields={[
          { key: "forecast_date", label: "Date", type: "date" }, { key: "cost_code", label: "Cost code" }, { key: "method", label: "Method", type: "select", options: ["manual", "cpi", "cpi_spi", "bottom_up"] },
          { key: "bac", label: "BAC", type: "number" }, { key: "actual_to_date", label: "Actual", type: "number" }, { key: "etc", label: "ETC", type: "number" }, { key: "eac", label: "EAC", type: "number" }, { key: "vac", label: "VAC", type: "number" },
          { key: "confidence", label: "Confidence", type: "select", options: ["high", "medium", "low"] }, { key: "notes", label: "Notes", type: "textarea", table: false }]} />
      </TabsContent>
      <TabsContent value="cash">
        <Register table="fin_cashflow" projectId={projectId} title="Cash flow plan & actuals" fields={[
          { key: "period_month", label: "Month", type: "date", required: true }, { key: "flow_type", label: "Flow", type: "select", options: ["outflow", "inflow"] }, { key: "category", label: "Category" },
          { key: "planned", label: "Planned", type: "number" }, { key: "forecast", label: "Forecast", type: "number" }, { key: "actual", label: "Actual", type: "number" }, { key: "currency", label: "Currency", type: "select", options: CUR }, { key: "source", label: "Source", table: true }]} />
      </TabsContent>
      <TabsContent value="invoices">
        <Register table="fin_invoices" projectId={projectId} title="Invoices — receive → verify → 3-way match → approve → pay" fields={[
          { key: "invoice_no", label: "Invoice #", required: true }, { key: "direction", label: "Direction", type: "select", options: ["payable", "receivable"] }, { key: "party", label: "Supplier / client", required: true },
          { key: "po_number", label: "PO #" }, { key: "contract_ref", label: "Contract", table: false }, { key: "cost_code", label: "Cost code", table: false }, { key: "account_code", label: "Account", table: false },
          { key: "invoice_date", label: "Date", type: "date" }, { key: "due_date", label: "Due", type: "date" }, { key: "currency", label: "Currency", type: "select", options: CUR }, { key: "fx_rate", label: "FX rate", type: "number", table: false },
          { key: "net_amount", label: "Net", type: "number" }, { key: "tax_code", label: "Tax code", table: false }, { key: "tax_amount", label: "Tax", type: "number" }, { key: "withholding", label: "WHT", type: "number", table: false }, { key: "retention", label: "Retention", type: "number", table: false },
          { key: "total_amount", label: "Total", type: "number" }, { key: "paid_amount", label: "Paid", type: "number" }, { key: "match_status", label: "Match" }, { key: "description", label: "Description", type: "textarea", table: false }]} />
      </TabsContent>
      <TabsContent value="certs">
        <Register table="fin_payment_certificates" projectId={projectId} title="Interim payment certificates — submit → certify → approve (creates payable) → pay" fields={[
          { key: "cert_no", label: "IPC #" }, { key: "contractor", label: "Contractor", required: true }, { key: "contract_ref", label: "Contract" }, { key: "period_end", label: "Period end", type: "date" },
          { key: "currency", label: "Currency", type: "select", options: CUR }, { key: "gross_work_done", label: "Gross work done (cum.)", type: "number" }, { key: "variations", label: "Variations", type: "number", table: false },
          { key: "materials_on_site", label: "Materials on site", type: "number", table: false }, { key: "previously_certified", label: "Previously certified", type: "number", table: false },
          { key: "retention_pct", label: "Retention %", type: "number", table: false }, { key: "retention_amount", label: "Retention", type: "number" }, { key: "advance_recovery", label: "Advance recovery", type: "number", table: false },
          { key: "other_deductions", label: "Other deductions", type: "number", table: false }, { key: "tax_pct", label: "Tax %", type: "number", table: false }, { key: "net_payable", label: "Net payable", type: "number" }, { key: "notes", label: "Notes", type: "textarea", table: false }]} />
      </TabsContent>
      <TabsContent value="reports"><Reports projectId={projectId} /></TabsContent>
      <TabsContent value="fx" className="space-y-6">
        <Card><CardHeader><CardTitle className="text-base">Currency converter</CardTitle></CardHeader><CardContent className="flex flex-wrap items-end gap-2">
          <select className="h-9 rounded-md border border-input bg-background px-2" value={fx.from} onChange={(e) => setFx({ ...fx, from: e.target.value })}>{CUR.map((c) => <option key={c}>{c}</option>)}</select>→
          <select className="h-9 rounded-md border border-input bg-background px-2" value={fx.to} onChange={(e) => setFx({ ...fx, to: e.target.value })}>{CUR.map((c) => <option key={c}>{c}</option>)}</select>
          <Input className="w-32" type="number" value={fx.amount} onChange={(e) => setFx({ ...fx, amount: e.target.value })} />
          <Button size="sm" onClick={() => conv({ data: { projectId, from: fx.from, to: fx.to, amount: Number(fx.amount) } }).then((r) => setFxRes(`${money(r.result)} ${fx.to} @ ${r.rate.toFixed(6)}${r.date ? ` (${r.date})` : ""}`)).catch((e) => toast.error((e as Error).message))}>Convert</Button>
          {fxRes && <span className="text-sm font-semibold">{fxRes}</span>}
        </CardContent></Card>
        <Register table="fin_fx_rates" projectId={projectId} title="Exchange rates" fields={[
          { key: "from_currency", label: "From", type: "select", options: CUR }, { key: "to_currency", label: "To", type: "select", options: CUR }, { key: "rate", label: "Rate", type: "number", required: true }, { key: "rate_date", label: "Date", type: "date" }, { key: "source", label: "Source" }]} />
      </TabsContent>
      <TabsContent value="tax" className="space-y-6">
        <Register table="fin_tax_codes" projectId={projectId} title="Tax codes" fields={[
          { key: "code", label: "Code", required: true }, { key: "name", label: "Name", required: true }, { key: "tax_type", label: "Type", type: "select", options: ["VAT", "WHT", "GST", "Sales tax", "Excise", "Stamp duty"] }, { key: "jurisdiction", label: "Jurisdiction" }, { key: "rate", label: "Rate %", type: "number" }, { key: "active", label: "Active", type: "bool" }]} />
        <Register table="fin_tax_filings" projectId={projectId} title="Tax returns" extra={<>
          <Input type="date" className="h-8 w-36" value={taxP.start} onChange={(e) => setTaxP({ ...taxP, start: e.target.value })} />
          <Input type="date" className="h-8 w-36" value={taxP.end} onChange={(e) => setTaxP({ ...taxP, end: e.target.value })} />
          <Button size="sm" variant="outline" disabled={!taxP.start || !taxP.end} onClick={() => run(tax({ data: { projectId, ...taxP } }), "Tax return computed from approved invoices")}>Compute return</Button></>} fields={[
          { key: "period_start", label: "From", type: "date", required: true }, { key: "period_end", label: "To", type: "date", required: true }, { key: "jurisdiction", label: "Jurisdiction" },
          { key: "output_tax", label: "Output tax", type: "number" }, { key: "input_tax", label: "Input tax", type: "number" }, { key: "withholding", label: "WHT", type: "number" }, { key: "net_payable", label: "Net payable", type: "number" }, { key: "due_date", label: "Due", type: "date" }, { key: "reference", label: "Reference" }]} />
      </TabsContent>
      <TabsContent value="erp" className="space-y-6">
        <Register table="fin_erp_connections" projectId={projectId} title="ERP connections" rowActions={(r) => <Button size="sm" variant="outline" className="mr-1 h-7 px-2 text-xs" onClick={() => erp({ data: { projectId, connectionId: s(r.id) } }).then((res) => { toast.success(res.message); download(`erp-export-${s(r.system)}.json`, JSON.stringify(res.payload, null, 2), "application/json"); inv(); }).catch((e) => toast.error((e as Error).message))}>Sync / export</Button>} fields={[
          { key: "system", label: "System", type: "select", options: ["SAP S/4HANA", "Oracle ERP Cloud", "Microsoft Dynamics 365", "Sage", "QuickBooks", "Odoo", "Custom"] }, { key: "name", label: "Name", required: true },
          { key: "endpoint", label: "HTTPS endpoint (optional)" }, { key: "entities", label: "Entities (journals,invoices,budgets)" }, { key: "direction", label: "Direction", type: "select", options: ["export", "import", "bidirectional"] }, { key: "last_sync_at", label: "Last sync" }]} />
        <Register table="fin_erp_sync_log" projectId={projectId} title="Synchronisation log" readOnly fields={[{ key: "created_at", label: "When" }, { key: "entity", label: "Entities" }, { key: "records", label: "Records", type: "number" }, { key: "message", label: "Message" }]} />
      </TabsContent>
      <TabsContent value="audit">
        <Register table="fin_audit" projectId={projectId} title="Finance audit trail" readOnly fields={[{ key: "created_at", label: "When" }, { key: "entity", label: "Entity" }, { key: "action", label: "Action" }, { key: "record_id", label: "Record" }, { key: "actor_id", label: "User" }]} />
      </TabsContent>
      <TabsContent value="ai">
        <Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Sparkles className="h-4 w-4 text-primary" />AI Finance Intelligence</CardTitle></CardHeader><CardContent className="space-y-3">
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (question.trim().length > 1) askM.mutate(question); }}>
            <Input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="e.g. Where are we at risk of a cost overrun?" />
            <Button type="submit" disabled={askM.isPending}>{askM.isPending ? "Thinking…" : "Ask"}</Button></form>
          <div className="flex flex-wrap gap-1.5">{["Which cost codes are trending over budget?", "Predict our cash flow risk for the next 3 months.", "Flag possible duplicate or anomalous invoices.", "Explain the budget variance drivers."].map((x) => <button key={x} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:text-foreground" onClick={() => { setQuestion(x); askM.mutate(x); }}>{x}</button>)}</div>
          {askM.data && <div className="whitespace-pre-wrap rounded-lg border border-border bg-background/60 p-4 text-sm">{askM.data.answer}</div>}
        </CardContent></Card>
      </TabsContent>
    </Tabs>}
  </DashboardShell>;
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { ProjectPicker } from "@/components/projects/ProjectPicker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, Wrench, Plus, Pencil, Trash2, Download, Upload, QrCode, ScanLine, RefreshCw, ArrowRight, Printer } from "lucide-react";
import {
  listAssetRows, upsertAssetRow, deleteAssetRow, importAssets, replaceTag, scanTag, advanceWorkOrder,
  generateDueWorkOrders, recalcAssetHealth, ingestReading, convertServiceRequest, lifecycleAnalysis,
  WO_STATUSES, type AssetTable,
} from "@/lib/assets.functions";

export const Route = createFileRoute("/_authenticated/apps/assets")({
  head: () => ({ meta: [{ title: "ETCONX Assets — Asset Lifecycle Management" }, { name: "description", content: "Asset registry, tagging, maintenance, IoT, work orders, facilities and lifecycle cost." }] }),
  component: AssetsPage,
});

type Row = Record<string, unknown>;
type Field = { key: string; label: string; type?: "text" | "number" | "date" | "textarea" | "select" | "bool"; options?: string[]; required?: boolean; table?: boolean; ref?: "assets" | "facilities" };

const s = (v: unknown) => (v == null ? "" : String(v));
const money = (v: unknown) => Number(v ?? 0).toLocaleString(undefined, { maximumFractionDigits: 0 });

function useRows(table: AssetTable, projectId?: string) {
  const fn = useServerFn(listAssetRows);
  return useQuery({ queryKey: ["assets", table, projectId], queryFn: () => fn({ data: { table, projectId: projectId! } }) as Promise<Row[]>, enabled: !!projectId });
}
function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ["assets"] });
}

function toCsv(rows: Row[], cols: string[]) {
  const esc = (v: unknown) => `"${s(v).replace(/"/g, '""')}"`;
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
}
function download(name: string, text: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  a.download = name; a.click();
}
function parseCsv(text: string): Row[] {
  const lines = text.split(/\r?\n/).filter(Boolean);
  const split = (l: string) => (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) ?? []).map((c) => c.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"')).slice(0, -1);
  const head = split(lines[0]).map((h) => h.trim());
  return lines.slice(1).map((l) => { const v = split(l); const r: Row = {}; head.forEach((h, i) => (r[h] = v[i] ?? "")); return r; });
}

// ---------- Generic register ----------
function Register({ table, projectId, title, fields, filter, rowActions, extra, assets, facilities }: {
  table: AssetTable; projectId: string; title: string; fields: Field[]; filter?: (r: Row) => boolean;
  rowActions?: (r: Row) => React.ReactNode; extra?: React.ReactNode; assets: Row[]; facilities: Row[];
}) {
  const { data = [] } = useRows(table, projectId);
  const inv = useInvalidate();
  const upsert = useServerFn(upsertAssetRow);
  const del = useServerFn(deleteAssetRow);
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Row | null>(null);
  const [sort, setSort] = useState<string>("");
  const rows = useMemo(() => {
    let r = data.filter((x) => (filter ? filter(x) : true)).filter((x) => !q || JSON.stringify(x).toLowerCase().includes(q.toLowerCase()));
    if (sort) r = [...r].sort((a, b) => s(a[sort]).localeCompare(s(b[sort]), undefined, { numeric: true }));
    return r;
  }, [data, q, filter, sort]);
  const save = useMutation({
    mutationFn: (row: Row) => upsert({ data: { table, projectId, row } }),
    onSuccess: () => { toast.success("Saved"); setEdit(null); inv(); },
    onError: (e) => toast.error((e as Error).message),
  });
  const remove = useMutation({ mutationFn: (id: string) => del({ data: { table, projectId, id } }), onSuccess: () => { toast.success("Deleted"); inv(); }, onError: (e) => toast.error((e as Error).message) });
  const cols = fields.filter((f) => f.table !== false);
  const assetName = (id: unknown) => { const a = assets.find((x) => x.id === id); return a ? `${a.asset_code} · ${a.name}` : "—"; };
  const facName = (id: unknown) => s(facilities.find((x) => x.id === id)?.name) || "—";
  const display = (f: Field, r: Row) => f.ref === "assets" ? assetName(r[f.key]) : f.ref === "facilities" ? facName(r[f.key]) : f.type === "bool" ? (r[f.key] ? "Yes" : "No") : f.type === "number" ? money(r[f.key]) : s(r[f.key]) || "—";

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle className="text-base">{title} <span className="text-sm font-normal text-muted-foreground">({rows.length})</span></CardTitle>
        <div className="flex flex-wrap gap-2">
          <Input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} className="h-8 w-48" />
          {extra}
          <Button size="sm" variant="outline" onClick={() => download(`${table}.csv`, toCsv(rows, ["id", ...fields.map((f) => f.key)]))}><Download className="mr-1 h-3.5 w-3.5" />CSV</Button>
          <Button size="sm" onClick={() => setEdit(Object.fromEntries(fields.map((f) => [f.key, f.type === "bool" ? true : f.options?.[0] ?? ""])))}><Plus className="mr-1 h-3.5 w-3.5" />New</Button>
        </div>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border text-left text-xs text-muted-foreground">
            {cols.map((f) => <th key={f.key} className="cursor-pointer p-2" onClick={() => setSort(f.key)}>{f.label}{sort === f.key ? " ↑" : ""}</th>)}<th className="p-2" />
          </tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={s(r.id)} className="border-b border-border/50">
                {cols.map((f) => <td key={f.key} className="max-w-56 truncate p-2">{display(f, r)}</td>)}
                <td className="whitespace-nowrap p-2 text-right">
                  {rowActions?.(r)}
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEdit(r)}><Pencil className="h-3.5 w-3.5" /></Button>
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => confirm("Delete this record?") && remove.mutate(s(r.id))}><Trash2 className="h-3.5 w-3.5" /></Button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={cols.length + 1} className="p-6 text-center text-muted-foreground">No records yet.</td></tr>}
          </tbody>
        </table>
      </CardContent>
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>{edit?.id ? "Edit" : "New"} — {title}</DialogTitle></DialogHeader>
          {edit && (
            <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => {
              e.preventDefault();
              for (const f of fields) if (f.required && !s(edit[f.key])) return toast.error(`${f.label} is required`);
              const row: Row = { ...edit };
              for (const f of fields) if (f.type === "number" && row[f.key] !== "" && row[f.key] != null) row[f.key] = Number(row[f.key]);
              save.mutate(row);
            }}>
              {fields.map((f) => (
                <label key={f.key} className={`text-xs ${f.type === "textarea" ? "sm:col-span-2" : ""}`}>
                  <span className="mb-1 block text-muted-foreground">{f.label}{f.required && " *"}</span>
                  {f.type === "textarea" ? <Textarea value={s(edit[f.key])} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} />
                    : f.type === "bool" ? <input type="checkbox" checked={!!edit[f.key]} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.checked })} />
                    : f.type === "select" || f.ref ? (
                      <select className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm" value={s(edit[f.key])} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })}>
                        {f.ref && <option value="">—</option>}
                        {f.ref === "assets" ? assets.map((a) => <option key={s(a.id)} value={s(a.id)}>{s(a.asset_code)} · {s(a.name)}</option>)
                          : f.ref === "facilities" ? facilities.map((a) => <option key={s(a.id)} value={s(a.id)}>{s(a.level)} · {s(a.name)}</option>)
                          : f.options!.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : <Input type={f.type ?? "text"} value={s(edit[f.key])} onChange={(e) => setEdit({ ...edit, [f.key]: e.target.value })} />}
                </label>
              ))}
              <div className="sm:col-span-2 flex justify-end"><Button type="submit" disabled={save.isPending}>Save</Button></div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "bad" | "warn" }) {
  return <Card><CardContent className="p-4"><p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p><p className={`mt-1 font-display text-2xl font-bold ${tone === "bad" ? "text-destructive" : tone === "warn" ? "text-primary" : ""}`}>{value}</p></CardContent></Card>;
}

const ASSET_TYPES = ["building", "road", "bridge", "equipment", "machinery", "vehicle", "utility", "electrical", "hvac", "water", "ict", "other"];
const ASSET_STATUS = ["operational", "standby", "under_maintenance", "faulty", "out_of_service", "retired"];
const assetFields: Field[] = [
  { key: "asset_code", label: "Asset ID", table: true },
  { key: "name", label: "Name", required: true },
  { key: "asset_type", label: "Type", type: "select", options: ASSET_TYPES },
  { key: "category", label: "Category" }, { key: "subcategory", label: "Subcategory", table: false },
  { key: "facility_id", label: "Facility / site", ref: "facilities" },
  { key: "status", label: "Status", type: "select", options: ASSET_STATUS },
  { key: "condition_score", label: "Condition (0-100)", type: "number" },
  { key: "health_index", label: "Health", type: "number" },
  { key: "owner", label: "Client / owner", table: false }, { key: "contractor", label: "Contractor", table: false },
  { key: "responsible", label: "Responsible person" },
  { key: "latitude", label: "Latitude", type: "number", table: false }, { key: "longitude", label: "Longitude", type: "number", table: false },
  { key: "installed_on", label: "Installed", type: "date", table: false }, { key: "commissioned_on", label: "Commissioned", type: "date", table: false },
  { key: "warranty_until", label: "Warranty until", type: "date" },
  { key: "manufacturer", label: "Manufacturer", table: false }, { key: "model", label: "Model", table: false }, { key: "serial_number", label: "Serial no." },
  { key: "capital_cost", label: "Capital cost", type: "number", table: false }, { key: "replacement_value", label: "Replacement value", type: "number" },
  { key: "useful_life_years", label: "Useful life (yrs)", type: "number", table: false }, { key: "operating_hours", label: "Operating hours", type: "number", table: false },
  { key: "currency", label: "Currency", table: false }, { key: "notes", label: "Notes", type: "textarea", table: false },
];

function AssetsPage() {
  const [projectId, setProjectId] = useState<string | undefined>();
  const assetsQ = useRows("assets", projectId);
  const facQ = useRows("asset_facilities", projectId);
  const assets = assetsQ.data ?? [];
  const facilities = facQ.data ?? [];
  const wos = useRows("asset_work_orders", projectId).data ?? [];
  const plans = useRows("asset_maintenance_plans", projectId).data ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const common = { projectId: projectId!, assets, facilities };

  return (
    <DashboardShell title="ETCONX Assets" subtitle="Asset lifecycle management — registry to lifecycle cost.">
      <Link to="/apps" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> All super apps</Link>
      <div className="space-y-4">
        <ProjectPicker projectId={projectId} onChange={setProjectId} title="Asset portfolio" icon={<Wrench className="h-5 w-5" />} />
        {!projectId ? <p className="text-sm text-muted-foreground">Pick a project to manage its assets.</p> : (
          <>
            <div className="grid gap-3 md:grid-cols-5">
              <Stat label="Assets" value={String(assets.length)} />
              <Stat label="Critical / degraded" value={String(assets.filter((a) => ["critical", "degraded"].includes(s(a.health_state))).length)} tone="bad" />
              <Stat label="Open work orders" value={String(wos.filter((w) => !["closed", "cancelled"].includes(s(w.status))).length)} />
              <Stat label="Overdue PM" value={String(plans.filter((p) => p.active && s(p.next_due) && s(p.next_due) < today).length)} tone="warn" />
              <Stat label="Replacement value" value={money(assets.reduce((t, a) => t + Number(a.replacement_value ?? 0), 0))} />
            </div>
            <Tabs defaultValue="registry">
              <TabsList className="flex h-auto flex-wrap">
                {[["registry", "Asset Registry"], ["tagging", "Asset Tagging"], ["scheduling", "Maintenance Scheduling"], ["pm", "Preventive Maintenance"], ["health", "Health Monitoring"], ["iot", "IoT Integration"], ["wo", "Work Orders"], ["facility", "Facility Management"], ["lcc", "Lifecycle Cost"], ["audit", "Audit Trail"]].map(([v, l]) => <TabsTrigger key={v} value={v}>{l}</TabsTrigger>)}
              </TabsList>
              <TabsContent value="registry"><RegistryTab {...common} /></TabsContent>
              <TabsContent value="tagging"><TaggingTab {...common} /></TabsContent>
              <TabsContent value="scheduling"><SchedulingTab {...common} plans={plans} /></TabsContent>
              <TabsContent value="pm"><PmTab {...common} /></TabsContent>
              <TabsContent value="health"><HealthTab {...common} /></TabsContent>
              <TabsContent value="iot"><IotTab {...common} /></TabsContent>
              <TabsContent value="wo"><WorkOrdersTab {...common} /></TabsContent>
              <TabsContent value="facility"><FacilityTab {...common} /></TabsContent>
              <TabsContent value="lcc"><LccTab {...common} /></TabsContent>
              <TabsContent value="audit"><AuditTab {...common} /></TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </DashboardShell>
  );
}

type Common = { projectId: string; assets: Row[]; facilities: Row[] };

function RegistryTab(c: Common) {
  const imp = useServerFn(importAssets);
  const inv = useInvalidate();
  const [type, setType] = useState("all");
  const doImport = async (file: File) => {
    try { const r = await imp({ data: { projectId: c.projectId, rows: parseCsv(await file.text()) } }); toast.success(`Imported ${r.created}, skipped ${r.skipped} (duplicates/invalid)`); inv(); }
    catch (e) { toast.error((e as Error).message); }
  };
  return (
    <Register table="assets" title="Asset register" fields={assetFields} {...c}
      filter={(r) => type === "all" || r.asset_type === type}
      extra={<>
        <select className="h-8 rounded-md border border-input bg-background px-2 text-sm" value={type} onChange={(e) => setType(e.target.value)}><option value="all">All types</option>{ASSET_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        <label className="inline-flex h-8 cursor-pointer items-center rounded-md border border-input px-3 text-sm"><Upload className="mr-1 h-3.5 w-3.5" />Import CSV<input type="file" accept=".csv" hidden onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])} /></label>
      </>} />
  );
}

function QrImg({ text, size = 120 }: { text: string; size?: number }) {
  const [src, setSrc] = useState("");
  useEffect(() => { QRCode.toDataURL(text, { width: size, margin: 1 }).then(setSrc); }, [text, size]);
  return src ? <img src={src} alt={`QR ${text}`} width={size} height={size} /> : null;
}

function TaggingTab(c: Common) {
  const tags = useRows("asset_tags", c.projectId).data ?? [];
  const scans = useRows("asset_scans", c.projectId).data ?? [];
  const replaceFn = useServerFn(replaceTag);
  const scanFn = useServerFn(scanTag);
  const upsert = useServerFn(upsertAssetRow);
  const inv = useInvalidate();
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Awaited<ReturnType<typeof scanFn>> | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const active = tags.filter((t) => t.active);
  const assetOf = (id: unknown) => c.assets.find((a) => a.id === id);

  const doScan = async () => {
    const pos = await new Promise<GeolocationPosition | null>((res) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(res, () => res(null), { timeout: 4000 }) : res(null));
    try { setResult(await scanFn({ data: { projectId: c.projectId, code, lat: pos?.coords.latitude ?? null, lng: pos?.coords.longitude ?? null } })); inv(); }
    catch (e) { toast.error((e as Error).message); setResult(null); }
  };
  const printLabels = async () => {
    const list = active.filter((t) => selected.length === 0 || selected.includes(s(t.id)));
    const imgs = await Promise.all(list.map((t) => QRCode.toDataURL(s(t.tag_code), { width: 160, margin: 1 })));
    const w = window.open("", "_blank"); if (!w) return;
    w.document.write(`<html><body style="font-family:sans-serif;display:flex;flex-wrap:wrap;gap:12px">${list.map((t, i) => { const a = assetOf(t.asset_id); return `<div style="border:1px solid #000;padding:8px;width:200px;text-align:center"><img src="${imgs[i]}"/><div style="font-weight:bold">${s(t.tag_code)}</div><div style="font-size:11px">${s(a?.name)}</div><div style="font-family:monospace;font-size:12px;letter-spacing:2px">${s(t.barcode)}</div></div>`; }).join("")}<script>setTimeout(()=>print(),300)</script></body></html>`);
  };
  const quick = async (row: Row, msg: string) => { try { await upsert({ data: { table: row.wo_number !== undefined || row.title ? "asset_work_orders" : "assets", projectId: c.projectId, row } }); toast.success(msg); inv(); } catch (e) { toast.error((e as Error).message); } };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><ScanLine className="h-4 w-4" />Scan asset tag</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2"><Input placeholder="Scan or type tag / barcode / NFC / asset ID" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === "Enter" && doScan()} /><Button onClick={doScan} disabled={!code}>Look up</Button></div>
          <p className="text-xs text-muted-foreground">Handheld barcode/QR scanners type into this box. Each scan is logged with your user, time and location.</p>
          {result && (
            <div className="rounded-lg border border-border p-3 text-sm">
              <div className="flex flex-wrap items-center gap-2"><b>{s(result.asset.asset_code)} · {s(result.asset.name)}</b><Badge variant="outline">{s(result.asset.status)}</Badge><Badge>{s(result.asset.health_state)} {s(result.asset.health_index)}</Badge></div>
              <p className="mt-1 text-muted-foreground">{s(result.asset.manufacturer)} {s(result.asset.model)} · S/N {s(result.asset.serial_number) || "—"} · Warranty {s(result.asset.warranty_until) || "—"}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => { const d = prompt("Describe the defect"); if (d) quick({ asset_id: result.asset.id, title: `Defect: ${d.slice(0, 80)}`, description: d, source: "defect_report", work_type: "corrective", status: "submitted", priority: "high" }, "Defect reported as work order"); }}>Report defect</Button>
                <Button size="sm" variant="outline" onClick={() => { const v = prompt("Condition 0–100", s(result.asset.condition_score)); if (v) quick({ id: result.asset.id, condition_score: Number(v) }, "Condition recorded"); }}>Record condition</Button>
              </div>
              <p className="mt-3 text-xs font-semibold">Maintenance history</p>
              {result.workOrders.length === 0 ? <p className="text-xs text-muted-foreground">None</p> : result.workOrders.map((w) => <p key={s(w.id)} className="text-xs">{s(w.wo_number)} · {s(w.title)} · {s(w.status)}</p>)}
            </div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between"><CardTitle className="flex items-center gap-2 text-base"><QrCode className="h-4 w-4" />Active tags ({active.length})</CardTitle>
          <Button size="sm" onClick={printLabels}><Printer className="mr-1 h-3.5 w-3.5" />Print {selected.length ? selected.length : "all"} labels</Button></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {active.map((t) => { const a = assetOf(t.asset_id); return (
            <div key={s(t.id)} className="rounded-lg border border-border p-3 text-center text-xs">
              <input type="checkbox" className="float-left" checked={selected.includes(s(t.id))} onChange={(e) => setSelected(e.target.checked ? [...selected, s(t.id)] : selected.filter((x) => x !== t.id))} />
              <div className="flex justify-center"><QrImg text={s(t.tag_code)} /></div>
              <p className="mt-1 font-mono font-semibold">{s(t.tag_code)}</p><p className="text-muted-foreground">{s(a?.name)}</p>
              <Button size="sm" variant="ghost" className="mt-1 h-6 text-xs" onClick={async () => { const r = prompt("Reason for replacement (damaged, lost…)"); if (!r) return; try { await replaceFn({ data: { projectId: c.projectId, assetId: s(t.asset_id), reason: r } }); toast.success("Tag replaced; history kept"); inv(); } catch (e) { toast.error((e as Error).message); } }}>Replace tag</Button>
            </div>); })}
          {active.length === 0 && <p className="text-sm text-muted-foreground">Tags are created automatically when you register an asset.</p>}
        </CardContent>
      </Card>
      <Card><CardHeader><CardTitle className="text-base">Scan log</CardTitle></CardHeader><CardContent className="space-y-1 text-xs">
        {scans.slice(0, 30).map((x) => <p key={s(x.id)}>{new Date(s(x.created_at)).toLocaleString()} · {s(assetOf(x.asset_id)?.name)} · {s(x.tag_code)} · {x.latitude ? `${Number(x.latitude).toFixed(4)}, ${Number(x.longitude).toFixed(4)}` : "no location"}</p>)}
        {scans.length === 0 && <p className="text-muted-foreground">No scans yet.</p>}
        <p className="pt-2 text-muted-foreground">Retired tags: {tags.filter((t) => !t.active).map((t) => `${s(t.tag_code)} (${s(t.replaced_reason)})`).join(", ") || "none"}</p>
      </CardContent></Card>
    </div>
  );
}

const planFields = (type: string): Field[] => [
  { key: "title", label: "Plan / procedure", required: true },
  { key: "asset_id", label: "Asset", ref: "assets", required: true },
  { key: "plan_type", label: "Type", type: "select", options: type === "preventive" ? ["preventive"] : ["preventive", "inspection", "statutory", "calibration", "condition_based"] },
  { key: "trigger_type", label: "Trigger", type: "select", options: ["calendar", "operating_hours", "mileage", "usage_cycles", "manufacturer", "condition", "sensor", "regulatory"] },
  { key: "frequency", label: "Frequency", type: "select", options: ["daily", "weekly", "monthly", "quarterly", "semi-annual", "annual"] },
  { key: "interval_value", label: "Every N", type: "number", table: false },
  { key: "next_due", label: "Next due", type: "date" }, { key: "last_done", label: "Last done", type: "date" },
  { key: "assigned_to", label: "Technician / team" },
  { key: "skill", label: "Skill", table: false }, { key: "tools", label: "Tools", table: false }, { key: "spare_parts", label: "Spare parts", table: false },
  { key: "est_hours", label: "Est. hours", type: "number" }, { key: "est_cost", label: "Est. cost", type: "number" },
  { key: "active", label: "Active", type: "bool" },
  { key: "safety", label: "Safety requirements", type: "textarea", table: false }, { key: "checklist", label: "Checklist (one step per line)", type: "textarea", table: false },
];

function SchedulingTab(c: Common & { plans: Row[] }) {
  const gen = useServerFn(generateDueWorkOrders);
  const inv = useInvalidate();
  const today = new Date().toISOString().slice(0, 10);
  const next30 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
  const active = c.plans.filter((p) => p.active);
  const overdue = active.filter((p) => s(p.next_due) && s(p.next_due) < today);
  const upcoming = active.filter((p) => s(p.next_due) >= today && s(p.next_due) <= next30).sort((a, b) => s(a.next_due).localeCompare(s(b.next_due)));
  const load: Record<string, { h: number; c: number; n: number }> = {};
  for (const p of [...overdue, ...upcoming]) { const k = s(p.assigned_to) || "Unassigned"; load[k] ??= { h: 0, c: 0, n: 0 }; load[k].h += Number(p.est_hours ?? 0); load[k].c += Number(p.est_cost ?? 0); load[k].n++; }
  const run = async () => { try { const r = await gen({ data: { projectId: c.projectId, horizonDays: 7 } }); toast.success(`${r.created} work orders generated from ${r.checked} due plans`); inv(); } catch (e) { toast.error((e as Error).message); } };
  const name = (id: unknown) => s(c.assets.find((a) => a.id === id)?.name);
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardHeader><CardTitle className="text-base text-destructive">Overdue ({overdue.length})</CardTitle></CardHeader><CardContent className="space-y-1 text-sm">{overdue.map((p) => <p key={s(p.id)}>{s(p.next_due)} · {s(p.title)} · {name(p.asset_id)}</p>)}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-base">Next 30 days ({upcoming.length})</CardTitle></CardHeader><CardContent className="space-y-1 text-sm">{upcoming.map((p) => <p key={s(p.id)}>{s(p.next_due)} · {s(p.title)} · {name(p.asset_id)}</p>)}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-base">Workload by technician</CardTitle></CardHeader><CardContent className="space-y-1 text-sm">{Object.entries(load).map(([k, v]) => <p key={k}>{k}: {v.n} tasks · {v.h} h · {money(v.c)}</p>)}</CardContent></Card>
      </div>
      <Register table="asset_maintenance_plans" title="Maintenance schedules" fields={planFields("all")} {...c}
        extra={<Button size="sm" variant="outline" onClick={run}><RefreshCw className="mr-1 h-3.5 w-3.5" />Generate due work orders (7 days)</Button>} />
    </div>
  );
}

function PmTab(c: Common) {
  const plans = useRows("asset_maintenance_plans", c.projectId).data ?? [];
  const wos = useRows("asset_work_orders", c.projectId).data ?? [];
  const pmWos = wos.filter((w) => w.work_type === "preventive");
  const done = pmWos.filter((w) => ["completed", "closed"].includes(s(w.status)));
  const onTime = done.filter((w) => !w.planned_end || s(w.actual_end).slice(0, 10) <= s(w.planned_end));
  const compliance = pmWos.length ? Math.round((onTime.length / pmWos.length) * 100) : 100;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-4">
        <Stat label="PM plans" value={String(plans.filter((p) => p.plan_type === "preventive").length)} />
        <Stat label="PM work orders" value={String(pmWos.length)} />
        <Stat label="Completed on time" value={String(onTime.length)} />
        <Stat label="PM compliance" value={`${compliance}%`} tone={compliance < 80 ? "bad" : undefined} />
      </div>
      <Register table="asset_maintenance_plans" title="Preventive maintenance programs" fields={planFields("preventive")} filter={(r) => r.plan_type === "preventive"} {...c} />
      <p className="text-xs text-muted-foreground">Due PM plans become work orders (with checklist, tools, parts and safety copied) from Maintenance Scheduling. Closing a PM work order logs cost, updates condition and rolls the next due date forward.</p>
    </div>
  );
}

function HealthTab(c: Common) {
  const hist = useRows("asset_health_history", c.projectId).data ?? [];
  const recalc = useServerFn(recalcAssetHealth);
  const inv = useInvalidate();
  const [sel, setSel] = useState<string>("");
  const order = ["critical", "degraded", "attention_required", "normal", "operational", "out_of_service"];
  const sorted = [...c.assets].sort((a, b) => Number(a.health_index ?? 100) - Number(b.health_index ?? 100));
  const trend = hist.filter((h) => h.asset_id === sel).slice(0, 20).reverse();
  const run = async () => { try { const r = await recalc({ data: { projectId: c.projectId } }); toast.success(`Health recalculated for ${r.updated} assets`); inv(); } catch (e) { toast.error((e as Error).message); } };
  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-6">{order.map((o) => <Stat key={o} label={o.replace(/_/g, " ")} value={String(c.assets.filter((a) => a.health_state === o).length)} tone={o === "critical" ? "bad" : undefined} />)}</div>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-base">Asset Health Index</CardTitle><Button size="sm" onClick={run}><RefreshCw className="mr-1 h-3.5 w-3.5" />Recalculate all</Button></CardHeader>
        <CardContent className="space-y-2">
          <p className="text-xs text-muted-foreground">Index = condition 35% · age vs useful life 15% · failures (12 mo) 15% · overdue PM 15% · sensor breaches 15% · warranty 5%. Assets turning critical automatically get an inspection work order.</p>
          {sorted.map((a) => (
            <button key={s(a.id)} onClick={() => setSel(s(a.id))} className={`flex w-full items-center gap-3 rounded-md border p-2 text-left text-sm ${sel === a.id ? "border-primary" : "border-border"}`}>
              <span className="w-56 truncate">{s(a.asset_code)} · {s(a.name)}</span>
              <div className="h-2 flex-1 rounded bg-muted"><div className={`h-2 rounded ${Number(a.health_index) < 35 ? "bg-destructive" : "bg-primary"}`} style={{ width: `${Number(a.health_index ?? 0)}%` }} /></div>
              <span className="w-10 text-right font-mono">{s(a.health_index)}</span><Badge variant="outline">{s(a.health_state)}</Badge>
            </button>
          ))}
        </CardContent>
      </Card>
      {sel && <Card><CardHeader><CardTitle className="text-base">Health trend</CardTitle></CardHeader><CardContent>
        <div className="flex h-32 items-end gap-1">{trend.map((h) => <div key={s(h.id)} title={`${new Date(s(h.created_at)).toLocaleString()} — ${s(h.health_index)}`} className="flex-1 rounded-t bg-primary" style={{ height: `${Number(h.health_index)}%` }} />)}</div>
        {trend.length > 0 && <pre className="mt-2 overflow-x-auto text-xs text-muted-foreground">{JSON.stringify(trend[trend.length - 1].factors, null, 1)}</pre>}
        {trend.length === 0 && <p className="text-sm text-muted-foreground">Recalculate to start recording history.</p>}
      </CardContent></Card>}
    </div>
  );
}

function IotTab(c: Common) {
  const readings = useRows("asset_iot_readings", c.projectId).data ?? [];
  const ingest = useServerFn(ingestReading);
  const inv = useInvalidate();
  const fields: Field[] = [
    { key: "name", label: "Device", required: true }, { key: "asset_id", label: "Asset", ref: "assets", required: true },
    { key: "sensor_type", label: "Sensor", type: "select", options: ["temperature", "humidity", "pressure", "vibration", "energy", "water_flow", "operating_hours", "fuel", "gps", "structural", "air_quality", "telemetry"] },
    { key: "unit", label: "Unit" }, { key: "min_threshold", label: "Min", type: "number" }, { key: "max_threshold", label: "Max", type: "number" },
    { key: "last_value", label: "Last value", type: "number" }, { key: "status", label: "Status", type: "select", options: ["online", "offline", "alarm", "error"] },
    { key: "battery_pct", label: "Battery %", type: "number" }, { key: "last_seen", label: "Last seen", table: true }, { key: "auto_work_order", label: "Auto work order", type: "bool", table: false },
  ];
  const push = async (r: Row) => {
    const v = prompt(`New reading for ${s(r.name)} (${s(r.unit)})`); if (v == null || v === "" || isNaN(Number(v))) return;
    try { const res = await ingest({ data: { projectId: c.projectId, deviceId: s(r.id), value: Number(v) } }); toast[res.breach ? "warning" : "success"](res.breach ? `Threshold breached${res.workOrder ? " — work order created" : ""}. Health ${res.health.idx}` : `Reading stored. Health ${res.health.idx}`); inv(); }
    catch (e) { toast.error((e as Error).message); }
  };
  return (
    <div className="space-y-4">
      <Register table="asset_iot_devices" title="IoT devices" fields={fields} {...c} rowActions={(r) => <Button size="sm" variant="outline" className="h-7" onClick={() => push(r)}>Push reading</Button>} />
      <Card><CardHeader><CardTitle className="text-base">Latest telemetry</CardTitle></CardHeader><CardContent className="space-y-1 text-xs">
        {readings.slice(0, 40).map((r) => <p key={s(r.id)} className={r.breach ? "text-destructive" : ""}>{new Date(s(r.created_at)).toLocaleString()} · device {s(r.device_id).slice(0, 8)} · {s(r.value)} {r.breach ? "· BREACH" : ""}</p>)}
        {readings.length === 0 && <p className="text-muted-foreground">No readings yet. Rule: value outside thresholds → alert → health recalculated → work order (if enabled).</p>}
      </CardContent></Card>
    </div>
  );
}

function WorkOrdersTab(c: Common) {
  const wos = useRows("asset_work_orders", c.projectId).data ?? [];
  const adv = useServerFn(advanceWorkOrder);
  const inv = useInvalidate();
  const [complete, setComplete] = useState<Row | null>(null);
  const [ev, setEv] = useState({ notes: "", signedOffBy: "", laborHours: "", laborCost: "", materialCost: "", conditionAfter: "" });
  const go = async (id: string, status: string, completion?: Record<string, unknown>) => {
    try { await adv({ data: { projectId: c.projectId, id, status, completion: completion as never } }); toast.success(status === "closed" ? "Closed — cost, condition, health and PM schedule updated" : `Moved to ${status}`); setComplete(null); inv(); }
    catch (e) { toast.error((e as Error).message); }
  };
  const fields: Field[] = [
    { key: "wo_number", label: "WO #" }, { key: "title", label: "Title", required: true }, { key: "asset_id", label: "Asset", ref: "assets" },
    { key: "source", label: "Source", type: "select", options: ["manual", "preventive_schedule", "health_alert", "iot_alert", "defect_report", "inspection", "facility_request", "emergency"] },
    { key: "work_type", label: "Type", type: "select", options: ["corrective", "preventive", "inspection", "repair", "emergency", "service"] },
    { key: "priority", label: "Priority", type: "select", options: ["low", "medium", "high", "critical"] },
    { key: "status", label: "Status", type: "select", options: [...WO_STATUSES, "cancelled"] },
    { key: "assigned_to", label: "Assigned to" }, { key: "planned_start", label: "Planned start", type: "date", table: false }, { key: "planned_end", label: "Planned end", type: "date" },
    { key: "materials", label: "Materials", table: false }, { key: "labor_hours", label: "Labor h", type: "number", table: false },
    { key: "labor_cost", label: "Labor cost", type: "number", table: false }, { key: "material_cost", label: "Material cost", type: "number", table: false },
    { key: "description", label: "Description / safety", type: "textarea", table: false },
  ];
  const nextOf = (st: string) => { const i = WO_STATUSES.indexOf(st as never); return i >= 0 && i < WO_STATUSES.length - 1 ? WO_STATUSES[i + 1] : null; };
  return (
    <div className="space-y-4">
      <div className="grid gap-2 md:grid-cols-8">{WO_STATUSES.map((st) => <Stat key={st} label={st.replace("_", " ")} value={String(wos.filter((w) => w.status === st).length)} />)}</div>
      <Register table="asset_work_orders" title="Work orders" fields={fields} {...c} rowActions={(r) => {
        const nx = nextOf(s(r.status)); if (!nx) return null;
        return <Button size="sm" variant="outline" className="h-7" onClick={() => nx === "completed" ? setComplete(r) : go(s(r.id), nx)}>{nx.replace("_", " ")}<ArrowRight className="ml-1 h-3 w-3" /></Button>;
      }} />
      <Dialog open={!!complete} onOpenChange={(o) => !o && setComplete(null)}>
        <DialogContent><DialogHeader><DialogTitle>Completion evidence — {s(complete?.wo_number)}</DialogTitle></DialogHeader>
          <div className="grid gap-2">
            <Textarea placeholder="Work performed, readings, checklist results, defects found *" value={ev.notes} onChange={(e) => setEv({ ...ev, notes: e.target.value })} />
            <Input placeholder="Technician sign-off (full name) *" value={ev.signedOffBy} onChange={(e) => setEv({ ...ev, signedOffBy: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <Input type="number" placeholder="Labor hours" value={ev.laborHours} onChange={(e) => setEv({ ...ev, laborHours: e.target.value })} />
              <Input type="number" placeholder="Condition after (0-100)" value={ev.conditionAfter} onChange={(e) => setEv({ ...ev, conditionAfter: e.target.value })} />
              <Input type="number" placeholder="Labor cost" value={ev.laborCost} onChange={(e) => setEv({ ...ev, laborCost: e.target.value })} />
              <Input type="number" placeholder="Parts / material cost" value={ev.materialCost} onChange={(e) => setEv({ ...ev, materialCost: e.target.value })} />
            </div>
            <Button onClick={() => { const n = (v: string) => (v === "" ? undefined : Number(v)); go(s(complete!.id), "completed", { notes: ev.notes, signedOffBy: ev.signedOffBy, laborHours: n(ev.laborHours), laborCost: n(ev.laborCost), materialCost: n(ev.materialCost), conditionAfter: n(ev.conditionAfter) }); }}>Mark completed</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FacilityTab(c: Common) {
  const conv = useServerFn(convertServiceRequest);
  const inv = useInvalidate();
  const LEVELS = ["site", "facility", "building", "floor", "zone"];
  const facFields: Field[] = [
    { key: "name", label: "Name", required: true }, { key: "level", label: "Level", type: "select", options: LEVELS }, { key: "parent_id", label: "Parent", ref: "facilities" },
    { key: "code", label: "Code" }, { key: "occupancy", label: "Occupancy", type: "number" }, { key: "area_m2", label: "Area m²", type: "number" },
    { key: "systems", label: "Systems (HVAC, electrical, water, fire…)", table: false }, { key: "latitude", label: "Lat", type: "number", table: false }, { key: "longitude", label: "Lng", type: "number", table: false },
    { key: "notes", label: "Notes", type: "textarea", table: false },
  ];
  const srFields: Field[] = [
    { key: "title", label: "Request", required: true }, { key: "facility_id", label: "Facility", ref: "facilities" }, { key: "asset_id", label: "Asset", ref: "assets" },
    { key: "category", label: "Category", type: "select", options: ["maintenance", "hvac", "electrical", "plumbing", "cleaning", "security", "waste", "space", "other"] },
    { key: "priority", label: "Priority", type: "select", options: ["low", "medium", "high", "critical"] },
    { key: "status", label: "Status", type: "select", options: ["submitted", "converted", "rejected", "closed"] }, { key: "requester", label: "Requester" },
    { key: "description", label: "Description", type: "textarea", table: false },
  ];
  const tree = (parent: unknown, depth: number): React.ReactNode => c.facilities.filter((f) => (f.parent_id ?? null) === (parent ?? null)).map((f) => (
    <div key={s(f.id)}><p className="text-sm" style={{ paddingLeft: depth * 16 }}>▸ <b>{s(f.name)}</b> <span className="text-xs text-muted-foreground">{s(f.level)} · {c.assets.filter((a) => a.facility_id === f.id).length} assets · occ. {s(f.occupancy)}</span></p>{tree(f.id, depth + 1)}</div>
  ));
  const act = async (id: string, approve: boolean) => { try { await conv({ data: { projectId: c.projectId, id, approve } }); toast.success(approve ? "Approved — work order created" : "Rejected"); inv(); } catch (e) { toast.error((e as Error).message); } };
  return (
    <div className="space-y-4">
      <Card><CardHeader><CardTitle className="text-base">Facility hierarchy</CardTitle></CardHeader><CardContent>{c.facilities.length ? tree(null, 0) : <p className="text-sm text-muted-foreground">Add a site, then buildings, floors and zones beneath it.</p>}</CardContent></Card>
      <Register table="asset_facilities" title="Sites, buildings, floors & zones" fields={facFields} {...c} />
      <Register table="asset_service_requests" title="Service requests" fields={srFields} {...c} rowActions={(r) => r.status === "submitted" ? <>
        <Button size="sm" variant="outline" className="h-7" onClick={() => act(s(r.id), true)}>Approve → WO</Button>
        <Button size="sm" variant="ghost" className="h-7" onClick={() => act(s(r.id), false)}>Reject</Button></> : null} />
    </div>
  );
}

function LccTab(c: Common) {
  const run = useServerFn(lifecycleAnalysis);
  const [assetId, setAssetId] = useState("");
  const [rate, setRate] = useState(8);
  const [residual, setResidual] = useState(10);
  const q = useQuery({ queryKey: ["assets", "lcc", assetId, rate, residual], queryFn: () => run({ data: { projectId: c.projectId, assetId, discountRate: rate, residualPct: residual } }), enabled: !!assetId });
  const r = q.data;
  const costFields: Field[] = [
    { key: "asset_id", label: "Asset", ref: "assets", required: true },
    { key: "cost_type", label: "Cost type", type: "select", options: ["design", "construction", "acquisition", "operation", "maintenance", "repair", "energy", "insurance", "rehabilitation", "replacement", "disposal", "residual"] },
    { key: "amount", label: "Amount", type: "number", required: true }, { key: "cost_date", label: "Date", type: "date" },
    { key: "is_estimate", label: "Estimate", type: "bool" }, { key: "notes", label: "Notes" },
  ];
  return (
    <div className="space-y-4">
      <Card><CardHeader><CardTitle className="text-base">Lifecycle cost analysis</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2 text-sm">
            <select className="h-9 rounded-md border border-input bg-background px-2" value={assetId} onChange={(e) => setAssetId(e.target.value)}><option value="">Select asset…</option>{c.assets.map((a) => <option key={s(a.id)} value={s(a.id)}>{s(a.asset_code)} · {s(a.name)}</option>)}</select>
            <label className="flex items-center gap-1">Discount %<Input type="number" className="h-9 w-20" value={rate} onChange={(e) => setRate(Number(e.target.value))} /></label>
            <label className="flex items-center gap-1">Residual %<Input type="number" className="h-9 w-20" value={residual} onChange={(e) => setResidual(Number(e.target.value))} /></label>
          </div>
          {r && (<>
            <div className="grid gap-3 md:grid-cols-4">
              <Stat label="Cumulative LCC" value={money(r.cumulative)} /><Stat label="Annual operating" value={money(r.annualOpex)} />
              <Stat label="Cost / operating year" value={money(r.costPerYear)} /><Stat label="Discounted LCC (NPV)" value={money(r.discountedLcc)} />
              <Stat label="Age / remaining life" value={`${r.ageYrs} / ${r.remainingYrs} yrs`} /><Stat label="Remaining lifecycle cost" value={money(r.remainingLifecycleCost)} />
              <Stat label="Residual value" value={money(r.residual)} /><Stat label="Replacement forecast" value={String(r.replacementYear)} />
            </div>
            <table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground"><th>Horizon</th><th>Projected nominal</th><th>Discounted</th></tr></thead>
              <tbody>{r.projection.map((p) => <tr key={p.horizon}><td>{p.horizon} years</td><td>{money(p.nominal)}</td><td>{money(p.discounted)}</td></tr>)}</tbody></table>
            <div className="rounded-lg border border-border p-3 text-sm"><b>Repair vs Replace ({r.scenario.horizon}-yr NPV):</b> keep/repair {money(r.scenario.repair)} · replace now {money(r.scenario.replace)} → <Badge>{r.scenario.recommendation}</Badge></div>
            <p className="text-xs text-muted-foreground">By cost type: {Object.entries(r.byType).map(([k, v]) => `${k} ${money(v)}`).join(" · ") || "no costs logged yet"} · capital {money(r.capital)}</p>
          </>)}
        </CardContent></Card>
      <Register table="asset_costs" title="Asset cost ledger" fields={costFields} {...c} />
    </div>
  );
}

function AuditTab(c: Common) {
  const rows = useRows("asset_audit", c.projectId).data ?? [];
  return (
    <Card><CardHeader><CardTitle className="text-base">Immutable audit trail</CardTitle></CardHeader><CardContent className="space-y-1 text-xs">
      {rows.slice(0, 200).map((r) => <div key={s(r.id)} className="border-b border-border/50 py-1"><b>{new Date(s(r.created_at)).toLocaleString()}</b> · {s(r.entity)} · {s(r.action)} · user {s(r.actor_id).slice(0, 8)}{r.old_value || r.new_value ? <span className="text-muted-foreground"> · {JSON.stringify(r.old_value)} → {JSON.stringify(r.new_value)}</span> : null}</div>)}
      {rows.length === 0 && <p className="text-muted-foreground">No changes recorded yet.</p>}
      <p className="pt-2 text-muted-foreground">Audit entries cannot be edited or deleted.</p>
    </CardContent></Card>
  );
}

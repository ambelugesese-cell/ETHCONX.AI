import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import {
  listProjectsLite, getBimSummary, listBimRecords, upsertBimRecord, deleteBimRecord,
  recordTelemetry, listTelemetry, askBimAi, type BimTable,
} from "@/lib/bim.functions";
import { DashboardShell } from "@/components/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ArrowLeft, Sparkles, Plus, Trash2, Loader2, Boxes, Layers, DollarSign,
  GitMerge, FolderOpen, Camera, Plane, Map, Activity, ClipboardList, Wrench, Send,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/apps/bim")({
  component: BimPage,
});

type FieldDef = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "number" | "date" | "select";
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
};

const DISCIPLINES = ["architectural", "structural", "mep", "civil", "landscape", "infrastructure", "other"];
const MODEL_STATUS = ["wip", "shared", "published", "archived"];
const SEVERITY = ["low", "medium", "high", "critical"];
const CLASH_TYPE = ["hard", "soft", "clearance", "workflow"];
const CLASH_STATUS = ["open", "in_review", "resolved", "approved", "closed"];
const TWIN_STATUS = ["active", "degraded", "offline", "decommissioned"];
const ASSET_STATUS = ["operational", "maintenance", "faulty", "retired"];
const CAPTURE_TYPE = ["lidar", "laser_scan", "drone", "photogrammetry", "satellite", "iot"];

const FIELDS: Record<BimTable, FieldDef[]> = {
  bim_models: [
    { key: "name", label: "Model name", required: true },
    { key: "discipline", label: "Discipline", type: "select", options: DISCIPLINES.map(v => ({ value: v, label: v })) },
    { key: "version", label: "Version" },
    { key: "status", label: "Status", type: "select", options: MODEL_STATUS.map(v => ({ value: v, label: v })) },
    { key: "file_format", label: "Format (IFC/RVT/NWD)" },
    { key: "file_size_mb", label: "Size (MB)", type: "number" },
    { key: "element_count", label: "Elements", type: "number" },
    { key: "lod", label: "LOD (e.g. 300)" },
    { key: "file_url", label: "File URL" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  bim_clashes: [
    { key: "title", label: "Title", required: true },
    { key: "clash_type", label: "Type", type: "select", options: CLASH_TYPE.map(v => ({ value: v, label: v })) },
    { key: "severity", label: "Severity", type: "select", options: SEVERITY.map(v => ({ value: v, label: v })) },
    { key: "status", label: "Status", type: "select", options: CLASH_STATUS.map(v => ({ value: v, label: v })) },
    { key: "discipline_a", label: "Discipline A", type: "select", options: DISCIPLINES.map(v => ({ value: v, label: v })) },
    { key: "discipline_b", label: "Discipline B", type: "select", options: DISCIPLINES.map(v => ({ value: v, label: v })) },
    { key: "element_a", label: "Element A" },
    { key: "element_b", label: "Element B" },
    { key: "location", label: "Location / Grid" },
    { key: "cost_impact", label: "Cost impact", type: "number" },
    { key: "schedule_impact_days", label: "Delay (days)", type: "number" },
    { key: "priority_score", label: "Priority score (0-100)", type: "number" },
    { key: "resolution", label: "Resolution notes", type: "textarea" },
  ],
  bim_issues: [
    { key: "title", label: "Title", required: true },
    { key: "severity", label: "Severity", type: "select", options: SEVERITY.map(v => ({ value: v, label: v })) },
    { key: "status", label: "Status", type: "select", options: CLASH_STATUS.map(v => ({ value: v, label: v })) },
    { key: "location", label: "Location" },
    { key: "element_id", label: "Element ID" },
    { key: "due_date", label: "Due date", type: "date" },
    { key: "description", label: "Description", type: "textarea" },
  ],
  bim_documents: [
    { key: "name", label: "Document name", required: true },
    { key: "doc_type", label: "Type (drawing/spec/report)" },
    { key: "version", label: "Version" },
    { key: "status", label: "ISO 19650 status", type: "select", options: MODEL_STATUS.map(v => ({ value: v, label: v })) },
    { key: "discipline", label: "Discipline", type: "select", options: DISCIPLINES.map(v => ({ value: v, label: v })) },
    { key: "file_url", label: "File URL" },
    { key: "file_size_mb", label: "Size (MB)", type: "number" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  bim_reality_captures: [
    { key: "name", label: "Capture name", required: true },
    { key: "capture_type", label: "Type", type: "select", options: CAPTURE_TYPE.map(v => ({ value: v, label: v })) },
    { key: "captured_at", label: "Captured at", type: "date" },
    { key: "location", label: "Location" },
    { key: "area_sqm", label: "Area (sqm)", type: "number" },
    { key: "point_count", label: "Point count", type: "number" },
    { key: "deviation_mm", label: "Deviation (mm)", type: "number" },
    { key: "file_url", label: "File URL" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  bim_digital_twins: [
    { key: "name", label: "Twin name", required: true },
    { key: "twin_type", label: "Type (building/infra/equipment)" },
    { key: "status", label: "Status", type: "select", options: TWIN_STATUS.map(v => ({ value: v, label: v })) },
    { key: "iot_endpoint", label: "IoT endpoint URL" },
    { key: "sensors_count", label: "Sensors", type: "number" },
    { key: "health_score", label: "Health score (0-100)", type: "number" },
    { key: "energy_kwh_24h", label: "Energy 24h (kWh)", type: "number" },
    { key: "occupancy_pct", label: "Occupancy %", type: "number" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  bim_assets: [
    { key: "asset_tag", label: "Asset tag", required: true },
    { key: "name", label: "Name", required: true },
    { key: "category", label: "Category" },
    { key: "location", label: "Location" },
    { key: "manufacturer", label: "Manufacturer" },
    { key: "model_number", label: "Model" },
    { key: "serial_number", label: "Serial" },
    { key: "install_date", label: "Installed", type: "date" },
    { key: "warranty_until", label: "Warranty until", type: "date" },
    { key: "status", label: "Status", type: "select", options: ASSET_STATUS.map(v => ({ value: v, label: v })) },
    { key: "maintenance_interval_days", label: "Maint. interval (days)", type: "number" },
    { key: "cost_value", label: "Asset value", type: "number" },
  ],
  bim_asset_maintenance: [
    { key: "asset_id", label: "Asset ID (uuid)", required: true },
    { key: "task_type", label: "Task" },
    { key: "scheduled_for", label: "Scheduled for", type: "date" },
    { key: "status", label: "Status" },
    { key: "cost", label: "Cost", type: "number" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  bim_schedule_links: [
    { key: "element_id", label: "Element ID", required: true },
    { key: "element_name", label: "Element name" },
    { key: "sequence", label: "Sequence", type: "number" },
  ],
  bim_cost_links: [
    { key: "element_id", label: "Element ID", required: true },
    { key: "element_name", label: "Element name" },
    { key: "quantity", label: "Quantity", type: "number" },
    { key: "uom", label: "UoM" },
    { key: "unit_cost", label: "Unit cost", type: "number" },
  ],
};

function BimPage() {
  const listProjectsFn = useServerFn(listProjectsLite);
  const summaryFn = useServerFn(getBimSummary);

  const { data: projects } = useQuery({
    queryKey: ["bim-projects"],
    queryFn: () => listProjectsFn(),
  });

  const [projectId, setProjectId] = useState<string | null>(null);
  const activeProjectId = projectId ?? projects?.[0]?.id ?? null;
  const activeProject = projects?.find(p => p.id === activeProjectId);

  const { data: summary } = useQuery({
    queryKey: ["bim-summary", activeProjectId],
    queryFn: () => summaryFn({ data: { projectId: activeProjectId! } }),
    enabled: !!activeProjectId,
    refetchInterval: 60_000,
  });

  return (
    <DashboardShell title="ETCONX BIM" subtitle="Digital Twin & BIM Collaboration Platform · ISO 19650, IFC, COBie">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link to="/apps" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> All super apps
        </Link>
        <div className="flex items-center gap-2">
          <Label className="text-xs text-muted-foreground">Project</Label>
          <Select value={activeProjectId ?? ""} onValueChange={setProjectId}>
            <SelectTrigger className="w-72"><SelectValue placeholder="Select a project" /></SelectTrigger>
            <SelectContent>
              {(projects ?? []).map(p => (
                <SelectItem key={p.id} value={p.id}>{p.name}{p.code ? ` · ${p.code}` : ""}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {!activeProjectId ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">
          No projects yet. <Link to="/apps/projects/list" className="text-primary hover:underline">Create one in ETCONX Projects</Link>.
        </CardContent></Card>
      ) : (
        <>
          {/* KPI band */}
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-8">
            <KpiTile icon={<Boxes className="h-4 w-4" />} label="Models" value={summary?.models_count ?? 0} />
            <KpiTile icon={<GitMerge className="h-4 w-4" />} label="Open clashes" value={summary?.clashes_open ?? 0} tone={summary && summary.clashes_open > 0 ? "amber" : "default"} />
            <KpiTile icon={<GitMerge className="h-4 w-4" />} label="Critical" value={summary?.clashes_critical ?? 0} tone={summary && summary.clashes_critical > 0 ? "red" : "default"} />
            <KpiTile icon={<ClipboardList className="h-4 w-4" />} label="Open issues" value={summary?.issues_open ?? 0} />
            <KpiTile icon={<FolderOpen className="h-4 w-4" />} label="Published docs" value={summary?.documents_published ?? 0} />
            <KpiTile icon={<Activity className="h-4 w-4" />} label="Active twins" value={summary?.twins_active ?? 0} />
            <KpiTile icon={<Wrench className="h-4 w-4" />} label="Assets" value={summary?.assets_total ?? 0} />
            <KpiTile icon={<Wrench className="h-4 w-4" />} label="In maintenance" value={summary?.assets_maintenance ?? 0} tone={summary && summary.assets_maintenance > 0 ? "amber" : "default"} />
          </div>

          {activeProject && (
            <div className="mb-4 text-xs text-muted-foreground">
              Active: <span className="font-medium text-foreground">{activeProject.name}</span> · {activeProject.country} · {activeProject.currency}
            </div>
          )}

          <Tabs defaultValue="models">
            <TabsList className="flex flex-wrap h-auto">
              <TabsTrigger value="models"><Boxes className="mr-1.5 h-3.5 w-3.5" />3D Models</TabsTrigger>
              <TabsTrigger value="fourD"><Layers className="mr-1.5 h-3.5 w-3.5" />4D Sequence</TabsTrigger>
              <TabsTrigger value="fiveD"><DollarSign className="mr-1.5 h-3.5 w-3.5" />5D Cost</TabsTrigger>
              <TabsTrigger value="clashes"><GitMerge className="mr-1.5 h-3.5 w-3.5" />Clashes</TabsTrigger>
              <TabsTrigger value="issues"><ClipboardList className="mr-1.5 h-3.5 w-3.5" />Coordination</TabsTrigger>
              <TabsTrigger value="cde"><FolderOpen className="mr-1.5 h-3.5 w-3.5" />CDE (ISO 19650)</TabsTrigger>
              <TabsTrigger value="reality"><Camera className="mr-1.5 h-3.5 w-3.5" />Reality Capture</TabsTrigger>
              <TabsTrigger value="drones"><Plane className="mr-1.5 h-3.5 w-3.5" />Drone & GIS</TabsTrigger>
              <TabsTrigger value="twins"><Activity className="mr-1.5 h-3.5 w-3.5" />Digital Twins</TabsTrigger>
              <TabsTrigger value="assets"><Wrench className="mr-1.5 h-3.5 w-3.5" />Assets (AIM)</TabsTrigger>
              <TabsTrigger value="ai"><Sparkles className="mr-1.5 h-3.5 w-3.5" />AI Copilot</TabsTrigger>
            </TabsList>

            <TabsContent value="models"><CrudPanel projectId={activeProjectId} table="bim_models" title="3D BIM Models" subtitle="Multidisciplinary federated models · IFC/Revit/Navisworks" /></TabsContent>
            <TabsContent value="fourD"><CrudPanel projectId={activeProjectId} table="bim_schedule_links" title="4D Schedule Links" subtitle="Link model elements to schedule tasks for sequencing simulation" /></TabsContent>
            <TabsContent value="fiveD"><CrudPanel projectId={activeProjectId} table="bim_cost_links" title="5D Cost Links" subtitle="Quantity takeoff and BOQ linked to cost items" /></TabsContent>
            <TabsContent value="clashes"><CrudPanel projectId={activeProjectId} table="bim_clashes" title="Clash Detection" subtitle="Hard, soft and clearance clashes · resolving with a cost impact auto-syncs to ETCONX cost items" /></TabsContent>
            <TabsContent value="issues"><CrudPanel projectId={activeProjectId} table="bim_issues" title="Model Coordination Issues" subtitle="BIM issues, markups and review actions" /></TabsContent>
            <TabsContent value="cde"><CrudPanel projectId={activeProjectId} table="bim_documents" title="Common Data Environment" subtitle="ISO 19650 document lifecycle: WIP → Shared → Published → Archived" /></TabsContent>
            <TabsContent value="reality"><CrudPanel projectId={activeProjectId} table="bim_reality_captures" title="Reality Capture" subtitle="LiDAR, laser scans, photogrammetry, satellite, IoT" /></TabsContent>
            <TabsContent value="drones">
              <Card><CardHeader><CardTitle className="text-base flex items-center gap-2"><Plane className="h-4 w-4" />Drone surveys & GIS</CardTitle></CardHeader>
                <CardContent><p className="text-sm text-muted-foreground">Drone flights, orthomosaics and GIS layers are captured as reality captures with type <Badge variant="outline">drone</Badge> or <Badge variant="outline">satellite</Badge>. Switch to the Reality Capture tab to register a new survey.</p></CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="twins"><TwinsPanel projectId={activeProjectId} /></TabsContent>
            <TabsContent value="assets"><CrudPanel projectId={activeProjectId} table="bim_assets" title="Asset Information Models" subtitle="Lifecycle asset registry · warranty, maintenance, COBie handover" /></TabsContent>
            <TabsContent value="ai"><AiCopilot projectId={activeProjectId} /></TabsContent>
          </Tabs>
        </>
      )}
    </DashboardShell>
  );
}

// ---------- Components ----------

function KpiTile({ icon, label, value, tone = "default" }: { icon: React.ReactNode; label: string; value: number | string; tone?: "default" | "amber" | "red" }) {
  const toneCls = tone === "red" ? "border-destructive/40 bg-destructive/5" : tone === "amber" ? "border-amber-500/40 bg-amber-500/5" : "";
  return (
    <Card className={toneCls}>
      <CardContent className="p-3">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">{icon}{label}</div>
        <div className="mt-1 font-display text-xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}

function CrudPanel({ projectId, table, title, subtitle }: { projectId: string; table: BimTable; title: string; subtitle: string }) {
  const qc = useQueryClient();
  const listFn = useServerFn(listBimRecords);
  const upsertFn = useServerFn(upsertBimRecord);
  const deleteFn = useServerFn(deleteBimRecord);

  const { data: rows, isLoading } = useQuery({
    queryKey: ["bim", table, projectId],
    queryFn: () => listFn({ data: { projectId, table } }),
  });

  const fields = FIELDS[table];
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);

  const saveMut = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      upsertFn({ data: { projectId, table, payload, id: editing?.id as string | undefined } }),
    onSuccess: () => {
      toast.success("Saved");
      qc.invalidateQueries({ queryKey: ["bim", table, projectId] });
      qc.invalidateQueries({ queryKey: ["bim-summary", projectId] });
      setOpen(false); setEditing(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const delMut = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { table, id } }),
    onSuccess: () => {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["bim", table, projectId] });
      qc.invalidateQueries({ queryKey: ["bim-summary", projectId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const primaryCols = useMemo(() => fields.slice(0, 4).map(f => f.key), [fields]);
  const titleKey = fields[0]?.key ?? "id";

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
        <div>
          <CardTitle className="text-base">{title}</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={() => setEditing(null)}><Plus className="mr-1 h-4 w-4" />New</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>{editing ? "Edit" : "Create"} {title}</DialogTitle></DialogHeader>
            <DynamicForm
              fields={fields}
              initial={editing ?? {}}
              submitting={saveMut.isPending}
              onSubmit={(payload) => saveMut.mutate(payload)}
            />
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (rows?.length ?? 0) === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">No records yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr>
                  {primaryCols.map(c => <th key={c} className="py-2 pr-4">{fields.find(f => f.key === c)?.label ?? c}</th>)}
                  <th className="py-2 pr-4">Updated</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody>
                {(rows as Record<string, unknown>[]).map((r) => (
                  <tr key={String(r.id)} className="border-t border-border/60 hover:bg-accent/30">
                    {primaryCols.map(c => (
                      <td key={c} className="py-2 pr-4">
                        {c === titleKey
                          ? <button className="text-left font-medium hover:underline" onClick={() => { setEditing(r); setOpen(true); }}>{String(r[c] ?? "—")}</button>
                          : isStatusKey(c) ? <Badge variant="secondary" className="capitalize">{String(r[c] ?? "—").replace(/_/g, " ")}</Badge>
                          : <span className="text-muted-foreground">{formatCell(r[c])}</span>}
                      </td>
                    ))}
                    <td className="py-2 pr-4 text-xs text-muted-foreground">{r.updated_at ? new Date(String(r.updated_at)).toLocaleDateString() : "—"}</td>
                    <td className="py-2 text-right">
                      <Button size="icon" variant="ghost" onClick={() => { if (confirm("Delete this record?")) delMut.mutate(String(r.id)); }}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function isStatusKey(k: string) {
  return ["status", "severity", "clash_type", "discipline", "discipline_a", "discipline_b", "capture_type"].includes(k);
}

function formatCell(v: unknown): string {
  if (v == null || v === "") return "—";
  if (typeof v === "number") return v.toLocaleString();
  return String(v);
}

function DynamicForm({ fields, initial, submitting, onSubmit }: { fields: FieldDef[]; initial: Record<string, unknown>; submitting: boolean; onSubmit: (p: Record<string, unknown>) => void }) {
  const [state, setState] = useState<Record<string, unknown>>(() => {
    const init: Record<string, unknown> = {};
    for (const f of fields) init[f.key] = initial[f.key] ?? "";
    return init;
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const payload: Record<string, unknown> = {};
        for (const f of fields) {
          const v = state[f.key];
          if (v === "" || v == null) continue;
          payload[f.key] = f.type === "number" ? Number(v) : v;
        }
        onSubmit(payload);
      }}
      className="space-y-3"
    >
      <div className="grid gap-3 md:grid-cols-2 max-h-[60vh] overflow-y-auto pr-1">
        {fields.map(f => (
          <div key={f.key} className={f.type === "textarea" ? "md:col-span-2" : ""}>
            <Label className="text-xs">{f.label}{f.required && <span className="text-destructive"> *</span>}</Label>
            {f.type === "textarea" ? (
              <Textarea rows={3} value={String(state[f.key] ?? "")} onChange={e => setState(s => ({ ...s, [f.key]: e.target.value }))} />
            ) : f.type === "select" ? (
              <Select value={String(state[f.key] ?? "")} onValueChange={(v) => setState(s => ({ ...s, [f.key]: v }))}>
                <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                <SelectContent>
                  {f.options?.map(o => <SelectItem key={o.value} value={o.value} className="capitalize">{o.label.replace(/_/g, " ")}</SelectItem>)}
                </SelectContent>
              </Select>
            ) : (
              <Input
                type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                placeholder={f.placeholder}
                value={String(state[f.key] ?? "")}
                onChange={e => setState(s => ({ ...s, [f.key]: e.target.value }))}
                required={f.required}
                step={f.type === "number" ? "any" : undefined}
              />
            )}
          </div>
        ))}
      </div>
      <DialogFooter>
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}Save
        </Button>
      </DialogFooter>
    </form>
  );
}

// ----- Digital Twins panel with telemetry -----
function TwinsPanel({ projectId }: { projectId: string }) {
  const listFn = useServerFn(listBimRecords);
  const { data: twins } = useQuery({
    queryKey: ["bim", "bim_digital_twins", projectId],
    queryFn: () => listFn({ data: { projectId, table: "bim_digital_twins" } }),
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const activeId = selectedId ?? (twins?.[0] as Record<string, unknown> | undefined)?.id as string | undefined ?? null;

  return (
    <div className="space-y-4">
      <CrudPanel projectId={projectId} table="bim_digital_twins" title="Digital Twins" subtitle="Live BIM + IoT synchronization · sensors, sustainability, occupancy" />
      {activeId && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Telemetry stream</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">Live IoT readings for the selected twin</p>
              </div>
              <Select value={activeId ?? ""} onValueChange={setSelectedId}>
                <SelectTrigger className="w-64"><SelectValue placeholder="Select twin" /></SelectTrigger>
                <SelectContent>
                  {(twins as Record<string, unknown>[] | undefined ?? []).map(t => (
                    <SelectItem key={String(t.id)} value={String(t.id)}>{String(t.name)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <TelemetryPanel projectId={projectId} twinId={activeId} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function TelemetryPanel({ projectId, twinId }: { projectId: string; twinId: string }) {
  const qc = useQueryClient();
  const listFn = useServerFn(listTelemetry);
  const recordFn = useServerFn(recordTelemetry);
  const { data: rows } = useQuery({
    queryKey: ["telemetry", twinId],
    queryFn: () => listFn({ data: { twinId } }),
    refetchInterval: 15_000,
  });
  const [metric, setMetric] = useState("temperature");
  const [value, setValue] = useState("");
  const [unit, setUnit] = useState("C");

  const addMut = useMutation({
    mutationFn: () => recordFn({ data: { projectId, twinId, metric, value: Number(value), unit } }),
    onSuccess: () => { setValue(""); qc.invalidateQueries({ queryKey: ["telemetry", twinId] }); toast.success("Telemetry recorded"); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
        <Input placeholder="Metric" value={metric} onChange={e => setMetric(e.target.value)} />
        <Input type="number" step="any" placeholder="Value" value={value} onChange={e => setValue(e.target.value)} />
        <Input placeholder="Unit" value={unit} onChange={e => setUnit(e.target.value)} />
        <Button onClick={() => addMut.mutate()} disabled={!value || addMut.isPending}>
          {addMut.isPending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Plus className="mr-1 h-4 w-4" />}Record
        </Button>
      </div>
      <div className="max-h-72 overflow-y-auto rounded-md border border-border/60">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase text-muted-foreground">
            <tr><th className="py-2 px-3">Metric</th><th className="py-2 px-3">Value</th><th className="py-2 px-3">Unit</th><th className="py-2 px-3">Recorded</th></tr>
          </thead>
          <tbody>
            {(rows as Record<string, unknown>[] | undefined ?? []).map((r) => (
              <tr key={String(r.id)} className="border-t border-border/60">
                <td className="py-2 px-3">{String(r.metric)}</td>
                <td className="py-2 px-3 font-mono">{Number(r.value).toLocaleString()}</td>
                <td className="py-2 px-3 text-muted-foreground">{String(r.unit ?? "")}</td>
                <td className="py-2 px-3 text-xs text-muted-foreground">{new Date(String(r.recorded_at)).toLocaleString()}</td>
              </tr>
            ))}
            {(rows?.length ?? 0) === 0 && <tr><td colSpan={4} className="py-6 text-center text-sm text-muted-foreground">No telemetry yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ----- AI Copilot -----
function AiCopilot({ projectId }: { projectId: string }) {
  const askFn = useServerFn(askBimAi);
  const [persona, setPersona] = useState<"manager" | "clash" | "twin" | "simulation">("manager");
  const [prompt, setPrompt] = useState("");
  const [history, setHistory] = useState<{ q: string; a: string }[]>([]);

  const askMut = useMutation({
    mutationFn: () => askFn({ data: { projectId, prompt, persona } }),
    onSuccess: (res) => { setHistory(h => [{ q: prompt, a: res.answer }, ...h]); setPrompt(""); },
    onError: (e: Error) => toast.error(e.message),
  });

  const suggestions = [
    "Which clashes should we resolve first based on cost and safety impact?",
    "Are any digital twins showing anomalies?",
    "Generate an ISO 19650 BIM coordination report summary.",
    "Predict the next maintenance windows for the asset portfolio.",
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" />AI BIM Copilot</CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">Powered by live BIM, clash, twin and project data. Switch persona for specialised analysis.</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(["manager", "clash", "twin", "simulation"] as const).map(p => (
            <Button key={p} size="sm" variant={persona === p ? "default" : "outline"} onClick={() => setPersona(p)} className="capitalize">{p}</Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {suggestions.map(s => (
            <Button key={s} size="sm" variant="ghost" className="text-xs" onClick={() => setPrompt(s)}>{s}</Button>
          ))}
        </div>
        <div className="flex gap-2">
          <Textarea rows={2} placeholder="Ask about clashes, models, twins, ISO 19650 compliance, maintenance…" value={prompt} onChange={e => setPrompt(e.target.value)} />
          <Button onClick={() => askMut.mutate()} disabled={!prompt.trim() || askMut.isPending}>
            {askMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
        <div className="space-y-3">
          {history.map((h, i) => (
            <div key={i} className="rounded-lg border border-border/60 bg-card/40 p-3">
              <p className="mb-2 text-xs text-muted-foreground">Q: {h.q}</p>
              <div className="prose prose-sm prose-invert max-w-none whitespace-pre-wrap text-sm">{h.a}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  getProject, getProjectEvm, listChildren, upsertChild, deleteChild, askProjectsAi,
  getGanttData, recalcCpm, getResourceUtilization, getWorkforceForecast,
  runMonteCarlo, listRiskSimulations, deleteRiskSimulation, getRiskHeatmap,
  signDailyLogUpload, attachDailyLogPhoto, getDailyLogPhotoUrls,
  type ChildTable,
} from "@/lib/projects.functions";
import { supabase } from "@/integrations/supabase/client";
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
  ArrowLeft, Sparkles, Plus, Trash2, Loader2, LayoutDashboard, Calendar, DollarSign,
  ShieldAlert, AlertTriangle, FileQuestion, GitCompare, ClipboardList, Users2, FileText,
  CheckCircle2, HardHat, Activity, FolderOpen, GanttChart, CloudRain, TrendingUp, RefreshCw,
  Camera, Dice5,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/apps/projects/$projectId")({
  component: ProjectDetailPage,
});

function ProjectDetailPage() {
  const { projectId } = Route.useParams();
  const getFn = useServerFn(getProject);
  const evmFn = useServerFn(getProjectEvm);

  const { data: project, isLoading } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => getFn({ data: { id: projectId } }),
  });
  const { data: evm } = useQuery({
    queryKey: ["project-evm", projectId],
    queryFn: () => evmFn({ data: { projectId } }),
    refetchInterval: 30_000,
  });

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  if (!project) return <p>Project not found.</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/apps/projects/list" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> All projects
        </Link>
      </div>

      {/* Project header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold">{project.name}</h2>
              {project.code && <p className="text-sm text-muted-foreground">{project.code}</p>}
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <Badge variant="outline">{project.country}</Badge>
                <Badge variant="outline">{project.currency}</Badge>
                <Badge variant="outline">{project.delivery_method.replace(/_/g, " ")}</Badge>
                <Badge variant="secondary">{project.status}</Badge>
                <Badge variant="secondary">Health: {project.health}</Badge>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
              <Stat label="Budget" value={`${Number(project.budget ?? 0).toLocaleString()} ${project.currency}`} />
              <Stat label="Progress" value={`${Number(project.progress_percent ?? 0)}%`} />
              <Stat label="CPI" value={evm ? Number(evm.cpi).toFixed(2) : "—"} />
              <Stat label="SPI" value={evm ? Number(evm.spi).toFixed(2) : "—"} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="flex h-auto flex-wrap justify-start gap-1 bg-card/40 p-1">
          {TABS.map((t) => (
            <TabsTrigger key={t.id} value={t.id} className="gap-1.5 text-xs">{t.icon}{t.label}</TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview"><OverviewTab project={project} evm={evm} /></TabsContent>
        <TabsContent value="schedule"><CrudPanel projectId={projectId} table="schedule_tasks" cfg={SCHEDULE_CFG} /></TabsContent>
        <TabsContent value="gantt"><GanttTab projectId={projectId} /></TabsContent>
        <TabsContent value="calendars"><CrudPanel projectId={projectId} table="project_calendars" cfg={CALENDARS_CFG} /></TabsContent>
        <TabsContent value="weather"><CrudPanel projectId={projectId} table="weather_events" cfg={WEATHER_CFG} /></TabsContent>
        <TabsContent value="resources"><CrudPanel projectId={projectId} table="resources" cfg={RESOURCES_CFG} /></TabsContent>
        <TabsContent value="assignments"><CrudPanel projectId={projectId} table="resource_assignments" cfg={ASSIGNMENTS_CFG} /></TabsContent>
        <TabsContent value="utilization"><UtilizationTab projectId={projectId} /></TabsContent>
        <TabsContent value="cost"><CostTab projectId={projectId} evm={evm} currency={project.currency} /></TabsContent>
        <TabsContent value="risks"><CrudPanel projectId={projectId} table="risks" cfg={RISKS_CFG} /></TabsContent>
        <TabsContent value="montecarlo"><MonteCarloTab projectId={projectId} /></TabsContent>
        <TabsContent value="issues"><CrudPanel projectId={projectId} table="issues" cfg={ISSUES_CFG} /></TabsContent>
        <TabsContent value="rfis"><CrudPanel projectId={projectId} table="rfis" cfg={RFIS_CFG} /></TabsContent>
        <TabsContent value="changes"><CrudPanel projectId={projectId} table="change_orders" cfg={CHANGES_CFG} /></TabsContent>
        <TabsContent value="logs"><LogsTab projectId={projectId} /></TabsContent>
        <TabsContent value="meetings"><CrudPanel projectId={projectId} table="meetings" cfg={MEETINGS_CFG} /></TabsContent>
        <TabsContent value="docs"><CrudPanel projectId={projectId} table="project_documents" cfg={DOCS_CFG} /></TabsContent>
        <TabsContent value="quality"><CrudPanel projectId={projectId} table="quality_inspections" cfg={QUALITY_CFG} /></TabsContent>
        <TabsContent value="ncrs"><CrudPanel projectId={projectId} table="ncrs" cfg={NCRS_CFG} /></TabsContent>
        <TabsContent value="safety"><CrudPanel projectId={projectId} table="safety_incidents" cfg={SAFETY_CFG} /></TabsContent>
        <TabsContent value="observations"><CrudPanel projectId={projectId} table="safety_observations" cfg={OBSERVATIONS_CFG} /></TabsContent>
        <TabsContent value="ai"><AiTab projectId={projectId} /></TabsContent>
      </Tabs>
    </div>
  );
}

const TABS = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard className="h-3.5 w-3.5" /> },
  { id: "schedule", label: "Schedule", icon: <Calendar className="h-3.5 w-3.5" /> },
  { id: "gantt", label: "Gantt / CPM", icon: <GanttChart className="h-3.5 w-3.5" /> },
  { id: "calendars", label: "Calendars", icon: <Calendar className="h-3.5 w-3.5" /> },
  { id: "weather", label: "Weather", icon: <CloudRain className="h-3.5 w-3.5" /> },
  { id: "resources", label: "Resources", icon: <Users2 className="h-3.5 w-3.5" /> },
  { id: "assignments", label: "Assignments", icon: <Users2 className="h-3.5 w-3.5" /> },
  { id: "utilization", label: "Utilization", icon: <TrendingUp className="h-3.5 w-3.5" /> },
  { id: "cost", label: "Cost / EVM", icon: <DollarSign className="h-3.5 w-3.5" /> },
  { id: "risks", label: "Risks", icon: <ShieldAlert className="h-3.5 w-3.5" /> },
  { id: "montecarlo", label: "Monte Carlo", icon: <Dice5 className="h-3.5 w-3.5" /> },
  { id: "issues", label: "Issues", icon: <AlertTriangle className="h-3.5 w-3.5" /> },
  { id: "rfis", label: "RFIs", icon: <FileQuestion className="h-3.5 w-3.5" /> },
  { id: "changes", label: "Change Orders", icon: <GitCompare className="h-3.5 w-3.5" /> },
  { id: "logs", label: "Daily Logs", icon: <ClipboardList className="h-3.5 w-3.5" /> },
  { id: "meetings", label: "Meetings", icon: <Users2 className="h-3.5 w-3.5" /> },
  { id: "docs", label: "Documents", icon: <FolderOpen className="h-3.5 w-3.5" /> },
  { id: "quality", label: "Quality", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  { id: "ncrs", label: "NCRs", icon: <FileText className="h-3.5 w-3.5" /> },
  { id: "safety", label: "Safety", icon: <HardHat className="h-3.5 w-3.5" /> },
  { id: "observations", label: "Observations", icon: <Activity className="h-3.5 w-3.5" /> },
  { id: "ai", label: "AI Copilot", icon: <Sparkles className="h-3.5 w-3.5" /> },
];

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-display text-lg font-bold">{value}</p>
    </div>
  );
}

function OverviewTab({ project, evm }: { project: { description: string | null; client_name: string | null; contractor_name: string | null; start_date: string | null; end_date: string | null; contract_type: string | null; region: string | null; city: string | null }; evm?: { pv: number; ev: number; ac: number; cpi: number; spi: number; eac: number; etc: number; bac: number } }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle className="text-base">Details</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          {project.description && <p className="text-muted-foreground">{project.description}</p>}
          <Row label="Client" value={project.client_name} />
          <Row label="Contractor" value={project.contractor_name} />
          <Row label="Contract type" value={project.contract_type} />
          <Row label="Location" value={[project.city, project.region].filter(Boolean).join(", ")} />
          <Row label="Start" value={project.start_date} />
          <Row label="End" value={project.end_date} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Earned Value Management</CardTitle></CardHeader>
        <CardContent>
          {!evm ? <p className="text-sm text-muted-foreground">Loading…</p> : (
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                ["PV", evm.pv], ["EV", evm.ev], ["AC", evm.ac], ["BAC", evm.bac],
                ["CPI", evm.cpi], ["SPI", evm.spi], ["EAC", evm.eac], ["ETC", evm.etc],
              ].map(([k, v]) => (
                <div key={k as string} className="rounded-lg border border-border bg-background/60 p-3">
                  <p className="text-xs uppercase text-muted-foreground">{k}</p>
                  <p className="mt-1 font-display text-lg font-bold">{typeof v === "number" ? (k === "CPI" || k === "SPI" ? v.toFixed(2) : v.toLocaleString()) : "—"}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex justify-between gap-3 border-t border-border py-1.5 first:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span>{value || "—"}</span>
    </div>
  );
}

function CostTab({ projectId, evm, currency }: { projectId: string; evm?: { pv: number; ev: number; ac: number; cpi: number; spi: number; eac: number; etc: number; bac: number }; currency: string }) {
  return (
    <div className="space-y-4">
      {evm && (
        <Card>
          <CardHeader><CardTitle className="text-base">EVM — {currency}</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              {[["Planned Value", evm.pv], ["Earned Value", evm.ev], ["Actual Cost", evm.ac], ["Budget at Completion", evm.bac]].map(([k, v]) => (
                <div key={k as string} className="rounded-lg border border-border bg-background/60 p-3">
                  <p className="text-xs uppercase text-muted-foreground">{k}</p>
                  <p className="mt-1 font-display text-lg font-bold">{Number(v).toLocaleString()}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
              {[["CPI", evm.cpi.toFixed(2), evm.cpi >= 1 ? "ok" : "bad"], ["SPI", evm.spi.toFixed(2), evm.spi >= 1 ? "ok" : "bad"], ["EAC", Number(evm.eac).toLocaleString(), "neutral"], ["ETC", Number(evm.etc).toLocaleString(), "neutral"]].map(([k, v, tone]) => (
                <div key={k as string} className="rounded-lg border border-border bg-background/60 p-3">
                  <p className="text-xs uppercase text-muted-foreground">{k}</p>
                  <p className={`mt-1 font-display text-lg font-bold ${tone === "bad" ? "text-rose-500" : tone === "ok" ? "text-emerald-500" : ""}`}>{v}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      <CrudPanel projectId={projectId} table="cost_items" cfg={COST_CFG} />
    </div>
  );
}

// ============================ GENERIC CRUD PANEL ============================

type FieldType = "text" | "textarea" | "number" | "date" | "datetime" | "select";
type FieldDef = { name: string; label: string; type: FieldType; options?: string[]; required?: boolean; placeholder?: string };
type CrudConfig = {
  title: string;
  subtitle: string;
  emptyText: string;
  fields: FieldDef[];
  columns: { name: string; label: string; render?: (row: Record<string, unknown>) => React.ReactNode }[];
  defaults: Record<string, unknown>;
};

function CrudPanel({ projectId, table, cfg }: { projectId: string; table: ChildTable; cfg: CrudConfig }) {
  const listFn = useServerFn(listChildren);
  const upsertFn = useServerFn(upsertChild);
  const delFn = useServerFn(deleteChild);
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["children", table, projectId],
    queryFn: () => listFn({ data: { table, projectId } }),
  });

  const create = useMutation({
    mutationFn: (values: Record<string, unknown>) => upsertFn({ data: { table, projectId, values } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["children", table, projectId] });
      qc.invalidateQueries({ queryKey: ["project-evm", projectId] });
      qc.invalidateQueries({ queryKey: ["projects-dashboard"] });
      setOpen(false);
      toast.success("Saved");
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => delFn({ data: { table, projectId, id } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["children", table, projectId] }); toast.success("Deleted"); },
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-lg font-semibold">{cfg.title}</h3>
          <p className="text-sm text-muted-foreground">{cfg.subtitle}</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="mr-1.5 h-4 w-4" /> Add</Button></DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>New {cfg.title.toLowerCase().replace(/s$/, "")}</DialogTitle></DialogHeader>
            <DynamicForm fields={cfg.fields} defaults={cfg.defaults} onSubmit={(v) => create.mutate(v)} pending={create.isPending} />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
      ) : !data || data.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">{cfg.emptyText}</CardContent></Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-card/50 text-left text-xs uppercase text-muted-foreground">
                  <tr>
                    {cfg.columns.map((c) => <th key={c.name} className="px-4 py-2.5">{c.label}</th>)}
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {(data as Record<string, unknown>[]).map((row) => (
                    <tr key={row.id as string} className="border-t border-border">
                      {cfg.columns.map((c) => (
                        <td key={c.name} className="px-4 py-2.5 text-muted-foreground">
                          {c.render ? c.render(row) : String(row[c.name] ?? "—")}
                        </td>
                      ))}
                      <td className="px-4 text-right">
                        <button onClick={() => confirm("Delete?") && remove.mutate(row.id as string)} className="text-muted-foreground hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function DynamicForm({ fields, defaults, onSubmit, pending }: { fields: FieldDef[]; defaults: Record<string, unknown>; onSubmit: (v: Record<string, unknown>) => void; pending: boolean }) {
  const [v, setV] = useState<Record<string, unknown>>(defaults);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(v); }} className="space-y-3">
      {fields.map((f) => (
        <div key={f.name}>
          <Label className="mb-1.5 block text-xs">{f.label}{f.required && " *"}</Label>
          {f.type === "textarea" ? (
            <Textarea rows={2} value={(v[f.name] as string) ?? ""} onChange={(e) => setV({ ...v, [f.name]: e.target.value })} placeholder={f.placeholder} />
          ) : f.type === "select" ? (
            <Select value={(v[f.name] as string) ?? ""} onValueChange={(val) => setV({ ...v, [f.name]: val })}>
              <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
              <SelectContent>{f.options!.map((o) => <SelectItem key={o} value={o}>{o.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
            </Select>
          ) : (
            <Input
              required={f.required}
              type={f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "datetime" ? "datetime-local" : "text"}
              step={f.type === "number" ? "any" : undefined}
              value={(v[f.name] as string | number) ?? ""}
              onChange={(e) => setV({ ...v, [f.name]: f.type === "number" ? Number(e.target.value) : e.target.value })}
              placeholder={f.placeholder}
            />
          )}
        </div>
      ))}
      <DialogFooter>
        <Button type="submit" disabled={pending}>{pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} Save</Button>
      </DialogFooter>
    </form>
  );
}

// ============================ AI TAB ============================

function AiTab({ projectId }: { projectId: string }) {
  const askFn = useServerFn(askProjectsAi);
  const [q, setQ] = useState("");
  const [includeBim, setIncludeBim] = useState(true);
  const [answer, setAnswer] = useState<string | null>(null);
  const ask = useMutation({
    mutationFn: (question: string) => askFn({ data: { question, projectId, includeBim } }),
    onSuccess: (r) => setAnswer(r.answer),
    onError: (e) => toast.error((e as Error).message),
  });
  const prompts = [
    "Summarize project health, EVM, critical path and top risks.",
    "Which unresolved BIM clashes pose the biggest cost risk?",
    "Are any resources overallocated this month?",
    "Predict completion date based on current SPI and weather impact.",
    "List top 3 proactive actions for this week.",
  ];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Sparkles className="h-4 w-4 text-primary" /> Project AI Copilot</CardTitle>
        <p className="text-xs text-muted-foreground">Unified grounding across Projects, BIM clashes, digital twins, and resource utilization.</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {prompts.map((p) => <button key={p} onClick={() => setQ(p)} className="rounded-full border border-border bg-background/60 px-3 py-1 text-xs hover:bg-accent">{p}</button>)}
        </div>
        <Textarea value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask anything about this project…" rows={2} />
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input type="checkbox" checked={includeBim} onChange={(e) => setIncludeBim(e.target.checked)} className="h-3.5 w-3.5" />
            Include BIM clashes, digital twins &amp; resource utilization
          </label>
          <Button onClick={() => q.trim() && ask.mutate(q)} disabled={ask.isPending || !q.trim()}>
            {ask.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />} Ask
          </Button>
        </div>
        {answer && <div className="rounded-lg border border-border bg-background/60 p-4 text-sm whitespace-pre-wrap">{answer}</div>}
      </CardContent>
    </Card>
  );
}

// ============================ MODULE CONFIGS ============================

const WORKFLOW = ["draft", "open", "in_review", "approved", "rejected", "closed"];
const PRIORITY = ["low", "medium", "high", "critical"];

const SCHEDULE_CFG: CrudConfig = {
  title: "Schedule Tasks",
  subtitle: "WBS, dates, dependencies, baseline, weather impact. CPM-ready.",
  emptyText: "No tasks. Add tasks to begin scheduling.",
  fields: [
    { name: "wbs", label: "WBS code", type: "text", placeholder: "1.2.3" },
    { name: "name", label: "Task name", type: "text", required: true },
    { name: "description", label: "Description", type: "textarea" },
    { name: "start_date", label: "Start", type: "date" },
    { name: "end_date", label: "End", type: "date" },
    { name: "duration_days", label: "Duration (days)", type: "number" },
    { name: "percent_complete", label: "% complete", type: "number" },
    { name: "predecessors", label: "Predecessor task IDs (comma-sep)", type: "text" },
    { name: "dependency_type", label: "Dependency", type: "select", options: ["FS", "SS", "FF", "SF"] },
    { name: "lag_days", label: "Lag (days)", type: "number" },
    { name: "weather_impact_days", label: "Weather impact (days)", type: "number" },
    { name: "baseline_start", label: "Baseline start", type: "date" },
    { name: "baseline_end", label: "Baseline end", type: "date" },
    { name: "float_days", label: "Float (days)", type: "number" },
  ],
  columns: [
    { name: "wbs", label: "WBS" },
    { name: "name", label: "Task" },
    { name: "start_date", label: "Start" },
    { name: "end_date", label: "End" },
    { name: "is_critical", label: "CPM", render: (r) => r.is_critical ? <Badge variant="destructive">Critical</Badge> : <Badge variant="secondary">{Number(r.float_days ?? 0)}d float</Badge> },
    { name: "percent_complete", label: "% Done", render: (r) => `${Number(r.percent_complete ?? 0)}%` },
  ],
  defaults: { percent_complete: 0, float_days: 0, dependency_type: "FS", lag_days: 0, weather_impact_days: 0 },
};

const RESOURCES_CFG: CrudConfig = {
  title: "Resources",
  subtitle: "Labor, equipment, subcontractors, materials.",
  emptyText: "No resources yet.",
  fields: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "resource_type", label: "Type", type: "select", options: ["labor", "equipment", "material", "subcontractor", "specialist"] },
    { name: "unit", label: "Unit", type: "text", placeholder: "hour, day, m³" },
    { name: "rate", label: "Rate", type: "number" },
    { name: "currency", label: "Currency", type: "text" },
    { name: "availability", label: "Availability %", type: "number" },
    { name: "skills", label: "Skills / Notes", type: "textarea" },
  ],
  columns: [
    { name: "name", label: "Name" },
    { name: "resource_type", label: "Type" },
    { name: "rate", label: "Rate" },
    { name: "currency", label: "Cur" },
    { name: "availability", label: "Avail %" },
  ],
  defaults: { resource_type: "labor", unit: "hour", rate: 0, currency: "USD", availability: 100 },
};

const COST_CFG: CrudConfig = {
  title: "Cost Items",
  subtitle: "Budget, committed, actual, forecast & EVM values.",
  emptyText: "No cost items.",
  fields: [
    { name: "category", label: "Category", type: "text", placeholder: "e.g. concrete works" },
    { name: "description", label: "Description", type: "text", required: true },
    { name: "budget", label: "Budget", type: "number" },
    { name: "committed", label: "Committed", type: "number" },
    { name: "actual", label: "Actual", type: "number" },
    { name: "forecast", label: "Forecast", type: "number" },
    { name: "planned_value", label: "Planned Value (PV)", type: "number" },
    { name: "earned_value", label: "Earned Value (EV)", type: "number" },
    { name: "currency", label: "Currency", type: "text" },
    { name: "period_date", label: "Period date", type: "date" },
  ],
  columns: [
    { name: "category", label: "Category" },
    { name: "description", label: "Description" },
    { name: "budget", label: "Budget" },
    { name: "actual", label: "Actual" },
    { name: "forecast", label: "Forecast" },
    { name: "currency", label: "Cur" },
  ],
  defaults: { budget: 0, committed: 0, actual: 0, forecast: 0, planned_value: 0, earned_value: 0, currency: "USD" },
};

const RISKS_CFG: CrudConfig = {
  title: "Risk Register",
  subtitle: "Probability × Impact = Score. Political, financial, environmental, regulatory.",
  emptyText: "No risks identified.",
  fields: [
    { name: "title", label: "Risk", type: "text", required: true },
    { name: "description", label: "Description", type: "textarea" },
    { name: "category", label: "Category", type: "text", placeholder: "schedule, cost, safety, political…" },
    { name: "probability", label: "Probability (1–5)", type: "number" },
    { name: "impact", label: "Impact (1–5)", type: "number" },
    { name: "mitigation", label: "Mitigation plan", type: "textarea" },
    { name: "status", label: "Status", type: "select", options: WORKFLOW },
    { name: "due_date", label: "Due date", type: "date" },
  ],
  columns: [
    { name: "title", label: "Risk" },
    { name: "category", label: "Category" },
    { name: "probability", label: "P" },
    { name: "impact", label: "I" },
    { name: "score", label: "Score", render: (r) => <Badge variant={Number(r.score ?? 0) >= 15 ? "destructive" : "secondary"}>{r.score as number}</Badge> },
    { name: "status", label: "Status" },
  ],
  defaults: { probability: 3, impact: 3, status: "open" },
};

const ISSUES_CFG: CrudConfig = {
  title: "Issues",
  subtitle: "Track, escalate, resolve project issues.",
  emptyText: "No open issues.",
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "description", label: "Description", type: "textarea" },
    { name: "priority", label: "Priority", type: "select", options: PRIORITY },
    { name: "status", label: "Status", type: "select", options: WORKFLOW },
    { name: "root_cause", label: "Root cause", type: "textarea" },
    { name: "due_date", label: "Due", type: "date" },
  ],
  columns: [
    { name: "title", label: "Issue" },
    { name: "priority", label: "Priority" },
    { name: "status", label: "Status" },
    { name: "due_date", label: "Due" },
  ],
  defaults: { priority: "medium", status: "open" },
};

const RFIS_CFG: CrudConfig = {
  title: "RFIs",
  subtitle: "Requests for Information with cost & schedule impact tracking.",
  emptyText: "No RFIs.",
  fields: [
    { name: "rfi_number", label: "RFI #", type: "text" },
    { name: "subject", label: "Subject", type: "text", required: true },
    { name: "question", label: "Question", type: "textarea", required: true },
    { name: "response", label: "Response", type: "textarea" },
    { name: "cost_impact", label: "Cost impact", type: "number" },
    { name: "schedule_impact_days", label: "Schedule impact (days)", type: "number" },
    { name: "currency", label: "Currency", type: "text" },
    { name: "status", label: "Status", type: "select", options: WORKFLOW },
    { name: "due_date", label: "Due", type: "date" },
  ],
  columns: [
    { name: "rfi_number", label: "#" },
    { name: "subject", label: "Subject" },
    { name: "cost_impact", label: "Cost impact" },
    { name: "schedule_impact_days", label: "Days" },
    { name: "status", label: "Status" },
  ],
  defaults: { status: "open", cost_impact: 0, schedule_impact_days: 0, currency: "USD" },
};

const CHANGES_CFG: CrudConfig = {
  title: "Change Orders",
  subtitle: "Approved change orders auto-create cost items and update forecast.",
  emptyText: "No change orders.",
  fields: [
    { name: "co_number", label: "CO #", type: "text" },
    { name: "title", label: "Title", type: "text", required: true },
    { name: "description", label: "Description", type: "textarea" },
    { name: "reason", label: "Reason", type: "textarea" },
    { name: "cost_delta", label: "Cost delta", type: "number" },
    { name: "schedule_delta_days", label: "Schedule delta (days)", type: "number" },
    { name: "currency", label: "Currency", type: "text" },
    { name: "status", label: "Status", type: "select", options: WORKFLOW },
  ],
  columns: [
    { name: "co_number", label: "#" },
    { name: "title", label: "Title" },
    { name: "cost_delta", label: "Cost Δ" },
    { name: "schedule_delta_days", label: "Days Δ" },
    { name: "status", label: "Status" },
  ],
  defaults: { status: "draft", cost_delta: 0, schedule_delta_days: 0, currency: "USD" },
};

const LOGS_CFG: CrudConfig = {
  title: "Daily Logs",
  subtitle: "Site activity, workforce, weather, materials, incidents.",
  emptyText: "No daily logs.",
  fields: [
    { name: "log_date", label: "Date", type: "date" },
    { name: "workforce_count", label: "Workforce count", type: "number" },
    { name: "weather", label: "Weather", type: "text" },
    { name: "temperature_c", label: "Temp (°C)", type: "number" },
    { name: "equipment_used", label: "Equipment used", type: "textarea" },
    { name: "materials_delivered", label: "Materials delivered", type: "textarea" },
    { name: "activities", label: "Activities", type: "textarea" },
    { name: "incidents", label: "Incidents", type: "textarea" },
    { name: "progress_percent", label: "Progress %", type: "number" },
    { name: "narrative", label: "Narrative", type: "textarea" },
  ],
  columns: [
    { name: "log_date", label: "Date" },
    { name: "workforce_count", label: "Workforce" },
    { name: "weather", label: "Weather" },
    { name: "progress_percent", label: "Progress %" },
  ],
  defaults: { workforce_count: 0 },
};

const MEETINGS_CFG: CrudConfig = {
  title: "Meetings",
  subtitle: "Agenda, attendees, minutes, decisions.",
  emptyText: "No meetings recorded.",
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "meeting_date", label: "When", type: "datetime" },
    { name: "location", label: "Location", type: "text" },
    { name: "attendees", label: "Attendees", type: "textarea" },
    { name: "agenda", label: "Agenda", type: "textarea" },
    { name: "minutes", label: "Minutes", type: "textarea" },
    { name: "decisions", label: "Decisions", type: "textarea" },
  ],
  columns: [
    { name: "title", label: "Title" },
    { name: "meeting_date", label: "When" },
    { name: "location", label: "Where" },
  ],
  defaults: {},
};

const DOCS_CFG: CrudConfig = {
  title: "Documents",
  subtitle: "Version, ISO 19650 metadata, approval workflow.",
  emptyText: "No documents.",
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "document_code", label: "Document code", type: "text" },
    { name: "category", label: "Category", type: "text" },
    { name: "version", label: "Version", type: "text" },
    { name: "iso19650_status", label: "ISO 19650 status code", type: "text", placeholder: "S0, S1, S2…" },
    { name: "url", label: "URL", type: "text" },
    { name: "notes", label: "Notes", type: "textarea" },
    { name: "approval_status", label: "Approval", type: "select", options: WORKFLOW },
  ],
  columns: [
    { name: "title", label: "Title" },
    { name: "document_code", label: "Code" },
    { name: "version", label: "Ver" },
    { name: "approval_status", label: "Approval" },
  ],
  defaults: { version: "A", approval_status: "draft", category: "general" },
};

const QUALITY_CFG: CrudConfig = {
  title: "Quality Inspections",
  subtitle: "Checklists, audits, results.",
  emptyText: "No inspections yet.",
  fields: [
    { name: "inspection_date", label: "Date", type: "date" },
    { name: "area", label: "Area", type: "text" },
    { name: "inspector", label: "Inspector", type: "text" },
    { name: "checklist", label: "Checklist / items", type: "textarea" },
    { name: "result", label: "Result", type: "select", options: ["pass", "fail", "conditional"] },
    { name: "notes", label: "Notes", type: "textarea" },
  ],
  columns: [
    { name: "inspection_date", label: "Date" },
    { name: "area", label: "Area" },
    { name: "inspector", label: "Inspector" },
    { name: "result", label: "Result" },
  ],
  defaults: { result: "pass" },
};

const NCRS_CFG: CrudConfig = {
  title: "Non-Conformance Reports & Punch List",
  subtitle: "Defects, corrective actions, closeout.",
  emptyText: "No NCRs.",
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "description", label: "Description", type: "textarea" },
    { name: "severity", label: "Severity", type: "select", options: PRIORITY },
    { name: "corrective_action", label: "Corrective action", type: "textarea" },
    { name: "status", label: "Status", type: "select", options: WORKFLOW },
    { name: "due_date", label: "Due", type: "date" },
  ],
  columns: [
    { name: "title", label: "Title" },
    { name: "severity", label: "Severity" },
    { name: "status", label: "Status" },
    { name: "due_date", label: "Due" },
  ],
  defaults: { severity: "medium", status: "open" },
};

const SAFETY_CFG: CrudConfig = {
  title: "Safety Incidents",
  subtitle: "Incidents, injuries, near-misses, corrective actions.",
  emptyText: "No safety incidents — keep it that way.",
  fields: [
    { name: "incident_date", label: "Date / time", type: "datetime" },
    { name: "incident_type", label: "Type", type: "select", options: ["near_miss", "first_aid", "lost_time", "fatality", "property_damage", "environmental"] },
    { name: "severity", label: "Severity", type: "select", options: PRIORITY },
    { name: "location", label: "Location", type: "text" },
    { name: "description", label: "Description", type: "textarea" },
    { name: "injured_persons", label: "Injured persons", type: "number" },
    { name: "corrective_action", label: "Corrective action", type: "textarea" },
    { name: "status", label: "Status", type: "select", options: WORKFLOW },
  ],
  columns: [
    { name: "incident_date", label: "When" },
    { name: "incident_type", label: "Type" },
    { name: "severity", label: "Severity" },
    { name: "status", label: "Status" },
  ],
  defaults: { incident_type: "near_miss", severity: "low", injured_persons: 0, status: "open" },
};

const OBSERVATIONS_CFG: CrudConfig = {
  title: "Safety Observations",
  subtitle: "Hazards, behaviors, toolbox talks, walks.",
  emptyText: "No observations logged.",
  fields: [
    { name: "observation_date", label: "Date", type: "date" },
    { name: "category", label: "Category", type: "text" },
    { name: "description", label: "Description", type: "textarea", required: true },
    { name: "action_taken", label: "Action taken", type: "textarea" },
  ],
  columns: [
    { name: "observation_date", label: "Date" },
    { name: "category", label: "Category" },
    { name: "description", label: "Description" },
  ],
  defaults: { category: "general" },
};

// ============================ ADVANCED SCHEDULING + RESOURCE TABS ============================

const CALENDARS_CFG: CrudConfig = {
  title: "Project Calendars",
  subtitle: "Workdays, hours, holidays per region/country. Drives CPM working-time math.",
  emptyText: "No calendars defined. Most projects use one calendar per region.",
  fields: [
    { name: "name", label: "Name", type: "text", required: true, placeholder: "Kenya HQ 5-day" },
    { name: "country", label: "Country (ISO)", type: "text", placeholder: "KE, NG, ZA…" },
    { name: "workdays", label: "Workdays", type: "text", placeholder: "MTWTF" },
    { name: "hours_per_day", label: "Hours per day", type: "number" },
    { name: "holidays", label: "Holidays (JSON array of dates)", type: "textarea", placeholder: '["2026-12-25","2027-01-01"]' },
    { name: "is_default", label: "Default? (true/false)", type: "text" },
  ],
  columns: [
    { name: "name", label: "Name" },
    { name: "country", label: "Country" },
    { name: "workdays", label: "Workdays" },
    { name: "hours_per_day", label: "h/d" },
    { name: "is_default", label: "Default", render: (r) => r.is_default ? <Badge variant="default">Default</Badge> : "—" },
  ],
  defaults: { workdays: "MTWTF", hours_per_day: 8, holidays: "[]", is_default: false },
};

const ASSIGNMENTS_CFG: CrudConfig = {
  title: "Resource Assignments",
  subtitle: "Allocate labor / equipment to tasks. Powers leveling & forecasting.",
  emptyText: "No assignments yet.",
  fields: [
    { name: "resource_id", label: "Resource ID (uuid)", type: "text", required: true },
    { name: "task_id", label: "Task ID (uuid, optional)", type: "text" },
    { name: "hours_per_day", label: "Hours per day", type: "number" },
    { name: "start_date", label: "Start", type: "date", required: true },
    { name: "end_date", label: "End", type: "date", required: true },
    { name: "notes", label: "Notes", type: "textarea" },
  ],
  columns: [
    { name: "resource_id", label: "Resource" },
    { name: "task_id", label: "Task" },
    { name: "hours_per_day", label: "h/d" },
    { name: "start_date", label: "Start" },
    { name: "end_date", label: "End" },
  ],
  defaults: { hours_per_day: 8 },
};

const WEATHER_CFG: CrudConfig = {
  title: "Weather Events",
  subtitle: "Logged adverse weather days that extended task durations.",
  emptyText: "No weather events recorded.",
  fields: [
    { name: "event_date", label: "Date", type: "date", required: true },
    { name: "condition", label: "Condition", type: "text", placeholder: "heavy rain, cyclone, heatwave…" },
    { name: "severity", label: "Severity", type: "select", options: ["low", "medium", "high", "critical"] },
    { name: "impact_days", label: "Impact (days)", type: "number" },
    { name: "notes", label: "Notes", type: "textarea" },
  ],
  columns: [
    { name: "event_date", label: "Date" },
    { name: "condition", label: "Condition" },
    { name: "severity", label: "Severity" },
    { name: "impact_days", label: "Days" },
  ],
  defaults: { severity: "medium", impact_days: 1 },
};

// ============================ GANTT TAB ============================

type GanttTaskRow = {
  id: string; name: string; wbs: string | null;
  start_date: string | null; end_date: string | null;
  percent_complete: number; is_critical: boolean; float_days: number | null;
  early_start: string | null; early_finish: string | null;
  baseline_start: string | null; baseline_end: string | null;
};

function GanttTab({ projectId }: { projectId: string }) {
  const ganttFn = useServerFn(getGanttData);
  const recalcFn = useServerFn(recalcCpm);
  const qc = useQueryClient();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["gantt", projectId],
    queryFn: () => ganttFn({ data: { projectId } }),
  });

  const recalc = useMutation({
    mutationFn: () => recalcFn({ data: { projectId } }),
    onSuccess: (r) => {
      toast.success(`CPM recalculated · ${r.critical_count} critical tasks · finish ${r.project_finish ?? "—"}`);
      qc.invalidateQueries({ queryKey: ["gantt", projectId] });
      qc.invalidateQueries({ queryKey: ["children", "schedule_tasks", projectId] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin" /></div>;
  const tasks = (data?.tasks ?? []) as GanttTaskRow[];
  const minDate = data?.minDate ? new Date(data.minDate) : null;
  const maxDate = data?.maxDate ? new Date(data.maxDate) : null;
  const totalDays = minDate && maxDate ? Math.max(1, Math.ceil((+maxDate - +minDate) / 86400000) + 1) : 1;

  const dayWidth = 8;
  const chartWidth = totalDays * dayWidth;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <div>
          <CardTitle className="text-base">Gantt &amp; Critical Path</CardTitle>
          <p className="text-xs text-muted-foreground">Red = critical path · grey = float · dashed = baseline</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()}><RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Reload</Button>
          <Button size="sm" onClick={() => recalc.mutate()} disabled={recalc.isPending}>
            {recalc.isPending ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <GanttChart className="mr-1.5 h-3.5 w-3.5" />}
            Recalculate CPM
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {tasks.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Add schedule tasks with start &amp; end dates to see the Gantt chart.</p>
        ) : (
          <div className="overflow-x-auto">
            <div className="flex">
              <div className="w-[280px] shrink-0 border-r border-border">
                <div className="h-8 border-b border-border bg-muted/40 px-3 py-2 text-xs font-semibold">Task</div>
                {tasks.map((t) => (
                  <div key={t.id} className="flex h-8 items-center gap-2 border-b border-border px-3 text-xs">
                    {t.is_critical && <span className="h-2 w-2 rounded-full bg-rose-500" />}
                    <span className="truncate" title={t.name}>{t.wbs ? `${t.wbs} · ` : ""}{t.name}</span>
                  </div>
                ))}
              </div>
              <div style={{ width: chartWidth }} className="relative">
                <div className="h-8 border-b border-border bg-muted/40 text-[10px] text-muted-foreground">
                  <div className="flex h-full items-end gap-0 pl-1">
                    {minDate && Array.from({ length: Math.min(totalDays, 60) }).map((_, i) => {
                      const idx = Math.floor((i * totalDays) / Math.min(totalDays, 60));
                      const d = new Date(+minDate + idx * 86400000);
                      return <div key={i} style={{ width: chartWidth / Math.min(totalDays, 60) }} className="border-l border-border/40 pl-1">{d.toISOString().slice(5, 10)}</div>;
                    })}
                  </div>
                </div>
                {tasks.map((t) => {
                  const s = t.start_date ?? t.early_start;
                  const e = t.end_date ?? t.early_finish;
                  if (!s || !e || !minDate) return <div key={t.id} className="h-8 border-b border-border" />;
                  const startDays = Math.max(0, Math.floor((+new Date(s) - +minDate) / 86400000));
                  const lengthDays = Math.max(1, Math.ceil((+new Date(e) - +new Date(s)) / 86400000) + 1);
                  const pct = Math.min(100, Number(t.percent_complete ?? 0));
                  return (
                    <div key={t.id} className="relative h-8 border-b border-border">
                      <div
                        className={`absolute top-1.5 h-5 rounded ${t.is_critical ? "bg-rose-500/80" : "bg-primary/70"}`}
                        style={{ left: startDays * dayWidth, width: lengthDays * dayWidth }}
                        title={`${t.name} · ${s} → ${e} · ${pct}%`}
                      >
                        <div className="h-full rounded-l bg-foreground/30" style={{ width: `${pct}%` }} />
                      </div>
                      {t.baseline_start && t.baseline_end && (
                        <div
                          className="absolute top-0.5 h-1 rounded border border-dashed border-muted-foreground/60"
                          style={{
                            left: Math.max(0, Math.floor((+new Date(t.baseline_start) - +minDate) / 86400000)) * dayWidth,
                            width: Math.max(1, Math.ceil((+new Date(t.baseline_end) - +new Date(t.baseline_start)) / 86400000) + 1) * dayWidth,
                          }}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
        {(data?.weather ?? []).length > 0 && (
          <div className="mt-4 rounded-lg border border-border bg-background/40 p-3 text-xs">
            <p className="mb-2 flex items-center gap-1.5 font-semibold"><CloudRain className="h-3.5 w-3.5" /> Recorded weather impact</p>
            <div className="flex flex-wrap gap-2">
              {(data?.weather ?? []).map((w, i) => (
                <Badge key={i} variant={w.severity === "critical" || w.severity === "high" ? "destructive" : "secondary"}>
                  {w.event_date} · {w.condition} · +{w.impact_days}d
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ============================ RESOURCE UTILIZATION TAB ============================

function UtilizationTab({ projectId }: { projectId: string }) {
  const utilFn = useServerFn(getResourceUtilization);
  const forecastFn = useServerFn(getWorkforceForecast);
  const { data: util, isLoading } = useQuery({
    queryKey: ["util", projectId],
    queryFn: () => utilFn({ data: { projectId } }),
  });
  const { data: forecast } = useQuery({
    queryKey: ["forecast", projectId],
    queryFn: () => forecastFn({ data: { projectId } }),
  });

  if (isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Resource Leveling</CardTitle>
          <p className="text-xs text-muted-foreground">Capacity vs assigned hours. Overallocated rows flag conflicts to resolve.</p>
        </CardHeader>
        <CardContent>
          {(util ?? []).length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Add resources and assignments to see utilization.</p>
          ) : (
            <div className="space-y-2">
              {(util ?? []).map((r) => {
                const pct = Math.min(150, Number(r.utilization_pct ?? 0));
                return (
                  <div key={r.resource_id} className="rounded-lg border border-border bg-background/40 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <div>
                        <p className="font-medium">{r.resource_name}</p>
                        <p className="text-xs text-muted-foreground">{r.resource_type} · {Number(r.assigned_hours).toLocaleString()}h assigned / {Number(r.capacity_hours).toLocaleString()}h capacity</p>
                      </div>
                      <Badge variant={r.overallocated ? "destructive" : pct >= 80 ? "default" : "secondary"}>
                        {Number(r.utilization_pct).toFixed(1)}%
                      </Badge>
                    </div>
                    <div className="mt-2 h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div className={`h-full ${r.overallocated ? "bg-rose-500" : pct >= 80 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${Math.min(100, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Workforce Forecast (hours per month)</CardTitle>
        </CardHeader>
        <CardContent>
          {(forecast ?? []).length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No assignments to forecast yet.</p>
          ) : (
            <div className="flex items-end gap-2 overflow-x-auto pb-2">
              {(forecast ?? []).map((m) => {
                const max = Math.max(...(forecast ?? []).map((x) => x.total));
                const h = max > 0 ? (m.total / max) * 140 : 0;
                return (
                  <div key={m.month} className="flex flex-col items-center gap-1">
                    <div className="flex h-[140px] w-10 items-end rounded-md bg-muted/40">
                      <div className="w-full rounded-md bg-primary/70" style={{ height: `${h}px` }} title={`${m.total}h`} />
                    </div>
                    <span className="text-[10px] text-muted-foreground">{m.month}</span>
                    <span className="text-[10px] font-semibold">{Math.round(m.total)}h</span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ============================ MONTE CARLO TAB ============================
function MonteCarloTab({ projectId }: { projectId: string }) {
  const runFn = useServerFn(runMonteCarlo);
  const listFn = useServerFn(listRiskSimulations);
  const delFn = useServerFn(deleteRiskSimulation);
  const heatFn = useServerFn(getRiskHeatmap);
  const qc = useQueryClient();
  const [iterations, setIterations] = useState(2000);

  const { data: sims } = useQuery({
    queryKey: ["risk-sims", projectId],
    queryFn: () => listFn({ data: { projectId } }),
  });
  const { data: heat } = useQuery({
    queryKey: ["risk-heatmap", projectId],
    queryFn: () => heatFn({ data: { projectId } }),
  });

  const run = useMutation({
    mutationFn: () => runFn({ data: { projectId, iterations } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["risk-sims", projectId] }); toast.success("Simulation complete"); },
    onError: (e) => toast.error((e as Error).message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => delFn({ data: { id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["risk-sims", projectId] }),
  });

  const latest = (sims as Array<Record<string, unknown>> | undefined)?.[0];
  const dist = (latest?.distribution as Array<{ x: number; count: number }> | undefined) ?? [];
  const maxCount = dist.reduce((m, d) => Math.max(m, d.count), 0);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Monte Carlo risk simulation</CardTitle>
            <p className="text-xs text-muted-foreground">Runs against your open risks (probability × impact) scaled by project budget & duration.</p>
          </div>
          <div className="flex items-center gap-2">
            <Input type="number" value={iterations} onChange={(e) => setIterations(Number(e.target.value))} className="w-24" min={100} max={20000} />
            <Button onClick={() => run.mutate()} disabled={run.isPending}>
              {run.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Dice5 className="mr-2 h-4 w-4" />} Run
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!latest ? (
            <p className="text-sm text-muted-foreground">No simulations yet.</p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                {(["p10", "p50", "p80", "p90"] as const).map((k) => (
                  <div key={k} className="rounded-lg border border-border bg-background/60 p-3">
                    <p className="text-xs uppercase text-muted-foreground">{k.toUpperCase()} cost</p>
                    <p className="mt-1 font-display text-lg font-bold">{Number(latest[`${k}_cost`] ?? 0).toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">{Number(latest[`${k}_days`] ?? 0)} days</p>
                  </div>
                ))}
              </div>
              {dist.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-xs text-muted-foreground">Cost impact distribution ({latest.iterations as number} iterations)</p>
                  <div className="flex h-40 items-end gap-0.5">
                    {dist.map((d, i) => (
                      <div key={i} className="flex-1 bg-primary/60 hover:bg-primary" style={{ height: `${maxCount ? (d.count / maxCount) * 100 : 0}%` }} title={`${d.x.toLocaleString()} — ${d.count} runs`} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">5×5 Risk heatmap (probability × impact)</CardTitle></CardHeader>
        <CardContent>
          {!heat ? <Loader2 className="h-5 w-5 animate-spin" /> : (
            <div className="inline-block">
              <table className="border-collapse">
                <tbody>
                  {heat.grid.map((row, ri) => (
                    <tr key={ri}>
                      <td className="pr-2 text-right text-xs text-muted-foreground">P{5 - ri}</td>
                      {row.map((n, ci) => {
                        const score = (5 - ri) * (ci + 1);
                        const tone = score >= 15 ? "bg-rose-500/70" : score >= 8 ? "bg-amber-500/70" : "bg-emerald-500/60";
                        return (
                          <td key={ci} className={`h-14 w-14 border border-border text-center font-bold text-white ${tone}`} title={heat.titles[ri][ci].join("\n")}>
                            {n || ""}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  <tr>
                    <td></td>
                    {[1, 2, 3, 4, 5].map((i) => <td key={i} className="pt-1 text-center text-xs text-muted-foreground">I{i}</td>)}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {sims && sims.length > 1 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Simulation history</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-1 text-sm">
              {(sims as Array<Record<string, unknown>>).map((s) => (
                <div key={s.id as string} className="flex items-center justify-between border-t border-border py-1.5 first:border-0">
                  <span className="text-muted-foreground">{new Date(s.created_at as string).toLocaleString()} · {s.iterations as number} runs</span>
                  <span>P80 cost: <b>{Number(s.p80_cost ?? 0).toLocaleString()}</b></span>
                  <button onClick={() => remove.mutate(s.id as string)} className="text-muted-foreground hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ============================ DAILY LOGS WITH PHOTOS ============================
function LogsTab({ projectId }: { projectId: string }) {
  const listFn = useServerFn(listChildren);
  const { data: logs } = useQuery({
    queryKey: ["children", "daily_logs", projectId],
    queryFn: () => listFn({ data: { table: "daily_logs", projectId } }),
  });
  return (
    <div className="space-y-4">
      <CrudPanel projectId={projectId} table="daily_logs" cfg={LOGS_CFG} />
      {logs && logs.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Camera className="h-4 w-4" /> Log photos</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {(logs as Array<Record<string, unknown>>).slice(0, 5).map((l) => (
              <LogPhotos key={l.id as string} projectId={projectId} logId={l.id as string} label={(l.log_date as string) ?? "Log"} />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function LogPhotos({ projectId, logId, label }: { projectId: string; logId: string; label: string }) {
  const signFn = useServerFn(signDailyLogUpload);
  const attachFn = useServerFn(attachDailyLogPhoto);
  const urlsFn = useServerFn(getDailyLogPhotoUrls);
  const qc = useQueryClient();
  const [uploading, setUploading] = useState(false);

  const { data } = useQuery({
    queryKey: ["log-photos", logId],
    queryFn: () => urlsFn({ data: { logId } }),
  });

  async function onFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const f of Array.from(files)) {
        const { path, token } = await signFn({ data: { projectId, logId, filename: f.name } });
        const { error } = await supabase.storage.from("daily-log-photos").uploadToSignedUrl(path, token, f);
        if (error) throw error;
        await attachFn({ data: { logId, path } });
      }
      qc.invalidateQueries({ queryKey: ["log-photos", logId] });
      toast.success("Uploaded");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="rounded-lg border border-border p-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">{label}</p>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs hover:bg-accent">
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />} Add photo
          <input type="file" accept="image/*" capture="environment" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
        </label>
      </div>
      {data && data.photos.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-2">
          {data.photos.map((p) => (
            <a key={p.path} href={p.url} target="_blank" rel="noreferrer" className="block h-16 w-16 overflow-hidden rounded border border-border">
              <img src={p.url} alt="" className="h-full w-full object-cover" />
            </a>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-xs text-muted-foreground">No photos yet.</p>
      )}
    </div>
  );
}

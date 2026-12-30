import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import {
  listSiteProjects, getSiteSummary, getSiteAnalytics, listSiteRecords, upsertSiteRecord,
  deleteSiteRecord, transitionSiteRecord, setPunchStatus, workforceCheck, listWorkforceMap,
  pushOfflineQueue, listSyncLog, askSiteAi, type SiteTable,
} from "@/lib/site.functions";
import { useOfflineQueue, enqueue, removeItems, markFailed, getPosition, exportCsv, newClientUuid } from "@/lib/site-offline";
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
  ArrowLeft, Sparkles, Plus, Trash2, Loader2, NotebookPen, LineChart, Users2, Truck,
  ShieldCheck, AlertTriangle, ClipboardCheck, ListChecks, WifiOff, Wifi, MapPin, Send,
  Download, RefreshCw, Check, X, Search, HardHat, BarChart3,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/apps/site")({
  head: () => ({
    meta: [
      { title: "ETCONX Site — Field Operations Platform" },
      { name: "description", content: "Site diaries, daily progress, workforce, equipment, safety, quality, punch lists and offline field capture in one connected SiteOS workspace." },
      { property: "og:title", content: "ETCONX Site — Field Operations Platform" },
      { property: "og:description", content: "Offline-first construction field operations: diaries, progress, workforce GPS, equipment, safety, quality and punch lists." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SitePage,
});

// ---------------- Field definitions ----------------
type FieldDef = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "number" | "date" | "time" | "datetime" | "select";
  options?: string[];
  required?: boolean;
};

const ENTRY_STATUS = ["draft", "submitted", "approved", "rejected"];
const SEVERITY = ["low", "medium", "high", "critical"];
const WORKFLOW = ["draft", "open", "in_review", "approved", "rejected", "closed"];
const PUNCH_STATUS = ["open", "assigned", "in_progress", "ready_for_inspection", "rejected", "completed", "closed"];
const INCIDENT_TYPE = ["accident", "near_miss", "property_damage", "environmental", "unsafe_act", "unsafe_condition", "fatality"];
const RESULT = ["pending", "pass", "fail", "conditional"];

const FIELDS: Record<SiteTable, FieldDef[]> = {
  site_diaries: [
    { key: "entry_date", label: "Date", type: "date", required: true },
    { key: "location", label: "Location / chainage" },
    { key: "weather", label: "Weather" },
    { key: "workforce_count", label: "Workforce on site", type: "number" },
    { key: "temperature_c", label: "Temperature (°C)", type: "number" },
    { key: "work_start", label: "Work start", type: "time" },
    { key: "work_end", label: "Work end", type: "time" },
    { key: "activities", label: "Activities completed", type: "textarea" },
    { key: "quantities", label: "Work quantities", type: "textarea" },
    { key: "materials_delivered", label: "Materials delivered", type: "textarea" },
    { key: "equipment_used", label: "Equipment used", type: "textarea" },
    { key: "subcontractor_activities", label: "Subcontractor activities", type: "textarea" },
    { key: "visitors", label: "Visitors" },
    { key: "constraints", label: "Site constraints", type: "textarea" },
    { key: "delays", label: "Delays", type: "textarea" },
    { key: "instructions", label: "Instructions received", type: "textarea" },
    { key: "signature_name", label: "Digital signature (name)" },
    { key: "status", label: "Status", type: "select", options: ENTRY_STATUS },
  ],
  site_progress_reports: [
    { key: "activity", label: "Activity", required: true },
    { key: "report_date", label: "Date", type: "date", required: true },
    { key: "planned_qty", label: "Planned qty", type: "number" },
    { key: "actual_qty", label: "Actual qty", type: "number" },
    { key: "unit", label: "Unit" },
    { key: "percent_complete", label: "Progress today (%)", type: "number" },
    { key: "cumulative_percent", label: "Cumulative (%)", type: "number" },
    { key: "labor_count", label: "Labour count", type: "number" },
    { key: "labor_hours", label: "Labour hours", type: "number" },
    { key: "equipment_count", label: "Equipment count", type: "number" },
    { key: "delay_hours", label: "Delay (hours)", type: "number" },
    { key: "weather", label: "Weather" },
    { key: "materials", label: "Materials", type: "textarea" },
    { key: "delays", label: "Delay cause", type: "textarea" },
    { key: "safety_issues", label: "Safety issues", type: "textarea" },
    { key: "quality_issues", label: "Quality issues", type: "textarea" },
    { key: "responsible_party", label: "Responsible party" },
    { key: "remarks", label: "Remarks", type: "textarea" },
    { key: "status", label: "Status", type: "select", options: ENTRY_STATUS },
  ],
  site_workers: [
    { key: "full_name", label: "Full name", required: true },
    { key: "employee_no", label: "Employee ID" },
    { key: "trade", label: "Trade" },
    { key: "employer", label: "Employer / subcontractor" },
    { key: "skill_level", label: "Skill level" },
    { key: "certifications", label: "Certifications" },
    { key: "certification_expiry", label: "Certification expiry", type: "date" },
    { key: "phone", label: "Phone" },
    { key: "emergency_contact", label: "Emergency contact" },
    { key: "employment_status", label: "Employment status", type: "select", options: ["active", "suspended", "demobilised"] },
    { key: "daily_rate", label: "Daily rate", type: "number" },
    { key: "currency", label: "Currency" },
    { key: "work_zone", label: "Work zone" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  site_attendance: [
    { key: "attendance_date", label: "Date", type: "date", required: true },
    { key: "shift", label: "Shift" },
    { key: "hours_worked", label: "Hours worked", type: "number" },
    { key: "overtime_hours", label: "Overtime hours", type: "number" },
    { key: "work_zone", label: "Work zone" },
    { key: "activity", label: "Activity" },
    { key: "absence_reason", label: "Absence reason" },
    { key: "productivity_score", label: "Productivity score", type: "number" },
  ],
  site_equipment: [
    { key: "name", label: "Equipment name", required: true },
    { key: "equipment_no", label: "Equipment ID" },
    { key: "equipment_type", label: "Type" },
    { key: "operating_status", label: "Status", type: "select", options: ["operational", "idle", "breakdown", "maintenance", "demobilised"] },
    { key: "owner", label: "Owner" },
    { key: "operator", label: "Operator" },
    { key: "capacity", label: "Capacity" },
    { key: "location", label: "Location" },
    { key: "latitude", label: "Latitude", type: "number" },
    { key: "longitude", label: "Longitude", type: "number" },
    { key: "fuel_type", label: "Fuel type" },
    { key: "hourly_rate", label: "Hourly rate", type: "number" },
    { key: "currency", label: "Currency" },
    { key: "utilization_target_pct", label: "Utilisation target (%)", type: "number" },
    { key: "last_maintenance", label: "Last maintenance", type: "date" },
    { key: "next_maintenance", label: "Next maintenance", type: "date" },
    { key: "last_inspection", label: "Last inspection", type: "date" },
    { key: "insurance_expiry", label: "Insurance expiry", type: "date" },
    { key: "registration_expiry", label: "Registration expiry", type: "date" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  site_equipment_logs: [
    { key: "log_date", label: "Date", type: "date", required: true },
    { key: "operating_hours", label: "Operating hours", type: "number" },
    { key: "idle_hours", label: "Idle hours", type: "number" },
    { key: "downtime_hours", label: "Downtime hours", type: "number" },
    { key: "fuel_litres", label: "Fuel (litres)", type: "number" },
    { key: "operator", label: "Operator" },
    { key: "breakdown", label: "Breakdown", type: "textarea" },
    { key: "maintenance_required", label: "Maintenance required", type: "textarea" },
    { key: "transferred_to", label: "Transferred to" },
    { key: "remarks", label: "Remarks", type: "textarea" },
  ],
  site_safety_inspections: [
    { key: "title", label: "Inspection title", required: true },
    { key: "checklist_type", label: "Checklist", type: "select", options: ["general_site", "scaffolding", "excavation", "work_at_height", "electrical", "lifting", "ppe", "environment", "fire"] },
    { key: "inspection_date", label: "Date", type: "date", required: true },
    { key: "inspector", label: "Inspector" },
    { key: "contractor", label: "Contractor" },
    { key: "location", label: "Location" },
    { key: "items_total", label: "Checklist items", type: "number" },
    { key: "items_compliant", label: "Compliant items", type: "number" },
    { key: "score_pct", label: "Score (%)", type: "number" },
    { key: "observations", label: "Observations", type: "textarea" },
    { key: "signature_name", label: "Digital signature (name)" },
    { key: "status", label: "Status", type: "select", options: ENTRY_STATUS },
  ],
  site_safety_findings: [
    { key: "finding", label: "Non-compliance / finding", required: true },
    { key: "severity", label: "Severity", type: "select", options: SEVERITY },
    { key: "category", label: "Category" },
    { key: "corrective_action", label: "Corrective action", type: "textarea" },
    { key: "responsible_person", label: "Responsible person" },
    { key: "due_date", label: "Deadline", type: "date" },
    { key: "status", label: "Status", type: "select", options: WORKFLOW },
  ],
  site_incidents: [
    { key: "incident_type", label: "Incident type", type: "select", options: INCIDENT_TYPE, required: true },
    { key: "severity", label: "Severity", type: "select", options: SEVERITY },
    { key: "occurred_at", label: "Occurred at", type: "datetime", required: true },
    { key: "location", label: "Exact location" },
    { key: "incident_no", label: "Incident no." },
    { key: "activity", label: "Project activity" },
    { key: "people_involved", label: "People involved", type: "textarea" },
    { key: "witnesses", label: "Witnesses", type: "textarea" },
    { key: "description", label: "Description", type: "textarea" },
    { key: "immediate_action", label: "Immediate action", type: "textarea" },
    { key: "medical_response", label: "Medical response", type: "textarea" },
    { key: "responsible_org", label: "Responsible organisation" },
    { key: "lost_time_hours", label: "Lost time (hours)", type: "number" },
    { key: "investigation_notes", label: "Investigation notes", type: "textarea" },
    { key: "root_cause", label: "Root cause", type: "textarea" },
    { key: "corrective_action", label: "Corrective action", type: "textarea" },
    { key: "preventive_action", label: "Preventive action", type: "textarea" },
    { key: "responsible_person", label: "Responsible person" },
    { key: "due_date", label: "Deadline", type: "date" },
    { key: "status", label: "Status", type: "select", options: WORKFLOW },
  ],
  site_quality_inspections: [
    { key: "title", label: "Inspection title", required: true },
    { key: "request_no", label: "Request no." },
    { key: "inspection_type", label: "Type", type: "select", options: ["material", "work", "test", "pre_pour", "handover"] },
    { key: "discipline", label: "Discipline" },
    { key: "inspection_date", label: "Date", type: "date", required: true },
    { key: "inspector", label: "Inspector" },
    { key: "contractor", label: "Contractor" },
    { key: "location", label: "Location" },
    { key: "specification_ref", label: "Specification ref." },
    { key: "criteria", label: "Inspection criteria", type: "textarea" },
    { key: "test_results", label: "Test results", type: "textarea" },
    { key: "measurement", label: "Measurement", type: "number" },
    { key: "tolerance", label: "Tolerance" },
    { key: "result", label: "Result", type: "select", options: RESULT },
    { key: "corrective_action", label: "Corrective action", type: "textarea" },
    { key: "drawing_ref", label: "Drawing / document ref." },
    { key: "signature_name", label: "Digital signature (name)" },
    { key: "status", label: "Status", type: "select", options: ENTRY_STATUS },
  ],
  site_punch_items: [
    { key: "title", label: "Defect title", required: true },
    { key: "punch_no", label: "Punch no." },
    { key: "discipline", label: "Discipline" },
    { key: "priority", label: "Priority", type: "select", options: SEVERITY },
    { key: "status", label: "Status", type: "select", options: PUNCH_STATUS },
    { key: "location", label: "Location" },
    { key: "drawing_ref", label: "Drawing reference" },
    { key: "responsible_contractor", label: "Responsible contractor" },
    { key: "responsible_person", label: "Responsible person" },
    { key: "due_date", label: "Due date", type: "date" },
    { key: "description", label: "Description", type: "textarea" },
  ],
};

const STATUS_KEYS = ["status", "severity", "priority", "result", "incident_type", "operating_status", "employment_status", "checklist_type", "state"];

// ---------------- Page ----------------
function SitePage() {
  const listProjectsFn = useServerFn(listSiteProjects);
  const summaryFn = useServerFn(getSiteSummary);

  const { data: projects } = useQuery({ queryKey: ["site-projects"], queryFn: () => listProjectsFn() });
  const [projectId, setProjectId] = useState<string | null>(null);
  const activeProjectId = projectId ?? projects?.[0]?.id ?? null;
  const activeProject = projects?.find(p => p.id === activeProjectId);

  const { data: summary } = useQuery({
    queryKey: ["site-summary", activeProjectId],
    queryFn: () => summaryFn({ data: { projectId: activeProjectId! } }),
    enabled: !!activeProjectId,
    refetchInterval: 60_000,
  });

  const { online, queue } = useOfflineQueue(activeProjectId);

  return (
    <DashboardShell title="ETCONX Site" subtitle="SiteOS · Field operations, offline-first, connected to schedule, cost, quality and safety">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link to="/apps" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> All super apps
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={online ? "secondary" : "destructive"} className="gap-1">
            {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {online ? "Online" : "Offline"}{queue.length > 0 ? ` · ${queue.length} queued` : ""}
          </Badge>
          <Label className="text-xs text-muted-foreground">Project</Label>
          <Select value={activeProjectId ?? ""} onValueChange={setProjectId}>
            <SelectTrigger className="w-64"><SelectValue placeholder="Select a project" /></SelectTrigger>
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
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-8">
            <KpiTile icon={<NotebookPen className="h-4 w-4" />} label="Diaries" value={summary?.diaries_total ?? 0} />
            <KpiTile icon={<ClipboardCheck className="h-4 w-4" />} label="Awaiting approval" value={summary?.diaries_pending ?? 0} tone={(summary?.diaries_pending ?? 0) > 0 ? "amber" : "default"} />
            <KpiTile icon={<Users2 className="h-4 w-4" />} label="On site today" value={`${summary?.present_today ?? 0}/${summary?.workers_total ?? 0}`} />
            <KpiTile icon={<Truck className="h-4 w-4" />} label="Equip. utilisation" value={`${summary?.utilization_pct ?? 0}%`} />
            <KpiTile icon={<ShieldCheck className="h-4 w-4" />} label="Open findings" value={summary?.safety_findings_open ?? 0} tone={(summary?.safety_findings_overdue ?? 0) > 0 ? "red" : "default"} />
            <KpiTile icon={<AlertTriangle className="h-4 w-4" />} label="Incidents (30d)" value={summary?.incidents_30d ?? 0} tone={(summary?.incidents_open ?? 0) > 0 ? "amber" : "default"} />
            <KpiTile icon={<ClipboardCheck className="h-4 w-4" />} label="Failed QC" value={summary?.quality_failed ?? 0} tone={(summary?.quality_failed ?? 0) > 0 ? "amber" : "default"} />
            <KpiTile icon={<ListChecks className="h-4 w-4" />} label="Punch open" value={summary?.punch_open ?? 0} tone={(summary?.punch_overdue ?? 0) > 0 ? "red" : "default"} />
          </div>

          {activeProject && (
            <div className="mb-4 text-xs text-muted-foreground">
              Active: <span className="font-medium text-foreground">{activeProject.name}</span> · {activeProject.country} · {activeProject.currency}
            </div>
          )}

          <Tabs defaultValue="diaries">
            <TabsList className="flex h-auto flex-wrap">
              <TabsTrigger value="diaries"><NotebookPen className="mr-1.5 h-3.5 w-3.5" />Site Diaries</TabsTrigger>
              <TabsTrigger value="progress"><LineChart className="mr-1.5 h-3.5 w-3.5" />Daily Progress</TabsTrigger>
              <TabsTrigger value="workforce"><Users2 className="mr-1.5 h-3.5 w-3.5" />Workforce</TabsTrigger>
              <TabsTrigger value="equipment"><Truck className="mr-1.5 h-3.5 w-3.5" />Equipment</TabsTrigger>
              <TabsTrigger value="safety"><ShieldCheck className="mr-1.5 h-3.5 w-3.5" />Safety Inspections</TabsTrigger>
              <TabsTrigger value="incidents"><AlertTriangle className="mr-1.5 h-3.5 w-3.5" />Incidents</TabsTrigger>
              <TabsTrigger value="quality"><ClipboardCheck className="mr-1.5 h-3.5 w-3.5" />Quality</TabsTrigger>
              <TabsTrigger value="punch"><ListChecks className="mr-1.5 h-3.5 w-3.5" />Punch Lists</TabsTrigger>
              <TabsTrigger value="offline"><WifiOff className="mr-1.5 h-3.5 w-3.5" />Offline Sync</TabsTrigger>
              <TabsTrigger value="gps"><MapPin className="mr-1.5 h-3.5 w-3.5" />GPS Workforce</TabsTrigger>
              <TabsTrigger value="analytics"><BarChart3 className="mr-1.5 h-3.5 w-3.5" />Analytics</TabsTrigger>
              <TabsTrigger value="ai"><Sparkles className="mr-1.5 h-3.5 w-3.5" />AI Copilot</TabsTrigger>
            </TabsList>

            <TabsContent value="diaries">
              <CrudPanel projectId={activeProjectId} table="site_diaries" title="Site Diaries" subtitle="Daily field record · GPS + signature captured automatically · approve or reject as Resident Engineer" approvable />
            </TabsContent>
            <TabsContent value="progress">
              <CrudPanel projectId={activeProjectId} table="site_progress_reports" title="Daily Progress Reports" subtitle="Planned vs actual quantities · linked task progress syncs to the master schedule" approvable />
            </TabsContent>
            <TabsContent value="workforce">
              <div className="space-y-4">
                <CrudPanel projectId={activeProjectId} table="site_workers" title="Worker Register" subtitle="Profiles, trades, employers, certifications and project assignment" />
                <CrudPanel projectId={activeProjectId} table="site_attendance" title="Attendance & Labour Hours" subtitle="Daily attendance, shifts, overtime and productivity · payroll-ready CSV export" />
              </div>
            </TabsContent>
            <TabsContent value="equipment">
              <div className="space-y-4">
                <CrudPanel projectId={activeProjectId} table="site_equipment" title="Equipment Registry" subtitle="Ownership, operator, GPS location, insurance and maintenance windows" />
                <CrudPanel projectId={activeProjectId} table="site_equipment_logs" title="Daily Equipment Logs" subtitle="Operating / idle / downtime hours, fuel, breakdowns and transfers" />
              </div>
            </TabsContent>
            <TabsContent value="safety">
              <div className="space-y-4">
                <CrudPanel projectId={activeProjectId} table="site_safety_inspections" title="Safety Inspections" subtitle="Configurable checklists, scores, observations and sign-off" approvable />
                <CrudPanel projectId={activeProjectId} table="site_safety_findings" title="Findings & Corrective Actions" subtitle="Critical findings automatically raise a project risk" />
              </div>
            </TabsContent>
            <TabsContent value="incidents">
              <CrudPanel projectId={activeProjectId} table="site_incidents" title="Incident Reporting & Investigation" subtitle="Accidents, near misses, environmental events · accidents sync to the project safety register" />
            </TabsContent>
            <TabsContent value="quality">
              <CrudPanel projectId={activeProjectId} table="site_quality_inspections" title="Quality Inspections" subtitle="Material, work and test inspections · a failed result automatically raises an NCR" approvable />
            </TabsContent>
            <TabsContent value="punch"><PunchPanel projectId={activeProjectId} /></TabsContent>
            <TabsContent value="offline"><OfflinePanel projectId={activeProjectId} /></TabsContent>
            <TabsContent value="gps"><GpsPanel projectId={activeProjectId} /></TabsContent>
            <TabsContent value="analytics"><AnalyticsPanel projectId={activeProjectId} /></TabsContent>
            <TabsContent value="ai"><AiCopilot projectId={activeProjectId} /></TabsContent>
          </Tabs>
        </>
      )}
    </DashboardShell>
  );
}

// ---------------- Shared pieces ----------------
function KpiTile({ icon, label, value, tone = "default" }: { icon: React.ReactNode; label: string; value: string | number; tone?: "default" | "amber" | "red" }) {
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

function formatCell(v: unknown): string {
  if (v == null || v === "") return "—";
  if (Array.isArray(v)) return v.length ? `${v.length} file(s)` : "—";
  if (typeof v === "number") return v.toLocaleString();
  const s = String(v);
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return new Date(s).toLocaleString();
  return s;
}

type Row = Record<string, unknown>;

function CrudPanel({ projectId, table, title, subtitle, approvable }: { projectId: string; table: SiteTable; title: string; subtitle: string; approvable?: boolean }) {
  const qc = useQueryClient();
  const listFn = useServerFn(listSiteRecords);
  const upsertFn = useServerFn(upsertSiteRecord);
  const deleteFn = useServerFn(deleteSiteRecord);
  const transitionFn = useServerFn(transitionSiteRecord);
  const { online } = useOfflineQueue(projectId);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: rows, isLoading } = useQuery({
    queryKey: ["site", table, projectId, search, statusFilter],
    queryFn: () => listFn({ data: { projectId, table, search: search || undefined, status: statusFilter === "all" ? undefined : statusFilter } }),
  });

  const fields = FIELDS[table];
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["site", table, projectId] });
    qc.invalidateQueries({ queryKey: ["site-summary", projectId] });
    qc.invalidateQueries({ queryKey: ["site-analytics", projectId] });
  };

  const saveMut = useMutation({
    mutationFn: async (payload: Row) => {
      const pos = await getPosition();
      const enriched: Row = { ...payload };
      if (pos.latitude != null && "latitude" in (FIELDS[table].reduce((a, f) => ({ ...a, [f.key]: 1 }), {} as Row) || {})) {
        enriched.latitude = pos.latitude;
        enriched.longitude = pos.longitude;
      }
      if (!online && !editing) {
        enqueue({ table, payload: enriched, projectId, clientUuid: newClientUuid() });
        return { offline: true } as const;
      }
      return upsertFn({ data: { projectId, table, payload: enriched, id: editing?.id as string | undefined } });
    },
    onSuccess: (res) => {
      toast.success(res && "offline" in res ? "Saved on device — will sync when back online" : "Saved");
      invalidate();
      setOpen(false); setEditing(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const delMut = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { table, id } }),
    onSuccess: () => { toast.success("Deleted"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const transMut = useMutation({
    mutationFn: (v: { id: string; action: "submit" | "approve" | "reject" }) =>
      transitionFn({ data: { table: table as "site_diaries", id: v.id, action: v.action } }),
    onSuccess: () => { toast.success("Status updated"); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const primaryCols = useMemo(() => fields.slice(0, 5).map(f => f.key), [fields]);
  const titleKey = fields[0]?.key ?? "id";
  const hasStatus = fields.some(f => f.key === "status");

  return (
    <Card>
      <CardHeader className="space-y-3">
        <div className="flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => exportCsv(`${table}.csv`, (rows ?? []) as Row[])} disabled={!rows?.length}>
              <Download className="mr-1 h-4 w-4" />Export
            </Button>
            <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
              <DialogTrigger asChild>
                <Button size="sm" onClick={() => setEditing(null)}><Plus className="mr-1 h-4 w-4" />New</Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader><DialogTitle>{editing ? "Edit" : "New"} — {title}</DialogTitle></DialogHeader>
                <DynamicForm fields={fields} initial={editing ?? {}} submitting={saveMut.isPending} onSubmit={(p) => saveMut.mutate(p)} />
              </DialogContent>
            </Dialog>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input className="pl-8" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {hasStatus && (
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {(fields.find(f => f.key === "status")?.options ?? []).map(o => (
                  <SelectItem key={o} value={o} className="capitalize">{o.replace(/_/g, " ")}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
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
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {((rows ?? []) as Row[]).map((r) => (
                  <tr key={String(r.id)} className="border-t border-border/60 hover:bg-accent/30">
                    {primaryCols.map(c => (
                      <td key={c} className="py-2 pr-4">
                        {c === titleKey
                          ? <button className="text-left font-medium hover:underline" onClick={() => { setEditing(r); setOpen(true); }}>{formatCell(r[c])}</button>
                          : STATUS_KEYS.includes(c)
                            ? <Badge variant="secondary" className="capitalize">{String(r[c] ?? "—").replace(/_/g, " ")}</Badge>
                            : <span className="text-muted-foreground">{formatCell(r[c])}</span>}
                      </td>
                    ))}
                    <td className="py-2 pr-4 text-xs text-muted-foreground">{r.updated_at ? new Date(String(r.updated_at)).toLocaleDateString() : "—"}</td>
                    <td className="py-2 text-right whitespace-nowrap">
                      {approvable && (
                        <>
                          {r.status === "draft" && (
                            <Button size="sm" variant="ghost" onClick={() => transMut.mutate({ id: String(r.id), action: "submit" })}>Submit</Button>
                          )}
                          {r.status === "submitted" && (
                            <>
                              <Button size="icon" variant="ghost" title="Approve" onClick={() => transMut.mutate({ id: String(r.id), action: "approve" })}><Check className="h-4 w-4 text-emerald-500" /></Button>
                              <Button size="icon" variant="ghost" title="Reject" onClick={() => transMut.mutate({ id: String(r.id), action: "reject" })}><X className="h-4 w-4 text-destructive" /></Button>
                            </>
                          )}
                        </>
                      )}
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

function DynamicForm({ fields, initial, submitting, onSubmit }: { fields: FieldDef[]; initial: Row; submitting: boolean; onSubmit: (p: Row) => void }) {
  const [state, setState] = useState<Row>(() => {
    const init: Row = {};
    for (const f of fields) {
      const v = initial[f.key];
      init[f.key] = f.type === "datetime" && typeof v === "string" ? v.slice(0, 16) : v ?? "";
    }
    return init;
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const payload: Row = {};
        for (const f of fields) {
          const v = state[f.key];
          if (v === "" || v == null) continue;
          payload[f.key] = f.type === "number" ? Number(v) : f.type === "datetime" ? new Date(String(v)).toISOString() : v;
        }
        onSubmit(payload);
      }}
      className="space-y-3"
    >
      <div className="grid max-h-[60vh] gap-3 overflow-y-auto pr-1 md:grid-cols-2">
        {fields.map(f => (
          <div key={f.key} className={f.type === "textarea" ? "md:col-span-2" : ""}>
            <Label className="text-xs">{f.label}{f.required && <span className="text-destructive"> *</span>}</Label>
            {f.type === "textarea" ? (
              <Textarea rows={3} value={String(state[f.key] ?? "")} onChange={e => setState(s => ({ ...s, [f.key]: e.target.value }))} />
            ) : f.type === "select" ? (
              <Select value={String(state[f.key] ?? "")} onValueChange={(v) => setState(s => ({ ...s, [f.key]: v }))}>
                <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                <SelectContent>
                  {f.options?.map(o => <SelectItem key={o} value={o} className="capitalize">{o.replace(/_/g, " ")}</SelectItem>)}
                </SelectContent>
              </Select>
            ) : (
              <Input
                type={f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "time" ? "time" : f.type === "datetime" ? "datetime-local" : "text"}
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

// ---------------- Punch list with workflow ----------------
function PunchPanel({ projectId }: { projectId: string }) {
  const qc = useQueryClient();
  const listFn = useServerFn(listSiteRecords);
  const statusFn = useServerFn(setPunchStatus);
  const { data: rows } = useQuery({
    queryKey: ["site", "site_punch_items", projectId, "", "all"],
    queryFn: () => listFn({ data: { projectId, table: "site_punch_items" } }),
  });

  const mut = useMutation({
    mutationFn: (v: { id: string; status: string }) => statusFn({ data: { id: v.id, status: v.status } }),
    onSuccess: () => {
      toast.success("Punch item updated");
      qc.invalidateQueries({ queryKey: ["site", "site_punch_items", projectId] });
      qc.invalidateQueries({ queryKey: ["site-summary", projectId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const today = new Date().toISOString().slice(0, 10);
  const items = (rows ?? []) as Row[];
  const overdue = items.filter(i => i.due_date && String(i.due_date) < today && !["closed", "completed"].includes(String(i.status)));

  return (
    <div className="space-y-4">
      <CrudPanel projectId={projectId} table="site_punch_items" title="Punch List / Defects" subtitle="Open → Assigned → In progress → Ready for inspection → Completed → Closed" />
      {overdue.length > 0 && (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><AlertTriangle className="h-4 w-4" />{overdue.length} overdue defect(s)</CardTitle></CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {overdue.slice(0, 6).map(o => <div key={String(o.id)}>{String(o.title)} — due {String(o.due_date)} · {String(o.responsible_contractor ?? "unassigned")}</div>)}
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader><CardTitle className="text-base">Status workflow board</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {items.length === 0 && <p className="py-4 text-center text-sm text-muted-foreground">No defects logged.</p>}
          {items.map(i => (
            <div key={String(i.id)} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border/60 p-2">
              <div>
                <div className="text-sm font-medium">{String(i.title)}</div>
                <div className="text-xs text-muted-foreground">{String(i.location ?? "—")} · {String(i.responsible_contractor ?? "unassigned")} · due {String(i.due_date ?? "—")}</div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="capitalize">{String(i.status).replace(/_/g, " ")}</Badge>
                <Select value={String(i.status)} onValueChange={(v) => mut.mutate({ id: String(i.id), status: v })}>
                  <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PUNCH_STATUS.map(s => <SelectItem key={s} value={s} className="capitalize">{s.replace(/_/g, " ")}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

// ---------------- Offline sync ----------------
function OfflinePanel({ projectId }: { projectId: string }) {
  const qc = useQueryClient();
  const { queue, online, refresh } = useOfflineQueue(projectId);
  const pushFn = useServerFn(pushOfflineQueue);
  const logFn = useServerFn(listSyncLog);

  const { data: log } = useQuery({
    queryKey: ["site-sync-log", projectId],
    queryFn: () => logFn({ data: { projectId } }),
  });

  const syncMut = useMutation({
    mutationFn: async () => {
      if (!queue.length) return { synced: 0, results: [] as { clientUuid: string; state: string; message?: string }[] };
      return pushFn({
        data: {
          projectId,
          items: queue.slice(0, 100).map(q => ({ clientUuid: q.clientUuid, table: q.table, payload: q.payload, capturedAt: q.capturedAt })),
        },
      });
    },
    onSuccess: (res) => {
      const done = res.results.filter(r => r.state === "synced" || r.state === "conflict").map(r => r.clientUuid);
      removeItems(done);
      for (const r of res.results.filter(x => x.state === "failed")) markFailed(r.clientUuid, r.message ?? "failed");
      refresh();
      qc.invalidateQueries({ queryKey: ["site-sync-log", projectId] });
      qc.invalidateQueries({ queryKey: ["site-summary", projectId] });
      toast.success(`${res.synced} record(s) synchronised`);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              {online ? <Wifi className="h-4 w-4 text-emerald-500" /> : <WifiOff className="h-4 w-4 text-destructive" />}
              Offline capture queue
            </CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Records captured without connectivity are stored on this device and pushed with duplicate detection and conflict reporting.
            </p>
          </div>
          <Button size="sm" onClick={() => syncMut.mutate()} disabled={!online || !queue.length || syncMut.isPending}>
            {syncMut.isPending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-1 h-4 w-4" />}
            Sync now
          </Button>
        </CardHeader>
        <CardContent>
          {queue.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">Nothing queued — all field data is synchronised.</p>
          ) : (
            <div className="space-y-2">
              {queue.map(q => (
                <div key={q.clientUuid} className="flex items-center justify-between rounded-md border border-border/60 p-2 text-sm">
                  <div>
                    <div className="font-medium capitalize">{q.table.replace("site_", "").replace(/_/g, " ")}</div>
                    <div className="text-xs text-muted-foreground">captured {new Date(q.capturedAt).toLocaleString()} · attempts {q.attempts}{q.lastError ? ` · ${q.lastError}` : ""}</div>
                  </div>
                  <Badge variant="outline">pending</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Synchronisation history</CardTitle></CardHeader>
        <CardContent>
          {((log ?? []) as Row[]).length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">No synchronisation events yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr><th className="py-2 pr-4">Entity</th><th className="py-2 pr-4">State</th><th className="py-2 pr-4">Message</th><th className="py-2">Synced</th></tr>
              </thead>
              <tbody>
                {((log ?? []) as Row[]).map(l => (
                  <tr key={String(l.id)} className="border-t border-border/60">
                    <td className="py-2 pr-4 capitalize">{String(l.entity).replace("site_", "").replace(/_/g, " ")}</td>
                    <td className="py-2 pr-4"><Badge variant={l.state === "synced" ? "secondary" : "destructive"} className="capitalize">{String(l.state)}</Badge></td>
                    <td className="py-2 pr-4 text-muted-foreground">{String(l.message ?? "—")}</td>
                    <td className="py-2 text-xs text-muted-foreground">{l.synced_at ? new Date(String(l.synced_at)).toLocaleString() : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ---------------- GPS workforce tracking ----------------
function GpsPanel({ projectId }: { projectId: string }) {
  const qc = useQueryClient();
  const listWorkersFn = useServerFn(listSiteRecords);
  const mapFn = useServerFn(listWorkforceMap);
  const checkFn = useServerFn(workforceCheck);
  const { online } = useOfflineQueue(projectId);

  const { data: workers } = useQuery({
    queryKey: ["site", "site_workers", projectId, "", "all"],
    queryFn: () => listWorkersFn({ data: { projectId, table: "site_workers" } }),
  });
  const { data: attendance } = useQuery({
    queryKey: ["site-workforce-map", projectId],
    queryFn: () => mapFn({ data: { projectId } }),
    refetchInterval: 30_000,
  });

  const [workerId, setWorkerId] = useState("");
  const [zone, setZone] = useState("");
  const [activity, setActivity] = useState("");

  const checkMut = useMutation({
    mutationFn: async (direction: "in" | "out") => {
      const pos = await getPosition();
      return checkFn({
        data: {
          projectId, workerId, direction,
          latitude: pos.latitude ?? undefined,
          longitude: pos.longitude ?? undefined,
          workZone: zone || undefined,
          activity: activity || undefined,
          clientUuid: newClientUuid(),
          capturedOffline: !online,
        },
      });
    },
    onSuccess: () => {
      toast.success("Attendance event recorded");
      qc.invalidateQueries({ queryKey: ["site-workforce-map", projectId] });
      qc.invalidateQueries({ queryKey: ["site-summary", projectId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = (attendance ?? []) as Row[];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><MapPin className="h-4 w-4" />GPS check-in / check-out</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">Coordinates are captured from the device and geofenced against the project location (2 km radius).</p>
        </CardHeader>
        <CardContent className="grid gap-2 md:grid-cols-5">
          <Select value={workerId} onValueChange={setWorkerId}>
            <SelectTrigger className="md:col-span-2"><SelectValue placeholder="Select worker" /></SelectTrigger>
            <SelectContent>
              {((workers ?? []) as Row[]).map(w => (
                <SelectItem key={String(w.id)} value={String(w.id)}>{String(w.full_name)}{w.trade ? ` · ${String(w.trade)}` : ""}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input placeholder="Work zone" value={zone} onChange={e => setZone(e.target.value)} />
          <Input placeholder="Activity" value={activity} onChange={e => setActivity(e.target.value)} />
          <div className="flex gap-2">
            <Button className="flex-1" disabled={!workerId || checkMut.isPending} onClick={() => checkMut.mutate("in")}>Check in</Button>
            <Button className="flex-1" variant="outline" disabled={!workerId || checkMut.isPending} onClick={() => checkMut.mutate("out")}>Check out</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base flex items-center gap-2"><HardHat className="h-4 w-4" />Live workforce — today</CardTitle>
          <Button size="sm" variant="outline" onClick={() => exportCsv("workforce-attendance.csv", rows)} disabled={!rows.length}>
            <Download className="mr-1 h-4 w-4" />Export
          </Button>
        </CardHeader>
        <CardContent>
          {rows.length === 0 ? <p className="py-4 text-center text-sm text-muted-foreground">No check-ins recorded today.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase text-muted-foreground">
                  <tr><th className="py-2 pr-4">Worker</th><th className="py-2 pr-4">Zone</th><th className="py-2 pr-4">In</th><th className="py-2 pr-4">Out</th><th className="py-2 pr-4">Hours</th><th className="py-2 pr-4">Geofence</th><th className="py-2">Coordinates</th></tr>
                </thead>
                <tbody>
                  {rows.map(r => {
                    const w = r.site_workers as Row | null;
                    return (
                      <tr key={String(r.id)} className="border-t border-border/60">
                        <td className="py-2 pr-4 font-medium">{String(w?.full_name ?? "—")}<span className="ml-1 text-xs text-muted-foreground">{String(w?.trade ?? "")}</span></td>
                        <td className="py-2 pr-4 text-muted-foreground">{String(r.work_zone ?? "—")}</td>
                        <td className="py-2 pr-4">{r.check_in ? new Date(String(r.check_in)).toLocaleTimeString() : "—"}</td>
                        <td className="py-2 pr-4">{r.check_out ? new Date(String(r.check_out)).toLocaleTimeString() : "—"}</td>
                        <td className="py-2 pr-4">{formatCell(r.hours_worked)}</td>
                        <td className="py-2 pr-4">
                          {r.inside_geofence == null ? <Badge variant="outline">unknown</Badge>
                            : r.inside_geofence ? <Badge variant="secondary">inside</Badge>
                              : <Badge variant="destructive">outside</Badge>}
                        </td>
                        <td className="py-2 font-mono text-xs text-muted-foreground">
                          {r.in_latitude != null ? `${Number(r.in_latitude).toFixed(4)}, ${Number(r.in_longitude).toFixed(4)}` : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ---------------- Analytics ----------------
function AnalyticsPanel({ projectId }: { projectId: string }) {
  const fn = useServerFn(getSiteAnalytics);
  const [days, setDays] = useState("30");
  const { data, isLoading } = useQuery({
    queryKey: ["site-analytics", projectId, days],
    queryFn: () => fn({ data: { projectId, days: Number(days) } }),
  });

  if (isLoading || !data) return <Card><CardContent className="py-10 text-center"><Loader2 className="mx-auto h-5 w-5 animate-spin" /></CardContent></Card>;

  const max = Math.max(1, ...data.series.map(s => Math.max(s.planned, s.actual)));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Label className="text-xs text-muted-foreground">Window</Label>
        <Select value={days} onValueChange={setDays}>
          <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
          <SelectContent>{["7", "30", "90", "180"].map(d => <SelectItem key={d} value={d}>{d} days</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiTile icon={<Users2 className="h-4 w-4" />} label="Labour hours" value={data.labor.total_hours} />
        <KpiTile icon={<Truck className="h-4 w-4" />} label="Fuel / op-hour" value={`${data.equipment.fuel_per_hour} L`} />
        <KpiTile icon={<AlertTriangle className="h-4 w-4" />} label="Incident freq. /100k h" value={data.safety.frequency_per_100k_hours} />
        <KpiTile icon={<ClipboardCheck className="h-4 w-4" />} label="QC pass rate" value={`${data.quality.pass_rate_pct}%`} />
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Planned vs actual quantities</CardTitle></CardHeader>
        <CardContent>
          {data.series.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">No progress reports in this window.</p> : (
            <div className="flex h-48 items-end gap-1 overflow-x-auto">
              {data.series.map(s => (
                <div key={s.date} className="flex min-w-6 flex-1 flex-col items-center gap-0.5" title={`${s.date}: planned ${s.planned}, actual ${s.actual}`}>
                  <div className="flex h-40 w-full items-end justify-center gap-0.5">
                    <div className="w-1/2 rounded-t bg-muted-foreground/40" style={{ height: `${(s.planned / max) * 100}%` }} />
                    <div className="w-1/2 rounded-t bg-primary" style={{ height: `${(s.actual / max) * 100}%` }} />
                  </div>
                  <span className="text-[9px] text-muted-foreground">{s.date.slice(5)}</span>
                </div>
              ))}
            </div>
          )}
          <p className="mt-2 text-xs text-muted-foreground">Grey = planned · coloured = actual</p>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <BreakdownCard title="Punch list by status" data={data.punch_by_status} />
        <BreakdownCard title="Safety findings by severity" data={data.findings_by_severity} />
        <BreakdownCard title="Incidents by type" data={data.incidents_by_type} />
      </div>
    </div>
  );
}

function BreakdownCard({ title, data }: { title: string; data: Record<string, number> }) {
  const entries = Object.entries(data);
  const total = entries.reduce((s, [, v]) => s + v, 0) || 1;
  return (
    <Card>
      <CardHeader><CardTitle className="text-sm">{title}</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        {entries.length === 0 && <p className="text-sm text-muted-foreground">No data.</p>}
        {entries.map(([k, v]) => (
          <div key={k}>
            <div className="flex justify-between text-xs"><span className="capitalize">{k.replace(/_/g, " ")}</span><span>{v}</span></div>
            <div className="mt-1 h-1.5 rounded bg-muted"><div className="h-1.5 rounded bg-primary" style={{ width: `${(v / total) * 100}%` }} /></div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ---------------- AI Copilot ----------------
function AiCopilot({ projectId }: { projectId: string }) {
  const askFn = useServerFn(askSiteAi);
  const [persona, setPersona] = useState<"supervisor" | "safety" | "quality" | "productivity">("supervisor");
  const [prompt, setPrompt] = useState("");
  const [history, setHistory] = useState<{ q: string; a: string }[]>([]);

  const askMut = useMutation({
    mutationFn: () => askFn({ data: { projectId, prompt, persona } }),
    onSuccess: (res) => { setHistory(h => [{ q: prompt, a: res.answer }, ...h]); setPrompt(""); },
    onError: (e: Error) => toast.error(e.message),
  });

  const suggestions = [
    "Which activities are behind plan and why?",
    "Summarise this week's safety performance and overdue corrective actions.",
    "Which contractors have the worst quality pass rate?",
    "Which punch list items are at risk of missing handover?",
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" />AI Site Copilot</CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">Grounded in live diaries, progress, incidents and punch data for this project.</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(["supervisor", "safety", "quality", "productivity"] as const).map(p => (
            <Button key={p} size="sm" variant={persona === p ? "default" : "outline"} onClick={() => setPersona(p)} className="capitalize">{p}</Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {suggestions.map(s => <Button key={s} size="sm" variant="ghost" className="text-xs" onClick={() => setPrompt(s)}>{s}</Button>)}
        </div>
        <div className="flex gap-2">
          <Textarea rows={2} placeholder="Ask about productivity, safety, quality, delays…" value={prompt} onChange={e => setPrompt(e.target.value)} />
          <Button onClick={() => askMut.mutate()} disabled={!prompt.trim() || askMut.isPending}>
            {askMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
        <div className="space-y-3">
          {history.map((h, i) => (
            <div key={i} className="rounded-lg border border-border/60 bg-card/40 p-3">
              <p className="mb-2 text-xs text-muted-foreground">Q: {h.q}</p>
              <div className="whitespace-pre-wrap text-sm">{h.a}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

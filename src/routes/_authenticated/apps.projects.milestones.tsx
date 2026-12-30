import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listChildren } from "@/lib/projects.functions";
import { ProjectPicker } from "@/components/projects/ProjectPicker";
import { CrudPanel, type FieldDef } from "@/components/projects/CrudPanel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Flag } from "lucide-react";

export const Route = createFileRoute("/_authenticated/apps/projects/milestones")({
  component: MilestonesPage,
});

const TYPES = ["contractual", "design", "procurement", "construction", "inspection", "payment", "commissioning", "completion"];
const STATUSES = ["draft", "open", "in_review", "approved", "rejected", "closed"];

const today = () => new Date().toISOString().slice(0, 10);

const fields: FieldDef[] = [
  { key: "code", label: "Milestone ID" },
  { key: "name", label: "Name", required: true },
  { key: "milestone_type", label: "Type", type: "select", options: TYPES, default: "construction" },
  { key: "owner_name", label: "Owner" },
  { key: "wbs_code", label: "WBS", hideInTable: true },
  { key: "contract_reference", label: "Contract ref", hideInTable: true },
  { key: "planned_date", label: "Planned", type: "date" },
  { key: "baseline_date", label: "Baseline", type: "date", hideInTable: true },
  { key: "forecast_date", label: "Forecast", type: "date" },
  { key: "actual_date", label: "Actual", type: "date" },
  { key: "is_critical", label: "Critical", type: "checkbox" },
  { key: "status", label: "Status", type: "select", options: STATUSES, default: "open" },
  { key: "description", label: "Description", type: "textarea", hideInTable: true },
];

type Row = Record<string, unknown>;

function variance(r: Row) {
  const base = (r.baseline_date ?? r.planned_date) as string | null;
  const cur = (r.actual_date ?? r.forecast_date ?? r.planned_date) as string | null;
  if (!base || !cur) return null;
  return Math.round((new Date(cur).getTime() - new Date(base).getTime()) / 86400000);
}

function MilestonesPage() {
  const [projectId, setProjectId] = useState<string | undefined>();
  const listFn = useServerFn(listChildren);
  const { data: rows = [] } = useQuery({
    queryKey: ["children", "project_milestones", projectId],
    queryFn: () => listFn({ data: { table: "project_milestones", projectId: projectId! } }) as Promise<Row[]>,
    enabled: !!projectId,
  });

  const t = today();
  const overdue = rows.filter((r) => !r.actual_date && String(r.forecast_date ?? r.planned_date ?? "") < t && (r.planned_date || r.forecast_date));
  const upcoming = rows
    .filter((r) => !r.actual_date && String(r.forecast_date ?? r.planned_date ?? "") >= t)
    .sort((a, b) => String(a.forecast_date ?? a.planned_date).localeCompare(String(b.forecast_date ?? b.planned_date)))
    .slice(0, 6);
  const done = rows.filter((r) => r.actual_date);
  const onTime = done.filter((r) => (variance(r) ?? 0) <= 0).length;

  return (
    <div className="space-y-4">
      <ProjectPicker projectId={projectId} onChange={setProjectId} title="Milestones — contractual, payment & completion gates" icon={<Flag className="h-5 w-5" />} />

      {projectId && (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <Kpi label="Total" value={rows.length} />
            <Kpi label="Achieved" value={done.length} />
            <Kpi label="On time" value={done.length ? `${Math.round((onTime / done.length) * 100)}%` : "—"} />
            <Kpi label="Overdue" value={overdue.length} tone={overdue.length ? "danger" : undefined} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-base">Upcoming milestones</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {upcoming.length === 0 && <p className="text-sm text-muted-foreground">Nothing scheduled ahead.</p>}
                {upcoming.map((r) => (
                  <div key={String(r.id)} className="flex items-center justify-between rounded-lg border border-border bg-background/60 px-3 py-2 text-sm">
                    <span className="flex items-center gap-2">
                      {Boolean(r.is_critical) && <span className="h-2 w-2 rounded-full bg-rose-500" />}
                      {String(r.name)}
                    </span>
                    <Badge variant="outline">{String(r.forecast_date ?? r.planned_date ?? "—")}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">Overdue milestones</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {overdue.length === 0 && <p className="text-sm text-muted-foreground">No overdue milestones.</p>}
                {overdue.map((r) => (
                  <div key={String(r.id)} className="flex items-center justify-between rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm">
                    <span>{String(r.name)}</span>
                    <Badge variant="destructive">{variance(r)}d late</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <CrudPanel
            table="project_milestones"
            projectId={projectId}
            title="Milestone register"
            fields={fields.map((f) =>
              f.key === "status"
                ? { ...f, render: (r) => <Badge variant="outline">{String(r.status)}</Badge> }
                : f.key === "actual_date"
                  ? { ...f, render: (r) => (r.actual_date ? <span>{String(r.actual_date)} <Badge variant="secondary" className="ml-1">{variance(r)}d</Badge></span> : "—") }
                  : f,
            )}
            emptyText="No milestones defined for this project."
          />
        </>
      )}
      {!projectId && <p className="text-sm text-muted-foreground">Pick a project to manage milestones.</p>}
    </div>
  );
}

function Kpi({ label, value, tone }: { label: string; value: string | number; tone?: "danger" }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className={`mt-1 font-display text-2xl font-bold ${tone === "danger" ? "text-destructive" : ""}`}>{value}</p>
      </CardContent>
    </Card>
  );
}

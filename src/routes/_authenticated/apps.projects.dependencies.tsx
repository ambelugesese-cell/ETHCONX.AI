import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listChildren } from "@/lib/projects.functions";
import { ProjectPicker } from "@/components/projects/ProjectPicker";
import { CrudPanel, type FieldDef } from "@/components/projects/CrudPanel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/apps/projects/dependencies")({
  component: DependenciesPage,
});

const ENTITY = ["activity", "wbs", "project", "program", "portfolio", "resource", "procurement", "design", "approval", "contractor", "consultant"];
const REL = ["FS", "SS", "FF", "SF"];
const IMPACT = ["low", "medium", "high", "critical"];
const PRIORITY = ["low", "medium", "high", "critical"];
const STATUSES = ["draft", "open", "in_review", "approved", "rejected", "closed"];

const fields: FieldDef[] = [
  { key: "name", label: "Dependency", required: true },
  { key: "source_type", label: "Source type", type: "select", options: ENTITY, default: "activity" },
  { key: "source_ref", label: "Source" },
  { key: "target_type", label: "Target type", type: "select", options: ENTITY, default: "activity", hideInTable: true },
  { key: "target_ref", label: "Target" },
  { key: "relation_type", label: "Relation", type: "select", options: REL, default: "FS" },
  { key: "lag_days", label: "Lead/Lag (d)", type: "number", default: 0 },
  { key: "owner_name", label: "Owner" },
  { key: "due_date", label: "Due", type: "date" },
  { key: "impact", label: "Impact", type: "select", options: IMPACT, default: "medium" },
  { key: "priority", label: "Priority", type: "select", options: PRIORITY, default: "medium" },
  { key: "status", label: "Status", type: "select", options: STATUSES, default: "open" },
  { key: "risk_notes", label: "Risk notes", type: "textarea", hideInTable: true },
  { key: "description", label: "Description", type: "textarea", hideInTable: true },
];

type Row = Record<string, unknown>;

function DependenciesPage() {
  const [projectId, setProjectId] = useState<string | undefined>();
  const listFn = useServerFn(listChildren);
  const { data: rows = [] } = useQuery({
    queryKey: ["children", "project_dependencies", projectId],
    queryFn: () => listFn({ data: { table: "project_dependencies", projectId: projectId! } }) as Promise<Row[]>,
    enabled: !!projectId,
  });

  const t = new Date().toISOString().slice(0, 10);
  const openRows = rows.filter((r) => ["open", "in_review", "draft"].includes(String(r.status)));
  const overdue = openRows.filter((r) => r.due_date && String(r.due_date) < t);
  const critical = openRows.filter((r) => ["high", "critical"].includes(String(r.impact)));

  return (
    <div className="space-y-4">
      <ProjectPicker projectId={projectId} onChange={setProjectId} title="Dependencies — cross-activity, project & stakeholder links" icon={<Link2 className="h-5 w-5" />} />

      {projectId && (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <Stat label="Total" value={rows.length} />
            <Stat label="Open" value={openRows.length} />
            <Stat label="Overdue" value={overdue.length} danger={overdue.length > 0} />
            <Stat label="High impact" value={critical.length} danger={critical.length > 0} />
          </div>

          <Card>
            <CardHeader><CardTitle className="text-base">Dependency network</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {rows.length === 0 && <p className="text-sm text-muted-foreground">No dependencies mapped yet.</p>}
              {rows.slice(0, 20).map((r) => {
                const late = Boolean(r.due_date) && String(r.due_date) < t && !["approved", "closed"].includes(String(r.status));
                return (
                  <div key={String(r.id)} className={`flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 text-sm ${late ? "border-destructive/40 bg-destructive/5" : "border-border bg-background/60"}`}>
                    <Badge variant="outline">{String(r.source_type)}</Badge>
                    <span className="font-medium">{String(r.source_ref ?? "—")}</span>
                    <span className="text-muted-foreground">→ {String(r.relation_type)}{Number(r.lag_days) ? ` ${Number(r.lag_days) > 0 ? "+" : ""}${Number(r.lag_days)}d` : ""} →</span>
                    <Badge variant="outline">{String(r.target_type)}</Badge>
                    <span className="font-medium">{String(r.target_ref ?? "—")}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{String(r.owner_name ?? "unassigned")} · due {String(r.due_date ?? "—")}</span>
                    {late && <Badge variant="destructive">Overdue</Badge>}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <CrudPanel table="project_dependencies" projectId={projectId} title="Dependency register" fields={fields} emptyText="No dependencies registered." />
        </>
      )}
      {!projectId && <p className="text-sm text-muted-foreground">Pick a project to manage dependencies.</p>}
    </div>
  );
}

function Stat({ label, value, danger }: { label: string; value: number; danger?: boolean }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className={`mt-1 font-display text-2xl font-bold ${danger ? "text-destructive" : ""}`}>{value}</p>
      </CardContent>
    </Card>
  );
}

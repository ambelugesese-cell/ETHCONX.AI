import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listChildren } from "@/lib/projects.functions";
import { recalcKpis, seedStandardKpis } from "@/lib/projects-enterprise.functions";
import { ProjectPicker } from "@/components/projects/ProjectPicker";
import { CrudPanel, type FieldDef } from "@/components/projects/CrudPanel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Gauge, RefreshCw, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/apps/projects/kpis")({
  component: KpisPage,
});

const CATEGORIES = ["schedule", "cost", "quality", "safety", "productivity", "procurement", "contract", "resources", "risk", "sustainability", "stakeholder"];
const FORMULAS = ["cpi", "spi", "cost_variance", "schedule_variance", "eac", "progress", "resource_utilization", "overdue_activities", "manual"];
const FREQ = ["daily", "weekly", "monthly", "quarterly"];

const fields: FieldDef[] = [
  { key: "name", label: "KPI", required: true },
  { key: "category", label: "Category", type: "select", options: CATEGORIES, default: "schedule" },
  { key: "formula", label: "Formula", type: "select", options: FORMULAS, default: "manual" },
  { key: "unit", label: "Unit" },
  { key: "target_value", label: "Target", type: "number" },
  { key: "threshold_amber", label: "Amber", type: "number" },
  { key: "threshold_red", label: "Red", type: "number" },
  { key: "current_value", label: "Current", type: "number" },
  { key: "frequency", label: "Frequency", type: "select", options: FREQ, default: "monthly", hideInTable: true },
  { key: "owner_name", label: "Owner", hideInTable: true },
  { key: "data_source", label: "Data source", hideInTable: true },
];

type Row = Record<string, unknown>;

function rag(r: Row) {
  const v = Number(r.current_value ?? NaN);
  if (Number.isNaN(v)) return "unknown";
  const red = r.threshold_red === null || r.threshold_red === undefined ? null : Number(r.threshold_red);
  const amber = r.threshold_amber === null || r.threshold_amber === undefined ? null : Number(r.threshold_amber);
  const target = r.target_value === null || r.target_value === undefined ? null : Number(r.target_value);
  if (red === null || amber === null || target === null) return "unknown";
  const higherIsBetter = target >= amber;
  if (higherIsBetter) return v >= amber ? "green" : v >= red ? "amber" : "red";
  return v <= amber ? "green" : v <= red ? "amber" : "red";
}

function KpisPage() {
  const qc = useQueryClient();
  const [projectId, setProjectId] = useState<string | undefined>();
  const listFn = useServerFn(listChildren);
  const recalcFn = useServerFn(recalcKpis);
  const seedFn = useServerFn(seedStandardKpis);

  const key = ["children", "project_kpis", projectId];
  const { data: rows = [] } = useQuery({
    queryKey: key,
    queryFn: () => listFn({ data: { table: "project_kpis", projectId: projectId! } }) as Promise<Row[]>,
    enabled: !!projectId,
  });

  const recalc = useMutation({
    mutationFn: () => recalcFn({ data: { projectId: projectId! } }),
    onSuccess: (r) => { toast.success(`${r.updated} KPIs recalculated`); qc.invalidateQueries({ queryKey: key }); },
    onError: (e) => toast.error((e as Error).message),
  });
  const seed = useMutation({
    mutationFn: () => seedFn({ data: { projectId: projectId! } }),
    onSuccess: (r) => { toast.success(`${r.inserted} standard KPIs added`); qc.invalidateQueries({ queryKey: key }); },
    onError: (e) => toast.error((e as Error).message),
  });

  const counts = rows.reduce<Record<string, number>>((a, r) => { const k = rag(r); a[k] = (a[k] ?? 0) + 1; return a; }, {});

  return (
    <div className="space-y-4">
      <ProjectPicker projectId={projectId} onChange={setProjectId} title="KPIs & Performance — configurable scorecards" icon={<Gauge className="h-5 w-5" />} />

      {projectId && (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <Stat label="KPIs tracked" value={rows.length} />
            <Stat label="On target" value={counts.green ?? 0} />
            <Stat label="Warning" value={counts.amber ?? 0} />
            <Stat label="Off target" value={counts.red ?? 0} danger={(counts.red ?? 0) > 0} />
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {rows.map((r) => {
              const state = rag(r);
              const hist = Array.isArray(r.history) ? (r.history as Array<{ value: number }>) : [];
              const max = Math.max(1, ...hist.map((h) => Math.abs(Number(h.value))));
              return (
                <Card key={String(r.id)}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium">{String(r.name)}</p>
                        <p className="text-xs uppercase text-muted-foreground">{String(r.category)}</p>
                      </div>
                      <Badge variant={state === "green" ? "secondary" : state === "red" ? "destructive" : "outline"}>{state}</Badge>
                    </div>
                    <p className="mt-2 font-display text-2xl font-bold">
                      {r.current_value === null || r.current_value === undefined ? "—" : Number(r.current_value).toLocaleString()}
                      <span className="ml-1 text-xs font-normal text-muted-foreground">{String(r.unit ?? "")}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">Target {String(r.target_value ?? "—")}</p>
                    {hist.length > 1 && (
                      <div className="mt-3 flex h-8 items-end gap-0.5">
                        {hist.slice(-20).map((h, i) => (
                          <div key={i} className="flex-1 rounded-t bg-primary/60" style={{ height: `${Math.max(2, (Math.abs(Number(h.value)) / max) * 32)}px` }} />
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <CrudPanel
            table="project_kpis"
            projectId={projectId}
            title="KPI definitions"
            fields={fields}
            emptyText="No KPIs defined."
            extraActions={
              <>
                <Button variant="outline" size="sm" onClick={() => seed.mutate()} disabled={seed.isPending}>
                  {seed.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Sparkles className="mr-1.5 h-4 w-4" />} Standard set
                </Button>
                <Button variant="outline" size="sm" onClick={() => recalc.mutate()} disabled={recalc.isPending}>
                  {recalc.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-1.5 h-4 w-4" />} Recalculate
                </Button>
              </>
            }
          />
        </>
      )}
      {!projectId && <p className="text-sm text-muted-foreground">Pick a project to manage KPIs.</p>}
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

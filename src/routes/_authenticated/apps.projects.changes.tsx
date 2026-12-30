import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listChildren } from "@/lib/projects.functions";
import { advanceChangeOrder } from "@/lib/projects-enterprise.functions";
import { ProjectPicker } from "@/components/projects/ProjectPicker";
import { CrudPanel, type FieldDef } from "@/components/projects/CrudPanel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GitCompare, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/apps/projects/changes")({
  component: ChangesPage,
});

const STAGES = ["draft", "open", "in_review", "approved", "rejected", "closed"] as const;
type Stage = (typeof STAGES)[number];
const STAGE_LABEL: Record<Stage, string> = {
  draft: "Draft", open: "Submitted", in_review: "Technical / cost review", approved: "Approved", rejected: "Rejected", closed: "Implemented & closed",
};
const TYPES = ["client_change", "design_change", "site_condition", "variation", "contractor_proposal", "regulatory", "value_engineering", "emergency"];

const fields: FieldDef[] = [
  { key: "title", label: "Change", required: true },
  { key: "reason", label: "Type / reason", type: "select", options: TYPES, default: "variation" },
  { key: "cost_delta", label: "Cost impact", type: "number", default: 0 },
  { key: "schedule_delta_days", label: "Time impact (d)", type: "number", default: 0 },
  { key: "currency", label: "Currency", default: "USD" },
  { key: "status", label: "Status", type: "select", options: [...STAGES], default: "draft" },
  { key: "description", label: "Description & justification", type: "textarea", hideInTable: true },
];

type Row = Record<string, unknown>;

function ChangesPage() {
  const qc = useQueryClient();
  const [projectId, setProjectId] = useState<string | undefined>();
  const listFn = useServerFn(listChildren);
  const advanceFn = useServerFn(advanceChangeOrder);

  const key = ["children", "change_orders", projectId];
  const { data: rows = [] } = useQuery({
    queryKey: key,
    queryFn: () => listFn({ data: { table: "change_orders", projectId: projectId! } }) as Promise<Row[]>,
    enabled: !!projectId,
  });

  const advance = useMutation({
    mutationFn: (v: { id: string; status: Stage }) => advanceFn({ data: { projectId: projectId!, id: v.id, status: v.status } }),
    onSuccess: (_r, v) => {
      toast.success(v.status === "approved" ? "Approved — budget and schedule updated" : `Moved to ${STAGE_LABEL[v.status]}`);
      qc.invalidateQueries({ queryKey: key });
      qc.invalidateQueries({ queryKey: ["projects-dashboard"] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const pending = rows.filter((r) => ["draft", "open", "in_review"].includes(String(r.status)));
  const approved = rows.filter((r) => r.status === "approved" || r.status === "closed");
  const approvedCost = approved.reduce((s, r) => s + Number(r.cost_delta ?? 0), 0);
  const approvedDays = approved.reduce((s, r) => s + Number(r.schedule_delta_days ?? 0), 0);

  const next = (s: string): Stage | null => {
    const i = STAGES.indexOf(s as Stage);
    if (s === "approved") return "closed";
    if (s === "rejected" || s === "closed") return null;
    return STAGES[i + 1] ?? null;
  };

  return (
    <div className="space-y-4">
      <ProjectPicker projectId={projectId} onChange={setProjectId} title="Change Control — variations, change orders & impact" icon={<GitCompare className="h-5 w-5" />} />

      {projectId && (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <Stat label="Changes" value={String(rows.length)} />
            <Stat label="Pending" value={String(pending.length)} />
            <Stat label="Approved cost impact" value={Math.round(approvedCost).toLocaleString()} danger={approvedCost > 0} />
            <Stat label="Approved time impact" value={`${approvedDays} d`} danger={approvedDays > 0} />
          </div>

          <Card>
            <CardHeader><CardTitle className="text-base">Change workflow</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {rows.length === 0 && <p className="text-sm text-muted-foreground">No change requests raised.</p>}
              {rows.map((r) => {
                const status = String(r.status);
                const nx = next(status);
                return (
                  <div key={String(r.id)} className="rounded-lg border border-border bg-background/60 p-3">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-medium">{String(r.title)}</span>
                      <Badge variant={status === "approved" ? "secondary" : status === "rejected" ? "destructive" : "outline"}>{STAGE_LABEL[status as Stage] ?? status}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {Number(r.cost_delta ?? 0).toLocaleString()} {String(r.currency ?? "USD")} · {Number(r.schedule_delta_days ?? 0)}d
                      </span>
                      <div className="ml-auto flex gap-1">
                        {nx && (
                          <Button size="sm" variant="outline" disabled={advance.isPending} onClick={() => advance.mutate({ id: String(r.id), status: nx })}>
                            {STAGE_LABEL[nx]} <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                          </Button>
                        )}
                        {status !== "rejected" && status !== "closed" && (
                          <Button size="sm" variant="ghost" disabled={advance.isPending} onClick={() => advance.mutate({ id: String(r.id), status: "rejected" })}>Reject</Button>
                        )}
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {STAGES.filter((s) => s !== "rejected").map((s) => (
                        <span key={s} className={`rounded px-2 py-0.5 text-[11px] ${s === status ? "bg-primary/20 text-foreground" : "bg-muted text-muted-foreground"}`}>{STAGE_LABEL[s]}</span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <CrudPanel table="change_orders" projectId={projectId} title="Change register" fields={fields} emptyText="No change orders." />
        </>
      )}
      {!projectId && <p className="text-sm text-muted-foreground">Pick a project to manage change control.</p>}
    </div>
  );
}

function Stat({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className={`mt-1 font-display text-2xl font-bold ${danger ? "text-destructive" : ""}`}>{value}</p>
      </CardContent>
    </Card>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { getProjectHealth, snapshotProjectHealth, listHealthSnapshots } from "@/lib/projects-enterprise.functions";
import { ProjectPicker } from "@/components/projects/ProjectPicker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Activity, Loader2, Camera } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/apps/projects/health")({
  component: HealthPage,
});

const LABELS: Record<string, string> = {
  schedule: "Schedule", cost: "Cost", scope: "Scope", quality: "Quality", hse: "HSE",
  risk: "Risk", procurement: "Procurement", contract: "Contract", resources: "Resources",
  design: "Design", cashflow: "Cash flow",
};

function ragClass(rag: string) {
  return rag === "green" ? "bg-emerald-500" : rag === "amber" ? "bg-amber-500" : "bg-rose-500";
}

function HealthPage() {
  const qc = useQueryClient();
  const [projectId, setProjectId] = useState<string | undefined>();
  const [commentary, setCommentary] = useState("");
  const [actions, setActions] = useState("");

  const healthFn = useServerFn(getProjectHealth);
  const snapFn = useServerFn(snapshotProjectHealth);
  const histFn = useServerFn(listHealthSnapshots);

  const { data: health, isLoading } = useQuery({
    queryKey: ["health", projectId],
    queryFn: () => healthFn({ data: { projectId: projectId! } }),
    enabled: !!projectId,
  });
  const { data: history = [] } = useQuery({
    queryKey: ["health-history", projectId],
    queryFn: () => histFn({ data: { projectId: projectId! } }),
    enabled: !!projectId,
  });

  const snapshot = useMutation({
    mutationFn: () => snapFn({ data: { projectId: projectId!, commentary: commentary || undefined, correctiveActions: actions || undefined } }),
    onSuccess: () => {
      toast.success("Health snapshot stored");
      setCommentary("");
      setActions("");
      qc.invalidateQueries({ queryKey: ["health-history", projectId] });
      qc.invalidateQueries({ queryKey: ["projects-dashboard"] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <div className="space-y-4">
      <ProjectPicker projectId={projectId} onChange={setProjectId} title="Project Health — automated RAG scoring engine" icon={<Activity className="h-5 w-5" />} />

      {projectId && isLoading && <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>}

      {projectId && health && (
        <>
          <Card>
            <CardHeader><CardTitle className="text-base">Overall health</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-3">
                <span className={`h-12 w-12 rounded-full ${ragClass(health.rag)}`} />
                <div>
                  <p className="font-display text-3xl font-bold">{health.overall}</p>
                  <p className="text-xs uppercase text-muted-foreground">{health.rag} · composite score</p>
                </div>
              </div>
              <div className="grid flex-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {health.dimensions.map((d) => (
                  <div key={d.dimension} className="rounded-lg border border-border bg-background/60 p-3">
                    <div className="flex items-center justify-between text-sm">
                      <span>{LABELS[d.dimension] ?? d.dimension}</span>
                      <Badge variant={d.rag === "green" ? "secondary" : d.rag === "amber" ? "outline" : "destructive"}>{Math.round(d.score)}</Badge>
                    </div>
                    <div className="mt-2 h-1.5 rounded bg-muted">
                      <div className={`h-1.5 rounded ${ragClass(d.rag)}`} style={{ width: `${Math.min(100, d.score)}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{d.detail}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Manager commentary & recovery actions</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div><Label className="text-xs">Commentary</Label><Textarea rows={2} value={commentary} onChange={(e) => setCommentary(e.target.value)} placeholder="Explain the current rating…" /></div>
              <div><Label className="text-xs">Corrective / recovery actions</Label><Textarea rows={2} value={actions} onChange={(e) => setActions(e.target.value)} placeholder="Actions agreed to recover…" /></div>
              <Button onClick={() => snapshot.mutate()} disabled={snapshot.isPending}>
                {snapshot.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Camera className="mr-2 h-4 w-4" />} Store snapshot & update project
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Health trend & history</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {history.length === 0 && <p className="text-sm text-muted-foreground">No snapshots stored yet.</p>}
              {history.length > 0 && (
                <div className="flex items-end gap-1">
                  {[...history].reverse().map((h) => (
                    <div key={h.id} className="flex-1" title={`${Math.round(Number(h.overall_score))} · ${new Date(h.captured_at).toLocaleDateString()}`}>
                      <div className={`${ragClass(String(h.overall_rag))} rounded-t`} style={{ height: `${Math.max(4, Number(h.overall_score))}px` }} />
                    </div>
                  ))}
                </div>
              )}
              {history.slice(0, 8).map((h) => (
                <div key={h.id} className="rounded-lg border border-border bg-background/60 px-3 py-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${ragClass(String(h.overall_rag))}`} /> {new Date(h.captured_at).toLocaleString()}</span>
                    <Badge variant="outline">{Math.round(Number(h.overall_score))}</Badge>
                  </div>
                  {h.commentary && <p className="mt-1 text-xs text-muted-foreground">{h.commentary}</p>}
                  {h.corrective_actions && <p className="mt-1 text-xs text-primary">Action: {h.corrective_actions}</p>}
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
      {!projectId && <p className="text-sm text-muted-foreground">Pick a project to score its health.</p>}
    </div>
  );
}

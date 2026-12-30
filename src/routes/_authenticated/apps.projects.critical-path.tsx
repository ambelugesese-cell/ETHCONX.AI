import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { listProjects, getGanttData, recalcCpm } from "@/lib/projects.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, RefreshCw, ShieldAlert, AlertTriangle, ExternalLink } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/apps/projects/critical-path")({
  component: CriticalPathPage,
});

function CriticalPathPage() {
  const listFn = useServerFn(listProjects);
  const ganttFn = useServerFn(getGanttData);
  const recalcFn = useServerFn(recalcCpm);
  const qc = useQueryClient();
  const [projectId, setProjectId] = useState<string | undefined>();

  const { data: projects = [] } = useQuery({
    queryKey: ["projects-all"],
    queryFn: () => listFn({ data: {} }),
  });
  const { data: gantt } = useQuery({
    queryKey: ["gantt", projectId],
    queryFn: () => ganttFn({ data: { projectId: projectId! } }),
    enabled: !!projectId,
  });

  const recalc = useMutation({
    mutationFn: () => recalcFn({ data: { projectId: projectId! } }),
    onSuccess: (r) => {
      toast.success(`Critical path recalculated — ${r.critical_count} critical tasks`);
      qc.invalidateQueries({ queryKey: ["gantt", projectId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const { critical, nearCritical, delayed, avgFloat } = useMemo(() => {
    const tasks = gantt?.tasks ?? [];
    const crit = tasks.filter((t) => t.is_critical);
    const near = tasks.filter((t) => !t.is_critical && Number(t.float_days ?? 0) <= 3);
    const del = tasks.filter((t) => t.end_date && t.percent_complete != null && Number(t.percent_complete) < 100 && new Date(t.end_date) < new Date());
    const floats = tasks.map((t) => Number(t.float_days ?? 0));
    const avg = floats.length ? Math.round((floats.reduce((a, b) => a + b, 0) / floats.length) * 10) / 10 : 0;
    return { critical: crit, nearCritical: near, delayed: del, avgFloat: avg };
  }, [gantt]);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><ShieldAlert className="h-5 w-5" /> Critical Path Analysis</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <div className="min-w-64">
            <Select value={projectId} onValueChange={setProjectId}>
              <SelectTrigger><SelectValue placeholder="Select a project…" /></SelectTrigger>
              <SelectContent>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.name} · {p.country}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button size="sm" variant="outline" disabled={!projectId || recalc.isPending} onClick={() => recalc.mutate()}>
            {recalc.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
            Recalculate
          </Button>
          {projectId && (
            <Link to="/apps/projects/$projectId" params={{ projectId }} className="ml-auto text-sm text-primary hover:underline inline-flex items-center gap-1">
              Open project <ExternalLink className="h-3 w-3" />
            </Link>
          )}
        </CardContent>
      </Card>

      {projectId && gantt && (
        <>
          <div className="grid gap-3 md:grid-cols-4">
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Critical tasks</p><p className="mt-1 font-display text-2xl font-bold text-destructive">{critical.length}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Near-critical (≤3d float)</p><p className="mt-1 font-display text-2xl font-bold">{nearCritical.length}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Delayed tasks</p><p className="mt-1 font-display text-2xl font-bold">{delayed.length}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Avg float (days)</p><p className="mt-1 font-display text-2xl font-bold">{avgFloat}</p></CardContent></Card>
          </div>

          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-destructive" /> Critical path tasks</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow>
                  <TableHead>WBS</TableHead><TableHead>Task</TableHead><TableHead>ES</TableHead>
                  <TableHead>EF</TableHead><TableHead>Float</TableHead><TableHead>% Complete</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {critical.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="text-xs text-muted-foreground">{t.wbs ?? "—"}</TableCell>
                      <TableCell>{t.name}</TableCell>
                      <TableCell>{t.early_start ?? t.start_date ?? "—"}</TableCell>
                      <TableCell>{t.early_finish ?? t.end_date ?? "—"}</TableCell>
                      <TableCell><Badge variant="destructive">{Number(t.float_days ?? 0)}d</Badge></TableCell>
                      <TableCell>{Number(t.percent_complete ?? 0)}%</TableCell>
                    </TableRow>
                  ))}
                  {critical.length === 0 && (
                    <TableRow><TableCell colSpan={6} className="text-center text-sm text-muted-foreground">No critical tasks. Run recalculation.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {nearCritical.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Near-critical watchlist</CardTitle></CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {nearCritical.slice(0, 30).map((t) => (
                  <Badge key={t.id} variant="outline">{t.name} · {Number(t.float_days ?? 0)}d float</Badge>
                ))}
              </CardContent>
            </Card>
          )}
        </>
      )}
      {!projectId && <p className="text-sm text-muted-foreground">Pick a project to analyze its critical path.</p>}
    </div>
  );
}

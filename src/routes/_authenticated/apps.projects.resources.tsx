import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listProjects, getResourceUtilization, getWorkforceForecast } from "@/lib/projects.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Users2, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/_authenticated/apps/projects/resources")({
  component: ResourcesPage,
});

function ResourcesPage() {
  const listFn = useServerFn(listProjects);
  const utilFn = useServerFn(getResourceUtilization);
  const foreFn = useServerFn(getWorkforceForecast);
  const [projectId, setProjectId] = useState<string | undefined>();

  const { data: projects = [] } = useQuery({ queryKey: ["projects-all"], queryFn: () => listFn({ data: {} }) });
  const { data: util = [] } = useQuery({
    queryKey: ["res-util", projectId],
    queryFn: () => utilFn({ data: { projectId: projectId! } }),
    enabled: !!projectId,
  });
  const { data: forecast = [] } = useQuery({
    queryKey: ["res-forecast", projectId],
    queryFn: () => foreFn({ data: { projectId: projectId! } }),
    enabled: !!projectId,
  });

  const maxTotal = forecast.reduce((m, f) => Math.max(m, f.total), 0);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Users2 className="h-5 w-5" /> Resource Planning — Labor · Equipment · Subs</CardTitle></CardHeader>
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
          {projectId && (
            <Link to="/apps/projects/$projectId" params={{ projectId }} className="ml-auto text-sm text-primary hover:underline inline-flex items-center gap-1">
              Open project <ExternalLink className="h-3 w-3" />
            </Link>
          )}
        </CardContent>
      </Card>

      {projectId && (
        <>
          <Card>
            <CardHeader><CardTitle className="text-base">Utilization & overallocation</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Resource</TableHead><TableHead>Type</TableHead>
                  <TableHead>Capacity (h)</TableHead><TableHead>Assigned (h)</TableHead>
                  <TableHead>Utilization</TableHead><TableHead>Status</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {util.map((r) => (
                    <TableRow key={r.resource_id}>
                      <TableCell>{r.resource_name}</TableCell>
                      <TableCell><Badge variant="outline">{r.resource_type}</Badge></TableCell>
                      <TableCell>{Math.round(Number(r.capacity_hours))}</TableCell>
                      <TableCell>{Math.round(Number(r.assigned_hours))}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-24 rounded bg-muted">
                            <div className={`h-2 rounded ${r.overallocated ? "bg-destructive" : "bg-primary"}`} style={{ width: `${Math.min(100, Number(r.utilization_pct))}%` }} />
                          </div>
                          <span className="tabular-nums text-xs">{Number(r.utilization_pct)}%</span>
                        </div>
                      </TableCell>
                      <TableCell>{r.overallocated ? <Badge variant="destructive">Overallocated</Badge> : <Badge variant="secondary">OK</Badge>}</TableCell>
                    </TableRow>
                  ))}
                  {util.length === 0 && <TableRow><TableCell colSpan={6} className="text-center text-sm text-muted-foreground">No resources assigned yet.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Workforce forecast (monthly hours)</CardTitle></CardHeader>
            <CardContent>
              {forecast.length === 0 ? (
                <p className="text-sm text-muted-foreground">No assignments to forecast.</p>
              ) : (
                <div className="space-y-1">
                  {forecast.map((f) => (
                    <div key={f.month} className="grid grid-cols-[80px_1fr_80px] items-center gap-3 text-xs">
                      <div className="text-muted-foreground">{f.month}</div>
                      <div className="relative h-4 rounded bg-muted/40">
                        <div className="absolute inset-y-0 rounded bg-primary/70" style={{ width: `${maxTotal ? (f.total / maxTotal) * 100 : 0}%` }} />
                      </div>
                      <div className="text-right tabular-nums">{Math.round(f.total)}h</div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
      {!projectId && <p className="text-sm text-muted-foreground">Pick a project to view resources.</p>}
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { listProjects, getProject, getProjectEvm, listChildren } from "@/lib/projects.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DollarSign, ExternalLink, TrendingUp, TrendingDown } from "lucide-react";

export const Route = createFileRoute("/_authenticated/apps/projects/cost-control")({
  component: CostControlPage,
});

type CostItem = {
  id: string; category: string; description: string | null;
  budget: number; committed: number; actual: number; forecast: number; currency: string;
};

function CostControlPage() {
  const listFn = useServerFn(listProjects);
  const projFn = useServerFn(getProject);
  const evmFn = useServerFn(getProjectEvm);
  const childFn = useServerFn(listChildren);
  const [projectId, setProjectId] = useState<string | undefined>();

  const { data: projects = [] } = useQuery({ queryKey: ["projects-all"], queryFn: () => listFn({ data: {} }) });
  const { data: project } = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => projFn({ data: { id: projectId! } }),
    enabled: !!projectId,
  });
  const { data: evm } = useQuery({
    queryKey: ["project-evm", projectId],
    queryFn: () => evmFn({ data: { projectId: projectId! } }),
    enabled: !!projectId,
  });
  const { data: items = [] } = useQuery({
    queryKey: ["cost-items", projectId],
    queryFn: () => childFn({ data: { table: "cost_items", projectId: projectId! } }) as Promise<CostItem[]>,
    enabled: !!projectId,
  });

  const totals = useMemo(() => {
    const t = items.reduce((a, i) => {
      a.budget += Number(i.budget ?? 0); a.committed += Number(i.committed ?? 0);
      a.actual += Number(i.actual ?? 0); a.forecast += Number(i.forecast ?? 0);
      return a;
    }, { budget: 0, committed: 0, actual: 0, forecast: 0 });
    const variance = t.budget - t.forecast;
    return { ...t, variance };
  }, [items]);

  const ccy = project?.currency ?? "USD";
  const fmt = (n: number) => `${Math.round(n).toLocaleString()} ${ccy}`;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><DollarSign className="h-5 w-5" /> Cost Control — Budgets · Commitments · Forecast</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <div className="min-w-64">
            <Select value={projectId} onValueChange={setProjectId}>
              <SelectTrigger><SelectValue placeholder="Select a project…" /></SelectTrigger>
              <SelectContent>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.name} · {p.currency}</SelectItem>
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
          <div className="grid gap-3 md:grid-cols-4">
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Budget (BAC)</p><p className="mt-1 font-display text-xl font-bold">{fmt(totals.budget)}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Committed</p><p className="mt-1 font-display text-xl font-bold">{fmt(totals.committed)}</p></CardContent></Card>
            <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Actual (AC)</p><p className="mt-1 font-display text-xl font-bold">{fmt(totals.actual)}</p></CardContent></Card>
            <Card><CardContent className="p-4">
              <p className="text-xs text-muted-foreground">Forecast (EAC) vs Budget</p>
              <p className={`mt-1 font-display text-xl font-bold ${totals.variance < 0 ? "text-destructive" : "text-emerald-500"}`}>
                {totals.variance < 0 ? <TrendingDown className="mr-1 inline h-5 w-5" /> : <TrendingUp className="mr-1 inline h-5 w-5" />}
                {fmt(Math.abs(totals.variance))}
              </p>
            </CardContent></Card>
          </div>

          {evm && (
            <div className="grid gap-3 md:grid-cols-4">
              <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">CPI</p><p className={`mt-1 font-display text-2xl font-bold ${evm.cpi < 1 ? "text-destructive" : "text-emerald-500"}`}>{Number(evm.cpi).toFixed(2)}</p></CardContent></Card>
              <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">SPI</p><p className={`mt-1 font-display text-2xl font-bold ${evm.spi < 1 ? "text-destructive" : "text-emerald-500"}`}>{Number(evm.spi).toFixed(2)}</p></CardContent></Card>
              <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Earned Value</p><p className="mt-1 font-display text-lg font-bold">{fmt(Number(evm.ev))}</p></CardContent></Card>
              <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Estimate to Complete</p><p className="mt-1 font-display text-lg font-bold">{fmt(Number(evm.etc))}</p></CardContent></Card>
            </div>
          )}

          {project?.contingency != null && (
            <Card>
              <CardHeader><CardTitle className="text-base">Contingency</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm">Allocated: <span className="font-semibold">{fmt(Number(project.contingency))}</span>. Change-orders drawn from contingency reduce headroom — refer to change orders module.</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle className="text-base">Cost items</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Category</TableHead><TableHead>Description</TableHead>
                  <TableHead className="text-right">Budget</TableHead><TableHead className="text-right">Committed</TableHead>
                  <TableHead className="text-right">Actual</TableHead><TableHead className="text-right">Forecast</TableHead>
                  <TableHead className="text-right">Variance</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {items.map((i) => {
                    const v = Number(i.budget) - Number(i.forecast);
                    return (
                      <TableRow key={i.id}>
                        <TableCell><Badge variant="outline">{i.category}</Badge></TableCell>
                        <TableCell className="text-xs">{i.description ?? "—"}</TableCell>
                        <TableCell className="text-right tabular-nums">{Math.round(Number(i.budget)).toLocaleString()}</TableCell>
                        <TableCell className="text-right tabular-nums">{Math.round(Number(i.committed)).toLocaleString()}</TableCell>
                        <TableCell className="text-right tabular-nums">{Math.round(Number(i.actual)).toLocaleString()}</TableCell>
                        <TableCell className="text-right tabular-nums">{Math.round(Number(i.forecast)).toLocaleString()}</TableCell>
                        <TableCell className={`text-right tabular-nums ${v < 0 ? "text-destructive" : ""}`}>{Math.round(v).toLocaleString()}</TableCell>
                      </TableRow>
                    );
                  })}
                  {items.length === 0 && <TableRow><TableCell colSpan={7} className="text-center text-sm text-muted-foreground">No cost items yet.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
      {!projectId && <p className="text-sm text-muted-foreground">Pick a project to open its cost baseline.</p>}
    </div>
  );
}

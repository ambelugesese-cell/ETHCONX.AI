import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listBaselines, createBaseline, approveBaseline, deleteBaseline, compareBaseline } from "@/lib/projects-enterprise.functions";
import { ProjectPicker } from "@/components/projects/ProjectPicker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Lock, Plus, Trash2, GitCompare, Layers, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/apps/projects/baselines")({
  component: BaselinesPage,
});

const TYPES = ["schedule", "cost", "scope", "resource", "performance"] as const;

function BaselinesPage() {
  const qc = useQueryClient();
  const [projectId, setProjectId] = useState<string | undefined>();
  const listFn = useServerFn(listBaselines);
  const createFn = useServerFn(createBaseline);
  const approveFn = useServerFn(approveBaseline);
  const delFn = useServerFn(deleteBaseline);
  const cmpFn = useServerFn(compareBaseline);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<{ name: string; baselineType: (typeof TYPES)[number]; description: string; effectiveDate: string }>({
    name: "",
    baselineType: "schedule",
    description: "",
    effectiveDate: "",
  });
  const [compareId, setCompareId] = useState<string | null>(null);

  const key = ["baselines", projectId];
  const { data: rows = [] } = useQuery({ queryKey: key, queryFn: () => listFn({ data: { projectId: projectId! } }), enabled: !!projectId });

  const create = useMutation({
    mutationFn: () => createFn({ data: { projectId: projectId!, ...form, effectiveDate: form.effectiveDate || undefined, description: form.description || undefined } }),
    onSuccess: () => { toast.success("Baseline captured"); setOpen(false); qc.invalidateQueries({ queryKey: key }); },
    onError: (e) => toast.error((e as Error).message),
  });
  const approve = useMutation({
    mutationFn: (id: string) => approveFn({ data: { projectId: projectId!, id } }),
    onSuccess: () => { toast.success("Baseline approved and locked"); qc.invalidateQueries({ queryKey: key }); },
    onError: (e) => toast.error((e as Error).message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => delFn({ data: { id } }),
    onSuccess: () => { toast.success("Deleted"); qc.invalidateQueries({ queryKey: key }); },
    onError: (e) => toast.error((e as Error).message),
  });

  const { data: comparison, isFetching: comparing } = useQuery({
    queryKey: ["baseline-compare", compareId],
    queryFn: () => cmpFn({ data: { projectId: projectId!, id: compareId! } }),
    enabled: !!compareId && !!projectId,
  });

  return (
    <div className="space-y-4">
      <ProjectPicker projectId={projectId} onChange={setProjectId} title="Baselines — controlled schedule, cost & scope snapshots" icon={<Layers className="h-5 w-5" />} />

      {projectId && (
        <>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Baseline register</CardTitle>
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild><Button size="sm"><Plus className="mr-1.5 h-4 w-4" /> Capture baseline</Button></DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Capture new baseline</DialogTitle></DialogHeader>
                  <div className="space-y-3">
                    <div><Label className="text-xs">Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Rev 2 — post variation" /></div>
                    <div>
                      <Label className="text-xs">Type</Label>
                      <Select value={form.baselineType} onValueChange={(v) => setForm({ ...form, baselineType: v as (typeof TYPES)[number] })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div><Label className="text-xs">Effective date</Label><Input type="date" value={form.effectiveDate} onChange={(e) => setForm({ ...form, effectiveDate: e.target.value })} /></div>
                    <div><Label className="text-xs">Description</Label><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                  </div>
                  <DialogFooter>
                    <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button disabled={!form.name || create.isPending} onClick={() => create.mutate()}>
                      {create.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Capture
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader><TableRow>
                  <TableHead>Name</TableHead><TableHead>Type</TableHead><TableHead>Ver</TableHead>
                  <TableHead>Effective</TableHead><TableHead>Status</TableHead><TableHead>Scope</TableHead><TableHead className="text-right">Actions</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {rows.map((b) => {
                    const totals = (b.totals ?? {}) as { taskCount?: number; budget?: number };
                    return (
                      <TableRow key={b.id}>
                        <TableCell className="font-medium">{b.name}</TableCell>
                        <TableCell><Badge variant="outline">{b.baseline_type}</Badge></TableCell>
                        <TableCell>v{b.version}</TableCell>
                        <TableCell>{b.effective_date ?? "—"}</TableCell>
                        <TableCell>
                          {b.locked ? <Badge className="gap-1"><Lock className="h-3 w-3" /> Locked</Badge> : <Badge variant="secondary">{b.approval_status}</Badge>}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{totals.taskCount ?? 0} activities · {Math.round(Number(totals.budget ?? 0)).toLocaleString()}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="sm" onClick={() => setCompareId(b.id)}><GitCompare className="h-4 w-4" /></Button>
                            {!b.locked && <Button variant="ghost" size="sm" onClick={() => approve.mutate(b.id)}><CheckCircle2 className="h-4 w-4 text-emerald-500" /></Button>}
                            {!b.locked && <Button variant="ghost" size="sm" onClick={() => remove.mutate(b.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {rows.length === 0 && <TableRow><TableCell colSpan={7} className="text-center text-sm text-muted-foreground">No baselines captured yet.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {compareId && (
            <Card>
              <CardHeader><CardTitle className="text-base">Baseline vs current</CardTitle></CardHeader>
              <CardContent>
                {comparing && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
                {comparison && (
                  <div className="space-y-4">
                    <div className="grid gap-3 md:grid-cols-4">
                      <Metric label="Slipped activities" value={comparison.slippedTasks} danger={comparison.slippedTasks > 0} />
                      <Metric label="Budget variance" value={Math.round(comparison.cost.budgetVariance).toLocaleString()} danger={comparison.cost.budgetVariance > 0} />
                      <Metric label="Forecast variance" value={Math.round(comparison.cost.forecastVariance).toLocaleString()} danger={comparison.cost.forecastVariance > 0} />
                      <Metric label="Actual to date" value={Math.round(comparison.cost.currentActual).toLocaleString()} />
                    </div>
                    <Table>
                      <TableHeader><TableRow><TableHead>Activity</TableHead><TableHead>Baseline finish</TableHead><TableHead>Current finish</TableHead><TableHead>Variance</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {comparison.taskVariance.map((t) => (
                          <TableRow key={t.id}>
                            <TableCell>{t.name}</TableCell>
                            <TableCell>{t.baseline}</TableCell>
                            <TableCell>{t.current}</TableCell>
                            <TableCell><Badge variant={t.varianceDays > 0 ? "destructive" : "secondary"}>{t.varianceDays > 0 ? "+" : ""}{t.varianceDays}d</Badge></TableCell>
                          </TableRow>
                        ))}
                        {comparison.taskVariance.length === 0 && <TableRow><TableCell colSpan={4} className="text-center text-sm text-muted-foreground">No date variance against this baseline.</TableCell></TableRow>}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}
      {!projectId && <p className="text-sm text-muted-foreground">Pick a project to manage baselines.</p>}
    </div>
  );
}

function Metric({ label, value, danger }: { label: string; value: string | number; danger?: boolean }) {
  return (
    <div className="rounded-lg border border-border bg-background/60 p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={`mt-1 font-display text-xl font-bold ${danger ? "text-destructive" : ""}`}>{value}</p>
    </div>
  );
}

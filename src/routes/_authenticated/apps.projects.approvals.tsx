import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listApprovals, createApproval, decideApprovalStep, deleteApproval } from "@/lib/projects-enterprise.functions";
import { ProjectPicker } from "@/components/projects/ProjectPicker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, XCircle, Undo2, Plus, Trash2, ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/apps/projects/approvals")({
  component: ApprovalsPage,
});

const TYPES = ["project", "budget", "schedule_baseline", "cost_change", "change_request", "variation_order", "risk_response", "milestone", "report", "project_closure"];

function ApprovalsPage() {
  const qc = useQueryClient();
  const [projectId, setProjectId] = useState<string | undefined>();
  const listFn = useServerFn(listApprovals);
  const createFn = useServerFn(createApproval);
  const decideFn = useServerFn(decideApprovalStep);
  const delFn = useServerFn(deleteApproval);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", requestType: "change_request", description: "", valueAmount: "0", currency: "USD", mode: "sequential", dueDate: "", approvers: "Project Manager, Contracts Manager, Client Representative" });

  const key = ["approvals", projectId];
  const { data: rows = [] } = useQuery({ queryKey: key, queryFn: () => listFn({ data: { projectId: projectId! } }), enabled: !!projectId });

  const create = useMutation({
    mutationFn: () =>
      createFn({
        data: {
          projectId: projectId!,
          title: form.title,
          requestType: form.requestType,
          description: form.description || undefined,
          valueAmount: Number(form.valueAmount || 0),
          currency: form.currency,
          mode: form.mode as "sequential" | "parallel",
          dueDate: form.dueDate || undefined,
          approvers: form.approvers.split(",").map((a) => ({ name: a.trim() })).filter((a) => a.name),
        },
      }),
    onSuccess: () => { toast.success("Approval request raised"); setOpen(false); qc.invalidateQueries({ queryKey: key }); },
    onError: (e) => toast.error((e as Error).message),
  });

  const decide = useMutation({
    mutationFn: (v: { stepId: string; decision: "approved" | "rejected" | "returned"; comments?: string }) =>
      decideFn({ data: { projectId: projectId!, ...v } }),
    onSuccess: (r) => { toast.success(`Recorded — request is ${r.status}`); qc.invalidateQueries({ queryKey: key }); },
    onError: (e) => toast.error((e as Error).message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => delFn({ data: { id } }),
    onSuccess: () => { toast.success("Deleted"); qc.invalidateQueries({ queryKey: key }); },
    onError: (e) => toast.error((e as Error).message),
  });

  const t = new Date().toISOString().slice(0, 10);
  const pending = rows.filter((r) => ["open", "in_review", "draft"].includes(r.status));
  const overdue = pending.filter((r) => r.due_date && r.due_date < t);

  return (
    <div className="space-y-4">
      <ProjectPicker projectId={projectId} onChange={setProjectId} title="Approvals — governance & delegation of authority" icon={<ShieldCheck className="h-5 w-5" />} />

      {projectId && (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <Stat label="Requests" value={rows.length} />
            <Stat label="Pending" value={pending.length} />
            <Stat label="Overdue" value={overdue.length} danger={overdue.length > 0} />
            <Stat label="Approved" value={rows.filter((r) => r.status === "approved").length} />
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Approval requests</CardTitle>
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild><Button size="sm"><Plus className="mr-1.5 h-4 w-4" /> New request</Button></DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader><DialogTitle>Raise approval request</DialogTitle></DialogHeader>
                  <div className="space-y-3">
                    <div><Label className="text-xs">Title *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Type</Label>
                        <Select value={form.requestType} onValueChange={(v) => setForm({ ...form, requestType: v })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>{TYPES.map((t2) => <SelectItem key={t2} value={t2}>{t2.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs">Mode</Label>
                        <Select value={form.mode} onValueChange={(v) => setForm({ ...form, mode: v })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent><SelectItem value="sequential">Sequential</SelectItem><SelectItem value="parallel">Parallel</SelectItem></SelectContent>
                        </Select>
                      </div>
                      <div><Label className="text-xs">Value</Label><Input type="number" value={form.valueAmount} onChange={(e) => setForm({ ...form, valueAmount: e.target.value })} /></div>
                      <div><Label className="text-xs">Currency</Label><Input value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} /></div>
                      <div><Label className="text-xs">Due date</Label><Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></div>
                    </div>
                    <div><Label className="text-xs">Approvers (comma separated, in order)</Label><Input value={form.approvers} onChange={(e) => setForm({ ...form, approvers: e.target.value })} /></div>
                    <div><Label className="text-xs">Description</Label><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                  </div>
                  <DialogFooter>
                    <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button disabled={!form.title || create.isPending} onClick={() => create.mutate()}>
                      {create.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Submit
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent className="space-y-3">
              {rows.length === 0 && <p className="text-sm text-muted-foreground">No approval requests raised.</p>}
              {rows.map((r) => (
                <div key={r.id} className="rounded-lg border border-border bg-background/60 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{r.title}</span>
                    <Badge variant="outline">{r.request_type.replace(/_/g, " ")}</Badge>
                    <Badge variant={r.status === "approved" ? "secondary" : r.status === "rejected" ? "destructive" : "outline"}>{r.status}</Badge>
                    <span className="text-xs text-muted-foreground">{Number(r.value_amount).toLocaleString()} {r.currency} · due {r.due_date ?? "—"}</span>
                    <Button variant="ghost" size="icon" className="ml-auto" onClick={() => remove.mutate(r.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                  {r.description && <p className="mt-1 text-xs text-muted-foreground">{r.description}</p>}
                  <div className="mt-2 space-y-1">
                    {r.steps.map((s) => {
                      const blocked = r.mode === "sequential" && s.stage > r.current_stage && s.decision === "pending";
                      return (
                        <div key={s.id} className="flex flex-wrap items-center gap-2 rounded border border-border/60 px-2 py-1.5 text-xs">
                          <Badge variant="outline">Stage {s.stage}</Badge>
                          <span>{s.approver_name}</span>
                          <Badge variant={s.decision === "approved" ? "secondary" : s.decision === "rejected" ? "destructive" : "outline"}>{s.decision}</Badge>
                          {s.comments && <span className="text-muted-foreground">“{s.comments}”</span>}
                          {s.decision === "pending" && (
                            <div className="ml-auto flex gap-1">
                              <Button size="sm" variant="ghost" disabled={blocked || decide.isPending} onClick={() => decide.mutate({ stepId: s.id, decision: "approved" })}><CheckCircle2 className="h-4 w-4 text-emerald-500" /></Button>
                              <Button size="sm" variant="ghost" disabled={blocked || decide.isPending} onClick={() => decide.mutate({ stepId: s.id, decision: "returned", comments: "Returned for revision" })}><Undo2 className="h-4 w-4 text-amber-500" /></Button>
                              <Button size="sm" variant="ghost" disabled={blocked || decide.isPending} onClick={() => decide.mutate({ stepId: s.id, decision: "rejected" })}><XCircle className="h-4 w-4 text-destructive" /></Button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
      {!projectId && <p className="text-sm text-muted-foreground">Pick a project to manage approvals.</p>}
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

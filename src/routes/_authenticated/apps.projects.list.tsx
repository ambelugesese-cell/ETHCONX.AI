import { createFileRoute, Link } from "@tanstack/react-router";
import type { ProjectInput } from "@/lib/projects.functions";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listProjects, upsertProject, deleteProject, listPortfolios, listPrograms } from "@/lib/projects.functions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Loader2, Briefcase } from "lucide-react";
import { toast } from "sonner";

const DELIVERY = ["design_bid_build","design_build","epc","ppp","ipd","construction_management","other"] as const;
const STATUS = ["planning","active","on_hold","completed","cancelled"] as const;
const HEALTH = ["green","amber","red","unknown"] as const;

export const Route = createFileRoute("/_authenticated/apps/projects/list")({
  component: ListPage,
});

function ListPage() {
  const listFn = useServerFn(listProjects);
  const upsertFn = useServerFn(upsertProject);
  const delFn = useServerFn(deleteProject);
  const portFn = useServerFn(listPortfolios);
  const progFn = useServerFn(listPrograms);
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<{ country?: string; status?: string }>({});

  const { data, isLoading } = useQuery({
    queryKey: ["projects", filter],
    queryFn: () => listFn({ data: filter }),
  });
  const { data: portfolios } = useQuery({ queryKey: ["portfolios"], queryFn: () => portFn() });
  const { data: programs } = useQuery({ queryKey: ["programs"], queryFn: () => progFn() });

  const create = useMutation({
    mutationFn: (v: ProjectInput) => upsertFn({ data: v }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["projects"] }); qc.invalidateQueries({ queryKey: ["projects-dashboard"] }); setOpen(false); toast.success("Project saved"); },
    onError: (e) => toast.error((e as Error).message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => delFn({ data: { id } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["projects"] }); toast.success("Project deleted"); },
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold">Projects</h2>
          <p className="text-sm text-muted-foreground">Multi-country, multi-currency portfolio of active projects.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Input placeholder="Filter country…" className="h-9 w-40" value={filter.country ?? ""} onChange={(e) => setFilter({ ...filter, country: e.target.value || undefined })} />
          <Select value={filter.status ?? "all"} onValueChange={(v) => setFilter({ ...filter, status: v === "all" ? undefined : v })}>
            <SelectTrigger className="h-9 w-36"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> New project</Button></DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>New project</DialogTitle></DialogHeader>
              <ProjectForm portfolios={portfolios ?? []} programs={programs ?? []} onSubmit={(v) => create.mutate(v)} pending={create.isPending} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : !data || data.length === 0 ? (
        <Card><CardContent className="p-10 text-center"><Briefcase className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-2 text-sm text-muted-foreground">No projects match.</p></CardContent></Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-card/50 text-left text-xs uppercase text-muted-foreground">
                  <tr><th className="px-4 py-3">Project</th><th className="px-4">Country</th><th className="px-4">Currency</th><th className="px-4">Delivery</th><th className="px-4">Status</th><th className="px-4">Health</th><th className="px-4">Progress</th><th className="px-4">Budget</th><th></th></tr>
                </thead>
                <tbody>
                  {data.map((p) => (
                    <tr key={p.id} className="border-t border-border">
                      <td className="px-4 py-3">
                        <Link to="/apps/projects/$projectId" params={{ projectId: p.id }} className="font-medium text-foreground hover:underline">{p.name}</Link>
                        {p.code && <p className="text-xs text-muted-foreground">{p.code}</p>}
                      </td>
                      <td className="px-4 text-muted-foreground">{p.country}</td>
                      <td className="px-4 text-muted-foreground">{p.currency}</td>
                      <td className="px-4 text-xs text-muted-foreground">{p.delivery_method.replace(/_/g, " ")}</td>
                      <td className="px-4"><Badge variant="outline">{p.status}</Badge></td>
                      <td className="px-4"><HealthDot health={p.health ?? "unknown"} /></td>
                      <td className="px-4 text-muted-foreground">{Number(p.progress_percent ?? 0)}%</td>
                      <td className="px-4 text-muted-foreground">{Number(p.budget ?? 0).toLocaleString()}</td>
                      <td className="px-4 text-right">
                        <button onClick={() => confirm(`Delete "${p.name}"?`) && remove.mutate(p.id)} className="text-muted-foreground hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function HealthDot({ health }: { health: string }) {
  const color = health === "green" ? "bg-emerald-500" : health === "amber" ? "bg-amber-500" : health === "red" ? "bg-rose-500" : "bg-muted-foreground";
  return <span className="inline-flex items-center gap-1.5 text-xs"><span className={`h-2 w-2 rounded-full ${color}`} />{health}</span>;
}

function ProjectForm({ portfolios, programs, onSubmit, pending }: { portfolios: Array<{ id: string; name: string }>; programs: Array<{ id: string; name: string }>; onSubmit: (v: ProjectInput) => void; pending: boolean }) {
  const [v, setV] = useState<ProjectInput>({
    name: "", code: "", description: "", country: "Nigeria", region: "", city: "", currency: "USD",
    delivery_method: "design_bid_build", contract_type: "", client_name: "", contractor_name: "",
    budget: 0, contingency: 0, start_date: "", end_date: "", status: "planning", health: "unknown",
    progress_percent: 0, esg_score: 0, portfolio_id: null, program_id: null,
  });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(v); }} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Name"><Input required value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
        <Field label="Project code"><Input value={v.code ?? ""} onChange={(e) => setV({ ...v, code: e.target.value })} /></Field>
      </div>
      <Field label="Description"><Textarea rows={2} value={v.description ?? ""} onChange={(e) => setV({ ...v, description: e.target.value })} /></Field>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Country"><Input value={v.country} onChange={(e) => setV({ ...v, country: e.target.value })} /></Field>
        <Field label="Region"><Input value={v.region ?? ""} onChange={(e) => setV({ ...v, region: e.target.value })} /></Field>
        <Field label="City"><Input value={v.city ?? ""} onChange={(e) => setV({ ...v, city: e.target.value })} /></Field>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Currency"><Input value={v.currency} onChange={(e) => setV({ ...v, currency: e.target.value })} /></Field>
        <Field label="Delivery method">
          <Select value={v.delivery_method} onValueChange={(val) => setV({ ...v, delivery_method: val as typeof v.delivery_method })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{DELIVERY.map(d => <SelectItem key={d} value={d}>{d.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="Contract type"><Input value={v.contract_type ?? ""} onChange={(e) => setV({ ...v, contract_type: e.target.value })} placeholder="FIDIC, NEC4, JCT…" /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Client"><Input value={v.client_name ?? ""} onChange={(e) => setV({ ...v, client_name: e.target.value })} /></Field>
        <Field label="Contractor"><Input value={v.contractor_name ?? ""} onChange={(e) => setV({ ...v, contractor_name: e.target.value })} /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Portfolio">
          <Select value={v.portfolio_id ?? "none"} onValueChange={(val) => setV({ ...v, portfolio_id: val === "none" ? null : val })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">— None —</SelectItem>
              {portfolios.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Program">
          <Select value={v.program_id ?? "none"} onValueChange={(val) => setV({ ...v, program_id: val === "none" ? null : val })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">— None —</SelectItem>
              {programs.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Budget"><Input type="number" value={v.budget} onChange={(e) => setV({ ...v, budget: Number(e.target.value) })} /></Field>
        <Field label="Contingency"><Input type="number" value={v.contingency} onChange={(e) => setV({ ...v, contingency: Number(e.target.value) })} /></Field>
        <Field label="ESG score"><Input type="number" step="0.1" value={v.esg_score} onChange={(e) => setV({ ...v, esg_score: Number(e.target.value) })} /></Field>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Status">
          <Select value={v.status} onValueChange={(val) => setV({ ...v, status: val as typeof v.status })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{STATUS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="Health">
          <Select value={v.health} onValueChange={(val) => setV({ ...v, health: val as typeof v.health })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{HEALTH.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="Progress %"><Input type="number" min={0} max={100} value={v.progress_percent} onChange={(e) => setV({ ...v, progress_percent: Number(e.target.value) })} /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Start date"><Input type="date" value={v.start_date ?? ""} onChange={(e) => setV({ ...v, start_date: e.target.value })} /></Field>
        <Field label="End date"><Input type="date" value={v.end_date ?? ""} onChange={(e) => setV({ ...v, end_date: e.target.value })} /></Field>
      </div>
      <DialogFooter><Button type="submit" disabled={pending}>{pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} Create project</Button></DialogFooter>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label className="mb-1.5 block text-xs">{label}</Label>{children}</div>;
}

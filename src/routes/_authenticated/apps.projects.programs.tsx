import { createFileRoute } from "@tanstack/react-router";
import type { ProgramInput } from "@/lib/projects.functions";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listPrograms, upsertProgram, deleteProgram, listPortfolios } from "@/lib/projects.functions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Loader2, FolderKanban } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/apps/projects/programs")({
  component: ProgramsPage,
});

function ProgramsPage() {
  const listFn = useServerFn(listPrograms);
  const portFn = useServerFn(listPortfolios);
  const upsertFn = useServerFn(upsertProgram);
  const delFn = useServerFn(deleteProgram);
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useQuery({ queryKey: ["programs"], queryFn: () => listFn() });
  const { data: portfolios } = useQuery({ queryKey: ["portfolios"], queryFn: () => portFn() });

  const create = useMutation({
    mutationFn: (v: ProgramInput) => upsertFn({ data: v }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["programs"] }); setOpen(false); toast.success("Program saved"); },
    onError: (e) => toast.error((e as Error).message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => delFn({ data: { id } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["programs"] }); toast.success("Program deleted"); },
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold">Programs</h2>
          <p className="text-sm text-muted-foreground">Interconnected projects with benefits realization tracking.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> New program</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New program</DialogTitle></DialogHeader>
            <ProgramForm portfolios={portfolios ?? []} onSubmit={(v) => create.mutate(v)} pending={create.isPending} />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : !data || data.length === 0 ? (
        <Card><CardContent className="p-10 text-center"><FolderKanban className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-2 text-sm text-muted-foreground">No programs yet.</p></CardContent></Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {data.map((p) => (
            <Card key={p.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold">{p.name}</p>
                    {p.portfolios && <p className="text-xs text-muted-foreground">{(p.portfolios as { name: string }).name}</p>}
                  </div>
                  <button onClick={() => confirm("Delete?") && remove.mutate(p.id)} className="text-muted-foreground hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                </div>
                {p.description && <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{p.description}</p>}
                <div className="mt-3 flex items-center gap-2">
                  <Badge variant="outline">{p.status}</Badge>
                  <Badge variant="secondary">{p.health}</Badge>
                </div>
                {p.benefits_target && <p className="mt-2 text-xs"><span className="text-muted-foreground">Benefits target: </span>{p.benefits_target}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function ProgramForm({ portfolios, onSubmit, pending }: { portfolios: Array<{ id: string; name: string }>; onSubmit: (v: ProgramInput) => void; pending: boolean }) {
  const [v, setV] = useState<ProgramInput>({
    name: "", description: "", benefits_target: "", benefits_realized: "", governance_notes: "",
    status: "planning", health: "unknown", start_date: "", end_date: "", portfolio_id: null,
  });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(v); }} className="space-y-3">
      <Field label="Name"><Input required value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
      <Field label="Portfolio">
        <Select value={v.portfolio_id ?? "none"} onValueChange={(val) => setV({ ...v, portfolio_id: val === "none" ? null : val })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="none">— None —</SelectItem>
            {portfolios.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </Field>
      <Field label="Description"><Textarea rows={2} value={v.description ?? ""} onChange={(e) => setV({ ...v, description: e.target.value })} /></Field>
      <Field label="Benefits target"><Textarea rows={2} value={v.benefits_target ?? ""} onChange={(e) => setV({ ...v, benefits_target: e.target.value })} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Status">
          <Select value={v.status} onValueChange={(val) => setV({ ...v, status: val as typeof v.status })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {["planning","active","on_hold","completed","cancelled"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Health">
          <Select value={v.health} onValueChange={(val) => setV({ ...v, health: val as typeof v.health })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {["green","amber","red","unknown"].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Start date"><Input type="date" value={v.start_date ?? ""} onChange={(e) => setV({ ...v, start_date: e.target.value })} /></Field>
        <Field label="End date"><Input type="date" value={v.end_date ?? ""} onChange={(e) => setV({ ...v, end_date: e.target.value })} /></Field>
      </div>
      <DialogFooter><Button type="submit" disabled={pending}>{pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} Save</Button></DialogFooter>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label className="mb-1.5 block text-xs">{label}</Label>{children}</div>;
}

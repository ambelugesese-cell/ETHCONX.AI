import { createFileRoute } from "@tanstack/react-router";
import type { PortfolioInput } from "@/lib/projects.functions";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listPortfolios, upsertPortfolio, deletePortfolio } from "@/lib/projects.functions";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, Loader2, Building } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/apps/projects/portfolios")({
  component: PortfoliosPage,
});

function PortfoliosPage() {
  const listFn = useServerFn(listPortfolios);
  const upsertFn = useServerFn(upsertPortfolio);
  const delFn = useServerFn(deletePortfolio);
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useQuery({ queryKey: ["portfolios"], queryFn: () => listFn() });

  const create = useMutation({
    mutationFn: (v: PortfolioInput) => upsertFn({ data: v }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["portfolios"] }); setOpen(false); toast.success("Portfolio saved"); },
    onError: (e) => toast.error((e as Error).message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => delFn({ data: { id } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["portfolios"] }); toast.success("Portfolio deleted"); },
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold">Portfolios</h2>
          <p className="text-sm text-muted-foreground">Strategic groupings with capital allocation and ESG scoring.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> New portfolio</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New portfolio</DialogTitle></DialogHeader>
            <PortfolioForm onSubmit={(v) => create.mutate(v)} pending={create.isPending} />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : !data || data.length === 0 ? (
        <Card><CardContent className="p-10 text-center"><Building className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-2 text-sm text-muted-foreground">No portfolios yet.</p></CardContent></Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {data.map((p) => (
            <Card key={p.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.region ?? "Global"}</p>
                  </div>
                  <button onClick={() => confirm("Delete?") && remove.mutate(p.id)} className="text-muted-foreground hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                </div>
                {p.description && <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{p.description}</p>}
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div><span className="text-muted-foreground">Capital: </span><span className="font-medium">{Number(p.capital_allocation).toLocaleString()} {p.currency}</span></div>
                  <div><span className="text-muted-foreground">ESG: </span><span className="font-medium">{Number(p.esg_score).toFixed(1)}</span></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function PortfolioForm({ onSubmit, pending }: { onSubmit: (v: { name: string; description?: string; region?: string; strategic_objective?: string; capital_allocation: number; currency: string; esg_score: number }) => void; pending: boolean }) {
  const [v, setV] = useState({ name: "", description: "", region: "", strategic_objective: "", capital_allocation: 0, currency: "USD", esg_score: 0 });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(v); }} className="space-y-3">
      <Field label="Name"><Input required value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
      <Field label="Region"><Input value={v.region} onChange={(e) => setV({ ...v, region: e.target.value })} placeholder="e.g. West Africa" /></Field>
      <Field label="Strategic objective"><Textarea rows={2} value={v.strategic_objective} onChange={(e) => setV({ ...v, strategic_objective: e.target.value })} /></Field>
      <Field label="Description"><Textarea rows={2} value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} /></Field>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Capital allocation"><Input type="number" value={v.capital_allocation} onChange={(e) => setV({ ...v, capital_allocation: Number(e.target.value) })} /></Field>
        <Field label="Currency"><Input value={v.currency} onChange={(e) => setV({ ...v, currency: e.target.value })} /></Field>
        <Field label="ESG score"><Input type="number" step="0.1" value={v.esg_score} onChange={(e) => setV({ ...v, esg_score: Number(e.target.value) })} /></Field>
      </div>
      <DialogFooter><Button type="submit" disabled={pending}>{pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} Save</Button></DialogFooter>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label className="mb-1.5 block text-xs">{label}</Label>{children}</div>;
}

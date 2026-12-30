import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listSettings, upsertSetting, deleteSetting } from "@/lib/projects-enterprise.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings2, Plus, Trash2, Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/apps/projects/settings")({
  component: SettingsPage,
});

const CATEGORIES = [
  "organization", "project_type", "project_phase", "project_status", "numbering", "wbs_template",
  "calendar", "working_hours", "holiday", "currency", "cost_category", "cost_code",
  "role", "permission", "workflow", "escalation", "notification", "custom_field", "integration", "localization",
];

type Setting = { id: string; category: string; key: string; label: string | null; value: Record<string, unknown> | null; sort_order: number; active: boolean };

function SettingsPage() {
  const qc = useQueryClient();
  const listFn = useServerFn(listSettings);
  const upsertFn = useServerFn(upsertSetting);
  const delFn = useServerFn(deleteSetting);

  const { data: rows = [], isLoading } = useQuery({ queryKey: ["etx-settings"], queryFn: () => listFn() as Promise<Setting[]> });

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Setting | null>(null);
  const [form, setForm] = useState({ category: "project_type", key: "", label: "", value: "{}", sort_order: "0", active: true });

  const startNew = (category: string) => { setEditing(null); setForm({ category, key: "", label: "", value: "{}", sort_order: "0", active: true }); setOpen(true); };
  const startEdit = (s: Setting) => {
    setEditing(s);
    setForm({ category: s.category, key: s.key, label: s.label ?? "", value: JSON.stringify(s.value ?? {}, null, 0), sort_order: String(s.sort_order ?? 0), active: s.active });
    setOpen(true);
  };

  const save = useMutation({
    mutationFn: () => {
      let value: Record<string, unknown> = {};
      try { value = form.value.trim() ? JSON.parse(form.value) : {}; } catch { throw new Error("Value must be valid JSON, e.g. {\"code\":\"RD\"}"); }
      return upsertFn({ data: { id: editing?.id, category: form.category, key: form.key, label: form.label || undefined, value, sort_order: Number(form.sort_order || 0), active: form.active } });
    },
    onSuccess: () => { toast.success("Configuration saved"); setOpen(false); qc.invalidateQueries({ queryKey: ["etx-settings"] }); },
    onError: (e) => toast.error((e as Error).message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => delFn({ data: { id } }),
    onSuccess: () => { toast.success("Removed"); qc.invalidateQueries({ queryKey: ["etx-settings"] }); },
    onError: (e) => toast.error((e as Error).message),
  });

  const groups = Array.from(new Set([...CATEGORIES, ...rows.map((r) => r.category)]));
  const [tab, setTab] = useState(groups[0] ?? "organization");

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base"><Settings2 className="h-5 w-5" /> Settings — enterprise configuration</CardTitle>
          <Button size="sm" onClick={() => startNew(tab)}><Plus className="mr-1.5 h-4 w-4" /> Add entry</Button>
        </CardHeader>
        <CardContent>
          {isLoading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="flex h-auto flex-wrap justify-start">
              {groups.map((g) => (
                <TabsTrigger key={g} value={g} className="text-xs">{g.replace(/_/g, " ")}</TabsTrigger>
              ))}
            </TabsList>
            {groups.map((g) => (
              <TabsContent key={g} value={g} className="mt-4 space-y-2">
                {rows.filter((r) => r.category === g).length === 0 && (
                  <p className="text-sm text-muted-foreground">Nothing configured under {g.replace(/_/g, " ")} yet.</p>
                )}
                {rows.filter((r) => r.category === g).map((s) => (
                  <div key={s.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-sm">
                    <span className="font-medium">{s.label || s.key}</span>
                    <Badge variant="outline">{s.key}</Badge>
                    {!s.active && <Badge variant="secondary">inactive</Badge>}
                    <span className="text-xs text-muted-foreground">{JSON.stringify(s.value ?? {})}</span>
                    <div className="ml-auto flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => startEdit(s)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => remove.mutate(s.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </div>
                ))}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><span /></DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit configuration" : "New configuration"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{groups.map((g) => <SelectItem key={g} value={g}>{g.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label className="text-xs">Key *</Label><Input value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })} placeholder="road_infrastructure" /></div>
            <div><Label className="text-xs">Label</Label><Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Road & Infrastructure" /></div>
            <div><Label className="text-xs">Value (JSON)</Label><Input value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs">Sort order</Label><Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} /></div>
              <div className="flex items-end gap-2">
                <input id="active" type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                <Label htmlFor="active" className="text-xs">Active</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button disabled={!form.key || save.isPending} onClick={() => save.mutate()}>
              {save.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

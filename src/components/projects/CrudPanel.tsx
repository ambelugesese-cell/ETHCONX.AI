import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listChildren, upsertChild, deleteChild, type ChildTable } from "@/lib/projects.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Pencil, Trash2, Download, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";

export type FieldDef = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "number" | "date" | "select" | "checkbox";
  options?: string[];
  required?: boolean;
  hideInTable?: boolean;
  default?: string | number | boolean;
  render?: (row: Record<string, unknown>) => React.ReactNode;
};

type Row = Record<string, unknown>;

export function CrudPanel({
  table,
  projectId,
  title,
  fields,
  emptyText = "No records yet.",
  extraActions,
  rowActions,
  filterFn,
}: {
  table: ChildTable;
  projectId: string;
  title: string;
  fields: FieldDef[];
  emptyText?: string;
  extraActions?: React.ReactNode;
  rowActions?: (row: Row) => React.ReactNode;
  filterFn?: (row: Row) => boolean;
}) {
  const qc = useQueryClient();
  const listFn = useServerFn(listChildren);
  const saveFn = useServerFn(upsertChild);
  const delFn = useServerFn(deleteChild);

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const queryKey = ["children", table, projectId];

  const { data: rows = [], isLoading } = useQuery({
    queryKey,
    queryFn: () => listFn({ data: { table, projectId } }) as Promise<Row[]>,
    enabled: !!projectId,
  });

  const save = useMutation({
    mutationFn: (payload: { id?: string; values: Record<string, unknown> }) =>
      saveFn({ data: { table, projectId, id: payload.id, values: payload.values } }),
    onSuccess: () => {
      toast.success("Saved");
      setOpen(false);
      setEditing(null);
      qc.invalidateQueries({ queryKey });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => delFn({ data: { table, projectId, id } }),
    onSuccess: () => {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows
      .filter((r) => (filterFn ? filterFn(r) : true))
      .filter((r) => (q ? JSON.stringify(r).toLowerCase().includes(q) : true));
  }, [rows, search, filterFn]);

  const tableFields = fields.filter((f) => !f.hideInTable);

  const openNew = () => {
    const init: Record<string, unknown> = {};
    for (const f of fields) if (f.default !== undefined) init[f.key] = f.default;
    setForm(init);
    setEditing(null);
    setOpen(true);
  };

  const openEdit = (row: Row) => {
    const init: Record<string, unknown> = {};
    for (const f of fields) init[f.key] = row[f.key] ?? "";
    setForm(init);
    setEditing(row);
    setOpen(true);
  };

  const submit = () => {
    for (const f of fields) {
      if (f.required && (form[f.key] === undefined || form[f.key] === "" || form[f.key] === null)) {
        toast.error(`${f.label} is required`);
        return;
      }
    }
    const values: Record<string, unknown> = {};
    for (const f of fields) {
      const v = form[f.key];
      values[f.key] = f.type === "number" ? (v === "" || v === undefined ? null : Number(v)) : v ?? null;
    }
    save.mutate({ id: editing ? (editing.id as string) : undefined, values });
  };

  const exportCsv = () => {
    const header = tableFields.map((f) => f.label).join(",");
    const body = visible
      .map((r) => tableFields.map((f) => `"${String(r[f.key] ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([`${header}\n${body}`], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${table}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <CardTitle className="text-base">{title} <Badge variant="secondary" className="ml-2">{visible.length}</Badge></CardTitle>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="w-48 pl-8" />
          </div>
          {extraActions}
          <Button variant="outline" size="sm" onClick={exportCsv}><Download className="mr-1.5 h-4 w-4" /> CSV</Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" onClick={openNew}><Plus className="mr-1.5 h-4 w-4" /> New</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
              <DialogHeader><DialogTitle>{editing ? "Edit" : "New"} — {title}</DialogTitle></DialogHeader>
              <div className="grid gap-3 sm:grid-cols-2">
                {fields.map((f) => (
                  <div key={f.key} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
                    <Label className="text-xs">{f.label}{f.required && " *"}</Label>
                    {f.type === "textarea" ? (
                      <Textarea rows={3} value={String(form[f.key] ?? "")} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                    ) : f.type === "select" ? (
                      <Select value={String(form[f.key] ?? "")} onValueChange={(v) => setForm({ ...form, [f.key]: v })}>
                        <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                        <SelectContent>
                          {(f.options ?? []).map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    ) : f.type === "checkbox" ? (
                      <div className="pt-2">
                        <Checkbox checked={Boolean(form[f.key])} onCheckedChange={(c) => setForm({ ...form, [f.key]: Boolean(c) })} />
                      </div>
                    ) : (
                      <Input
                        type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                        value={String(form[f.key] ?? "")}
                        onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                      />
                    )}
                  </div>
                ))}
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={submit} disabled={save.isPending}>
                  {save.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
        ) : visible.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">{emptyText}</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {tableFields.map((f) => <TableHead key={f.key}>{f.label}</TableHead>)}
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((r) => (
                  <TableRow key={String(r.id)}>
                    {tableFields.map((f) => (
                      <TableCell key={f.key} className="max-w-56 truncate">
                        {f.render ? f.render(r) : f.type === "checkbox" ? (r[f.key] ? "Yes" : "No") : String(r[f.key] ?? "—")}
                      </TableCell>
                    ))}
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {rowActions?.(r)}
                        <Button variant="ghost" size="icon" onClick={() => openEdit(r)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => remove.mutate(String(r.id))}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

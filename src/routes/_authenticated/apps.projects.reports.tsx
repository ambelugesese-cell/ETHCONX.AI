import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { runReport, listSavedReports, saveReport, deleteSavedReport } from "@/lib/projects-enterprise.functions";
import { ProjectPicker } from "@/components/projects/ProjectPicker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileBarChart, Download, Save, Trash2, Play, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/apps/projects/reports")({
  component: ReportsPage,
});

const REPORT_TYPES = ["project_status", "schedule", "cost", "earned_value", "resources", "risks", "issues", "changes", "milestones", "kpis", "health"] as const;
type ReportType = (typeof REPORT_TYPES)[number];
const FREQ = ["none", "weekly", "monthly", "quarterly"];

function ReportsPage() {
  const qc = useQueryClient();
  const [projectId, setProjectId] = useState<string | undefined>();
  const [reportType, setReportType] = useState<ReportType>("project_status");
  const [filter, setFilter] = useState("");
  const [name, setName] = useState("");
  const [freq, setFreq] = useState("none");

  const runFn = useServerFn(runReport);
  const listFn = useServerFn(listSavedReports);
  const saveFn = useServerFn(saveReport);
  const delFn = useServerFn(deleteSavedReport);

  const { data: report, isFetching, refetch } = useQuery({
    queryKey: ["report", projectId, reportType],
    queryFn: () => runFn({ data: { projectId: projectId!, reportType } }),
    enabled: !!projectId,
  });

  const savedKey = ["saved-reports", projectId];
  const { data: saved = [] } = useQuery({ queryKey: savedKey, queryFn: () => listFn({ data: { projectId: projectId! } }), enabled: !!projectId });

  const save = useMutation({
    mutationFn: () => saveFn({ data: { projectId: projectId!, name, reportType, shared: true, scheduleFrequency: freq === "none" ? undefined : freq } }),
    onSuccess: () => { toast.success("Report saved"); setName(""); qc.invalidateQueries({ queryKey: savedKey }); },
    onError: (e) => toast.error((e as Error).message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => delFn({ data: { id } }),
    onSuccess: () => { toast.success("Removed"); qc.invalidateQueries({ queryKey: savedKey }); },
    onError: (e) => toast.error((e as Error).message),
  });

  const rows = (report?.rows ?? []).filter((r) =>
    !filter.trim() ? true : JSON.stringify(r).toLowerCase().includes(filter.toLowerCase()),
  );
  const columns = report?.columns ?? [];

  const exportCsv = () => {
    const head = columns.join(",");
    const body = rows.map((r) => columns.map((c) => `"${String(r[c] ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([`${head}\n${body}`], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${reportType}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-4">
      <ProjectPicker projectId={projectId} onChange={setProjectId} title="Reports — enterprise reporting centre" icon={<FileBarChart className="h-5 w-5" />} />

      {projectId && (
        <>
          <Card>
            <CardHeader><CardTitle className="text-base">Report builder</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-end gap-2">
                <div className="min-w-48">
                  <Select value={reportType} onValueChange={(v) => setReportType(v as ReportType)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{REPORT_TYPES.map((r) => <SelectItem key={r} value={r}>{r.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <Input className="max-w-56" placeholder="Filter rows…" value={filter} onChange={(e) => setFilter(e.target.value)} />
                <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
                  {isFetching ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Play className="mr-1.5 h-4 w-4" />} Run
                </Button>
                <Button variant="outline" size="sm" onClick={exportCsv} disabled={rows.length === 0}><Download className="mr-1.5 h-4 w-4" /> CSV</Button>
                <div className="ml-auto flex items-end gap-2">
                  <Input className="max-w-44" placeholder="Save as…" value={name} onChange={(e) => setName(e.target.value)} />
                  <Select value={freq} onValueChange={setFreq}>
                    <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                    <SelectContent>{FREQ.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                  </Select>
                  <Button size="sm" disabled={!name || save.isPending} onClick={() => save.mutate()}><Save className="mr-1.5 h-4 w-4" /> Save</Button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow>{columns.map((c) => <TableHead key={c}>{c.replace(/_/g, " ")}</TableHead>)}</TableRow></TableHeader>
                  <TableBody>
                    {rows.map((r, i) => (
                      <TableRow key={i}>{columns.map((c) => <TableCell key={c}>{r[c] === null || r[c] === undefined ? "—" : String(r[c])}</TableCell>)}</TableRow>
                    ))}
                    {rows.length === 0 && <TableRow><TableCell colSpan={Math.max(1, columns.length)} className="text-center text-sm text-muted-foreground">No data for this report.</TableCell></TableRow>}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Saved & scheduled reports</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {saved.length === 0 && <p className="text-sm text-muted-foreground">No saved reports yet.</p>}
              {saved.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-sm">
                  <span className="font-medium">{s.name}</span>
                  <Badge variant="outline">{s.report_type.replace(/_/g, " ")}</Badge>
                  {s.schedule_frequency && <Badge variant="secondary">{s.schedule_frequency}</Badge>}
                  <div className="ml-auto flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => setReportType(s.report_type as ReportType)}>Load</Button>
                    <Button variant="ghost" size="sm" onClick={() => remove.mutate(s.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
      {!projectId && <p className="text-sm text-muted-foreground">Pick a project to run reports.</p>}
    </div>
  );
}

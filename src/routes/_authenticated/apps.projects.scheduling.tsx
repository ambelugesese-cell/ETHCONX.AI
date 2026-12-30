import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  listProjects,
  getGanttData,
  recalcCpm,
  importScheduleTasks,
  listScheduleVersions,
  setCurrentScheduleVersion,
  deleteScheduleVersion,
} from "@/lib/projects.functions";
import { parseScheduleFile, type ImportedSchedule } from "@/lib/schedule-import";
import { COUNTRY_CALENDARS, COMMON_TIMEZONES, findCountry, WORKDAY_LABELS } from "@/lib/country-calendars";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Loader2, RefreshCw, GanttChart, CloudRain, ExternalLink, Upload, FileUp, Globe2, History, Check, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/apps/projects/scheduling")({
  component: SchedulingPage,
});

function SchedulingPage() {
  const listFn = useServerFn(listProjects);
  const ganttFn = useServerFn(getGanttData);
  const recalcFn = useServerFn(recalcCpm);
  const importFn = useServerFn(importScheduleTasks);
  const listVersionsFn = useServerFn(listScheduleVersions);
  const setCurrentFn = useServerFn(setCurrentScheduleVersion);
  const deleteVersionFn = useServerFn(deleteScheduleVersion);
  const qc = useQueryClient();
  const [projectId, setProjectId] = useState<string | undefined>();
  const [viewVersionId, setViewVersionId] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [parsed, setParsed] = useState<ImportedSchedule | null>(null);
  const [importMode, setImportMode] = useState<"new_version" | "update_current" | "replace_all">("new_version");
  const [versionName, setVersionName] = useState("");
  const [versionNotes, setVersionNotes] = useState("");
  const [snapWorkdays, setSnapWorkdays] = useState(true);
  const [parsing, setParsing] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Country / calendar / timezone state for the import
  const [countryCode, setCountryCode] = useState<string>("US");
  const [sourceTz, setSourceTz] = useState<string>("UTC");
  const [targetTz, setTargetTz] = useState<string>("America/New_York");
  const [workdays, setWorkdays] = useState<string>("MTWTF__");
  const [hoursPerDay, setHoursPerDay] = useState<number>(8);
  const [holidaysText, setHolidaysText] = useState<string>("");
  const [calendarName, setCalendarName] = useState<string>("Country calendar");

  const { data: projects = [] } = useQuery({
    queryKey: ["projects-all"],
    queryFn: () => listFn({ data: {} }),
  });
  const { data: versions = [] } = useQuery({
    queryKey: ["schedule-versions", projectId],
    queryFn: () => listVersionsFn({ data: { projectId: projectId! } }),
    enabled: !!projectId,
  });
  const { data: gantt, isLoading } = useQuery({
    queryKey: ["gantt", projectId, viewVersionId],
    queryFn: () => ganttFn({ data: { projectId: projectId!, versionId: viewVersionId } }),
    enabled: !!projectId,
  });

  // When a project is picked, auto-suggest country from the project record.
  useEffect(() => {
    if (!projectId) return;
    const p = projects.find((x) => x.id === projectId);
    if (p?.country) applyCountry(p.country);
    setViewVersionId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, projects]);

  function applyCountry(code: string) {
    const c = findCountry(code) ?? COUNTRY_CALENDARS[0];
    setCountryCode(c.code);
    setTargetTz(c.timezone);
    setWorkdays(c.workdays);
    setHoursPerDay(c.hours_per_day);
    setHolidaysText(c.holidays.join("\n"));
    setCalendarName(`${c.name} — ${c.timezone}`);
  }

  const recalc = useMutation({
    mutationFn: () => recalcFn({ data: { projectId: projectId! } }),
    onSuccess: (r) => {
      toast.success(`CPM recalculated — ${r.critical_count} critical tasks, finish ${r.project_finish ?? "n/a"}`);
      qc.invalidateQueries({ queryKey: ["gantt", projectId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const parsedHolidays = useMemo(
    () => holidaysText.split(/[\s,]+/).map((s) => s.trim()).filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s)),
    [holidaysText],
  );

  const importMut = useMutation({
    mutationFn: () =>
      importFn({
        data: {
          projectId: projectId!,
          source: parsed!.source,
          mode: importMode,
          versionName: versionName.trim() || undefined,
          versionNotes: versionNotes.trim() || undefined,
          tasks: parsed!.tasks,
          snap_to_workdays: snapWorkdays,
          calendar: {
            name: calendarName,
            country: countryCode,
            timezone: targetTz,
            workdays,
            hours_per_day: hoursPerDay,
            holidays: parsedHolidays,
          },
        },
      }),
    onSuccess: (r) => {
      toast.success(`Imported v${r.version_no} · ${r.inserted} tasks · ${r.linked} links · ${r.snapped} snapped · ${r.cpm.critical_count} critical`);
      qc.invalidateQueries({ queryKey: ["gantt", projectId] });
      qc.invalidateQueries({ queryKey: ["schedule-versions", projectId] });
      setViewVersionId(r.version_id);
      setImportOpen(false);
      setParsed(null);
      setVersionName("");
      setVersionNotes("");
      setPendingFile(null);
      if (fileRef.current) fileRef.current.value = "";
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const activateMut = useMutation({
    mutationFn: (versionId: string) => setCurrentFn({ data: { projectId: projectId!, versionId } }),
    onSuccess: (_r, versionId) => {
      toast.success("Version set as current");
      setViewVersionId(versionId);
      qc.invalidateQueries({ queryKey: ["schedule-versions", projectId] });
      qc.invalidateQueries({ queryKey: ["gantt", projectId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMut = useMutation({
    mutationFn: (versionId: string) => deleteVersionFn({ data: { projectId: projectId!, versionId } }),
    onSuccess: () => {
      toast.success("Version deleted");
      setViewVersionId(null);
      qc.invalidateQueries({ queryKey: ["schedule-versions", projectId] });
      qc.invalidateQueries({ queryKey: ["gantt", projectId] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  async function handleFile(file: File) {
    setPendingFile(file);
    await reparse(file, sourceTz, targetTz);
  }

  async function reparse(file: File, srcTz: string, tgtTz: string) {
    setParsing(true);
    try {
      const p = await parseScheduleFile(file, { sourceTimezone: srcTz, targetTimezone: tgtTz });
      setParsed(p);
      if (p.warnings.length) toast.warning(p.warnings.join(" "));
    } catch (e) {
      toast.error((e as Error).message);
      setParsed(null);
    } finally {
      setParsing(false);
    }
  }

  // Re-parse when timezones change so preview reflects converted dates.
  useEffect(() => {
    if (pendingFile) reparse(pendingFile, sourceTz, targetTz);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceTz, targetTz]);

  function toggleWorkday(idx: number) {
    const week = ["M", "T", "W", "T", "F", "S", "S"];
    const arr = workdays.split("");
    arr[idx] = arr[idx] === "_" ? week[idx] : "_";
    setWorkdays(arr.join(""));
  }




  const { minDate, maxDate, tasks, totalDays } = useMemo(() => {
    const t = gantt?.tasks ?? [];
    const minD = gantt?.minDate ? new Date(gantt.minDate) : null;
    const maxD = gantt?.maxDate ? new Date(gantt.maxDate) : null;
    const total = minD && maxD ? Math.max(1, Math.round((maxD.getTime() - minD.getTime()) / 86_400_000)) : 1;
    return { minDate: minD, maxDate: maxD, tasks: t, totalDays: total };
  }, [gantt]);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><GanttChart className="h-5 w-5" /> Project Scheduling — CPM, Gantt & Calendars</CardTitle>
        </CardHeader>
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
          <Button size="sm" variant="outline" disabled={!projectId || recalc.isPending} onClick={() => recalc.mutate()}>
            {recalc.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
            Recalculate CPM
          </Button>
          <Button size="sm" disabled={!projectId} onClick={() => setImportOpen(true)}>
            <FileUp className="mr-2 h-4 w-4" /> Import P6 / MS Project
          </Button>
          {projectId && (
            <Link to="/apps/projects/$projectId" params={{ projectId }} className="ml-auto text-sm text-primary hover:underline inline-flex items-center gap-1">
              Open project <ExternalLink className="h-3 w-3" />
            </Link>
          )}
        </CardContent>
      </Card>

      {!projectId && <p className="text-sm text-muted-foreground">Pick a project to view its master schedule.</p>}
      {projectId && isLoading && <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>}

      {projectId && gantt && (
        <>
          <div className="grid gap-3 md:grid-cols-4">
            <StatCard label="Tasks" value={tasks.length} />
            <StatCard label="Critical tasks" value={tasks.filter((t) => t.is_critical).length} tone="danger" />
            <StatCard label="Start" value={minDate ? minDate.toISOString().slice(0, 10) : "—"} />
            <StatCard label="Finish" value={maxDate ? maxDate.toISOString().slice(0, 10) : "—"} />
          </div>

          {versions.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <History className="h-4 w-4" /> Schedule versions
                  <Badge variant="outline" className="ml-2">{versions.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="text-muted-foreground">
                    <tr className="text-left">
                      <th className="py-1 pr-3">#</th>
                      <th className="py-1 pr-3">Label</th>
                      <th className="py-1 pr-3">Source</th>
                      <th className="py-1 pr-3">Tasks</th>
                      <th className="py-1 pr-3">Imported</th>
                      <th className="py-1 pr-3">Status</th>
                      <th className="py-1 pr-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {versions.map((v) => {
                      const active = (viewVersionId ?? versions.find((x) => x.is_current)?.id) === v.id;
                      return (
                        <tr key={v.id} className={`border-t border-border ${active ? "bg-primary/5" : ""}`}>
                          <td className="py-1.5 pr-3 tabular-nums font-semibold">v{v.version_no}</td>
                          <td className="py-1.5 pr-3">
                            <div className="truncate max-w-[280px]" title={v.name}>{v.name}</div>
                            {v.notes && <div className="text-muted-foreground truncate max-w-[280px]" title={v.notes}>{v.notes}</div>}
                          </td>
                          <td className="py-1.5 pr-3">{v.source === "primavera_p6" ? "P6" : "MSP"}</td>
                          <td className="py-1.5 pr-3 tabular-nums">{v.task_count}</td>
                          <td className="py-1.5 pr-3">{new Date(v.created_at).toISOString().slice(0, 10)}</td>
                          <td className="py-1.5 pr-3">
                            {v.is_current && <Badge variant="default" className="mr-1">Current</Badge>}
                            {active && !v.is_current && <Badge variant="secondary">Viewing</Badge>}
                          </td>
                          <td className="py-1.5 pr-3">
                            <div className="flex justify-end gap-1">
                              <Button size="sm" variant="ghost" onClick={() => setViewVersionId(v.id)} disabled={active}>View</Button>
                              {!v.is_current && (
                                <Button size="sm" variant="outline" onClick={() => activateMut.mutate(v.id)} disabled={activateMut.isPending}>
                                  <Check className="h-3 w-3 mr-1" /> Make current
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-destructive"
                                onClick={() => { if (confirm(`Delete v${v.version_no}? Its tasks will be removed.`)) deleteMut.mutate(v.id); }}
                                disabled={deleteMut.isPending}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}

          {gantt.weather.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2 text-base"><CloudRain className="h-4 w-4" /> Weather impacts</CardTitle></CardHeader>
              <CardContent className="flex flex-wrap gap-2 text-xs">
                {gantt.weather.map((w, i) => (
                  <Badge key={i} variant="outline">{w.event_date} · {w.condition} · {w.severity} · +{w.impact_days}d</Badge>
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle className="text-base">Gantt (Early Start → Early Finish)</CardTitle></CardHeader>
            <CardContent className="overflow-x-auto">
              <div className="min-w-[720px] space-y-1">
                {tasks.map((t) => {
                  const s = t.early_start ?? t.start_date;
                  const e = t.early_finish ?? t.end_date;
                  if (!s || !e || !minDate) return null;
                  const offset = Math.max(0, (new Date(s).getTime() - minDate.getTime()) / 86_400_000);
                  const dur = Math.max(1, (new Date(e).getTime() - new Date(s).getTime()) / 86_400_000);
                  const leftPct = (offset / totalDays) * 100;
                  const widthPct = Math.min(100 - leftPct, (dur / totalDays) * 100);
                  return (
                    <div key={t.id} className="grid grid-cols-[220px_1fr_60px] items-center gap-3 text-xs">
                      <div className="truncate" title={t.name}>
                        {t.wbs && <span className="mr-1 text-muted-foreground">{t.wbs}</span>}{t.name}
                      </div>
                      <div className="relative h-5 rounded bg-muted/40">
                        <div
                          className={`absolute inset-y-0 rounded ${t.is_critical ? "bg-destructive" : "bg-primary/70"}`}
                          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                          title={`${s} → ${e}`}
                        />
                        <div
                          className="absolute inset-y-0 rounded bg-emerald-500/70"
                          style={{ left: `${leftPct}%`, width: `${(widthPct * Number(t.percent_complete ?? 0)) / 100}%` }}
                        />
                      </div>
                      <div className="text-right tabular-nums text-muted-foreground">{Number(t.percent_complete ?? 0)}%</div>
                    </div>
                  );
                })}
                {tasks.length === 0 && <p className="text-sm text-muted-foreground">No schedule tasks yet.</p>}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      <Dialog open={importOpen} onOpenChange={(o) => { setImportOpen(o); if (!o) { setParsed(null); setPendingFile(null); } }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Upload className="h-4 w-4" /> Import schedule</DialogTitle>
            <DialogDescription>
              Upload a Primavera P6 <code>.xer</code> or Microsoft Project <code>.xml</code> (MSPDI) export, then map the country
              calendar and time zone so dates align with the destination.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <input
              ref={fileRef}
              type="file"
              accept=".xer,.xml"
              className="block w-full text-sm file:mr-3 file:rounded file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-primary-foreground hover:file:bg-primary/90"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
            />

            {parsing && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Parsing…</div>}

            {/* Country / timezone / calendar step */}
            <div className="rounded border border-border bg-muted/20 p-3 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Globe2 className="h-4 w-4" /> Country calendar & time zone
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <div className="space-y-1">
                  <Label className="text-xs">Country</Label>
                  <Select value={countryCode} onValueChange={applyCountry}>
                    <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {COUNTRY_CALENDARS.map((c) => (
                        <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Source file time zone</Label>
                  <Select value={sourceTz} onValueChange={setSourceTz}>
                    <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {COMMON_TIMEZONES.map((tz) => <SelectItem key={tz} value={tz}>{tz}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Project time zone</Label>
                  <Select value={targetTz} onValueChange={setTargetTz}>
                    <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {COMMON_TIMEZONES.map((tz) => <SelectItem key={tz} value={tz}>{tz}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Working days</Label>
                <div className="flex flex-wrap gap-1">
                  {WORKDAY_LABELS.map((lbl, i) => {
                    const on = workdays[i] !== "_";
                    return (
                      <button
                        type="button"
                        key={i}
                        onClick={() => toggleWorkday(i)}
                        className={`rounded border px-2 py-1 text-xs ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground"}`}
                      >
                        {lbl}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <div className="space-y-1">
                  <Label className="text-xs">Hours per day</Label>
                  <Input
                    type="number" min={1} max={24} step={0.5}
                    value={hoursPerDay}
                    onChange={(e) => setHoursPerDay(Number(e.target.value) || 8)}
                    className="h-9"
                  />
                </div>
                <div className="md:col-span-2 space-y-1">
                  <Label className="text-xs">Calendar name</Label>
                  <Input value={calendarName} onChange={(e) => setCalendarName(e.target.value)} className="h-9" />
                </div>
              </div>

              <details className="text-xs">
                <summary className="cursor-pointer text-muted-foreground">Public holidays ({parsedHolidays.length})</summary>
                <textarea
                  value={holidaysText}
                  onChange={(e) => setHolidaysText(e.target.value)}
                  rows={5}
                  className="mt-2 w-full rounded border border-input bg-background p-2 font-mono text-xs"
                  placeholder="YYYY-MM-DD, one per line"
                />
              </details>
            </div>

            {parsed && (
              <div className="rounded border border-border bg-muted/30 p-3 text-sm">
                <div className="mb-2 flex items-center gap-2">
                  <Badge variant="outline">{parsed.source === "primavera_p6" ? "Primavera P6" : "MS Project XML"}</Badge>
                  {parsed.project_name && <span className="text-muted-foreground">{parsed.project_name}</span>}
                  <Badge variant="secondary" className="ml-auto">{parsed.sourceTimezone} → {parsed.targetTimezone}</Badge>
                </div>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <Stat label="Tasks" value={parsed.tasks.length} />
                  <Stat label="With dates" value={parsed.tasks.filter((t) => t.start_date && t.end_date).length} />
                  <Stat label="With predecessors" value={parsed.tasks.filter((t) => t.predecessors).length} />
                </div>
                {parsed.tasks.length > 0 && (
                  <div className="mt-2 rounded bg-background/60 p-2 text-xs">
                    <div className="mb-1 text-muted-foreground">First task after conversion</div>
                    <div className="font-mono">{parsed.tasks[0].name} · {parsed.tasks[0].start_date ?? "—"} → {parsed.tasks[0].end_date ?? "—"}</div>
                  </div>
                )}
                {parsed.warnings.length > 0 && (
                  <p className="mt-2 text-xs text-amber-600">{parsed.warnings.join(" ")}</p>
                )}
              </div>
            )}

            <div className="rounded border border-border bg-muted/20 p-3 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <History className="h-4 w-4" /> Version handling
              </div>
              <RadioGroup value={importMode} onValueChange={(v) => setImportMode(v as typeof importMode)} className="space-y-1">
                <div className="flex items-start gap-2">
                  <RadioGroupItem value="new_version" id="m-new" className="mt-1" />
                  <Label htmlFor="m-new" className="cursor-pointer text-sm font-normal">
                    <span className="font-semibold">New version</span> — keep prior versions and their mappings; make this one current
                    {versions.length > 0 && <span className="ml-2 text-xs text-muted-foreground">(next: v{Math.max(...versions.map((v) => v.version_no)) + 1})</span>}
                  </Label>
                </div>
                <div className="flex items-start gap-2">
                  <RadioGroupItem value="update_current" id="m-upd" className="mt-1" disabled={versions.length === 0} />
                  <Label htmlFor="m-upd" className={`cursor-pointer text-sm font-normal ${versions.length === 0 ? "text-muted-foreground" : ""}`}>
                    <span className="font-semibold">Update current version</span> — overwrite the active version's tasks in place (keeps version number)
                  </Label>
                </div>
                <div className="flex items-start gap-2">
                  <RadioGroupItem value="replace_all" id="m-rep" className="mt-1" />
                  <Label htmlFor="m-rep" className="cursor-pointer text-sm font-normal text-destructive">
                    <span className="font-semibold">Replace all</span> — delete every prior version and start over at v1
                  </Label>
                </div>
              </RadioGroup>

              <div className="grid gap-2 md:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs">Version label (optional)</Label>
                  <Input value={versionName} onChange={(e) => setVersionName(e.target.value)} placeholder="e.g. Baseline v3 — Q3 update" className="h-9" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Notes (optional)</Label>
                  <Input value={versionNotes} onChange={(e) => setVersionNotes(e.target.value)} placeholder="Change summary…" className="h-9" />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox id="snap" checked={snapWorkdays} onCheckedChange={(v) => setSnapWorkdays(!!v)} />
                <Label htmlFor="snap" className="text-sm cursor-pointer">Snap start/end dates to the nearest working day (skip weekends & holidays)</Label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setImportOpen(false)}>Cancel</Button>
            <Button
              disabled={!parsed || !projectId || importMut.isPending}
              onClick={() => importMut.mutate()}
            >
              {importMut.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
              Import {parsed ? `${parsed.tasks.length} tasks` : ""}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <div className="text-muted-foreground">{label}</div>
      <div className="font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function StatCard({ label, value, tone }: { label: string; value: string | number; tone?: "danger" }) {
  return (
    <Card><CardContent className="p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`mt-1 font-display text-2xl font-bold ${tone === "danger" ? "text-destructive" : ""}`}>{value}</p>
    </CardContent></Card>
  );
}

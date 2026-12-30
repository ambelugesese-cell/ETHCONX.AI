// Client-side parsers for Primavera P6 (.xer) and Microsoft Project XML (MSPDI .xml).
// Note: legacy binary .mpp is not supported — export to XML in MS Project first.

import { convertDate } from "./country-calendars";

export type ImportedTask = {
  external_id: string;
  name: string;
  wbs: string | null;
  start_date: string | null;   // YYYY-MM-DD in target timezone
  end_date: string | null;
  duration_days: number | null;
  percent_complete: number;
  predecessors: string | null; // comma-separated external_ids
  lag_days: number;
  dependency_type: string;     // FS/SS/FF/SF
};

export type ImportedSchedule = {
  source: "primavera_p6" | "ms_project_xml";
  project_name: string | null;
  tasks: ImportedTask[];
  warnings: string[];
  sourceTimezone: string;
  targetTimezone: string;
};

export type ImportOptions = {
  sourceTimezone?: string;   // IANA — timezone the file's wall-clock dates were authored in
  targetTimezone?: string;   // IANA — country/project timezone dates should land on
};

const makeToISO = (sourceTz: string, targetTz: string) => (v: string | null | undefined): string | null => {
  if (!v) return null;
  const s = v.trim();
  if (!s) return null;
  // If timezones match (or both UTC), avoid the conversion round-trip and keep the calendar date literal.
  if (sourceTz === targetTz) {
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
  }
  return convertDate(s, sourceTz, targetTz);
};

const daysBetween = (a: string | null, b: string | null): number | null => {
  if (!a || !b) return null;
  const d = (new Date(b).getTime() - new Date(a).getTime()) / 86_400_000;
  return d >= 0 ? Math.round(d) + 1 : null;
};

// ============================================================================
// Primavera P6 XER (tab-delimited text)
// ============================================================================
export function parseXer(text: string, opts: ImportOptions = {}): ImportedSchedule {
  const sourceTimezone = opts.sourceTimezone ?? "UTC";
  const targetTimezone = opts.targetTimezone ?? "UTC";
  const toISO = makeToISO(sourceTimezone, targetTimezone);
  const warnings: string[] = [];
  const lines = text.split(/\r?\n/);
  let section = "";
  let headers: string[] = [];
  const tables: Record<string, Array<Record<string, string>>> = {};

  for (const line of lines) {
    if (!line) continue;
    const cols = line.split("\t");
    const tag = cols[0];
    if (tag === "%T") {
      section = cols[1];
      tables[section] = [];
      headers = [];
    } else if (tag === "%F") {
      headers = cols.slice(1);
    } else if (tag === "%R" && section && headers.length) {
      const row: Record<string, string> = {};
      const vals = cols.slice(1);
      headers.forEach((h, i) => (row[h] = vals[i] ?? ""));
      tables[section].push(row);
    }
  }

  const projectRow = tables.PROJECT?.[0];
  const projectName = projectRow?.proj_short_name || projectRow?.proj_id || null;

  const wbsMap = new Map<string, string>();
  for (const w of tables.PROJWBS ?? []) wbsMap.set(w.wbs_id, w.wbs_short_name || w.wbs_name || "");

  const taskById = new Map<string, ImportedTask>();
  for (const t of tables.TASK ?? []) {
    const start = toISO(t.act_start_date || t.target_start_date || t.early_start_date);
    const end = toISO(t.act_end_date || t.target_end_date || t.early_end_date);
    const dur = t.target_drtn_hr_cnt ? Math.round(Number(t.target_drtn_hr_cnt) / 8) : daysBetween(start, end);
    taskById.set(t.task_id, {
      external_id: t.task_code || t.task_id,
      name: t.task_name || t.task_code || "Task",
      wbs: wbsMap.get(t.wbs_id) ?? null,
      start_date: start,
      end_date: end,
      duration_days: dur,
      percent_complete: Number(t.phys_complete_pct || t.act_work_qty || 0) || 0,
      predecessors: null,
      lag_days: 0,
      dependency_type: "FS",
    });
  }

  // TASKPRED — link predecessors
  const predsByTask = new Map<string, { code: string; type: string; lag: number }[]>();
  for (const p of tables.TASKPRED ?? []) {
    const succ = taskById.get(p.task_id);
    const pred = taskById.get(p.pred_task_id);
    if (!succ || !pred) continue;
    const type = (p.pred_type || "PR_FS").replace("PR_", "");
    const lag = p.lag_hr_cnt ? Math.round(Number(p.lag_hr_cnt) / 8) : 0;
    const arr = predsByTask.get(p.task_id) ?? [];
    arr.push({ code: pred.external_id, type, lag });
    predsByTask.set(p.task_id, arr);
  }
  for (const [taskId, preds] of predsByTask) {
    const t = taskById.get(taskId)!;
    t.predecessors = preds.map((p) => p.code).join(",");
    t.lag_days = preds[0]?.lag ?? 0;
    t.dependency_type = preds[0]?.type ?? "FS";
  }

  if (taskById.size === 0) warnings.push("No TASK rows found in XER file.");
  return { source: "primavera_p6", project_name: projectName, tasks: [...taskById.values()], warnings, sourceTimezone, targetTimezone };
}

// ============================================================================
// Microsoft Project XML (MSPDI)
// ============================================================================
export function parseMspdi(text: string, opts: ImportOptions = {}): ImportedSchedule {
  const sourceTimezone = opts.sourceTimezone ?? "UTC";
  const targetTimezone = opts.targetTimezone ?? "UTC";
  const toISO = makeToISO(sourceTimezone, targetTimezone);
  const warnings: string[] = [];
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("Invalid MS Project XML file.");

  const projectName = doc.querySelector("Project > Name")?.textContent?.trim() || null;
  const tasksXml = Array.from(doc.querySelectorAll("Project > Tasks > Task"));
  const get = (el: Element, tag: string) => el.querySelector(`:scope > ${tag}`)?.textContent?.trim() ?? "";

  // MSPDI duration is ISO 8601 like "PT40H0M0S"
  const parseIsoDurationDays = (s: string): number | null => {
    if (!s) return null;
    const m = s.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
    if (!m) return null;
    const hours = Number(m[1] || 0) + Number(m[2] || 0) / 60;
    return Math.max(1, Math.round(hours / 8));
  };

  const uidToTask = new Map<string, ImportedTask>();
  const orderedUids: string[] = [];
  for (const t of tasksXml) {
    const uid = get(t, "UID");
    if (!uid || uid === "0") continue; // 0 = project summary
    if (get(t, "Summary") === "1") continue; // skip summary rows
    const start = toISO(get(t, "Start"));
    const end = toISO(get(t, "Finish"));
    const dur = parseIsoDurationDays(get(t, "Duration")) ?? daysBetween(start, end);
    uidToTask.set(uid, {
      external_id: get(t, "ID") || uid,
      name: get(t, "Name") || "Task",
      wbs: get(t, "WBS") || get(t, "OutlineNumber") || null,
      start_date: start,
      end_date: end,
      duration_days: dur,
      percent_complete: Number(get(t, "PercentComplete") || 0),
      predecessors: null,
      lag_days: 0,
      dependency_type: "FS",
    });
    orderedUids.push(uid);
  }

  const linkTypes = ["FF", "FS", "SF", "SS"]; // MSPDI Type index
  for (const t of tasksXml) {
    const uid = get(t, "UID");
    const task = uidToTask.get(uid);
    if (!task) continue;
    const links = Array.from(t.querySelectorAll(":scope > PredecessorLink"));
    if (!links.length) continue;
    const preds: string[] = [];
    let firstLag = 0;
    let firstType = "FS";
    for (const l of links) {
      const predUid = get(l, "PredecessorUID");
      const pred = uidToTask.get(predUid);
      if (!pred) continue;
      preds.push(pred.external_id);
      const typeIdx = Number(get(l, "Type") || 1);
      const lagMin = Number(get(l, "LinkLag") || 0); // in tenths of a minute
      if (preds.length === 1) {
        firstType = linkTypes[typeIdx] ?? "FS";
        firstLag = Math.round(lagMin / 10 / 60 / 8);
      }
    }
    task.predecessors = preds.join(",");
    task.lag_days = firstLag;
    task.dependency_type = firstType;
  }

  if (uidToTask.size === 0) warnings.push("No <Task> elements found in MSPDI file.");
  return { source: "ms_project_xml", project_name: projectName, tasks: [...uidToTask.values()], warnings, sourceTimezone, targetTimezone };
}

export async function parseScheduleFile(file: File, opts: ImportOptions = {}): Promise<ImportedSchedule> {
  const name = file.name.toLowerCase();
  const text = await file.text();
  if (name.endsWith(".xer")) return parseXer(text, opts);
  if (name.endsWith(".xml")) return parseMspdi(text, opts);
  if (name.endsWith(".mpp")) {
    throw new Error("Binary .mpp is not supported. In MS Project, use File → Save As → XML (.xml) and upload that instead.");
  }
  // Best-effort detection by content
  if (text.startsWith("ERMHDR")) return parseXer(text, opts);
  if (text.includes("<Project") && text.includes("xmlns")) return parseMspdi(text, opts);
  throw new Error("Unsupported file format. Upload a Primavera P6 .xer or MS Project MSPDI .xml file.");
}

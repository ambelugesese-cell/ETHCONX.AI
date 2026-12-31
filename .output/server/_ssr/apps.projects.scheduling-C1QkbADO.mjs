import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { Ct as ExternalLink, D as RefreshCw, Mt as Circle, Rt as Check, W as LoaderCircle, c as Upload, et as History, ht as FileUp, kt as CloudRain, m as Trash2, wt as Earth, zt as ChartNoAxesGantt } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { D as recalcCpm, E as listScheduleVersions, b as importScheduleTasks, c as deleteScheduleVersion, d as getGanttData, k as setCurrentScheduleVersion, w as listProjects } from "./projects.functions-CqXcLwQ4.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { n as RadioGroupIndicator, r as RadioGroupItem$1, t as RadioGroup$1 } from "../_libs/@radix-ui/react-radio-group+[...].mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { t as Checkbox } from "./checkbox-kt6FvQcE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.projects.scheduling-C1QkbADO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var H = (year, list) => list.map((d) => `${year}-${d}`);
var commonYears = [
	2024,
	2025,
	2026,
	2027
];
var expand = (map) => commonYears.flatMap((y) => H(y, map[String(y)] ?? map["default"] ?? []));
var COUNTRY_CALENDARS = [
	{
		code: "US",
		name: "United States",
		timezone: "America/New_York",
		workdays: "MTWTF__",
		hours_per_day: 8,
		holidays: expand({ default: [
			"01-01",
			"07-04",
			"11-11",
			"12-25"
		] })
	},
	{
		code: "GB",
		name: "United Kingdom",
		timezone: "Europe/London",
		workdays: "MTWTF__",
		hours_per_day: 7.5,
		holidays: expand({ default: [
			"01-01",
			"05-01",
			"12-25",
			"12-26"
		] })
	},
	{
		code: "FR",
		name: "France",
		timezone: "Europe/Paris",
		workdays: "MTWTF__",
		hours_per_day: 7,
		holidays: expand({ default: [
			"01-01",
			"05-01",
			"05-08",
			"07-14",
			"08-15",
			"11-01",
			"11-11",
			"12-25"
		] })
	},
	{
		code: "DE",
		name: "Germany",
		timezone: "Europe/Berlin",
		workdays: "MTWTF__",
		hours_per_day: 8,
		holidays: expand({ default: [
			"01-01",
			"05-01",
			"10-03",
			"12-25",
			"12-26"
		] })
	},
	{
		code: "AE",
		name: "United Arab Emirates",
		timezone: "Asia/Dubai",
		workdays: "MTWTF_S",
		hours_per_day: 8,
		holidays: expand({ default: [
			"01-01",
			"12-02",
			"12-03"
		] })
	},
	{
		code: "SA",
		name: "Saudi Arabia",
		timezone: "Asia/Riyadh",
		workdays: "_MTWTF_",
		hours_per_day: 8,
		holidays: expand({ default: ["09-23"] })
	},
	{
		code: "ZA",
		name: "South Africa",
		timezone: "Africa/Johannesburg",
		workdays: "MTWTF__",
		hours_per_day: 8,
		holidays: expand({ default: [
			"01-01",
			"03-21",
			"04-27",
			"05-01",
			"06-16",
			"08-09",
			"09-24",
			"12-16",
			"12-25",
			"12-26"
		] })
	},
	{
		code: "NG",
		name: "Nigeria",
		timezone: "Africa/Lagos",
		workdays: "MTWTF__",
		hours_per_day: 8,
		holidays: expand({ default: [
			"01-01",
			"05-01",
			"05-27",
			"06-12",
			"10-01",
			"12-25",
			"12-26"
		] })
	},
	{
		code: "KE",
		name: "Kenya",
		timezone: "Africa/Nairobi",
		workdays: "MTWTF__",
		hours_per_day: 8,
		holidays: expand({ default: [
			"01-01",
			"05-01",
			"06-01",
			"10-20",
			"12-12",
			"12-25",
			"12-26"
		] })
	},
	{
		code: "EG",
		name: "Egypt",
		timezone: "Africa/Cairo",
		workdays: "_MTWTF_",
		hours_per_day: 8,
		holidays: expand({ default: [
			"01-07",
			"01-25",
			"04-25",
			"05-01",
			"07-23",
			"10-06"
		] })
	},
	{
		code: "MA",
		name: "Morocco",
		timezone: "Africa/Casablanca",
		workdays: "MTWTF__",
		hours_per_day: 8,
		holidays: expand({ default: [
			"01-01",
			"01-11",
			"05-01",
			"07-30",
			"08-14",
			"08-20",
			"08-21",
			"11-06",
			"11-18"
		] })
	},
	{
		code: "BR",
		name: "Brazil",
		timezone: "America/Sao_Paulo",
		workdays: "MTWTF__",
		hours_per_day: 8,
		holidays: expand({ default: [
			"01-01",
			"04-21",
			"05-01",
			"09-07",
			"10-12",
			"11-02",
			"11-15",
			"12-25"
		] })
	},
	{
		code: "IN",
		name: "India",
		timezone: "Asia/Kolkata",
		workdays: "MTWTF_S",
		hours_per_day: 8,
		holidays: expand({ default: [
			"01-26",
			"08-15",
			"10-02",
			"12-25"
		] })
	},
	{
		code: "CN",
		name: "China",
		timezone: "Asia/Shanghai",
		workdays: "MTWTF__",
		hours_per_day: 8,
		holidays: expand({ default: [
			"01-01",
			"05-01",
			"10-01",
			"10-02",
			"10-03"
		] })
	},
	{
		code: "JP",
		name: "Japan",
		timezone: "Asia/Tokyo",
		workdays: "MTWTF__",
		hours_per_day: 8,
		holidays: expand({ default: [
			"01-01",
			"02-11",
			"04-29",
			"05-03",
			"05-04",
			"05-05",
			"11-03",
			"11-23",
			"12-23"
		] })
	},
	{
		code: "AU",
		name: "Australia",
		timezone: "Australia/Sydney",
		workdays: "MTWTF__",
		hours_per_day: 7.6,
		holidays: expand({ default: [
			"01-01",
			"01-26",
			"04-25",
			"12-25",
			"12-26"
		] })
	},
	{
		code: "CA",
		name: "Canada",
		timezone: "America/Toronto",
		workdays: "MTWTF__",
		hours_per_day: 7.5,
		holidays: expand({ default: [
			"01-01",
			"07-01",
			"12-25",
			"12-26"
		] })
	}
];
var findCountry = (code) => COUNTRY_CALENDARS.find((c) => c.code.toLowerCase() === (code ?? "").toLowerCase());
var COMMON_TIMEZONES = [
	"UTC",
	"Africa/Cairo",
	"Africa/Casablanca",
	"Africa/Johannesburg",
	"Africa/Lagos",
	"Africa/Nairobi",
	"America/New_York",
	"America/Chicago",
	"America/Los_Angeles",
	"America/Sao_Paulo",
	"America/Toronto",
	"Asia/Dubai",
	"Asia/Kolkata",
	"Asia/Riyadh",
	"Asia/Shanghai",
	"Asia/Singapore",
	"Asia/Tokyo",
	"Australia/Sydney",
	"Europe/Berlin",
	"Europe/London",
	"Europe/Paris",
	"Europe/Madrid",
	"Europe/Moscow"
];
var WORKDAY_LABELS = [
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat",
	"Sun"
];
var convertDate = (raw, sourceTz, targetTz) => {
	if (!raw) return null;
	const trimmed = raw.trim();
	if (!trimmed) return null;
	const utc = wallClockToUtc(/^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? `${trimmed}T00:00:00` : trimmed, sourceTz);
	if (!utc) return null;
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: targetTz,
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(utc);
};
function wallClockToUtc(isoLocal, tz) {
	const guess = /* @__PURE__ */ new Date(isoLocal + "Z");
	if (isNaN(guess.getTime())) return null;
	const asTz = new Date(guess.toLocaleString("en-US", { timeZone: tz }));
	const asUtc = new Date(guess.toLocaleString("en-US", { timeZone: "UTC" }));
	const offsetMs = asTz.getTime() - asUtc.getTime();
	return new Date(guess.getTime() - offsetMs);
}
var makeToISO = (sourceTz, targetTz) => (v) => {
	if (!v) return null;
	const s = v.trim();
	if (!s) return null;
	if (sourceTz === targetTz) {
		const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
		if (m) return `${m[1]}-${m[2]}-${m[3]}`;
		const d = new Date(s);
		return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
	}
	return convertDate(s, sourceTz, targetTz);
};
var daysBetween = (a, b) => {
	if (!a || !b) return null;
	const d = (new Date(b).getTime() - new Date(a).getTime()) / 864e5;
	return d >= 0 ? Math.round(d) + 1 : null;
};
function parseXer(text, opts = {}) {
	const sourceTimezone = opts.sourceTimezone ?? "UTC";
	const targetTimezone = opts.targetTimezone ?? "UTC";
	const toISO = makeToISO(sourceTimezone, targetTimezone);
	const warnings = [];
	const lines = text.split(/\r?\n/);
	let section = "";
	let headers = [];
	const tables = {};
	for (const line of lines) {
		if (!line) continue;
		const cols = line.split("	");
		const tag = cols[0];
		if (tag === "%T") {
			section = cols[1];
			tables[section] = [];
			headers = [];
		} else if (tag === "%F") headers = cols.slice(1);
		else if (tag === "%R" && section && headers.length) {
			const row = {};
			const vals = cols.slice(1);
			headers.forEach((h, i) => row[h] = vals[i] ?? "");
			tables[section].push(row);
		}
	}
	const projectRow = tables.PROJECT?.[0];
	const projectName = projectRow?.proj_short_name || projectRow?.proj_id || null;
	const wbsMap = /* @__PURE__ */ new Map();
	for (const w of tables.PROJWBS ?? []) wbsMap.set(w.wbs_id, w.wbs_short_name || w.wbs_name || "");
	const taskById = /* @__PURE__ */ new Map();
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
			dependency_type: "FS"
		});
	}
	const predsByTask = /* @__PURE__ */ new Map();
	for (const p of tables.TASKPRED ?? []) {
		const succ = taskById.get(p.task_id);
		const pred = taskById.get(p.pred_task_id);
		if (!succ || !pred) continue;
		const type = (p.pred_type || "PR_FS").replace("PR_", "");
		const lag = p.lag_hr_cnt ? Math.round(Number(p.lag_hr_cnt) / 8) : 0;
		const arr = predsByTask.get(p.task_id) ?? [];
		arr.push({
			code: pred.external_id,
			type,
			lag
		});
		predsByTask.set(p.task_id, arr);
	}
	for (const [taskId, preds] of predsByTask) {
		const t = taskById.get(taskId);
		t.predecessors = preds.map((p) => p.code).join(",");
		t.lag_days = preds[0]?.lag ?? 0;
		t.dependency_type = preds[0]?.type ?? "FS";
	}
	if (taskById.size === 0) warnings.push("No TASK rows found in XER file.");
	return {
		source: "primavera_p6",
		project_name: projectName,
		tasks: [...taskById.values()],
		warnings,
		sourceTimezone,
		targetTimezone
	};
}
function parseMspdi(text, opts = {}) {
	const sourceTimezone = opts.sourceTimezone ?? "UTC";
	const targetTimezone = opts.targetTimezone ?? "UTC";
	const toISO = makeToISO(sourceTimezone, targetTimezone);
	const warnings = [];
	const doc = new DOMParser().parseFromString(text, "application/xml");
	if (doc.querySelector("parsererror")) throw new Error("Invalid MS Project XML file.");
	const projectName = doc.querySelector("Project > Name")?.textContent?.trim() || null;
	const tasksXml = Array.from(doc.querySelectorAll("Project > Tasks > Task"));
	const get = (el, tag) => el.querySelector(`:scope > ${tag}`)?.textContent?.trim() ?? "";
	const parseIsoDurationDays = (s) => {
		if (!s) return null;
		const m = s.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
		if (!m) return null;
		const hours = Number(m[1] || 0) + Number(m[2] || 0) / 60;
		return Math.max(1, Math.round(hours / 8));
	};
	const uidToTask = /* @__PURE__ */ new Map();
	const orderedUids = [];
	for (const t of tasksXml) {
		const uid = get(t, "UID");
		if (!uid || uid === "0") continue;
		if (get(t, "Summary") === "1") continue;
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
			dependency_type: "FS"
		});
		orderedUids.push(uid);
	}
	const linkTypes = [
		"FF",
		"FS",
		"SF",
		"SS"
	];
	for (const t of tasksXml) {
		const uid = get(t, "UID");
		const task = uidToTask.get(uid);
		if (!task) continue;
		const links = Array.from(t.querySelectorAll(":scope > PredecessorLink"));
		if (!links.length) continue;
		const preds = [];
		let firstLag = 0;
		let firstType = "FS";
		for (const l of links) {
			const predUid = get(l, "PredecessorUID");
			const pred = uidToTask.get(predUid);
			if (!pred) continue;
			preds.push(pred.external_id);
			const typeIdx = Number(get(l, "Type") || 1);
			const lagMin = Number(get(l, "LinkLag") || 0);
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
	return {
		source: "ms_project_xml",
		project_name: projectName,
		tasks: [...uidToTask.values()],
		warnings,
		sourceTimezone,
		targetTimezone
	};
}
async function parseScheduleFile(file, opts = {}) {
	const name = file.name.toLowerCase();
	const text = await file.text();
	if (name.endsWith(".xer")) return parseXer(text, opts);
	if (name.endsWith(".xml")) return parseMspdi(text, opts);
	if (name.endsWith(".mpp")) throw new Error("Binary .mpp is not supported. In MS Project, use File → Save As → XML (.xml) and upload that instead.");
	if (text.startsWith("ERMHDR")) return parseXer(text, opts);
	if (text.includes("<Project") && text.includes("xmlns")) return parseMspdi(text, opts);
	throw new Error("Unsupported file format. Upload a Primavera P6 .xer or MS Project MSPDI .xml file.");
}
var RadioGroup = import_react.forwardRef(({ className, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroup$1, {
		className: cn("grid gap-2", className),
		...props,
		ref
	});
});
RadioGroup.displayName = RadioGroup$1.displayName;
var RadioGroupItem = import_react.forwardRef(({ className, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem$1, {
		ref,
		className: cn("aspect-square h-4 w-4 rounded-full border border-primary text-primary shadow cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50", className),
		...props,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupIndicator, {
			className: "flex items-center justify-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "h-3.5 w-3.5 fill-primary" })
		})
	});
});
RadioGroupItem.displayName = RadioGroupItem$1.displayName;
function SchedulingPage() {
	const listFn = useServerFn(listProjects);
	const ganttFn = useServerFn(getGanttData);
	const recalcFn = useServerFn(recalcCpm);
	const importFn = useServerFn(importScheduleTasks);
	const listVersionsFn = useServerFn(listScheduleVersions);
	const setCurrentFn = useServerFn(setCurrentScheduleVersion);
	const deleteVersionFn = useServerFn(deleteScheduleVersion);
	const qc = useQueryClient();
	const [projectId, setProjectId] = (0, import_react.useState)();
	const [viewVersionId, setViewVersionId] = (0, import_react.useState)(null);
	const [importOpen, setImportOpen] = (0, import_react.useState)(false);
	const [parsed, setParsed] = (0, import_react.useState)(null);
	const [importMode, setImportMode] = (0, import_react.useState)("new_version");
	const [versionName, setVersionName] = (0, import_react.useState)("");
	const [versionNotes, setVersionNotes] = (0, import_react.useState)("");
	const [snapWorkdays, setSnapWorkdays] = (0, import_react.useState)(true);
	const [parsing, setParsing] = (0, import_react.useState)(false);
	const [pendingFile, setPendingFile] = (0, import_react.useState)(null);
	const fileRef = (0, import_react.useRef)(null);
	const [countryCode, setCountryCode] = (0, import_react.useState)("US");
	const [sourceTz, setSourceTz] = (0, import_react.useState)("UTC");
	const [targetTz, setTargetTz] = (0, import_react.useState)("America/New_York");
	const [workdays, setWorkdays] = (0, import_react.useState)("MTWTF__");
	const [hoursPerDay, setHoursPerDay] = (0, import_react.useState)(8);
	const [holidaysText, setHolidaysText] = (0, import_react.useState)("");
	const [calendarName, setCalendarName] = (0, import_react.useState)("Country calendar");
	const { data: projects = [] } = useQuery({
		queryKey: ["projects-all"],
		queryFn: () => listFn({ data: {} })
	});
	const { data: versions = [] } = useQuery({
		queryKey: ["schedule-versions", projectId],
		queryFn: () => listVersionsFn({ data: { projectId } }),
		enabled: !!projectId
	});
	const { data: gantt, isLoading } = useQuery({
		queryKey: [
			"gantt",
			projectId,
			viewVersionId
		],
		queryFn: () => ganttFn({ data: {
			projectId,
			versionId: viewVersionId
		} }),
		enabled: !!projectId
	});
	(0, import_react.useEffect)(() => {
		if (!projectId) return;
		const p = projects.find((x) => x.id === projectId);
		if (p?.country) applyCountry(p.country);
		setViewVersionId(null);
	}, [projectId, projects]);
	function applyCountry(code) {
		const c = findCountry(code) ?? COUNTRY_CALENDARS[0];
		setCountryCode(c.code);
		setTargetTz(c.timezone);
		setWorkdays(c.workdays);
		setHoursPerDay(c.hours_per_day);
		setHolidaysText(c.holidays.join("\n"));
		setCalendarName(`${c.name} — ${c.timezone}`);
	}
	const recalc = useMutation({
		mutationFn: () => recalcFn({ data: { projectId } }),
		onSuccess: (r) => {
			toast.success(`CPM recalculated — ${r.critical_count} critical tasks, finish ${r.project_finish ?? "n/a"}`);
			qc.invalidateQueries({ queryKey: ["gantt", projectId] });
		},
		onError: (e) => toast.error(e.message)
	});
	const parsedHolidays = (0, import_react.useMemo)(() => holidaysText.split(/[\s,]+/).map((s) => s.trim()).filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s)), [holidaysText]);
	const importMut = useMutation({
		mutationFn: () => importFn({ data: {
			projectId,
			source: parsed.source,
			mode: importMode,
			versionName: versionName.trim() || void 0,
			versionNotes: versionNotes.trim() || void 0,
			tasks: parsed.tasks,
			snap_to_workdays: snapWorkdays,
			calendar: {
				name: calendarName,
				country: countryCode,
				timezone: targetTz,
				workdays,
				hours_per_day: hoursPerDay,
				holidays: parsedHolidays
			}
		} }),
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
		onError: (e) => toast.error(e.message)
	});
	const activateMut = useMutation({
		mutationFn: (versionId) => setCurrentFn({ data: {
			projectId,
			versionId
		} }),
		onSuccess: (_r, versionId) => {
			toast.success("Version set as current");
			setViewVersionId(versionId);
			qc.invalidateQueries({ queryKey: ["schedule-versions", projectId] });
			qc.invalidateQueries({ queryKey: ["gantt", projectId] });
		},
		onError: (e) => toast.error(e.message)
	});
	const deleteMut = useMutation({
		mutationFn: (versionId) => deleteVersionFn({ data: {
			projectId,
			versionId
		} }),
		onSuccess: () => {
			toast.success("Version deleted");
			setViewVersionId(null);
			qc.invalidateQueries({ queryKey: ["schedule-versions", projectId] });
			qc.invalidateQueries({ queryKey: ["gantt", projectId] });
		},
		onError: (e) => toast.error(e.message)
	});
	async function handleFile(file) {
		setPendingFile(file);
		await reparse(file, sourceTz, targetTz);
	}
	async function reparse(file, srcTz, tgtTz) {
		setParsing(true);
		try {
			const p = await parseScheduleFile(file, {
				sourceTimezone: srcTz,
				targetTimezone: tgtTz
			});
			setParsed(p);
			if (p.warnings.length) toast.warning(p.warnings.join(" "));
		} catch (e) {
			toast.error(e.message);
			setParsed(null);
		} finally {
			setParsing(false);
		}
	}
	(0, import_react.useEffect)(() => {
		if (pendingFile) reparse(pendingFile, sourceTz, targetTz);
	}, [sourceTz, targetTz]);
	function toggleWorkday(idx) {
		const week = [
			"M",
			"T",
			"W",
			"T",
			"F",
			"S",
			"S"
		];
		const arr = workdays.split("");
		arr[idx] = arr[idx] === "_" ? week[idx] : "_";
		setWorkdays(arr.join(""));
	}
	const { minDate, maxDate, tasks, totalDays } = (0, import_react.useMemo)(() => {
		const t = gantt?.tasks ?? [];
		const minD = gantt?.minDate ? new Date(gantt.minDate) : null;
		const maxD = gantt?.maxDate ? new Date(gantt.maxDate) : null;
		return {
			minDate: minD,
			maxDate: maxD,
			tasks: t,
			totalDays: minD && maxD ? Math.max(1, Math.round((maxD.getTime() - minD.getTime()) / 864e5)) : 1
		};
	}, [gantt]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartNoAxesGantt, { className: "h-5 w-5" }), " Project Scheduling — CPM, Gantt & Calendars"]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "flex flex-wrap items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "min-w-64",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: projectId,
							onValueChange: setProjectId,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select a project…" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: projects.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
								value: p.id,
								children: [
									p.name,
									" · ",
									p.country
								]
							}, p.id)) })]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						disabled: !projectId || recalc.isPending,
						onClick: () => recalc.mutate(),
						children: [recalc.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-2 h-4 w-4" }), "Recalculate CPM"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						disabled: !projectId,
						onClick: () => setImportOpen(true),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileUp, { className: "mr-2 h-4 w-4" }), " Import P6 / MS Project"]
					}),
					projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/apps/projects/$projectId",
						params: { projectId },
						className: "ml-auto text-sm text-primary hover:underline inline-flex items-center gap-1",
						children: ["Open project ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3 w-3" })]
					})
				]
			})] }),
			!projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Pick a project to view its master schedule."
			}),
			projectId && isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-center py-8",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin" })
			}),
			projectId && gantt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 md:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
							label: "Tasks",
							value: tasks.length
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
							label: "Critical tasks",
							value: tasks.filter((t) => t.is_critical).length,
							tone: "danger"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
							label: "Start",
							value: minDate ? minDate.toISOString().slice(0, 10) : "—"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
							label: "Finish",
							value: maxDate ? maxDate.toISOString().slice(0, 10) : "—"
						})
					]
				}),
				versions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
					className: "pb-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "flex items-center gap-2 text-base",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-4 w-4" }),
							" Schedule versions",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								className: "ml-2",
								children: versions.length
							})
						]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "text-muted-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "text-left",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-1 pr-3",
										children: "#"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-1 pr-3",
										children: "Label"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-1 pr-3",
										children: "Source"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-1 pr-3",
										children: "Tasks"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-1 pr-3",
										children: "Imported"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-1 pr-3",
										children: "Status"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-1 pr-3 text-right",
										children: "Actions"
									})
								]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: versions.map((v) => {
							const active = (viewVersionId ?? versions.find((x) => x.is_current)?.id) === v.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: `border-t border-border ${active ? "bg-primary/5" : ""}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-1.5 pr-3 tabular-nums font-semibold",
										children: ["v", v.version_no]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-1.5 pr-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "truncate max-w-[280px]",
											title: v.name,
											children: v.name
										}), v.notes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-muted-foreground truncate max-w-[280px]",
											title: v.notes,
											children: v.notes
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-1.5 pr-3",
										children: v.source === "primavera_p6" ? "P6" : "MSP"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-1.5 pr-3 tabular-nums",
										children: v.task_count
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-1.5 pr-3",
										children: new Date(v.created_at).toISOString().slice(0, 10)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-1.5 pr-3",
										children: [v.is_current && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: "default",
											className: "mr-1",
											children: "Current"
										}), active && !v.is_current && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: "secondary",
											children: "Viewing"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-1.5 pr-3",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-end gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													onClick: () => setViewVersionId(v.id),
													disabled: active,
													children: "View"
												}),
												!v.is_current && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													size: "sm",
													variant: "outline",
													onClick: () => activateMut.mutate(v.id),
													disabled: activateMut.isPending,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3 w-3 mr-1" }), " Make current"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													className: "text-destructive",
													onClick: () => {
														if (confirm(`Delete v${v.version_no}? Its tasks will be removed.`)) deleteMut.mutate(v.id);
													},
													disabled: deleteMut.isPending,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3 w-3" })
												})
											]
										})
									})
								]
							}, v.id);
						}) })]
					})
				})] }),
				gantt.weather.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "flex items-center gap-2 text-base",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudRain, { className: "h-4 w-4" }), " Weather impacts"]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "flex flex-wrap gap-2 text-xs",
					children: gantt.weather.map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "outline",
						children: [
							w.event_date,
							" · ",
							w.condition,
							" · ",
							w.severity,
							" · +",
							w.impact_days,
							"d"
						]
					}, i))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Gantt (Early Start → Early Finish)"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-[720px] space-y-1",
						children: [tasks.map((t) => {
							const s = t.early_start ?? t.start_date;
							const e = t.early_finish ?? t.end_date;
							if (!s || !e || !minDate) return null;
							const offset = Math.max(0, (new Date(s).getTime() - minDate.getTime()) / 864e5);
							const dur = Math.max(1, (new Date(e).getTime() - new Date(s).getTime()) / 864e5);
							const leftPct = offset / totalDays * 100;
							const widthPct = Math.min(100 - leftPct, dur / totalDays * 100);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-[220px_1fr_60px] items-center gap-3 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "truncate",
										title: t.name,
										children: [t.wbs && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mr-1 text-muted-foreground",
											children: t.wbs
										}), t.name]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative h-5 rounded bg-muted/40",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `absolute inset-y-0 rounded ${t.is_critical ? "bg-destructive" : "bg-primary/70"}`,
											style: {
												left: `${leftPct}%`,
												width: `${widthPct}%`
											},
											title: `${s} → ${e}`
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "absolute inset-y-0 rounded bg-emerald-500/70",
											style: {
												left: `${leftPct}%`,
												width: `${widthPct * Number(t.percent_complete ?? 0) / 100}%`
											}
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-right tabular-nums text-muted-foreground",
										children: [Number(t.percent_complete ?? 0), "%"]
									})
								]
							}, t.id);
						}), tasks.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "No schedule tasks yet."
						})]
					})
				})] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: importOpen,
				onOpenChange: (o) => {
					setImportOpen(o);
					if (!o) {
						setParsed(null);
						setPendingFile(null);
					}
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-3xl max-h-[90vh] overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "h-4 w-4" }), " Import schedule"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
							"Upload a Primavera P6 ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: ".xer" }),
							" or Microsoft Project ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: ".xml" }),
							" (MSPDI) export, then map the country calendar and time zone so dates align with the destination."
						] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: fileRef,
									type: "file",
									accept: ".xer,.xml",
									className: "block w-full text-sm file:mr-3 file:rounded file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-primary-foreground hover:file:bg-primary/90",
									onChange: (e) => {
										const f = e.target.files?.[0];
										if (f) handleFile(f);
									}
								}),
								parsing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-sm text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), " Parsing…"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded border border-border bg-muted/20 p-3 space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-sm font-semibold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Earth, { className: "h-4 w-4" }), " Country calendar & time zone"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid gap-3 md:grid-cols-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs",
														children: "Country"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
														value: countryCode,
														onValueChange: applyCountry,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
															className: "h-9",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: COUNTRY_CALENDARS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
															value: c.code,
															children: c.name
														}, c.code)) })]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs",
														children: "Source file time zone"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
														value: sourceTz,
														onValueChange: setSourceTz,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
															className: "h-9",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: COMMON_TIMEZONES.map((tz) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
															value: tz,
															children: tz
														}, tz)) })]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
														className: "text-xs",
														children: "Project time zone"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
														value: targetTz,
														onValueChange: setTargetTz,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
															className: "h-9",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: COMMON_TIMEZONES.map((tz) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
															value: tz,
															children: tz
														}, tz)) })]
													})]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-xs",
												children: "Working days"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap gap-1",
												children: WORKDAY_LABELS.map((lbl, i) => {
													return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => toggleWorkday(i),
														className: `rounded border px-2 py-1 text-xs ${workdays[i] !== "_" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground"}`,
														children: lbl
													}, i);
												})
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid gap-3 md:grid-cols-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													className: "text-xs",
													children: "Hours per day"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													type: "number",
													min: 1,
													max: 24,
													step: .5,
													value: hoursPerDay,
													onChange: (e) => setHoursPerDay(Number(e.target.value) || 8),
													className: "h-9"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "md:col-span-2 space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													className: "text-xs",
													children: "Calendar name"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: calendarName,
													onChange: (e) => setCalendarName(e.target.value),
													className: "h-9"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
											className: "text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
												className: "cursor-pointer text-muted-foreground",
												children: [
													"Public holidays (",
													parsedHolidays.length,
													")"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
												value: holidaysText,
												onChange: (e) => setHolidaysText(e.target.value),
												rows: 5,
												className: "mt-2 w-full rounded border border-input bg-background p-2 font-mono text-xs",
												placeholder: "YYYY-MM-DD, one per line"
											})]
										})
									]
								}),
								parsed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded border border-border bg-muted/30 p-3 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mb-2 flex items-center gap-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
													variant: "outline",
													children: parsed.source === "primavera_p6" ? "Primavera P6" : "MS Project XML"
												}),
												parsed.project_name && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-muted-foreground",
													children: parsed.project_name
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
													variant: "secondary",
													className: "ml-auto",
													children: [
														parsed.sourceTimezone,
														" → ",
														parsed.targetTimezone
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-3 gap-3 text-xs",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
													label: "Tasks",
													value: parsed.tasks.length
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
													label: "With dates",
													value: parsed.tasks.filter((t) => t.start_date && t.end_date).length
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
													label: "With predecessors",
													value: parsed.tasks.filter((t) => t.predecessors).length
												})
											]
										}),
										parsed.tasks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 rounded bg-background/60 p-2 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "mb-1 text-muted-foreground",
												children: "First task after conversion"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "font-mono",
												children: [
													parsed.tasks[0].name,
													" · ",
													parsed.tasks[0].start_date ?? "—",
													" → ",
													parsed.tasks[0].end_date ?? "—"
												]
											})]
										}),
										parsed.warnings.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-2 text-xs text-amber-600",
											children: parsed.warnings.join(" ")
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded border border-border bg-muted/20 p-3 space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-sm font-semibold",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "h-4 w-4" }), " Version handling"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(RadioGroup, {
											value: importMode,
											onValueChange: (v) => setImportMode(v),
											className: "space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-start gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
														value: "new_version",
														id: "m-new",
														className: "mt-1"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
														htmlFor: "m-new",
														className: "cursor-pointer text-sm font-normal",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "font-semibold",
																children: "New version"
															}),
															" — keep prior versions and their mappings; make this one current",
															versions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "ml-2 text-xs text-muted-foreground",
																children: [
																	"(next: v",
																	Math.max(...versions.map((v) => v.version_no)) + 1,
																	")"
																]
															})
														]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-start gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
														value: "update_current",
														id: "m-upd",
														className: "mt-1",
														disabled: versions.length === 0
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
														htmlFor: "m-upd",
														className: `cursor-pointer text-sm font-normal ${versions.length === 0 ? "text-muted-foreground" : ""}`,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-semibold",
															children: "Update current version"
														}), " — overwrite the active version's tasks in place (keeps version number)"]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-start gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
														value: "replace_all",
														id: "m-rep",
														className: "mt-1"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
														htmlFor: "m-rep",
														className: "cursor-pointer text-sm font-normal text-destructive",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-semibold",
															children: "Replace all"
														}), " — delete every prior version and start over at v1"]
													})]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid gap-2 md:grid-cols-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													className: "text-xs",
													children: "Version label (optional)"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: versionName,
													onChange: (e) => setVersionName(e.target.value),
													placeholder: "e.g. Baseline v3 — Q3 update",
													className: "h-9"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
													className: "text-xs",
													children: "Notes (optional)"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													value: versionNotes,
													onChange: (e) => setVersionNotes(e.target.value),
													placeholder: "Change summary…",
													className: "h-9"
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
												id: "snap",
												checked: snapWorkdays,
												onCheckedChange: (v) => setSnapWorkdays(!!v)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												htmlFor: "snap",
												className: "text-sm cursor-pointer",
												children: "Snap start/end dates to the nearest working day (skip weekends & holidays)"
											})]
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: () => setImportOpen(false),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							disabled: !parsed || !projectId || importMut.isPending,
							onClick: () => importMut.mutate(),
							children: [
								importMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "mr-2 h-4 w-4" }),
								"Import ",
								parsed ? `${parsed.tasks.length} tasks` : ""
							]
						})] })
					]
				})
			})
		]
	});
}
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "text-muted-foreground",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "font-semibold tabular-nums",
		children: value
	})] });
}
function StatCard({ label, value, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: `mt-1 font-display text-2xl font-bold ${tone === "danger" ? "text-destructive" : ""}`,
			children: value
		})]
	}) });
}
//#endregion
export { SchedulingPage as component };

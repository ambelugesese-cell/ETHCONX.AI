import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as DashboardShell } from "./DashboardShell-CPWKc6JD.mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { A as Plus, B as MapPin, Bt as ChartLine, C as Search, D as RefreshCw, G as ListChecks, L as NotebookPen, Rt as Check, S as Send, Tt as Download, Vt as ChartColumn, W as LoaderCircle, Zt as ArrowLeft, d as TriangleAlert, g as Sparkles, i as WifiOff, jt as ClipboardCheck, m as Trash2, nt as HardHat, r as Wifi, s as UsersRound, t as X, u as Truck, y as ShieldCheck } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as demoServerFn } from "./demo-fn-BZXVU2-Y.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { a as enumType, c as objectType, d as unknownType, l as recordType, n as arrayType, r as booleanType, s as numberType, u as stringType } from "../_libs/zod.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-CCJRliUM.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, s as DialogTrigger, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import process from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.site-DOURI5U1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var requireSupabaseAuth = void 0;
var siteTableSchema = enumType([
	"site_diaries",
	"site_progress_reports",
	"site_workers",
	"site_attendance",
	"site_equipment",
	"site_equipment_logs",
	"site_safety_inspections",
	"site_safety_findings",
	"site_incidents",
	"site_quality_inspections",
	"site_punch_items"
]);
var listSiteProjects = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
	const { data, error } = await context.supabase.from("projects").select("id, name, code, country, currency, status, latitude, longitude").order("name");
	if (error) throw error;
	return data ?? [];
});
var getSiteSummary = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { data: rows, error } = await context.supabase.rpc("site_project_summary", { _project_id: data.projectId });
	if (error) throw error;
	const r = (Array.isArray(rows) ? rows[0] : rows) ?? {};
	return {
		diaries_total: r.diaries_total ?? 0,
		diaries_pending: r.diaries_pending ?? 0,
		progress_today: r.progress_today ?? 0,
		workers_total: r.workers_total ?? 0,
		present_today: r.present_today ?? 0,
		equipment_total: r.equipment_total ?? 0,
		equipment_active: r.equipment_active ?? 0,
		utilization_pct: r.utilization_pct ?? 0,
		safety_findings_open: r.safety_findings_open ?? 0,
		safety_findings_overdue: r.safety_findings_overdue ?? 0,
		incidents_open: r.incidents_open ?? 0,
		incidents_30d: r.incidents_30d ?? 0,
		quality_failed: r.quality_failed ?? 0,
		punch_open: r.punch_open ?? 0,
		punch_overdue: r.punch_overdue ?? 0
	};
});
var getSiteAnalytics = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	days: numberType().int().min(7).max(180).optional()
}).parse(d)).handler(async ({ data, context }) => {
	const days = data.days ?? 30;
	const since = (/* @__PURE__ */ new Date(Date.now() - days * 864e5)).toISOString().slice(0, 10);
	const sb = context.supabase;
	const [progress, attendance, equip, punch, findings, incidents, quality] = await Promise.all([
		sb.from("site_progress_reports").select("report_date, planned_qty, actual_qty, percent_complete, delay_hours").eq("project_id", data.projectId).gte("report_date", since).order("report_date"),
		sb.from("site_attendance").select("attendance_date, hours_worked, overtime_hours, absent").eq("project_id", data.projectId).gte("attendance_date", since),
		sb.from("site_equipment_logs").select("log_date, operating_hours, idle_hours, downtime_hours, fuel_litres").eq("project_id", data.projectId).gte("log_date", since),
		sb.from("site_punch_items").select("status, priority, discipline, due_date").eq("project_id", data.projectId),
		sb.from("site_safety_findings").select("status, severity, due_date").eq("project_id", data.projectId),
		sb.from("site_incidents").select("incident_type, severity, occurred_at, lost_time_hours, status").eq("project_id", data.projectId),
		sb.from("site_quality_inspections").select("result, discipline, contractor").eq("project_id", data.projectId)
	]);
	const byDay = /* @__PURE__ */ new Map();
	const touch = (d) => {
		if (!byDay.has(d)) byDay.set(d, {
			date: d,
			planned: 0,
			actual: 0,
			percent: 0,
			n: 0,
			labor: 0,
			op: 0,
			idle: 0
		});
		return byDay.get(d);
	};
	for (const p of progress.data ?? []) {
		const e = touch(String(p.report_date));
		e.planned += Number(p.planned_qty ?? 0);
		e.actual += Number(p.actual_qty ?? 0);
		e.percent += Number(p.percent_complete ?? 0);
		e.n += 1;
	}
	for (const a of attendance.data ?? []) touch(String(a.attendance_date)).labor += Number(a.hours_worked ?? 0) + Number(a.overtime_hours ?? 0);
	for (const l of equip.data ?? []) {
		const e = touch(String(l.log_date));
		e.op += Number(l.operating_hours ?? 0);
		e.idle += Number(l.idle_hours ?? 0) + Number(l.downtime_hours ?? 0);
	}
	const series = [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date)).map((d) => ({
		date: d.date,
		planned: Math.round(d.planned * 100) / 100,
		actual: Math.round(d.actual * 100) / 100,
		avg_percent: d.n ? Math.round(d.percent / d.n * 10) / 10 : 0,
		labor_hours: Math.round(d.labor * 10) / 10,
		equipment_utilization: d.op + d.idle > 0 ? Math.round(d.op / (d.op + d.idle) * 1e3) / 10 : 0
	}));
	const count = (rows, key) => {
		const m = {};
		for (const r of rows) {
			const k = String(r[key] ?? "unspecified");
			m[k] = (m[k] ?? 0) + 1;
		}
		return m;
	};
	const totalLabor = (attendance.data ?? []).reduce((s, a) => s + Number(a.hours_worked ?? 0) + Number(a.overtime_hours ?? 0), 0);
	const absent = (attendance.data ?? []).filter((a) => a.absent).length;
	const fuel = (equip.data ?? []).reduce((s, l) => s + Number(l.fuel_litres ?? 0), 0);
	const opHours = (equip.data ?? []).reduce((s, l) => s + Number(l.operating_hours ?? 0), 0);
	const incidentRows = incidents.data ?? [];
	const lostTime = incidentRows.reduce((s, i) => s + Number(i.lost_time_hours ?? 0), 0);
	const nearMiss = incidentRows.filter((i) => i.incident_type === "near_miss").length;
	const qualityRows = quality.data ?? [];
	const failed = qualityRows.filter((q) => q.result === "fail").length;
	return {
		days,
		series,
		labor: {
			total_hours: Math.round(totalLabor * 10) / 10,
			absent_records: absent,
			attendance_records: (attendance.data ?? []).length
		},
		equipment: {
			fuel_litres: Math.round(fuel * 10) / 10,
			operating_hours: Math.round(opHours * 10) / 10,
			fuel_per_hour: opHours > 0 ? Math.round(fuel / opHours * 100) / 100 : 0
		},
		punch_by_status: count(punch.data ?? [], "status"),
		punch_by_discipline: count(punch.data ?? [], "discipline"),
		findings_by_severity: count(findings.data ?? [], "severity"),
		incidents_by_type: count(incidentRows, "incident_type"),
		safety: {
			lost_time_hours: Math.round(lostTime * 10) / 10,
			near_miss: nearMiss,
			total_incidents: incidentRows.length,
			frequency_per_100k_hours: totalLabor > 0 ? Math.round(incidentRows.length / totalLabor * 1e5 * 100) / 100 : 0
		},
		quality: {
			total: qualityRows.length,
			failed,
			pass_rate_pct: qualityRows.length ? Math.round((qualityRows.length - failed) / qualityRows.length * 1e3) / 10 : 0
		}
	};
});
var listSiteRecords = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	table: siteTableSchema,
	search: stringType().max(120).optional(),
	status: stringType().max(60).optional(),
	limit: numberType().int().positive().max(500).optional()
}).parse(d)).handler(async ({ data, context }) => {
	let q = context.supabase.from(data.table).select("*").eq("project_id", data.projectId);
	if (data.status) q = q.eq("status", data.status);
	if (data.search) {
		const list = ({
			site_diaries: "activities,location,weather",
			site_progress_reports: "activity,remarks,responsible_party",
			site_workers: "full_name,trade,employer,employee_no",
			site_attendance: "work_zone,activity",
			site_equipment: "name,equipment_no,equipment_type,owner,operator",
			site_equipment_logs: "operator,breakdown,remarks",
			site_safety_inspections: "title,inspector,contractor,location",
			site_safety_findings: "finding,responsible_person,category",
			site_incidents: "description,location,incident_no,responsible_org",
			site_quality_inspections: "title,inspector,contractor,specification_ref",
			site_punch_items: "title,description,location,responsible_contractor,punch_no"
		}[data.table] ?? "").split(",").filter(Boolean);
		if (list.length) q = q.or(list.map((c) => `${c}.ilike.%${data.search}%`).join(","));
	}
	const { data: rows, error } = await q.order("created_at", { ascending: false }).limit(data.limit ?? 200);
	if (error) throw error;
	return rows ?? [];
});
async function crossModuleSync(sb, table, projectId, row) {
	if (table === "site_safety_findings" && row.severity === "critical") await sb.from("risks").insert({
		project_id: projectId,
		title: `Safety finding: ${String(row.finding ?? "").slice(0, 120)}`,
		category: "safety",
		probability: 4,
		impact: 5,
		score: 20,
		status: "open",
		mitigation: String(row.corrective_action ?? "")
	});
	if (table === "site_incidents" && [
		"accident",
		"fatality",
		"environmental"
	].includes(String(row.incident_type))) await sb.from("safety_incidents").insert({
		project_id: projectId,
		title: `${String(row.incident_type).replace(/_/g, " ")} — ${String(row.location ?? "site")}`,
		description: String(row.description ?? ""),
		severity: row.severity ?? "medium",
		incident_date: String(row.occurred_at ?? (/* @__PURE__ */ new Date()).toISOString()).slice(0, 10),
		status: "open"
	});
	if (table === "site_quality_inspections" && row.result === "fail") await sb.from("ncrs").insert({
		project_id: projectId,
		title: `NCR — ${String(row.title ?? "quality failure")}`,
		description: `Spec ${String(row.specification_ref ?? "n/a")}. ${String(row.test_results ?? "")}`,
		severity: "high",
		status: "open"
	});
	if (table === "site_progress_reports" && row.task_id && row.cumulative_percent != null) await sb.from("schedule_tasks").update({ percent_complete: Number(row.cumulative_percent) }).eq("id", row.task_id);
}
var upsertSiteRecord = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	table: siteTableSchema,
	payload: recordType(stringType(), unknownType()),
	id: stringType().uuid().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const sb = context.supabase;
	const payload = {
		...data.payload,
		project_id: data.projectId
	};
	let row;
	if (data.id) {
		const r = await sb.from(data.table).update(payload).eq("id", data.id).select().single();
		if (r.error) throw r.error;
		row = r.data;
	} else {
		const r = await sb.from(data.table).insert(payload).select().single();
		if (r.error) throw r.error;
		row = r.data;
	}
	await crossModuleSync(sb, data.table, data.projectId, {
		...row ?? {},
		...payload
	});
	return row;
});
var deleteSiteRecord = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: siteTableSchema,
	id: stringType().uuid()
}).parse(d)).handler(async ({ data, context }) => {
	const { error } = await context.supabase.from(data.table).delete().eq("id", data.id);
	if (error) throw error;
	return { ok: true };
});
var APPROVABLE = [
	"site_diaries",
	"site_progress_reports",
	"site_safety_inspections",
	"site_quality_inspections"
];
var transitionSiteRecord = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: enumType(APPROVABLE),
	id: stringType().uuid(),
	action: enumType([
		"submit",
		"approve",
		"reject"
	]),
	reason: stringType().max(500).optional()
}).parse(d)).handler(async ({ data, context }) => {
	const sb = context.supabase;
	const patch = data.action === "submit" ? { status: "submitted" } : data.action === "approve" ? {
		status: "approved",
		approved_by: context.userId,
		approved_at: (/* @__PURE__ */ new Date()).toISOString()
	} : {
		status: "rejected",
		approved_by: context.userId,
		approved_at: (/* @__PURE__ */ new Date()).toISOString()
	};
	if (data.action === "reject" && data.table === "site_diaries") patch.rejection_reason = data.reason ?? null;
	const { data: row, error } = await sb.from(data.table).update(patch).eq("id", data.id).select().single();
	if (error) throw error;
	return row;
});
var setPunchStatus = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	id: stringType().uuid(),
	status: enumType([
		"open",
		"assigned",
		"in_progress",
		"ready_for_inspection",
		"rejected",
		"completed",
		"closed"
	]),
	verifiedBy: stringType().max(120).optional()
}).parse(d)).handler(async ({ data, context }) => {
	const sb = context.supabase;
	const patch = { status: data.status };
	if (data.status === "completed" || data.status === "closed") {
		patch.verified_by = data.verifiedBy ?? null;
		patch.verified_at = (/* @__PURE__ */ new Date()).toISOString();
		if (data.status === "closed") patch.closed_at = (/* @__PURE__ */ new Date()).toISOString();
	}
	const { data: row, error } = await sb.from("site_punch_items").update(patch).eq("id", data.id).select().single();
	if (error) throw error;
	return row;
});
var workforceCheck = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	workerId: stringType().uuid(),
	direction: enumType(["in", "out"]),
	latitude: numberType().min(-90).max(90).optional(),
	longitude: numberType().min(-180).max(180).optional(),
	workZone: stringType().max(120).optional(),
	activity: stringType().max(200).optional(),
	shift: stringType().max(60).optional(),
	clientUuid: stringType().max(64).optional(),
	capturedOffline: booleanType().optional(),
	timestamp: stringType().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const sb = context.supabase;
	const when = data.timestamp ? new Date(data.timestamp) : /* @__PURE__ */ new Date();
	const day = when.toISOString().slice(0, 10);
	let inside = null;
	if (data.latitude != null && data.longitude != null) {
		const { data: project } = await sb.from("projects").select("latitude, longitude").eq("id", data.projectId).maybeSingle();
		const plat = Number(project?.latitude), plng = Number(project?.longitude);
		if (Number.isFinite(plat) && Number.isFinite(plng)) {
			const R = 6371;
			const toRad = (v) => v * Math.PI / 180;
			const dLat = toRad(data.latitude - plat), dLng = toRad(data.longitude - plng);
			const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(plat)) * Math.cos(toRad(data.latitude)) * Math.sin(dLng / 2) ** 2;
			inside = 2 * R * Math.asin(Math.sqrt(a)) <= 2;
		}
	}
	const { data: existing } = await sb.from("site_attendance").select("*").eq("project_id", data.projectId).eq("worker_id", data.workerId).eq("attendance_date", day).maybeSingle();
	if (data.direction === "in") {
		const patch = {
			project_id: data.projectId,
			worker_id: data.workerId,
			attendance_date: day,
			check_in: when.toISOString(),
			shift: data.shift ?? null,
			work_zone: data.workZone ?? null,
			activity: data.activity ?? null,
			in_latitude: data.latitude ?? null,
			in_longitude: data.longitude ?? null,
			inside_geofence: inside,
			absent: false,
			captured_offline: data.capturedOffline ?? false,
			client_uuid: data.clientUuid ?? null
		};
		if (existing?.id) {
			const { data: row, error } = await sb.from("site_attendance").update(patch).eq("id", existing.id).select().single();
			if (error) throw error;
			return row;
		}
		const { data: row, error } = await sb.from("site_attendance").insert(patch).select().single();
		if (error) throw error;
		return row;
	}
	if (!existing?.id) throw new Error("No check-in found for today — check in first.");
	const start = existing.check_in ? new Date(String(existing.check_in)).getTime() : when.getTime();
	const hours = Math.max(0, Math.round((when.getTime() - start) / 36e5 * 100) / 100);
	const { data: row, error } = await sb.from("site_attendance").update({
		check_out: when.toISOString(),
		out_latitude: data.latitude ?? null,
		out_longitude: data.longitude ?? null,
		hours_worked: Math.min(hours, 8),
		overtime_hours: Math.max(0, hours - 8),
		inside_geofence: inside ?? existing.inside_geofence
	}).eq("id", existing.id).select().single();
	if (error) throw error;
	return row;
});
var listWorkforceMap = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	date: stringType().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const sb = context.supabase;
	const day = data.date ?? (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const { data: rows, error } = await sb.from("site_attendance").select("*, site_workers(full_name, trade, employer)").eq("project_id", data.projectId).eq("attendance_date", day).order("check_in", { ascending: false });
	if (error) throw error;
	return rows ?? [];
});
var syncItemSchema = objectType({
	clientUuid: stringType().min(1).max(64),
	table: siteTableSchema,
	payload: recordType(stringType(), unknownType()),
	capturedAt: stringType().optional()
});
var pushOfflineQueue = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	items: arrayType(syncItemSchema).max(100)
}).parse(d)).handler(async ({ data, context }) => {
	const sb = context.supabase;
	const results = [];
	for (const item of data.items) {
		try {
			const { data: dup } = await sb.from(item.table).select("id").eq("project_id", data.projectId).eq("client_uuid", item.clientUuid).maybeSingle();
			if (dup?.id) results.push({
				clientUuid: item.clientUuid,
				state: "conflict",
				id: dup.id,
				message: "Already synced on server"
			});
			else {
				const { data: row, error } = await sb.from(item.table).insert({
					...item.payload,
					project_id: data.projectId,
					client_uuid: item.clientUuid,
					captured_offline: true
				}).select("id").single();
				if (error) throw error;
				results.push({
					clientUuid: item.clientUuid,
					state: "synced",
					id: row.id
				});
				await crossModuleSync(sb, item.table, data.projectId, item.payload);
			}
		} catch (e) {
			results.push({
				clientUuid: item.clientUuid,
				state: "failed",
				message: e instanceof Error ? e.message : "Sync failed"
			});
		}
		const last = results[results.length - 1];
		await sb.from("site_sync_log").upsert({
			project_id: data.projectId,
			entity: item.table,
			client_uuid: item.clientUuid,
			record_id: last.id ?? null,
			state: last.state,
			message: last.message ?? null,
			captured_at: item.capturedAt ?? null,
			synced_at: (/* @__PURE__ */ new Date()).toISOString(),
			user_id: context.userId
		}, { onConflict: "user_id,entity,client_uuid" });
	}
	return {
		results,
		synced: results.filter((r) => r.state === "synced").length
	};
});
var listSyncLog = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { data: rows, error } = await context.supabase.from("site_sync_log").select("*").eq("project_id", data.projectId).order("synced_at", { ascending: false }).limit(100);
	if (error) throw error;
	return rows ?? [];
});
var askSiteAi = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	prompt: stringType().min(3).max(2e3),
	persona: enumType([
		"supervisor",
		"safety",
		"quality",
		"productivity"
	]).optional()
}).parse(d)).handler(async ({ data, context }) => {
	const apiKey = process.env["LOVABLE_API_KEY"];
	if (!apiKey) throw new Error("AI gateway not configured");
	const sb = context.supabase;
	const [{ data: project }, summary, diaries, incidents, punch] = await Promise.all([
		sb.from("projects").select("name, country, currency, status, progress_percent").eq("id", data.projectId).maybeSingle(),
		context.supabase.rpc("site_project_summary", { _project_id: data.projectId }),
		sb.from("site_diaries").select("entry_date, weather, workforce_count, delays, activities").eq("project_id", data.projectId).order("entry_date", { ascending: false }).limit(10),
		sb.from("site_incidents").select("incident_type, severity, occurred_at, description, status").eq("project_id", data.projectId).order("occurred_at", { ascending: false }).limit(10),
		sb.from("site_punch_items").select("title, status, priority, due_date, responsible_contractor").eq("project_id", data.projectId).limit(20)
	]);
	const personaPrompt = {
		supervisor: "Act as a Site Superintendent. Review daily field operations, workforce and equipment productivity, and give a prioritised action list for tomorrow.",
		safety: "Act as a HSE Manager. Analyse incidents, near misses and open safety findings. Identify recurring risk patterns and required corrective actions with deadlines.",
		quality: "Act as a QA/QC Manager. Analyse inspections, failures, NCR trends and punch list ageing. Recommend contractor-specific quality interventions.",
		productivity: "Act as a Construction Productivity Analyst. Compare planned vs actual quantities, labour hours and equipment utilisation. Quantify losses and recommend improvements."
	}[data.persona ?? "supervisor"];
	const ctx = JSON.stringify({
		project,
		summary: Array.isArray(summary.data) ? summary.data[0] : summary.data,
		recent_diaries: diaries.data,
		incidents: incidents.data,
		punch_items: punch.data
	}).slice(0, 6e3);
	const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			model: "google/gemini-3-flash-preview",
			messages: [{
				role: "system",
				content: `${personaPrompt}\nYou are embedded in ETCONX Site (SiteOS). Cite numbers from the JSON context. Reply in concise markdown bullets.`
			}, {
				role: "user",
				content: `LIVE SITE CONTEXT JSON:\n${ctx}\n\nQUESTION: ${data.prompt}`
			}]
		})
	});
	if (resp.status === 429) throw new Error("AI rate limit reached. Try again shortly.");
	if (resp.status === 402) throw new Error("AI credits exhausted. Add credits in workspace settings.");
	if (!resp.ok) throw new Error(`AI gateway error: ${resp.status}`);
	return { answer: (await resp.json()).choices?.[0]?.message?.content ?? "(no response)" };
});
var KEY = "etconx.site.offline.queue.v1";
function read() {
	if (typeof window === "undefined") return [];
	try {
		return JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
	} catch {
		return [];
	}
}
function write(items) {
	if (typeof window === "undefined") return;
	window.localStorage.setItem(KEY, JSON.stringify(items));
	window.dispatchEvent(new CustomEvent("etconx-offline-queue"));
}
function newClientUuid() {
	if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
	return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
function enqueue(item) {
	const items = read();
	const entry = {
		clientUuid: item.clientUuid ?? newClientUuid(),
		table: item.table,
		payload: item.payload,
		projectId: item.projectId,
		capturedAt: item.capturedAt ?? (/* @__PURE__ */ new Date()).toISOString(),
		attempts: 0
	};
	if (!items.some((i) => i.clientUuid === entry.clientUuid)) items.push(entry);
	write(items);
	return entry;
}
function removeItems(clientUuids) {
	write(read().filter((i) => !clientUuids.includes(i.clientUuid)));
}
function markFailed(clientUuid, message) {
	write(read().map((i) => i.clientUuid === clientUuid ? {
		...i,
		attempts: i.attempts + 1,
		lastError: message
	} : i));
}
/** Offline-first queue state + online/offline detection. */
function useOfflineQueue(projectId) {
	const [queue, setQueue] = (0, import_react.useState)([]);
	const [online, setOnline] = (0, import_react.useState)(true);
	const refresh = (0, import_react.useCallback)(() => setQueue(read()), []);
	(0, import_react.useEffect)(() => {
		refresh();
		setOnline(typeof navigator === "undefined" ? true : navigator.onLine);
		const up = () => setOnline(true);
		const down = () => setOnline(false);
		window.addEventListener("online", up);
		window.addEventListener("offline", down);
		window.addEventListener("etconx-offline-queue", refresh);
		window.addEventListener("storage", refresh);
		return () => {
			window.removeEventListener("online", up);
			window.removeEventListener("offline", down);
			window.removeEventListener("etconx-offline-queue", refresh);
			window.removeEventListener("storage", refresh);
		};
	}, [refresh]);
	return {
		queue: projectId ? queue.filter((i) => i.projectId === projectId) : queue,
		online,
		refresh
	};
}
/** Capture the device GPS position, resolving to nulls when unavailable. */
function getPosition() {
	return new Promise((resolve) => {
		if (typeof navigator === "undefined" || !navigator.geolocation) return resolve({
			latitude: null,
			longitude: null
		});
		navigator.geolocation.getCurrentPosition((p) => resolve({
			latitude: p.coords.latitude,
			longitude: p.coords.longitude
		}), () => resolve({
			latitude: null,
			longitude: null
		}), {
			enableHighAccuracy: true,
			timeout: 8e3
		});
	});
}
/** Export any record set to a CSV download. */
function exportCsv(filename, rows) {
	if (!rows.length) return;
	const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
	const esc = (v) => {
		const s = v == null ? "" : Array.isArray(v) ? v.join(" | ") : String(v);
		return /[",\n]/.test(s) ? `"${s.replace(/"/g, "\"\"")}"` : s;
	};
	const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
	const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
var ENTRY_STATUS = [
	"draft",
	"submitted",
	"approved",
	"rejected"
];
var SEVERITY = [
	"low",
	"medium",
	"high",
	"critical"
];
var WORKFLOW = [
	"draft",
	"open",
	"in_review",
	"approved",
	"rejected",
	"closed"
];
var PUNCH_STATUS = [
	"open",
	"assigned",
	"in_progress",
	"ready_for_inspection",
	"rejected",
	"completed",
	"closed"
];
var FIELDS = {
	site_diaries: [
		{
			key: "entry_date",
			label: "Date",
			type: "date",
			required: true
		},
		{
			key: "location",
			label: "Location / chainage"
		},
		{
			key: "weather",
			label: "Weather"
		},
		{
			key: "workforce_count",
			label: "Workforce on site",
			type: "number"
		},
		{
			key: "temperature_c",
			label: "Temperature (°C)",
			type: "number"
		},
		{
			key: "work_start",
			label: "Work start",
			type: "time"
		},
		{
			key: "work_end",
			label: "Work end",
			type: "time"
		},
		{
			key: "activities",
			label: "Activities completed",
			type: "textarea"
		},
		{
			key: "quantities",
			label: "Work quantities",
			type: "textarea"
		},
		{
			key: "materials_delivered",
			label: "Materials delivered",
			type: "textarea"
		},
		{
			key: "equipment_used",
			label: "Equipment used",
			type: "textarea"
		},
		{
			key: "subcontractor_activities",
			label: "Subcontractor activities",
			type: "textarea"
		},
		{
			key: "visitors",
			label: "Visitors"
		},
		{
			key: "constraints",
			label: "Site constraints",
			type: "textarea"
		},
		{
			key: "delays",
			label: "Delays",
			type: "textarea"
		},
		{
			key: "instructions",
			label: "Instructions received",
			type: "textarea"
		},
		{
			key: "signature_name",
			label: "Digital signature (name)"
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: ENTRY_STATUS
		}
	],
	site_progress_reports: [
		{
			key: "activity",
			label: "Activity",
			required: true
		},
		{
			key: "report_date",
			label: "Date",
			type: "date",
			required: true
		},
		{
			key: "planned_qty",
			label: "Planned qty",
			type: "number"
		},
		{
			key: "actual_qty",
			label: "Actual qty",
			type: "number"
		},
		{
			key: "unit",
			label: "Unit"
		},
		{
			key: "percent_complete",
			label: "Progress today (%)",
			type: "number"
		},
		{
			key: "cumulative_percent",
			label: "Cumulative (%)",
			type: "number"
		},
		{
			key: "labor_count",
			label: "Labour count",
			type: "number"
		},
		{
			key: "labor_hours",
			label: "Labour hours",
			type: "number"
		},
		{
			key: "equipment_count",
			label: "Equipment count",
			type: "number"
		},
		{
			key: "delay_hours",
			label: "Delay (hours)",
			type: "number"
		},
		{
			key: "weather",
			label: "Weather"
		},
		{
			key: "materials",
			label: "Materials",
			type: "textarea"
		},
		{
			key: "delays",
			label: "Delay cause",
			type: "textarea"
		},
		{
			key: "safety_issues",
			label: "Safety issues",
			type: "textarea"
		},
		{
			key: "quality_issues",
			label: "Quality issues",
			type: "textarea"
		},
		{
			key: "responsible_party",
			label: "Responsible party"
		},
		{
			key: "remarks",
			label: "Remarks",
			type: "textarea"
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: ENTRY_STATUS
		}
	],
	site_workers: [
		{
			key: "full_name",
			label: "Full name",
			required: true
		},
		{
			key: "employee_no",
			label: "Employee ID"
		},
		{
			key: "trade",
			label: "Trade"
		},
		{
			key: "employer",
			label: "Employer / subcontractor"
		},
		{
			key: "skill_level",
			label: "Skill level"
		},
		{
			key: "certifications",
			label: "Certifications"
		},
		{
			key: "certification_expiry",
			label: "Certification expiry",
			type: "date"
		},
		{
			key: "phone",
			label: "Phone"
		},
		{
			key: "emergency_contact",
			label: "Emergency contact"
		},
		{
			key: "employment_status",
			label: "Employment status",
			type: "select",
			options: [
				"active",
				"suspended",
				"demobilised"
			]
		},
		{
			key: "daily_rate",
			label: "Daily rate",
			type: "number"
		},
		{
			key: "currency",
			label: "Currency"
		},
		{
			key: "work_zone",
			label: "Work zone"
		},
		{
			key: "notes",
			label: "Notes",
			type: "textarea"
		}
	],
	site_attendance: [
		{
			key: "attendance_date",
			label: "Date",
			type: "date",
			required: true
		},
		{
			key: "shift",
			label: "Shift"
		},
		{
			key: "hours_worked",
			label: "Hours worked",
			type: "number"
		},
		{
			key: "overtime_hours",
			label: "Overtime hours",
			type: "number"
		},
		{
			key: "work_zone",
			label: "Work zone"
		},
		{
			key: "activity",
			label: "Activity"
		},
		{
			key: "absence_reason",
			label: "Absence reason"
		},
		{
			key: "productivity_score",
			label: "Productivity score",
			type: "number"
		}
	],
	site_equipment: [
		{
			key: "name",
			label: "Equipment name",
			required: true
		},
		{
			key: "equipment_no",
			label: "Equipment ID"
		},
		{
			key: "equipment_type",
			label: "Type"
		},
		{
			key: "operating_status",
			label: "Status",
			type: "select",
			options: [
				"operational",
				"idle",
				"breakdown",
				"maintenance",
				"demobilised"
			]
		},
		{
			key: "owner",
			label: "Owner"
		},
		{
			key: "operator",
			label: "Operator"
		},
		{
			key: "capacity",
			label: "Capacity"
		},
		{
			key: "location",
			label: "Location"
		},
		{
			key: "latitude",
			label: "Latitude",
			type: "number"
		},
		{
			key: "longitude",
			label: "Longitude",
			type: "number"
		},
		{
			key: "fuel_type",
			label: "Fuel type"
		},
		{
			key: "hourly_rate",
			label: "Hourly rate",
			type: "number"
		},
		{
			key: "currency",
			label: "Currency"
		},
		{
			key: "utilization_target_pct",
			label: "Utilisation target (%)",
			type: "number"
		},
		{
			key: "last_maintenance",
			label: "Last maintenance",
			type: "date"
		},
		{
			key: "next_maintenance",
			label: "Next maintenance",
			type: "date"
		},
		{
			key: "last_inspection",
			label: "Last inspection",
			type: "date"
		},
		{
			key: "insurance_expiry",
			label: "Insurance expiry",
			type: "date"
		},
		{
			key: "registration_expiry",
			label: "Registration expiry",
			type: "date"
		},
		{
			key: "notes",
			label: "Notes",
			type: "textarea"
		}
	],
	site_equipment_logs: [
		{
			key: "log_date",
			label: "Date",
			type: "date",
			required: true
		},
		{
			key: "operating_hours",
			label: "Operating hours",
			type: "number"
		},
		{
			key: "idle_hours",
			label: "Idle hours",
			type: "number"
		},
		{
			key: "downtime_hours",
			label: "Downtime hours",
			type: "number"
		},
		{
			key: "fuel_litres",
			label: "Fuel (litres)",
			type: "number"
		},
		{
			key: "operator",
			label: "Operator"
		},
		{
			key: "breakdown",
			label: "Breakdown",
			type: "textarea"
		},
		{
			key: "maintenance_required",
			label: "Maintenance required",
			type: "textarea"
		},
		{
			key: "transferred_to",
			label: "Transferred to"
		},
		{
			key: "remarks",
			label: "Remarks",
			type: "textarea"
		}
	],
	site_safety_inspections: [
		{
			key: "title",
			label: "Inspection title",
			required: true
		},
		{
			key: "checklist_type",
			label: "Checklist",
			type: "select",
			options: [
				"general_site",
				"scaffolding",
				"excavation",
				"work_at_height",
				"electrical",
				"lifting",
				"ppe",
				"environment",
				"fire"
			]
		},
		{
			key: "inspection_date",
			label: "Date",
			type: "date",
			required: true
		},
		{
			key: "inspector",
			label: "Inspector"
		},
		{
			key: "contractor",
			label: "Contractor"
		},
		{
			key: "location",
			label: "Location"
		},
		{
			key: "items_total",
			label: "Checklist items",
			type: "number"
		},
		{
			key: "items_compliant",
			label: "Compliant items",
			type: "number"
		},
		{
			key: "score_pct",
			label: "Score (%)",
			type: "number"
		},
		{
			key: "observations",
			label: "Observations",
			type: "textarea"
		},
		{
			key: "signature_name",
			label: "Digital signature (name)"
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: ENTRY_STATUS
		}
	],
	site_safety_findings: [
		{
			key: "finding",
			label: "Non-compliance / finding",
			required: true
		},
		{
			key: "severity",
			label: "Severity",
			type: "select",
			options: SEVERITY
		},
		{
			key: "category",
			label: "Category"
		},
		{
			key: "corrective_action",
			label: "Corrective action",
			type: "textarea"
		},
		{
			key: "responsible_person",
			label: "Responsible person"
		},
		{
			key: "due_date",
			label: "Deadline",
			type: "date"
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: WORKFLOW
		}
	],
	site_incidents: [
		{
			key: "incident_type",
			label: "Incident type",
			type: "select",
			options: [
				"accident",
				"near_miss",
				"property_damage",
				"environmental",
				"unsafe_act",
				"unsafe_condition",
				"fatality"
			],
			required: true
		},
		{
			key: "severity",
			label: "Severity",
			type: "select",
			options: SEVERITY
		},
		{
			key: "occurred_at",
			label: "Occurred at",
			type: "datetime",
			required: true
		},
		{
			key: "location",
			label: "Exact location"
		},
		{
			key: "incident_no",
			label: "Incident no."
		},
		{
			key: "activity",
			label: "Project activity"
		},
		{
			key: "people_involved",
			label: "People involved",
			type: "textarea"
		},
		{
			key: "witnesses",
			label: "Witnesses",
			type: "textarea"
		},
		{
			key: "description",
			label: "Description",
			type: "textarea"
		},
		{
			key: "immediate_action",
			label: "Immediate action",
			type: "textarea"
		},
		{
			key: "medical_response",
			label: "Medical response",
			type: "textarea"
		},
		{
			key: "responsible_org",
			label: "Responsible organisation"
		},
		{
			key: "lost_time_hours",
			label: "Lost time (hours)",
			type: "number"
		},
		{
			key: "investigation_notes",
			label: "Investigation notes",
			type: "textarea"
		},
		{
			key: "root_cause",
			label: "Root cause",
			type: "textarea"
		},
		{
			key: "corrective_action",
			label: "Corrective action",
			type: "textarea"
		},
		{
			key: "preventive_action",
			label: "Preventive action",
			type: "textarea"
		},
		{
			key: "responsible_person",
			label: "Responsible person"
		},
		{
			key: "due_date",
			label: "Deadline",
			type: "date"
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: WORKFLOW
		}
	],
	site_quality_inspections: [
		{
			key: "title",
			label: "Inspection title",
			required: true
		},
		{
			key: "request_no",
			label: "Request no."
		},
		{
			key: "inspection_type",
			label: "Type",
			type: "select",
			options: [
				"material",
				"work",
				"test",
				"pre_pour",
				"handover"
			]
		},
		{
			key: "discipline",
			label: "Discipline"
		},
		{
			key: "inspection_date",
			label: "Date",
			type: "date",
			required: true
		},
		{
			key: "inspector",
			label: "Inspector"
		},
		{
			key: "contractor",
			label: "Contractor"
		},
		{
			key: "location",
			label: "Location"
		},
		{
			key: "specification_ref",
			label: "Specification ref."
		},
		{
			key: "criteria",
			label: "Inspection criteria",
			type: "textarea"
		},
		{
			key: "test_results",
			label: "Test results",
			type: "textarea"
		},
		{
			key: "measurement",
			label: "Measurement",
			type: "number"
		},
		{
			key: "tolerance",
			label: "Tolerance"
		},
		{
			key: "result",
			label: "Result",
			type: "select",
			options: [
				"pending",
				"pass",
				"fail",
				"conditional"
			]
		},
		{
			key: "corrective_action",
			label: "Corrective action",
			type: "textarea"
		},
		{
			key: "drawing_ref",
			label: "Drawing / document ref."
		},
		{
			key: "signature_name",
			label: "Digital signature (name)"
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: ENTRY_STATUS
		}
	],
	site_punch_items: [
		{
			key: "title",
			label: "Defect title",
			required: true
		},
		{
			key: "punch_no",
			label: "Punch no."
		},
		{
			key: "discipline",
			label: "Discipline"
		},
		{
			key: "priority",
			label: "Priority",
			type: "select",
			options: SEVERITY
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: PUNCH_STATUS
		},
		{
			key: "location",
			label: "Location"
		},
		{
			key: "drawing_ref",
			label: "Drawing reference"
		},
		{
			key: "responsible_contractor",
			label: "Responsible contractor"
		},
		{
			key: "responsible_person",
			label: "Responsible person"
		},
		{
			key: "due_date",
			label: "Due date",
			type: "date"
		},
		{
			key: "description",
			label: "Description",
			type: "textarea"
		}
	]
};
var STATUS_KEYS = [
	"status",
	"severity",
	"priority",
	"result",
	"incident_type",
	"operating_status",
	"employment_status",
	"checklist_type",
	"state"
];
function SitePage() {
	const listProjectsFn = useServerFn(listSiteProjects);
	const summaryFn = useServerFn(getSiteSummary);
	const { data: projects } = useQuery({
		queryKey: ["site-projects"],
		queryFn: () => listProjectsFn()
	});
	const [projectId, setProjectId] = (0, import_react.useState)(null);
	const activeProjectId = projectId ?? projects?.[0]?.id ?? null;
	const activeProject = projects?.find((p) => p.id === activeProjectId);
	const { data: summary } = useQuery({
		queryKey: ["site-summary", activeProjectId],
		queryFn: () => summaryFn({ data: { projectId: activeProjectId } }),
		enabled: !!activeProjectId,
		refetchInterval: 6e4
	});
	const { online, queue } = useOfflineQueue(activeProjectId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashboardShell, {
		title: "ETCONX Site",
		subtitle: "SiteOS · Field operations, offline-first, connected to schedule, cost, quality and safety",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-6 flex flex-wrap items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/apps",
				className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " All super apps"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: online ? "secondary" : "destructive",
						className: "gap-1",
						children: [
							online ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wifi, { className: "h-3 w-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "h-3 w-3" }),
							online ? "Online" : "Offline",
							queue.length > 0 ? ` · ${queue.length} queued` : ""
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						className: "text-xs text-muted-foreground",
						children: "Project"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: activeProjectId ?? "",
						onValueChange: setProjectId,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-64",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select a project" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: (projects ?? []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
							value: p.id,
							children: [p.name, p.code ? ` · ${p.code}` : ""]
						}, p.id)) })]
					})
				]
			})]
		}), !activeProjectId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "py-12 text-center text-muted-foreground",
			children: [
				"No projects yet. ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/apps/projects/list",
					className: "text-primary hover:underline",
					children: "Create one in ETCONX Projects"
				}),
				"."
			]
		}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, { className: "h-4 w-4" }),
						label: "Diaries",
						value: summary?.diaries_total ?? 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, { className: "h-4 w-4" }),
						label: "Awaiting approval",
						value: summary?.diaries_pending ?? 0,
						tone: (summary?.diaries_pending ?? 0) > 0 ? "amber" : "default"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsersRound, { className: "h-4 w-4" }),
						label: "On site today",
						value: `${summary?.present_today ?? 0}/${summary?.workers_total ?? 0}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { className: "h-4 w-4" }),
						label: "Equip. utilisation",
						value: `${summary?.utilization_pct ?? 0}%`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4" }),
						label: "Open findings",
						value: summary?.safety_findings_open ?? 0,
						tone: (summary?.safety_findings_overdue ?? 0) > 0 ? "red" : "default"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4" }),
						label: "Incidents (30d)",
						value: summary?.incidents_30d ?? 0,
						tone: (summary?.incidents_open ?? 0) > 0 ? "amber" : "default"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, { className: "h-4 w-4" }),
						label: "Failed QC",
						value: summary?.quality_failed ?? 0,
						tone: (summary?.quality_failed ?? 0) > 0 ? "amber" : "default"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, { className: "h-4 w-4" }),
						label: "Punch open",
						value: summary?.punch_open ?? 0,
						tone: (summary?.punch_overdue ?? 0) > 0 ? "red" : "default"
					})
				]
			}),
			activeProject && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 text-xs text-muted-foreground",
				children: [
					"Active: ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium text-foreground",
						children: activeProject.name
					}),
					" · ",
					activeProject.country,
					" · ",
					activeProject.currency
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				defaultValue: "diaries",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
						className: "flex h-auto flex-wrap",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "diaries",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, { className: "mr-1.5 h-3.5 w-3.5" }), "Site Diaries"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "progress",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartLine, { className: "mr-1.5 h-3.5 w-3.5" }), "Daily Progress"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "workforce",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsersRound, { className: "mr-1.5 h-3.5 w-3.5" }), "Workforce"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "equipment",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { className: "mr-1.5 h-3.5 w-3.5" }), "Equipment"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "safety",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "mr-1.5 h-3.5 w-3.5" }), "Safety Inspections"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "incidents",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mr-1.5 h-3.5 w-3.5" }), "Incidents"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "quality",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, { className: "mr-1.5 h-3.5 w-3.5" }), "Quality"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "punch",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, { className: "mr-1.5 h-3.5 w-3.5" }), "Punch Lists"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "offline",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "mr-1.5 h-3.5 w-3.5" }), "Offline Sync"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "gps",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "mr-1.5 h-3.5 w-3.5" }), "GPS Workforce"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "analytics",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "mr-1.5 h-3.5 w-3.5" }), "Analytics"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "ai",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "mr-1.5 h-3.5 w-3.5" }), "AI Copilot"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "diaries",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId: activeProjectId,
							table: "site_diaries",
							title: "Site Diaries",
							subtitle: "Daily field record · GPS + signature captured automatically · approve or reject as Resident Engineer",
							approvable: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "progress",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId: activeProjectId,
							table: "site_progress_reports",
							title: "Daily Progress Reports",
							subtitle: "Planned vs actual quantities · linked task progress syncs to the master schedule",
							approvable: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "workforce",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
								projectId: activeProjectId,
								table: "site_workers",
								title: "Worker Register",
								subtitle: "Profiles, trades, employers, certifications and project assignment"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
								projectId: activeProjectId,
								table: "site_attendance",
								title: "Attendance & Labour Hours",
								subtitle: "Daily attendance, shifts, overtime and productivity · payroll-ready CSV export"
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "equipment",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
								projectId: activeProjectId,
								table: "site_equipment",
								title: "Equipment Registry",
								subtitle: "Ownership, operator, GPS location, insurance and maintenance windows"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
								projectId: activeProjectId,
								table: "site_equipment_logs",
								title: "Daily Equipment Logs",
								subtitle: "Operating / idle / downtime hours, fuel, breakdowns and transfers"
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "safety",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
								projectId: activeProjectId,
								table: "site_safety_inspections",
								title: "Safety Inspections",
								subtitle: "Configurable checklists, scores, observations and sign-off",
								approvable: true
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
								projectId: activeProjectId,
								table: "site_safety_findings",
								title: "Findings & Corrective Actions",
								subtitle: "Critical findings automatically raise a project risk"
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "incidents",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId: activeProjectId,
							table: "site_incidents",
							title: "Incident Reporting & Investigation",
							subtitle: "Accidents, near misses, environmental events · accidents sync to the project safety register"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "quality",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId: activeProjectId,
							table: "site_quality_inspections",
							title: "Quality Inspections",
							subtitle: "Material, work and test inspections · a failed result automatically raises an NCR",
							approvable: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "punch",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PunchPanel, { projectId: activeProjectId })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "offline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OfflinePanel, { projectId: activeProjectId })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "gps",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GpsPanel, { projectId: activeProjectId })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "analytics",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnalyticsPanel, { projectId: activeProjectId })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "ai",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiCopilot, { projectId: activeProjectId })
					})
				]
			})
		] })]
	});
}
function KpiTile({ icon, label, value, tone = "default" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: tone === "red" ? "border-destructive/40 bg-destructive/5" : tone === "amber" ? "border-amber-500/40 bg-amber-500/5" : "",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "p-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1.5 text-xs text-muted-foreground",
				children: [icon, label]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1 font-display text-xl font-bold",
				children: value
			})]
		})
	});
}
function formatCell(v) {
	if (v == null || v === "") return "—";
	if (Array.isArray(v)) return v.length ? `${v.length} file(s)` : "—";
	if (typeof v === "number") return v.toLocaleString();
	const s = String(v);
	if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return new Date(s).toLocaleString();
	return s;
}
function CrudPanel({ projectId, table, title, subtitle, approvable }) {
	const qc = useQueryClient();
	const listFn = useServerFn(listSiteRecords);
	const upsertFn = useServerFn(upsertSiteRecord);
	const deleteFn = useServerFn(deleteSiteRecord);
	const transitionFn = useServerFn(transitionSiteRecord);
	const { online } = useOfflineQueue(projectId);
	const [search, setSearch] = (0, import_react.useState)("");
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
	const { data: rows, isLoading } = useQuery({
		queryKey: [
			"site",
			table,
			projectId,
			search,
			statusFilter
		],
		queryFn: () => listFn({ data: {
			projectId,
			table,
			search: search || void 0,
			status: statusFilter === "all" ? void 0 : statusFilter
		} })
	});
	const fields = FIELDS[table];
	const [open, setOpen] = (0, import_react.useState)(false);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const invalidate = () => {
		qc.invalidateQueries({ queryKey: [
			"site",
			table,
			projectId
		] });
		qc.invalidateQueries({ queryKey: ["site-summary", projectId] });
		qc.invalidateQueries({ queryKey: ["site-analytics", projectId] });
	};
	const saveMut = useMutation({
		mutationFn: async (payload) => {
			const pos = await getPosition();
			const enriched = { ...payload };
			if (pos.latitude != null && "latitude" in (FIELDS[table].reduce((a, f) => ({
				...a,
				[f.key]: 1
			}), {}) || {})) {
				enriched.latitude = pos.latitude;
				enriched.longitude = pos.longitude;
			}
			if (!online && !editing) {
				enqueue({
					table,
					payload: enriched,
					projectId,
					clientUuid: newClientUuid()
				});
				return { offline: true };
			}
			return upsertFn({ data: {
				projectId,
				table,
				payload: enriched,
				id: editing?.id
			} });
		},
		onSuccess: (res) => {
			toast.success(res && "offline" in res ? "Saved on device — will sync when back online" : "Saved");
			invalidate();
			setOpen(false);
			setEditing(null);
		},
		onError: (e) => toast.error(e.message)
	});
	const delMut = useMutation({
		mutationFn: (id) => deleteFn({ data: {
			table,
			id
		} }),
		onSuccess: () => {
			toast.success("Deleted");
			invalidate();
		},
		onError: (e) => toast.error(e.message)
	});
	const transMut = useMutation({
		mutationFn: (v) => transitionFn({ data: {
			table,
			id: v.id,
			action: v.action
		} }),
		onSuccess: () => {
			toast.success("Status updated");
			invalidate();
		},
		onError: (e) => toast.error(e.message)
	});
	const primaryCols = (0, import_react.useMemo)(() => fields.slice(0, 5).map((f) => f.key), [fields]);
	const titleKey = fields[0]?.key ?? "id";
	const hasStatus = fields.some((f) => f.key === "status");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-row items-start justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted-foreground",
				children: subtitle
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "outline",
					onClick: () => exportCsv(`${table}.csv`, rows ?? []),
					disabled: !rows?.length,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 h-4 w-4" }), "Export"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
					open,
					onOpenChange: (v) => {
						setOpen(v);
						if (!v) setEditing(null);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							onClick: () => setEditing(null),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-4 w-4" }), "New"]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
						className: "max-w-2xl",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: [
							editing ? "Edit" : "New",
							" — ",
							title
						] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DynamicForm, {
							fields,
							initial: editing ?? {},
							submitting: saveMut.isPending,
							onSubmit: (p) => saveMut.mutate(p)
						})]
					})]
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex-1 min-w-48",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					className: "pl-8",
					placeholder: "Search…",
					value: search,
					onChange: (e) => setSearch(e.target.value)
				})]
			}), hasStatus && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
				value: statusFilter,
				onValueChange: setStatusFilter,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
					className: "w-44",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
					value: "all",
					children: "All statuses"
				}), (fields.find((f) => f.key === "status")?.options ?? []).map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
					value: o,
					className: "capitalize",
					children: o.replace(/_/g, " ")
				}, o))] })]
			})]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" }) : (rows?.length ?? 0) === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "py-6 text-center text-sm text-muted-foreground",
		children: "No records yet."
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-x-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "w-full text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
				className: "text-left text-xs uppercase text-muted-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					primaryCols.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "py-2 pr-4",
						children: fields.find((f) => f.key === c)?.label ?? c
					}, c)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "py-2 pr-4",
						children: "Updated"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "py-2 text-right",
						children: "Actions"
					})
				] })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: (rows ?? []).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: "border-t border-border/60 hover:bg-accent/30",
				children: [
					primaryCols.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "py-2 pr-4",
						children: c === titleKey ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "text-left font-medium hover:underline",
							onClick: () => {
								setEditing(r);
								setOpen(true);
							},
							children: formatCell(r[c])
						}) : STATUS_KEYS.includes(c) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "secondary",
							className: "capitalize",
							children: String(r[c] ?? "—").replace(/_/g, " ")
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: formatCell(r[c])
						})
					}, c)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "py-2 pr-4 text-xs text-muted-foreground",
						children: r.updated_at ? new Date(String(r.updated_at)).toLocaleDateString() : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: "py-2 text-right whitespace-nowrap",
						children: [approvable && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [r.status === "draft" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "ghost",
							onClick: () => transMut.mutate({
								id: String(r.id),
								action: "submit"
							}),
							children: "Submit"
						}), r.status === "submitted" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "icon",
							variant: "ghost",
							title: "Approve",
							onClick: () => transMut.mutate({
								id: String(r.id),
								action: "approve"
							}),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4 text-emerald-500" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "icon",
							variant: "ghost",
							title: "Reject",
							onClick: () => transMut.mutate({
								id: String(r.id),
								action: "reject"
							}),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4 text-destructive" })
						})] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "icon",
							variant: "ghost",
							onClick: () => {
								if (confirm("Delete this record?")) delMut.mutate(String(r.id));
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
						})]
					})
				]
			}, String(r.id))) })]
		})
	}) })] });
}
function DynamicForm({ fields, initial, submitting, onSubmit }) {
	const [state, setState] = (0, import_react.useState)(() => {
		const init = {};
		for (const f of fields) {
			const v = initial[f.key];
			init[f.key] = f.type === "datetime" && typeof v === "string" ? v.slice(0, 16) : v ?? "";
		}
		return init;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: (e) => {
			e.preventDefault();
			const payload = {};
			for (const f of fields) {
				const v = state[f.key];
				if (v === "" || v == null) continue;
				payload[f.key] = f.type === "number" ? Number(v) : f.type === "datetime" ? new Date(String(v)).toISOString() : v;
			}
			onSubmit(payload);
		},
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid max-h-[60vh] gap-3 overflow-y-auto pr-1 md:grid-cols-2",
			children: fields.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: f.type === "textarea" ? "md:col-span-2" : "",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
					className: "text-xs",
					children: [f.label, f.required && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-destructive",
						children: " *"
					})]
				}), f.type === "textarea" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					rows: 3,
					value: String(state[f.key] ?? ""),
					onChange: (e) => setState((s) => ({
						...s,
						[f.key]: e.target.value
					}))
				}) : f.type === "select" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: String(state[f.key] ?? ""),
					onValueChange: (v) => setState((s) => ({
						...s,
						[f.key]: v
					})),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select…" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: f.options?.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: o,
						className: "capitalize",
						children: o.replace(/_/g, " ")
					}, o)) })]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "time" ? "time" : f.type === "datetime" ? "datetime-local" : "text",
					value: String(state[f.key] ?? ""),
					onChange: (e) => setState((s) => ({
						...s,
						[f.key]: e.target.value
					})),
					required: f.required,
					step: f.type === "number" ? "any" : void 0
				})]
			}, f.key))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			type: "submit",
			disabled: submitting,
			children: [submitting && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1.5 h-4 w-4 animate-spin" }), "Save"]
		}) })]
	});
}
function PunchPanel({ projectId }) {
	const qc = useQueryClient();
	const listFn = useServerFn(listSiteRecords);
	const statusFn = useServerFn(setPunchStatus);
	const { data: rows } = useQuery({
		queryKey: [
			"site",
			"site_punch_items",
			projectId,
			"",
			"all"
		],
		queryFn: () => listFn({ data: {
			projectId,
			table: "site_punch_items"
		} })
	});
	const mut = useMutation({
		mutationFn: (v) => statusFn({ data: {
			id: v.id,
			status: v.status
		} }),
		onSuccess: () => {
			toast.success("Punch item updated");
			qc.invalidateQueries({ queryKey: [
				"site",
				"site_punch_items",
				projectId
			] });
			qc.invalidateQueries({ queryKey: ["site-summary", projectId] });
		},
		onError: (e) => toast.error(e.message)
	});
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const items = rows ?? [];
	const overdue = items.filter((i) => i.due_date && String(i.due_date) < today && !["closed", "completed"].includes(String(i.status)));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
				projectId,
				table: "site_punch_items",
				title: "Punch List / Defects",
				subtitle: "Open → Assigned → In progress → Ready for inspection → Completed → Closed"
			}),
			overdue.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "border-destructive/40 bg-destructive/5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "text-base flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4" }),
						overdue.length,
						" overdue defect(s)"
					]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "text-sm text-muted-foreground",
					children: overdue.slice(0, 6).map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						String(o.title),
						" — due ",
						String(o.due_date),
						" · ",
						String(o.responsible_contractor ?? "unassigned")
					] }, String(o.id)))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Status workflow board"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-2",
				children: [items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "py-4 text-center text-sm text-muted-foreground",
					children: "No defects logged."
				}), items.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-border/60 p-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-sm font-medium",
						children: String(i.title)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs text-muted-foreground",
						children: [
							String(i.location ?? "—"),
							" · ",
							String(i.responsible_contractor ?? "unassigned"),
							" · due ",
							String(i.due_date ?? "—")
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "secondary",
							className: "capitalize",
							children: String(i.status).replace(/_/g, " ")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: String(i.status),
							onValueChange: (v) => mut.mutate({
								id: String(i.id),
								status: v
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "w-48",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: PUNCH_STATUS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: s,
								className: "capitalize",
								children: s.replace(/_/g, " ")
							}, s)) })]
						})]
					})]
				}, String(i.id)))]
			})] })
		]
	});
}
function OfflinePanel({ projectId }) {
	const qc = useQueryClient();
	const { queue, online, refresh } = useOfflineQueue(projectId);
	const pushFn = useServerFn(pushOfflineQueue);
	const logFn = useServerFn(listSyncLog);
	const { data: log } = useQuery({
		queryKey: ["site-sync-log", projectId],
		queryFn: () => logFn({ data: { projectId } })
	});
	const syncMut = useMutation({
		mutationFn: async () => {
			if (!queue.length) return {
				synced: 0,
				results: []
			};
			return pushFn({ data: {
				projectId,
				items: queue.slice(0, 100).map((q) => ({
					clientUuid: q.clientUuid,
					table: q.table,
					payload: q.payload,
					capturedAt: q.capturedAt
				}))
			} });
		},
		onSuccess: (res) => {
			removeItems(res.results.filter((r) => r.state === "synced" || r.state === "conflict").map((r) => r.clientUuid));
			for (const r of res.results.filter((x) => x.state === "failed")) markFailed(r.clientUuid, r.message ?? "failed");
			refresh();
			qc.invalidateQueries({ queryKey: ["site-sync-log", projectId] });
			qc.invalidateQueries({ queryKey: ["site-summary", projectId] });
			toast.success(`${res.synced} record(s) synchronised`);
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "flex flex-row items-start justify-between gap-3 space-y-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "text-base flex items-center gap-2",
				children: [online ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wifi, { className: "h-4 w-4 text-emerald-500" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "h-4 w-4 text-destructive" }), "Offline capture queue"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted-foreground",
				children: "Records captured without connectivity are stored on this device and pushed with duplicate detection and conflict reporting."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				onClick: () => syncMut.mutate(),
				disabled: !online || !queue.length || syncMut.isPending,
				children: [syncMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-1 h-4 w-4" }), "Sync now"]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: queue.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-4 text-center text-sm text-muted-foreground",
			children: "Nothing queued — all field data is synchronised."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-2",
			children: queue.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between rounded-md border border-border/60 p-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "font-medium capitalize",
					children: q.table.replace("site_", "").replace(/_/g, " ")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-xs text-muted-foreground",
					children: [
						"captured ",
						new Date(q.capturedAt).toLocaleString(),
						" · attempts ",
						q.attempts,
						q.lastError ? ` · ${q.lastError}` : ""
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "outline",
					children: "pending"
				})]
			}, q.clientUuid))
		}) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-base",
			children: "Synchronisation history"
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: (log ?? []).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-4 text-center text-sm text-muted-foreground",
			children: "No synchronisation events yet."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "w-full text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
				className: "text-left text-xs uppercase text-muted-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "py-2 pr-4",
						children: "Entity"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "py-2 pr-4",
						children: "State"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "py-2 pr-4",
						children: "Message"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "py-2",
						children: "Synced"
					})
				] })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: (log ?? []).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: "border-t border-border/60",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "py-2 pr-4 capitalize",
						children: String(l.entity).replace("site_", "").replace(/_/g, " ")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "py-2 pr-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: l.state === "synced" ? "secondary" : "destructive",
							className: "capitalize",
							children: String(l.state)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "py-2 pr-4 text-muted-foreground",
						children: String(l.message ?? "—")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "py-2 text-xs text-muted-foreground",
						children: l.synced_at ? new Date(String(l.synced_at)).toLocaleString() : "—"
					})
				]
			}, String(l.id))) })]
		}) })] })]
	});
}
function GpsPanel({ projectId }) {
	const qc = useQueryClient();
	const listWorkersFn = useServerFn(listSiteRecords);
	const mapFn = useServerFn(listWorkforceMap);
	const checkFn = useServerFn(workforceCheck);
	const { online } = useOfflineQueue(projectId);
	const { data: workers } = useQuery({
		queryKey: [
			"site",
			"site_workers",
			projectId,
			"",
			"all"
		],
		queryFn: () => listWorkersFn({ data: {
			projectId,
			table: "site_workers"
		} })
	});
	const { data: attendance } = useQuery({
		queryKey: ["site-workforce-map", projectId],
		queryFn: () => mapFn({ data: { projectId } }),
		refetchInterval: 3e4
	});
	const [workerId, setWorkerId] = (0, import_react.useState)("");
	const [zone, setZone] = (0, import_react.useState)("");
	const [activity, setActivity] = (0, import_react.useState)("");
	const checkMut = useMutation({
		mutationFn: async (direction) => {
			const pos = await getPosition();
			return checkFn({ data: {
				projectId,
				workerId,
				direction,
				latitude: pos.latitude ?? void 0,
				longitude: pos.longitude ?? void 0,
				workZone: zone || void 0,
				activity: activity || void 0,
				clientUuid: newClientUuid(),
				capturedOffline: !online
			} });
		},
		onSuccess: () => {
			toast.success("Attendance event recorded");
			qc.invalidateQueries({ queryKey: ["site-workforce-map", projectId] });
			qc.invalidateQueries({ queryKey: ["site-summary", projectId] });
		},
		onError: (e) => toast.error(e.message)
	});
	const rows = attendance ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
			className: "text-base flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-4 w-4" }), "GPS check-in / check-out"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-xs text-muted-foreground",
			children: "Coordinates are captured from the device and geofenced against the project location (2 km radius)."
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "grid gap-2 md:grid-cols-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: workerId,
					onValueChange: setWorkerId,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						className: "md:col-span-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select worker" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: (workers ?? []).map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
						value: String(w.id),
						children: [String(w.full_name), w.trade ? ` · ${String(w.trade)}` : ""]
					}, String(w.id))) })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					placeholder: "Work zone",
					value: zone,
					onChange: (e) => setZone(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					placeholder: "Activity",
					value: activity,
					onChange: (e) => setActivity(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "flex-1",
						disabled: !workerId || checkMut.isPending,
						onClick: () => checkMut.mutate("in"),
						children: "Check in"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "flex-1",
						variant: "outline",
						disabled: !workerId || checkMut.isPending,
						onClick: () => checkMut.mutate("out"),
						children: "Check out"
					})]
				})
			]
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "flex flex-row items-center justify-between space-y-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "text-base flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardHat, { className: "h-4 w-4" }), "Live workforce — today"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				variant: "outline",
				onClick: () => exportCsv("workforce-attendance.csv", rows),
				disabled: !rows.length,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 h-4 w-4" }), "Export"]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-4 text-center text-sm text-muted-foreground",
			children: "No check-ins recorded today."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-x-auto",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "text-left text-xs uppercase text-muted-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "py-2 pr-4",
							children: "Worker"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "py-2 pr-4",
							children: "Zone"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "py-2 pr-4",
							children: "In"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "py-2 pr-4",
							children: "Out"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "py-2 pr-4",
							children: "Hours"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "py-2 pr-4",
							children: "Geofence"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "py-2",
							children: "Coordinates"
						})
					] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((r) => {
					const w = r.site_workers;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-border/60",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "py-2 pr-4 font-medium",
								children: [String(w?.full_name ?? "—"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-1 text-xs text-muted-foreground",
									children: String(w?.trade ?? "")
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-4 text-muted-foreground",
								children: String(r.work_zone ?? "—")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-4",
								children: r.check_in ? new Date(String(r.check_in)).toLocaleTimeString() : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-4",
								children: r.check_out ? new Date(String(r.check_out)).toLocaleTimeString() : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-4",
								children: formatCell(r.hours_worked)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-4",
								children: r.inside_geofence == null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									children: "unknown"
								}) : r.inside_geofence ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "secondary",
									children: "inside"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "destructive",
									children: "outside"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 font-mono text-xs text-muted-foreground",
								children: r.in_latitude != null ? `${Number(r.in_latitude).toFixed(4)}, ${Number(r.in_longitude).toFixed(4)}` : "—"
							})
						]
					}, String(r.id));
				}) })]
			})
		}) })] })]
	});
}
function AnalyticsPanel({ projectId }) {
	const fn = useServerFn(getSiteAnalytics);
	const [days, setDays] = (0, import_react.useState)("30");
	const { data, isLoading } = useQuery({
		queryKey: [
			"site-analytics",
			projectId,
			days
		],
		queryFn: () => fn({ data: {
			projectId,
			days: Number(days)
		} })
	});
	if (isLoading || !data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
		className: "py-10 text-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mx-auto h-5 w-5 animate-spin" })
	}) });
	const max = Math.max(1, ...data.series.map((s) => Math.max(s.planned, s.actual)));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					className: "text-xs text-muted-foreground",
					children: "Window"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: days,
					onValueChange: setDays,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						className: "w-32",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: [
						"7",
						"30",
						"90",
						"180"
					].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
						value: d,
						children: [d, " days"]
					}, d)) })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3 md:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsersRound, { className: "h-4 w-4" }),
						label: "Labour hours",
						value: data.labor.total_hours
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { className: "h-4 w-4" }),
						label: "Fuel / op-hour",
						value: `${data.equipment.fuel_per_hour} L`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4" }),
						label: "Incident freq. /100k h",
						value: data.safety.frequency_per_100k_hours
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, { className: "h-4 w-4" }),
						label: "QC pass rate",
						value: `${data.quality.pass_rate_pct}%`
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Planned vs actual quantities"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [data.series.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "py-6 text-center text-sm text-muted-foreground",
				children: "No progress reports in this window."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex h-48 items-end gap-1 overflow-x-auto",
				children: data.series.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-w-6 flex-1 flex-col items-center gap-0.5",
					title: `${s.date}: planned ${s.planned}, actual ${s.actual}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex h-40 w-full items-end justify-center gap-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-1/2 rounded-t bg-muted-foreground/40",
							style: { height: `${s.planned / max * 100}%` }
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-1/2 rounded-t bg-primary",
							style: { height: `${s.actual / max * 100}%` }
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[9px] text-muted-foreground",
						children: s.date.slice(5)
					})]
				}, s.date))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-muted-foreground",
				children: "Grey = planned · coloured = actual"
			})] })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 md:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreakdownCard, {
						title: "Punch list by status",
						data: data.punch_by_status
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreakdownCard, {
						title: "Safety findings by severity",
						data: data.findings_by_severity
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreakdownCard, {
						title: "Incidents by type",
						data: data.incidents_by_type
					})
				]
			})
		]
	});
}
function BreakdownCard({ title, data }) {
	const entries = Object.entries(data);
	const total = entries.reduce((s, [, v]) => s + v, 0) || 1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-sm",
		children: title
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-2",
		children: [entries.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "No data."
		}), entries.map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex justify-between text-xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "capitalize",
				children: k.replace(/_/g, " ")
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: v })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-1 h-1.5 rounded bg-muted",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-1.5 rounded bg-primary",
				style: { width: `${v / total * 100}%` }
			})
		})] }, k))]
	})] });
}
function AiCopilot({ projectId }) {
	const askFn = useServerFn(askSiteAi);
	const [persona, setPersona] = (0, import_react.useState)("supervisor");
	const [prompt, setPrompt] = (0, import_react.useState)("");
	const [history, setHistory] = (0, import_react.useState)([]);
	const askMut = useMutation({
		mutationFn: () => askFn({ data: {
			projectId,
			prompt,
			persona
		} }),
		onSuccess: (res) => {
			setHistory((h) => [{
				q: prompt,
				a: res.answer
			}, ...h]);
			setPrompt("");
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
		className: "text-base flex items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary" }), "AI Site Copilot"]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-1 text-xs text-muted-foreground",
		children: "Grounded in live diaries, progress, incidents and punch data for this project."
	})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					"supervisor",
					"safety",
					"quality",
					"productivity"
				].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: persona === p ? "default" : "outline",
					onClick: () => setPersona(p),
					className: "capitalize",
					children: p
				}, p))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					"Which activities are behind plan and why?",
					"Summarise this week's safety performance and overdue corrective actions.",
					"Which contractors have the worst quality pass rate?",
					"Which punch list items are at risk of missing handover?"
				].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "ghost",
					className: "text-xs",
					onClick: () => setPrompt(s),
					children: s
				}, s))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					rows: 2,
					placeholder: "Ask about productivity, safety, quality, delays…",
					value: prompt,
					onChange: (e) => setPrompt(e.target.value)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => askMut.mutate(),
					disabled: !prompt.trim() || askMut.isPending,
					children: askMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: history.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-border/60 bg-card/40 p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mb-2 text-xs text-muted-foreground",
						children: ["Q: ", h.q]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "whitespace-pre-wrap text-sm",
						children: h.a
					})]
				}, i))
			})
		]
	})] });
}
//#endregion
export { SitePage as component };

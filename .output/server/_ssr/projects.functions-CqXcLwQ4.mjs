import { t as demoServerFn } from "./demo-fn-BZXVU2-Y.mjs";
import { a as enumType, c as objectType, i as coerce, l as recordType, n as arrayType, r as booleanType, s as numberType, t as anyType, u as stringType } from "../_libs/zod.mjs";
import process from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/projects.functions-CqXcLwQ4.js
var requireSupabaseAuth = void 0;
var childTableSchema = enumType([
	"schedule_tasks",
	"resources",
	"cost_items",
	"risks",
	"issues",
	"rfis",
	"change_orders",
	"daily_logs",
	"meetings",
	"meeting_actions",
	"project_documents",
	"quality_inspections",
	"ncrs",
	"safety_incidents",
	"safety_observations",
	"project_calendars",
	"resource_assignments",
	"weather_events",
	"project_milestones",
	"project_dependencies",
	"project_kpis"
]);
var listPortfolios = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
	const { data, error } = await context.supabase.from("portfolios").select("*").order("created_at", { ascending: false });
	if (error) throw new Error(error.message);
	return data ?? [];
});
var upsertPortfolio = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	id: stringType().uuid().optional(),
	name: stringType().min(1),
	description: stringType().optional().nullable(),
	region: stringType().optional().nullable(),
	strategic_objective: stringType().optional().nullable(),
	capital_allocation: coerce.number().default(0),
	currency: stringType().default("USD"),
	esg_score: coerce.number().default(0)
}).parse(d)).handler(async ({ data, context }) => {
	const payload = {
		...data,
		owner_id: context.userId
	};
	const { data: row, error } = data.id ? await context.supabase.from("portfolios").update(payload).eq("id", data.id).select().single() : await context.supabase.from("portfolios").insert(payload).select().single();
	if (error) throw new Error(error.message);
	return row;
});
var deletePortfolio = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { error } = await context.supabase.from("portfolios").delete().eq("id", data.id);
	if (error) throw new Error(error.message);
	return { ok: true };
});
var listPrograms = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
	const { data, error } = await context.supabase.from("programs").select("*, portfolios(name)").order("created_at", { ascending: false });
	if (error) throw new Error(error.message);
	return data ?? [];
});
var upsertProgram = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	id: stringType().uuid().optional(),
	portfolio_id: stringType().uuid().optional().nullable(),
	name: stringType().min(1),
	description: stringType().optional().nullable(),
	benefits_target: stringType().optional().nullable(),
	benefits_realized: stringType().optional().nullable(),
	governance_notes: stringType().optional().nullable(),
	status: enumType([
		"planning",
		"active",
		"on_hold",
		"completed",
		"cancelled"
	]).default("planning"),
	health: enumType([
		"green",
		"amber",
		"red",
		"unknown"
	]).default("unknown"),
	start_date: stringType().optional().nullable(),
	end_date: stringType().optional().nullable()
}).parse(d)).handler(async ({ data, context }) => {
	const payload = {
		...data,
		owner_id: context.userId
	};
	const { data: row, error } = data.id ? await context.supabase.from("programs").update(payload).eq("id", data.id).select().single() : await context.supabase.from("programs").insert(payload).select().single();
	if (error) throw new Error(error.message);
	return row;
});
var deleteProgram = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { error } = await context.supabase.from("programs").delete().eq("id", data.id);
	if (error) throw new Error(error.message);
	return { ok: true };
});
var listProjects = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	country: stringType().optional(),
	status: stringType().optional(),
	portfolioId: stringType().uuid().optional(),
	programId: stringType().uuid().optional()
}).parse(d ?? {})).handler(async ({ data, context }) => {
	let q = context.supabase.from("projects").select("*, programs(name), portfolios(name)").order("created_at", { ascending: false });
	if (data.country) q = q.eq("country", data.country);
	if (data.status) q = q.eq("status", data.status);
	if (data.portfolioId) q = q.eq("portfolio_id", data.portfolioId);
	if (data.programId) q = q.eq("program_id", data.programId);
	const { data: rows, error } = await q;
	if (error) throw new Error(error.message);
	return rows ?? [];
});
var getProject = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { data: project, error } = await context.supabase.from("projects").select("*, programs(name), portfolios(name)").eq("id", data.id).maybeSingle();
	if (error) throw new Error(error.message);
	if (!project) throw new Error("Project not found");
	return project;
});
var upsertProject = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	id: stringType().uuid().optional(),
	program_id: stringType().uuid().optional().nullable(),
	portfolio_id: stringType().uuid().optional().nullable(),
	code: stringType().optional().nullable(),
	name: stringType().min(1),
	description: stringType().optional().nullable(),
	country: stringType().default("Nigeria"),
	region: stringType().optional().nullable(),
	city: stringType().optional().nullable(),
	currency: stringType().default("USD"),
	delivery_method: enumType([
		"design_bid_build",
		"design_build",
		"epc",
		"ppp",
		"ipd",
		"construction_management",
		"other"
	]).default("design_bid_build"),
	contract_type: stringType().optional().nullable(),
	client_name: stringType().optional().nullable(),
	contractor_name: stringType().optional().nullable(),
	budget: coerce.number().default(0),
	contingency: coerce.number().default(0),
	start_date: stringType().optional().nullable(),
	end_date: stringType().optional().nullable(),
	status: enumType([
		"planning",
		"active",
		"on_hold",
		"completed",
		"cancelled"
	]).default("planning"),
	health: enumType([
		"green",
		"amber",
		"red",
		"unknown"
	]).default("unknown"),
	progress_percent: coerce.number().min(0).max(100).default(0),
	esg_score: coerce.number().default(0),
	latitude: coerce.number().min(-90).max(90).optional().nullable(),
	longitude: coerce.number().min(-180).max(180).optional().nullable()
}).parse(d)).handler(async ({ data, context }) => {
	const payload = {
		...data,
		owner_id: context.userId
	};
	const { data: row, error } = data.id ? await context.supabase.from("projects").update(payload).eq("id", data.id).select().single() : await context.supabase.from("projects").insert(payload).select().single();
	if (error) throw new Error(error.message);
	await context.supabase.from("project_audit_log").insert({
		project_id: row.id,
		actor_id: context.userId,
		module: "projects",
		action: data.id ? "update" : "create",
		entity_id: row.id,
		details: { name: row.name }
	});
	return row;
});
var deleteProject = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { error } = await context.supabase.from("projects").delete().eq("id", data.id);
	if (error) throw new Error(error.message);
	return { ok: true };
});
var listChildren = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: childTableSchema,
	projectId: stringType().uuid()
}).parse(d)).handler(async ({ data, context }) => {
	const { data: rows, error } = await context.supabase.from(data.table).select("*").eq("project_id", data.projectId).order("created_at", { ascending: false });
	if (error) throw new Error(error.message);
	return rows ?? [];
});
var upsertChild = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: childTableSchema,
	projectId: stringType().uuid(),
	id: stringType().uuid().optional(),
	values: recordType(stringType(), anyType())
}).parse(d)).handler(async ({ data, context }) => {
	const payload = {
		...data.values,
		project_id: data.projectId,
		created_by: context.userId
	};
	for (const k of Object.keys(payload)) if (payload[k] === "") payload[k] = null;
	const { data: row, error } = data.id ? await context.supabase.from(data.table).update(payload).eq("id", data.id).select().single() : await context.supabase.from(data.table).insert(payload).select().single();
	if (error) throw new Error(error.message);
	if (data.table === "change_orders" && payload.status === "approved" && payload.cost_delta !== void 0) {
		const co = row;
		if (Number(co.cost_delta) !== 0) await context.supabase.from("cost_items").insert({
			project_id: data.projectId,
			category: "change_order",
			description: `CO: ${co.title}`,
			budget: 0,
			committed: Number(co.cost_delta),
			actual: 0,
			forecast: Number(co.cost_delta),
			currency: co.currency,
			source_type: "change_orders",
			source_id: co.id,
			created_by: context.userId
		});
	}
	if (data.table === "rfis" && payload.cost_impact) {
		const rfi = row;
		if (Number(rfi.cost_impact) > 0 && !data.id) await context.supabase.from("cost_items").insert({
			project_id: data.projectId,
			category: "rfi_impact",
			description: `RFI: ${rfi.subject}`,
			budget: 0,
			committed: 0,
			actual: 0,
			forecast: Number(rfi.cost_impact),
			currency: rfi.currency,
			source_type: "rfis",
			source_id: rfi.id,
			created_by: context.userId
		});
	}
	await context.supabase.from("project_audit_log").insert({
		project_id: data.projectId,
		actor_id: context.userId,
		module: data.table,
		action: data.id ? "update" : "create",
		entity_id: row.id,
		details: payload
	});
	return row;
});
var deleteChild = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: childTableSchema,
	projectId: stringType().uuid(),
	id: stringType().uuid()
}).parse(d)).handler(async ({ data, context }) => {
	const { error } = await context.supabase.from(data.table).delete().eq("id", data.id);
	if (error) throw new Error(error.message);
	await context.supabase.from("project_audit_log").insert({
		project_id: data.projectId,
		actor_id: context.userId,
		module: data.table,
		action: "delete",
		entity_id: data.id
	});
	return { ok: true };
});
var getProjectEvm = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { data: rows, error } = await context.supabase.rpc("calculate_evm", { _project_id: data.projectId });
	if (error) throw new Error(error.message);
	const row = rows?.[0];
	return row ? {
		pv: Number(row.pv),
		ev: Number(row.ev),
		ac: Number(row.ac),
		cpi: Number(row.cpi),
		spi: Number(row.spi),
		eac: Number(row.eac),
		etc: Number(row.etc),
		bac: Number(row.bac)
	} : {
		pv: 0,
		ev: 0,
		ac: 0,
		cpi: 1,
		spi: 1,
		eac: 0,
		etc: 0,
		bac: 0
	};
});
var getProjectsDashboard = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
	const [projectsR, risksR, issuesR, rfisR, cosR, safetyR] = await Promise.all([
		context.supabase.from("projects").select("id,name,country,currency,status,health,progress_percent,budget,start_date,end_date"),
		context.supabase.from("risks").select("id,score,status"),
		context.supabase.from("issues").select("id,priority,status"),
		context.supabase.from("rfis").select("id,status,cost_impact"),
		context.supabase.from("change_orders").select("id,status,cost_delta"),
		context.supabase.from("safety_incidents").select("id,severity,status")
	]);
	const projects = projectsR.data ?? [];
	const risks = risksR.data ?? [];
	const issues = issuesR.data ?? [];
	const rfis = rfisR.data ?? [];
	const cos = cosR.data ?? [];
	const safety = safetyR.data ?? [];
	const byCountry = {};
	const byHealth = {
		green: 0,
		amber: 0,
		red: 0,
		unknown: 0
	};
	let totalBudget = 0;
	for (const p of projects) {
		byCountry[p.country ?? "—"] = (byCountry[p.country ?? "—"] ?? 0) + 1;
		byHealth[p.health ?? "unknown"] = (byHealth[p.health ?? "unknown"] ?? 0) + 1;
		totalBudget += Number(p.budget ?? 0);
	}
	return {
		totalProjects: projects.length,
		activeProjects: projects.filter((p) => p.status === "active").length,
		totalBudgetUsd: totalBudget,
		byCountry,
		byHealth,
		highRisks: risks.filter((r) => (r.score ?? 0) >= 15 && r.status === "open").length,
		openIssues: issues.filter((i) => i.status === "open").length,
		openRfis: rfis.filter((r) => r.status === "open").length,
		pendingChangeOrders: cos.filter((c) => c.status === "in_review" || c.status === "draft").length,
		openSafetyIncidents: safety.filter((s) => s.status === "open").length,
		avgProgress: projects.length > 0 ? Math.round(projects.reduce((a, p) => a + Number(p.progress_percent ?? 0), 0) / projects.length) : 0,
		projects
	};
});
var getGanttData = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	versionId: stringType().uuid().nullable().optional()
}).parse(d)).handler(async ({ data, context }) => {
	let versionId = data.versionId ?? null;
	let versionsExist = false;
	const versionsR = await context.supabase.from("schedule_versions").select("id,is_current").eq("project_id", data.projectId);
	if (!versionsR.error && versionsR.data && versionsR.data.length) {
		versionsExist = true;
		if (!versionId) versionId = versionsR.data.find((v) => v.is_current)?.id ?? versionsR.data[0].id;
	}
	let q = context.supabase.from("schedule_tasks").select("id,name,wbs,start_date,end_date,duration_days,percent_complete,predecessors,is_critical,float_days,baseline_start,baseline_end,dependency_type,lag_days,weather_impact_days,early_start,early_finish,late_start,late_finish,version_id,external_id").eq("project_id", data.projectId).order("start_date", {
		ascending: true,
		nullsFirst: false
	});
	if (versionsExist && versionId) q = q.eq("version_id", versionId);
	const [tasksR, weatherR] = await Promise.all([q, context.supabase.from("weather_events").select("event_date,condition,severity,impact_days").eq("project_id", data.projectId)]);
	if (tasksR.error) throw new Error(tasksR.error.message);
	const tasks = tasksR.data ?? [];
	const allDates = tasks.flatMap((t) => [
		t.start_date,
		t.end_date,
		t.early_start,
		t.early_finish
	]).filter(Boolean);
	const minDate = allDates.length ? allDates.reduce((a, b) => a < b ? a : b) : null;
	const maxDate = allDates.length ? allDates.reduce((a, b) => a > b ? a : b) : null;
	return {
		tasks,
		weather: weatherR.data ?? [],
		minDate,
		maxDate,
		versionId
	};
});
var recalcCpm = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { data: rows, error } = await context.supabase.rpc("recalc_cpm", { _project_id: data.projectId });
	if (error) throw new Error(error.message);
	return rows?.[0] ?? {
		tasks_updated: 0,
		critical_count: 0,
		project_finish: null
	};
});
var importedTaskSchema = objectType({
	external_id: stringType(),
	name: stringType().min(1),
	wbs: stringType().nullable(),
	start_date: stringType().nullable(),
	end_date: stringType().nullable(),
	duration_days: numberType().nullable(),
	percent_complete: numberType().min(0).max(100).default(0),
	predecessors: stringType().nullable(),
	lag_days: numberType().default(0),
	dependency_type: stringType().default("FS")
});
var importCalendarSchema = objectType({
	name: stringType().min(1).max(120),
	country: stringType().max(4).nullable().optional(),
	timezone: stringType().min(1).max(64),
	workdays: stringType().regex(/^.{7}$/, "workdays must be 7 chars"),
	hours_per_day: numberType().positive().max(24),
	holidays: arrayType(stringType().regex(/^\d{4}-\d{2}-\d{2}$/)).max(2e3).default([])
}).nullable().optional();
var importScheduleTasks = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	source: enumType(["primavera_p6", "ms_project_xml"]),
	mode: enumType([
		"new_version",
		"replace_all",
		"update_current"
	]).default("new_version"),
	versionName: stringType().min(1).max(160).optional(),
	versionNotes: stringType().max(2e3).optional(),
	replace: booleanType().default(false),
	tasks: arrayType(importedTaskSchema).min(1).max(5e3),
	calendar: importCalendarSchema,
	snap_to_workdays: booleanType().default(true)
}).parse(d)).handler(async ({ data, context }) => {
	const proj = await context.supabase.from("projects").select("id").eq("id", data.projectId).maybeSingle();
	if (proj.error) throw new Error(proj.error.message);
	if (!proj.data) throw new Error("Project not found or access denied.");
	const effectiveMode = data.replace ? "replace_all" : data.mode;
	if (effectiveMode === "replace_all") {
		const delV = await context.supabase.from("schedule_versions").delete().eq("project_id", data.projectId);
		if (delV.error) throw new Error(`Failed to clear prior versions: ${delV.error.message}`);
		const delT = await context.supabase.from("schedule_tasks").delete().eq("project_id", data.projectId).is("version_id", null);
		if (delT.error) throw new Error(`Failed to clear legacy tasks: ${delT.error.message}`);
	}
	let calendarId = null;
	const cal = data.calendar ?? null;
	if (cal) {
		await context.supabase.from("project_calendars").update({ is_default: false }).eq("project_id", data.projectId);
		const insCal = await context.supabase.from("project_calendars").insert({
			project_id: data.projectId,
			name: cal.name,
			country: cal.country ?? null,
			workdays: cal.workdays,
			hours_per_day: cal.hours_per_day,
			holidays: cal.holidays,
			is_default: true,
			created_by: context.userId
		}).select("id").single();
		if (insCal.error) throw new Error(`Calendar create failed: ${insCal.error.message}`);
		calendarId = insCal.data.id;
	}
	let versionRow = null;
	if (effectiveMode === "update_current") {
		const cur = await context.supabase.from("schedule_versions").select("id,version_no").eq("project_id", data.projectId).eq("is_current", true).maybeSingle();
		if (cur.error) throw new Error(cur.error.message);
		if (cur.data) {
			const delT = await context.supabase.from("schedule_tasks").delete().eq("version_id", cur.data.id);
			if (delT.error) throw new Error(`Failed to clear current version tasks: ${delT.error.message}`);
			const upd = await context.supabase.from("schedule_versions").update({
				name: data.versionName ?? `v${cur.data.version_no} (updated)`,
				source: data.source,
				notes: data.versionNotes ?? null,
				calendar_id: calendarId
			}).eq("id", cur.data.id).select("id,version_no").single();
			if (upd.error) throw new Error(upd.error.message);
			versionRow = upd.data;
		}
	}
	if (!versionRow) {
		const nextNo = ((await context.supabase.from("schedule_versions").select("version_no").eq("project_id", data.projectId).order("version_no", { ascending: false }).limit(1).maybeSingle()).data?.version_no ?? 0) + 1;
		await context.supabase.from("schedule_versions").update({ is_current: false }).eq("project_id", data.projectId).eq("is_current", true);
		const insV = await context.supabase.from("schedule_versions").insert({
			project_id: data.projectId,
			version_no: nextNo,
			name: data.versionName ?? `v${nextNo} — ${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`,
			source: data.source,
			notes: data.versionNotes ?? null,
			calendar_id: calendarId,
			is_current: true,
			created_by: context.userId
		}).select("id,version_no").single();
		if (insV.error) throw new Error(`Version create failed: ${insV.error.message}`);
		versionRow = insV.data;
	}
	const snap = (iso, direction) => {
		if (!iso || !cal || !data.snap_to_workdays) return iso;
		const isWork = (d) => {
			const wd = ((/* @__PURE__ */ new Date(`${d}T00:00:00Z`)).getUTCDay() + 6) % 7;
			return cal.workdays[wd] !== "_" && cal.workdays[wd] === [
				"M",
				"T",
				"W",
				"T",
				"F",
				"S",
				"S"
			][wd] && !cal.holidays.includes(d);
		};
		const step = direction === "forward" ? 1 : -1;
		let d = iso;
		for (let i = 0; i < 30 && !isWork(d); i++) {
			const dt = /* @__PURE__ */ new Date(`${d}T00:00:00Z`);
			dt.setUTCDate(dt.getUTCDate() + step);
			d = dt.toISOString().slice(0, 10);
		}
		return d;
	};
	let snapped = 0;
	const rows = data.tasks.map((t) => {
		const s = snap(t.start_date, "forward");
		const e = snap(t.end_date, "backward");
		if (s !== t.start_date || e !== t.end_date) snapped++;
		return {
			project_id: data.projectId,
			created_by: context.userId,
			name: t.name.slice(0, 500),
			wbs: t.wbs,
			start_date: s,
			end_date: e,
			duration_days: t.duration_days,
			percent_complete: t.percent_complete,
			lag_days: t.lag_days,
			dependency_type: t.dependency_type,
			calendar_id: calendarId,
			version_id: versionRow.id,
			external_id: t.external_id,
			description: `Imported (${data.source}) · ext_id=${t.external_id}`
		};
	});
	const inserted = [];
	for (let i = 0; i < rows.length; i += 500) {
		const chunk = rows.slice(i, i + 500);
		const ins = await context.supabase.from("schedule_tasks").insert(chunk).select("id,external_id");
		if (ins.error) throw new Error(`Insert failed at chunk ${i}: ${ins.error.message}`);
		inserted.push(...ins.data ?? []);
	}
	const extToId = /* @__PURE__ */ new Map();
	for (const r of inserted) if (r.external_id) extToId.set(r.external_id, r.id);
	let linkUpdates = 0;
	for (const t of data.tasks) {
		if (!t.predecessors) continue;
		const id = extToId.get(t.external_id);
		if (!id) continue;
		const mapped = t.predecessors.split(",").map((s) => extToId.get(s.trim())).filter(Boolean).join(",");
		if (!mapped) continue;
		const upd = await context.supabase.from("schedule_tasks").update({ predecessors: mapped }).eq("id", id);
		if (upd.error) throw new Error(`Predecessor link failed: ${upd.error.message}`);
		linkUpdates++;
	}
	await context.supabase.from("schedule_versions").update({ task_count: inserted.length }).eq("id", versionRow.id);
	const cpmRow = (await context.supabase.rpc("recalc_cpm", { _project_id: data.projectId })).data?.[0];
	return {
		inserted: inserted.length,
		linked: linkUpdates,
		snapped,
		calendar_id: calendarId,
		version_id: versionRow.id,
		version_no: versionRow.version_no,
		mode: effectiveMode,
		cpm: cpmRow ?? {
			tasks_updated: 0,
			critical_count: 0,
			project_finish: null
		}
	};
});
var listScheduleVersions = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const r = await context.supabase.from("schedule_versions").select("id,version_no,name,source,notes,calendar_id,task_count,is_current,created_at,created_by").eq("project_id", data.projectId).order("version_no", { ascending: false });
	if (r.error) throw new Error(r.error.message);
	return r.data ?? [];
});
var setCurrentScheduleVersion = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	versionId: stringType().uuid()
}).parse(d)).handler(async ({ data, context }) => {
	const v = await context.supabase.from("schedule_versions").select("id").eq("id", data.versionId).eq("project_id", data.projectId).maybeSingle();
	if (v.error) throw new Error(v.error.message);
	if (!v.data) throw new Error("Version not found for this project.");
	const demote = await context.supabase.from("schedule_versions").update({ is_current: false }).eq("project_id", data.projectId).eq("is_current", true);
	if (demote.error) throw new Error(demote.error.message);
	const promote = await context.supabase.from("schedule_versions").update({ is_current: true }).eq("id", data.versionId);
	if (promote.error) throw new Error(promote.error.message);
	await context.supabase.rpc("recalc_cpm", { _project_id: data.projectId });
	return { ok: true };
});
var deleteScheduleVersion = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	versionId: stringType().uuid()
}).parse(d)).handler(async ({ data, context }) => {
	const cur = await context.supabase.from("schedule_versions").select("id,is_current").eq("id", data.versionId).eq("project_id", data.projectId).maybeSingle();
	if (cur.error) throw new Error(cur.error.message);
	if (!cur.data) throw new Error("Version not found.");
	const del = await context.supabase.from("schedule_versions").delete().eq("id", data.versionId);
	if (del.error) throw new Error(del.error.message);
	if (cur.data.is_current) {
		const next = await context.supabase.from("schedule_versions").select("id").eq("project_id", data.projectId).order("version_no", { ascending: false }).limit(1).maybeSingle();
		if (next.data) await context.supabase.from("schedule_versions").update({ is_current: true }).eq("id", next.data.id);
	}
	return { ok: true };
});
var getResourceUtilization = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { data: rows, error } = await context.supabase.rpc("resource_utilization", { _project_id: data.projectId });
	if (error) throw new Error(error.message);
	return rows ?? [];
});
var getWorkforceForecast = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { data: assigns, error } = await context.supabase.from("resource_assignments").select("start_date,end_date,hours_per_day,resource_id,resources(name,resource_type)").eq("project_id", data.projectId);
	if (error) throw new Error(error.message);
	const byMonth = {};
	for (const a of assigns ?? []) {
		const start = new Date(a.start_date);
		const end = new Date(a.end_date);
		const cursor = new Date(start);
		while (cursor <= end) {
			const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
			if (!byMonth[key]) byMonth[key] = {
				labor: 0,
				equipment: 0,
				subcontractor: 0,
				material: 0,
				total: 0
			};
			const type = a.resources?.resource_type ?? "labor";
			const bucket = type in byMonth[key] ? type : "labor";
			byMonth[key][bucket] += Number(a.hours_per_day);
			byMonth[key].total += Number(a.hours_per_day);
			cursor.setDate(cursor.getDate() + 1);
		}
	}
	return Object.entries(byMonth).sort(([a], [b]) => a < b ? -1 : 1).map(([month, v]) => ({
		month,
		...v
	}));
});
var askProjectsAi = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	question: stringType().min(2),
	projectId: stringType().uuid().optional(),
	includeBim: booleanType().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const key = process.env.LOVABLE_API_KEY;
	if (!key) throw new Error("LOVABLE_API_KEY missing");
	let projectCtx = {};
	if (data.projectId) {
		const [pR, risksR, issuesR, evmR, tasksR] = await Promise.all([
			context.supabase.from("projects").select("*").eq("id", data.projectId).maybeSingle(),
			context.supabase.from("risks").select("title,score,status,mitigation").eq("project_id", data.projectId).limit(20),
			context.supabase.from("issues").select("title,priority,status").eq("project_id", data.projectId).limit(20),
			context.supabase.rpc("calculate_evm", { _project_id: data.projectId }),
			context.supabase.from("schedule_tasks").select("name,is_critical,float_days,percent_complete,end_date").eq("project_id", data.projectId).order("end_date", { ascending: false }).limit(15)
		]);
		projectCtx = {
			project: pR.data,
			risks: risksR.data,
			issues: issuesR.data,
			evm: evmR.data?.[0],
			criticalTasks: (tasksR.data ?? []).filter((t) => t.is_critical)
		};
		if (data.includeBim) {
			const [clashR, twinsR, utilR] = await Promise.all([
				context.supabase.from("bim_clashes").select("title,severity,status,cost_impact").eq("project_id", data.projectId).limit(20),
				context.supabase.from("bim_digital_twins").select("name,status,asset_type").eq("project_id", data.projectId).limit(10),
				context.supabase.rpc("resource_utilization", { _project_id: data.projectId })
			]);
			projectCtx.bimClashes = clashR.data;
			projectCtx.digitalTwins = twinsR.data;
			projectCtx.resourceUtilization = utilR.data;
		}
	} else {
		const { data: projects } = await context.supabase.from("projects").select("name,country,status,health,progress_percent,budget,currency").limit(50);
		projectCtx = { projects };
	}
	const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${key}`
		},
		body: JSON.stringify({
			model: "google/gemini-3-flash-preview",
			messages: [{
				role: "system",
				content: `You are the ETCONX Projects AI Copilot for a global digital construction platform.
You analyze portfolio, project, EVM, schedule, critical path, risk, BIM clash, digital twin and resource utilization data.
Reply concisely with bullet points. Always include currency where relevant.
Surface proactive alerts: cost overrun risk, schedule slip, overallocated resources, unresolved critical clashes, predicted completion delay.
End with a "Recommended Actions" section (max 3 items).
If data is empty for an area, state it plainly.`
			}, {
				role: "user",
				content: `Live data:\n${JSON.stringify(projectCtx).slice(0, 14e3)}\n\nQuestion: ${data.question}`
			}]
		})
	});
	if (res.status === 429) throw new Error("AI rate limit reached. Please try again shortly.");
	if (res.status === 402) throw new Error("AI credits exhausted. Add credits in workspace settings.");
	if (!res.ok) throw new Error(`AI error ${res.status}`);
	return { answer: (await res.json()).choices?.[0]?.message?.content ?? "No response." };
});
function normalRand() {
	const u = Math.max(Math.random(), 1e-9);
	const v = Math.random();
	return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function pctile(arr, p) {
	if (arr.length === 0) return 0;
	return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(p / 100 * (arr.length - 1))))];
}
var runMonteCarlo = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	iterations: coerce.number().min(100).max(2e4).default(2e3),
	notes: stringType().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const [risksR, projR] = await Promise.all([context.supabase.from("risks").select("probability,impact").eq("project_id", data.projectId).eq("status", "open"), context.supabase.from("projects").select("budget,start_date,end_date").eq("id", data.projectId).maybeSingle()]);
	if (risksR.error) throw new Error(risksR.error.message);
	if (projR.error) throw new Error(projR.error.message);
	const list = risksR.data ?? [];
	const budget = Number(projR.data?.budget ?? 0);
	const durationDays = projR.data?.start_date && projR.data?.end_date ? Math.max(30, Math.round((new Date(projR.data.end_date).getTime() - new Date(projR.data.start_date).getTime()) / 864e5)) : 365;
	const costs = [];
	const days = [];
	for (let i = 0; i < data.iterations; i++) {
		let c = 0, d = 0;
		for (const r of list) {
			const p = Math.min(1, Math.max(0, Number(r.probability ?? 3) / 5));
			if (Math.random() < p) {
				const impact = Number(r.impact ?? 3);
				const noise = .7 + Math.abs(normalRand()) * .4;
				c += budget * (impact / 100) * noise;
				d += durationDays * (impact / 100) * 1.5 * noise;
			}
		}
		costs.push(c);
		days.push(d);
	}
	costs.sort((a, b) => a - b);
	days.sort((a, b) => a - b);
	const min = costs[0] ?? 0;
	const max = costs[costs.length - 1] ?? 0;
	const buckets = 30;
	const dist = [];
	if (max > min) {
		const w = (max - min) / buckets;
		const counts = new Array(buckets).fill(0);
		for (const v of costs) {
			const b = Math.min(buckets - 1, Math.floor((v - min) / w));
			counts[b]++;
		}
		for (let i = 0; i < buckets; i++) dist.push({
			x: Math.round(min + w * (i + .5)),
			count: counts[i]
		});
	}
	const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1);
	const result = {
		project_id: data.projectId,
		run_by: context.userId,
		iterations: data.iterations,
		p10_cost: pctile(costs, 10),
		p50_cost: pctile(costs, 50),
		p80_cost: pctile(costs, 80),
		p90_cost: pctile(costs, 90),
		p10_days: Math.round(pctile(days, 10)),
		p50_days: Math.round(pctile(days, 50)),
		p80_days: Math.round(pctile(days, 80)),
		p90_days: Math.round(pctile(days, 90)),
		mean_cost: mean(costs),
		mean_days: mean(days),
		distribution: dist,
		notes: data.notes ?? null
	};
	const { data: row, error: insErr } = await context.supabase.from("risk_simulations").insert(result).select().single();
	if (insErr) throw new Error(insErr.message);
	return row;
});
var listRiskSimulations = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { data: rows, error } = await context.supabase.from("risk_simulations").select("*").eq("project_id", data.projectId).order("created_at", { ascending: false });
	if (error) throw new Error(error.message);
	return rows ?? [];
});
var deleteRiskSimulation = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { error } = await context.supabase.from("risk_simulations").delete().eq("id", data.id);
	if (error) throw new Error(error.message);
	return { ok: true };
});
var getRiskHeatmap = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { data: rows, error } = await context.supabase.from("risks").select("probability,impact,title,status").eq("project_id", data.projectId);
	if (error) throw new Error(error.message);
	const grid = Array.from({ length: 5 }, () => new Array(5).fill(0));
	const titles = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => []));
	for (const r of rows ?? []) {
		const p = Math.min(5, Math.max(1, Number(r.probability ?? 3)));
		const i = Math.min(5, Math.max(1, Number(r.impact ?? 3)));
		grid[5 - p][i - 1]++;
		titles[5 - p][i - 1].push(r.title);
	}
	return {
		grid,
		titles
	};
});
var signDailyLogUpload = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	logId: stringType().uuid(),
	filename: stringType().min(1)
}).parse(d)).handler(async ({ data, context }) => {
	const safe = data.filename.replace(/[^a-zA-Z0-9_.-]/g, "_");
	const path = `${data.projectId}/${data.logId}/${Date.now()}_${safe}`;
	const { data: signed, error } = await context.supabase.storage.from("daily-log-photos").createSignedUploadUrl(path);
	if (error) throw new Error(error.message);
	return {
		path,
		token: signed.token,
		signedUrl: signed.signedUrl
	};
});
var attachDailyLogPhoto = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	logId: stringType().uuid(),
	path: stringType().min(1)
}).parse(d)).handler(async ({ data, context }) => {
	const { data: row, error } = await context.supabase.from("daily_logs").select("photos").eq("id", data.logId).maybeSingle();
	if (error) throw new Error(error.message);
	const next = [...Array.isArray(row?.photos) ? row.photos : [], data.path];
	const { error: uErr } = await context.supabase.from("daily_logs").update({ photos: next }).eq("id", data.logId);
	if (uErr) throw new Error(uErr.message);
	return {
		ok: true,
		photos: next
	};
});
var getDailyLogPhotoUrls = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ logId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { data: row, error } = await context.supabase.from("daily_logs").select("photos,project_id").eq("id", data.logId).maybeSingle();
	if (error) throw new Error(error.message);
	const paths = Array.isArray(row?.photos) ? row.photos : [];
	if (paths.length === 0) return { photos: [] };
	const { data: signed, error: sErr } = await context.supabase.storage.from("daily-log-photos").createSignedUrls(paths, 3600);
	if (sErr) throw new Error(sErr.message);
	return { photos: (signed ?? []).map((s, i) => ({
		path: paths[i],
		url: s.signedUrl ?? ""
	})) };
});
var getProjectsMap = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => input ?? {}).handler(async ({ data, context }) => {
	const limit = Math.min(Math.max(Number(data.limit ?? 2e3), 1), 5e3);
	let q = context.supabase.from("projects").select("id,name,country,status,health,progress_percent,latitude,longitude,budget,currency,delivery_method").not("latitude", "is", null).not("longitude", "is", null).limit(limit);
	if (data.country) q = q.eq("country", data.country);
	if (data.delivery_method) q = q.eq("delivery_method", data.delivery_method);
	if (data.search && data.search.trim()) {
		const s = data.search.trim().replace(/[,%()]/g, " ");
		q = q.or(`name.ilike.%${s}%,country.ilike.%${s}%`);
	}
	const pR = await q;
	if (pR.error) throw new Error(pR.error.message);
	const projects = pR.data ?? [];
	const ids = projects.map((p) => p.id);
	let riskByProject = /* @__PURE__ */ new Map();
	if (ids.length > 0) {
		const rR = await context.supabase.from("risks").select("project_id,score,status").in("project_id", ids).eq("status", "open");
		for (const r of rR.data ?? []) {
			const cur = riskByProject.get(r.project_id) ?? 0;
			riskByProject.set(r.project_id, Math.max(cur, Number(r.score ?? 0)));
		}
	}
	const withRisk = projects.filter((p) => p.latitude != null && p.longitude != null).map((p) => {
		const top = riskByProject.get(p.id) ?? 0;
		const risk_level = top >= 20 ? "critical" : top >= 15 ? "high" : top >= 8 ? "medium" : "low";
		return {
			...p,
			top_risk_score: top,
			risk_level
		};
	});
	const filtered = data.risk_level ? withRisk.filter((p) => p.risk_level === data.risk_level) : withRisk;
	return {
		markers: filtered,
		total: filtered.length,
		truncated: projects.length >= limit
	};
});
var getProjectsMapFacets = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
	const { data, error } = await context.supabase.from("projects").select("country,delivery_method").not("latitude", "is", null).not("longitude", "is", null);
	if (error) throw new Error(error.message);
	return {
		countries: Array.from(new Set((data ?? []).map((r) => r.country).filter(Boolean))).sort(),
		delivery_methods: Array.from(new Set((data ?? []).map((r) => r.delivery_method).filter(Boolean))).sort()
	};
});
var getExecReport = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
	const [pR, rR, sR, cR, poR] = await Promise.all([
		context.supabase.from("projects").select("id,name,country,currency,status,health,progress_percent,budget,esg_score").limit(100),
		context.supabase.from("risks").select("id,project_id,title,score,status").gte("score", 15).eq("status", "open").limit(50),
		context.supabase.from("safety_incidents").select("id,project_id,severity,status").eq("status", "open").limit(50),
		context.supabase.from("cost_items").select("project_id,budget,actual,earned_value,planned_value").limit(500),
		context.supabase.from("portfolios").select("id,name,capital_allocation,currency,esg_score").limit(50)
	]);
	const projects = pR.data ?? [];
	const cost = cR.data ?? [];
	const sumBy = (id, k) => cost.filter((c) => c.project_id === id).reduce((s, c) => s + Number(c[k] ?? 0), 0);
	return {
		generated_at: (/* @__PURE__ */ new Date()).toISOString(),
		portfolios: poR.data ?? [],
		projects: projects.map((p) => ({
			...p,
			cost_budget: sumBy(p.id, "budget"),
			cost_actual: sumBy(p.id, "actual"),
			ev: sumBy(p.id, "earned_value"),
			pv: sumBy(p.id, "planned_value")
		})),
		highRisks: rR.data ?? [],
		openSafety: sR.data ?? [],
		totals: {
			totalBudget: projects.reduce((s, p) => s + Number(p.budget ?? 0), 0),
			avgEsg: projects.length ? Math.round(projects.reduce((s, p) => s + Number(p.esg_score ?? 0), 0) / projects.length) : 0,
			byCountry: projects.reduce((acc, p) => {
				const c = p.country || "—";
				acc[c] = (acc[c] ?? 0) + 1;
				return acc;
			}, {})
		}
	};
});
//#endregion
export { signDailyLogUpload as A, listPrograms as C, recalcCpm as D, listScheduleVersions as E, upsertPortfolio as M, upsertProgram as N, runMonteCarlo as O, upsertProject as P, listPortfolios as S, listRiskSimulations as T, getResourceUtilization as _, deleteProgram as a, importScheduleTasks as b, deleteScheduleVersion as c, getGanttData as d, getProject as f, getProjectsMapFacets as g, getProjectsMap as h, deletePortfolio as i, upsertChild as j, setCurrentScheduleVersion as k, getDailyLogPhotoUrls as l, getProjectsDashboard as m, attachDailyLogPhoto as n, deleteProject as o, getProjectEvm as p, deleteChild as r, deleteRiskSimulation as s, askProjectsAi as t, getExecReport as u, getRiskHeatmap as v, listProjects as w, listChildren as x, getWorkforceForecast as y };

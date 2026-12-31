import { t as demoServerFn } from "./demo-fn-BZXVU2-Y.mjs";
import { a as enumType, c as objectType, l as recordType, n as arrayType, r as booleanType, s as numberType, t as anyType, u as stringType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/projects-enterprise.functions-Rz-mUVWE.js
var requireSupabaseAuth = void 0;
var uuid = stringType().uuid();
var ragFor = (score) => score >= 80 ? "green" : score >= 60 ? "amber" : "red";
var getProjectHealth = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: uuid }).parse(d)).handler(async ({ data, context }) => {
	const { data: dims, error } = await context.supabase.rpc("project_health_dimensions", { _project_id: data.projectId });
	if (error) throw new Error(error.message);
	const rows = (dims ?? []).map((d) => ({
		dimension: d.dimension,
		score: Number(d.score ?? 0),
		detail: d.detail ?? "",
		rag: ragFor(Number(d.score ?? 0))
	}));
	const overall = rows.length ? Math.round(rows.reduce((s, r) => s + r.score, 0) / rows.length) : 0;
	return {
		dimensions: rows,
		overall,
		rag: ragFor(overall)
	};
});
var snapshotProjectHealth = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: uuid,
	commentary: stringType().optional(),
	correctiveActions: stringType().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const { data: dims, error } = await context.supabase.rpc("project_health_dimensions", { _project_id: data.projectId });
	if (error) throw new Error(error.message);
	const rows = (dims ?? []).map((d) => ({
		dimension: d.dimension,
		score: Number(d.score ?? 0),
		rag: ragFor(Number(d.score ?? 0)),
		detail: d.detail ?? ""
	}));
	const overall = rows.length ? Math.round(rows.reduce((s, r) => s + r.score, 0) / rows.length) : 0;
	const rag = ragFor(overall);
	const { data: snap, error: sErr } = await context.supabase.from("project_health_snapshots").insert({
		project_id: data.projectId,
		overall_score: overall,
		overall_rag: rag,
		dimensions: rows,
		commentary: data.commentary ?? null,
		corrective_actions: data.correctiveActions ?? null,
		created_by: context.userId
	}).select().single();
	if (sErr) throw new Error(sErr.message);
	await context.supabase.from("projects").update({ health: rag }).eq("id", data.projectId);
	await context.supabase.from("project_audit_log").insert({
		project_id: data.projectId,
		actor_id: context.userId,
		module: "project_health",
		action: "snapshot",
		entity_id: snap.id
	});
	return snap;
});
var listHealthSnapshots = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: uuid }).parse(d)).handler(async ({ data, context }) => {
	const { data: rows, error } = await context.supabase.from("project_health_snapshots").select("*").eq("project_id", data.projectId).order("captured_at", { ascending: false }).limit(50);
	if (error) throw new Error(error.message);
	return rows ?? [];
});
var listBaselines = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: uuid }).parse(d)).handler(async ({ data, context }) => {
	const { data: rows, error } = await context.supabase.from("project_baselines").select("*").eq("project_id", data.projectId).order("created_at", { ascending: false });
	if (error) throw new Error(error.message);
	return rows ?? [];
});
var createBaseline = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: uuid,
	name: stringType().min(1),
	baselineType: enumType([
		"schedule",
		"cost",
		"scope",
		"resource",
		"performance"
	]),
	description: stringType().optional(),
	effectiveDate: stringType().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const [{ data: tasks }, { data: costs }, { data: evm }] = await Promise.all([
		context.supabase.from("schedule_tasks").select("id,name,start_date,end_date,duration_days,percent_complete,is_critical").eq("project_id", data.projectId),
		context.supabase.from("cost_items").select("id,category,description,budget,committed,actual,forecast").eq("project_id", data.projectId),
		context.supabase.rpc("calculate_evm", { _project_id: data.projectId })
	]);
	const e = Array.isArray(evm) ? evm[0] : null;
	const { data: existing } = await context.supabase.from("project_baselines").select("version").eq("project_id", data.projectId).eq("baseline_type", data.baselineType).order("version", { ascending: false }).limit(1);
	const version = (existing?.[0]?.version ?? 0) + 1;
	const { data: row, error } = await context.supabase.from("project_baselines").insert({
		project_id: data.projectId,
		baseline_type: data.baselineType,
		version,
		name: data.name,
		description: data.description ?? null,
		effective_date: data.effectiveDate || null,
		snapshot: {
			tasks: tasks ?? [],
			costs: costs ?? []
		},
		totals: {
			taskCount: tasks?.length ?? 0,
			finish: (tasks ?? []).reduce((m, t) => t.end_date && (!m || t.end_date > m) ? t.end_date : m, null),
			budget: (costs ?? []).reduce((s, c) => s + Number(c.budget ?? 0), 0),
			bac: Number(e?.bac ?? 0),
			pv: Number(e?.pv ?? 0)
		},
		created_by: context.userId
	}).select().single();
	if (error) throw new Error(error.message);
	await context.supabase.from("project_audit_log").insert({
		project_id: data.projectId,
		actor_id: context.userId,
		module: "project_baselines",
		action: "create",
		entity_id: row.id
	});
	return row;
});
var approveBaseline = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: uuid,
	id: uuid
}).parse(d)).handler(async ({ data, context }) => {
	const { data: row, error } = await context.supabase.from("project_baselines").update({
		approval_status: "approved",
		approved_by: context.userId,
		approved_at: (/* @__PURE__ */ new Date()).toISOString(),
		locked: true
	}).eq("id", data.id).select().single();
	if (error) throw new Error(error.message);
	await context.supabase.from("project_audit_log").insert({
		project_id: data.projectId,
		actor_id: context.userId,
		module: "project_baselines",
		action: "approve",
		entity_id: data.id
	});
	return row;
});
var deleteBaseline = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: uuid }).parse(d)).handler(async ({ data, context }) => {
	const { error } = await context.supabase.from("project_baselines").delete().eq("id", data.id).eq("locked", false);
	if (error) throw new Error(error.message);
	return { ok: true };
});
var compareBaseline = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: uuid,
	id: uuid
}).parse(d)).handler(async ({ data, context }) => {
	const { data: base, error } = await context.supabase.from("project_baselines").select("*").eq("id", data.id).single();
	if (error) throw new Error(error.message);
	const snap = base.snapshot ?? {};
	const [{ data: tasks }, { data: costs }] = await Promise.all([context.supabase.from("schedule_tasks").select("id,name,start_date,end_date,percent_complete").eq("project_id", data.projectId), context.supabase.from("cost_items").select("id,budget,actual,forecast").eq("project_id", data.projectId)]);
	const baseTasks = new Map((snap.tasks ?? []).map((t) => [String(t.id), t]));
	const taskVariance = (tasks ?? []).map((t) => {
		const b = baseTasks.get(t.id);
		if (!b?.end_date || !t.end_date) return null;
		const days = Math.round((new Date(t.end_date).getTime() - new Date(b.end_date).getTime()) / 864e5);
		return days === 0 ? null : {
			id: t.id,
			name: t.name,
			baseline: b.end_date,
			current: t.end_date,
			varianceDays: days
		};
	}).filter(Boolean);
	const baselineBudget = (snap.costs ?? []).reduce((s, c) => s + Number(c.budget ?? 0), 0);
	const currentBudget = (costs ?? []).reduce((s, c) => s + Number(c.budget ?? 0), 0);
	const currentActual = (costs ?? []).reduce((s, c) => s + Number(c.actual ?? 0), 0);
	const currentForecast = (costs ?? []).reduce((s, c) => s + Number(c.forecast ?? 0), 0);
	return {
		baseline: {
			id: base.id,
			name: base.name,
			type: base.baseline_type,
			version: base.version
		},
		taskVariance: taskVariance.sort((a, b) => b.varianceDays - a.varianceDays).slice(0, 50),
		slippedTasks: taskVariance.filter((t) => t.varianceDays > 0).length,
		cost: {
			baselineBudget,
			currentBudget,
			budgetVariance: currentBudget - baselineBudget,
			currentActual,
			currentForecast,
			forecastVariance: currentForecast - baselineBudget
		}
	};
});
var recalcKpis = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: uuid }).parse(d)).handler(async ({ data, context }) => {
	const [{ data: evm }, { data: project }, { data: util }, { data: tasks }] = await Promise.all([
		context.supabase.rpc("calculate_evm", { _project_id: data.projectId }),
		context.supabase.from("projects").select("progress_percent,budget").eq("id", data.projectId).single(),
		context.supabase.rpc("resource_utilization", { _project_id: data.projectId }),
		context.supabase.from("schedule_tasks").select("percent_complete,end_date").eq("project_id", data.projectId)
	]);
	const e = Array.isArray(evm) ? evm[0] : null;
	const utilRows = util ?? [];
	const avgUtil = utilRows.length ? utilRows.reduce((s, r) => s + Number(r.utilization_pct ?? 0), 0) / utilRows.length : 0;
	const overdue = (tasks ?? []).filter((t) => t.end_date && t.end_date < (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) && Number(t.percent_complete ?? 0) < 100).length;
	const computed = {
		cpi: Number(e?.cpi ?? 1),
		spi: Number(e?.spi ?? 1),
		cost_variance: Number(e?.ev ?? 0) - Number(e?.ac ?? 0),
		schedule_variance: Number(e?.ev ?? 0) - Number(e?.pv ?? 0),
		eac: Number(e?.eac ?? 0),
		progress: Number(project?.progress_percent ?? 0),
		resource_utilization: Math.round(avgUtil * 10) / 10,
		overdue_activities: overdue
	};
	const { data: kpis } = await context.supabase.from("project_kpis").select("*").eq("project_id", data.projectId);
	let updated = 0;
	for (const k of kpis ?? []) {
		const key = (k.formula ?? "").trim().toLowerCase();
		if (!(key in computed)) continue;
		const value = computed[key];
		const history = Array.isArray(k.history) ? k.history : [];
		await context.supabase.from("project_kpis").update({
			current_value: value,
			last_calculated_at: (/* @__PURE__ */ new Date()).toISOString(),
			history: [...history.slice(-29), {
				at: (/* @__PURE__ */ new Date()).toISOString(),
				value
			}]
		}).eq("id", k.id);
		updated += 1;
	}
	return {
		updated,
		computed
	};
});
var seedStandardKpis = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: uuid }).parse(d)).handler(async ({ data, context }) => {
	const std = [
		{
			name: "Cost Performance Index",
			category: "cost",
			formula: "cpi",
			unit: "ratio",
			target_value: 1,
			threshold_amber: .95,
			threshold_red: .85
		},
		{
			name: "Schedule Performance Index",
			category: "schedule",
			formula: "spi",
			unit: "ratio",
			target_value: 1,
			threshold_amber: .95,
			threshold_red: .85
		},
		{
			name: "Cost Variance",
			category: "cost",
			formula: "cost_variance",
			unit: "currency",
			target_value: 0
		},
		{
			name: "Schedule Variance",
			category: "schedule",
			formula: "schedule_variance",
			unit: "currency",
			target_value: 0
		},
		{
			name: "Physical Progress",
			category: "schedule",
			formula: "progress",
			unit: "%",
			target_value: 100
		},
		{
			name: "Resource Utilization",
			category: "resources",
			formula: "resource_utilization",
			unit: "%",
			target_value: 85,
			threshold_amber: 95,
			threshold_red: 110
		},
		{
			name: "Overdue Activities",
			category: "productivity",
			formula: "overdue_activities",
			unit: "count",
			target_value: 0,
			threshold_amber: 3,
			threshold_red: 10
		},
		{
			name: "Estimate at Completion",
			category: "cost",
			formula: "eac",
			unit: "currency"
		}
	];
	const { data: existing } = await context.supabase.from("project_kpis").select("formula").eq("project_id", data.projectId);
	const have = new Set((existing ?? []).map((r) => r.formula));
	const toInsert = std.filter((s) => !have.has(s.formula)).map((s) => ({
		...s,
		project_id: data.projectId,
		created_by: context.userId
	}));
	if (toInsert.length) {
		const { error } = await context.supabase.from("project_kpis").insert(toInsert);
		if (error) throw new Error(error.message);
	}
	return { inserted: toInsert.length };
});
var listApprovals = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: uuid }).parse(d)).handler(async ({ data, context }) => {
	const { data: reqs, error } = await context.supabase.from("approval_requests").select("*").eq("project_id", data.projectId).order("created_at", { ascending: false });
	if (error) throw new Error(error.message);
	const { data: steps } = await context.supabase.from("approval_steps").select("*").eq("project_id", data.projectId).order("stage", { ascending: true });
	return (reqs ?? []).map((r) => ({
		...r,
		steps: (steps ?? []).filter((s) => s.request_id === r.id)
	}));
});
var createApproval = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: uuid,
	title: stringType().min(1),
	requestType: stringType().min(1),
	description: stringType().optional(),
	entityTable: stringType().optional(),
	entityId: stringType().uuid().optional(),
	valueAmount: numberType().default(0),
	currency: stringType().default("USD"),
	mode: enumType(["sequential", "parallel"]).default("sequential"),
	dueDate: stringType().optional(),
	approvers: arrayType(objectType({
		name: stringType().min(1),
		role: stringType().optional()
	})).min(1)
}).parse(d)).handler(async ({ data, context }) => {
	const { data: req, error } = await context.supabase.from("approval_requests").insert({
		project_id: data.projectId,
		title: data.title,
		request_type: data.requestType,
		description: data.description ?? null,
		entity_table: data.entityTable ?? null,
		entity_id: data.entityId ?? null,
		value_amount: data.valueAmount,
		currency: data.currency,
		mode: data.mode,
		due_date: data.dueDate || null,
		status: "in_review",
		requested_by: context.userId
	}).select().single();
	if (error) throw new Error(error.message);
	const steps = data.approvers.map((a, i) => ({
		request_id: req.id,
		project_id: data.projectId,
		stage: data.mode === "parallel" ? 1 : i + 1,
		approver_name: a.name,
		approver_role: a.role ?? null
	}));
	const { error: sErr } = await context.supabase.from("approval_steps").insert(steps);
	if (sErr) throw new Error(sErr.message);
	await context.supabase.from("project_audit_log").insert({
		project_id: data.projectId,
		actor_id: context.userId,
		module: "approval_requests",
		action: "create",
		entity_id: req.id
	});
	return req;
});
var decideApprovalStep = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: uuid,
	stepId: uuid,
	decision: enumType([
		"approved",
		"rejected",
		"returned",
		"delegated",
		"clarification"
	]),
	comments: stringType().optional(),
	delegateTo: stringType().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const { data: step, error } = await context.supabase.from("approval_steps").update({
		decision: data.decision === "delegated" ? "pending" : data.decision,
		approver_name: data.decision === "delegated" && data.delegateTo ? data.delegateTo : void 0,
		approver_id: context.userId,
		comments: data.comments ?? null,
		decided_at: data.decision === "delegated" ? null : (/* @__PURE__ */ new Date()).toISOString()
	}).eq("id", data.stepId).select().single();
	if (error) throw new Error(error.message);
	const { data: req } = await context.supabase.from("approval_requests").select("*").eq("id", step.request_id).single();
	const { data: all } = await context.supabase.from("approval_steps").select("*").eq("request_id", step.request_id);
	const steps = all ?? [];
	let status = req?.status ?? "in_review";
	if (steps.some((s) => s.decision === "rejected")) status = "rejected";
	else if (steps.every((s) => s.decision === "approved")) status = "approved";
	else if (steps.some((s) => s.decision === "returned")) status = "draft";
	const nextStage = Math.min(...steps.filter((s) => s.decision === "pending").map((s) => s.stage).concat([steps.length]));
	await context.supabase.from("approval_requests").update({
		status,
		current_stage: nextStage,
		decided_at: status === "approved" || status === "rejected" ? (/* @__PURE__ */ new Date()).toISOString() : null
	}).eq("id", step.request_id);
	if (status === "approved" && req?.entity_table && req.entity_id) {
		if (req.entity_table === "change_orders") await context.supabase.from("change_orders").update({ status: "approved" }).eq("id", req.entity_id);
		else if (req.entity_table === "project_baselines") await context.supabase.from("project_baselines").update({
			approval_status: "approved",
			approved_by: context.userId,
			approved_at: (/* @__PURE__ */ new Date()).toISOString(),
			locked: true
		}).eq("id", req.entity_id);
		else if (req.entity_table === "project_milestones") await context.supabase.from("project_milestones").update({ status: "approved" }).eq("id", req.entity_id);
	}
	await context.supabase.from("project_audit_log").insert({
		project_id: data.projectId,
		actor_id: context.userId,
		module: "approval_steps",
		action: data.decision,
		entity_id: data.stepId
	});
	return {
		step,
		status
	};
});
var deleteApproval = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: uuid }).parse(d)).handler(async ({ data, context }) => {
	const { error } = await context.supabase.from("approval_requests").delete().eq("id", data.id);
	if (error) throw new Error(error.message);
	return { ok: true };
});
var CHANGE_STAGES = [
	"draft",
	"open",
	"in_review",
	"approved",
	"rejected",
	"closed"
];
var advanceChangeOrder = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: uuid,
	id: uuid,
	status: enumType(CHANGE_STAGES),
	note: stringType().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const { data: row, error } = await context.supabase.from("change_orders").update({ status: data.status }).eq("id", data.id).select().single();
	if (error) throw new Error(error.message);
	if (data.status === "approved") {
		const co = row;
		if (Number(co.cost_delta ?? 0) !== 0) {
			const { data: existing } = await context.supabase.from("cost_items").select("id").eq("source_type", "change_orders").eq("source_id", co.id).limit(1);
			if (!existing?.length) await context.supabase.from("cost_items").insert({
				project_id: data.projectId,
				category: "change_order",
				description: `CO: ${co.title}`,
				budget: Number(co.cost_delta ?? 0),
				committed: Number(co.cost_delta ?? 0),
				actual: 0,
				forecast: Number(co.cost_delta ?? 0),
				currency: co.currency ?? "USD",
				source_type: "change_orders",
				source_id: co.id,
				created_by: context.userId
			});
		}
		const days = Number(co.schedule_delta_days ?? 0);
		if (days !== 0) {
			const { data: project } = await context.supabase.from("projects").select("end_date").eq("id", data.projectId).single();
			if (project?.end_date) {
				const nd = new Date(project.end_date);
				nd.setDate(nd.getDate() + days);
				await context.supabase.from("projects").update({ end_date: nd.toISOString().slice(0, 10) }).eq("id", data.projectId);
			}
		}
	}
	await context.supabase.from("project_audit_log").insert({
		project_id: data.projectId,
		actor_id: context.userId,
		module: "change_orders",
		action: `status:${data.status}`,
		entity_id: data.id,
		details: { note: data.note ?? null }
	});
	return row;
});
var listSettings = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
	const { data, error } = await context.supabase.from("etx_settings").select("*").order("category", { ascending: true }).order("sort_order", { ascending: true });
	if (error) throw new Error(error.message);
	return data ?? [];
});
var upsertSetting = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	id: stringType().uuid().optional(),
	category: stringType().min(1),
	key: stringType().min(1),
	label: stringType().optional(),
	value: recordType(stringType(), anyType()).optional(),
	sort_order: numberType().default(0),
	active: booleanType().default(true)
}).parse(d)).handler(async ({ data, context }) => {
	const payload = {
		category: data.category,
		key: data.key,
		label: data.label ?? null,
		value: data.value ?? {},
		sort_order: data.sort_order,
		active: data.active,
		updated_by: context.userId
	};
	const { data: row, error } = data.id ? await context.supabase.from("etx_settings").update(payload).eq("id", data.id).select().single() : await context.supabase.from("etx_settings").insert(payload).select().single();
	if (error) throw new Error(error.message);
	return row;
});
var deleteSetting = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: uuid }).parse(d)).handler(async ({ data, context }) => {
	const { error } = await context.supabase.from("etx_settings").delete().eq("id", data.id);
	if (error) throw new Error(error.message);
	return { ok: true };
});
var REPORT_TYPES = [
	"project_status",
	"schedule",
	"cost",
	"earned_value",
	"resources",
	"risks",
	"issues",
	"changes",
	"milestones",
	"kpis",
	"health"
];
var runReport = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: uuid,
	reportType: enumType(REPORT_TYPES)
}).parse(d)).handler(async ({ data, context }) => {
	const sb = context.supabase;
	const pick = async (table, cols) => {
		const { data: rows, error } = await sb.from(table).select(cols).eq("project_id", data.projectId).limit(500);
		if (error) throw new Error(error.message);
		return rows ?? [];
	};
	switch (data.reportType) {
		case "schedule": return {
			columns: [
				"name",
				"start_date",
				"end_date",
				"percent_complete",
				"is_critical"
			],
			rows: await pick("schedule_tasks", "name,start_date,end_date,percent_complete,is_critical")
		};
		case "cost": return {
			columns: [
				"category",
				"description",
				"budget",
				"committed",
				"actual",
				"forecast"
			],
			rows: await pick("cost_items", "category,description,budget,committed,actual,forecast")
		};
		case "earned_value": {
			const { data: evm } = await sb.rpc("calculate_evm", { _project_id: data.projectId });
			const e = (Array.isArray(evm) ? evm[0] : {}) ?? {};
			return {
				columns: Object.keys(e),
				rows: [e]
			};
		}
		case "resources": return {
			columns: [
				"name",
				"resource_type",
				"availability",
				"cost_rate"
			],
			rows: await pick("resources", "name,resource_type,availability,cost_rate")
		};
		case "risks": return {
			columns: [
				"title",
				"category",
				"probability",
				"impact",
				"score",
				"status"
			],
			rows: await pick("risks", "title,category,probability,impact,score,status")
		};
		case "issues": return {
			columns: [
				"title",
				"priority",
				"status",
				"due_date"
			],
			rows: await pick("issues", "title,priority,status,due_date")
		};
		case "changes": return {
			columns: [
				"title",
				"status",
				"cost_delta",
				"schedule_delta_days"
			],
			rows: await pick("change_orders", "title,status,cost_delta,schedule_delta_days")
		};
		case "milestones": return {
			columns: [
				"name",
				"milestone_type",
				"planned_date",
				"forecast_date",
				"actual_date",
				"status"
			],
			rows: await pick("project_milestones", "name,milestone_type,planned_date,forecast_date,actual_date,status")
		};
		case "kpis": return {
			columns: [
				"name",
				"category",
				"unit",
				"target_value",
				"current_value"
			],
			rows: await pick("project_kpis", "name,category,unit,target_value,current_value")
		};
		case "health": {
			const { data: dims } = await sb.rpc("project_health_dimensions", { _project_id: data.projectId });
			return {
				columns: [
					"dimension",
					"score",
					"detail"
				],
				rows: dims ?? []
			};
		}
		default: {
			const { data: p } = await sb.from("projects").select("*").eq("id", data.projectId).single();
			const { data: evm } = await sb.rpc("calculate_evm", { _project_id: data.projectId });
			const e = (Array.isArray(evm) ? evm[0] : {}) ?? {};
			return {
				columns: [
					"name",
					"status",
					"health",
					"progress_percent",
					"budget",
					"cpi",
					"spi",
					"eac"
				],
				rows: [{
					...p ?? {},
					...e
				}]
			};
		}
	}
});
var listSavedReports = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: uuid }).parse(d)).handler(async ({ data, context }) => {
	const { data: rows, error } = await context.supabase.from("saved_reports").select("*").eq("project_id", data.projectId).order("created_at", { ascending: false });
	if (error) throw new Error(error.message);
	return rows ?? [];
});
var saveReport = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: uuid,
	name: stringType().min(1),
	reportType: enumType(REPORT_TYPES),
	shared: booleanType().default(false),
	scheduleFrequency: stringType().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const { data: row, error } = await context.supabase.from("saved_reports").insert({
		project_id: data.projectId,
		name: data.name,
		report_type: data.reportType,
		shared: data.shared,
		schedule_frequency: data.scheduleFrequency ?? null,
		definition: { reportType: data.reportType },
		created_by: context.userId
	}).select().single();
	if (error) throw new Error(error.message);
	return row;
});
var deleteSavedReport = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: uuid }).parse(d)).handler(async ({ data, context }) => {
	const { error } = await context.supabase.from("saved_reports").delete().eq("id", data.id);
	if (error) throw new Error(error.message);
	return { ok: true };
});
demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
	const { data: projects, error } = await context.supabase.from("projects").select("id,name,portfolio_id,program_id,status,health,budget,progress_percent,country,currency,end_date");
	if (error) throw new Error(error.message);
	const [{ data: portfolios }, { data: programs }] = await Promise.all([context.supabase.from("portfolios").select("id,name,capital_allocation,esg_score,currency"), context.supabase.from("programs").select("id,name,portfolio_id,status,health")]);
	const rollFor = (rows) => ({
		projects: rows.length,
		active: rows.filter((p) => p.status === "active").length,
		delayed: rows.filter((p) => p.end_date && p.end_date < (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) && p.status !== "completed").length,
		atRisk: rows.filter((p) => p.health === "red" || p.health === "amber").length,
		budget: rows.reduce((s, p) => s + Number(p.budget ?? 0), 0),
		progress: rows.length ? Math.round(rows.reduce((s, p) => s + Number(p.progress_percent ?? 0), 0) / rows.length) : 0
	});
	return {
		portfolios: (portfolios ?? []).map((pf) => ({
			...pf,
			...rollFor((projects ?? []).filter((p) => p.portfolio_id === pf.id)),
			programs: (programs ?? []).filter((pg) => pg.portfolio_id === pf.id).length
		})),
		programs: (programs ?? []).map((pg) => ({
			...pg,
			...rollFor((projects ?? []).filter((p) => p.program_id === pg.id))
		})),
		unassigned: rollFor((projects ?? []).filter((p) => !p.portfolio_id))
	};
});
//#endregion
export { upsertSetting as S, recalcKpis as _, createBaseline as a, seedStandardKpis as b, deleteBaseline as c, getProjectHealth as d, listApprovals as f, listSettings as g, listSavedReports as h, createApproval as i, deleteSavedReport as l, listHealthSnapshots as m, approveBaseline as n, decideApprovalStep as o, listBaselines as p, compareBaseline as r, deleteApproval as s, advanceChangeOrder as t, deleteSetting as u, runReport as v, snapshotProjectHealth as x, saveReport as y };

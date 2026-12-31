import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as DashboardShell } from "./DashboardShell-CPWKc6JD.mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { A as Plus, D as RefreshCw, N as Pencil, O as QrCode, Tt as Download, Xt as ArrowRight, Zt as ArrowLeft, c as Upload, k as Printer, m as Trash2, n as Wrench, w as ScanLine } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as demoServerFn } from "./demo-fn-BZXVU2-Y.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { a as enumType, c as objectType, d as unknownType, l as recordType, n as arrayType, r as booleanType, s as numberType, u as stringType } from "../_libs/zod.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as ProjectPicker } from "./ProjectPicker-nxjd0zh9.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-CCJRliUM.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { t as require_lib } from "../_libs/qrcode.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.assets-DaAY0gec.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_lib = /* @__PURE__ */ __toESM(require_lib());
var requireSupabaseAuth = void 0;
var ASSET_TABLES = [
	"assets",
	"asset_facilities",
	"asset_tags",
	"asset_scans",
	"asset_maintenance_plans",
	"asset_work_orders",
	"asset_health_history",
	"asset_iot_devices",
	"asset_iot_readings",
	"asset_service_requests",
	"asset_costs",
	"asset_audit"
];
var READONLY = [
	"asset_audit",
	"asset_scans",
	"asset_health_history",
	"asset_iot_readings"
];
var L = (c) => c;
async function audit(sb, projectId, userId, entity, action, assetId, oldV, newV) {
	await sb.from("asset_audit").insert({
		project_id: projectId,
		asset_id: assetId,
		entity,
		action,
		old_value: oldV ?? null,
		new_value: newV ?? null,
		actor_id: userId
	});
}
function must(r) {
	if (r.error) throw new Error(r.error.message);
	return r.data;
}
var today = () => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
var FREQ_DAYS = {
	daily: 1,
	weekly: 7,
	monthly: 30,
	quarterly: 91,
	"semi-annual": 182,
	annual: 365
};
function addDays(d, n) {
	const x = new Date(d);
	x.setDate(x.getDate() + n);
	return x.toISOString().slice(0, 10);
}
function healthState(i, status) {
	if (status === "out_of_service" || status === "retired") return "out_of_service";
	if (i >= 85) return "operational";
	if (i >= 70) return "normal";
	if (i >= 55) return "attention_required";
	if (i >= 35) return "degraded";
	return "critical";
}
var listAssetRows = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: enumType(ASSET_TABLES),
	projectId: stringType().uuid()
}).parse(d)).handler(async ({ data, context }) => {
	return must(await L(context.supabase).from(data.table).select("*").eq("project_id", data.projectId).order("created_at", { ascending: false }).limit(1e3));
});
var upsertAssetRow = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: enumType(ASSET_TABLES),
	projectId: stringType().uuid(),
	row: recordType(stringType(), unknownType())
}).parse(d)).handler(async ({ data, context }) => {
	if (READONLY.includes(data.table)) throw new Error("This record type is read-only");
	const sb = L(context.supabase);
	const { id, created_at: _c, updated_at: _u, ...rest } = data.row;
	const clean = {};
	for (const [k, v] of Object.entries(rest)) clean[k] = v === "" ? null : v;
	clean.project_id = data.projectId;
	if (data.table === "assets" && !id && clean.serial_number) {
		const dup = must(await sb.from("assets").select("asset_code,name").eq("project_id", data.projectId).eq("serial_number", clean.serial_number).limit(1));
		if (dup.length) throw new Error(`Duplicate: serial already registered as ${dup[0].asset_code} (${dup[0].name})`);
	}
	let saved;
	if (id) {
		const old = must(await sb.from(data.table).select("*").eq("id", id).single());
		saved = must(await sb.from(data.table).update(clean).eq("id", id).select().single());
		const changedOld = {}, changedNew = {};
		for (const k of Object.keys(clean)) if (String(old[k] ?? "") !== String(saved[k] ?? "")) {
			changedOld[k] = old[k];
			changedNew[k] = saved[k];
		}
		await audit(sb, data.projectId, context.userId, data.table, "update", (data.table === "assets" ? id : saved.asset_id) ?? null, changedOld, changedNew);
	} else {
		clean.created_by = context.userId;
		saved = must(await sb.from(data.table).insert(clean).select().single());
		await audit(sb, data.projectId, context.userId, data.table, "create", (data.table === "assets" ? saved.id : saved.asset_id) ?? null, null, saved);
		if (data.table === "assets") await createTag(sb, data.projectId, context.userId, saved);
	}
	return saved;
});
var deleteAssetRow = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: enumType(ASSET_TABLES),
	projectId: stringType().uuid(),
	id: stringType().uuid()
}).parse(d)).handler(async ({ data, context }) => {
	if (READONLY.includes(data.table)) throw new Error("This record type is read-only");
	const sb = L(context.supabase);
	const old = must(await sb.from(data.table).select("*").eq("id", data.id).single());
	must(await sb.from(data.table).delete().eq("id", data.id));
	await audit(sb, data.projectId, context.userId, data.table, "delete", null, old, null);
	return { ok: true };
});
var importAssets = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	rows: arrayType(recordType(stringType(), unknownType())).max(2e3)
}).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const existing = must(await sb.from("assets").select("serial_number").eq("project_id", data.projectId));
	const serials = new Set(existing.map((e) => String(e.serial_number ?? "")).filter(Boolean));
	const allowed = [
		"name",
		"asset_type",
		"category",
		"subcategory",
		"owner",
		"contractor",
		"responsible",
		"latitude",
		"longitude",
		"installed_on",
		"commissioned_on",
		"warranty_until",
		"manufacturer",
		"model",
		"serial_number",
		"capital_cost",
		"replacement_value",
		"useful_life_years",
		"condition_score",
		"status",
		"currency"
	];
	let created = 0, skipped = 0;
	for (const r of data.rows) {
		if (!r.name) {
			skipped++;
			continue;
		}
		const s = String(r.serial_number ?? "");
		if (s && serials.has(s)) {
			skipped++;
			continue;
		}
		const row = {
			project_id: data.projectId,
			created_by: context.userId
		};
		for (const k of allowed) if (r[k] !== void 0 && r[k] !== "") row[k] = r[k];
		const res = await sb.from("assets").insert(row).select().single();
		if (res.error) {
			skipped++;
			continue;
		}
		if (s) serials.add(s);
		await createTag(sb, data.projectId, context.userId, res.data);
		created++;
	}
	await audit(sb, data.projectId, context.userId, "assets", "bulk_import", null, null, {
		created,
		skipped
	});
	return {
		created,
		skipped
	};
});
async function createTag(sb, projectId, userId, asset, reason) {
	if (reason) await sb.from("asset_tags").update({
		active: false,
		replaced_reason: reason
	}).eq("asset_id", asset.id).eq("active", true);
	const n = must(await sb.from("asset_tags").select("id").eq("asset_id", asset.id)).length;
	const cat = String(asset.category ?? asset.asset_type ?? "GEN").slice(0, 3).toUpperCase();
	const tag = `${asset.asset_code}-${cat}${n > 0 ? `-R${n}` : ""}`;
	return must(await sb.from("asset_tags").insert({
		project_id: projectId,
		asset_id: asset.id,
		tag_code: tag,
		barcode: tag.replace(/[^A-Z0-9]/g, ""),
		created_by: userId
	}).select().single());
}
var replaceTag = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	assetId: stringType().uuid(),
	reason: stringType().min(1).max(300)
}).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const asset = must(await sb.from("assets").select("*").eq("id", data.assetId).single());
	const t = await createTag(sb, data.projectId, context.userId, asset, data.reason);
	await audit(sb, data.projectId, context.userId, "asset_tags", "replace", data.assetId, null, {
		tag: t.tag_code,
		reason: data.reason
	});
	return t;
});
var scanTag = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	code: stringType().min(1).max(100),
	lat: numberType().nullable().optional(),
	lng: numberType().nullable().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const code = data.code.trim();
	let asset = null;
	const tags = must(await sb.from("asset_tags").select("*").eq("project_id", data.projectId).or(`tag_code.eq.${code},barcode.eq.${code},nfc_id.eq.${code}`).limit(1));
	if (tags.length) asset = must(await sb.from("assets").select("*").eq("id", tags[0].asset_id).single());
	else asset = must(await sb.from("assets").select("*").eq("project_id", data.projectId).eq("asset_code", code).limit(1))[0] ?? null;
	if (!asset) throw new Error("No asset found for this tag");
	if (tags.length && !tags[0].active) throw new Error(`Tag retired (${tags[0].replaced_reason ?? "replaced"}). Use the current label.`);
	await sb.from("asset_scans").insert({
		project_id: data.projectId,
		asset_id: asset.id,
		tag_code: code,
		latitude: data.lat ?? null,
		longitude: data.lng ?? null,
		scanned_by: context.userId
	});
	const [wos, plans] = await Promise.all([sb.from("asset_work_orders").select("*").eq("asset_id", asset.id).order("created_at", { ascending: false }).limit(20), sb.from("asset_maintenance_plans").select("*").eq("asset_id", asset.id)]);
	return {
		asset,
		workOrders: wos.data ?? [],
		plans: plans.data ?? []
	};
});
var WO_FLOW = [
	"draft",
	"submitted",
	"approved",
	"assigned",
	"in_progress",
	"inspection",
	"completed",
	"closed"
];
var WO_STATUSES = WO_FLOW;
var advanceWorkOrder = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	id: stringType().uuid(),
	status: enumType([...WO_FLOW, "cancelled"]),
	completion: objectType({
		notes: stringType().max(4e3).optional(),
		signedOffBy: stringType().max(200).optional(),
		laborHours: numberType().min(0).optional(),
		laborCost: numberType().min(0).optional(),
		materialCost: numberType().min(0).optional(),
		conditionAfter: numberType().min(0).max(100).optional()
	}).optional()
}).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const wo = must(await sb.from("asset_work_orders").select("*").eq("id", data.id).single());
	const patch = { status: data.status };
	if (data.status === "assigned" && !wo.assigned_to) throw new Error("Assign a technician before moving to Assigned");
	if (data.status === "in_progress" && !wo.actual_start) patch.actual_start = (/* @__PURE__ */ new Date()).toISOString();
	if (data.status === "completed") {
		const c = data.completion ?? {};
		if (!c.notes || !c.signedOffBy) throw new Error("Completion evidence required: work notes and technician sign-off");
		Object.assign(patch, {
			actual_end: (/* @__PURE__ */ new Date()).toISOString(),
			completion_notes: c.notes,
			signed_off_by: c.signedOffBy,
			labor_hours: c.laborHours ?? wo.labor_hours,
			labor_cost: c.laborCost ?? wo.labor_cost,
			material_cost: c.materialCost ?? wo.material_cost,
			condition_after: c.conditionAfter ?? null
		});
	}
	const saved = must(await sb.from("asset_work_orders").update(patch).eq("id", data.id).select().single());
	if (data.status === "closed" && saved.asset_id) {
		const total = Number(saved.labor_cost ?? 0) + Number(saved.material_cost ?? 0);
		if (total > 0) await sb.from("asset_costs").insert({
			project_id: data.projectId,
			asset_id: saved.asset_id,
			cost_type: saved.work_type === "preventive" ? "maintenance" : "repair",
			amount: total,
			work_order_id: saved.id,
			notes: `${saved.wo_number} ${saved.title}`,
			created_by: context.userId
		});
		const assetPatch = { status: "operational" };
		if (saved.condition_after != null) assetPatch.condition_score = saved.condition_after;
		await sb.from("assets").update(assetPatch).eq("id", saved.asset_id);
		if (saved.plan_id) {
			const plan = must(await sb.from("asset_maintenance_plans").select("*").eq("id", saved.plan_id).single());
			const step = (FREQ_DAYS[String(plan.frequency)] ?? 30) * Number(plan.interval_value ?? 1);
			await sb.from("asset_maintenance_plans").update({
				last_done: today(),
				next_due: addDays(today(), step)
			}).eq("id", plan.id);
		}
		await recalcOne(sb, data.projectId, saved.asset_id);
	}
	await audit(sb, data.projectId, context.userId, "asset_work_orders", `status:${data.status}`, saved.asset_id ?? null, { status: wo.status }, { status: data.status });
	return saved;
});
var generateDueWorkOrders = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	horizonDays: numberType().int().min(0).max(365).optional()
}).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const limit = addDays(today(), data.horizonDays ?? 7);
	const plans = must(await sb.from("asset_maintenance_plans").select("*").eq("project_id", data.projectId).eq("active", true).lte("next_due", limit));
	const open = must(await sb.from("asset_work_orders").select("plan_id,status").eq("project_id", data.projectId).not("plan_id", "is", null));
	const busy = new Set(open.filter((o) => !["closed", "cancelled"].includes(String(o.status))).map((o) => o.plan_id));
	let created = 0;
	for (const p of plans) {
		if (busy.has(p.id)) continue;
		must(await sb.from("asset_work_orders").insert({
			project_id: data.projectId,
			asset_id: p.asset_id,
			plan_id: p.id,
			title: `PM: ${p.title}`,
			source: "preventive_schedule",
			work_type: "preventive",
			priority: String(p.next_due) < today() ? "high" : "medium",
			status: p.assigned_to ? "assigned" : "approved",
			assigned_to: p.assigned_to,
			planned_start: p.next_due,
			planned_end: p.next_due,
			materials: p.spare_parts,
			labor_hours: p.est_hours,
			description: [
				p.checklist && `Checklist:\n${p.checklist}`,
				p.safety && `Safety: ${p.safety}`,
				p.tools && `Tools: ${p.tools}`
			].filter(Boolean).join("\n\n"),
			created_by: context.userId
		}));
		created++;
	}
	await audit(sb, data.projectId, context.userId, "asset_maintenance_plans", "generate_work_orders", null, null, { created });
	return {
		created,
		checked: plans.length
	};
});
async function recalcOne(sb, projectId, assetId) {
	const a = must(await sb.from("assets").select("*").eq("id", assetId).single());
	const since = (/* @__PURE__ */ new Date(Date.now() - 365 * 864e5)).toISOString();
	const [wos, devs, plans] = await Promise.all([
		sb.from("asset_work_orders").select("work_type,created_at").eq("asset_id", assetId).gte("created_at", since),
		sb.from("asset_iot_devices").select("status,last_value,min_threshold,max_threshold").eq("asset_id", assetId),
		sb.from("asset_maintenance_plans").select("next_due,active").eq("asset_id", assetId).eq("active", true)
	]);
	const condition = Number(a.condition_score ?? 100);
	const ageYrs = a.installed_on ? (Date.now() - new Date(String(a.installed_on)).getTime()) / (365 * 864e5) : 0;
	const life = Number(a.useful_life_years ?? 20) || 20;
	const ageScore = Math.max(0, 100 - ageYrs / life * 100);
	const failures = (wos.data ?? []).filter((w) => [
		"corrective",
		"emergency",
		"repair"
	].includes(String(w.work_type))).length;
	const failScore = Math.max(0, 100 - failures * 15);
	const overdue = (plans.data ?? []).filter((p) => p.next_due && String(p.next_due) < today()).length;
	const pmScore = Math.max(0, 100 - overdue * 20);
	const breaches = (devs.data ?? []).filter((d) => d.last_value != null && (d.max_threshold != null && Number(d.last_value) > Number(d.max_threshold) || d.min_threshold != null && Number(d.last_value) < Number(d.min_threshold))).length;
	const sensorScore = Math.max(0, 100 - breaches * 30);
	const warrantyOk = a.warranty_until ? String(a.warranty_until) >= today() : false;
	const idx = Math.round(condition * .35 + ageScore * .15 + failScore * .15 + pmScore * .15 + sensorScore * .15 + (warrantyOk ? 100 : 60) * .05);
	const state = healthState(idx, String(a.status));
	const factors = {
		condition,
		ageScore: Math.round(ageScore),
		failures,
		overduePm: overdue,
		sensorBreaches: breaches,
		warrantyOk,
		remainingLifeYrs: Math.max(0, +(life - ageYrs).toFixed(1))
	};
	await sb.from("assets").update({
		health_index: idx,
		health_state: state
	}).eq("id", assetId);
	await sb.from("asset_health_history").insert({
		project_id: projectId,
		asset_id: assetId,
		health_index: idx,
		health_state: state,
		factors
	});
	if (state === "critical" && String(a.health_state) !== "critical") await sb.from("asset_work_orders").insert({
		project_id: projectId,
		asset_id: assetId,
		title: `Inspection: ${a.name} health critical (${idx})`,
		source: "health_alert",
		work_type: "inspection",
		priority: "critical",
		status: "submitted",
		description: JSON.stringify(factors)
	});
	return {
		idx,
		state
	};
}
var recalcAssetHealth = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	assetId: stringType().uuid().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const ids = data.assetId ? [data.assetId] : must(await sb.from("assets").select("id").eq("project_id", data.projectId)).map((r) => r.id);
	for (const id of ids) await recalcOne(sb, data.projectId, id);
	return { updated: ids.length };
});
var ingestReading = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	deviceId: stringType().uuid(),
	value: numberType().finite(),
	battery: numberType().min(0).max(100).optional()
}).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const dev = must(await sb.from("asset_iot_devices").select("*").eq("id", data.deviceId).single());
	const breach = dev.max_threshold != null && data.value > Number(dev.max_threshold) || dev.min_threshold != null && data.value < Number(dev.min_threshold);
	await sb.from("asset_iot_readings").insert({
		project_id: data.projectId,
		device_id: dev.id,
		value: data.value,
		breach
	});
	await sb.from("asset_iot_devices").update({
		last_value: data.value,
		last_seen: (/* @__PURE__ */ new Date()).toISOString(),
		status: breach ? "alarm" : "online",
		...data.battery != null ? { battery_pct: data.battery } : {}
	}).eq("id", dev.id);
	let workOrder = null;
	if (breach && dev.auto_work_order) {
		if (!must(await sb.from("asset_work_orders").select("id,status").eq("asset_id", dev.asset_id).eq("source", "iot_alert").not("status", "in", "(closed,cancelled,completed)")).length) workOrder = must(await sb.from("asset_work_orders").insert({
			project_id: data.projectId,
			asset_id: dev.asset_id,
			title: `IoT alarm: ${dev.name} = ${data.value}${dev.unit ?? ""}`,
			source: "iot_alert",
			work_type: "corrective",
			priority: "high",
			status: "submitted",
			description: `Threshold ${dev.min_threshold ?? "–"} … ${dev.max_threshold ?? "–"} breached`,
			created_by: context.userId
		}).select().single());
	}
	const health = await recalcOne(sb, data.projectId, dev.asset_id);
	return {
		breach,
		workOrder,
		health
	};
});
var convertServiceRequest = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	id: stringType().uuid(),
	approve: booleanType()
}).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const sr = must(await sb.from("asset_service_requests").select("*").eq("id", data.id).single());
	if (!data.approve) {
		await sb.from("asset_service_requests").update({ status: "rejected" }).eq("id", data.id);
		return { ok: true };
	}
	const wo = must(await sb.from("asset_work_orders").insert({
		project_id: data.projectId,
		asset_id: sr.asset_id,
		title: sr.title,
		source: "facility_request",
		work_type: sr.category === "cleaning" ? "service" : "corrective",
		priority: sr.priority,
		status: "approved",
		description: `${sr.description ?? ""}\nRequested by: ${sr.requester ?? "—"}`,
		created_by: context.userId
	}).select().single());
	await sb.from("asset_service_requests").update({
		status: "converted",
		work_order_id: wo.id
	}).eq("id", data.id);
	await audit(sb, data.projectId, context.userId, "asset_service_requests", "convert", sr.asset_id ?? null, null, { work_order: wo.wo_number });
	return {
		ok: true,
		workOrder: wo
	};
});
var lifecycleAnalysis = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	assetId: stringType().uuid(),
	discountRate: numberType().min(0).max(50),
	residualPct: numberType().min(0).max(100)
}).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const a = must(await sb.from("assets").select("*").eq("id", data.assetId).single());
	const costs = must(await sb.from("asset_costs").select("*").eq("asset_id", data.assetId));
	const byType = {};
	for (const c of costs) byType[String(c.cost_type)] = (byType[String(c.cost_type)] ?? 0) + Number(c.amount ?? 0);
	const capital = Number(a.capital_cost ?? 0);
	const life = Number(a.useful_life_years ?? 20) || 20;
	const start = a.installed_on ? new Date(String(a.installed_on)) : new Date(String(a.created_at));
	const ageYrs = Math.max(.25, (Date.now() - start.getTime()) / (365 * 864e5));
	const annualOpex = costs.filter((c) => ![
		"capital",
		"design",
		"construction",
		"acquisition",
		"disposal",
		"residual"
	].includes(String(c.cost_type))).reduce((s, c) => s + Number(c.amount ?? 0), 0) / ageYrs;
	const residual = Number(a.replacement_value || capital) * (data.residualPct / 100);
	const cumulative = capital + costs.reduce((s, c) => s + (c.cost_type === "residual" ? -1 : 1) * Number(c.amount ?? 0), 0);
	const remainingYrs = Math.max(0, life - ageYrs);
	const r = data.discountRate / 100;
	let npvRemaining = 0;
	for (let y = 1; y <= Math.ceil(remainingYrs); y++) npvRemaining += annualOpex / Math.pow(1 + r, y);
	const npvResidual = residual / Math.pow(1 + r, Math.ceil(remainingYrs));
	const projection = [
		5,
		10,
		20,
		30
	].map((h) => {
		let nominal = 0, discounted = 0;
		for (let y = 1; y <= h; y++) {
			const replace = Math.abs((ageYrs + y) % life) < 1 ? Number(a.replacement_value || capital) : 0;
			const v = annualOpex * Math.pow(1.03, y) + replace;
			nominal += v;
			discounted += v / Math.pow(1 + r, y);
		}
		return {
			horizon: h,
			nominal: Math.round(nominal),
			discounted: Math.round(discounted)
		};
	});
	const horizon = 10;
	let keep = 0, replace = Number(a.replacement_value || capital);
	for (let y = 1; y <= horizon; y++) {
		keep += annualOpex * Math.pow(1.08, y) / Math.pow(1 + r, y);
		replace += annualOpex * .6 * Math.pow(1.03, y) / Math.pow(1 + r, y);
	}
	return {
		asset: {
			name: a.name,
			code: a.asset_code,
			currency: a.currency
		},
		byType,
		capital,
		cumulative: Math.round(cumulative),
		annualOpex: Math.round(annualOpex),
		costPerYear: Math.round(cumulative / ageYrs),
		ageYrs: +ageYrs.toFixed(1),
		remainingYrs: +remainingYrs.toFixed(1),
		remainingLifecycleCost: Math.round(annualOpex * remainingYrs),
		npvRemaining: Math.round(npvRemaining - npvResidual),
		discountedLcc: Math.round(capital + npvRemaining - npvResidual),
		residual: Math.round(residual),
		replacementYear: start.getFullYear() + Math.round(life),
		projection,
		scenario: {
			horizon,
			repair: Math.round(keep),
			replace: Math.round(replace),
			recommendation: keep > replace ? "Replace" : "Repair / keep"
		}
	};
});
var s = (v) => v == null ? "" : String(v);
var money = (v) => Number(v ?? 0).toLocaleString(void 0, { maximumFractionDigits: 0 });
function useRows(table, projectId) {
	const fn = useServerFn(listAssetRows);
	return useQuery({
		queryKey: [
			"assets",
			table,
			projectId
		],
		queryFn: () => fn({ data: {
			table,
			projectId
		} }),
		enabled: !!projectId
	});
}
function useInvalidate() {
	const qc = useQueryClient();
	return () => qc.invalidateQueries({ queryKey: ["assets"] });
}
function toCsv(rows, cols) {
	const esc = (v) => `"${s(v).replace(/"/g, "\"\"")}"`;
	return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
}
function download(name, text) {
	const a = document.createElement("a");
	a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
	a.download = name;
	a.click();
}
function parseCsv(text) {
	const lines = text.split(/\r?\n/).filter(Boolean);
	const split = (l) => (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) ?? []).map((c) => c.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, "\"")).slice(0, -1);
	const head = split(lines[0]).map((h) => h.trim());
	return lines.slice(1).map((l) => {
		const v = split(l);
		const r = {};
		head.forEach((h, i) => r[h] = v[i] ?? "");
		return r;
	});
}
function Register({ table, projectId, title, fields, filter, rowActions, extra, assets, facilities }) {
	const { data = [] } = useRows(table, projectId);
	const inv = useInvalidate();
	const upsert = useServerFn(upsertAssetRow);
	const del = useServerFn(deleteAssetRow);
	const [q, setQ] = (0, import_react.useState)("");
	const [edit, setEdit] = (0, import_react.useState)(null);
	const [sort, setSort] = (0, import_react.useState)("");
	const rows = (0, import_react.useMemo)(() => {
		let r = data.filter((x) => filter ? filter(x) : true).filter((x) => !q || JSON.stringify(x).toLowerCase().includes(q.toLowerCase()));
		if (sort) r = [...r].sort((a, b) => s(a[sort]).localeCompare(s(b[sort]), void 0, { numeric: true }));
		return r;
	}, [
		data,
		q,
		filter,
		sort
	]);
	const save = useMutation({
		mutationFn: (row) => upsert({ data: {
			table,
			projectId,
			row
		} }),
		onSuccess: () => {
			toast.success("Saved");
			setEdit(null);
			inv();
		},
		onError: (e) => toast.error(e.message)
	});
	const remove = useMutation({
		mutationFn: (id) => del({ data: {
			table,
			projectId,
			id
		} }),
		onSuccess: () => {
			toast.success("Deleted");
			inv();
		},
		onError: (e) => toast.error(e.message)
	});
	const cols = fields.filter((f) => f.table !== false);
	const assetName = (id) => {
		const a = assets.find((x) => x.id === id);
		return a ? `${a.asset_code} · ${a.name}` : "—";
	};
	const facName = (id) => s(facilities.find((x) => x.id === id)?.name) || "—";
	const display = (f, r) => f.ref === "assets" ? assetName(r[f.key]) : f.ref === "facilities" ? facName(r[f.key]) : f.type === "bool" ? r[f.key] ? "Yes" : "No" : f.type === "number" ? money(r[f.key]) : s(r[f.key]) || "—";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "flex flex-row flex-wrap items-center justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "text-base",
				children: [
					title,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-sm font-normal text-muted-foreground",
						children: [
							"(",
							rows.length,
							")"
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Search…",
						value: q,
						onChange: (e) => setQ(e.target.value),
						className: "h-8 w-48"
					}),
					extra,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => download(`${table}.csv`, toCsv(rows, ["id", ...fields.map((f) => f.key)])),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 h-3.5 w-3.5" }), "CSV"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						onClick: () => setEdit(Object.fromEntries(fields.map((f) => [f.key, f.type === "bool" ? true : f.options?.[0] ?? ""]))),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-3.5 w-3.5" }), "New"]
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "overflow-x-auto",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-b border-border text-left text-xs text-muted-foreground",
					children: [cols.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
						className: "cursor-pointer p-2",
						onClick: () => setSort(f.key),
						children: [f.label, sort === f.key ? " ↑" : ""]
					}, f.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "p-2" })]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-b border-border/50",
					children: [cols.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "max-w-56 truncate p-2",
						children: display(f, r)
					}, f.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: "whitespace-nowrap p-2 text-right",
						children: [
							rowActions?.(r),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "icon",
								variant: "ghost",
								className: "h-7 w-7",
								onClick: () => setEdit(r),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-3.5 w-3.5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "icon",
								variant: "ghost",
								className: "h-7 w-7",
								onClick: () => confirm("Delete this record?") && remove.mutate(s(r.id)),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
							})
						]
					})]
				}, s(r.id))), rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
					colSpan: cols.length + 1,
					className: "p-6 text-center text-muted-foreground",
					children: "No records yet."
				}) })] })]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: !!edit,
			onOpenChange: (o) => !o && setEdit(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "max-h-[85vh] max-w-2xl overflow-y-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: [
					edit?.id ? "Edit" : "New",
					" — ",
					title
				] }) }), edit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "grid gap-3 sm:grid-cols-2",
					onSubmit: (e) => {
						e.preventDefault();
						for (const f of fields) if (f.required && !s(edit[f.key])) return toast.error(`${f.label} is required`);
						const row = { ...edit };
						for (const f of fields) if (f.type === "number" && row[f.key] !== "" && row[f.key] != null) row[f.key] = Number(row[f.key]);
						save.mutate(row);
					},
					children: [fields.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: `text-xs ${f.type === "textarea" ? "sm:col-span-2" : ""}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mb-1 block text-muted-foreground",
							children: [f.label, f.required && " *"]
						}), f.type === "textarea" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							value: s(edit[f.key]),
							onChange: (e) => setEdit({
								...edit,
								[f.key]: e.target.value
							})
						}) : f.type === "bool" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: !!edit[f.key],
							onChange: (e) => setEdit({
								...edit,
								[f.key]: e.target.checked
							})
						}) : f.type === "select" || f.ref ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "h-9 w-full rounded-md border border-input bg-background px-2 text-sm",
							value: s(edit[f.key]),
							onChange: (e) => setEdit({
								...edit,
								[f.key]: e.target.value
							}),
							children: [f.ref && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "—"
							}), f.ref === "assets" ? assets.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: s(a.id),
								children: [
									s(a.asset_code),
									" · ",
									s(a.name)
								]
							}, s(a.id))) : f.ref === "facilities" ? facilities.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: s(a.id),
								children: [
									s(a.level),
									" · ",
									s(a.name)
								]
							}, s(a.id))) : f.options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: o,
								children: o
							}, o))]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: f.type ?? "text",
							value: s(edit[f.key]),
							onChange: (e) => setEdit({
								...edit,
								[f.key]: e.target.value
							})
						})]
					}, f.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sm:col-span-2 flex justify-end",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							disabled: save.isPending,
							children: "Save"
						})
					})]
				})]
			})
		})
	] });
}
function Stat({ label, value, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs uppercase tracking-wide text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: `mt-1 font-display text-2xl font-bold ${tone === "bad" ? "text-destructive" : tone === "warn" ? "text-primary" : ""}`,
			children: value
		})]
	}) });
}
var ASSET_TYPES = [
	"building",
	"road",
	"bridge",
	"equipment",
	"machinery",
	"vehicle",
	"utility",
	"electrical",
	"hvac",
	"water",
	"ict",
	"other"
];
var assetFields = [
	{
		key: "asset_code",
		label: "Asset ID",
		table: true
	},
	{
		key: "name",
		label: "Name",
		required: true
	},
	{
		key: "asset_type",
		label: "Type",
		type: "select",
		options: ASSET_TYPES
	},
	{
		key: "category",
		label: "Category"
	},
	{
		key: "subcategory",
		label: "Subcategory",
		table: false
	},
	{
		key: "facility_id",
		label: "Facility / site",
		ref: "facilities"
	},
	{
		key: "status",
		label: "Status",
		type: "select",
		options: [
			"operational",
			"standby",
			"under_maintenance",
			"faulty",
			"out_of_service",
			"retired"
		]
	},
	{
		key: "condition_score",
		label: "Condition (0-100)",
		type: "number"
	},
	{
		key: "health_index",
		label: "Health",
		type: "number"
	},
	{
		key: "owner",
		label: "Client / owner",
		table: false
	},
	{
		key: "contractor",
		label: "Contractor",
		table: false
	},
	{
		key: "responsible",
		label: "Responsible person"
	},
	{
		key: "latitude",
		label: "Latitude",
		type: "number",
		table: false
	},
	{
		key: "longitude",
		label: "Longitude",
		type: "number",
		table: false
	},
	{
		key: "installed_on",
		label: "Installed",
		type: "date",
		table: false
	},
	{
		key: "commissioned_on",
		label: "Commissioned",
		type: "date",
		table: false
	},
	{
		key: "warranty_until",
		label: "Warranty until",
		type: "date"
	},
	{
		key: "manufacturer",
		label: "Manufacturer",
		table: false
	},
	{
		key: "model",
		label: "Model",
		table: false
	},
	{
		key: "serial_number",
		label: "Serial no."
	},
	{
		key: "capital_cost",
		label: "Capital cost",
		type: "number",
		table: false
	},
	{
		key: "replacement_value",
		label: "Replacement value",
		type: "number"
	},
	{
		key: "useful_life_years",
		label: "Useful life (yrs)",
		type: "number",
		table: false
	},
	{
		key: "operating_hours",
		label: "Operating hours",
		type: "number",
		table: false
	},
	{
		key: "currency",
		label: "Currency",
		table: false
	},
	{
		key: "notes",
		label: "Notes",
		type: "textarea",
		table: false
	}
];
function AssetsPage() {
	const [projectId, setProjectId] = (0, import_react.useState)();
	const assetsQ = useRows("assets", projectId);
	const facQ = useRows("asset_facilities", projectId);
	const assets = assetsQ.data ?? [];
	const facilities = facQ.data ?? [];
	const wos = useRows("asset_work_orders", projectId).data ?? [];
	const plans = useRows("asset_maintenance_plans", projectId).data ?? [];
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const common = {
		projectId,
		assets,
		facilities
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashboardShell, {
		title: "ETCONX Assets",
		subtitle: "Asset lifecycle management — registry to lifecycle cost.",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/apps",
			className: "mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " All super apps"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectPicker, {
				projectId,
				onChange: setProjectId,
				title: "Asset portfolio",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, { className: "h-5 w-5" })
			}), !projectId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Pick a project to manage its assets."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 md:grid-cols-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Assets",
						value: String(assets.length)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Critical / degraded",
						value: String(assets.filter((a) => ["critical", "degraded"].includes(s(a.health_state))).length),
						tone: "bad"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Open work orders",
						value: String(wos.filter((w) => !["closed", "cancelled"].includes(s(w.status))).length)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Overdue PM",
						value: String(plans.filter((p) => p.active && s(p.next_due) && s(p.next_due) < today).length),
						tone: "warn"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Replacement value",
						value: money(assets.reduce((t, a) => t + Number(a.replacement_value ?? 0), 0))
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				defaultValue: "registry",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsList, {
						className: "flex h-auto flex-wrap",
						children: [
							["registry", "Asset Registry"],
							["tagging", "Asset Tagging"],
							["scheduling", "Maintenance Scheduling"],
							["pm", "Preventive Maintenance"],
							["health", "Health Monitoring"],
							["iot", "IoT Integration"],
							["wo", "Work Orders"],
							["facility", "Facility Management"],
							["lcc", "Lifecycle Cost"],
							["audit", "Audit Trail"]
						].map(([v, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: v,
							children: l
						}, v))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "registry",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RegistryTab, { ...common })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "tagging",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TaggingTab, { ...common })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "scheduling",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchedulingTab, {
							...common,
							plans
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "pm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PmTab, { ...common })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "health",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HealthTab, { ...common })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "iot",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IotTab, { ...common })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "wo",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkOrdersTab, { ...common })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "facility",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FacilityTab, { ...common })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "lcc",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LccTab, { ...common })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "audit",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuditTab, { ...common })
					})
				]
			})] })]
		})]
	});
}
function RegistryTab(c) {
	const imp = useServerFn(importAssets);
	const inv = useInvalidate();
	const [type, setType] = (0, import_react.useState)("all");
	const doImport = async (file) => {
		try {
			const r = await imp({ data: {
				projectId: c.projectId,
				rows: parseCsv(await file.text())
			} });
			toast.success(`Imported ${r.created}, skipped ${r.skipped} (duplicates/invalid)`);
			inv();
		} catch (e) {
			toast.error(e.message);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
		table: "assets",
		title: "Asset register",
		fields: assetFields,
		...c,
		filter: (r) => type === "all" || r.asset_type === type,
		extra: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
			className: "h-8 rounded-md border border-input bg-background px-2 text-sm",
			value: type,
			onChange: (e) => setType(e.target.value),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: "all",
				children: "All types"
			}), ASSET_TYPES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: t }, t))]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "inline-flex h-8 cursor-pointer items-center rounded-md border border-input px-3 text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "mr-1 h-3.5 w-3.5" }),
				"Import CSV",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "file",
					accept: ".csv",
					hidden: true,
					onChange: (e) => e.target.files?.[0] && doImport(e.target.files[0])
				})
			]
		})] })
	});
}
function QrImg({ text, size = 120 }) {
	const [src, setSrc] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		import_lib.toDataURL(text, {
			width: size,
			margin: 1
		}).then(setSrc);
	}, [text, size]);
	return src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src,
		alt: `QR ${text}`,
		width: size,
		height: size
	}) : null;
}
function TaggingTab(c) {
	const tags = useRows("asset_tags", c.projectId).data ?? [];
	const scans = useRows("asset_scans", c.projectId).data ?? [];
	const replaceFn = useServerFn(replaceTag);
	const scanFn = useServerFn(scanTag);
	const upsert = useServerFn(upsertAssetRow);
	const inv = useInvalidate();
	const [code, setCode] = (0, import_react.useState)("");
	const [result, setResult] = (0, import_react.useState)(null);
	const [selected, setSelected] = (0, import_react.useState)([]);
	const active = tags.filter((t) => t.active);
	const assetOf = (id) => c.assets.find((a) => a.id === id);
	const doScan = async () => {
		const pos = await new Promise((res) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(res, () => res(null), { timeout: 4e3 }) : res(null));
		try {
			setResult(await scanFn({ data: {
				projectId: c.projectId,
				code,
				lat: pos?.coords.latitude ?? null,
				lng: pos?.coords.longitude ?? null
			} }));
			inv();
		} catch (e) {
			toast.error(e.message);
			setResult(null);
		}
	};
	const printLabels = async () => {
		const list = active.filter((t) => selected.length === 0 || selected.includes(s(t.id)));
		const imgs = await Promise.all(list.map((t) => import_lib.toDataURL(s(t.tag_code), {
			width: 160,
			margin: 1
		})));
		const w = window.open("", "_blank");
		if (!w) return;
		w.document.write(`<html><body style="font-family:sans-serif;display:flex;flex-wrap:wrap;gap:12px">${list.map((t, i) => {
			const a = assetOf(t.asset_id);
			return `<div style="border:1px solid #000;padding:8px;width:200px;text-align:center"><img src="${imgs[i]}"/><div style="font-weight:bold">${s(t.tag_code)}</div><div style="font-size:11px">${s(a?.name)}</div><div style="font-family:monospace;font-size:12px;letter-spacing:2px">${s(t.barcode)}</div></div>`;
		}).join("")}<script>setTimeout(()=>print(),300)<\/script></body></html>`);
	};
	const quick = async (row, msg) => {
		try {
			await upsert({ data: {
				table: row.wo_number !== void 0 || row.title ? "asset_work_orders" : "assets",
				projectId: c.projectId,
				row
			} });
			toast.success(msg);
			inv();
		} catch (e) {
			toast.error(e.message);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "flex items-center gap-2 text-base",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanLine, { className: "h-4 w-4" }), "Scan asset tag"]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "Scan or type tag / barcode / NFC / asset ID",
							value: code,
							onChange: (e) => setCode(e.target.value),
							onKeyDown: (e) => e.key === "Enter" && doScan()
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: doScan,
							disabled: !code,
							children: "Look up"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Handheld barcode/QR scanners type into this box. Each scan is logged with your user, time and location."
					}),
					result && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-border p-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
										s(result.asset.asset_code),
										" · ",
										s(result.asset.name)
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "outline",
										children: s(result.asset.status)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, { children: [
										s(result.asset.health_state),
										" ",
										s(result.asset.health_index)
									] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-muted-foreground",
								children: [
									s(result.asset.manufacturer),
									" ",
									s(result.asset.model),
									" · S/N ",
									s(result.asset.serial_number) || "—",
									" · Warranty ",
									s(result.asset.warranty_until) || "—"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => {
										const d = prompt("Describe the defect");
										if (d) quick({
											asset_id: result.asset.id,
											title: `Defect: ${d.slice(0, 80)}`,
											description: d,
											source: "defect_report",
											work_type: "corrective",
											status: "submitted",
											priority: "high"
										}, "Defect reported as work order");
									},
									children: "Report defect"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => {
										const v = prompt("Condition 0–100", s(result.asset.condition_score));
										if (v) quick({
											id: result.asset.id,
											condition_score: Number(v)
										}, "Condition recorded");
									},
									children: "Record condition"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-xs font-semibold",
								children: "Maintenance history"
							}),
							result.workOrders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "None"
							}) : result.workOrders.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs",
								children: [
									s(w.wo_number),
									" · ",
									s(w.title),
									" · ",
									s(w.status)
								]
							}, s(w.id)))
						]
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "flex flex-row items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "flex items-center gap-2 text-base",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrCode, { className: "h-4 w-4" }),
						"Active tags (",
						active.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					onClick: printLabels,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "mr-1 h-3.5 w-3.5" }),
						"Print ",
						selected.length ? selected.length : "all",
						" labels"
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [active.map((t) => {
					const a = assetOf(t.asset_id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-border p-3 text-center text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								className: "float-left",
								checked: selected.includes(s(t.id)),
								onChange: (e) => setSelected(e.target.checked ? [...selected, s(t.id)] : selected.filter((x) => x !== t.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex justify-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QrImg, { text: s(t.tag_code) })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-mono font-semibold",
								children: s(t.tag_code)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground",
								children: s(a?.name)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "ghost",
								className: "mt-1 h-6 text-xs",
								onClick: async () => {
									const r = prompt("Reason for replacement (damaged, lost…)");
									if (!r) return;
									try {
										await replaceFn({ data: {
											projectId: c.projectId,
											assetId: s(t.asset_id),
											reason: r
										} });
										toast.success("Tag replaced; history kept");
										inv();
									} catch (e) {
										toast.error(e.message);
									}
								},
								children: "Replace tag"
							})
						]
					}, s(t.id));
				}), active.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Tags are created automatically when you register an asset."
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Scan log"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-1 text-xs",
				children: [
					scans.slice(0, 30).map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						new Date(s(x.created_at)).toLocaleString(),
						" · ",
						s(assetOf(x.asset_id)?.name),
						" · ",
						s(x.tag_code),
						" · ",
						x.latitude ? `${Number(x.latitude).toFixed(4)}, ${Number(x.longitude).toFixed(4)}` : "no location"
					] }, s(x.id))),
					scans.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: "No scans yet."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "pt-2 text-muted-foreground",
						children: ["Retired tags: ", tags.filter((t) => !t.active).map((t) => `${s(t.tag_code)} (${s(t.replaced_reason)})`).join(", ") || "none"]
					})
				]
			})] })
		]
	});
}
var planFields = (type) => [
	{
		key: "title",
		label: "Plan / procedure",
		required: true
	},
	{
		key: "asset_id",
		label: "Asset",
		ref: "assets",
		required: true
	},
	{
		key: "plan_type",
		label: "Type",
		type: "select",
		options: type === "preventive" ? ["preventive"] : [
			"preventive",
			"inspection",
			"statutory",
			"calibration",
			"condition_based"
		]
	},
	{
		key: "trigger_type",
		label: "Trigger",
		type: "select",
		options: [
			"calendar",
			"operating_hours",
			"mileage",
			"usage_cycles",
			"manufacturer",
			"condition",
			"sensor",
			"regulatory"
		]
	},
	{
		key: "frequency",
		label: "Frequency",
		type: "select",
		options: [
			"daily",
			"weekly",
			"monthly",
			"quarterly",
			"semi-annual",
			"annual"
		]
	},
	{
		key: "interval_value",
		label: "Every N",
		type: "number",
		table: false
	},
	{
		key: "next_due",
		label: "Next due",
		type: "date"
	},
	{
		key: "last_done",
		label: "Last done",
		type: "date"
	},
	{
		key: "assigned_to",
		label: "Technician / team"
	},
	{
		key: "skill",
		label: "Skill",
		table: false
	},
	{
		key: "tools",
		label: "Tools",
		table: false
	},
	{
		key: "spare_parts",
		label: "Spare parts",
		table: false
	},
	{
		key: "est_hours",
		label: "Est. hours",
		type: "number"
	},
	{
		key: "est_cost",
		label: "Est. cost",
		type: "number"
	},
	{
		key: "active",
		label: "Active",
		type: "bool"
	},
	{
		key: "safety",
		label: "Safety requirements",
		type: "textarea",
		table: false
	},
	{
		key: "checklist",
		label: "Checklist (one step per line)",
		type: "textarea",
		table: false
	}
];
function SchedulingTab(c) {
	const gen = useServerFn(generateDueWorkOrders);
	const inv = useInvalidate();
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const next30 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
	const active = c.plans.filter((p) => p.active);
	const overdue = active.filter((p) => s(p.next_due) && s(p.next_due) < today);
	const upcoming = active.filter((p) => s(p.next_due) >= today && s(p.next_due) <= next30).sort((a, b) => s(a.next_due).localeCompare(s(b.next_due)));
	const load = {};
	for (const p of [...overdue, ...upcoming]) {
		const k = s(p.assigned_to) || "Unassigned";
		load[k] ??= {
			h: 0,
			c: 0,
			n: 0
		};
		load[k].h += Number(p.est_hours ?? 0);
		load[k].c += Number(p.est_cost ?? 0);
		load[k].n++;
	}
	const run = async () => {
		try {
			const r = await gen({ data: {
				projectId: c.projectId,
				horizonDays: 7
			} });
			toast.success(`${r.created} work orders generated from ${r.checked} due plans`);
			inv();
		} catch (e) {
			toast.error(e.message);
		}
	};
	const name = (id) => s(c.assets.find((a) => a.id === id)?.name);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 md:grid-cols-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "text-base text-destructive",
					children: [
						"Overdue (",
						overdue.length,
						")"
					]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "space-y-1 text-sm",
					children: overdue.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						s(p.next_due),
						" · ",
						s(p.title),
						" · ",
						name(p.asset_id)
					] }, s(p.id)))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "text-base",
					children: [
						"Next 30 days (",
						upcoming.length,
						")"
					]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "space-y-1 text-sm",
					children: upcoming.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						s(p.next_due),
						" · ",
						s(p.title),
						" · ",
						name(p.asset_id)
					] }, s(p.id)))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Workload by technician"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "space-y-1 text-sm",
					children: Object.entries(load).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						k,
						": ",
						v.n,
						" tasks · ",
						v.h,
						" h · ",
						money(v.c)
					] }, k))
				})] })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
			table: "asset_maintenance_plans",
			title: "Maintenance schedules",
			fields: planFields("all"),
			...c,
			extra: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				variant: "outline",
				onClick: run,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-1 h-3.5 w-3.5" }), "Generate due work orders (7 days)"]
			})
		})]
	});
}
function PmTab(c) {
	const plans = useRows("asset_maintenance_plans", c.projectId).data ?? [];
	const pmWos = (useRows("asset_work_orders", c.projectId).data ?? []).filter((w) => w.work_type === "preventive");
	const onTime = pmWos.filter((w) => ["completed", "closed"].includes(s(w.status))).filter((w) => !w.planned_end || s(w.actual_end).slice(0, 10) <= s(w.planned_end));
	const compliance = pmWos.length ? Math.round(onTime.length / pmWos.length * 100) : 100;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 md:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "PM plans",
						value: String(plans.filter((p) => p.plan_type === "preventive").length)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "PM work orders",
						value: String(pmWos.length)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Completed on time",
						value: String(onTime.length)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "PM compliance",
						value: `${compliance}%`,
						tone: compliance < 80 ? "bad" : void 0
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
				table: "asset_maintenance_plans",
				title: "Preventive maintenance programs",
				fields: planFields("preventive"),
				filter: (r) => r.plan_type === "preventive",
				...c
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Due PM plans become work orders (with checklist, tools, parts and safety copied) from Maintenance Scheduling. Closing a PM work order logs cost, updates condition and rolls the next due date forward."
			})
		]
	});
}
function HealthTab(c) {
	const hist = useRows("asset_health_history", c.projectId).data ?? [];
	const recalc = useServerFn(recalcAssetHealth);
	const inv = useInvalidate();
	const [sel, setSel] = (0, import_react.useState)("");
	const order = [
		"critical",
		"degraded",
		"attention_required",
		"normal",
		"operational",
		"out_of_service"
	];
	const sorted = [...c.assets].sort((a, b) => Number(a.health_index ?? 100) - Number(b.health_index ?? 100));
	const trend = hist.filter((h) => h.asset_id === sel).slice(0, 20).reverse();
	const run = async () => {
		try {
			const r = await recalc({ data: { projectId: c.projectId } });
			toast.success(`Health recalculated for ${r.updated} assets`);
			inv();
		} catch (e) {
			toast.error(e.message);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 md:grid-cols-6",
				children: order.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: o.replace(/_/g, " "),
					value: String(c.assets.filter((a) => a.health_state === o).length),
					tone: o === "critical" ? "bad" : void 0
				}, o))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "flex flex-row items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Asset Health Index"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					onClick: run,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-1 h-3.5 w-3.5" }), "Recalculate all"]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Index = condition 35% · age vs useful life 15% · failures (12 mo) 15% · overdue PM 15% · sensor breaches 15% · warranty 5%. Assets turning critical automatically get an inspection work order."
				}), sorted.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setSel(s(a.id)),
					className: `flex w-full items-center gap-3 rounded-md border p-2 text-left text-sm ${sel === a.id ? "border-primary" : "border-border"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "w-56 truncate",
							children: [
								s(a.asset_code),
								" · ",
								s(a.name)
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-2 flex-1 rounded bg-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `h-2 rounded ${Number(a.health_index) < 35 ? "bg-destructive" : "bg-primary"}`,
								style: { width: `${Number(a.health_index ?? 0)}%` }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-10 text-right font-mono",
							children: s(a.health_index)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							children: s(a.health_state)
						})
					]
				}, s(a.id)))]
			})] }),
			sel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Health trend"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex h-32 items-end gap-1",
					children: trend.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						title: `${new Date(s(h.created_at)).toLocaleString()} — ${s(h.health_index)}`,
						className: "flex-1 rounded-t bg-primary",
						style: { height: `${Number(h.health_index)}%` }
					}, s(h.id)))
				}),
				trend.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
					className: "mt-2 overflow-x-auto text-xs text-muted-foreground",
					children: JSON.stringify(trend[trend.length - 1].factors, null, 1)
				}),
				trend.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Recalculate to start recording history."
				})
			] })] })
		]
	});
}
function IotTab(c) {
	const readings = useRows("asset_iot_readings", c.projectId).data ?? [];
	const ingest = useServerFn(ingestReading);
	const inv = useInvalidate();
	const fields = [
		{
			key: "name",
			label: "Device",
			required: true
		},
		{
			key: "asset_id",
			label: "Asset",
			ref: "assets",
			required: true
		},
		{
			key: "sensor_type",
			label: "Sensor",
			type: "select",
			options: [
				"temperature",
				"humidity",
				"pressure",
				"vibration",
				"energy",
				"water_flow",
				"operating_hours",
				"fuel",
				"gps",
				"structural",
				"air_quality",
				"telemetry"
			]
		},
		{
			key: "unit",
			label: "Unit"
		},
		{
			key: "min_threshold",
			label: "Min",
			type: "number"
		},
		{
			key: "max_threshold",
			label: "Max",
			type: "number"
		},
		{
			key: "last_value",
			label: "Last value",
			type: "number"
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: [
				"online",
				"offline",
				"alarm",
				"error"
			]
		},
		{
			key: "battery_pct",
			label: "Battery %",
			type: "number"
		},
		{
			key: "last_seen",
			label: "Last seen",
			table: true
		},
		{
			key: "auto_work_order",
			label: "Auto work order",
			type: "bool",
			table: false
		}
	];
	const push = async (r) => {
		const v = prompt(`New reading for ${s(r.name)} (${s(r.unit)})`);
		if (v == null || v === "" || isNaN(Number(v))) return;
		try {
			const res = await ingest({ data: {
				projectId: c.projectId,
				deviceId: s(r.id),
				value: Number(v)
			} });
			toast[res.breach ? "warning" : "success"](res.breach ? `Threshold breached${res.workOrder ? " — work order created" : ""}. Health ${res.health.idx}` : `Reading stored. Health ${res.health.idx}`);
			inv();
		} catch (e) {
			toast.error(e.message);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
			table: "asset_iot_devices",
			title: "IoT devices",
			fields,
			...c,
			rowActions: (r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: "outline",
				className: "h-7",
				onClick: () => push(r),
				children: "Push reading"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-base",
			children: "Latest telemetry"
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-1 text-xs",
			children: [readings.slice(0, 40).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: r.breach ? "text-destructive" : "",
				children: [
					new Date(s(r.created_at)).toLocaleString(),
					" · device ",
					s(r.device_id).slice(0, 8),
					" · ",
					s(r.value),
					" ",
					r.breach ? "· BREACH" : ""
				]
			}, s(r.id))), readings.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground",
				children: "No readings yet. Rule: value outside thresholds → alert → health recalculated → work order (if enabled)."
			})]
		})] })]
	});
}
function WorkOrdersTab(c) {
	const wos = useRows("asset_work_orders", c.projectId).data ?? [];
	const adv = useServerFn(advanceWorkOrder);
	const inv = useInvalidate();
	const [complete, setComplete] = (0, import_react.useState)(null);
	const [ev, setEv] = (0, import_react.useState)({
		notes: "",
		signedOffBy: "",
		laborHours: "",
		laborCost: "",
		materialCost: "",
		conditionAfter: ""
	});
	const go = async (id, status, completion) => {
		try {
			await adv({ data: {
				projectId: c.projectId,
				id,
				status,
				completion
			} });
			toast.success(status === "closed" ? "Closed — cost, condition, health and PM schedule updated" : `Moved to ${status}`);
			setComplete(null);
			inv();
		} catch (e) {
			toast.error(e.message);
		}
	};
	const fields = [
		{
			key: "wo_number",
			label: "WO #"
		},
		{
			key: "title",
			label: "Title",
			required: true
		},
		{
			key: "asset_id",
			label: "Asset",
			ref: "assets"
		},
		{
			key: "source",
			label: "Source",
			type: "select",
			options: [
				"manual",
				"preventive_schedule",
				"health_alert",
				"iot_alert",
				"defect_report",
				"inspection",
				"facility_request",
				"emergency"
			]
		},
		{
			key: "work_type",
			label: "Type",
			type: "select",
			options: [
				"corrective",
				"preventive",
				"inspection",
				"repair",
				"emergency",
				"service"
			]
		},
		{
			key: "priority",
			label: "Priority",
			type: "select",
			options: [
				"low",
				"medium",
				"high",
				"critical"
			]
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: [...WO_STATUSES, "cancelled"]
		},
		{
			key: "assigned_to",
			label: "Assigned to"
		},
		{
			key: "planned_start",
			label: "Planned start",
			type: "date",
			table: false
		},
		{
			key: "planned_end",
			label: "Planned end",
			type: "date"
		},
		{
			key: "materials",
			label: "Materials",
			table: false
		},
		{
			key: "labor_hours",
			label: "Labor h",
			type: "number",
			table: false
		},
		{
			key: "labor_cost",
			label: "Labor cost",
			type: "number",
			table: false
		},
		{
			key: "material_cost",
			label: "Material cost",
			type: "number",
			table: false
		},
		{
			key: "description",
			label: "Description / safety",
			type: "textarea",
			table: false
		}
	];
	const nextOf = (st) => {
		const i = WO_STATUSES.indexOf(st);
		return i >= 0 && i < WO_STATUSES.length - 1 ? WO_STATUSES[i + 1] : null;
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-2 md:grid-cols-8",
				children: WO_STATUSES.map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: st.replace("_", " "),
					value: String(wos.filter((w) => w.status === st).length)
				}, st))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
				table: "asset_work_orders",
				title: "Work orders",
				fields,
				...c,
				rowActions: (r) => {
					const nx = nextOf(s(r.status));
					if (!nx) return null;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						className: "h-7",
						onClick: () => nx === "completed" ? setComplete(r) : go(s(r.id), nx),
						children: [nx.replace("_", " "), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-1 h-3 w-3" })]
					});
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!complete,
				onOpenChange: (o) => !o && setComplete(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Completion evidence — ", s(complete?.wo_number)] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							placeholder: "Work performed, readings, checklist results, defects found *",
							value: ev.notes,
							onChange: (e) => setEv({
								...ev,
								notes: e.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							placeholder: "Technician sign-off (full name) *",
							value: ev.signedOffBy,
							onChange: (e) => setEv({
								...ev,
								signedOffBy: e.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "number",
									placeholder: "Labor hours",
									value: ev.laborHours,
									onChange: (e) => setEv({
										...ev,
										laborHours: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "number",
									placeholder: "Condition after (0-100)",
									value: ev.conditionAfter,
									onChange: (e) => setEv({
										...ev,
										conditionAfter: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "number",
									placeholder: "Labor cost",
									value: ev.laborCost,
									onChange: (e) => setEv({
										...ev,
										laborCost: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "number",
									placeholder: "Parts / material cost",
									value: ev.materialCost,
									onChange: (e) => setEv({
										...ev,
										materialCost: e.target.value
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => {
								const n = (v) => v === "" ? void 0 : Number(v);
								go(s(complete.id), "completed", {
									notes: ev.notes,
									signedOffBy: ev.signedOffBy,
									laborHours: n(ev.laborHours),
									laborCost: n(ev.laborCost),
									materialCost: n(ev.materialCost),
									conditionAfter: n(ev.conditionAfter)
								});
							},
							children: "Mark completed"
						})
					]
				})] })
			})
		]
	});
}
function FacilityTab(c) {
	const conv = useServerFn(convertServiceRequest);
	const inv = useInvalidate();
	const facFields = [
		{
			key: "name",
			label: "Name",
			required: true
		},
		{
			key: "level",
			label: "Level",
			type: "select",
			options: [
				"site",
				"facility",
				"building",
				"floor",
				"zone"
			]
		},
		{
			key: "parent_id",
			label: "Parent",
			ref: "facilities"
		},
		{
			key: "code",
			label: "Code"
		},
		{
			key: "occupancy",
			label: "Occupancy",
			type: "number"
		},
		{
			key: "area_m2",
			label: "Area m²",
			type: "number"
		},
		{
			key: "systems",
			label: "Systems (HVAC, electrical, water, fire…)",
			table: false
		},
		{
			key: "latitude",
			label: "Lat",
			type: "number",
			table: false
		},
		{
			key: "longitude",
			label: "Lng",
			type: "number",
			table: false
		},
		{
			key: "notes",
			label: "Notes",
			type: "textarea",
			table: false
		}
	];
	const srFields = [
		{
			key: "title",
			label: "Request",
			required: true
		},
		{
			key: "facility_id",
			label: "Facility",
			ref: "facilities"
		},
		{
			key: "asset_id",
			label: "Asset",
			ref: "assets"
		},
		{
			key: "category",
			label: "Category",
			type: "select",
			options: [
				"maintenance",
				"hvac",
				"electrical",
				"plumbing",
				"cleaning",
				"security",
				"waste",
				"space",
				"other"
			]
		},
		{
			key: "priority",
			label: "Priority",
			type: "select",
			options: [
				"low",
				"medium",
				"high",
				"critical"
			]
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: [
				"submitted",
				"converted",
				"rejected",
				"closed"
			]
		},
		{
			key: "requester",
			label: "Requester"
		},
		{
			key: "description",
			label: "Description",
			type: "textarea",
			table: false
		}
	];
	const tree = (parent, depth) => c.facilities.filter((f) => (f.parent_id ?? null) === (parent ?? null)).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "text-sm",
		style: { paddingLeft: depth * 16 },
		children: [
			"▸ ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: s(f.name) }),
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-xs text-muted-foreground",
				children: [
					s(f.level),
					" · ",
					c.assets.filter((a) => a.facility_id === f.id).length,
					" assets · occ. ",
					s(f.occupancy)
				]
			})
		]
	}), tree(f.id, depth + 1)] }, s(f.id)));
	const act = async (id, approve) => {
		try {
			await conv({ data: {
				projectId: c.projectId,
				id,
				approve
			} });
			toast.success(approve ? "Approved — work order created" : "Rejected");
			inv();
		} catch (e) {
			toast.error(e.message);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Facility hierarchy"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: c.facilities.length ? tree(null, 0) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Add a site, then buildings, floors and zones beneath it."
			}) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
				table: "asset_facilities",
				title: "Sites, buildings, floors & zones",
				fields: facFields,
				...c
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
				table: "asset_service_requests",
				title: "Service requests",
				fields: srFields,
				...c,
				rowActions: (r) => r.status === "submitted" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "outline",
					className: "h-7",
					onClick: () => act(s(r.id), true),
					children: "Approve → WO"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "ghost",
					className: "h-7",
					onClick: () => act(s(r.id), false),
					children: "Reject"
				})] }) : null
			})
		]
	});
}
function LccTab(c) {
	const run = useServerFn(lifecycleAnalysis);
	const [assetId, setAssetId] = (0, import_react.useState)("");
	const [rate, setRate] = (0, import_react.useState)(8);
	const [residual, setResidual] = (0, import_react.useState)(10);
	const r = useQuery({
		queryKey: [
			"assets",
			"lcc",
			assetId,
			rate,
			residual
		],
		queryFn: () => run({ data: {
			projectId: c.projectId,
			assetId,
			discountRate: rate,
			residualPct: residual
		} }),
		enabled: !!assetId
	}).data;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-base",
			children: "Lifecycle cost analysis"
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "h-9 rounded-md border border-input bg-background px-2",
						value: assetId,
						onChange: (e) => setAssetId(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Select asset…"
						}), c.assets.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: s(a.id),
							children: [
								s(a.asset_code),
								" · ",
								s(a.name)
							]
						}, s(a.id)))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-1",
						children: ["Discount %", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "number",
							className: "h-9 w-20",
							value: rate,
							onChange: (e) => setRate(Number(e.target.value))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-1",
						children: ["Residual %", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "number",
							className: "h-9 w-20",
							value: residual,
							onChange: (e) => setResidual(Number(e.target.value))
						})]
					})
				]
			}), r && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 md:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Cumulative LCC",
							value: money(r.cumulative)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Annual operating",
							value: money(r.annualOpex)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Cost / operating year",
							value: money(r.costPerYear)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Discounted LCC (NPV)",
							value: money(r.discountedLcc)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Age / remaining life",
							value: `${r.ageYrs} / ${r.remainingYrs} yrs`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Remaining lifecycle cost",
							value: money(r.remainingLifecycleCost)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Residual value",
							value: money(r.residual)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Replacement forecast",
							value: String(r.replacementYear)
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "text-left text-xs text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Horizon" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Projected nominal" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Discounted" })
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: r.projection.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [p.horizon, " years"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(p.nominal) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money(p.discounted) })
					] }, p.horizon)) })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-border p-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
							"Repair vs Replace (",
							r.scenario.horizon,
							"-yr NPV):"
						] }),
						" keep/repair ",
						money(r.scenario.repair),
						" · replace now ",
						money(r.scenario.replace),
						" → ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: r.scenario.recommendation })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground",
					children: [
						"By cost type: ",
						Object.entries(r.byType).map(([k, v]) => `${k} ${money(v)}`).join(" · ") || "no costs logged yet",
						" · capital ",
						money(r.capital)
					]
				})
			] })]
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
			table: "asset_costs",
			title: "Asset cost ledger",
			fields: [
				{
					key: "asset_id",
					label: "Asset",
					ref: "assets",
					required: true
				},
				{
					key: "cost_type",
					label: "Cost type",
					type: "select",
					options: [
						"design",
						"construction",
						"acquisition",
						"operation",
						"maintenance",
						"repair",
						"energy",
						"insurance",
						"rehabilitation",
						"replacement",
						"disposal",
						"residual"
					]
				},
				{
					key: "amount",
					label: "Amount",
					type: "number",
					required: true
				},
				{
					key: "cost_date",
					label: "Date",
					type: "date"
				},
				{
					key: "is_estimate",
					label: "Estimate",
					type: "bool"
				},
				{
					key: "notes",
					label: "Notes"
				}
			],
			...c
		})]
	});
}
function AuditTab(c) {
	const rows = useRows("asset_audit", c.projectId).data ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-base",
		children: "Immutable audit trail"
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-1 text-xs",
		children: [
			rows.slice(0, 200).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-b border-border/50 py-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: new Date(s(r.created_at)).toLocaleString() }),
					" · ",
					s(r.entity),
					" · ",
					s(r.action),
					" · user ",
					s(r.actor_id).slice(0, 8),
					r.old_value || r.new_value ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted-foreground",
						children: [
							" · ",
							JSON.stringify(r.old_value),
							" → ",
							JSON.stringify(r.new_value)
						]
					}) : null
				]
			}, s(r.id))),
			rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground",
				children: "No changes recorded yet."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "pt-2 text-muted-foreground",
				children: "Audit entries cannot be edited or deleted."
			})
		]
	})] });
}
//#endregion
export { AssetsPage as component };

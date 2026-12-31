import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-Bz10AdTE.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as DashboardShell } from "./DashboardShell-CPWKc6JD.mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { A as Plus, C as Search, F as Paperclip, It as ChevronRight, N as Pencil, Tt as Download, W as LoaderCircle, Zt as ArrowLeft, _ as ShoppingCart, c as Upload, d as TriangleAlert, gt as FileText, m as Trash2 } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as demoServerFn } from "./demo-fn-BZXVU2-Y.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { a as enumType, c as objectType, d as unknownType, l as recordType, u as stringType } from "../_libs/zod.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as ProjectPicker } from "./ProjectPicker-nxjd0zh9.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-CCJRliUM.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.procurement-BNbk7TA0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var requireSupabaseAuth = void 0;
var tableSchema = enumType([
	"suppliers",
	"supplier_contacts",
	"supplier_documents",
	"supplier_scores",
	"supplier_performance_records",
	"rfqs",
	"rfq_items",
	"rfq_invitations",
	"quotations",
	"quotation_items",
	"tenders",
	"tender_bids",
	"tender_clarifications",
	"vendor_evaluations",
	"purchase_orders",
	"purchase_order_items",
	"material_deliveries",
	"shipments",
	"inventory_items",
	"inventory_transactions",
	"procurement_contracts"
]);
var ORG_TABLES = [
	"suppliers",
	"supplier_contacts",
	"supplier_documents",
	"supplier_scores",
	"supplier_performance_records"
];
var loose = (c) => c;
async function audit(sb, projectId, userId, action, entity, entityId, details = {}) {
	if (!projectId) return;
	await sb.from("project_audit_log").insert({
		project_id: projectId,
		actor_id: userId,
		action,
		module: entity,
		entity_id: entityId,
		details
	});
}
var getProcurementSummary = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { data: rows, error } = await loose(context.supabase).rpc("procurement_project_summary", { _project_id: data.projectId });
	if (error) throw new Error(error.message);
	const r = (Array.isArray(rows) ? rows[0] : rows) ?? {};
	const out = {};
	for (const [k, v] of Object.entries(r)) out[k] = Number(v ?? 0);
	return out;
});
var listProcRecords = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: tableSchema,
	projectId: stringType().uuid().optional(),
	parentKey: stringType().regex(/^[a-z_]+$/).optional(),
	parentId: stringType().uuid().optional()
}).parse(d)).handler(async ({ data, context }) => {
	let q = loose(context.supabase).from(data.table).select("*").order("created_at", { ascending: false }).limit(500);
	if (data.projectId && !ORG_TABLES.includes(data.table)) q = q.eq("project_id", data.projectId);
	if (data.parentKey && data.parentId) q = q.eq(data.parentKey, data.parentId);
	const { data: rows, error } = await q;
	if (error) throw new Error(error.message);
	return rows ?? [];
});
function num(v) {
	const n = Number(v);
	return Number.isFinite(n) ? n : 0;
}
var upsertProcRecord = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: tableSchema,
	projectId: stringType().uuid().optional(),
	id: stringType().uuid().optional(),
	payload: recordType(stringType(), unknownType())
}).parse(d)).handler(async ({ data, context }) => {
	const sb = loose(context.supabase);
	const p = {};
	for (const [k, v] of Object.entries(data.payload)) if (v !== "" && v !== void 0 && k !== "id") p[k] = v;
	if (!ORG_TABLES.includes(data.table)) {
		if (!data.projectId) throw new Error("Project is required");
		p.project_id = data.projectId;
	}
	if (data.table === "suppliers" && !data.id) {
		const name = String(p.name ?? "").trim();
		if (!name) throw new Error("Supplier name is required");
		const checks = [sb.from("suppliers").select("id,name").ilike("name", name)];
		if (p.tax_id) checks.push(sb.from("suppliers").select("id,name").eq("tax_id", String(p.tax_id)));
		if (p.registration_number) checks.push(sb.from("suppliers").select("id,name").eq("registration_number", String(p.registration_number)));
		for (const c of checks) {
			const { data: dup } = await c;
			if (dup && dup.length) throw new Error(`Possible duplicate supplier: ${dup[0].name}`);
		}
	}
	if (data.table === "rfqs" && data.id) {
		const { data: cur } = await sb.from("rfqs").select("status").eq("id", data.id).single();
		const locked = cur && [
			"issued",
			"closed",
			"awarded",
			"cancelled"
		].includes(cur.status);
		const allowed = [
			"status",
			"awarded_supplier_id",
			"award_notes",
			"due_date"
		];
		if (locked && Object.keys(p).some((k) => k !== "project_id" && !allowed.includes(k))) throw new Error("RFQ is published — only status, deadline (amendment) and award fields can change");
	}
	if (data.table === "tender_bids" && !data.id && p.tender_id) {
		const { data: t } = await sb.from("tenders").select("submission_deadline").eq("id", String(p.tender_id)).single();
		if (t?.submission_deadline && new Date(t.submission_deadline) < /* @__PURE__ */ new Date()) {
			if (!p.late_submission) throw new Error("Submission deadline has passed — tick 'authorised late submission' to accept");
		}
	}
	if (data.table === "tender_bids" && p.tender_id && (p.financial_score !== void 0 || p.bid_amount !== void 0) && data.id) {
		const { data: t } = await sb.from("tenders").select("financial_unlocked").eq("id", String(p.tender_id)).single();
		if (t && !t.financial_unlocked && p.financial_score !== void 0) throw new Error("Financial evaluation is locked until technical evaluation is complete");
	}
	if (data.table === "vendor_evaluations") {
		if (data.id) {
			const { data: cur } = await sb.from("vendor_evaluations").select("submitted").eq("id", data.id).single();
			if (cur?.submitted) throw new Error("Evaluation already submitted — it cannot be changed");
		}
		if (p.submitted && !p.conflict_declared) throw new Error("Conflict-of-interest declaration is required before submitting");
		const w = {
			technical: 25,
			financial: 20,
			compliance: 10,
			experience: 10,
			capacity: 10,
			hse: 8,
			quality: 8,
			esg: 4,
			delivery: 5
		};
		let s = 0;
		for (const [k, wt] of Object.entries(w)) s += num(p[k]) * wt;
		p.weighted_score = Math.round(s / 100 * 10) / 10;
		p.technical_pass = num(p.technical) >= 60;
		p.evaluator_id = context.userId;
		if (p.submitted) p.submitted_at = (/* @__PURE__ */ new Date()).toISOString();
	}
	if (data.table === "purchase_order_items" || data.table === "quotation_items") {
		const base = num(p.quantity) * num(p.unit_price);
		p.line_total = Math.round(base * (1 + num(p.tax_pct) / 100) * 100) / 100;
		if (data.table === "quotation_items") delete p.tax_pct;
	}
	if (data.table === "material_deliveries") {
		const ord = num(p.quantity_ordered), del = num(p.quantity_delivered);
		if (!p.status && del > 0) p.status = del >= ord ? "delivered" : "partially_delivered";
	}
	if (data.table === "inventory_transactions") {
		if (data.id) throw new Error("Inventory ledger entries are immutable — post an adjustment instead");
		if (num(p.quantity) <= 0) throw new Error("Quantity must be positive");
	}
	if (data.table === "supplier_performance_records") {
		const overall = num(p.on_time_delivery) * .25 + num(p.quality_acceptance) * .25 + (100 - num(p.defect_rate)) * .1 + num(p.compliance_score) * .15 + num(p.safety_score) * .1 + num(p.cost_performance) * .15;
		p.overall_score = Math.round(overall * 10) / 10;
		p.rating = overall >= 85 ? "excellent" : overall >= 70 ? "good" : overall >= 55 ? "fair" : "poor";
	}
	if (!data.id) p.created_by = context.userId;
	const { data: row, error } = await (data.id ? sb.from(data.table).update(p).eq("id", data.id) : sb.from(data.table).insert(p)).select().single();
	if (error) throw new Error(error.message);
	const pid = row.project_id ?? data.projectId ?? null;
	if (data.table === "purchase_order_items") await recalcPo(sb, String(row.po_id));
	if (data.table === "inventory_transactions") await applyInventoryTxn(sb, row);
	if (data.table === "supplier_performance_records") await refreshSupplierScore(sb, String(row.supplier_id));
	if (data.table === "material_deliveries" && num(row.quantity_accepted) > 0 && !data.id) await receiveIntoInventory(sb, row, context.userId);
	await audit(sb, pid, context.userId, data.id ? "update" : "create", data.table, String(row.id));
	return row;
});
async function recalcPo(sb, poId) {
	const { data: items } = await sb.from("purchase_order_items").select("quantity,unit_price,tax_pct,line_total,received_qty").eq("po_id", poId);
	let sub = 0, tax = 0, qty = 0, rec = 0;
	for (const i of items ?? []) {
		const b = num(i.quantity) * num(i.unit_price);
		sub += b;
		tax += b * num(i.tax_pct) / 100;
		qty += num(i.quantity);
		rec += num(i.received_qty);
	}
	const { data: po } = await sb.from("purchase_orders").select("discount_amount").eq("id", poId).single();
	await sb.from("purchase_orders").update({
		subtotal: Math.round(sub * 100) / 100,
		tax_amount: Math.round(tax * 100) / 100,
		total_amount: Math.round((sub + tax - num(po?.discount_amount)) * 100) / 100,
		received_pct: qty ? Math.round(rec / qty * 1e3) / 10 : 0
	}).eq("id", poId);
}
async function applyInventoryTxn(sb, t) {
	const { data: it } = await sb.from("inventory_items").select("*").eq("id", String(t.item_id)).single();
	if (!it) return;
	const q = num(t.quantity);
	const u = {};
	switch (t.txn_type) {
		case "receive":
		case "accept":
		case "return":
			u.qty_available = num(it.qty_available) + q;
			break;
		case "issue":
			u.qty_available = num(it.qty_available) - q;
			u.qty_issued = num(it.qty_issued) + q;
			break;
		case "reserve":
			u.qty_reserved = num(it.qty_reserved) + q;
			break;
		case "dispose":
			u.qty_available = num(it.qty_available) - q;
			u.qty_damaged = num(it.qty_damaged) + q;
			break;
		case "adjust":
			u.qty_available = num(it.qty_available) + q;
			break;
		default: break;
	}
	if (u.qty_available !== void 0 && u.qty_available < 0) throw new Error("Insufficient stock for this transaction");
	if (Object.keys(u).length) await sb.from("inventory_items").update(u).eq("id", it.id);
}
async function receiveIntoInventory(sb, d, userId) {
	const code = String(d.material_code || d.description).slice(0, 40);
	const { data: existing } = await sb.from("inventory_items").select("id").eq("project_id", d.project_id).eq("item_code", code).limit(1);
	let itemId = existing?.[0]?.id;
	if (!itemId) {
		const { data: ni } = await sb.from("inventory_items").insert({
			project_id: d.project_id,
			item_code: code,
			name: d.description,
			unit: d.unit,
			warehouse: d.delivery_location ?? "Main",
			created_by: userId
		}).select().single();
		itemId = ni?.id;
	}
	if (!itemId) return;
	const t = {
		project_id: d.project_id,
		item_id: itemId,
		txn_type: "receive",
		quantity: num(d.quantity_accepted),
		reference: `Delivery ${d.id}`,
		delivery_id: d.id,
		po_id: d.po_id ?? null,
		created_by: userId
	};
	await sb.from("inventory_transactions").insert(t);
	await applyInventoryTxn(sb, t);
}
async function refreshSupplierScore(sb, supplierId) {
	const { data: recs } = await sb.from("supplier_performance_records").select("overall_score").eq("supplier_id", supplierId);
	const arr = (recs ?? []).map((r) => num(r.overall_score));
	const avg = arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
	await sb.from("suppliers").update({
		performance_score: Math.round(avg * 10) / 10,
		risk_level: avg < 55 ? "high" : avg < 70 ? "medium" : "low"
	}).eq("id", supplierId);
}
var deleteProcRecord = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: tableSchema,
	id: stringType().uuid()
}).parse(d)).handler(async ({ data, context }) => {
	if (data.table === "inventory_transactions") throw new Error("Inventory ledger entries cannot be deleted");
	const { error } = await loose(context.supabase).from(data.table).delete().eq("id", data.id);
	if (error) throw new Error(error.message);
	return { ok: true };
});
var ActionSchema = objectType({
	action: enumType([
		"supplier_submit",
		"supplier_approve",
		"supplier_reject",
		"supplier_suspend",
		"supplier_reactivate",
		"rfq_approve",
		"rfq_issue",
		"rfq_close",
		"rfq_cancel",
		"rfq_award",
		"rfq_invite_category",
		"tender_advance",
		"tender_unlock_financial",
		"tender_rank",
		"tender_award",
		"po_submit",
		"po_approve",
		"po_issue",
		"po_acknowledge",
		"po_complete",
		"po_cancel",
		"po_from_quotation",
		"contract_from_award",
		"contract_activate",
		"contract_close",
		"shipment_status",
		"rank_quotations"
	]),
	id: stringType().uuid(),
	projectId: stringType().uuid().optional(),
	extra: recordType(stringType(), unknownType()).optional()
});
var procAction = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => ActionSchema.parse(d)).handler(async ({ data, context }) => {
	const sb = loose(context.supabase);
	const ex = data.extra ?? {};
	const upd = async (t, v) => {
		const { error } = await sb.from(t).update(v).eq("id", data.id);
		if (error) throw new Error(error.message);
	};
	const now = (/* @__PURE__ */ new Date()).toISOString();
	let msg = "Done";
	switch (data.action) {
		case "supplier_submit":
			await upd("suppliers", { status: "pending_review" });
			break;
		case "supplier_approve": {
			const { data: docs } = await sb.from("supplier_documents").select("expiry_date").eq("supplier_id", data.id);
			const expired = (docs ?? []).filter((d) => d.expiry_date && d.expiry_date < now.slice(0, 10));
			if (expired.length) throw new Error(`${expired.length} supplier document(s) expired — cannot approve`);
			await upd("suppliers", {
				status: "approved",
				approved_at: now,
				approved_by: context.userId,
				rejection_reason: null
			});
			break;
		}
		case "supplier_reject":
			await upd("suppliers", {
				status: "rejected",
				rejection_reason: String(ex.reason ?? "")
			});
			break;
		case "supplier_suspend":
			await upd("suppliers", { status: "suspended" });
			break;
		case "supplier_reactivate":
			await upd("suppliers", { status: "approved" });
			break;
		case "rfq_approve":
			await upd("rfqs", { status: "approved" });
			break;
		case "rfq_issue": {
			const { count } = await sb.from("rfq_items").select("id", {
				count: "exact",
				head: true
			}).eq("rfq_id", data.id);
			if (!count) throw new Error("Add at least one line item before issuing");
			const { count: inv } = await sb.from("rfq_invitations").select("id", {
				count: "exact",
				head: true
			}).eq("rfq_id", data.id);
			if (!inv) throw new Error("Invite at least one supplier before issuing");
			await upd("rfqs", {
				status: "issued",
				issue_date: now.slice(0, 10)
			});
			break;
		}
		case "rfq_close":
			await upd("rfqs", { status: "closed" });
			break;
		case "rfq_cancel":
			await upd("rfqs", { status: "cancelled" });
			break;
		case "rfq_invite_category": {
			const { data: rfq } = await sb.from("rfqs").select("category,project_id").eq("id", data.id).single();
			let q = sb.from("suppliers").select("id").eq("status", "approved");
			if (rfq?.category) q = q.contains("categories", [rfq.category]);
			const { data: sups } = await q;
			const rows = (sups ?? []).map((s) => ({
				rfq_id: data.id,
				project_id: rfq.project_id,
				supplier_id: s.id,
				created_by: context.userId
			}));
			const { data: ex0 } = await sb.from("rfq_invitations").select("supplier_id").eq("rfq_id", data.id);
			const have = new Set((ex0 ?? []).map((r) => r.supplier_id));
			const fresh = rows.filter((r) => !have.has(r.supplier_id));
			if (fresh.length) await sb.from("rfq_invitations").insert(fresh);
			msg = `Invited ${rows.length - have.size < 0 ? 0 : rows.filter((r) => !have.has(r.supplier_id)).length} approved supplier(s)`;
			break;
		}
		case "rank_quotations": {
			const { data: qs } = await sb.from("quotations").select("id,total_amount,technical_score").eq("rfq_id", data.id);
			const list = qs ?? [];
			const min = Math.min(...list.map((q) => num(q.total_amount)).filter((n) => n > 0));
			const scored = list.map((q) => {
				const fin = num(q.total_amount) > 0 ? min / num(q.total_amount) * 100 : 0;
				const tech = q.technical_score == null ? 70 : num(q.technical_score);
				return {
					id: q.id,
					fin: Math.round(fin * 10) / 10,
					total: Math.round((tech * .6 + fin * .4) * 10) / 10
				};
			}).sort((a, b) => b.total - a.total);
			for (const [i, s] of scored.entries()) await sb.from("quotations").update({
				financial_score: s.fin,
				total_score: s.total,
				rank: i + 1
			}).eq("id", s.id);
			msg = `Ranked ${scored.length} quotation(s)`;
			break;
		}
		case "rfq_award": {
			const supplierId = String(ex.supplier_id ?? "");
			if (!supplierId) throw new Error("Choose a supplier to award");
			await upd("rfqs", {
				status: "awarded",
				awarded_supplier_id: supplierId,
				award_notes: String(ex.notes ?? "")
			});
			await sb.from("quotations").update({ status: "awarded" }).eq("rfq_id", data.id).eq("supplier_id", supplierId);
			break;
		}
		case "tender_advance": {
			const order = [
				"draft",
				"published",
				"clarification",
				"submission_closed",
				"opening",
				"technical_evaluation",
				"financial_evaluation",
				"negotiation",
				"award_recommended",
				"awarded"
			];
			const { data: t } = await sb.from("tenders").select("stage").eq("id", data.id).single();
			const i = order.indexOf(t?.stage);
			if (i < 0 || i >= order.length - 2) throw new Error("Use Award to complete the tender");
			const next = order[i + 1];
			await upd("tenders", {
				stage: next,
				...next === "financial_evaluation" ? { financial_unlocked: true } : {}
			});
			msg = `Moved to ${next.replace(/_/g, " ")}`;
			break;
		}
		case "tender_unlock_financial":
			await upd("tenders", {
				financial_unlocked: true,
				stage: "financial_evaluation"
			});
			break;
		case "tender_rank": {
			const { data: bids } = await sb.from("tender_bids").select("id,bid_amount,technical_score").eq("tender_id", data.id);
			const list = bids ?? [];
			const passing = list.filter((b) => num(b.technical_score) >= 60);
			const min = Math.min(...passing.map((b) => num(b.bid_amount)).filter((n) => n > 0));
			const scored = list.map((b) => {
				const pass = num(b.technical_score) >= 60;
				const fin = pass && num(b.bid_amount) > 0 ? min / num(b.bid_amount) * 100 : 0;
				return {
					id: b.id,
					pass,
					fin: Math.round(fin * 10) / 10,
					total: pass ? Math.round((num(b.technical_score) * .7 + fin * .3) * 10) / 10 : 0
				};
			}).sort((a, b) => b.total - a.total);
			for (const [i, s] of scored.entries()) await sb.from("tender_bids").update({
				technical_pass: s.pass,
				financial_score: s.fin,
				combined_score: s.total,
				rank: s.pass ? i + 1 : null
			}).eq("id", s.id);
			msg = `Ranked ${scored.filter((s) => s.pass).length} technically compliant bid(s)`;
			break;
		}
		case "tender_award": {
			const { data: top } = await sb.from("tender_bids").select("supplier_id,bid_amount").eq("tender_id", data.id).eq("rank", 1).maybeSingle();
			const sup = String(ex.supplier_id ?? top?.supplier_id ?? "");
			if (!sup) throw new Error("Rank bids first or choose a supplier");
			await upd("tenders", {
				stage: "awarded",
				awarded_supplier_id: sup,
				award_value: num(ex.value ?? top?.bid_amount),
				award_notes: String(ex.notes ?? "")
			});
			break;
		}
		case "po_submit":
			await upd("purchase_orders", { status: "pending_approval" });
			break;
		case "po_approve": {
			const { data: po } = await sb.from("purchase_orders").select("total_amount,approval_level").eq("id", data.id).single();
			const total = num(po?.total_amount);
			const required = total > 1e6 ? 3 : total > 1e5 ? 2 : 1;
			const lvl = num(po?.approval_level) + 1;
			await upd("purchase_orders", lvl >= required ? {
				approval_level: lvl,
				status: "approved",
				approved_at: now,
				approved_by: context.userId
			} : { approval_level: lvl });
			msg = lvl >= required ? "PO fully approved" : `Approval level ${lvl}/${required} recorded`;
			break;
		}
		case "po_issue": {
			const { data: po } = await sb.from("purchase_orders").select("*").eq("id", data.id).single();
			if (po.status !== "approved") throw new Error("PO must be approved before issue");
			await upd("purchase_orders", { status: "issued" });
			await sb.from("cost_items").insert({
				project_id: po.project_id,
				category: "Procurement",
				description: `${po.po_number} · ${po.title}`,
				committed: num(po.total_amount),
				forecast: num(po.total_amount),
				actual: 0,
				created_by: context.userId
			});
			msg = "PO issued and commitment posted to Cost Control";
			break;
		}
		case "po_acknowledge":
			await upd("purchase_orders", {
				status: "acknowledged",
				acknowledged_at: now,
				supplier_commitment_date: ex.date ?? null
			});
			break;
		case "po_complete":
			await upd("purchase_orders", { status: "completed" });
			break;
		case "po_cancel":
			await upd("purchase_orders", { status: "cancelled" });
			break;
		case "po_from_quotation": {
			const { data: q } = await sb.from("quotations").select("*").eq("id", data.id).single();
			const { data: po, error } = await sb.from("purchase_orders").insert({
				project_id: q.project_id,
				supplier_id: q.supplier_id,
				rfq_id: q.rfq_id,
				tender_id: q.tender_id,
				quotation_id: q.id,
				title: `PO from quotation ${q.quote_number ?? ""}`.trim(),
				currency: q.currency,
				payment_terms: q.payment_terms,
				created_by: context.userId
			}).select().single();
			if (error) throw new Error(error.message);
			const { data: items } = await sb.from("quotation_items").select("*").eq("quotation_id", q.id);
			const rows = (items ?? []).map((i) => ({
				po_id: po.id,
				project_id: q.project_id,
				description: i.description,
				quantity: i.quantity,
				unit: i.unit,
				unit_price: i.unit_price,
				line_total: i.line_total,
				created_by: context.userId
			}));
			if (rows.length) await sb.from("purchase_order_items").insert(rows);
			else await sb.from("purchase_order_items").insert({
				po_id: po.id,
				project_id: q.project_id,
				description: "Per quotation",
				quantity: 1,
				unit_price: num(q.total_amount),
				line_total: num(q.total_amount),
				created_by: context.userId
			});
			await recalcPo(sb, po.id);
			msg = `Created ${po.po_number}`;
			break;
		}
		case "contract_from_award": {
			const kind = String(ex.kind ?? "tender");
			const src = kind === "rfq" ? (await sb.from("rfqs").select("id,project_id,title,currency,awarded_supplier_id,budget_amount").eq("id", data.id).single()).data : (await sb.from("tenders").select("id,project_id,title,currency,awarded_supplier_id,award_value,scope").eq("id", data.id).single()).data;
			if (!src?.awarded_supplier_id) throw new Error("Source must be awarded first");
			const { data: pc, error } = await sb.from("procurement_contracts").insert({
				project_id: src.project_id,
				title: src.title,
				supplier_id: src.awarded_supplier_id,
				[kind === "rfq" ? "rfq_id" : "tender_id"]: src.id,
				currency: src.currency,
				value: num(src.award_value ?? src.budget_amount),
				scope: src.scope ?? null,
				created_by: context.userId
			}).select().single();
			if (error) throw new Error(error.message);
			msg = `Created ${pc.contract_number}`;
			break;
		}
		case "contract_activate":
			await upd("procurement_contracts", { status: "active" });
			break;
		case "contract_close":
			await upd("procurement_contracts", {
				status: "closed",
				closeout_notes: String(ex.notes ?? "")
			});
			break;
		case "shipment_status": {
			const status = String(ex.status ?? "");
			const v = { status };
			if (status === "dispatched") v.dispatch_time = now;
			if (status === "delivered") {
				v.actual_arrival = now;
				v.route_progress = 100;
			}
			await upd("shipments", v);
			break;
		}
	}
	await audit(sb, data.projectId ?? null, context.userId, data.action, "procurement", data.id, ex);
	return {
		ok: true,
		message: msg
	};
});
var getProcurementAlerts = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const sb = loose(context.supabase);
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const in30 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
	const in60 = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
	const [docs, dels, ships, inv, pcs, pos, sups] = await Promise.all([
		sb.from("supplier_documents").select("id,title,expiry_date,supplier_id").lte("expiry_date", in30),
		sb.from("material_deliveries").select("id,description,expected_date,status").eq("project_id", data.projectId).lt("expected_date", today).not("status", "in", "(delivered,returned)"),
		sb.from("shipments").select("id,shipment_ref,eta,status").eq("project_id", data.projectId).in("status", ["delayed"]),
		sb.from("inventory_items").select("id,name,qty_available,reorder_level,min_stock").eq("project_id", data.projectId),
		sb.from("procurement_contracts").select("id,title,end_date,bond_expiry,insurance_expiry,warranty_end,status").eq("project_id", data.projectId).not("status", "in", "(closed,cancelled)"),
		sb.from("purchase_orders").select("id,po_number,status").eq("project_id", data.projectId).eq("status", "pending_approval"),
		sb.from("suppliers").select("id,name,performance_score").gt("performance_score", 0).lt("performance_score", 55)
	]);
	const alerts = [];
	for (const d of docs.data ?? []) alerts.push({
		level: d.expiry_date < today ? "critical" : "warning",
		module: "Suppliers",
		text: `Document "${d.title}" ${d.expiry_date < today ? "expired" : "expires"} ${d.expiry_date}`
	});
	for (const d of dels.data ?? []) alerts.push({
		level: "critical",
		module: "Materials",
		text: `Late delivery: ${d.description} (due ${d.expected_date})`
	});
	for (const s of ships.data ?? []) alerts.push({
		level: "warning",
		module: "Logistics",
		text: `Shipment ${s.shipment_ref ?? s.id.slice(0, 6)} delayed`
	});
	for (const i of inv.data ?? []) if (num(i.qty_available) <= Math.max(num(i.reorder_level), num(i.min_stock)) && (num(i.reorder_level) || num(i.min_stock))) alerts.push({
		level: "warning",
		module: "Inventory",
		text: `Reorder: ${i.name} (${i.qty_available} left)`
	});
	for (const c of pcs.data ?? []) for (const [k, l] of [
		["end_date", "Contract end"],
		["bond_expiry", "Bond"],
		["insurance_expiry", "Insurance"],
		["warranty_end", "Warranty"]
	]) if (c[k] && c[k] <= in60) alerts.push({
		level: c[k] < today ? "critical" : "warning",
		module: "Contracts",
		text: `${l} for "${c.title}" ${c[k] < today ? "expired" : "expires"} ${c[k]}`
	});
	for (const p of pos.data ?? []) alerts.push({
		level: "info",
		module: "Purchase Orders",
		text: `${p.po_number} awaiting approval`
	});
	for (const s of sups.data ?? []) alerts.push({
		level: "critical",
		module: "Performance",
		text: `Low-performing supplier: ${s.name} (${s.performance_score}) — corrective action recommended`
	});
	return alerts;
});
var DOC_KINDS = {
	suppliers: [
		"registration",
		"tax_clearance",
		"licence",
		"insurance",
		"iso_certificate",
		"hse_policy",
		"company_profile",
		"bank_letter",
		"other"
	],
	rfqs: [
		"specification",
		"boq",
		"drawing",
		"terms",
		"addendum",
		"clarification",
		"other"
	],
	tenders: [
		"tender_document",
		"specification",
		"boq",
		"drawing",
		"addendum",
		"evaluation_form",
		"opening_record",
		"award_report",
		"other"
	],
	tender_bids: [
		"technical_bid",
		"financial_bid",
		"bid_bond",
		"priced_boq",
		"other"
	],
	quotations: [
		"quotation",
		"priced_boq",
		"datasheet",
		"other"
	],
	vendor_evaluations: [
		"evaluation_form",
		"conflict_declaration",
		"other"
	]
};
var db = supabase;
var BUCKET = "procurement-docs";
function AttachmentsDialog({ entity, entityId, projectId, label, onClose }) {
	const qc = useQueryClient();
	const input = (0, import_react.useRef)(null);
	const [kind, setKind] = (0, import_react.useState)(DOC_KINDS[entity][0]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const key = [
		"proc-att",
		entity,
		entityId
	];
	const { data: files = [], isLoading } = useQuery({
		queryKey: key,
		queryFn: async () => {
			const { data, error } = await db.from("procurement_attachments").select("*").eq("entity_type", entity).eq("entity_id", entityId).order("created_at", { ascending: false });
			if (error) throw error;
			return data;
		}
	});
	async function upload(list) {
		if (!list?.length) return;
		setBusy(true);
		try {
			for (const f of Array.from(list)) {
				if (f.size > 20 * 1024 * 1024) {
					toast.error(`${f.name} is over 20MB`);
					continue;
				}
				const safe = f.name.replace(/[^\w.\-]+/g, "_").slice(-120);
				const path = `${entity === "suppliers" ? "suppliers" : projectId}/${entity}/${entityId}/${crypto.randomUUID()}-${safe}`;
				const up = await supabase.storage.from(BUCKET).upload(path, f, { contentType: f.type || void 0 });
				if (up.error) throw up.error;
				const { error } = await db.from("procurement_attachments").insert({
					entity_type: entity,
					entity_id: entityId,
					project_id: entity === "suppliers" ? null : projectId,
					doc_kind: kind,
					file_name: f.name.slice(0, 255),
					file_path: path,
					mime_type: f.type || null,
					size_bytes: f.size
				});
				if (error) {
					await supabase.storage.from(BUCKET).remove([path]);
					throw error;
				}
			}
			toast.success("Uploaded");
			qc.invalidateQueries({ queryKey: key });
		} catch (e) {
			toast.error(e.message);
		} finally {
			setBusy(false);
			if (input.current) input.current.value = "";
		}
	}
	async function open(a) {
		const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(a.file_path, 300, { download: a.file_name });
		if (error) return toast.error(error.message);
		window.open(data.signedUrl, "_blank", "noopener");
	}
	async function remove(a) {
		if (!confirm(`Delete ${a.file_name}?`)) return;
		const { error } = await db.from("procurement_attachments").delete().eq("id", a.id);
		if (error) return toast.error(error.message);
		await supabase.storage.from(BUCKET).remove([a.file_path]);
		toast.success("Deleted");
		qc.invalidateQueries({ queryKey: key });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: true,
		onOpenChange: (o) => !o && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Documents — ", label] }) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "h-9 rounded-md border border-input bg-background px-2 text-sm",
							value: kind,
							onChange: (e) => setKind(e.target.value),
							children: DOC_KINDS[entity].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: k,
								children: k.replace(/_/g, " ")
							}, k))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: input,
							type: "file",
							multiple: true,
							className: "hidden",
							onChange: (e) => upload(e.target.files)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							onClick: () => input.current?.click(),
							disabled: busy,
							children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "mr-1 h-4 w-4" }), "Upload files"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "Up to 20MB each"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-h-80 space-y-1 overflow-auto",
					children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : files.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "No documents yet."
					}) : files.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 rounded-md border border-border p-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-4 w-4 shrink-0 text-muted-foreground" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "truncate font-medium",
									children: a.file_name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs text-muted-foreground",
									children: [
										new Date(a.created_at).toLocaleString(),
										" · ",
										a.size_bytes ? `${Math.ceil(a.size_bytes / 1024)} KB` : ""
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								children: a.doc_kind.replace(/_/g, " ")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "icon",
								variant: "ghost",
								className: "h-7 w-7",
								onClick: () => open(a),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3.5 w-3.5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "icon",
								variant: "ghost",
								className: "h-7 w-7",
								onClick: () => remove(a),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
							})
						]
					}, a.id))
				})
			]
		})
	});
}
var ATTACH = [
	"suppliers",
	"rfqs",
	"tenders",
	"tender_bids",
	"quotations",
	"vendor_evaluations"
];
var DELIVERY = [
	"planned",
	"dispatched",
	"in_transit",
	"delayed",
	"delivered",
	"partially_delivered",
	"rejected",
	"returned"
];
var CUR = [
	"USD",
	"EUR",
	"GBP",
	"KES",
	"NGN",
	"ZAR",
	"GHS",
	"TZS",
	"UGX",
	"RWF",
	"ETB",
	"EGP",
	"MAD",
	"XOF",
	"XAF",
	"AED"
];
var FIELDS = {
	suppliers: [
		{
			key: "name",
			label: "Trading name",
			required: true
		},
		{
			key: "legal_name",
			label: "Legal name"
		},
		{
			key: "supplier_type",
			label: "Type",
			type: "select",
			options: [
				"manufacturer",
				"distributor",
				"subcontractor",
				"consultant",
				"service",
				"logistics"
			]
		},
		{
			key: "categories",
			label: "Categories (comma separated)",
			type: "tags"
		},
		{
			key: "registration_number",
			label: "Registration no."
		},
		{
			key: "tax_id",
			label: "Tax ID"
		},
		{
			key: "vat_number",
			label: "VAT no."
		},
		{
			key: "license_number",
			label: "Licence no."
		},
		{
			key: "license_expiry",
			label: "Licence expiry",
			type: "date"
		},
		{
			key: "country",
			label: "Country"
		},
		{
			key: "city",
			label: "City"
		},
		{
			key: "address",
			label: "Address"
		},
		{
			key: "email",
			label: "Email"
		},
		{
			key: "phone",
			label: "Phone"
		},
		{
			key: "website",
			label: "Website"
		},
		{
			key: "currency",
			label: "Currency",
			type: "select",
			options: CUR
		},
		{
			key: "bank_name",
			label: "Bank"
		},
		{
			key: "bank_account",
			label: "Account no."
		},
		{
			key: "bank_swift",
			label: "SWIFT"
		},
		{
			key: "employees",
			label: "Employees",
			type: "number"
		},
		{
			key: "annual_turnover",
			label: "Annual turnover",
			type: "number"
		},
		{
			key: "capabilities",
			label: "Capabilities",
			type: "textarea"
		},
		{
			key: "certifications",
			label: "Certifications",
			type: "textarea"
		},
		{
			key: "experience",
			label: "Project experience",
			type: "textarea"
		},
		{
			key: "qualification_score",
			label: "Qualification score (0-100)",
			type: "number"
		}
	],
	supplier_documents: [
		{
			key: "supplier_id",
			label: "Supplier",
			type: "supplier",
			required: true
		},
		{
			key: "title",
			label: "Title",
			required: true
		},
		{
			key: "doc_type",
			label: "Type",
			type: "select",
			options: [
				"registration",
				"tax_clearance",
				"licence",
				"insurance",
				"iso_certificate",
				"hse_policy",
				"bank_letter",
				"other"
			],
			required: true
		},
		{
			key: "reference",
			label: "Reference"
		},
		{
			key: "issue_date",
			label: "Issued",
			type: "date"
		},
		{
			key: "expiry_date",
			label: "Expires",
			type: "date"
		},
		{
			key: "verified",
			label: "Verified",
			type: "bool"
		},
		{
			key: "notes",
			label: "Notes",
			type: "textarea"
		}
	],
	rfqs: [
		{
			key: "title",
			label: "Title",
			required: true
		},
		{
			key: "category",
			label: "Procurement category"
		},
		{
			key: "cost_code",
			label: "Cost code"
		},
		{
			key: "budget_amount",
			label: "Budget",
			type: "number"
		},
		{
			key: "currency",
			label: "Currency",
			type: "select",
			options: CUR
		},
		{
			key: "due_date",
			label: "Submission deadline",
			type: "date"
		},
		{
			key: "delivery_location",
			label: "Delivery location"
		},
		{
			key: "description",
			label: "Description",
			type: "textarea"
		},
		{
			key: "technical_requirements",
			label: "Technical requirements",
			type: "textarea"
		},
		{
			key: "commercial_requirements",
			label: "Commercial requirements",
			type: "textarea"
		}
	],
	rfq_items: [
		{
			key: "rfq_id",
			label: "RFQ",
			type: "ref",
			ref: "rfqs",
			refLabel: "rfq_number",
			required: true
		},
		{
			key: "line_no",
			label: "Line",
			type: "number"
		},
		{
			key: "description",
			label: "Description",
			required: true
		},
		{
			key: "specification",
			label: "Specification"
		},
		{
			key: "quantity",
			label: "Qty",
			type: "number",
			required: true
		},
		{
			key: "unit",
			label: "Unit"
		},
		{
			key: "estimated_unit_price",
			label: "Est. unit price",
			type: "number"
		},
		{
			key: "required_date",
			label: "Required by",
			type: "date"
		}
	],
	rfq_invitations: [
		{
			key: "rfq_id",
			label: "RFQ",
			type: "ref",
			ref: "rfqs",
			refLabel: "rfq_number",
			required: true
		},
		{
			key: "supplier_id",
			label: "Supplier",
			type: "supplier",
			required: true
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: [
				"invited",
				"acknowledged",
				"declined",
				"submitted"
			]
		},
		{
			key: "notes",
			label: "Notes"
		}
	],
	quotations: [
		{
			key: "rfq_id",
			label: "RFQ",
			type: "ref",
			ref: "rfqs",
			refLabel: "rfq_number"
		},
		{
			key: "supplier_id",
			label: "Supplier",
			type: "supplier",
			required: true
		},
		{
			key: "quote_number",
			label: "Quote no."
		},
		{
			key: "total_amount",
			label: "Total amount",
			type: "number"
		},
		{
			key: "currency",
			label: "Currency",
			type: "select",
			options: CUR
		},
		{
			key: "delivery_days",
			label: "Delivery days",
			type: "number"
		},
		{
			key: "validity_days",
			label: "Validity days",
			type: "number"
		},
		{
			key: "payment_terms",
			label: "Payment terms"
		},
		{
			key: "technical_score",
			label: "Technical score",
			type: "number"
		},
		{
			key: "submitted_at",
			label: "Submitted",
			type: "datetime"
		},
		{
			key: "notes",
			label: "Notes",
			type: "textarea"
		}
	],
	tenders: [
		{
			key: "title",
			label: "Title",
			required: true
		},
		{
			key: "method",
			label: "Method",
			type: "select",
			options: [
				"open",
				"restricted",
				"invited",
				"prequalified"
			]
		},
		{
			key: "category",
			label: "Category"
		},
		{
			key: "estimated_value",
			label: "Estimated value",
			type: "number"
		},
		{
			key: "currency",
			label: "Currency",
			type: "select",
			options: CUR
		},
		{
			key: "publish_date",
			label: "Publish",
			type: "date"
		},
		{
			key: "clarification_deadline",
			label: "Clarification deadline",
			type: "datetime"
		},
		{
			key: "submission_deadline",
			label: "Submission deadline",
			type: "datetime"
		},
		{
			key: "opening_date",
			label: "Opening",
			type: "datetime"
		},
		{
			key: "scope",
			label: "Scope of work / BoQ",
			type: "textarea"
		},
		{
			key: "eligibility_criteria",
			label: "Eligibility",
			type: "textarea"
		},
		{
			key: "evaluation_criteria",
			label: "Evaluation criteria",
			type: "textarea"
		},
		{
			key: "submission_requirements",
			label: "Submission requirements",
			type: "textarea"
		},
		{
			key: "contract_conditions",
			label: "Contract conditions",
			type: "textarea"
		}
	],
	tender_bids: [
		{
			key: "tender_id",
			label: "Tender",
			type: "ref",
			ref: "tenders",
			refLabel: "tender_number",
			required: true
		},
		{
			key: "supplier_id",
			label: "Bidder",
			type: "supplier",
			required: true
		},
		{
			key: "bid_reference",
			label: "Bid ref"
		},
		{
			key: "bid_amount",
			label: "Bid amount",
			type: "number"
		},
		{
			key: "currency",
			label: "Currency",
			type: "select",
			options: CUR
		},
		{
			key: "technical_score",
			label: "Technical score (pass ≥ 60)",
			type: "number"
		},
		{
			key: "submitted_at",
			label: "Submitted",
			type: "datetime"
		},
		{
			key: "late_submission",
			label: "Authorised late submission",
			type: "bool"
		},
		{
			key: "notes",
			label: "Notes",
			type: "textarea"
		}
	],
	vendor_evaluations: [
		{
			key: "supplier_id",
			label: "Supplier",
			type: "supplier",
			required: true
		},
		{
			key: "tender_id",
			label: "Tender",
			type: "ref",
			ref: "tenders",
			refLabel: "tender_number"
		},
		{
			key: "rfq_id",
			label: "RFQ",
			type: "ref",
			ref: "rfqs",
			refLabel: "rfq_number"
		},
		{
			key: "evaluator_name",
			label: "Evaluator"
		},
		...[
			"technical",
			"financial",
			"compliance",
			"experience",
			"capacity",
			"hse",
			"quality",
			"esg",
			"delivery"
		].map((k) => ({
			key: k,
			label: `${k.toUpperCase()} (0-100)`,
			type: "number"
		})),
		{
			key: "conflict_declared",
			label: "I declare no conflict of interest",
			type: "bool"
		},
		{
			key: "conflict_notes",
			label: "Conflict notes"
		},
		{
			key: "comments",
			label: "Comments",
			type: "textarea"
		},
		{
			key: "submitted",
			label: "Submit (locks evaluation)",
			type: "bool"
		}
	],
	supplier_performance_records: [
		{
			key: "supplier_id",
			label: "Supplier",
			type: "supplier",
			required: true
		},
		{
			key: "period",
			label: "Period (e.g. 2026-Q1)"
		},
		{
			key: "on_time_delivery",
			label: "On-time delivery %",
			type: "number"
		},
		{
			key: "quality_acceptance",
			label: "Quality acceptance %",
			type: "number"
		},
		{
			key: "defect_rate",
			label: "Defect rate %",
			type: "number"
		},
		{
			key: "response_time_hours",
			label: "Response time (h)",
			type: "number"
		},
		{
			key: "compliance_score",
			label: "Compliance",
			type: "number"
		},
		{
			key: "safety_score",
			label: "Safety",
			type: "number"
		},
		{
			key: "cost_performance",
			label: "Cost performance",
			type: "number"
		},
		{
			key: "action_type",
			label: "Action",
			type: "select",
			options: [
				"none",
				"recognition",
				"performance_notice",
				"corrective_action",
				"improvement_plan",
				"warning",
				"suspension_recommendation"
			]
		},
		{
			key: "action_notes",
			label: "Action notes",
			type: "textarea"
		}
	],
	purchase_orders: [
		{
			key: "title",
			label: "Title",
			required: true
		},
		{
			key: "supplier_id",
			label: "Supplier",
			type: "supplier",
			required: true
		},
		{
			key: "procurement_contract_id",
			label: "Contract",
			type: "ref",
			ref: "procurement_contracts",
			refLabel: "contract_number"
		},
		{
			key: "cost_code",
			label: "Cost code"
		},
		{
			key: "currency",
			label: "Currency",
			type: "select",
			options: CUR
		},
		{
			key: "required_date",
			label: "Required date",
			type: "date"
		},
		{
			key: "delivery_location",
			label: "Delivery location"
		},
		{
			key: "payment_terms",
			label: "Payment terms"
		},
		{
			key: "discount_amount",
			label: "Discount",
			type: "number"
		},
		{
			key: "conditions",
			label: "Conditions",
			type: "textarea"
		}
	],
	purchase_order_items: [
		{
			key: "po_id",
			label: "PO",
			type: "ref",
			ref: "purchase_orders",
			refLabel: "po_number",
			required: true
		},
		{
			key: "description",
			label: "Description",
			required: true
		},
		{
			key: "specification",
			label: "Specification"
		},
		{
			key: "quantity",
			label: "Qty",
			type: "number",
			required: true
		},
		{
			key: "unit",
			label: "Unit"
		},
		{
			key: "unit_price",
			label: "Unit price",
			type: "number",
			required: true
		},
		{
			key: "tax_pct",
			label: "Tax %",
			type: "number"
		},
		{
			key: "received_qty",
			label: "Received qty",
			type: "number"
		}
	],
	material_deliveries: [
		{
			key: "description",
			label: "Material",
			required: true
		},
		{
			key: "material_code",
			label: "Material code / QR"
		},
		{
			key: "po_id",
			label: "PO",
			type: "ref",
			ref: "purchase_orders",
			refLabel: "po_number"
		},
		{
			key: "supplier_id",
			label: "Supplier",
			type: "supplier"
		},
		{
			key: "batch_no",
			label: "Batch/Lot"
		},
		{
			key: "origin",
			label: "Origin"
		},
		{
			key: "unit",
			label: "Unit"
		},
		{
			key: "quantity_ordered",
			label: "Ordered",
			type: "number"
		},
		{
			key: "quantity_delivered",
			label: "Delivered",
			type: "number"
		},
		{
			key: "quantity_accepted",
			label: "Accepted (posts to inventory)",
			type: "number"
		},
		{
			key: "quantity_rejected",
			label: "Rejected",
			type: "number"
		},
		{
			key: "quantity_damaged",
			label: "Damaged",
			type: "number"
		},
		{
			key: "dispatch_date",
			label: "Dispatched",
			type: "date"
		},
		{
			key: "expected_date",
			label: "Expected",
			type: "date"
		},
		{
			key: "actual_date",
			label: "Actual",
			type: "date"
		},
		{
			key: "delivery_location",
			label: "Location"
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: DELIVERY
		},
		{
			key: "inspection_status",
			label: "QA/QC inspection",
			type: "select",
			options: [
				"pending",
				"passed",
				"failed",
				"conditional"
			]
		},
		{
			key: "inspection_notes",
			label: "Inspection notes",
			type: "textarea"
		}
	],
	shipments: [
		{
			key: "shipment_ref",
			label: "Shipment ref"
		},
		{
			key: "po_id",
			label: "PO",
			type: "ref",
			ref: "purchase_orders",
			refLabel: "po_number"
		},
		{
			key: "supplier_id",
			label: "Supplier",
			type: "supplier"
		},
		{
			key: "material",
			label: "Material"
		},
		{
			key: "quantity",
			label: "Qty",
			type: "number"
		},
		{
			key: "unit",
			label: "Unit"
		},
		{
			key: "carrier",
			label: "Carrier"
		},
		{
			key: "vehicle_no",
			label: "Vehicle"
		},
		{
			key: "driver_name",
			label: "Driver"
		},
		{
			key: "driver_phone",
			label: "Driver phone"
		},
		{
			key: "origin",
			label: "Origin"
		},
		{
			key: "destination",
			label: "Destination"
		},
		{
			key: "eta",
			label: "ETA",
			type: "datetime"
		},
		{
			key: "current_lat",
			label: "GPS lat",
			type: "number"
		},
		{
			key: "current_lng",
			label: "GPS lng",
			type: "number"
		},
		{
			key: "route_progress",
			label: "Route progress %",
			type: "number"
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: DELIVERY
		},
		{
			key: "delay_reason",
			label: "Delay reason"
		},
		{
			key: "documents",
			label: "Delivery notes / transport docs"
		},
		{
			key: "proof_of_delivery",
			label: "Proof of delivery"
		}
	],
	inventory_items: [
		{
			key: "item_code",
			label: "Item code / QR",
			required: true
		},
		{
			key: "name",
			label: "Name",
			required: true
		},
		{
			key: "category",
			label: "Category"
		},
		{
			key: "warehouse",
			label: "Warehouse"
		},
		{
			key: "location",
			label: "Bin / location"
		},
		{
			key: "unit",
			label: "Unit"
		},
		{
			key: "unit_cost",
			label: "Unit cost",
			type: "number"
		},
		{
			key: "min_stock",
			label: "Min stock",
			type: "number"
		},
		{
			key: "max_stock",
			label: "Max stock",
			type: "number"
		},
		{
			key: "reorder_level",
			label: "Reorder level",
			type: "number"
		},
		{
			key: "batch_no",
			label: "Batch"
		},
		{
			key: "condition",
			label: "Condition",
			type: "select",
			options: [
				"new",
				"good",
				"damaged",
				"quarantine"
			]
		}
	],
	inventory_transactions: [
		{
			key: "item_id",
			label: "Item",
			type: "ref",
			ref: "inventory_items",
			refLabel: "name",
			required: true
		},
		{
			key: "txn_type",
			label: "Transaction",
			type: "select",
			options: [
				"receive",
				"inspect",
				"accept",
				"store",
				"transfer",
				"issue",
				"return",
				"adjust",
				"reserve",
				"dispose"
			],
			required: true
		},
		{
			key: "quantity",
			label: "Quantity",
			type: "number",
			required: true
		},
		{
			key: "from_location",
			label: "From"
		},
		{
			key: "to_location",
			label: "To"
		},
		{
			key: "reference",
			label: "Reference"
		},
		{
			key: "notes",
			label: "Notes"
		}
	],
	procurement_contracts: [
		{
			key: "title",
			label: "Title",
			required: true
		},
		{
			key: "supplier_id",
			label: "Supplier",
			type: "supplier",
			required: true
		},
		{
			key: "value",
			label: "Value",
			type: "number"
		},
		{
			key: "currency",
			label: "Currency",
			type: "select",
			options: CUR
		},
		{
			key: "start_date",
			label: "Start",
			type: "date"
		},
		{
			key: "end_date",
			label: "End",
			type: "date"
		},
		{
			key: "payment_terms",
			label: "Payment terms"
		},
		{
			key: "retention_pct",
			label: "Retention %",
			type: "number"
		},
		{
			key: "committed",
			label: "Committed",
			type: "number"
		},
		{
			key: "paid",
			label: "Paid",
			type: "number"
		},
		{
			key: "warranty_end",
			label: "Warranty end",
			type: "date"
		},
		{
			key: "bond_expiry",
			label: "Bond expiry",
			type: "date"
		},
		{
			key: "insurance_expiry",
			label: "Insurance expiry",
			type: "date"
		},
		{
			key: "scope",
			label: "Scope",
			type: "textarea"
		},
		{
			key: "deliverables",
			label: "Deliverables",
			type: "textarea"
		},
		{
			key: "milestones",
			label: "Milestones",
			type: "textarea"
		}
	]
};
var COLS = {
	suppliers: [
		"supplier_code",
		"name",
		"country",
		"status",
		"qualification_score",
		"performance_score",
		"risk_level"
	],
	supplier_documents: [
		"supplier_id",
		"title",
		"doc_type",
		"expiry_date",
		"verified"
	],
	rfqs: [
		"rfq_number",
		"title",
		"category",
		"due_date",
		"budget_amount",
		"status"
	],
	rfq_items: [
		"rfq_id",
		"line_no",
		"description",
		"quantity",
		"unit",
		"estimated_unit_price"
	],
	rfq_invitations: [
		"rfq_id",
		"supplier_id",
		"status"
	],
	quotations: [
		"rfq_id",
		"supplier_id",
		"total_amount",
		"technical_score",
		"financial_score",
		"total_score",
		"rank",
		"status"
	],
	tenders: [
		"tender_number",
		"title",
		"method",
		"stage",
		"submission_deadline",
		"estimated_value",
		"financial_unlocked"
	],
	tender_bids: [
		"tender_id",
		"supplier_id",
		"bid_amount",
		"technical_score",
		"technical_pass",
		"combined_score",
		"rank",
		"late_submission"
	],
	vendor_evaluations: [
		"supplier_id",
		"evaluator_name",
		"weighted_score",
		"technical_pass",
		"conflict_declared",
		"submitted"
	],
	supplier_performance_records: [
		"supplier_id",
		"period",
		"on_time_delivery",
		"quality_acceptance",
		"overall_score",
		"rating",
		"action_type"
	],
	purchase_orders: [
		"po_number",
		"title",
		"supplier_id",
		"total_amount",
		"approval_level",
		"received_pct",
		"status"
	],
	purchase_order_items: [
		"po_id",
		"description",
		"quantity",
		"unit_price",
		"tax_pct",
		"line_total",
		"received_qty"
	],
	material_deliveries: [
		"description",
		"po_id",
		"quantity_ordered",
		"quantity_delivered",
		"quantity_accepted",
		"expected_date",
		"inspection_status",
		"status"
	],
	shipments: [
		"shipment_ref",
		"material",
		"carrier",
		"destination",
		"eta",
		"route_progress",
		"status"
	],
	inventory_items: [
		"item_code",
		"name",
		"warehouse",
		"qty_available",
		"qty_reserved",
		"qty_issued",
		"reorder_level",
		"unit_cost"
	],
	inventory_transactions: [
		"created_at",
		"item_id",
		"txn_type",
		"quantity",
		"reference"
	],
	procurement_contracts: [
		"contract_number",
		"title",
		"supplier_id",
		"value",
		"end_date",
		"bond_expiry",
		"status"
	]
};
var ACTIONS = {
	suppliers: [
		{
			label: "Submit",
			action: "supplier_submit",
			show: (r) => r.status === "draft"
		},
		{
			label: "Approve",
			action: "supplier_approve",
			show: (r) => r.status === "pending_review" || r.status === "draft"
		},
		{
			label: "Reject",
			action: "supplier_reject",
			show: (r) => r.status === "pending_review",
			prompt: "Rejection reason",
			extra: (_r, i) => ({ reason: i })
		},
		{
			label: "Suspend",
			action: "supplier_suspend",
			show: (r) => r.status === "approved"
		},
		{
			label: "Reactivate",
			action: "supplier_reactivate",
			show: (r) => r.status === "suspended" || r.status === "rejected"
		}
	],
	rfqs: [
		{
			label: "Approve",
			action: "rfq_approve",
			show: (r) => r.status === "draft" || r.status === "in_review"
		},
		{
			label: "Invite category",
			action: "rfq_invite_category",
			show: (r) => ![
				"closed",
				"cancelled",
				"awarded"
			].includes(String(r.status))
		},
		{
			label: "Issue",
			action: "rfq_issue",
			show: (r) => r.status === "approved"
		},
		{
			label: "Rank quotes",
			action: "rank_quotations",
			show: (r) => [
				"issued",
				"clarification",
				"closed"
			].includes(String(r.status))
		},
		{
			label: "Close",
			action: "rfq_close",
			show: (r) => r.status === "issued" || r.status === "clarification"
		},
		{
			label: "Award",
			action: "rfq_award",
			show: (r) => r.status === "closed",
			prompt: "Supplier ID to award (from quotations)",
			extra: (_r, i) => ({ supplier_id: i })
		},
		{
			label: "→ Contract",
			action: "contract_from_award",
			show: (r) => r.status === "awarded",
			extra: () => ({ kind: "rfq" })
		},
		{
			label: "Cancel",
			action: "rfq_cancel",
			show: (r) => !["cancelled", "awarded"].includes(String(r.status))
		}
	],
	quotations: [{
		label: "→ PO",
		action: "po_from_quotation"
	}],
	tenders: [
		{
			label: "Next stage",
			action: "tender_advance",
			show: (r) => ![
				"award_recommended",
				"awarded",
				"cancelled"
			].includes(String(r.stage))
		},
		{
			label: "Unlock financial",
			action: "tender_unlock_financial",
			show: (r) => r.stage === "technical_evaluation"
		},
		{
			label: "Rank bids",
			action: "tender_rank",
			show: (r) => Boolean(r.financial_unlocked)
		},
		{
			label: "Award",
			action: "tender_award",
			show: (r) => [
				"financial_evaluation",
				"negotiation",
				"award_recommended"
			].includes(String(r.stage))
		},
		{
			label: "→ Contract",
			action: "contract_from_award",
			show: (r) => r.stage === "awarded",
			extra: () => ({ kind: "tender" })
		}
	],
	purchase_orders: [
		{
			label: "Submit",
			action: "po_submit",
			show: (r) => r.status === "draft"
		},
		{
			label: "Approve",
			action: "po_approve",
			show: (r) => r.status === "pending_approval"
		},
		{
			label: "Issue",
			action: "po_issue",
			show: (r) => r.status === "approved"
		},
		{
			label: "Acknowledge",
			action: "po_acknowledge",
			show: (r) => r.status === "issued",
			prompt: "Supplier commitment date (YYYY-MM-DD)",
			extra: (_r, i) => ({ date: i || null })
		},
		{
			label: "Complete",
			action: "po_complete",
			show: (r) => ["acknowledged", "partially_received"].includes(String(r.status))
		},
		{
			label: "Cancel",
			action: "po_cancel",
			show: (r) => ![
				"completed",
				"cancelled",
				"closed"
			].includes(String(r.status))
		}
	],
	shipments: [
		{
			label: "Dispatch",
			action: "shipment_status",
			show: (r) => r.status === "planned",
			extra: () => ({ status: "dispatched" })
		},
		{
			label: "In transit",
			action: "shipment_status",
			show: (r) => r.status === "dispatched",
			extra: () => ({ status: "in_transit" })
		},
		{
			label: "Delayed",
			action: "shipment_status",
			show: (r) => ["dispatched", "in_transit"].includes(String(r.status)),
			extra: () => ({ status: "delayed" })
		},
		{
			label: "Delivered",
			action: "shipment_status",
			show: (r) => [
				"dispatched",
				"in_transit",
				"delayed"
			].includes(String(r.status)),
			extra: () => ({ status: "delivered" })
		}
	],
	procurement_contracts: [{
		label: "Activate",
		action: "contract_activate",
		show: (r) => r.status === "draft"
	}, {
		label: "Close out",
		action: "contract_close",
		show: (r) => r.status === "active",
		prompt: "Close-out notes",
		extra: (_r, i) => ({ notes: i })
	}]
};
var MODULES = [
	{
		id: "suppliers",
		label: "Supplier Registration",
		tables: [{
			t: "suppliers",
			title: "Suppliers"
		}, {
			t: "supplier_documents",
			title: "Compliance documents"
		}]
	},
	{
		id: "rfq",
		label: "RFQ",
		tables: [
			{
				t: "rfqs",
				title: "RFQs"
			},
			{
				t: "rfq_items",
				title: "Line items"
			},
			{
				t: "rfq_invitations",
				title: "Invitations"
			},
			{
				t: "quotations",
				title: "Quotations"
			}
		]
	},
	{
		id: "tenders",
		label: "Tenders",
		tables: [{
			t: "tenders",
			title: "Tenders"
		}, {
			t: "tender_bids",
			title: "Bids & opening record"
		}]
	},
	{
		id: "evaluation",
		label: "Vendor Evaluation",
		tables: [{
			t: "vendor_evaluations",
			title: "Evaluator scoresheets"
		}]
	},
	{
		id: "scoring",
		label: "Supplier Scoring",
		tables: []
	},
	{
		id: "po",
		label: "Purchase Orders",
		tables: [{
			t: "purchase_orders",
			title: "Purchase orders"
		}, {
			t: "purchase_order_items",
			title: "PO lines"
		}]
	},
	{
		id: "materials",
		label: "Material Tracking",
		tables: [{
			t: "material_deliveries",
			title: "Deliveries & receipts"
		}]
	},
	{
		id: "logistics",
		label: "Logistics",
		tables: [{
			t: "shipments",
			title: "Shipments"
		}]
	},
	{
		id: "inventory",
		label: "Inventory",
		tables: [{
			t: "inventory_items",
			title: "Stock items"
		}, {
			t: "inventory_transactions",
			title: "Transaction ledger"
		}]
	},
	{
		id: "contracts",
		label: "Contract Procurement",
		tables: [{
			t: "procurement_contracts",
			title: "Procurement contracts"
		}]
	},
	{
		id: "performance",
		label: "Supplier Performance",
		tables: [{
			t: "supplier_performance_records",
			title: "Performance records & actions"
		}]
	}
];
function ProcurementPage() {
	const [projectId, setProjectId] = (0, import_react.useState)();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashboardShell, {
		title: "ETCONX Procurement",
		subtitle: "Supplier → RFQ/Tender → Evaluation → Award → Contract → PO → Logistics → Materials → Inventory → Performance",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/apps",
				className: "mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " All super apps"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectPicker, {
				projectId,
				onChange: setProjectId,
				title: "Procurement project",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, { className: "h-5 w-5" })
			}),
			projectId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Workspace, { projectId }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 text-sm text-muted-foreground",
				children: "Select a project to manage its procurement. Supplier records are shared across all projects."
			})
		]
	});
}
function Workspace({ projectId }) {
	const sumFn = useServerFn(getProcurementSummary);
	const alertFn = useServerFn(getProcurementAlerts);
	const { data: s } = useQuery({
		queryKey: [
			"proc",
			"summary",
			projectId
		],
		queryFn: () => sumFn({ data: { projectId } })
	});
	const { data: alerts = [] } = useQuery({
		queryKey: [
			"proc",
			"alerts",
			projectId
		],
		queryFn: () => alertFn({ data: { projectId } })
	});
	const k = (x) => (s?.[x] ?? 0).toLocaleString();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-6 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6",
				children: [
					["Approved suppliers", `${k("suppliers_approved")}/${k("suppliers_total")}`],
					["Pending review", k("suppliers_pending")],
					["Open RFQs", k("rfqs_open")],
					["Open tenders", k("tenders_open")],
					["Bids received", k("bids_received")],
					["POs awaiting approval", k("pos_pending_approval")],
					["PO value", k("po_value")],
					["Late deliveries", k("deliveries_late")],
					["In transit", k("shipments_in_transit")],
					["Stock value", k("inventory_value")],
					["Low stock", k("low_stock")],
					["Avg supplier score", k("avg_supplier_score")]
				].map(([l, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "text-xs text-muted-foreground",
						children: l
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1 text-xl font-semibold",
						children: v
					})]
				}) }, l))
			}),
			alerts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, {
				className: "pb-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "flex items-center gap-2 text-base",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4" }),
						" Alerts (",
						alerts.length,
						")"
					]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "max-h-48 space-y-1 overflow-auto text-sm",
				children: alerts.map((a, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: a.level === "critical" ? "destructive" : a.level === "warning" ? "default" : "secondary",
						children: a.module
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: a.text })]
				}, i))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				defaultValue: "suppliers",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsList, {
					className: "h-auto flex-wrap justify-start",
					children: MODULES.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
						value: m.id,
						children: m.label
					}, m.id))
				}), MODULES.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: m.id,
					className: "space-y-6",
					children: m.id === "scoring" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scoring, { projectId }) : m.tables.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table, {
						table: t.t,
						title: t.title,
						projectId
					}, t.t))
				}, m.id))]
			})
		]
	});
}
function useRefs(projectId) {
	const listFn = useServerFn(listProcRecords);
	return {
		suppliers: useQuery({
			queryKey: [
				"proc",
				"suppliers",
				projectId
			],
			queryFn: () => listFn({ data: { table: "suppliers" } })
		}).data ?? [],
		listFn
	};
}
function Table({ table, title, projectId }) {
	const qc = useQueryClient();
	const listFn = useServerFn(listProcRecords);
	const upFn = useServerFn(upsertProcRecord);
	const delFn = useServerFn(deleteProcRecord);
	const actFn = useServerFn(procAction);
	const { suppliers } = useRefs(projectId);
	const supName = (0, import_react.useMemo)(() => Object.fromEntries(suppliers.map((r) => [String(r.id), String(r.name)])), [suppliers]);
	const fields = FIELDS[table] ?? [];
	const refTables = Array.from(new Set(fields.filter((f) => f.type === "ref").map((f) => f.ref)));
	const refs = useQuery({
		queryKey: [
			"proc",
			"refs",
			table,
			projectId
		],
		queryFn: async () => Object.fromEntries(await Promise.all(refTables.map(async (rt) => [rt, await listFn({ data: {
			table: rt,
			projectId
		} })]))),
		enabled: refTables.length > 0
	}).data ?? {};
	const { data: rows = [], isLoading } = useQuery({
		queryKey: [
			"proc",
			table,
			projectId
		],
		queryFn: () => listFn({ data: {
			table,
			projectId
		} })
	});
	const [q, setQ] = (0, import_react.useState)("");
	const [edit, setEdit] = (0, import_react.useState)(null);
	const [files, setFiles] = (0, import_react.useState)(null);
	const invalidate = () => qc.invalidateQueries({ queryKey: ["proc"] });
	const save = useMutation({
		mutationFn: (p) => upFn({ data: {
			table,
			projectId,
			...p
		} }),
		onSuccess: () => {
			toast.success("Saved");
			setEdit(null);
			invalidate();
		},
		onError: (e) => toast.error(e.message)
	});
	const del = useMutation({
		mutationFn: (id) => delFn({ data: {
			table,
			id
		} }),
		onSuccess: () => {
			toast.success("Deleted");
			invalidate();
		},
		onError: (e) => toast.error(e.message)
	});
	const act = useMutation({
		mutationFn: (v) => actFn({ data: {
			...v,
			projectId
		} }),
		onSuccess: (r) => {
			toast.success(r.message);
			invalidate();
		},
		onError: (e) => toast.error(e.message)
	});
	const cols = COLS[table] ?? fields.slice(0, 6).map((f) => f.key);
	const display = (c, v) => {
		if (v == null || v === "") return "—";
		if (c === "supplier_id" || c === "awarded_supplier_id") return supName[String(v)] ?? String(v).slice(0, 8);
		const f = fields.find((x) => x.key === c);
		if (f?.type === "ref") {
			const r = refs[f.ref]?.find((x) => x.id === v);
			return r ? String(r[f.refLabel]) : String(v).slice(0, 8);
		}
		if (typeof v === "boolean") return v ? "Yes" : "No";
		if (typeof v === "number") return v.toLocaleString();
		if (c === "status" || c === "stage" || c === "rating" || c === "risk_level") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
			variant: "outline",
			children: String(v).replace(/_/g, " ")
		});
		return String(v).length > 40 ? String(v).slice(0, 40) + "…" : String(v);
	};
	const filtered = rows.filter((r) => !q || JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
	const exportCsv = () => {
		const csv = [cols.join(","), ...filtered.map((r) => cols.map((c) => `"${String(r[c] ?? "").replace(/"/g, "\"\"")}"`).join(","))].join("\n");
		const a = document.createElement("a");
		a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
		a.download = `${table}.csv`;
		a.click();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "flex flex-row flex-wrap items-center justify-between gap-2 space-y-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "text-base",
				children: [
					title,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted-foreground",
						children: [
							"(",
							rows.length,
							")"
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "h-9 w-48 pl-8",
							placeholder: "Search",
							value: q,
							onChange: (e) => setQ(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: exportCsv,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						onClick: () => setEdit({}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-4 w-4" }), "New"]
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "overflow-x-auto",
			children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" }) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "No records yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-b text-left text-xs text-muted-foreground",
					children: [cols.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-2 py-2 font-medium",
						children: c.replace(/_/g, " ")
					}, c)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: filtered.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-b last:border-0",
					children: [cols.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "px-2 py-2",
						children: display(c, r[c])
					}, c)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: "whitespace-nowrap px-2 py-2 text-right",
						children: [
							(ACTIONS[table] ?? []).filter((a) => !a.show || a.show(r)).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "ghost",
								className: "h-7 px-2 text-xs",
								disabled: act.isPending,
								onClick: () => {
									let input = "";
									if (a.prompt) {
										const v = window.prompt(a.prompt);
										if (v === null) return;
										input = v;
									}
									act.mutate({
										action: a.action,
										id: String(r.id),
										extra: a.extra?.(r, input)
									});
								},
								children: [a.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-3 w-3" })]
							}, a.label)),
							ATTACH.includes(table) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "icon",
								variant: "ghost",
								className: "h-7 w-7",
								title: "Documents",
								onClick: () => setFiles(r),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, { className: "h-3.5 w-3.5" })
							}),
							table !== "inventory_transactions" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "icon",
								variant: "ghost",
								className: "h-7 w-7",
								onClick: () => setEdit(r),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-3.5 w-3.5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "icon",
								variant: "ghost",
								className: "h-7 w-7",
								onClick: () => confirm("Delete this record?") && del.mutate(String(r.id)),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
							})] })
						]
					})]
				}, String(r.id))) })]
			})
		}),
		files && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AttachmentsDialog, {
			entity: table,
			entityId: String(files.id),
			projectId,
			onClose: () => setFiles(null),
			label: String(files.name ?? files.rfq_number ?? files.tender_number ?? files.bid_reference ?? files.quote_number ?? files.evaluator_name ?? title)
		}),
		edit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditDialog, {
			fields,
			row: edit,
			suppliers,
			refs,
			pending: save.isPending,
			onClose: () => setEdit(null),
			onSave: (payload) => save.mutate({
				id: edit.id ? String(edit.id) : void 0,
				payload
			}),
			title: `${edit.id ? "Edit" : "New"} — ${title}`
		})
	] });
}
function EditDialog({ fields, row, suppliers, refs, onSave, onClose, pending, title }) {
	const [v, setV] = (0, import_react.useState)(() => {
		const o = {};
		for (const f of fields) {
			const x = row[f.key];
			o[f.key] = f.type === "tags" && Array.isArray(x) ? x.join(", ") : f.type === "datetime" && x ? String(x).slice(0, 16) : x ?? (f.type === "bool" ? false : "");
		}
		return o;
	});
	const submit = () => {
		for (const f of fields) if (f.required && (v[f.key] === "" || v[f.key] == null)) return toast.error(`${f.label} is required`);
		const out = {};
		for (const f of fields) {
			const x = v[f.key];
			if (f.type === "number") out[f.key] = x === "" || x == null ? null : Number(x);
			else if (f.type === "tags") out[f.key] = String(x ?? "").split(",").map((s) => s.trim()).filter(Boolean);
			else if (f.type === "datetime") out[f.key] = x ? new Date(String(x)).toISOString() : null;
			else if (f.type === "bool") out[f.key] = Boolean(x);
			else out[f.key] = typeof x === "string" ? x.trim().slice(0, 5e3) : x;
		}
		onSave(out);
	};
	const selCls = "h-9 w-full rounded-md border border-input bg-background px-2 text-sm";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: true,
		onOpenChange: (o) => !o && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[85vh] max-w-2xl overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: title }) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-3 sm:grid-cols-2",
					children: fields.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: f.type === "textarea" ? "sm:col-span-2" : "",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
							className: "text-xs",
							children: [f.label, f.required && " *"]
						}), f.type === "textarea" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							value: String(v[f.key] ?? ""),
							onChange: (e) => setV({
								...v,
								[f.key]: e.target.value
							})
						}) : f.type === "bool" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pt-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: Boolean(v[f.key]),
								onChange: (e) => setV({
									...v,
									[f.key]: e.target.checked
								})
							})
						}) : f.type === "select" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: selCls,
							value: String(v[f.key] ?? ""),
							onChange: (e) => setV({
								...v,
								[f.key]: e.target.value
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "—"
							}), f.options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: o,
								children: o.replace(/_/g, " ")
							}, o))]
						}) : f.type === "supplier" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: selCls,
							value: String(v[f.key] ?? ""),
							onChange: (e) => setV({
								...v,
								[f.key]: e.target.value
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "—"
							}), suppliers.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: String(s.id),
								children: [
									String(s.name),
									" (",
									String(s.status),
									")"
								]
							}, String(s.id)))]
						}) : f.type === "ref" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: selCls,
							value: String(v[f.key] ?? ""),
							onChange: (e) => setV({
								...v,
								[f.key]: e.target.value
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "—"
							}), (refs[f.ref] ?? []).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: String(r.id),
								children: [String(r[f.refLabel]), r.title ? ` · ${r.title}` : ""]
							}, String(r.id)))]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "datetime" ? "datetime-local" : "text",
							value: String(v[f.key] ?? ""),
							onChange: (e) => setV({
								...v,
								[f.key]: e.target.value
							})
						})]
					}, f.key))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: onClose,
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: submit,
					disabled: pending,
					children: [pending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1 h-4 w-4 animate-spin" }), "Save"]
				})] })
			]
		})
	});
}
function Scoring({ projectId }) {
	const { suppliers, listFn } = useRefs(projectId);
	const { data: evals = [] } = useQuery({
		queryKey: [
			"proc",
			"vendor_evaluations",
			projectId
		],
		queryFn: () => listFn({ data: {
			table: "vendor_evaluations",
			projectId
		} })
	});
	const ranked = suppliers.map((s) => {
		const ev = evals.filter((e) => e.supplier_id === s.id && e.submitted);
		const evalAvg = ev.length ? ev.reduce((a, e) => a + Number(e.weighted_score ?? 0), 0) / ev.length : null;
		const perf = Number(s.performance_score ?? 0) || null;
		const qual = Number(s.qualification_score ?? 0) || null;
		const parts = [
			[perf, .5],
			[evalAvg, .3],
			[qual, .2]
		].filter(([x]) => x != null);
		const w = parts.reduce((a, [, b]) => a + b, 0);
		const score = w ? parts.reduce((a, [x, b]) => a + x * b, 0) / w : 0;
		return {
			s,
			evalAvg,
			perf,
			qual,
			score: Math.round(score * 10) / 10
		};
	}).sort((a, b) => b.score - a.score);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
		className: "text-base",
		children: "Supplier scorecard ranking"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs text-muted-foreground",
		children: "Composite = 50% delivered performance · 30% submitted evaluations · 20% prequalification. Below 55 is flagged high-risk and triggers corrective-action alerts."
	})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
		className: "overflow-x-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "w-full text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: "border-b text-left text-xs text-muted-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "p-2",
						children: "#"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "p-2",
						children: "Supplier"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "p-2",
						children: "Status"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "p-2",
						children: "Performance"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "p-2",
						children: "Evaluation"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "p-2",
						children: "Qualification"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "p-2",
						children: "Composite"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "p-2",
						children: "Risk"
					})
				]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: ranked.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: "border-b last:border-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "p-2",
						children: i + 1
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "p-2 font-medium",
						children: String(r.s.name)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "p-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							children: String(r.s.status)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "p-2",
						children: r.perf ?? "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "p-2",
						children: r.evalAvg?.toFixed(1) ?? "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "p-2",
						children: r.qual ?? "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "p-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-2 w-24 rounded bg-muted",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-2 rounded bg-primary",
									style: { width: `${Math.min(100, r.score)}%` }
								})
							}), r.score]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "p-2",
						children: r.score === 0 ? "—" : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: r.score < 55 ? "destructive" : r.score < 70 ? "default" : "secondary",
							children: r.score < 55 ? "high" : r.score < 70 ? "medium" : "low"
						})
					})
				]
			}, String(r.s.id))) })]
		})
	})] });
}
//#endregion
export { ProcurementPage as component };

import { demoServerFn as createServerFn } from "./demo-fn";
const requireSupabaseAuth = undefined as any;
import { z } from "zod";

export const PROC_TABLES = [
  "suppliers", "supplier_contacts", "supplier_documents", "supplier_scores", "supplier_performance_records",
  "rfqs", "rfq_items", "rfq_invitations", "quotations", "quotation_items",
  "tenders", "tender_bids", "tender_clarifications", "vendor_evaluations",
  "purchase_orders", "purchase_order_items", "material_deliveries", "shipments",
  "inventory_items", "inventory_transactions", "procurement_contracts",
] as const;
export type ProcTable = (typeof PROC_TABLES)[number];
const tableSchema = z.enum(PROC_TABLES);
const ORG_TABLES: ProcTable[] = ["suppliers", "supplier_contacts", "supplier_documents", "supplier_scores", "supplier_performance_records"];

type Row = Record<string, string | number | boolean | null>;
type Res<T = unknown> = Promise<{ data: T; error: { message: string } | null }>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loose = { from: (t: string) => any; rpc: (f: string, a: Record<string, unknown>) => Res<any> };
const loose = (c: unknown) => c as Loose;

async function audit(sb: Loose, projectId: string | null, userId: string, action: string, entity: string, entityId: string, details: Record<string, unknown> = {}) {
  if (!projectId) return;
  await sb.from("project_audit_log").insert({ project_id: projectId, actor_id: userId, action, module: entity, entity_id: entityId, details });
}

export const getProcurementSummary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string }) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await loose(context.supabase).rpc("procurement_project_summary", { _project_id: data.projectId });
    if (error) throw new Error(error.message);
    const r = (Array.isArray(rows) ? rows[0] : rows) ?? {};
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(r)) out[k] = Number(v ?? 0);
    return out;
  });

export const listProcRecords = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { table: ProcTable; projectId?: string; parentKey?: string; parentId?: string }) =>
    z.object({ table: tableSchema, projectId: z.string().uuid().optional(), parentKey: z.string().regex(/^[a-z_]+$/).optional(), parentId: z.string().uuid().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    let q = loose(context.supabase).from(data.table).select("*").order("created_at", { ascending: false }).limit(500);
    if (data.projectId && !ORG_TABLES.includes(data.table)) q = q.eq("project_id", data.projectId);
    if (data.parentKey && data.parentId) q = q.eq(data.parentKey, data.parentId);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return (rows ?? []) as Row[];
  });

function num(v: unknown) { const n = Number(v); return Number.isFinite(n) ? n : 0; }

export const upsertProcRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { table: ProcTable; projectId?: string; id?: string; payload: Record<string, unknown> }) =>
    z.object({ table: tableSchema, projectId: z.string().uuid().optional(), id: z.string().uuid().optional(), payload: z.record(z.string(), z.unknown()) }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = loose(context.supabase);
    const p: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(data.payload)) if (v !== "" && v !== undefined && k !== "id") p[k] = v;
    if (!ORG_TABLES.includes(data.table)) {
      if (!data.projectId) throw new Error("Project is required");
      p.project_id = data.projectId;
    }

    // ---- server-side validation & business rules ----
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
      const locked = cur && ["issued", "closed", "awarded", "cancelled"].includes(cur.status);
      const allowed = ["status", "awarded_supplier_id", "award_notes", "due_date"];
      if (locked && Object.keys(p).some((k) => k !== "project_id" && !allowed.includes(k)))
        throw new Error("RFQ is published — only status, deadline (amendment) and award fields can change");
    }
    if (data.table === "tender_bids" && !data.id && p.tender_id) {
      const { data: t } = await sb.from("tenders").select("submission_deadline").eq("id", String(p.tender_id)).single();
      if (t?.submission_deadline && new Date(t.submission_deadline) < new Date()) {
        if (!p.late_submission) throw new Error("Submission deadline has passed — tick 'authorised late submission' to accept");
      }
    }
    if (data.table === "tender_bids" && p.tender_id && (p.financial_score !== undefined || p.bid_amount !== undefined) && data.id) {
      const { data: t } = await sb.from("tenders").select("financial_unlocked").eq("id", String(p.tender_id)).single();
      if (t && !t.financial_unlocked && p.financial_score !== undefined) throw new Error("Financial evaluation is locked until technical evaluation is complete");
    }
    if (data.table === "vendor_evaluations") {
      if (data.id) {
        const { data: cur } = await sb.from("vendor_evaluations").select("submitted").eq("id", data.id).single();
        if (cur?.submitted) throw new Error("Evaluation already submitted — it cannot be changed");
      }
      if (p.submitted && !p.conflict_declared) throw new Error("Conflict-of-interest declaration is required before submitting");
      const w = { technical: 25, financial: 20, compliance: 10, experience: 10, capacity: 10, hse: 8, quality: 8, esg: 4, delivery: 5 };
      let s = 0; for (const [k, wt] of Object.entries(w)) s += num(p[k]) * wt;
      p.weighted_score = Math.round((s / 100) * 10) / 10;
      p.technical_pass = num(p.technical) >= 60;
      p.evaluator_id = context.userId;
      if (p.submitted) p.submitted_at = new Date().toISOString();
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
      const overall = num(p.on_time_delivery) * 0.25 + num(p.quality_acceptance) * 0.25 + (100 - num(p.defect_rate)) * 0.1 +
        num(p.compliance_score) * 0.15 + num(p.safety_score) * 0.1 + num(p.cost_performance) * 0.15;
      p.overall_score = Math.round(overall * 10) / 10;
      p.rating = overall >= 85 ? "excellent" : overall >= 70 ? "good" : overall >= 55 ? "fair" : "poor";
    }
    if (!data.id) p.created_by = context.userId;

    const q = data.id ? sb.from(data.table).update(p).eq("id", data.id) : sb.from(data.table).insert(p);
    const { data: row, error } = await q.select().single();
    if (error) throw new Error(error.message);

    // ---- cross-module effects ----
    const pid = (row.project_id as string) ?? data.projectId ?? null;
    if (data.table === "purchase_order_items") await recalcPo(sb, String(row.po_id));
    if (data.table === "inventory_transactions") await applyInventoryTxn(sb, row);
    if (data.table === "supplier_performance_records") await refreshSupplierScore(sb, String(row.supplier_id));
    if (data.table === "material_deliveries" && num(row.quantity_accepted) > 0 && !data.id) {
      await receiveIntoInventory(sb, row, context.userId);
    }
    await audit(sb, pid, context.userId, data.id ? "update" : "create", data.table, String(row.id));
    return row as Row;
  });

async function recalcPo(sb: Loose, poId: string) {
  const { data: items } = await sb.from("purchase_order_items").select("quantity,unit_price,tax_pct,line_total,received_qty").eq("po_id", poId);
  let sub = 0, tax = 0, qty = 0, rec = 0;
  for (const i of items ?? []) { const b = num(i.quantity) * num(i.unit_price); sub += b; tax += b * num(i.tax_pct) / 100; qty += num(i.quantity); rec += num(i.received_qty); }
  const { data: po } = await sb.from("purchase_orders").select("discount_amount").eq("id", poId).single();
  await sb.from("purchase_orders").update({
    subtotal: Math.round(sub * 100) / 100, tax_amount: Math.round(tax * 100) / 100,
    total_amount: Math.round((sub + tax - num(po?.discount_amount)) * 100) / 100,
    received_pct: qty ? Math.round((rec / qty) * 1000) / 10 : 0,
  }).eq("id", poId);
}

async function applyInventoryTxn(sb: Loose, t: Record<string, unknown>) {
  const { data: it } = await sb.from("inventory_items").select("*").eq("id", String(t.item_id)).single();
  if (!it) return;
  const q = num(t.quantity);
  const u: Record<string, number> = {};
  switch (t.txn_type) {
    case "receive": case "accept": case "return": u.qty_available = num(it.qty_available) + q; break;
    case "issue": u.qty_available = num(it.qty_available) - q; u.qty_issued = num(it.qty_issued) + q; break;
    case "reserve": u.qty_reserved = num(it.qty_reserved) + q; break;
    case "dispose": u.qty_available = num(it.qty_available) - q; u.qty_damaged = num(it.qty_damaged) + q; break;
    case "adjust": u.qty_available = num(it.qty_available) + q; break;
    default: break;
  }
  if (u.qty_available !== undefined && u.qty_available < 0) throw new Error("Insufficient stock for this transaction");
  if (Object.keys(u).length) await sb.from("inventory_items").update(u).eq("id", it.id);
}

async function receiveIntoInventory(sb: Loose, d: Record<string, unknown>, userId: string) {
  const code = String(d.material_code || d.description).slice(0, 40);
  const { data: existing } = await sb.from("inventory_items").select("id").eq("project_id", d.project_id).eq("item_code", code).limit(1);
  let itemId = existing?.[0]?.id;
  if (!itemId) {
    const { data: ni } = await sb.from("inventory_items").insert({ project_id: d.project_id, item_code: code, name: d.description, unit: d.unit, warehouse: d.delivery_location ?? "Main", created_by: userId }).select().single();
    itemId = ni?.id;
  }
  if (!itemId) return;
  const t = { project_id: d.project_id, item_id: itemId, txn_type: "receive", quantity: num(d.quantity_accepted), reference: `Delivery ${d.id}`, delivery_id: d.id, po_id: d.po_id ?? null, created_by: userId };
  await sb.from("inventory_transactions").insert(t);
  await applyInventoryTxn(sb, t);
}

async function refreshSupplierScore(sb: Loose, supplierId: string) {
  const { data: recs } = await sb.from("supplier_performance_records").select("overall_score").eq("supplier_id", supplierId);
  const arr = (recs ?? []).map((r: { overall_score: number }) => num(r.overall_score));
  const avg = arr.length ? arr.reduce((a: number, b: number) => a + b, 0) / arr.length : 0;
  await sb.from("suppliers").update({ performance_score: Math.round(avg * 10) / 10, risk_level: avg < 55 ? "high" : avg < 70 ? "medium" : "low" }).eq("id", supplierId);
}

export const deleteProcRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { table: ProcTable; id: string }) => z.object({ table: tableSchema, id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    if (data.table === "inventory_transactions") throw new Error("Inventory ledger entries cannot be deleted");
    const { error } = await loose(context.supabase).from(data.table).delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ---------- Workflow actions ----------
const ActionSchema = z.object({
  action: z.enum([
    "supplier_submit", "supplier_approve", "supplier_reject", "supplier_suspend", "supplier_reactivate",
    "rfq_approve", "rfq_issue", "rfq_close", "rfq_cancel", "rfq_award", "rfq_invite_category",
    "tender_advance", "tender_unlock_financial", "tender_rank", "tender_award",
    "po_submit", "po_approve", "po_issue", "po_acknowledge", "po_complete", "po_cancel", "po_from_quotation",
    "contract_from_award", "contract_activate", "contract_close",
    "shipment_status", "rank_quotations",
  ]),
  id: z.string().uuid(),
  projectId: z.string().uuid().optional(),
  extra: z.record(z.string(), z.unknown()).optional(),
});

export const procAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: z.infer<typeof ActionSchema>) => ActionSchema.parse(d))
  .handler(async ({ data, context }) => {
    const sb = loose(context.supabase);
    const ex = data.extra ?? {};
    const upd = async (t: string, v: Record<string, unknown>) => {
      const { error } = await sb.from(t).update(v).eq("id", data.id);
      if (error) throw new Error(error.message);
    };
    const now = new Date().toISOString();
    let msg = "Done";
    switch (data.action) {
      case "supplier_submit": await upd("suppliers", { status: "pending_review" }); break;
      case "supplier_approve": {
        const { data: docs } = await sb.from("supplier_documents").select("expiry_date").eq("supplier_id", data.id);
        const expired = (docs ?? []).filter((d: { expiry_date: string | null }) => d.expiry_date && d.expiry_date < now.slice(0, 10));
        if (expired.length) throw new Error(`${expired.length} supplier document(s) expired — cannot approve`);
        await upd("suppliers", { status: "approved", approved_at: now, approved_by: context.userId, rejection_reason: null }); break;
      }
      case "supplier_reject": await upd("suppliers", { status: "rejected", rejection_reason: String(ex.reason ?? "") }); break;
      case "supplier_suspend": await upd("suppliers", { status: "suspended" }); break;
      case "supplier_reactivate": await upd("suppliers", { status: "approved" }); break;

      case "rfq_approve": await upd("rfqs", { status: "approved" }); break;
      case "rfq_issue": {
        const { count } = await sb.from("rfq_items").select("id", { count: "exact", head: true }).eq("rfq_id", data.id);
        if (!count) throw new Error("Add at least one line item before issuing");
        const { count: inv } = await sb.from("rfq_invitations").select("id", { count: "exact", head: true }).eq("rfq_id", data.id);
        if (!inv) throw new Error("Invite at least one supplier before issuing");
        await upd("rfqs", { status: "issued", issue_date: now.slice(0, 10) }); break;
      }
      case "rfq_close": await upd("rfqs", { status: "closed" }); break;
      case "rfq_cancel": await upd("rfqs", { status: "cancelled" }); break;
      case "rfq_invite_category": {
        const { data: rfq } = await sb.from("rfqs").select("category,project_id").eq("id", data.id).single();
        let q = sb.from("suppliers").select("id").eq("status", "approved");
        if (rfq?.category) q = q.contains("categories", [rfq.category]);
        const { data: sups } = await q;
        const rows = (sups ?? []).map((s: { id: string }) => ({ rfq_id: data.id, project_id: rfq.project_id, supplier_id: s.id, created_by: context.userId }));
        const { data: ex0 } = await sb.from("rfq_invitations").select("supplier_id").eq("rfq_id", data.id);
        const have = new Set((ex0 ?? []).map((r: { supplier_id: string }) => r.supplier_id));
        const fresh = rows.filter((r: { supplier_id: string }) => !have.has(r.supplier_id));
        if (fresh.length) await sb.from("rfq_invitations").insert(fresh);
        msg = `Invited ${rows.length - have.size < 0 ? 0 : rows.filter((r: { supplier_id: string }) => !have.has(r.supplier_id)).length} approved supplier(s)`; break;
      }
      case "rank_quotations": {
        const { data: qs } = await sb.from("quotations").select("id,total_amount,technical_score").eq("rfq_id", data.id);
        const list = (qs ?? []) as { id: string; total_amount: number; technical_score: number | null }[];
        const min = Math.min(...list.map((q) => num(q.total_amount)).filter((n) => n > 0));
        const scored = list.map((q) => {
          const fin = num(q.total_amount) > 0 ? (min / num(q.total_amount)) * 100 : 0;
          const tech = q.technical_score == null ? 70 : num(q.technical_score);
          return { id: q.id, fin: Math.round(fin * 10) / 10, total: Math.round((tech * 0.6 + fin * 0.4) * 10) / 10 };
        }).sort((a, b) => b.total - a.total);
        for (const [i, s] of scored.entries()) await sb.from("quotations").update({ financial_score: s.fin, total_score: s.total, rank: i + 1 }).eq("id", s.id);
        msg = `Ranked ${scored.length} quotation(s)`; break;
      }
      case "rfq_award": {
        const supplierId = String(ex.supplier_id ?? "");
        if (!supplierId) throw new Error("Choose a supplier to award");
        await upd("rfqs", { status: "awarded", awarded_supplier_id: supplierId, award_notes: String(ex.notes ?? "") });
        await sb.from("quotations").update({ status: "awarded" }).eq("rfq_id", data.id).eq("supplier_id", supplierId);
        break;
      }

      case "tender_advance": {
        const order = ["draft", "published", "clarification", "submission_closed", "opening", "technical_evaluation", "financial_evaluation", "negotiation", "award_recommended", "awarded"];
        const { data: t } = await sb.from("tenders").select("stage").eq("id", data.id).single();
        const i = order.indexOf(t?.stage);
        if (i < 0 || i >= order.length - 2) throw new Error("Use Award to complete the tender");
        const next = order[i + 1];
        await upd("tenders", { stage: next, ...(next === "financial_evaluation" ? { financial_unlocked: true } : {}) });
        msg = `Moved to ${next.replace(/_/g, " ")}`; break;
      }
      case "tender_unlock_financial": await upd("tenders", { financial_unlocked: true, stage: "financial_evaluation" }); break;
      case "tender_rank": {
        const { data: bids } = await sb.from("tender_bids").select("id,bid_amount,technical_score").eq("tender_id", data.id);
        const list = (bids ?? []) as { id: string; bid_amount: number; technical_score: number | null }[];
        const passing = list.filter((b) => num(b.technical_score) >= 60);
        const min = Math.min(...passing.map((b) => num(b.bid_amount)).filter((n) => n > 0));
        const scored = list.map((b) => {
          const pass = num(b.technical_score) >= 60;
          const fin = pass && num(b.bid_amount) > 0 ? (min / num(b.bid_amount)) * 100 : 0;
          return { id: b.id, pass, fin: Math.round(fin * 10) / 10, total: pass ? Math.round((num(b.technical_score) * 0.7 + fin * 0.3) * 10) / 10 : 0 };
        }).sort((a, b) => b.total - a.total);
        for (const [i, s] of scored.entries()) await sb.from("tender_bids").update({ technical_pass: s.pass, financial_score: s.fin, combined_score: s.total, rank: s.pass ? i + 1 : null }).eq("id", s.id);
        msg = `Ranked ${scored.filter((s) => s.pass).length} technically compliant bid(s)`; break;
      }
      case "tender_award": {
        const { data: top } = await sb.from("tender_bids").select("supplier_id,bid_amount").eq("tender_id", data.id).eq("rank", 1).maybeSingle();
        const sup = String(ex.supplier_id ?? top?.supplier_id ?? "");
        if (!sup) throw new Error("Rank bids first or choose a supplier");
        await upd("tenders", { stage: "awarded", awarded_supplier_id: sup, award_value: num(ex.value ?? top?.bid_amount), award_notes: String(ex.notes ?? "") });
        break;
      }

      case "po_submit": await upd("purchase_orders", { status: "pending_approval" }); break;
      case "po_approve": {
        const { data: po } = await sb.from("purchase_orders").select("total_amount,approval_level").eq("id", data.id).single();
        const total = num(po?.total_amount);
        const required = total > 1_000_000 ? 3 : total > 100_000 ? 2 : 1;
        const lvl = num(po?.approval_level) + 1;
        await upd("purchase_orders", lvl >= required ? { approval_level: lvl, status: "approved", approved_at: now, approved_by: context.userId } : { approval_level: lvl });
        msg = lvl >= required ? "PO fully approved" : `Approval level ${lvl}/${required} recorded`; break;
      }
      case "po_issue": {
        const { data: po } = await sb.from("purchase_orders").select("*").eq("id", data.id).single();
        if (po.status !== "approved") throw new Error("PO must be approved before issue");
        await upd("purchase_orders", { status: "issued" });
        await sb.from("cost_items").insert({ project_id: po.project_id, category: "Procurement", description: `${po.po_number} · ${po.title}`, committed: num(po.total_amount), forecast: num(po.total_amount), actual: 0, created_by: context.userId });
        msg = "PO issued and commitment posted to Cost Control"; break;
      }
      case "po_acknowledge": await upd("purchase_orders", { status: "acknowledged", acknowledged_at: now, supplier_commitment_date: ex.date ?? null }); break;
      case "po_complete": await upd("purchase_orders", { status: "completed" }); break;
      case "po_cancel": await upd("purchase_orders", { status: "cancelled" }); break;
      case "po_from_quotation": {
        const { data: q } = await sb.from("quotations").select("*").eq("id", data.id).single();
        const { data: po, error } = await sb.from("purchase_orders").insert({
          project_id: q.project_id, supplier_id: q.supplier_id, rfq_id: q.rfq_id, tender_id: q.tender_id, quotation_id: q.id,
          title: `PO from quotation ${q.quote_number ?? ""}`.trim(), currency: q.currency, payment_terms: q.payment_terms, created_by: context.userId,
        }).select().single();
        if (error) throw new Error(error.message);
        const { data: items } = await sb.from("quotation_items").select("*").eq("quotation_id", q.id);
        const rows = (items ?? []).map((i: Record<string, unknown>) => ({ po_id: po.id, project_id: q.project_id, description: i.description, quantity: i.quantity, unit: i.unit, unit_price: i.unit_price, line_total: i.line_total, created_by: context.userId }));
        if (rows.length) await sb.from("purchase_order_items").insert(rows);
        else await sb.from("purchase_order_items").insert({ po_id: po.id, project_id: q.project_id, description: "Per quotation", quantity: 1, unit_price: num(q.total_amount), line_total: num(q.total_amount), created_by: context.userId });
        await recalcPo(sb, po.id);
        msg = `Created ${po.po_number}`; break;
      }

      case "contract_from_award": {
        const kind = String(ex.kind ?? "tender");
        const src = kind === "rfq"
          ? (await sb.from("rfqs").select("id,project_id,title,currency,awarded_supplier_id,budget_amount").eq("id", data.id).single()).data
          : (await sb.from("tenders").select("id,project_id,title,currency,awarded_supplier_id,award_value,scope").eq("id", data.id).single()).data;
        if (!src?.awarded_supplier_id) throw new Error("Source must be awarded first");
        const { data: pc, error } = await sb.from("procurement_contracts").insert({
          project_id: src.project_id, title: src.title, supplier_id: src.awarded_supplier_id,
          [kind === "rfq" ? "rfq_id" : "tender_id"]: src.id, currency: src.currency,
          value: num(src.award_value ?? src.budget_amount), scope: src.scope ?? null, created_by: context.userId,
        }).select().single();
        if (error) throw new Error(error.message);
        msg = `Created ${pc.contract_number}`; break;
      }
      case "contract_activate": await upd("procurement_contracts", { status: "active" }); break;
      case "contract_close": await upd("procurement_contracts", { status: "closed", closeout_notes: String(ex.notes ?? "") }); break;
      case "shipment_status": {
        const status = String(ex.status ?? "");
        const v: Record<string, unknown> = { status };
        if (status === "dispatched") v.dispatch_time = now;
        if (status === "delivered") { v.actual_arrival = now; v.route_progress = 100; }
        await upd("shipments", v); break;
      }
    }
    await audit(sb, data.projectId ?? null, context.userId, data.action, "procurement", data.id, ex);
    return { ok: true, message: msg };
  });

// ---------- Alerts ----------
export const getProcurementAlerts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string }) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = loose(context.supabase);
    const today = new Date().toISOString().slice(0, 10);
    const in30 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
    const in60 = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
    const [docs, dels, ships, inv, pcs, pos, sups] = await Promise.all([
      sb.from("supplier_documents").select("id,title,expiry_date,supplier_id").lte("expiry_date", in30),
      sb.from("material_deliveries").select("id,description,expected_date,status").eq("project_id", data.projectId).lt("expected_date", today).not("status", "in", "(delivered,returned)"),
      sb.from("shipments").select("id,shipment_ref,eta,status").eq("project_id", data.projectId).in("status", ["delayed"]),
      sb.from("inventory_items").select("id,name,qty_available,reorder_level,min_stock").eq("project_id", data.projectId),
      sb.from("procurement_contracts").select("id,title,end_date,bond_expiry,insurance_expiry,warranty_end,status").eq("project_id", data.projectId).not("status", "in", "(closed,cancelled)"),
      sb.from("purchase_orders").select("id,po_number,status").eq("project_id", data.projectId).eq("status", "pending_approval"),
      sb.from("suppliers").select("id,name,performance_score").gt("performance_score", 0).lt("performance_score", 55),
    ]);
    const alerts: { level: "critical" | "warning" | "info"; module: string; text: string }[] = [];
    for (const d of docs.data ?? []) alerts.push({ level: d.expiry_date < today ? "critical" : "warning", module: "Suppliers", text: `Document "${d.title}" ${d.expiry_date < today ? "expired" : "expires"} ${d.expiry_date}` });
    for (const d of dels.data ?? []) alerts.push({ level: "critical", module: "Materials", text: `Late delivery: ${d.description} (due ${d.expected_date})` });
    for (const s of ships.data ?? []) alerts.push({ level: "warning", module: "Logistics", text: `Shipment ${s.shipment_ref ?? s.id.slice(0, 6)} delayed` });
    for (const i of inv.data ?? []) if (num(i.qty_available) <= Math.max(num(i.reorder_level), num(i.min_stock)) && (num(i.reorder_level) || num(i.min_stock))) alerts.push({ level: "warning", module: "Inventory", text: `Reorder: ${i.name} (${i.qty_available} left)` });
    for (const c of pcs.data ?? []) for (const [k, l] of [["end_date", "Contract end"], ["bond_expiry", "Bond"], ["insurance_expiry", "Insurance"], ["warranty_end", "Warranty"]] as const)
      if (c[k] && c[k] <= in60) alerts.push({ level: c[k] < today ? "critical" : "warning", module: "Contracts", text: `${l} for "${c.title}" ${c[k] < today ? "expired" : "expires"} ${c[k]}` });
    for (const p of pos.data ?? []) alerts.push({ level: "info", module: "Purchase Orders", text: `${p.po_number} awaiting approval` });
    for (const s of sups.data ?? []) alerts.push({ level: "critical", module: "Performance", text: `Low-performing supplier: ${s.name} (${s.performance_score}) — corrective action recommended` });
    return alerts;
  });

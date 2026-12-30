import { demoServerFn as createServerFn } from "./demo-fn";
const requireSupabaseAuth = undefined as any;
import { z } from "zod";

export const FIN_TABLES = [
  "fin_accounts", "fin_periods", "fin_journal_entries", "fin_budgets", "fin_budget_transfers", "fin_forecasts",
  "fin_cashflow", "fin_invoices", "fin_payment_certificates", "fin_fx_rates", "fin_tax_codes", "fin_tax_filings",
  "fin_erp_connections", "fin_erp_sync_log", "fin_audit",
] as const;
export type FinTable = (typeof FIN_TABLES)[number];
const READONLY: FinTable[] = ["fin_audit", "fin_erp_sync_log"];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loose = { from: (t: string) => any; rpc: (f: string, a: Row) => any };
const L = (c: unknown) => c as Loose;
const n = (v: unknown) => Number(v ?? 0) || 0;
const r2 = (v: number) => Math.round(v * 100) / 100;
function must<T>(r: { data: T; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data;
}
async function audit(sb: Loose, projectId: string, userId: string, entity: string, action: string, recordId: string | null, oldV: unknown, newV: unknown) {
  await sb.from("fin_audit").insert({ project_id: projectId, entity, record_id: recordId, action, old_value: oldV ?? null, new_value: newV ?? null, actor_id: userId });
}
const PREFIX: Partial<Record<FinTable, [string, string]>> = {
  fin_journal_entries: ["txn_no", "JE"], fin_payment_certificates: ["cert_no", "IPC"],
};
async function nextNo(sb: Loose, table: FinTable, projectId: string) {
  const [col, pre] = PREFIX[table]!;
  const { count } = await sb.from(table).select("id", { count: "exact", head: true }).eq("project_id", projectId);
  return `${pre}-${String((count ?? 0) + 1).padStart(5, "0")}`;
}

/** Recompute derived amounts so totals are always consistent server-side. */
function derive(table: FinTable, row: Row) {
  if (table === "fin_journal_entries") {
    if (n(row.debit) < 0 || n(row.credit) < 0) throw new Error("Debit/credit cannot be negative");
    if (n(row.debit) > 0 && n(row.credit) > 0) throw new Error("A line is either a debit or a credit, not both");
    row.base_amount = r2((n(row.debit) - n(row.credit)) * (n(row.fx_rate) || 1));
  }
  if (table === "fin_invoices") {
    row.total_amount = r2(n(row.net_amount) + n(row.tax_amount) - n(row.withholding) - n(row.retention));
  }
  if (table === "fin_payment_certificates") {
    const gross = n(row.gross_work_done) + n(row.variations) + n(row.materials_on_site);
    row.retention_amount = r2(gross * n(row.retention_pct) / 100);
    const thisPeriod = gross - row.retention_amount - n(row.previously_certified) - n(row.advance_recovery) - n(row.other_deductions);
    row.tax_amount = r2(Math.max(0, thisPeriod) * n(row.tax_pct) / 100);
    row.net_payable = r2(thisPeriod + row.tax_amount);
  }
  if (table === "fin_forecasts") {
    row.eac = r2(n(row.actual_to_date) + n(row.etc));
    row.vac = r2(n(row.bac) - row.eac);
  }
  if (table === "fin_tax_filings") row.net_payable = r2(n(row.output_tax) - n(row.input_tax) + n(row.withholding));
  return row;
}

// ---------- Generic CRUD ----------
export const listFinRows = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { table: FinTable; projectId: string }) => z.object({ table: z.enum(FIN_TABLES), projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const r = await L(context.supabase).from(data.table).select("*").eq("project_id", data.projectId).order("created_at", { ascending: false }).limit(2000);
    return must<Row[]>(r) as Row[];
  });

export const upsertFinRow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { table: FinTable; projectId: string; row: Row }) => z.object({ table: z.enum(FIN_TABLES), projectId: z.string().uuid(), row: z.record(z.string(), z.unknown()) }).parse(d))
  .handler(async ({ data, context }) => {
    if (READONLY.includes(data.table)) throw new Error("This record type is read-only");
    const sb = L(context.supabase);
    const { id, created_at: _c, updated_at: _u, ...rest } = data.row as Row;
    const clean: Row = {};
    for (const [k, v] of Object.entries(rest)) clean[k] = v === "" ? null : v;
    clean.project_id = data.projectId;
    // never let the client set workflow-controlled fields directly
    for (const k of ["approved_by", "approved_at", "posted_at", "certified_by", "certified_at", "closed_by", "closed_at", "paid_at", "paid_amount", "reversal_of"]) delete clean[k];
    if (["fin_journal_entries", "fin_invoices", "fin_payment_certificates", "fin_budget_transfers"].includes(data.table)) delete clean.status;
    let saved: Row;
    if (id) {
      const old = must<Row>(await sb.from(data.table).select("*").eq("id", id).single());
      if (data.table === "fin_invoices" && !["received", "rejected"].includes(old.status)) throw new Error("Only received or rejected invoices can be edited");
      if (data.table === "fin_payment_certificates" && old.status !== "draft") throw new Error("Only draft certificates can be edited");
      if (data.table === "fin_budgets" && old.status === "approved") throw new Error("Approved budgets are locked — use a budget transfer or a new version");
      saved = must<Row>(await sb.from(data.table).update(derive(data.table, { ...old, ...clean })).eq("id", id).select().single());
      await audit(sb, data.projectId, context.userId, data.table, "update", id, old, saved);
    } else {
      clean.created_by = context.userId;
      if (PREFIX[data.table] && !clean[PREFIX[data.table]![0]]) clean[PREFIX[data.table]![0]] = await nextNo(sb, data.table, data.projectId);
      saved = must<Row>(await sb.from(data.table).insert(derive(data.table, clean)).select().single());
      await audit(sb, data.projectId, context.userId, data.table, "create", saved.id, null, saved);
    }
    return saved;
  });

export const deleteFinRow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { table: FinTable; projectId: string; id: string }) => z.object({ table: z.enum(FIN_TABLES), projectId: z.string().uuid(), id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    if (READONLY.includes(data.table)) throw new Error("Audit records cannot be deleted");
    const sb = L(context.supabase);
    const old = must<Row>(await sb.from(data.table).select("*").eq("id", data.id).single());
    if (data.table === "fin_invoices" && ["approved", "paid", "partially_paid"].includes(old.status)) throw new Error("Approved or paid invoices cannot be deleted");
    if (data.table === "fin_payment_certificates" && old.status !== "draft") throw new Error("Only draft certificates can be deleted");
    must(await sb.from(data.table).delete().eq("id", data.id));
    await audit(sb, data.projectId, context.userId, data.table, "delete", data.id, old, null);
    return { ok: true };
  });

// ---------- Posting helper ----------
async function post(sb: Loose, projectId: string, userId: string, lines: Row[], source: string, sourceId: string) {
  const now = new Date().toISOString();
  const dr = lines.reduce((a, l) => a + n(l.debit), 0), cr = lines.reduce((a, l) => a + n(l.credit), 0);
  if (Math.abs(dr - cr) > 0.01) throw new Error(`Unbalanced posting (Dr ${dr} / Cr ${cr})`);
  for (const l of lines) {
    const row = derive("fin_journal_entries", { project_id: projectId, txn_type: "actual", currency: "USD", fx_rate: 1, ...l, source, source_id: sourceId, status: "posted", approved_by: userId, approved_at: now, posted_at: now, created_by: userId });
    row.txn_no = await nextNo(sb, "fin_journal_entries", projectId);
    must(await sb.from("fin_journal_entries").insert(row));
  }
}
const monthStart = (d?: string) => `${(d ?? new Date().toISOString()).slice(0, 7)}-01`;

// ---------- Workflow transitions ----------
const FLOWS: Record<string, Record<string, { from: string[]; to: string }>> = {
  fin_journal_entries: { submit: { from: ["draft"], to: "pending_approval" }, approve: { from: ["pending_approval"], to: "approved" }, reject: { from: ["pending_approval"], to: "draft" }, post: { from: ["approved"], to: "posted" }, reverse: { from: ["posted"], to: "reversed" } },
  fin_budgets: { submit: { from: ["draft"], to: "pending_approval" }, approve: { from: ["pending_approval"], to: "approved" }, reject: { from: ["pending_approval"], to: "draft" } },
  fin_budget_transfers: { approve: { from: ["pending"], to: "approved" }, reject: { from: ["pending"], to: "rejected" } },
  fin_forecasts: { submit: { from: ["draft"], to: "submitted" }, approve: { from: ["submitted"], to: "approved" } },
  fin_invoices: { verify: { from: ["received"], to: "verified" }, match: { from: ["verified", "exception"], to: "matched" }, approve: { from: ["matched"], to: "approved" }, reject: { from: ["received", "verified", "matched", "exception"], to: "rejected" }, pay: { from: ["approved", "partially_paid"], to: "paid" } },
  fin_payment_certificates: { submit: { from: ["draft"], to: "submitted" }, certify: { from: ["submitted"], to: "certified" }, approve: { from: ["certified"], to: "approved" }, reject: { from: ["submitted", "certified"], to: "draft" }, pay: { from: ["approved"], to: "paid" } },
  fin_periods: { close: { from: ["open"], to: "closed" }, reopen: { from: ["closed"], to: "open" } },
  fin_tax_filings: { submit: { from: ["draft"], to: "filed" }, pay: { from: ["filed"], to: "paid" } },
};
export const FIN_ACTIONS = Object.fromEntries(Object.entries(FLOWS).map(([t, f]) => [t, Object.entries(f).map(([a, v]) => ({ action: a, from: v.from }))]));

export const finTransition = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { table: FinTable; projectId: string; id: string; action: string; amount?: number }) =>
    z.object({ table: z.enum(FIN_TABLES), projectId: z.string().uuid(), id: z.string().uuid(), action: z.string(), amount: z.number().positive().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase);
    const uid = context.userId;
    const flow = FLOWS[data.table]?.[data.action];
    if (!flow) throw new Error("Unknown action");
    const rec = must<Row>(await sb.from(data.table).select("*").eq("id", data.id).single());
    if (!flow.from.includes(rec.status)) throw new Error(`Cannot ${data.action} a record in status "${rec.status}"`);
    const now = new Date().toISOString();
    let to = flow.to;
    const patch: Row = {};
    let message = `${data.action} done`;

    if (data.table === "fin_journal_entries") {
      if (data.action === "approve") { if (rec.created_by === uid) throw new Error("Segregation of duties: the creator cannot approve their own entry"); patch.approved_by = uid; patch.approved_at = now; }
      if (data.action === "post") { if (n(rec.debit) + n(rec.credit) === 0) throw new Error("Zero-value entries cannot be posted"); patch.posted_at = now; }
      if (data.action === "reverse") {
        const rev = derive("fin_journal_entries", { ...rec, id: undefined, created_at: undefined, updated_at: undefined, txn_no: await nextNo(sb, "fin_journal_entries", data.projectId), debit: rec.credit, credit: rec.debit, txn_type: "reversal", reversal_of: rec.id, description: `Reversal of ${rec.txn_no}: ${rec.description ?? ""}`, status: "posted", txn_date: now.slice(0, 10), posted_at: now, approved_by: uid, approved_at: now, created_by: uid });
        delete rev.id; delete rev.created_at; delete rev.updated_at;
        must(await sb.from("fin_journal_entries").insert(rev));
        message = "Reversal entry posted";
      }
    }
    if (data.table === "fin_budgets" && data.action === "approve") { patch.approved_by = uid; patch.approved_at = now; }
    if (data.table === "fin_budget_transfers" && data.action === "approve") {
      const amt = n(rec.amount);
      if (rec.from_budget_id) { const b = must<Row>(await sb.from("fin_budgets").select("*").eq("id", rec.from_budget_id).single()); const avail = n(b.original_budget) + n(b.approved_changes) + n(b.transfers); if (avail < amt) throw new Error(`Insufficient budget in ${b.cost_code} (${avail})`); must(await sb.from("fin_budgets").update({ transfers: n(b.transfers) - amt }).eq("id", b.id)); }
      if (rec.to_budget_id) { const b = must<Row>(await sb.from("fin_budgets").select("*").eq("id", rec.to_budget_id).single()); must(await sb.from("fin_budgets").update({ transfers: n(b.transfers) + amt }).eq("id", b.id)); }
      patch.approved_by = uid; patch.approved_at = now;
    }
    if (data.table === "fin_invoices") {
      if (data.action === "match") {
        const notes: string[] = [];
        let ok = true;
        if (rec.po_number) {
          const pos = must<Row[]>(await sb.from("purchase_orders").select("id,po_number,total_amount,status").eq("project_id", data.projectId).eq("po_number", rec.po_number).limit(1));
          if (!pos.length) { ok = false; notes.push(`PO ${rec.po_number} not found`); }
          else {
            const po = pos[0];
            const prior = must<Row[]>(await sb.from("fin_invoices").select("net_amount").eq("project_id", data.projectId).eq("po_number", rec.po_number).neq("id", rec.id).in("status", ["matched", "approved", "paid", "partially_paid"]));
            const billed = prior.reduce((a, x) => a + n(x.net_amount), 0) + n(rec.net_amount);
            if (billed > n(po.total_amount) * 1.02) { ok = false; notes.push(`Billed ${billed} exceeds PO value ${po.total_amount} (+2% tolerance)`); } else notes.push(`PO value OK (${billed}/${po.total_amount})`);
            const dels = must<Row[]>(await sb.from("material_deliveries").select("status").eq("purchase_order_id", po.id));
            if (dels.length && !dels.some((d) => ["delivered", "partially_delivered"].includes(d.status))) { ok = false; notes.push("No goods receipt recorded"); }
            else notes.push(dels.length ? "Goods receipt found" : "No deliveries tracked for this PO");
          }
        } else if (rec.certificate_id) notes.push("Matched to approved payment certificate");
        else notes.push("Non-PO invoice — manual verification");
        patch.match_status = ok ? "matched" : "exception"; patch.match_notes = notes.join("; ");
        if (!ok) to = "exception";
        message = ok ? "3-way match passed" : `Match exception: ${patch.match_notes}`;
      }
      if (data.action === "approve") { if (rec.created_by === uid) throw new Error("Segregation of duties: the creator cannot approve their own invoice"); patch.approved_by = uid; patch.approved_at = now;
        const pay = rec.direction === "payable";
        await post(sb, data.projectId, uid, [
          { account_code: rec.account_code || (pay ? "5000" : "1200"), cost_code: rec.cost_code, contract_ref: rec.contract_ref, party: rec.party, currency: rec.currency, fx_rate: rec.fx_rate, [pay ? "debit" : "debit"]: r2(n(rec.net_amount) + n(rec.tax_amount)), description: `Invoice ${rec.invoice_no} recognised` },
          { account_code: pay ? "2000" : "4000", party: rec.party, currency: rec.currency, fx_rate: rec.fx_rate, credit: r2(n(rec.net_amount) + n(rec.tax_amount)), description: `Invoice ${rec.invoice_no} ${pay ? "AP" : "revenue"}` },
        ].map((l) => pay ? l : (l.debit ? { ...l, account_code: "1200" } : { ...l, account_code: "4000" })), "invoice", rec.id);
      }
      if (data.action === "pay") {
        const outstanding = r2(n(rec.total_amount) - n(rec.paid_amount));
        const amt = Math.min(data.amount ?? outstanding, outstanding);
        if (amt <= 0) throw new Error("Nothing outstanding");
        patch.paid_amount = r2(n(rec.paid_amount) + amt);
        to = patch.paid_amount >= n(rec.total_amount) - 0.01 ? "paid" : "partially_paid";
        if (to === "paid") patch.paid_at = now;
        const pay = rec.direction === "payable";
        await post(sb, data.projectId, uid, pay
          ? [{ account_code: "2000", party: rec.party, debit: amt, currency: rec.currency, fx_rate: rec.fx_rate, description: `Payment ${rec.invoice_no}` }, { account_code: "1000", credit: amt, currency: rec.currency, fx_rate: rec.fx_rate, description: `Bank — payment ${rec.invoice_no}` }]
          : [{ account_code: "1000", debit: amt, currency: rec.currency, fx_rate: rec.fx_rate, description: `Bank — receipt ${rec.invoice_no}` }, { account_code: "1200", party: rec.party, credit: amt, currency: rec.currency, fx_rate: rec.fx_rate, description: `Receipt ${rec.invoice_no}` }], "payment", rec.id);
        must(await sb.from("fin_cashflow").insert({ project_id: data.projectId, period_month: monthStart(), flow_type: pay ? "outflow" : "inflow", category: pay ? "supplier payments" : "client receipts", actual: r2(amt * (n(rec.fx_rate) || 1)), currency: "USD", source: "invoice", source_id: rec.id, created_by: uid }));
        message = `Payment of ${amt} recorded`;
      }
    }
    if (data.table === "fin_payment_certificates") {
      if (data.action === "certify") { patch.certified_by = uid; patch.certified_at = now; }
      if (data.action === "approve") {
        if (rec.certified_by === uid) throw new Error("Segregation of duties: certifier cannot also approve");
        patch.approved_by = uid; patch.approved_at = now;
        const inv = must<Row>(await sb.from("fin_invoices").insert(derive("fin_invoices", { project_id: data.projectId, invoice_no: rec.cert_no, direction: "payable", party: rec.contractor, contract_ref: rec.contract_ref, currency: rec.currency, net_amount: r2(n(rec.net_payable) - n(rec.tax_amount)), tax_amount: rec.tax_amount, certificate_id: rec.id, status: "matched", match_status: "matched", match_notes: "Generated from approved payment certificate", description: `Interim payment ${rec.cert_no}`, created_by: rec.created_by ?? uid })).select().single());
        if (n(rec.retention_amount) > 0) await post(sb, data.projectId, uid, [{ account_code: "5000", contract_ref: rec.contract_ref, party: rec.contractor, debit: rec.retention_amount, currency: rec.currency, description: `Retention held ${rec.cert_no}` }, { account_code: "2100", party: rec.contractor, credit: rec.retention_amount, currency: rec.currency, description: `Retention payable ${rec.cert_no}` }], "certificate", rec.id);
        message = `Certificate approved — payable invoice ${inv.invoice_no} created`;
      }
    }
    if (data.table === "fin_periods") {
      if (data.action === "close") {
        const open = must<Row[]>(await sb.from("fin_journal_entries").select("id").eq("period_id", rec.id).in("status", ["draft", "pending_approval", "approved"]));
        if (open.length) throw new Error(`${open.length} unposted entries in this period — post or remove them first`);
        patch.closed_by = uid; patch.closed_at = now;
      }
    }
    if (data.table === "fin_tax_filings" && data.action === "submit") patch.filed_at = now;

    patch.status = to;
    const saved = must<Row>(await sb.from(data.table).update(patch).eq("id", data.id).select().single());
    await audit(sb, data.projectId, uid, data.table, data.action, data.id, { status: rec.status }, patch);
    return { ok: true, message, record: saved };
  });

// ---------- Ledger aggregation ----------
async function ledger(sb: Loose, projectId: string) {
  return must<Row[]>(await sb.from("fin_journal_entries").select("account_code,cost_code,debit,credit,base_amount,fx_rate,status,txn_date").eq("project_id", projectId).in("status", ["posted", "reversed"]));
}

export const finSummary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string }) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase); const p = data.projectId;
    const [budgets, invoices, certs, cash, gl, pos, filings, erp, forecasts] = await Promise.all([
      sb.from("fin_budgets").select("*").eq("project_id", p), sb.from("fin_invoices").select("*").eq("project_id", p),
      sb.from("fin_payment_certificates").select("*").eq("project_id", p), sb.from("fin_cashflow").select("*").eq("project_id", p),
      ledger(sb, p), sb.from("purchase_orders").select("total_amount,status").eq("project_id", p),
      sb.from("fin_tax_filings").select("*").eq("project_id", p), sb.from("fin_erp_connections").select("*").eq("project_id", p),
      sb.from("fin_forecasts").select("*").eq("project_id", p).order("forecast_date", { ascending: false }),
    ]);
    const B = must<Row[]>(budgets), I = must<Row[]>(invoices), C = must<Row[]>(certs), CF = must<Row[]>(cash), PO = must<Row[]>(pos) ?? [], TF = must<Row[]>(filings), E = must<Row[]>(erp), F = must<Row[]>(forecasts);
    const totalBudget = B.reduce((a, b) => a + n(b.original_budget) + n(b.approved_changes) + n(b.transfers), 0);
    const approvedBudget = B.filter((b) => b.status === "approved").reduce((a, b) => a + n(b.original_budget) + n(b.approved_changes) + n(b.transfers), 0);
    const bal = (code: string) => gl.filter((g) => String(g.account_code).startsWith(code)).reduce((a, g) => a + n(g.base_amount), 0);
    const actual = bal("5");
    const committed = PO.filter((x) => !["draft", "cancelled"].includes(x.status)).reduce((a, x) => a + n(x.total_amount), 0);
    const ap = I.filter((i) => i.direction === "payable" && ["approved", "partially_paid"].includes(i.status)).reduce((a, i) => a + (n(i.total_amount) - n(i.paid_amount)) * (n(i.fx_rate) || 1), 0);
    const ar = I.filter((i) => i.direction === "receivable" && ["approved", "partially_paid"].includes(i.status)).reduce((a, i) => a + (n(i.total_amount) - n(i.paid_amount)) * (n(i.fx_rate) || 1), 0);
    const cashPos = CF.reduce((a, c) => a + (c.flow_type === "inflow" ? 1 : -1) * n(c.actual), 0);
    const eac = F.length ? F.filter((f) => f.forecast_date === F[0].forecast_date).reduce((a, f) => a + n(f.eac), 0) : Math.max(actual + committed, actual);
    const revenue = -bal("4");
    const retention = -bal("21");
    const taxLiab = TF.filter((t) => t.status !== "paid").reduce((a, t) => a + n(t.net_payable), 0) + I.filter((i) => i.direction === "receivable" && i.status !== "rejected").reduce((a, i) => a + n(i.tax_amount), 0) * 0;
    const overdue = I.filter((i) => i.due_date && i.due_date < new Date().toISOString().slice(0, 10) && !["paid", "rejected"].includes(i.status));
    const alerts: string[] = [];
    if (totalBudget && eac > totalBudget) alerts.push(`Forecast EAC exceeds budget by ${r2(eac - totalBudget)}`);
    if (overdue.length) alerts.push(`${overdue.length} overdue invoices`);
    if (I.some((i) => i.status === "exception")) alerts.push("Invoices with 3-way match exceptions");
    if (TF.some((t) => t.status === "draft" && t.due_date && t.due_date < new Date().toISOString().slice(0, 10))) alerts.push("Overdue tax filings");
    if (cashPos < 0) alerts.push("Negative cash position");
    return {
      totalBudget: r2(totalBudget), approvedBudget: r2(approvedBudget), committed: r2(committed), actual: r2(actual), eac: r2(eac),
      variance: r2(totalBudget - eac), ap: r2(ap), ar: r2(ar), cash: r2(cashPos),
      pendingInvoices: I.filter((i) => ["received", "verified", "matched", "exception"].includes(i.status)).length,
      pendingCerts: C.filter((c) => ["submitted", "certified"].includes(c.status)).length,
      retention: r2(retention), advance: r2(-bal("22")), taxLiability: r2(taxLiab), revenue: r2(revenue),
      profit: r2(revenue - actual), margin: revenue ? r2(((revenue - actual) / revenue) * 100) : 0,
      overrunRisk: totalBudget ? (eac > totalBudget * 1.05 ? "high" : eac > totalBudget ? "medium" : "low") : "unknown",
      cashRisk: cashPos < 0 ? "high" : ap > cashPos ? "medium" : "low",
      erp: E.map((e) => ({ name: e.name, status: e.status, last: e.last_sync_at })), alerts,
      cashSeries: Object.values(CF.reduce((acc: Record<string, Row>, c) => { const k = String(c.period_month).slice(0, 7); acc[k] ??= { month: k, inPlan: 0, outPlan: 0, inAct: 0, outAct: 0 }; if (c.flow_type === "inflow") { acc[k].inPlan += n(c.planned); acc[k].inAct += n(c.actual); } else { acc[k].outPlan += n(c.planned); acc[k].outAct += n(c.actual); } return acc; }, {})).sort((a, b) => String(a.month).localeCompare(String(b.month))),
    };
  });

// ---------- Forecast generation ----------
export const generateForecast = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string }) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase); const p = data.projectId;
    const B = must<Row[]>(await sb.from("fin_budgets").select("*").eq("project_id", p));
    if (!B.length) throw new Error("Create budget lines first");
    const gl = await ledger(sb, p);
    const evm = must<Row[]>(await sb.rpc("calculate_evm", { _project_id: p }))?.[0] ?? {};
    const cpi = n(evm.cpi) || 1;
    const today = new Date().toISOString().slice(0, 10);
    const rows = B.map((b) => {
      const bac = n(b.original_budget) + n(b.approved_changes) + n(b.transfers);
      const act = gl.filter((g) => g.cost_code === b.cost_code && String(g.account_code).startsWith("5")).reduce((a, g) => a + n(g.base_amount), 0);
      const etc = Math.max(0, (bac - act) / cpi);
      return derive("fin_forecasts", { project_id: p, forecast_date: today, cost_code: b.cost_code, method: "cpi", bac, actual_to_date: r2(act), committed: 0, etc: r2(etc), confidence: cpi >= 0.95 ? "high" : cpi >= 0.85 ? "medium" : "low", notes: `CPI ${cpi}`, status: "draft", created_by: context.userId });
    });
    must(await sb.from("fin_forecasts").insert(rows));
    await audit(sb, p, context.userId, "fin_forecasts", "generate", null, null, { lines: rows.length, cpi });
    return { lines: rows.length, cpi };
  });

// ---------- Tax filing computation ----------
export const computeTaxFiling = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; start: string; end: string; jurisdiction?: string }) => z.object({ projectId: z.string().uuid(), start: z.string(), end: z.string(), jurisdiction: z.string().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase);
    const I = must<Row[]>(await sb.from("fin_invoices").select("*").eq("project_id", data.projectId).gte("invoice_date", data.start).lte("invoice_date", data.end).in("status", ["approved", "partially_paid", "paid"]));
    const output = I.filter((i) => i.direction === "receivable").reduce((a, i) => a + n(i.tax_amount) * (n(i.fx_rate) || 1), 0);
    const input = I.filter((i) => i.direction === "payable").reduce((a, i) => a + n(i.tax_amount) * (n(i.fx_rate) || 1), 0);
    const wht = I.reduce((a, i) => a + n(i.withholding) * (n(i.fx_rate) || 1), 0);
    const due = new Date(data.end); due.setDate(due.getDate() + 30);
    const row = derive("fin_tax_filings", { project_id: data.projectId, period_start: data.start, period_end: data.end, jurisdiction: data.jurisdiction ?? null, output_tax: r2(output), input_tax: r2(input), withholding: r2(wht), due_date: due.toISOString().slice(0, 10), status: "draft", created_by: context.userId });
    const saved = must<Row>(await sb.from("fin_tax_filings").insert(row).select().single());
    await audit(sb, data.projectId, context.userId, "fin_tax_filings", "compute", saved.id, null, saved);
    return saved;
  });

// ---------- Currency conversion ----------
export const convertCurrency = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; from: string; to: string; amount: number }) => z.object({ projectId: z.string().uuid(), from: z.string().min(3).max(3), to: z.string().min(3).max(3), amount: z.number() }).parse(d))
  .handler(async ({ data, context }) => {
    if (data.from === data.to) return { rate: 1, result: data.amount, date: null };
    const sb = L(context.supabase);
    const q = async (f: string, t: string) => must<Row[]>(await sb.from("fin_fx_rates").select("rate,rate_date").eq("project_id", data.projectId).eq("from_currency", f).eq("to_currency", t).order("rate_date", { ascending: false }).limit(1))[0];
    const d = await q(data.from, data.to); if (d) return { rate: n(d.rate), result: r2(data.amount * n(d.rate)), date: d.rate_date };
    const inv = await q(data.to, data.from); if (inv) return { rate: 1 / n(inv.rate), result: r2(data.amount / n(inv.rate)), date: inv.rate_date };
    throw new Error(`No exchange rate for ${data.from}→${data.to}. Add one in Multi-Currency.`);
  });

// ---------- Financial reports ----------
export const financialReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; kind: "trial_balance" | "income" | "budget_vs_actual" | "aged_ap" | "aged_ar" | "retention" }) => z.object({ projectId: z.string().uuid(), kind: z.enum(["trial_balance", "income", "budget_vs_actual", "aged_ap", "aged_ar", "retention"]) }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase); const p = data.projectId;
    const gl = await ledger(sb, p);
    const accounts = must<Row[]>(await sb.from("fin_accounts").select("code,name,account_type").eq("project_id", p));
    const nm = (c: string) => accounts.find((a) => a.code === c)?.name ?? "";
    if (data.kind === "trial_balance" || data.kind === "income") {
      const m: Record<string, Row> = {};
      for (const g of gl) { const k = g.account_code; m[k] ??= { account: k, name: nm(k), debit: 0, credit: 0 }; m[k].debit += n(g.debit) * (n(g.fx_rate) || 1); m[k].credit += n(g.credit) * (n(g.fx_rate) || 1); }
      let rows: Row[] = Object.values(m).map((x): Row => ({ ...x, debit: r2(x.debit), credit: r2(x.credit), balance: r2(x.debit - x.credit) })).sort((a, b) => String(a.account).localeCompare(String(b.account)));
      if (data.kind === "income") rows = rows.filter((x) => /^[45]/.test(String(x.account)));
      return { columns: ["account", "name", "debit", "credit", "balance"], rows };
    }
    if (data.kind === "budget_vs_actual") {
      const B = must<Row[]>(await sb.from("fin_budgets").select("*").eq("project_id", p));
      return { columns: ["cost_code", "name", "budget", "actual", "variance", "pct_used"], rows: B.map((b) => { const bud = n(b.original_budget) + n(b.approved_changes) + n(b.transfers); const act = gl.filter((g) => g.cost_code === b.cost_code && String(g.account_code).startsWith("5")).reduce((a, g) => a + n(g.base_amount), 0); return { cost_code: b.cost_code, name: b.name, budget: r2(bud), actual: r2(act), variance: r2(bud - act), pct_used: bud ? r2((act / bud) * 100) : 0 }; }) };
    }
    if (data.kind === "retention") {
      const C = must<Row[]>(await sb.from("fin_payment_certificates").select("*").eq("project_id", p).in("status", ["approved", "paid"]));
      const m: Record<string, Row> = {};
      for (const c of C) { m[c.contractor] ??= { contractor: c.contractor, certificates: 0, retention_held: 0 }; m[c.contractor].certificates++; m[c.contractor].retention_held = Math.max(m[c.contractor].retention_held, n(c.retention_amount)); }
      return { columns: ["contractor", "certificates", "retention_held"], rows: Object.values(m) };
    }
    const dir = data.kind === "aged_ap" ? "payable" : "receivable";
    const I = must<Row[]>(await sb.from("fin_invoices").select("*").eq("project_id", p).eq("direction", dir).in("status", ["approved", "partially_paid"]));
    const today = Date.now();
    const m: Record<string, Row> = {};
    for (const i of I) { const days = Math.floor((today - new Date(i.due_date ?? i.invoice_date).getTime()) / 86400000); const o = (n(i.total_amount) - n(i.paid_amount)) * (n(i.fx_rate) || 1); m[i.party] ??= { party: i.party, current: 0, d30: 0, d60: 0, d90: 0, total: 0 }; const b = days <= 0 ? "current" : days <= 30 ? "d30" : days <= 60 ? "d60" : "d90"; m[i.party][b] += o; m[i.party].total += o; }
    return { columns: ["party", "current", "d30", "d60", "d90", "total"], rows: Object.values(m).map((x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === "number" ? r2(v) : v]))) };
  });

// ---------- ERP export / sync ----------
export const runErpSync = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; connectionId: string }) => z.object({ projectId: z.string().uuid(), connectionId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase);
    const c = must<Row>(await sb.from("fin_erp_connections").select("*").eq("id", data.connectionId).single());
    const since = c.last_sync_at ?? "1970-01-01";
    const entities = String(c.entities ?? "journals").split(",").map((s) => s.trim());
    const payload: Row = { system: c.system, project_id: data.projectId, generated_at: new Date().toISOString(), since };
    let records = 0;
    if (entities.includes("journals")) { payload.journals = must<Row[]>(await sb.from("fin_journal_entries").select("txn_no,txn_date,account_code,cost_code,wbs,debit,credit,currency,fx_rate,description,status").eq("project_id", data.projectId).eq("status", "posted").gt("posted_at", since)); records += payload.journals.length; }
    if (entities.includes("invoices")) { payload.invoices = must<Row[]>(await sb.from("fin_invoices").select("invoice_no,direction,party,po_number,invoice_date,due_date,currency,net_amount,tax_amount,total_amount,paid_amount,status").eq("project_id", data.projectId).gt("updated_at", since)); records += payload.invoices.length; }
    if (entities.includes("budgets")) { payload.budgets = must<Row[]>(await sb.from("fin_budgets").select("cost_code,name,original_budget,approved_changes,transfers,currency,status").eq("project_id", data.projectId)); records += payload.budgets.length; }
    let status = "exported", message = `Export package created with ${records} records`;
    if (c.endpoint && /^https:\/\//.test(c.endpoint)) {
      try { const r = await fetch(c.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); status = r.ok ? "success" : "failed"; message = r.ok ? `Pushed ${records} records to ${c.endpoint}` : `Endpoint returned ${r.status}`; }
      catch (e) { status = "failed"; message = `Endpoint unreachable: ${(e as Error).message}`; }
    }
    must(await sb.from("fin_erp_sync_log").insert({ project_id: data.projectId, connection_id: c.id, entity: entities.join(","), records, status, message, created_by: context.userId }));
    must(await sb.from("fin_erp_connections").update({ last_sync_at: new Date().toISOString(), status: status === "failed" ? "error" : "connected" }).eq("id", c.id));
    return { status, message, records, payload };
  });

// ---------- Seed standard chart of accounts ----------
export const seedChartOfAccounts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string }) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase);
    const std: [string, string, string][] = [["1000", "Bank / Cash", "asset"], ["1200", "Accounts Receivable", "asset"], ["1300", "Advance Payments Paid", "asset"], ["2000", "Accounts Payable", "liability"], ["2100", "Retention Payable", "liability"], ["2200", "Advance Received from Client", "liability"], ["2300", "VAT / Tax Payable", "liability"], ["2400", "Accrued Costs", "liability"], ["3000", "Project Equity", "equity"], ["4000", "Contract Revenue", "revenue"], ["4100", "Variation Revenue", "revenue"], ["5000", "Direct Construction Cost", "expense"], ["5100", "Labour", "expense"], ["5200", "Materials", "expense"], ["5300", "Plant & Equipment", "expense"], ["5400", "Subcontractors", "expense"], ["5500", "Site Overheads", "expense"], ["5600", "Preliminaries", "expense"]];
    const existing = must<Row[]>(await sb.from("fin_accounts").select("code").eq("project_id", data.projectId)).map((a) => a.code);
    const rows = std.filter(([c]) => !existing.includes(c)).map(([code, name, account_type]) => ({ project_id: data.projectId, code, name, account_type, created_by: context.userId }));
    if (rows.length) must(await sb.from("fin_accounts").insert(rows));
    return { added: rows.length };
  });

// ---------- AI finance intelligence ----------
export const askFinanceAi = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; question: string }) => z.object({ projectId: z.string().uuid(), question: z.string().min(2).max(2000) }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase); const p = data.projectId;
    const [B, I, C, F, CF] = await Promise.all(["fin_budgets", "fin_invoices", "fin_payment_certificates", "fin_forecasts", "fin_cashflow"].map(async (t) => must<Row[]>(await sb.from(t).select("*").eq("project_id", p).limit(200))));
    const gl = await ledger(sb, p);
    const ctx = JSON.stringify({ budgets: B.map((b) => ({ code: b.cost_code, name: b.name, budget: n(b.original_budget) + n(b.approved_changes) + n(b.transfers), status: b.status })), invoices: I.map((i) => ({ no: i.invoice_no, dir: i.direction, party: i.party, total: i.total_amount, paid: i.paid_amount, due: i.due_date, status: i.status, match: i.match_status })), certificates: C.map((c) => ({ no: c.cert_no, contractor: c.contractor, net: c.net_payable, status: c.status })), forecasts: F.slice(0, 40), cashflow: CF.slice(0, 60), ledger_lines: gl.length }).slice(0, 60000);
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) throw new Error("AI is not configured");
    const resp = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST", headers: { "Content-Type": "application/json", "Lovable-API-Key": apiKey, Authorization: `Bearer ${apiKey}`, "X-Lovable-AIG-SDK": "fetch" },
      body: JSON.stringify({ model: "openai/gpt-6-astra", stream: true, store: false, reasoning: { effort: "low" },
        instructions: "You are ETCONX Finance AI, a construction project financial controller. Use ONLY the provided data. Give concise analysis (under 350 words): cost overrun risks, cash flow risks, variance drivers, anomalies/duplicate invoices, recommended actions. Use markdown bullets and cite cost codes/invoice numbers.",
        input: [{ role: "user", content: `Project finance data:\n${ctx}\n\nQuestion: ${data.question}` }] }),
    });
    if (resp.status === 429) throw new Error("AI rate limit reached. Try again shortly.");
    if (resp.status === 402) throw new Error("AI credits exhausted. Add credits in workspace settings.");
    if (!resp.ok || !resp.body) throw new Error(`AI error ${resp.status}`);
    const reader = resp.body.getReader(); const dec = new TextDecoder(); let buf = "", answer = "";
    for (;;) { const { done, value } = await reader.read(); if (done) break; buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n"); buf = lines.pop() ?? "";
      for (const l of lines) { if (!l.startsWith("data:")) continue; const d = l.slice(5).trim(); if (!d || d === "[DONE]") continue;
        try { const ev = JSON.parse(d); if (ev.type === "response.output_text.delta") answer += ev.delta ?? ""; } catch { /* ignore */ } } }
    return { answer: answer || "(no answer)" };
  });

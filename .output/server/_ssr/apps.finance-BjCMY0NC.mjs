import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as DashboardShell } from "./DashboardShell-CPWKc6JD.mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { A as Plus, D as RefreshCw, N as Pencil, Tt as Download, Zt as ArrowLeft, g as Sparkles, k as Printer, m as Trash2 } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as demoServerFn } from "./demo-fn-BZXVU2-Y.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { a as enumType, c as objectType, d as unknownType, l as recordType, s as numberType, u as stringType } from "../_libs/zod.mjs";
import { w as listProjects } from "./projects.functions-CqXcLwQ4.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-CCJRliUM.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import process from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.finance-BjCMY0NC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var requireSupabaseAuth = void 0;
var FIN_TABLES = [
	"fin_accounts",
	"fin_periods",
	"fin_journal_entries",
	"fin_budgets",
	"fin_budget_transfers",
	"fin_forecasts",
	"fin_cashflow",
	"fin_invoices",
	"fin_payment_certificates",
	"fin_fx_rates",
	"fin_tax_codes",
	"fin_tax_filings",
	"fin_erp_connections",
	"fin_erp_sync_log",
	"fin_audit"
];
var READONLY = ["fin_audit", "fin_erp_sync_log"];
var L = (c) => c;
var n = (v) => Number(v ?? 0) || 0;
var r2 = (v) => Math.round(v * 100) / 100;
function must(r) {
	if (r.error) throw new Error(r.error.message);
	return r.data;
}
async function audit(sb, projectId, userId, entity, action, recordId, oldV, newV) {
	await sb.from("fin_audit").insert({
		project_id: projectId,
		entity,
		record_id: recordId,
		action,
		old_value: oldV ?? null,
		new_value: newV ?? null,
		actor_id: userId
	});
}
var PREFIX = {
	fin_journal_entries: ["txn_no", "JE"],
	fin_payment_certificates: ["cert_no", "IPC"]
};
async function nextNo(sb, table, projectId) {
	const [col, pre] = PREFIX[table];
	const { count } = await sb.from(table).select("id", {
		count: "exact",
		head: true
	}).eq("project_id", projectId);
	return `${pre}-${String((count ?? 0) + 1).padStart(5, "0")}`;
}
/** Recompute derived amounts so totals are always consistent server-side. */
function derive(table, row) {
	if (table === "fin_journal_entries") {
		if (n(row.debit) < 0 || n(row.credit) < 0) throw new Error("Debit/credit cannot be negative");
		if (n(row.debit) > 0 && n(row.credit) > 0) throw new Error("A line is either a debit or a credit, not both");
		row.base_amount = r2((n(row.debit) - n(row.credit)) * (n(row.fx_rate) || 1));
	}
	if (table === "fin_invoices") row.total_amount = r2(n(row.net_amount) + n(row.tax_amount) - n(row.withholding) - n(row.retention));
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
var listFinRows = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: enumType(FIN_TABLES),
	projectId: stringType().uuid()
}).parse(d)).handler(async ({ data, context }) => {
	return must(await L(context.supabase).from(data.table).select("*").eq("project_id", data.projectId).order("created_at", { ascending: false }).limit(2e3));
});
var upsertFinRow = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: enumType(FIN_TABLES),
	projectId: stringType().uuid(),
	row: recordType(stringType(), unknownType())
}).parse(d)).handler(async ({ data, context }) => {
	if (READONLY.includes(data.table)) throw new Error("This record type is read-only");
	const sb = L(context.supabase);
	const { id, created_at: _c, updated_at: _u, ...rest } = data.row;
	const clean = {};
	for (const [k, v] of Object.entries(rest)) clean[k] = v === "" ? null : v;
	clean.project_id = data.projectId;
	for (const k of [
		"approved_by",
		"approved_at",
		"posted_at",
		"certified_by",
		"certified_at",
		"closed_by",
		"closed_at",
		"paid_at",
		"paid_amount",
		"reversal_of"
	]) delete clean[k];
	if ([
		"fin_journal_entries",
		"fin_invoices",
		"fin_payment_certificates",
		"fin_budget_transfers"
	].includes(data.table)) delete clean.status;
	let saved;
	if (id) {
		const old = must(await sb.from(data.table).select("*").eq("id", id).single());
		if (data.table === "fin_invoices" && !["received", "rejected"].includes(old.status)) throw new Error("Only received or rejected invoices can be edited");
		if (data.table === "fin_payment_certificates" && old.status !== "draft") throw new Error("Only draft certificates can be edited");
		if (data.table === "fin_budgets" && old.status === "approved") throw new Error("Approved budgets are locked — use a budget transfer or a new version");
		saved = must(await sb.from(data.table).update(derive(data.table, {
			...old,
			...clean
		})).eq("id", id).select().single());
		await audit(sb, data.projectId, context.userId, data.table, "update", id, old, saved);
	} else {
		clean.created_by = context.userId;
		if (PREFIX[data.table] && !clean[PREFIX[data.table][0]]) clean[PREFIX[data.table][0]] = await nextNo(sb, data.table, data.projectId);
		saved = must(await sb.from(data.table).insert(derive(data.table, clean)).select().single());
		await audit(sb, data.projectId, context.userId, data.table, "create", saved.id, null, saved);
	}
	return saved;
});
var deleteFinRow = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: enumType(FIN_TABLES),
	projectId: stringType().uuid(),
	id: stringType().uuid()
}).parse(d)).handler(async ({ data, context }) => {
	if (READONLY.includes(data.table)) throw new Error("Audit records cannot be deleted");
	const sb = L(context.supabase);
	const old = must(await sb.from(data.table).select("*").eq("id", data.id).single());
	if (data.table === "fin_invoices" && [
		"approved",
		"paid",
		"partially_paid"
	].includes(old.status)) throw new Error("Approved or paid invoices cannot be deleted");
	if (data.table === "fin_payment_certificates" && old.status !== "draft") throw new Error("Only draft certificates can be deleted");
	must(await sb.from(data.table).delete().eq("id", data.id));
	await audit(sb, data.projectId, context.userId, data.table, "delete", data.id, old, null);
	return { ok: true };
});
async function post(sb, projectId, userId, lines, source, sourceId) {
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const dr = lines.reduce((a, l) => a + n(l.debit), 0), cr = lines.reduce((a, l) => a + n(l.credit), 0);
	if (Math.abs(dr - cr) > .01) throw new Error(`Unbalanced posting (Dr ${dr} / Cr ${cr})`);
	for (const l of lines) {
		const row = derive("fin_journal_entries", {
			project_id: projectId,
			txn_type: "actual",
			currency: "USD",
			fx_rate: 1,
			...l,
			source,
			source_id: sourceId,
			status: "posted",
			approved_by: userId,
			approved_at: now,
			posted_at: now,
			created_by: userId
		});
		row.txn_no = await nextNo(sb, "fin_journal_entries", projectId);
		must(await sb.from("fin_journal_entries").insert(row));
	}
}
var monthStart = (d) => `${(d ?? (/* @__PURE__ */ new Date()).toISOString()).slice(0, 7)}-01`;
var FLOWS = {
	fin_journal_entries: {
		submit: {
			from: ["draft"],
			to: "pending_approval"
		},
		approve: {
			from: ["pending_approval"],
			to: "approved"
		},
		reject: {
			from: ["pending_approval"],
			to: "draft"
		},
		post: {
			from: ["approved"],
			to: "posted"
		},
		reverse: {
			from: ["posted"],
			to: "reversed"
		}
	},
	fin_budgets: {
		submit: {
			from: ["draft"],
			to: "pending_approval"
		},
		approve: {
			from: ["pending_approval"],
			to: "approved"
		},
		reject: {
			from: ["pending_approval"],
			to: "draft"
		}
	},
	fin_budget_transfers: {
		approve: {
			from: ["pending"],
			to: "approved"
		},
		reject: {
			from: ["pending"],
			to: "rejected"
		}
	},
	fin_forecasts: {
		submit: {
			from: ["draft"],
			to: "submitted"
		},
		approve: {
			from: ["submitted"],
			to: "approved"
		}
	},
	fin_invoices: {
		verify: {
			from: ["received"],
			to: "verified"
		},
		match: {
			from: ["verified", "exception"],
			to: "matched"
		},
		approve: {
			from: ["matched"],
			to: "approved"
		},
		reject: {
			from: [
				"received",
				"verified",
				"matched",
				"exception"
			],
			to: "rejected"
		},
		pay: {
			from: ["approved", "partially_paid"],
			to: "paid"
		}
	},
	fin_payment_certificates: {
		submit: {
			from: ["draft"],
			to: "submitted"
		},
		certify: {
			from: ["submitted"],
			to: "certified"
		},
		approve: {
			from: ["certified"],
			to: "approved"
		},
		reject: {
			from: ["submitted", "certified"],
			to: "draft"
		},
		pay: {
			from: ["approved"],
			to: "paid"
		}
	},
	fin_periods: {
		close: {
			from: ["open"],
			to: "closed"
		},
		reopen: {
			from: ["closed"],
			to: "open"
		}
	},
	fin_tax_filings: {
		submit: {
			from: ["draft"],
			to: "filed"
		},
		pay: {
			from: ["filed"],
			to: "paid"
		}
	}
};
var FIN_ACTIONS = Object.fromEntries(Object.entries(FLOWS).map(([t, f]) => [t, Object.entries(f).map(([a, v]) => ({
	action: a,
	from: v.from
}))]));
var finTransition = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: enumType(FIN_TABLES),
	projectId: stringType().uuid(),
	id: stringType().uuid(),
	action: stringType(),
	amount: numberType().positive().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const uid = context.userId;
	const flow = FLOWS[data.table]?.[data.action];
	if (!flow) throw new Error("Unknown action");
	const rec = must(await sb.from(data.table).select("*").eq("id", data.id).single());
	if (!flow.from.includes(rec.status)) throw new Error(`Cannot ${data.action} a record in status "${rec.status}"`);
	const now = (/* @__PURE__ */ new Date()).toISOString();
	let to = flow.to;
	const patch = {};
	let message = `${data.action} done`;
	if (data.table === "fin_journal_entries") {
		if (data.action === "approve") {
			if (rec.created_by === uid) throw new Error("Segregation of duties: the creator cannot approve their own entry");
			patch.approved_by = uid;
			patch.approved_at = now;
		}
		if (data.action === "post") {
			if (n(rec.debit) + n(rec.credit) === 0) throw new Error("Zero-value entries cannot be posted");
			patch.posted_at = now;
		}
		if (data.action === "reverse") {
			const rev = derive("fin_journal_entries", {
				...rec,
				id: void 0,
				created_at: void 0,
				updated_at: void 0,
				txn_no: await nextNo(sb, "fin_journal_entries", data.projectId),
				debit: rec.credit,
				credit: rec.debit,
				txn_type: "reversal",
				reversal_of: rec.id,
				description: `Reversal of ${rec.txn_no}: ${rec.description ?? ""}`,
				status: "posted",
				txn_date: now.slice(0, 10),
				posted_at: now,
				approved_by: uid,
				approved_at: now,
				created_by: uid
			});
			delete rev.id;
			delete rev.created_at;
			delete rev.updated_at;
			must(await sb.from("fin_journal_entries").insert(rev));
			message = "Reversal entry posted";
		}
	}
	if (data.table === "fin_budgets" && data.action === "approve") {
		patch.approved_by = uid;
		patch.approved_at = now;
	}
	if (data.table === "fin_budget_transfers" && data.action === "approve") {
		const amt = n(rec.amount);
		if (rec.from_budget_id) {
			const b = must(await sb.from("fin_budgets").select("*").eq("id", rec.from_budget_id).single());
			const avail = n(b.original_budget) + n(b.approved_changes) + n(b.transfers);
			if (avail < amt) throw new Error(`Insufficient budget in ${b.cost_code} (${avail})`);
			must(await sb.from("fin_budgets").update({ transfers: n(b.transfers) - amt }).eq("id", b.id));
		}
		if (rec.to_budget_id) {
			const b = must(await sb.from("fin_budgets").select("*").eq("id", rec.to_budget_id).single());
			must(await sb.from("fin_budgets").update({ transfers: n(b.transfers) + amt }).eq("id", b.id));
		}
		patch.approved_by = uid;
		patch.approved_at = now;
	}
	if (data.table === "fin_invoices") {
		if (data.action === "match") {
			const notes = [];
			let ok = true;
			if (rec.po_number) {
				const pos = must(await sb.from("purchase_orders").select("id,po_number,total_amount,status").eq("project_id", data.projectId).eq("po_number", rec.po_number).limit(1));
				if (!pos.length) {
					ok = false;
					notes.push(`PO ${rec.po_number} not found`);
				} else {
					const po = pos[0];
					const billed = must(await sb.from("fin_invoices").select("net_amount").eq("project_id", data.projectId).eq("po_number", rec.po_number).neq("id", rec.id).in("status", [
						"matched",
						"approved",
						"paid",
						"partially_paid"
					])).reduce((a, x) => a + n(x.net_amount), 0) + n(rec.net_amount);
					if (billed > n(po.total_amount) * 1.02) {
						ok = false;
						notes.push(`Billed ${billed} exceeds PO value ${po.total_amount} (+2% tolerance)`);
					} else notes.push(`PO value OK (${billed}/${po.total_amount})`);
					const dels = must(await sb.from("material_deliveries").select("status").eq("purchase_order_id", po.id));
					if (dels.length && !dels.some((d) => ["delivered", "partially_delivered"].includes(d.status))) {
						ok = false;
						notes.push("No goods receipt recorded");
					} else notes.push(dels.length ? "Goods receipt found" : "No deliveries tracked for this PO");
				}
			} else if (rec.certificate_id) notes.push("Matched to approved payment certificate");
			else notes.push("Non-PO invoice — manual verification");
			patch.match_status = ok ? "matched" : "exception";
			patch.match_notes = notes.join("; ");
			if (!ok) to = "exception";
			message = ok ? "3-way match passed" : `Match exception: ${patch.match_notes}`;
		}
		if (data.action === "approve") {
			if (rec.created_by === uid) throw new Error("Segregation of duties: the creator cannot approve their own invoice");
			patch.approved_by = uid;
			patch.approved_at = now;
			const pay = rec.direction === "payable";
			await post(sb, data.projectId, uid, [{
				account_code: rec.account_code || (pay ? "5000" : "1200"),
				cost_code: rec.cost_code,
				contract_ref: rec.contract_ref,
				party: rec.party,
				currency: rec.currency,
				fx_rate: rec.fx_rate,
				[pay ? "debit" : "debit"]: r2(n(rec.net_amount) + n(rec.tax_amount)),
				description: `Invoice ${rec.invoice_no} recognised`
			}, {
				account_code: pay ? "2000" : "4000",
				party: rec.party,
				currency: rec.currency,
				fx_rate: rec.fx_rate,
				credit: r2(n(rec.net_amount) + n(rec.tax_amount)),
				description: `Invoice ${rec.invoice_no} ${pay ? "AP" : "revenue"}`
			}].map((l) => pay ? l : l.debit ? {
				...l,
				account_code: "1200"
			} : {
				...l,
				account_code: "4000"
			}), "invoice", rec.id);
		}
		if (data.action === "pay") {
			const outstanding = r2(n(rec.total_amount) - n(rec.paid_amount));
			const amt = Math.min(data.amount ?? outstanding, outstanding);
			if (amt <= 0) throw new Error("Nothing outstanding");
			patch.paid_amount = r2(n(rec.paid_amount) + amt);
			to = patch.paid_amount >= n(rec.total_amount) - .01 ? "paid" : "partially_paid";
			if (to === "paid") patch.paid_at = now;
			const pay = rec.direction === "payable";
			await post(sb, data.projectId, uid, pay ? [{
				account_code: "2000",
				party: rec.party,
				debit: amt,
				currency: rec.currency,
				fx_rate: rec.fx_rate,
				description: `Payment ${rec.invoice_no}`
			}, {
				account_code: "1000",
				credit: amt,
				currency: rec.currency,
				fx_rate: rec.fx_rate,
				description: `Bank — payment ${rec.invoice_no}`
			}] : [{
				account_code: "1000",
				debit: amt,
				currency: rec.currency,
				fx_rate: rec.fx_rate,
				description: `Bank — receipt ${rec.invoice_no}`
			}, {
				account_code: "1200",
				party: rec.party,
				credit: amt,
				currency: rec.currency,
				fx_rate: rec.fx_rate,
				description: `Receipt ${rec.invoice_no}`
			}], "payment", rec.id);
			must(await sb.from("fin_cashflow").insert({
				project_id: data.projectId,
				period_month: monthStart(),
				flow_type: pay ? "outflow" : "inflow",
				category: pay ? "supplier payments" : "client receipts",
				actual: r2(amt * (n(rec.fx_rate) || 1)),
				currency: "USD",
				source: "invoice",
				source_id: rec.id,
				created_by: uid
			}));
			message = `Payment of ${amt} recorded`;
		}
	}
	if (data.table === "fin_payment_certificates") {
		if (data.action === "certify") {
			patch.certified_by = uid;
			patch.certified_at = now;
		}
		if (data.action === "approve") {
			if (rec.certified_by === uid) throw new Error("Segregation of duties: certifier cannot also approve");
			patch.approved_by = uid;
			patch.approved_at = now;
			const inv = must(await sb.from("fin_invoices").insert(derive("fin_invoices", {
				project_id: data.projectId,
				invoice_no: rec.cert_no,
				direction: "payable",
				party: rec.contractor,
				contract_ref: rec.contract_ref,
				currency: rec.currency,
				net_amount: r2(n(rec.net_payable) - n(rec.tax_amount)),
				tax_amount: rec.tax_amount,
				certificate_id: rec.id,
				status: "matched",
				match_status: "matched",
				match_notes: "Generated from approved payment certificate",
				description: `Interim payment ${rec.cert_no}`,
				created_by: rec.created_by ?? uid
			})).select().single());
			if (n(rec.retention_amount) > 0) await post(sb, data.projectId, uid, [{
				account_code: "5000",
				contract_ref: rec.contract_ref,
				party: rec.contractor,
				debit: rec.retention_amount,
				currency: rec.currency,
				description: `Retention held ${rec.cert_no}`
			}, {
				account_code: "2100",
				party: rec.contractor,
				credit: rec.retention_amount,
				currency: rec.currency,
				description: `Retention payable ${rec.cert_no}`
			}], "certificate", rec.id);
			message = `Certificate approved — payable invoice ${inv.invoice_no} created`;
		}
	}
	if (data.table === "fin_periods") {
		if (data.action === "close") {
			const open = must(await sb.from("fin_journal_entries").select("id").eq("period_id", rec.id).in("status", [
				"draft",
				"pending_approval",
				"approved"
			]));
			if (open.length) throw new Error(`${open.length} unposted entries in this period — post or remove them first`);
			patch.closed_by = uid;
			patch.closed_at = now;
		}
	}
	if (data.table === "fin_tax_filings" && data.action === "submit") patch.filed_at = now;
	patch.status = to;
	const saved = must(await sb.from(data.table).update(patch).eq("id", data.id).select().single());
	await audit(sb, data.projectId, uid, data.table, data.action, data.id, { status: rec.status }, patch);
	return {
		ok: true,
		message,
		record: saved
	};
});
async function ledger(sb, projectId) {
	return must(await sb.from("fin_journal_entries").select("account_code,cost_code,debit,credit,base_amount,fx_rate,status,txn_date").eq("project_id", projectId).in("status", ["posted", "reversed"]));
}
var finSummary = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const p = data.projectId;
	const [budgets, invoices, certs, cash, gl, pos, filings, erp, forecasts] = await Promise.all([
		sb.from("fin_budgets").select("*").eq("project_id", p),
		sb.from("fin_invoices").select("*").eq("project_id", p),
		sb.from("fin_payment_certificates").select("*").eq("project_id", p),
		sb.from("fin_cashflow").select("*").eq("project_id", p),
		ledger(sb, p),
		sb.from("purchase_orders").select("total_amount,status").eq("project_id", p),
		sb.from("fin_tax_filings").select("*").eq("project_id", p),
		sb.from("fin_erp_connections").select("*").eq("project_id", p),
		sb.from("fin_forecasts").select("*").eq("project_id", p).order("forecast_date", { ascending: false })
	]);
	const B = must(budgets), I = must(invoices), C = must(certs), CF = must(cash), PO = must(pos) ?? [], TF = must(filings), E = must(erp), F = must(forecasts);
	const totalBudget = B.reduce((a, b) => a + n(b.original_budget) + n(b.approved_changes) + n(b.transfers), 0);
	const approvedBudget = B.filter((b) => b.status === "approved").reduce((a, b) => a + n(b.original_budget) + n(b.approved_changes) + n(b.transfers), 0);
	const bal = (code) => gl.filter((g) => String(g.account_code).startsWith(code)).reduce((a, g) => a + n(g.base_amount), 0);
	const actual = bal("5");
	const committed = PO.filter((x) => !["draft", "cancelled"].includes(x.status)).reduce((a, x) => a + n(x.total_amount), 0);
	const ap = I.filter((i) => i.direction === "payable" && ["approved", "partially_paid"].includes(i.status)).reduce((a, i) => a + (n(i.total_amount) - n(i.paid_amount)) * (n(i.fx_rate) || 1), 0);
	const ar = I.filter((i) => i.direction === "receivable" && ["approved", "partially_paid"].includes(i.status)).reduce((a, i) => a + (n(i.total_amount) - n(i.paid_amount)) * (n(i.fx_rate) || 1), 0);
	const cashPos = CF.reduce((a, c) => a + (c.flow_type === "inflow" ? 1 : -1) * n(c.actual), 0);
	const eac = F.length ? F.filter((f) => f.forecast_date === F[0].forecast_date).reduce((a, f) => a + n(f.eac), 0) : Math.max(actual + committed, actual);
	const revenue = -bal("4");
	const retention = -bal("21");
	const taxLiab = TF.filter((t) => t.status !== "paid").reduce((a, t) => a + n(t.net_payable), 0) + I.filter((i) => i.direction === "receivable" && i.status !== "rejected").reduce((a, i) => a + n(i.tax_amount), 0) * 0;
	const overdue = I.filter((i) => i.due_date && i.due_date < (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) && !["paid", "rejected"].includes(i.status));
	const alerts = [];
	if (totalBudget && eac > totalBudget) alerts.push(`Forecast EAC exceeds budget by ${r2(eac - totalBudget)}`);
	if (overdue.length) alerts.push(`${overdue.length} overdue invoices`);
	if (I.some((i) => i.status === "exception")) alerts.push("Invoices with 3-way match exceptions");
	if (TF.some((t) => t.status === "draft" && t.due_date && t.due_date < (/* @__PURE__ */ new Date()).toISOString().slice(0, 10))) alerts.push("Overdue tax filings");
	if (cashPos < 0) alerts.push("Negative cash position");
	return {
		totalBudget: r2(totalBudget),
		approvedBudget: r2(approvedBudget),
		committed: r2(committed),
		actual: r2(actual),
		eac: r2(eac),
		variance: r2(totalBudget - eac),
		ap: r2(ap),
		ar: r2(ar),
		cash: r2(cashPos),
		pendingInvoices: I.filter((i) => [
			"received",
			"verified",
			"matched",
			"exception"
		].includes(i.status)).length,
		pendingCerts: C.filter((c) => ["submitted", "certified"].includes(c.status)).length,
		retention: r2(retention),
		advance: r2(-bal("22")),
		taxLiability: r2(taxLiab),
		revenue: r2(revenue),
		profit: r2(revenue - actual),
		margin: revenue ? r2((revenue - actual) / revenue * 100) : 0,
		overrunRisk: totalBudget ? eac > totalBudget * 1.05 ? "high" : eac > totalBudget ? "medium" : "low" : "unknown",
		cashRisk: cashPos < 0 ? "high" : ap > cashPos ? "medium" : "low",
		erp: E.map((e) => ({
			name: e.name,
			status: e.status,
			last: e.last_sync_at
		})),
		alerts,
		cashSeries: Object.values(CF.reduce((acc, c) => {
			const k = String(c.period_month).slice(0, 7);
			acc[k] ??= {
				month: k,
				inPlan: 0,
				outPlan: 0,
				inAct: 0,
				outAct: 0
			};
			if (c.flow_type === "inflow") {
				acc[k].inPlan += n(c.planned);
				acc[k].inAct += n(c.actual);
			} else {
				acc[k].outPlan += n(c.planned);
				acc[k].outAct += n(c.actual);
			}
			return acc;
		}, {})).sort((a, b) => String(a.month).localeCompare(String(b.month)))
	};
});
var generateForecast = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const p = data.projectId;
	const B = must(await sb.from("fin_budgets").select("*").eq("project_id", p));
	if (!B.length) throw new Error("Create budget lines first");
	const gl = await ledger(sb, p);
	const cpi = n((must(await sb.rpc("calculate_evm", { _project_id: p }))?.[0] ?? {}).cpi) || 1;
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const rows = B.map((b) => {
		const bac = n(b.original_budget) + n(b.approved_changes) + n(b.transfers);
		const act = gl.filter((g) => g.cost_code === b.cost_code && String(g.account_code).startsWith("5")).reduce((a, g) => a + n(g.base_amount), 0);
		const etc = Math.max(0, (bac - act) / cpi);
		return derive("fin_forecasts", {
			project_id: p,
			forecast_date: today,
			cost_code: b.cost_code,
			method: "cpi",
			bac,
			actual_to_date: r2(act),
			committed: 0,
			etc: r2(etc),
			confidence: cpi >= .95 ? "high" : cpi >= .85 ? "medium" : "low",
			notes: `CPI ${cpi}`,
			status: "draft",
			created_by: context.userId
		});
	});
	must(await sb.from("fin_forecasts").insert(rows));
	await audit(sb, p, context.userId, "fin_forecasts", "generate", null, null, {
		lines: rows.length,
		cpi
	});
	return {
		lines: rows.length,
		cpi
	};
});
var computeTaxFiling = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	start: stringType(),
	end: stringType(),
	jurisdiction: stringType().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const I = must(await sb.from("fin_invoices").select("*").eq("project_id", data.projectId).gte("invoice_date", data.start).lte("invoice_date", data.end).in("status", [
		"approved",
		"partially_paid",
		"paid"
	]));
	const output = I.filter((i) => i.direction === "receivable").reduce((a, i) => a + n(i.tax_amount) * (n(i.fx_rate) || 1), 0);
	const input = I.filter((i) => i.direction === "payable").reduce((a, i) => a + n(i.tax_amount) * (n(i.fx_rate) || 1), 0);
	const wht = I.reduce((a, i) => a + n(i.withholding) * (n(i.fx_rate) || 1), 0);
	const due = new Date(data.end);
	due.setDate(due.getDate() + 30);
	const row = derive("fin_tax_filings", {
		project_id: data.projectId,
		period_start: data.start,
		period_end: data.end,
		jurisdiction: data.jurisdiction ?? null,
		output_tax: r2(output),
		input_tax: r2(input),
		withholding: r2(wht),
		due_date: due.toISOString().slice(0, 10),
		status: "draft",
		created_by: context.userId
	});
	const saved = must(await sb.from("fin_tax_filings").insert(row).select().single());
	await audit(sb, data.projectId, context.userId, "fin_tax_filings", "compute", saved.id, null, saved);
	return saved;
});
var convertCurrency = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	from: stringType().min(3).max(3),
	to: stringType().min(3).max(3),
	amount: numberType()
}).parse(d)).handler(async ({ data, context }) => {
	if (data.from === data.to) return {
		rate: 1,
		result: data.amount,
		date: null
	};
	const sb = L(context.supabase);
	const q = async (f, t) => must(await sb.from("fin_fx_rates").select("rate,rate_date").eq("project_id", data.projectId).eq("from_currency", f).eq("to_currency", t).order("rate_date", { ascending: false }).limit(1))[0];
	const d = await q(data.from, data.to);
	if (d) return {
		rate: n(d.rate),
		result: r2(data.amount * n(d.rate)),
		date: d.rate_date
	};
	const inv = await q(data.to, data.from);
	if (inv) return {
		rate: 1 / n(inv.rate),
		result: r2(data.amount / n(inv.rate)),
		date: inv.rate_date
	};
	throw new Error(`No exchange rate for ${data.from}→${data.to}. Add one in Multi-Currency.`);
});
var financialReport = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	kind: enumType([
		"trial_balance",
		"income",
		"budget_vs_actual",
		"aged_ap",
		"aged_ar",
		"retention"
	])
}).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const p = data.projectId;
	const gl = await ledger(sb, p);
	const accounts = must(await sb.from("fin_accounts").select("code,name,account_type").eq("project_id", p));
	const nm = (c) => accounts.find((a) => a.code === c)?.name ?? "";
	if (data.kind === "trial_balance" || data.kind === "income") {
		const m = {};
		for (const g of gl) {
			const k = g.account_code;
			m[k] ??= {
				account: k,
				name: nm(k),
				debit: 0,
				credit: 0
			};
			m[k].debit += n(g.debit) * (n(g.fx_rate) || 1);
			m[k].credit += n(g.credit) * (n(g.fx_rate) || 1);
		}
		let rows = Object.values(m).map((x) => ({
			...x,
			debit: r2(x.debit),
			credit: r2(x.credit),
			balance: r2(x.debit - x.credit)
		})).sort((a, b) => String(a.account).localeCompare(String(b.account)));
		if (data.kind === "income") rows = rows.filter((x) => /^[45]/.test(String(x.account)));
		return {
			columns: [
				"account",
				"name",
				"debit",
				"credit",
				"balance"
			],
			rows
		};
	}
	if (data.kind === "budget_vs_actual") return {
		columns: [
			"cost_code",
			"name",
			"budget",
			"actual",
			"variance",
			"pct_used"
		],
		rows: must(await sb.from("fin_budgets").select("*").eq("project_id", p)).map((b) => {
			const bud = n(b.original_budget) + n(b.approved_changes) + n(b.transfers);
			const act = gl.filter((g) => g.cost_code === b.cost_code && String(g.account_code).startsWith("5")).reduce((a, g) => a + n(g.base_amount), 0);
			return {
				cost_code: b.cost_code,
				name: b.name,
				budget: r2(bud),
				actual: r2(act),
				variance: r2(bud - act),
				pct_used: bud ? r2(act / bud * 100) : 0
			};
		})
	};
	if (data.kind === "retention") {
		const C = must(await sb.from("fin_payment_certificates").select("*").eq("project_id", p).in("status", ["approved", "paid"]));
		const m = {};
		for (const c of C) {
			m[c.contractor] ??= {
				contractor: c.contractor,
				certificates: 0,
				retention_held: 0
			};
			m[c.contractor].certificates++;
			m[c.contractor].retention_held = Math.max(m[c.contractor].retention_held, n(c.retention_amount));
		}
		return {
			columns: [
				"contractor",
				"certificates",
				"retention_held"
			],
			rows: Object.values(m)
		};
	}
	const dir = data.kind === "aged_ap" ? "payable" : "receivable";
	const I = must(await sb.from("fin_invoices").select("*").eq("project_id", p).eq("direction", dir).in("status", ["approved", "partially_paid"]));
	const today = Date.now();
	const m = {};
	for (const i of I) {
		const days = Math.floor((today - new Date(i.due_date ?? i.invoice_date).getTime()) / 864e5);
		const o = (n(i.total_amount) - n(i.paid_amount)) * (n(i.fx_rate) || 1);
		m[i.party] ??= {
			party: i.party,
			current: 0,
			d30: 0,
			d60: 0,
			d90: 0,
			total: 0
		};
		const b = days <= 0 ? "current" : days <= 30 ? "d30" : days <= 60 ? "d60" : "d90";
		m[i.party][b] += o;
		m[i.party].total += o;
	}
	return {
		columns: [
			"party",
			"current",
			"d30",
			"d60",
			"d90",
			"total"
		],
		rows: Object.values(m).map((x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === "number" ? r2(v) : v])))
	};
});
var runErpSync = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	connectionId: stringType().uuid()
}).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const c = must(await sb.from("fin_erp_connections").select("*").eq("id", data.connectionId).single());
	const since = c.last_sync_at ?? "1970-01-01";
	const entities = String(c.entities ?? "journals").split(",").map((s) => s.trim());
	const payload = {
		system: c.system,
		project_id: data.projectId,
		generated_at: (/* @__PURE__ */ new Date()).toISOString(),
		since
	};
	let records = 0;
	if (entities.includes("journals")) {
		payload.journals = must(await sb.from("fin_journal_entries").select("txn_no,txn_date,account_code,cost_code,wbs,debit,credit,currency,fx_rate,description,status").eq("project_id", data.projectId).eq("status", "posted").gt("posted_at", since));
		records += payload.journals.length;
	}
	if (entities.includes("invoices")) {
		payload.invoices = must(await sb.from("fin_invoices").select("invoice_no,direction,party,po_number,invoice_date,due_date,currency,net_amount,tax_amount,total_amount,paid_amount,status").eq("project_id", data.projectId).gt("updated_at", since));
		records += payload.invoices.length;
	}
	if (entities.includes("budgets")) {
		payload.budgets = must(await sb.from("fin_budgets").select("cost_code,name,original_budget,approved_changes,transfers,currency,status").eq("project_id", data.projectId));
		records += payload.budgets.length;
	}
	let status = "exported", message = `Export package created with ${records} records`;
	if (c.endpoint && /^https:\/\//.test(c.endpoint)) try {
		const r = await fetch(c.endpoint, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(payload)
		});
		status = r.ok ? "success" : "failed";
		message = r.ok ? `Pushed ${records} records to ${c.endpoint}` : `Endpoint returned ${r.status}`;
	} catch (e) {
		status = "failed";
		message = `Endpoint unreachable: ${e.message}`;
	}
	must(await sb.from("fin_erp_sync_log").insert({
		project_id: data.projectId,
		connection_id: c.id,
		entity: entities.join(","),
		records,
		status,
		message,
		created_by: context.userId
	}));
	must(await sb.from("fin_erp_connections").update({
		last_sync_at: (/* @__PURE__ */ new Date()).toISOString(),
		status: status === "failed" ? "error" : "connected"
	}).eq("id", c.id));
	return {
		status,
		message,
		records,
		payload
	};
});
var seedChartOfAccounts = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const std = [
		[
			"1000",
			"Bank / Cash",
			"asset"
		],
		[
			"1200",
			"Accounts Receivable",
			"asset"
		],
		[
			"1300",
			"Advance Payments Paid",
			"asset"
		],
		[
			"2000",
			"Accounts Payable",
			"liability"
		],
		[
			"2100",
			"Retention Payable",
			"liability"
		],
		[
			"2200",
			"Advance Received from Client",
			"liability"
		],
		[
			"2300",
			"VAT / Tax Payable",
			"liability"
		],
		[
			"2400",
			"Accrued Costs",
			"liability"
		],
		[
			"3000",
			"Project Equity",
			"equity"
		],
		[
			"4000",
			"Contract Revenue",
			"revenue"
		],
		[
			"4100",
			"Variation Revenue",
			"revenue"
		],
		[
			"5000",
			"Direct Construction Cost",
			"expense"
		],
		[
			"5100",
			"Labour",
			"expense"
		],
		[
			"5200",
			"Materials",
			"expense"
		],
		[
			"5300",
			"Plant & Equipment",
			"expense"
		],
		[
			"5400",
			"Subcontractors",
			"expense"
		],
		[
			"5500",
			"Site Overheads",
			"expense"
		],
		[
			"5600",
			"Preliminaries",
			"expense"
		]
	];
	const existing = must(await sb.from("fin_accounts").select("code").eq("project_id", data.projectId)).map((a) => a.code);
	const rows = std.filter(([c]) => !existing.includes(c)).map(([code, name, account_type]) => ({
		project_id: data.projectId,
		code,
		name,
		account_type,
		created_by: context.userId
	}));
	if (rows.length) must(await sb.from("fin_accounts").insert(rows));
	return { added: rows.length };
});
var askFinanceAi = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	question: stringType().min(2).max(2e3)
}).parse(d)).handler(async ({ data, context }) => {
	const sb = L(context.supabase);
	const p = data.projectId;
	const [B, I, C, F, CF] = await Promise.all([
		"fin_budgets",
		"fin_invoices",
		"fin_payment_certificates",
		"fin_forecasts",
		"fin_cashflow"
	].map(async (t) => must(await sb.from(t).select("*").eq("project_id", p).limit(200))));
	const gl = await ledger(sb, p);
	const ctx = JSON.stringify({
		budgets: B.map((b) => ({
			code: b.cost_code,
			name: b.name,
			budget: n(b.original_budget) + n(b.approved_changes) + n(b.transfers),
			status: b.status
		})),
		invoices: I.map((i) => ({
			no: i.invoice_no,
			dir: i.direction,
			party: i.party,
			total: i.total_amount,
			paid: i.paid_amount,
			due: i.due_date,
			status: i.status,
			match: i.match_status
		})),
		certificates: C.map((c) => ({
			no: c.cert_no,
			contractor: c.contractor,
			net: c.net_payable,
			status: c.status
		})),
		forecasts: F.slice(0, 40),
		cashflow: CF.slice(0, 60),
		ledger_lines: gl.length
	}).slice(0, 6e4);
	const apiKey = process.env["LOVABLE_API_KEY"];
	if (!apiKey) throw new Error("AI is not configured");
	const resp = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"Lovable-API-Key": apiKey,
			Authorization: `Bearer ${apiKey}`,
			"X-Lovable-AIG-SDK": "fetch"
		},
		body: JSON.stringify({
			model: "openai/gpt-6-astra",
			stream: true,
			store: false,
			reasoning: { effort: "low" },
			instructions: "You are ETCONX Finance AI, a construction project financial controller. Use ONLY the provided data. Give concise analysis (under 350 words): cost overrun risks, cash flow risks, variance drivers, anomalies/duplicate invoices, recommended actions. Use markdown bullets and cite cost codes/invoice numbers.",
			input: [{
				role: "user",
				content: `Project finance data:\n${ctx}\n\nQuestion: ${data.question}`
			}]
		})
	});
	if (resp.status === 429) throw new Error("AI rate limit reached. Try again shortly.");
	if (resp.status === 402) throw new Error("AI credits exhausted. Add credits in workspace settings.");
	if (!resp.ok || !resp.body) throw new Error(`AI error ${resp.status}`);
	const reader = resp.body.getReader();
	const dec = new TextDecoder();
	let buf = "", answer = "";
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		buf += dec.decode(value, { stream: true });
		const lines = buf.split("\n");
		buf = lines.pop() ?? "";
		for (const l of lines) {
			if (!l.startsWith("data:")) continue;
			const d = l.slice(5).trim();
			if (!d || d === "[DONE]") continue;
			try {
				const ev = JSON.parse(d);
				if (ev.type === "response.output_text.delta") answer += ev.delta ?? "";
			} catch {}
		}
	}
	return { answer: answer || "(no answer)" };
});
var s = (v) => v == null ? "" : String(v);
var money = (v) => Number(v ?? 0).toLocaleString(void 0, { maximumFractionDigits: 2 });
var PAGE = 25;
function toCsv(rows, cols) {
	const esc = (v) => `"${s(typeof v === "object" && v ? JSON.stringify(v) : v).replace(/"/g, "\"\"")}"`;
	return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
}
function download(name, text, type = "text/csv") {
	const a = document.createElement("a");
	a.href = URL.createObjectURL(new Blob([text], { type }));
	a.download = name;
	a.click();
}
function printTable(title, cols, rows) {
	const w = window.open("", "_blank");
	if (!w) return;
	w.document.write(`<html><head><title>${title}</title><style>body{font-family:sans-serif;font-size:12px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:4px;text-align:left}</style></head><body><h2>${title}</h2><p>Generated ${(/* @__PURE__ */ new Date()).toLocaleString()}</p><table><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr>${rows.map((r) => `<tr>${cols.map((c) => `<td>${s(r[c])}</td>`).join("")}</tr>`).join("")}</table></body></html>`);
	w.document.close();
	w.print();
}
var statusColor = (st) => [
	"posted",
	"approved",
	"paid",
	"matched",
	"closed",
	"filed",
	"connected",
	"success",
	"certified"
].includes(st) ? "default" : [
	"rejected",
	"exception",
	"reversed",
	"error",
	"failed"
].includes(st) ? "destructive" : "secondary";
function useRows(table, projectId) {
	const fn = useServerFn(listFinRows);
	return useQuery({
		queryKey: [
			"fin",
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
function Register({ table, projectId, title, fields, readOnly, rowActions, extra, filter }) {
	const { data = [], isLoading } = useRows(table, projectId);
	const qc = useQueryClient();
	const inv = () => qc.invalidateQueries({ queryKey: ["fin"] });
	const upsert = useServerFn(upsertFinRow), del = useServerFn(deleteFinRow), tr = useServerFn(finTransition);
	const [q, setQ] = (0, import_react.useState)("");
	const [st, setSt] = (0, import_react.useState)("");
	const [sort, setSort] = (0, import_react.useState)("");
	const [desc, setDesc] = (0, import_react.useState)(false);
	const [page, setPage] = (0, import_react.useState)(0);
	const [edit, setEdit] = (0, import_react.useState)(null);
	const statuses = [...new Set(data.map((r) => s(r.status)).filter(Boolean))];
	const rows = (0, import_react.useMemo)(() => {
		let r = data.filter((x) => filter ? filter(x) : true).filter((x) => !st || x.status === st).filter((x) => !q || JSON.stringify(x).toLowerCase().includes(q.toLowerCase()));
		if (sort) r = [...r].sort((a, b) => (desc ? -1 : 1) * s(a[sort]).localeCompare(s(b[sort]), void 0, { numeric: true }));
		return r;
	}, [
		data,
		q,
		st,
		sort,
		desc,
		filter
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
	const act = useMutation({
		mutationFn: (v) => tr({ data: {
			table,
			projectId,
			...v
		} }),
		onSuccess: (r) => {
			toast.success(r.message);
			inv();
		},
		onError: (e) => toast.error(e.message)
	});
	const cols = fields.filter((f) => f.table !== false);
	const actions = FIN_ACTIONS[table] ?? [];
	const pageRows = rows.slice(page * PAGE, page * PAGE + PAGE);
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
						onChange: (e) => {
							setQ(e.target.value);
							setPage(0);
						},
						className: "h-8 w-44"
					}),
					statuses.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "h-8 rounded-md border border-input bg-background px-2 text-sm",
						value: st,
						onChange: (e) => setSt(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "All statuses"
						}), statuses.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: x }, x))]
					}),
					extra,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => download(`${table}.csv`, toCsv(rows, [
							"id",
							...fields.map((f) => f.key),
							"status",
							"created_at"
						])),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 h-3.5 w-3.5" }), "CSV"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => printTable(title, cols.map((c) => c.key), rows),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "mr-1 h-3.5 w-3.5" }), "PDF"]
					}),
					!readOnly && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						onClick: () => setEdit(Object.fromEntries(fields.map((f) => [f.key, f.type === "bool" ? true : f.options?.[0] ?? ""]))),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-3.5 w-3.5" }), "New"]
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "overflow-x-auto",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-b border-border text-left text-xs text-muted-foreground",
					children: [
						cols.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
							className: "cursor-pointer whitespace-nowrap p-2",
							onClick: () => {
								setDesc(sort === f.key ? !desc : false);
								setSort(f.key);
							},
							children: [f.label, sort === f.key ? desc ? " ↓" : " ↑" : ""]
						}, f.key)),
						data.some((r) => r.status) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "p-2",
							children: "Status"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "p-2" })
					]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [
					pageRows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-border/50",
						children: [
							cols.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "max-w-52 truncate p-2",
								children: f.type === "number" ? money(r[f.key]) : f.type === "bool" ? r[f.key] ? "Yes" : "No" : s(r[f.key]) || "—"
							}, f.key)),
							data.some((x) => x.status) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "p-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: statusColor(s(r.status)),
									children: s(r.status) || "—"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "whitespace-nowrap p-2 text-right",
								children: [
									actions.filter((a) => a.from.includes(s(r.status))).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										className: "mr-1 h-7 px-2 text-xs capitalize",
										disabled: act.isPending,
										onClick: () => {
											if (a.action === "pay" && table === "fin_invoices") {
												const v = prompt("Payment amount (blank = full outstanding)");
												if (v === null) return;
												act.mutate({
													id: s(r.id),
													action: a.action,
													amount: v ? Number(v) : void 0
												});
											} else if ([
												"reverse",
												"reject",
												"close"
											].includes(a.action) && !confirm(`Confirm ${a.action}?`)) return;
											else act.mutate({
												id: s(r.id),
												action: a.action
											});
										},
										children: a.action
									}, a.action)),
									rowActions?.(r),
									!readOnly && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										className: "h-7 w-7",
										onClick: () => setEdit(r),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-3.5 w-3.5" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										className: "h-7 w-7",
										onClick: () => confirm("Delete this record?") && remove.mutate(s(r.id)),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
									})] })
								]
							})
						]
					}, s(r.id))),
					!isLoading && rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: cols.length + 2,
						className: "p-6 text-center text-muted-foreground",
						children: "No records yet."
					}) }),
					isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: cols.length + 2,
						className: "p-6 text-center text-muted-foreground",
						children: "Loading…"
					}) })
				] })]
			}), rows.length > PAGE && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex items-center justify-end gap-2 text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						disabled: page === 0,
						onClick: () => setPage(page - 1),
						children: "Prev"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						"Page ",
						page + 1,
						" / ",
						Math.ceil(rows.length / PAGE)
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						disabled: (page + 1) * PAGE >= rows.length,
						onClick: () => setPage(page + 1),
						children: "Next"
					})
				]
			})]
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
						for (const f of fields) if (f.type === "number" && s(row[f.key]) !== "") {
							const v = Number(row[f.key]);
							if (Number.isNaN(v)) return toast.error(`${f.label} must be a number`);
							row[f.key] = v;
						}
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
						}) : f.type === "select" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "h-9 w-full rounded-md border border-input bg-background px-2 text-sm",
							value: s(edit[f.key]),
							onChange: (e) => setEdit({
								...edit,
								[f.key]: e.target.value
							}),
							children: f.options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: o }, o))
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: f.type === "date" ? "date" : f.type === "number" ? "number" : "text",
							step: "any",
							value: s(edit[f.key]),
							onChange: (e) => setEdit({
								...edit,
								[f.key]: e.target.value
							})
						})]
					}, f.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sm:col-span-2 flex justify-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "ghost",
							onClick: () => setEdit(null),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							disabled: save.isPending,
							children: "Save"
						})]
					})]
				})]
			})
		})
	] });
}
var CUR = [
	"USD",
	"EUR",
	"GBP",
	"ETB",
	"KES",
	"NGN",
	"ZAR",
	"XOF",
	"EGP",
	"MAD",
	"GHS",
	"TZS",
	"UGX",
	"RWF",
	"AED",
	"SAR",
	"CNY",
	"INR"
];
function Kpi({ label, value, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-border bg-card/40 p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: `mt-1 font-display text-xl font-bold ${tone === "bad" ? "text-destructive" : tone === "warn" ? "text-primary" : ""}`,
			children: value
		})]
	});
}
function CommandCenter({ projectId }) {
	const fn = useServerFn(finSummary);
	const { data: d, refetch, isFetching } = useQuery({
		queryKey: [
			"fin",
			"summary",
			projectId
		],
		queryFn: () => fn({ data: { projectId } })
	});
	if (!d) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted-foreground",
		children: "Loading…"
	});
	const max = Math.max(1, ...d.cashSeries.flatMap((c) => [
		Number(c.inPlan),
		Number(c.outPlan),
		Number(c.inAct),
		Number(c.outAct)
	]));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "outline",
					onClick: () => refetch(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `mr-1 h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}` }), "Refresh"]
				})
			}),
			d.alerts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-semibold",
					children: "Financial compliance alerts"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "ml-4 list-disc",
					children: d.alerts.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: a }, a))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Total budget",
						value: money(d.totalBudget)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Approved budget",
						value: money(d.approvedBudget)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Committed (POs)",
						value: money(d.committed)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Actual cost",
						value: money(d.actual)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Forecast EAC",
						value: money(d.eac)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Budget variance",
						value: money(d.variance),
						tone: d.variance < 0 ? "bad" : "ok"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Accounts payable",
						value: money(d.ap)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Accounts receivable",
						value: money(d.ar)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Cash position",
						value: money(d.cash),
						tone: d.cash < 0 ? "bad" : "ok"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Pending invoices",
						value: String(d.pendingInvoices)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Pending certificates",
						value: String(d.pendingCerts)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Retention balance",
						value: money(d.retention)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Advance balance",
						value: money(d.advance)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Tax liability",
						value: money(d.taxLiability)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Profit / margin",
						value: `${money(d.profit)} · ${d.margin}%`,
						tone: d.profit < 0 ? "bad" : "ok"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Cost overrun risk",
						value: d.overrunRisk,
						tone: d.overrunRisk === "high" ? "bad" : d.overrunRisk === "medium" ? "warn" : "ok"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "Cash flow risk",
						value: d.cashRisk,
						tone: d.cashRisk === "high" ? "bad" : d.cashRisk === "medium" ? "warn" : "ok"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						label: "ERP connections",
						value: d.erp.length ? d.erp.map((e) => `${s(e.name)}: ${s(e.status)}`).join(", ") : "none"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Cash flow — planned vs actual"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [d.cashSeries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Add cash flow lines or record payments to see the curve."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex h-48 items-end gap-3 overflow-x-auto",
				children: d.cashSeries.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col items-center gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-40 items-end gap-0.5",
						children: [
							"inPlan",
							"inAct",
							"outPlan",
							"outAct"
						].map((k, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							title: `${k}: ${money(c[k])}`,
							className: `w-3 rounded-t ${i < 2 ? "bg-primary" : "bg-destructive"} ${i % 2 === 0 ? "opacity-40" : ""}`,
							style: { height: `${Number(c[k]) / max * 100}%` }
						}, k))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] text-muted-foreground",
						children: s(c.month)
					})]
				}, s(c.month)))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-muted-foreground",
				children: "Light = planned, solid = actual. Gold = inflow, red = outflow."
			})] })] })
		]
	});
}
function Reports({ projectId }) {
	const fn = useServerFn(financialReport);
	const [kind, setKind] = (0, import_react.useState)("trial_balance");
	const m = useMutation({
		mutationFn: () => fn({ data: {
			projectId,
			kind
		} }),
		onError: (e) => toast.error(e.message)
	});
	const r = m.data;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
		className: "flex flex-row flex-wrap items-center gap-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "mr-auto text-base",
				children: "Financial reports"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
				className: "h-8 rounded-md border border-input bg-background px-2 text-sm",
				value: kind,
				onChange: (e) => setKind(e.target.value),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "trial_balance",
						children: "Trial balance"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "income",
						children: "Project income statement"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "budget_vs_actual",
						children: "Budget vs actual"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "aged_ap",
						children: "Aged payables"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "aged_ar",
						children: "Aged receivables"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "retention",
						children: "Retention register"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				onClick: () => m.mutate(),
				disabled: m.isPending,
				children: "Run"
			}),
			r && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: "outline",
				onClick: () => download(`${kind}.csv`, toCsv(r.rows, r.columns)),
				children: "CSV"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: "outline",
				onClick: () => printTable(kind, r.columns, r.rows),
				children: "PDF"
			})] })
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
		className: "overflow-x-auto",
		children: !r ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Choose a report and click Run. Reports use posted ledger entries only."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "w-full text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
				className: "border-b text-left text-xs text-muted-foreground",
				children: r.columns.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					className: "p-2",
					children: c
				}, c))
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [r.rows.map((x, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
				className: "border-b border-border/50",
				children: r.columns.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
					className: "p-2",
					children: typeof x[c] === "number" ? money(x[c]) : s(x[c])
				}, c))
			}, i)), r.rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
				className: "p-4 text-muted-foreground",
				colSpan: r.columns.length,
				children: "No data."
			}) })] })]
		})
	})] });
}
function FinancePage() {
	const lp = useServerFn(listProjects);
	const { data: projects = [] } = useQuery({
		queryKey: ["projects-list"],
		queryFn: () => lp()
	});
	const [projectId, setProjectId] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!projectId && projects.length) setProjectId(s(projects[0].id));
	}, [projects, projectId]);
	const qc = useQueryClient();
	const inv = () => qc.invalidateQueries({ queryKey: ["fin"] });
	const seed = useServerFn(seedChartOfAccounts), gen = useServerFn(generateForecast), tax = useServerFn(computeTaxFiling), conv = useServerFn(convertCurrency), erp = useServerFn(runErpSync), ai = useServerFn(askFinanceAi);
	const run = (p, ok) => p.then(() => {
		toast.success(ok);
		inv();
	}).catch((e) => toast.error(e.message));
	const [fx, setFx] = (0, import_react.useState)({
		from: "USD",
		to: "ETB",
		amount: "1000"
	});
	const [fxRes, setFxRes] = (0, import_react.useState)("");
	const [taxP, setTaxP] = (0, import_react.useState)({
		start: "",
		end: ""
	});
	const [question, setQuestion] = (0, import_react.useState)("");
	const askM = useMutation({
		mutationFn: (q) => ai({ data: {
			projectId,
			question: q
		} }),
		onError: (e) => toast.error(e.message)
	});
	const { data: budgets = [] } = useRows("fin_budgets", projectId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashboardShell, {
		title: "ETCONX Finance",
		subtitle: "Construction financial management — accounting, budgets, cash, invoices, certification, tax and ERP.",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex flex-wrap items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/apps",
				className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " All super apps"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "text-sm",
				children: [
					"Project:",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "h-9 rounded-md border border-input bg-background px-2 text-sm",
						value: projectId,
						onChange: (e) => setProjectId(e.target.value),
						children: [projects.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "No projects — create one in ETCONX Projects"
						}), projects.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: s(p.id),
							children: [
								s(p.name),
								" ",
								p.country ? `· ${s(p.country)}` : ""
							]
						}, s(p.id)))]
					})
				]
			})]
		}), !projectId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Create a project in ETCONX Projects first, then return here."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
			defaultValue: "command",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsList, {
					className: "mb-4 flex h-auto flex-wrap justify-start",
					children: [
						["command", "Command Center"],
						["accounting", "Project Accounting"],
						["budget", "Budgets"],
						["forecast", "Cost Forecasting"],
						["cash", "Cash Flow"],
						["invoices", "Invoices"],
						["certs", "Payment Certification"],
						["reports", "Financial Reporting"],
						["fx", "Multi-Currency"],
						["tax", "Tax Compliance"],
						["erp", "ERP Integration"],
						["audit", "Audit Trail"],
						["ai", "AI Finance"]
					].map(([v, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
						value: v,
						children: l
					}, v))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "command",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommandCenter, { projectId })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "accounting",
					className: "space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
							table: "fin_accounts",
							projectId,
							title: "Chart of accounts",
							extra: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => run(seed({ data: { projectId } }), "Standard accounts added"),
								children: "Load standard chart"
							}),
							fields: [
								{
									key: "code",
									label: "Code",
									required: true
								},
								{
									key: "name",
									label: "Name",
									required: true
								},
								{
									key: "account_type",
									label: "Type",
									type: "select",
									options: [
										"expense",
										"revenue",
										"asset",
										"liability",
										"equity"
									]
								},
								{
									key: "cost_code",
									label: "Cost code"
								},
								{
									key: "cost_center",
									label: "Cost center"
								},
								{
									key: "category",
									label: "Category"
								},
								{
									key: "wbs",
									label: "WBS"
								},
								{
									key: "work_package",
									label: "Work package",
									table: false
								},
								{
									key: "active",
									label: "Active",
									type: "bool"
								}
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
							table: "fin_periods",
							projectId,
							title: "Financial periods (month-end / year-end close)",
							fields: [
								{
									key: "name",
									label: "Name",
									required: true
								},
								{
									key: "start_date",
									label: "Start",
									type: "date",
									required: true
								},
								{
									key: "end_date",
									label: "End",
									type: "date",
									required: true
								},
								{
									key: "fiscal_year",
									label: "Fiscal year",
									type: "number"
								}
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
							table: "fin_journal_entries",
							projectId,
							title: "General ledger — journal entries",
							fields: [
								{
									key: "txn_no",
									label: "Txn ID",
									table: true
								},
								{
									key: "txn_date",
									label: "Date",
									type: "date",
									required: true
								},
								{
									key: "txn_type",
									label: "Type",
									type: "select",
									options: [
										"actual",
										"accrual",
										"commitment",
										"adjustment",
										"retention",
										"advance",
										"advance_recovery",
										"variation",
										"reclassification"
									]
								},
								{
									key: "ledger",
									label: "Ledger",
									type: "select",
									options: [
										"GL",
										"AP",
										"AR"
									]
								},
								{
									key: "account_code",
									label: "Account",
									required: true
								},
								{
									key: "cost_code",
									label: "Cost code"
								},
								{
									key: "wbs",
									label: "WBS"
								},
								{
									key: "contract_ref",
									label: "Contract",
									table: false
								},
								{
									key: "party",
									label: "Supplier / client"
								},
								{
									key: "debit",
									label: "Debit",
									type: "number"
								},
								{
									key: "credit",
									label: "Credit",
									type: "number"
								},
								{
									key: "currency",
									label: "Currency",
									type: "select",
									options: CUR
								},
								{
									key: "fx_rate",
									label: "FX rate to base",
									type: "number",
									table: false
								},
								{
									key: "tax",
									label: "Tax",
									type: "number",
									table: false
								},
								{
									key: "description",
									label: "Description",
									type: "textarea"
								}
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "budget",
					className: "space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
							table: "fin_budgets",
							projectId,
							title: "Budget lines",
							fields: [
								{
									key: "cost_code",
									label: "Cost code",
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
									key: "wbs",
									label: "WBS"
								},
								{
									key: "original_budget",
									label: "Original",
									type: "number"
								},
								{
									key: "approved_changes",
									label: "Approved changes",
									type: "number"
								},
								{
									key: "transfers",
									label: "Transfers",
									type: "number"
								},
								{
									key: "contingency",
									label: "Contingency",
									type: "number"
								},
								{
									key: "currency",
									label: "Currency",
									type: "select",
									options: CUR
								},
								{
									key: "version",
									label: "Version",
									type: "number",
									table: false
								},
								{
									key: "notes",
									label: "Notes",
									type: "textarea",
									table: false
								}
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "pt-4 text-xs text-muted-foreground",
							children: ["Budget IDs for transfers: ", budgets.map((b) => `${s(b.cost_code)} = ${s(b.id)}`).join(" · ") || "none yet"]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
							table: "fin_budget_transfers",
							projectId,
							title: "Budget transfers (approval moves funds between lines)",
							fields: [
								{
									key: "from_budget_id",
									label: "From budget ID"
								},
								{
									key: "to_budget_id",
									label: "To budget ID"
								},
								{
									key: "amount",
									label: "Amount",
									type: "number",
									required: true
								},
								{
									key: "reason",
									label: "Reason",
									type: "textarea"
								}
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "forecast",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
						table: "fin_forecasts",
						projectId,
						title: "Cost forecasts (EAC / ETC / VAC)",
						extra: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => run(gen({ data: { projectId } }), "Forecast generated from ledger + CPI"),
							children: "Generate from actuals"
						}),
						fields: [
							{
								key: "forecast_date",
								label: "Date",
								type: "date"
							},
							{
								key: "cost_code",
								label: "Cost code"
							},
							{
								key: "method",
								label: "Method",
								type: "select",
								options: [
									"manual",
									"cpi",
									"cpi_spi",
									"bottom_up"
								]
							},
							{
								key: "bac",
								label: "BAC",
								type: "number"
							},
							{
								key: "actual_to_date",
								label: "Actual",
								type: "number"
							},
							{
								key: "etc",
								label: "ETC",
								type: "number"
							},
							{
								key: "eac",
								label: "EAC",
								type: "number"
							},
							{
								key: "vac",
								label: "VAC",
								type: "number"
							},
							{
								key: "confidence",
								label: "Confidence",
								type: "select",
								options: [
									"high",
									"medium",
									"low"
								]
							},
							{
								key: "notes",
								label: "Notes",
								type: "textarea",
								table: false
							}
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "cash",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
						table: "fin_cashflow",
						projectId,
						title: "Cash flow plan & actuals",
						fields: [
							{
								key: "period_month",
								label: "Month",
								type: "date",
								required: true
							},
							{
								key: "flow_type",
								label: "Flow",
								type: "select",
								options: ["outflow", "inflow"]
							},
							{
								key: "category",
								label: "Category"
							},
							{
								key: "planned",
								label: "Planned",
								type: "number"
							},
							{
								key: "forecast",
								label: "Forecast",
								type: "number"
							},
							{
								key: "actual",
								label: "Actual",
								type: "number"
							},
							{
								key: "currency",
								label: "Currency",
								type: "select",
								options: CUR
							},
							{
								key: "source",
								label: "Source",
								table: true
							}
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "invoices",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
						table: "fin_invoices",
						projectId,
						title: "Invoices — receive → verify → 3-way match → approve → pay",
						fields: [
							{
								key: "invoice_no",
								label: "Invoice #",
								required: true
							},
							{
								key: "direction",
								label: "Direction",
								type: "select",
								options: ["payable", "receivable"]
							},
							{
								key: "party",
								label: "Supplier / client",
								required: true
							},
							{
								key: "po_number",
								label: "PO #"
							},
							{
								key: "contract_ref",
								label: "Contract",
								table: false
							},
							{
								key: "cost_code",
								label: "Cost code",
								table: false
							},
							{
								key: "account_code",
								label: "Account",
								table: false
							},
							{
								key: "invoice_date",
								label: "Date",
								type: "date"
							},
							{
								key: "due_date",
								label: "Due",
								type: "date"
							},
							{
								key: "currency",
								label: "Currency",
								type: "select",
								options: CUR
							},
							{
								key: "fx_rate",
								label: "FX rate",
								type: "number",
								table: false
							},
							{
								key: "net_amount",
								label: "Net",
								type: "number"
							},
							{
								key: "tax_code",
								label: "Tax code",
								table: false
							},
							{
								key: "tax_amount",
								label: "Tax",
								type: "number"
							},
							{
								key: "withholding",
								label: "WHT",
								type: "number",
								table: false
							},
							{
								key: "retention",
								label: "Retention",
								type: "number",
								table: false
							},
							{
								key: "total_amount",
								label: "Total",
								type: "number"
							},
							{
								key: "paid_amount",
								label: "Paid",
								type: "number"
							},
							{
								key: "match_status",
								label: "Match"
							},
							{
								key: "description",
								label: "Description",
								type: "textarea",
								table: false
							}
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "certs",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
						table: "fin_payment_certificates",
						projectId,
						title: "Interim payment certificates — submit → certify → approve (creates payable) → pay",
						fields: [
							{
								key: "cert_no",
								label: "IPC #"
							},
							{
								key: "contractor",
								label: "Contractor",
								required: true
							},
							{
								key: "contract_ref",
								label: "Contract"
							},
							{
								key: "period_end",
								label: "Period end",
								type: "date"
							},
							{
								key: "currency",
								label: "Currency",
								type: "select",
								options: CUR
							},
							{
								key: "gross_work_done",
								label: "Gross work done (cum.)",
								type: "number"
							},
							{
								key: "variations",
								label: "Variations",
								type: "number",
								table: false
							},
							{
								key: "materials_on_site",
								label: "Materials on site",
								type: "number",
								table: false
							},
							{
								key: "previously_certified",
								label: "Previously certified",
								type: "number",
								table: false
							},
							{
								key: "retention_pct",
								label: "Retention %",
								type: "number",
								table: false
							},
							{
								key: "retention_amount",
								label: "Retention",
								type: "number"
							},
							{
								key: "advance_recovery",
								label: "Advance recovery",
								type: "number",
								table: false
							},
							{
								key: "other_deductions",
								label: "Other deductions",
								type: "number",
								table: false
							},
							{
								key: "tax_pct",
								label: "Tax %",
								type: "number",
								table: false
							},
							{
								key: "net_payable",
								label: "Net payable",
								type: "number"
							},
							{
								key: "notes",
								label: "Notes",
								type: "textarea",
								table: false
							}
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "reports",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reports, { projectId })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "fx",
					className: "space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "Currency converter"
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "flex flex-wrap items-end gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: "h-9 rounded-md border border-input bg-background px-2",
								value: fx.from,
								onChange: (e) => setFx({
									...fx,
									from: e.target.value
								}),
								children: CUR.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: c }, c))
							}),
							"→",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: "h-9 rounded-md border border-input bg-background px-2",
								value: fx.to,
								onChange: (e) => setFx({
									...fx,
									to: e.target.value
								}),
								children: CUR.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: c }, c))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "w-32",
								type: "number",
								value: fx.amount,
								onChange: (e) => setFx({
									...fx,
									amount: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								onClick: () => conv({ data: {
									projectId,
									from: fx.from,
									to: fx.to,
									amount: Number(fx.amount)
								} }).then((r) => setFxRes(`${money(r.result)} ${fx.to} @ ${r.rate.toFixed(6)}${r.date ? ` (${r.date})` : ""}`)).catch((e) => toast.error(e.message)),
								children: "Convert"
							}),
							fxRes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-semibold",
								children: fxRes
							})
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
						table: "fin_fx_rates",
						projectId,
						title: "Exchange rates",
						fields: [
							{
								key: "from_currency",
								label: "From",
								type: "select",
								options: CUR
							},
							{
								key: "to_currency",
								label: "To",
								type: "select",
								options: CUR
							},
							{
								key: "rate",
								label: "Rate",
								type: "number",
								required: true
							},
							{
								key: "rate_date",
								label: "Date",
								type: "date"
							},
							{
								key: "source",
								label: "Source"
							}
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "tax",
					className: "space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
						table: "fin_tax_codes",
						projectId,
						title: "Tax codes",
						fields: [
							{
								key: "code",
								label: "Code",
								required: true
							},
							{
								key: "name",
								label: "Name",
								required: true
							},
							{
								key: "tax_type",
								label: "Type",
								type: "select",
								options: [
									"VAT",
									"WHT",
									"GST",
									"Sales tax",
									"Excise",
									"Stamp duty"
								]
							},
							{
								key: "jurisdiction",
								label: "Jurisdiction"
							},
							{
								key: "rate",
								label: "Rate %",
								type: "number"
							},
							{
								key: "active",
								label: "Active",
								type: "bool"
							}
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
						table: "fin_tax_filings",
						projectId,
						title: "Tax returns",
						extra: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "date",
								className: "h-8 w-36",
								value: taxP.start,
								onChange: (e) => setTaxP({
									...taxP,
									start: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "date",
								className: "h-8 w-36",
								value: taxP.end,
								onChange: (e) => setTaxP({
									...taxP,
									end: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								disabled: !taxP.start || !taxP.end,
								onClick: () => run(tax({ data: {
									projectId,
									...taxP
								} }), "Tax return computed from approved invoices"),
								children: "Compute return"
							})
						] }),
						fields: [
							{
								key: "period_start",
								label: "From",
								type: "date",
								required: true
							},
							{
								key: "period_end",
								label: "To",
								type: "date",
								required: true
							},
							{
								key: "jurisdiction",
								label: "Jurisdiction"
							},
							{
								key: "output_tax",
								label: "Output tax",
								type: "number"
							},
							{
								key: "input_tax",
								label: "Input tax",
								type: "number"
							},
							{
								key: "withholding",
								label: "WHT",
								type: "number"
							},
							{
								key: "net_payable",
								label: "Net payable",
								type: "number"
							},
							{
								key: "due_date",
								label: "Due",
								type: "date"
							},
							{
								key: "reference",
								label: "Reference"
							}
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "erp",
					className: "space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
						table: "fin_erp_connections",
						projectId,
						title: "ERP connections",
						rowActions: (r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							className: "mr-1 h-7 px-2 text-xs",
							onClick: () => erp({ data: {
								projectId,
								connectionId: s(r.id)
							} }).then((res) => {
								toast.success(res.message);
								download(`erp-export-${s(r.system)}.json`, JSON.stringify(res.payload, null, 2), "application/json");
								inv();
							}).catch((e) => toast.error(e.message)),
							children: "Sync / export"
						}),
						fields: [
							{
								key: "system",
								label: "System",
								type: "select",
								options: [
									"SAP S/4HANA",
									"Oracle ERP Cloud",
									"Microsoft Dynamics 365",
									"Sage",
									"QuickBooks",
									"Odoo",
									"Custom"
								]
							},
							{
								key: "name",
								label: "Name",
								required: true
							},
							{
								key: "endpoint",
								label: "HTTPS endpoint (optional)"
							},
							{
								key: "entities",
								label: "Entities (journals,invoices,budgets)"
							},
							{
								key: "direction",
								label: "Direction",
								type: "select",
								options: [
									"export",
									"import",
									"bidirectional"
								]
							},
							{
								key: "last_sync_at",
								label: "Last sync"
							}
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
						table: "fin_erp_sync_log",
						projectId,
						title: "Synchronisation log",
						readOnly: true,
						fields: [
							{
								key: "created_at",
								label: "When"
							},
							{
								key: "entity",
								label: "Entities"
							},
							{
								key: "records",
								label: "Records",
								type: "number"
							},
							{
								key: "message",
								label: "Message"
							}
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "audit",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
						table: "fin_audit",
						projectId,
						title: "Finance audit trail",
						readOnly: true,
						fields: [
							{
								key: "created_at",
								label: "When"
							},
							{
								key: "entity",
								label: "Entity"
							},
							{
								key: "action",
								label: "Action"
							},
							{
								key: "record_id",
								label: "Record"
							},
							{
								key: "actor_id",
								label: "User"
							}
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "ai",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
						className: "flex items-center gap-2 text-base",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary" }), "AI Finance Intelligence"]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "flex gap-2",
								onSubmit: (e) => {
									e.preventDefault();
									if (question.trim().length > 1) askM.mutate(question);
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: question,
									onChange: (e) => setQuestion(e.target.value),
									placeholder: "e.g. Where are we at risk of a cost overrun?"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "submit",
									disabled: askM.isPending,
									children: askM.isPending ? "Thinking…" : "Ask"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-1.5",
								children: [
									"Which cost codes are trending over budget?",
									"Predict our cash flow risk for the next 3 months.",
									"Flag possible duplicate or anomalous invoices.",
									"Explain the budget variance drivers."
								].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:text-foreground",
									onClick: () => {
										setQuestion(x);
										askM.mutate(x);
									},
									children: x
								}, x))
							}),
							askM.data && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "whitespace-pre-wrap rounded-lg border border-border bg-background/60 p-4 text-sm",
								children: askM.data.answer
							})
						]
					})] })
				})
			]
		})]
	});
}
//#endregion
export { FinancePage as component };

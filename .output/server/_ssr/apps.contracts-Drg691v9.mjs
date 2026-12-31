import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as DashboardShell } from "./DashboardShell-CPWKc6JD.mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { A as Plus, C as Search, Nt as CircleX, P as PenLine, Pt as CircleCheck, S as Send, T as Scale, Tt as Download, W as LoaderCircle, Zt as ArrowLeft, a as WandSparkles, dt as FolderSearch, g as Sparkles, lt as Gavel, m as Trash2, ot as GitPullRequest, q as Library, rt as Handshake, ut as Gauge, y as ShieldCheck, yt as FilePenLine } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as demoServerFn } from "./demo-fn-BZXVU2-Y.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { a as enumType, c as objectType, d as unknownType, l as recordType, r as booleanType, s as numberType, u as stringType } from "../_libs/zod.mjs";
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
//#region node_modules/.nitro/vite/services/ssr/assets/apps.contracts-Drg691v9.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var requireSupabaseAuth = void 0;
var contractTableSchema = enumType([
	"contracts",
	"contract_clauses",
	"contract_negotiations",
	"contract_signatures",
	"contract_compliance",
	"contract_variations",
	"contract_claims",
	"contract_arbitrations",
	"contract_performance"
]);
var listContractProjects = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
	const { data, error } = await context.supabase.from("projects").select("id, name, code, country, currency, status, delivery_method").order("name");
	if (error) throw error;
	return data ?? [];
});
var getContractsSummary = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { data: rows, error } = await context.supabase.rpc("contracts_project_summary", { _project_id: data.projectId });
	if (error) throw error;
	const r = (Array.isArray(rows) ? rows[0] : rows) ?? {};
	return {
		contracts_total: Number(r.contracts_total ?? 0),
		contracts_executed: Number(r.contracts_executed ?? 0),
		contract_value: Number(r.contract_value ?? 0),
		clauses_count: Number(r.clauses_count ?? 0),
		negotiations_open: Number(r.negotiations_open ?? 0),
		signatures_pending: Number(r.signatures_pending ?? 0),
		compliance_overdue: Number(r.compliance_overdue ?? 0),
		variations_pending: Number(r.variations_pending ?? 0),
		variation_cost: Number(r.variation_cost ?? 0),
		claims_open: Number(r.claims_open ?? 0),
		claims_value: Number(r.claims_value ?? 0),
		arbitrations_open: Number(r.arbitrations_open ?? 0),
		avg_performance: Number(r.avg_performance ?? 0)
	};
});
var listContractRecords = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	table: contractTableSchema,
	contractId: stringType().uuid().optional(),
	limit: numberType().int().positive().max(500).optional()
}).parse(d)).handler(async ({ data, context }) => {
	const base = context.supabase.from(data.table).select("*").eq("project_id", data.projectId).order("created_at", { ascending: false }).limit(data.limit ?? 200);
	const res = data.contractId && data.table !== "contracts" ? await base.eq("contract_id", data.contractId) : await base;
	if (res.error) throw res.error;
	return res.data ?? [];
});
var upsertContractRecord = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	table: contractTableSchema,
	payload: recordType(stringType(), unknownType()),
	id: stringType().uuid().optional(),
	contractId: stringType().uuid().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const payload = {
		...data.payload,
		project_id: data.projectId
	};
	if (data.table !== "contracts" && data.contractId && !payload.contract_id) payload.contract_id = data.contractId;
	if (data.table === "contracts" && !data.id) payload.created_by = context.userId;
	const sb = context.supabase;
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
	if (data.table === "contract_variations" && payload.status === "approved") {
		const cost = Number(payload.cost_impact ?? row?.cost_impact ?? 0);
		const title = String(payload.title ?? row?.title ?? "Contract variation");
		if (cost !== 0) await sb.from("cost_items").insert({
			project_id: data.projectId,
			category: "Contract variations",
			description: `Variation: ${title}`,
			committed: cost,
			forecast: cost,
			actual: 0,
			source_type: "contract_variations",
			source_id: String(row?.id ?? ""),
			created_by: context.userId
		});
		await sb.from("change_orders").insert({
			project_id: data.projectId,
			title: `Variation: ${title}`,
			description: String(payload.description ?? ""),
			cost_delta: cost,
			schedule_delta_days: Number(payload.time_impact_days ?? row?.time_impact_days ?? 0),
			status: "approved",
			created_by: context.userId
		});
	}
	if (data.table === "contract_claims" && !data.id) {
		const amount = Number(payload.amount_claimed ?? 0);
		await sb.from("risks").insert({
			project_id: data.projectId,
			title: `Contract claim: ${String(payload.title ?? "Untitled")}`,
			description: String(payload.description ?? ""),
			category: "Commercial",
			probability: 3,
			impact: amount > 1e6 ? 5 : amount > 1e5 ? 4 : 3,
			status: "open",
			created_by: context.userId
		});
	}
	return row;
});
var deleteContractRecord = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: contractTableSchema,
	id: stringType().uuid()
}).parse(d)).handler(async ({ data, context }) => {
	const { error } = await context.supabase.from(data.table).delete().eq("id", data.id);
	if (error) throw error;
	return { ok: true };
});
var signContract = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ signatureId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const signedAt = (/* @__PURE__ */ new Date()).toISOString();
	const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${data.signatureId}|${context.userId}|${signedAt}`)))).map((b) => b.toString(16).padStart(2, "0")).join("");
	const { data: row, error } = await context.supabase.from("contract_signatures").update({
		signed_at: signedAt,
		status: "approved",
		verification_hash: hash
	}).eq("id", data.signatureId).select("id, contract_id, project_id").single();
	if (error) throw error;
	if (row?.contract_id) {
		const { data: pending } = await context.supabase.from("contract_signatures").select("id").eq("contract_id", row.contract_id).is("signed_at", null);
		if ((pending?.length ?? 0) === 0) await context.supabase.from("contracts").update({ status: "executed" }).eq("id", row.contract_id);
	}
	return {
		ok: true,
		hash,
		signed_at: signedAt
	};
});
var askContractsAi = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	prompt: stringType().min(3).max(4e3),
	persona: enumType([
		"counsel",
		"drafting",
		"claims",
		"compliance"
	]).optional()
}).parse(d)).handler(async ({ data, context }) => {
	const apiKey = process.env["LOVABLE_API_KEY"];
	if (!apiKey) throw new Error("AI gateway not configured");
	const [{ data: project }, summary, { data: contracts }, { data: claims }, { data: compliance }] = await Promise.all([
		context.supabase.from("projects").select("name, country, currency, status, delivery_method, contract_type, budget").eq("id", data.projectId).maybeSingle(),
		context.supabase.rpc("contracts_project_summary", { _project_id: data.projectId }),
		context.supabase.from("contracts").select("title, contract_form, counterparty, value, currency, governing_law, status, risk_level, end_date").eq("project_id", data.projectId).limit(15),
		context.supabase.from("contract_claims").select("title, claim_type, amount_claimed, time_claimed_days, status, entitlement_basis").eq("project_id", data.projectId).limit(15),
		context.supabase.from("contract_compliance").select("obligation, responsible_party, due_date, status, risk_level").eq("project_id", data.projectId).limit(20)
	]);
	const sys = `${{
		counsel: "Act as senior construction counsel. Advise on contractual exposure, governing law, and negotiation strategy.",
		drafting: "Act as a contract drafting specialist. Produce clear, balanced clause language aligned with FIDIC/NEC/JCT/AIA practice for the stated jurisdiction.",
		claims: "Act as a claims and quantum expert. Assess entitlement, causation, quantum and time impact; recommend evidence and next steps.",
		compliance: "Act as a contract compliance officer. Track obligations, flag overdue items and regulatory exposure by jurisdiction."
	}[data.persona ?? "counsel"]}\nYou are embedded in ETCONX Contracts, a global construction contract lifecycle platform. Always cite figures from the provided JSON context. Note jurisdiction and currency sensitivity. Reply in concise markdown bullets. You provide commercial guidance, not formal legal advice.`;
	const ctx = JSON.stringify({
		project,
		summary: Array.isArray(summary.data) ? summary.data[0] : summary.data,
		contracts,
		claims,
		compliance
	}).slice(0, 7e3);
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
				content: sys
			}, {
				role: "user",
				content: `LIVE CONTEXT JSON:\n${ctx}\n\nREQUEST: ${data.prompt}`
			}]
		})
	});
	if (resp.status === 429) throw new Error("AI rate limit reached. Try again shortly.");
	if (resp.status === 402) throw new Error("AI credits exhausted. Add credits in workspace settings.");
	if (!resp.ok) throw new Error(`AI gateway error: ${resp.status}`);
	return { answer: (await resp.json()).choices?.[0]?.message?.content ?? "(no response)" };
});
var MODEL = "google/gemini-3-flash-preview";
async function callGateway(system, user) {
	const apiKey = process.env["LOVABLE_API_KEY"];
	if (!apiKey) throw new Error("AI gateway not configured");
	const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			model: MODEL,
			messages: [{
				role: "system",
				content: system
			}, {
				role: "user",
				content: user
			}]
		})
	});
	if (resp.status === 429) throw new Error("AI rate limit reached. Try again shortly.");
	if (resp.status === 402) throw new Error("AI credits exhausted. Add credits in workspace settings.");
	if (!resp.ok) throw new Error(`AI gateway error: ${resp.status}`);
	return (await resp.json()).choices?.[0]?.message?.content ?? "(no response)";
}
function parseJsonBlock(text, fallback) {
	const match = text.match(/```(?:json)?\s*([\s\S]*?)```/) ?? [null, text];
	try {
		return JSON.parse(String(match[1]).trim());
	} catch {
		const arr = text.match(/[[{][\s\S]*[\]}]/);
		if (arr) try {
			return JSON.parse(arr[0]);
		} catch {
			return fallback;
		}
		return fallback;
	}
}
demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ contractId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const sb = context.supabase;
	const { data: contract, error } = await sb.from("contracts").select("*").eq("id", data.contractId).maybeSingle();
	if (error) throw error;
	const related = await Promise.all([
		"contract_clauses",
		"contract_negotiations",
		"contract_signatures",
		"contract_compliance",
		"contract_variations",
		"contract_claims",
		"contract_arbitrations",
		"contract_performance"
	].map(async (t) => {
		return [t, (await sb.from(t).select("*").eq("contract_id", data.contractId)).data ?? []];
	}));
	return {
		contract,
		related: Object.fromEntries(related)
	};
});
var searchContracts = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	q: stringType().max(200).optional(),
	status: stringType().optional(),
	riskLevel: stringType().optional(),
	contractForm: stringType().optional()
}).parse(d)).handler(async ({ data, context }) => {
	let q = context.supabase.from("contracts").select("*").eq("project_id", data.projectId);
	if (data.status) q = q.eq("status", data.status);
	if (data.riskLevel) q = q.eq("risk_level", data.riskLevel);
	if (data.contractForm) q = q.eq("contract_form", data.contractForm);
	if (data.q) {
		const term = `%${data.q.replace(/[%,]/g, "")}%`;
		q = q.or(`title.ilike.${term},contract_number.ilike.${term},counterparty.ilike.${term},employer.ilike.${term},body.ilike.${term},notes.ilike.${term}`);
	}
	const { data: rows, error } = await q.order("created_at", { ascending: false }).limit(300);
	if (error) throw error;
	return rows ?? [];
});
var transitionContractRecord = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: contractTableSchema,
	id: stringType().uuid(),
	status: stringType().min(2).max(40),
	note: stringType().max(2e3).optional()
}).parse(d)).handler(async ({ data, context }) => {
	const sb = context.supabase;
	const patch = { status: data.status };
	if (data.table === "contract_variations" && data.status === "approved") {
		patch.approved_at = (/* @__PURE__ */ new Date()).toISOString();
		patch.approved_by = context.userId;
	}
	if (data.table === "contract_compliance" && data.status === "approved") patch.completed_at = (/* @__PURE__ */ new Date()).toISOString();
	if (data.note) patch.notes = data.note;
	const r = await sb.from(data.table).update(patch).eq("id", data.id).select().single();
	if (r.error) throw r.error;
	const row = r.data ?? {};
	if (data.table === "contract_variations" && data.status === "approved") {
		const cost = Number(row.cost_impact ?? 0);
		if (cost !== 0) await sb.from("cost_items").insert({
			project_id: String(row.project_id),
			category: "Contract variations",
			description: `Variation: ${String(row.title ?? "")}`,
			committed: cost,
			forecast: cost,
			actual: 0,
			created_by: context.userId
		});
		await sb.from("change_orders").insert({
			project_id: String(row.project_id),
			title: `Variation: ${String(row.title ?? "")}`,
			description: String(row.description ?? ""),
			cost_delta: cost,
			schedule_delta_days: Number(row.time_impact_days ?? 0),
			status: "approved",
			created_by: context.userId
		});
	}
	if (data.table === "contract_claims" && data.status === "rejected") await sb.from("contract_arbitrations").insert({
		project_id: String(row.project_id),
		contract_id: row.contract_id ?? null,
		claim_id: String(row.id),
		case_reference: `DISP-${String(row.claim_number ?? String(row.id).slice(0, 8))}`,
		status: "draft",
		currency: String(row.currency ?? "USD"),
		notes: `Auto-created from rejected claim: ${String(row.title ?? "")}`
	});
	return row;
});
var sendForSignature = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ contractId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { data: sigs, error } = await context.supabase.from("contract_signatures").select("id").eq("contract_id", data.contractId).is("signed_at", null);
	if (error) throw error;
	if ((sigs?.length ?? 0) === 0) throw new Error("Add at least one signatory before sending for signature.");
	await context.supabase.from("contract_signatures").update({ status: "open" }).eq("contract_id", data.contractId).is("signed_at", null);
	await context.supabase.from("contracts").update({ status: "pending_signature" }).eq("id", data.contractId);
	return {
		ok: true,
		sent: sigs?.length ?? 0
	};
});
var rejectSignature = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	signatureId: stringType().uuid(),
	reason: stringType().max(1e3).optional()
}).parse(d)).handler(async ({ data, context }) => {
	const { error } = await context.supabase.from("contract_signatures").update({
		status: "rejected",
		notes: data.reason ?? "Rejected by signatory"
	}).eq("id", data.signatureId);
	if (error) throw error;
	return { ok: true };
});
var getPerformanceScorecards = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const [{ data: kpis }, { data: contracts }] = await Promise.all([context.supabase.from("contract_performance").select("*").eq("project_id", data.projectId).order("period_date", { ascending: false }).limit(500), context.supabase.from("contracts").select("id, title, counterparty, status, value, currency").eq("project_id", data.projectId)]);
	const byContract = /* @__PURE__ */ new Map();
	for (const c of contracts ?? []) byContract.set(c.id, {
		contract_id: c.id,
		title: c.title,
		counterparty: c.counterparty ?? "—",
		weighted: 0,
		weight: 0,
		kpis: 0,
		alerts: []
	});
	for (const k of kpis ?? []) {
		const entry = k.contract_id ? byContract.get(k.contract_id) : void 0;
		if (!entry) continue;
		const w = Number(k.weight ?? 1);
		const score = Number(k.score ?? 0);
		entry.weighted += score * w;
		entry.weight += w;
		entry.kpis += 1;
		if (score < 60) entry.alerts.push(`${k.kpi}: ${score}`);
		if (k.target != null && k.actual != null && Number(k.actual) < Number(k.target) * .8) entry.alerts.push(`${k.kpi} below 80% of target`);
	}
	return {
		scorecards: Array.from(byContract.values()).map((e) => ({
			...e,
			score: e.weight > 0 ? Math.round(e.weighted / e.weight * 10) / 10 : null,
			rating: e.weight === 0 ? "unrated" : e.weighted / e.weight >= 85 ? "excellent" : e.weighted / e.weight >= 70 ? "good" : e.weighted / e.weight >= 55 ? "watch" : "at_risk",
			alerts: Array.from(new Set(e.alerts)).slice(0, 5)
		})).sort((a, b) => (b.score ?? -1) - (a.score ?? -1)),
		kpiCount: kpis?.length ?? 0
	};
});
var generateContractDraft = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	contractId: stringType().uuid().optional(),
	contractForm: stringType().min(2).max(60),
	scope: stringType().min(5).max(4e3),
	parties: stringType().max(500).optional(),
	jurisdiction: stringType().max(120).optional()
}).parse(d)).handler(async ({ data, context }) => {
	const [{ data: project }, { data: clauses }] = await Promise.all([context.supabase.from("projects").select("name, country, currency, delivery_method, budget, start_date, end_date").eq("id", data.projectId).maybeSingle(), context.supabase.from("contract_clauses").select("title, clause_ref, category, standard_text, is_mandatory, risk_level").eq("project_id", data.projectId).limit(40)]);
	const body = await callGateway("You are a senior construction contract drafter. Produce a structured contract document in markdown with numbered articles, schedules and appendices. Use the specified standard form's conventions (FIDIC/NEC/JCT/AIA/EPC/Design-Build/Consultancy/Subcontract/Supply). Include payment terms, time for completion, variations, claims, dispute resolution, LDs, insurance and bonds. Flag any clause conflicts in a final 'Conflict check' section.", JSON.stringify({
		project,
		contract_form: data.contractForm,
		parties: data.parties,
		jurisdiction: data.jurisdiction,
		scope: data.scope,
		clause_library: clauses
	}).slice(0, 9e3));
	if (data.contractId) await context.supabase.from("contracts").update({ body }).eq("id", data.contractId);
	return { body };
});
var suggestClauses = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	contractForm: stringType().max(60).optional(),
	topic: stringType().min(3).max(500),
	persist: booleanType().optional(),
	contractId: stringType().uuid().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const { data: existing } = await context.supabase.from("contract_clauses").select("title, clause_ref, category, standard_text").eq("project_id", data.projectId).limit(60);
	const suggestions = parseJsonBlock(await callGateway("You recommend construction contract clauses. Reply ONLY with a JSON array of objects: {\"title\",\"clause_ref\",\"category\",\"jurisdiction\",\"risk_level\"(low|medium|high|critical),\"is_mandatory\"(bool),\"standard_text\",\"fallback_text\",\"guidance\",\"conflict\"(string or null describing contradiction/duplication with existing clauses)}. Max 6 items.", JSON.stringify({
		contract_form: data.contractForm,
		topic: data.topic,
		existing_clauses: existing
	}).slice(0, 8e3)), []);
	let inserted = 0;
	if (data.persist && suggestions.length) {
		const rows = suggestions.map((s) => ({
			project_id: data.projectId,
			contract_id: data.contractId ?? null,
			title: s.title,
			clause_ref: s.clause_ref ?? null,
			category: s.category ?? null,
			jurisdiction: s.jurisdiction ?? null,
			contract_form: data.contractForm ?? null,
			risk_level: [
				"low",
				"medium",
				"high",
				"critical"
			].includes(String(s.risk_level)) ? s.risk_level : "medium",
			is_mandatory: Boolean(s.is_mandatory),
			standard_text: s.standard_text ?? null,
			fallback_text: s.fallback_text ?? null,
			guidance: s.guidance ?? null,
			created_by: context.userId
		}));
		const { error } = await context.supabase.from("contract_clauses").insert(rows);
		if (error) throw error;
		inserted = rows.length;
	}
	return {
		suggestions,
		inserted
	};
});
var extractObligations = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	contractId: stringType().uuid(),
	persist: booleanType().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const [{ data: contract }, { data: clauses }] = await Promise.all([context.supabase.from("contracts").select("*").eq("id", data.contractId).maybeSingle(), context.supabase.from("contract_clauses").select("title, clause_ref, standard_text").eq("contract_id", data.contractId).limit(60)]);
	if (!contract) throw new Error("Contract not found");
	const obligations = parseJsonBlock(await callGateway("You convert construction contract clauses into trackable compliance obligations. Reply ONLY with a JSON array of {\"obligation\",\"category\"(insurance|bond|permit|notice|reporting|payment|safety|quality|deliverable|other),\"clause_ref\",\"responsible_party\",\"frequency\"(one-off|weekly|monthly|quarterly|annual),\"due_date\"(YYYY-MM-DD or null),\"risk_level\"(low|medium|high|critical)}. Max 15 items. Derive due dates from the contract start/end dates when sensible.", JSON.stringify({
		contract,
		clauses
	}).slice(0, 9e3)), []);
	let inserted = 0;
	if (data.persist && obligations.length) {
		const rows = obligations.map((o) => ({
			project_id: data.projectId,
			contract_id: data.contractId,
			obligation: o.obligation,
			category: o.category ?? null,
			clause_ref: o.clause_ref ?? null,
			responsible_party: o.responsible_party ?? null,
			frequency: o.frequency ?? null,
			due_date: o.due_date && /^\d{4}-\d{2}-\d{2}$/.test(o.due_date) ? o.due_date : null,
			risk_level: [
				"low",
				"medium",
				"high",
				"critical"
			].includes(String(o.risk_level)) ? o.risk_level : "medium",
			status: "open"
		}));
		const { error } = await context.supabase.from("contract_compliance").insert(rows);
		if (error) throw error;
		inserted = rows.length;
	}
	return {
		obligations,
		inserted
	};
});
var AI_TASKS = [
	"negotiation",
	"change_impact",
	"claim_assess",
	"chronology",
	"summarize",
	"performance",
	"risk_review"
];
var runContractAiTask = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	contractId: stringType().uuid().optional(),
	recordId: stringType().uuid().optional(),
	task: enumType(AI_TASKS),
	prompt: stringType().max(3e3).optional()
}).parse(d)).handler(async ({ data, context }) => {
	const sb = context.supabase;
	const scoped = async (p) => (await p).data ?? null;
	const [contract, clauses, negotiations, variations, claims, arbitrations, compliance, performance] = await Promise.all([
		data.contractId ? scoped(sb.from("contracts").select("*").eq("id", data.contractId).maybeSingle()) : Promise.resolve(null),
		scoped(sb.from("contract_clauses").select("title, clause_ref, category, risk_level, standard_text").eq("project_id", data.projectId).limit(30)),
		scoped(sb.from("contract_negotiations").select("*").eq("project_id", data.projectId).limit(30)),
		scoped(sb.from("contract_variations").select("*").eq("project_id", data.projectId).limit(30)),
		scoped(sb.from("contract_claims").select("*").eq("project_id", data.projectId).limit(30)),
		scoped(sb.from("contract_arbitrations").select("*").eq("project_id", data.projectId).limit(20)),
		scoped(sb.from("contract_compliance").select("*").eq("project_id", data.projectId).limit(40)),
		scoped(sb.from("contract_performance").select("*").eq("project_id", data.projectId).limit(60))
	]);
	return { answer: await callGateway(`${{
		negotiation: "You are a negotiation strategist. Compare original vs proposed clause text, summarise the delta, flag commercial/legal risk shifts, identify unfavourable terms and give concrete counter-position language with fallback positions.",
		change_impact: "You are a change-control analyst. For the given variations, assess cost, time, risk and quality impact, list affected contract clauses, BOQ items and milestones, and recommend the workflow stage (technical → commercial → contract → approval).",
		claim_assess: "You are a claims and quantum expert. Assess entitlement, causation, quantum and time impact for each claim, score claim risk 0-100, identify missing evidence and next procedural steps with notice-period warnings.",
		chronology: "You are a dispute analyst. Build a chronological case timeline from the contract, claims and arbitration records, index key evidence, identify the issues in dispute and procedural deadlines.",
		summarize: "You are a contract intelligence engine. Summarise the contract: parties, scope, value, key dates, payment mechanism, LDs, key obligations, top 5 risks, and relationship map to project records.",
		performance: "You are a performance analyst. Assess contractor/consultant/supplier performance against KPIs, flag early-warning indicators and anomalies, predict performance risk and give a management summary.",
		risk_review: "You are senior construction counsel. Review the contract and clause set for high-risk, contradictory, outdated or missing provisions across the stated jurisdiction."
	}[data.task]}\nYou are the AI Contract Intelligence layer of ETCONX Contracts. Cite figures from the JSON context. Note jurisdiction and currency sensitivity. Reply in concise markdown. Commercial guidance only, not formal legal advice.`, `CONTEXT JSON:\n${JSON.stringify({
		contract,
		clauses,
		negotiations,
		variations,
		claims,
		arbitrations,
		compliance,
		performance,
		focus_record_id: data.recordId
	}).slice(0, 9e3)}\n\nREQUEST: ${data.prompt ?? "Run the standard analysis for this task."}`) };
});
var RISK = [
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
var CONTRACT_STATUS = [
	"draft",
	"under_negotiation",
	"pending_signature",
	"executed",
	"suspended",
	"terminated",
	"closed"
];
var FORMS = [
	"FIDIC Red Book",
	"FIDIC Yellow Book",
	"FIDIC Silver Book",
	"NEC4 ECC",
	"JCT",
	"AIA",
	"EPC",
	"Design-Build",
	"Consultancy",
	"Subcontract",
	"Supply",
	"Framework",
	"Bespoke"
];
var sel = (o) => o;
var FIELDS = {
	contracts: [
		{
			key: "title",
			label: "Contract title",
			required: true
		},
		{
			key: "contract_number",
			label: "Contract number"
		},
		{
			key: "contract_form",
			label: "Standard form",
			type: "select",
			options: sel(FORMS)
		},
		{
			key: "contract_type",
			label: "Type (main/sub/consultancy/supply)"
		},
		{
			key: "employer",
			label: "Employer / Client"
		},
		{
			key: "counterparty",
			label: "Counterparty"
		},
		{
			key: "counterparty_country",
			label: "Counterparty country"
		},
		{
			key: "value",
			label: "Contract value",
			type: "number"
		},
		{
			key: "currency",
			label: "Currency (ISO)"
		},
		{
			key: "start_date",
			label: "Commencement",
			type: "date"
		},
		{
			key: "end_date",
			label: "Completion",
			type: "date"
		},
		{
			key: "governing_law",
			label: "Governing law"
		},
		{
			key: "dispute_forum",
			label: "Dispute forum"
		},
		{
			key: "language",
			label: "Language"
		},
		{
			key: "payment_terms",
			label: "Payment terms"
		},
		{
			key: "retention_percent",
			label: "Retention %",
			type: "number"
		},
		{
			key: "liquidated_damages",
			label: "Liquidated damages"
		},
		{
			key: "risk_level",
			label: "Risk level",
			type: "select",
			options: sel(RISK)
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: sel(CONTRACT_STATUS)
		},
		{
			key: "notes",
			label: "Notes",
			type: "textarea"
		},
		{
			key: "body",
			label: "Contract body (markdown)",
			type: "textarea"
		}
	],
	contract_clauses: [
		{
			key: "title",
			label: "Clause title",
			required: true
		},
		{
			key: "clause_ref",
			label: "Clause reference"
		},
		{
			key: "category",
			label: "Category (payment/time/risk/…)"
		},
		{
			key: "contract_form",
			label: "Applies to form",
			type: "select",
			options: sel(FORMS)
		},
		{
			key: "jurisdiction",
			label: "Jurisdiction"
		},
		{
			key: "risk_level",
			label: "Risk level",
			type: "select",
			options: sel(RISK)
		},
		{
			key: "standard_text",
			label: "Standard text",
			type: "textarea"
		},
		{
			key: "fallback_text",
			label: "Fallback text",
			type: "textarea"
		},
		{
			key: "guidance",
			label: "Drafting guidance",
			type: "textarea"
		}
	],
	contract_negotiations: [
		{
			key: "clause_ref",
			label: "Clause reference",
			required: true
		},
		{
			key: "round",
			label: "Round",
			type: "number"
		},
		{
			key: "party",
			label: "Party"
		},
		{
			key: "position",
			label: "Our position",
			type: "textarea"
		},
		{
			key: "proposed_text",
			label: "Original / proposed text",
			type: "textarea"
		},
		{
			key: "counter_text",
			label: "Counter text (redline)",
			type: "textarea"
		},
		{
			key: "risk_level",
			label: "Risk level",
			type: "select",
			options: sel(RISK)
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: sel(WORKFLOW)
		},
		{
			key: "outcome",
			label: "Outcome",
			type: "textarea"
		}
	],
	contract_signatures: [
		{
			key: "signatory_name",
			label: "Signatory name",
			required: true
		},
		{
			key: "signatory_role",
			label: "Role / title"
		},
		{
			key: "organization",
			label: "Organization"
		},
		{
			key: "email",
			label: "Email"
		},
		{
			key: "method",
			label: "Method (e-sign/wet ink)"
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: sel(WORKFLOW)
		},
		{
			key: "notes",
			label: "Notes",
			type: "textarea"
		}
	],
	contract_compliance: [
		{
			key: "obligation",
			label: "Obligation",
			required: true
		},
		{
			key: "category",
			label: "Category (insurance/bond/permit/notice/…)"
		},
		{
			key: "clause_ref",
			label: "Clause reference"
		},
		{
			key: "responsible_party",
			label: "Responsible party"
		},
		{
			key: "frequency",
			label: "Frequency"
		},
		{
			key: "due_date",
			label: "Due date",
			type: "date"
		},
		{
			key: "risk_level",
			label: "Risk level",
			type: "select",
			options: sel(RISK)
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: sel(WORKFLOW)
		},
		{
			key: "evidence_url",
			label: "Evidence URL"
		},
		{
			key: "notes",
			label: "Notes",
			type: "textarea"
		}
	],
	contract_variations: [
		{
			key: "title",
			label: "Change title",
			required: true
		},
		{
			key: "variation_number",
			label: "Variation / CO number"
		},
		{
			key: "clause_ref",
			label: "Affected clause"
		},
		{
			key: "cost_impact",
			label: "Cost impact",
			type: "number"
		},
		{
			key: "time_impact_days",
			label: "Time impact (days)",
			type: "number"
		},
		{
			key: "currency",
			label: "Currency"
		},
		{
			key: "status",
			label: "Workflow stage",
			type: "select",
			options: sel(WORKFLOW)
		},
		{
			key: "description",
			label: "Description & justification",
			type: "textarea"
		}
	],
	contract_claims: [
		{
			key: "title",
			label: "Claim title",
			required: true
		},
		{
			key: "claim_number",
			label: "Claim reference"
		},
		{
			key: "claim_type",
			label: "Type (delay/disruption/variation/EOT/…)"
		},
		{
			key: "claimant",
			label: "Claimant"
		},
		{
			key: "respondent",
			label: "Respondent"
		},
		{
			key: "clause_ref",
			label: "Contract clause"
		},
		{
			key: "notice_date",
			label: "Notice date",
			type: "date"
		},
		{
			key: "submitted_date",
			label: "Submitted",
			type: "date"
		},
		{
			key: "amount_claimed",
			label: "Amount claimed",
			type: "number"
		},
		{
			key: "amount_settled",
			label: "Amount settled",
			type: "number"
		},
		{
			key: "time_claimed_days",
			label: "Time claimed (days)",
			type: "number"
		},
		{
			key: "currency",
			label: "Currency"
		},
		{
			key: "risk_level",
			label: "Risk level",
			type: "select",
			options: sel(RISK)
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: sel(WORKFLOW)
		},
		{
			key: "entitlement_basis",
			label: "Entitlement basis",
			type: "textarea"
		},
		{
			key: "description",
			label: "Cause & narrative",
			type: "textarea"
		},
		{
			key: "resolution",
			label: "Resolution",
			type: "textarea"
		}
	],
	contract_arbitrations: [
		{
			key: "case_reference",
			label: "Case reference",
			required: true
		},
		{
			key: "forum",
			label: "Forum (ICC/LCIA/DAB/…)"
		},
		{
			key: "rules",
			label: "Rules"
		},
		{
			key: "seat",
			label: "Seat / venue"
		},
		{
			key: "tribunal",
			label: "Tribunal"
		},
		{
			key: "filed_date",
			label: "Filed",
			type: "date"
		},
		{
			key: "hearing_date",
			label: "Hearing",
			type: "date"
		},
		{
			key: "award_date",
			label: "Award",
			type: "date"
		},
		{
			key: "amount_awarded",
			label: "Amount awarded",
			type: "number"
		},
		{
			key: "currency",
			label: "Currency"
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: sel(WORKFLOW)
		},
		{
			key: "outcome",
			label: "Outcome",
			type: "textarea"
		},
		{
			key: "notes",
			label: "Case notes / chronology",
			type: "textarea"
		}
	],
	contract_performance: [
		{
			key: "kpi",
			label: "KPI",
			required: true
		},
		{
			key: "period_date",
			label: "Period",
			type: "date",
			required: true
		},
		{
			key: "target",
			label: "Target",
			type: "number"
		},
		{
			key: "actual",
			label: "Actual",
			type: "number"
		},
		{
			key: "score",
			label: "Score (0-100)",
			type: "number"
		},
		{
			key: "weight",
			label: "Weight",
			type: "number"
		},
		{
			key: "trend",
			label: "Trend (up/flat/down)"
		},
		{
			key: "comments",
			label: "Comments",
			type: "textarea"
		}
	]
};
var money = (n, ccy = "USD") => new Intl.NumberFormat(void 0, {
	style: "currency",
	currency: ccy,
	maximumFractionDigits: 0
}).format(n || 0);
function ContractsPage() {
	const listProjectsFn = useServerFn(listContractProjects);
	const summaryFn = useServerFn(getContractsSummary);
	const listFn = useServerFn(listContractRecords);
	const { data: projects } = useQuery({
		queryKey: ["contract-projects"],
		queryFn: () => listProjectsFn()
	});
	const [projectId, setProjectId] = (0, import_react.useState)(null);
	const activeProjectId = projectId ?? projects?.[0]?.id ?? null;
	const ccy = (projects?.find((p) => p.id === activeProjectId))?.currency ?? "USD";
	const { data: summary } = useQuery({
		queryKey: ["contracts-summary", activeProjectId],
		queryFn: () => summaryFn({ data: { projectId: activeProjectId } }),
		enabled: !!activeProjectId,
		refetchInterval: 6e4
	});
	const { data: contracts } = useQuery({
		queryKey: [
			"contracts",
			"contracts",
			activeProjectId
		],
		queryFn: () => listFn({ data: {
			projectId: activeProjectId,
			table: "contracts"
		} }),
		enabled: !!activeProjectId
	});
	const [contractId, setContractId] = (0, import_react.useState)(null);
	const activeContractId = contractId ?? (contracts?.[0]?.id ? String(contracts[0].id) : null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashboardShell, {
		title: "ETCONX Contracts",
		subtitle: "Construction Contract Lifecycle Management · FIDIC · NEC · JCT · AIA · EPC",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-6 flex flex-wrap items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/apps",
				className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " All super apps"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						className: "text-xs text-muted-foreground",
						children: "Project"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: activeProjectId ?? "",
						onValueChange: (v) => {
							setProjectId(v);
							setContractId(null);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-64",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select a project" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: (projects ?? []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
							value: p.id,
							children: [p.name, p.code ? ` · ${p.code}` : ""]
						}, p.id)) })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						className: "text-xs text-muted-foreground",
						children: "Contract"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: activeContractId ?? "",
						onValueChange: setContractId,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "w-64",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "All contracts" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: (contracts ?? []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
							value: String(c.id),
							children: [String(c.title), c.contract_number ? ` · ${String(c.contract_number)}` : ""]
						}, String(c.id))) })]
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
		}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePenLine, { className: "h-4 w-4" }),
					label: "Contracts",
					value: summary?.contracts_total ?? 0
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }),
					label: "Executed",
					value: summary?.contracts_executed ?? 0
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scale, { className: "h-4 w-4" }),
					label: "Portfolio value",
					value: money(summary?.contract_value ?? 0, ccy)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "h-4 w-4" }),
					label: "Signatures pending",
					value: summary?.signatures_pending ?? 0,
					tone: (summary?.signatures_pending ?? 0) > 0 ? "amber" : "default"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4" }),
					label: "Compliance overdue",
					value: summary?.compliance_overdue ?? 0,
					tone: (summary?.compliance_overdue ?? 0) > 0 ? "red" : "default"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gavel, { className: "h-4 w-4" }),
					label: "Open claims",
					value: summary?.claims_open ?? 0,
					tone: (summary?.claims_open ?? 0) > 0 ? "amber" : "default"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, { className: "h-4 w-4" }),
					label: "Avg performance",
					value: summary?.avg_performance ?? 0
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
			defaultValue: "authoring",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
					className: "flex h-auto flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "authoring",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePenLine, { className: "mr-1.5 h-3.5 w-3.5" }), "Authoring"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "clauses",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Library, { className: "mr-1.5 h-3.5 w-3.5" }), "Clause Library"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "negotiation",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Handshake, { className: "mr-1.5 h-3.5 w-3.5" }), "Negotiation"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "signatures",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "mr-1.5 h-3.5 w-3.5" }), "Digital Signatures"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "compliance",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "mr-1.5 h-3.5 w-3.5" }), "Compliance"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "changes",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitPullRequest, { className: "mr-1.5 h-3.5 w-3.5" }), "Change Mgmt"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "claims",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gavel, { className: "mr-1.5 h-3.5 w-3.5" }), "Claims"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "arbitration",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scale, { className: "mr-1.5 h-3.5 w-3.5" }), "Arbitration"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "repository",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderSearch, { className: "mr-1.5 h-3.5 w-3.5" }), "Repository"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "performance",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, { className: "mr-1.5 h-3.5 w-3.5" }), "Performance"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: "ai",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "mr-1.5 h-3.5 w-3.5" }), "AI Copilot"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "authoring",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthoringPanel, {
						projectId: activeProjectId,
						contractId: activeContractId
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "clauses",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClauseLibraryPanel, {
						projectId: activeProjectId,
						contractId: activeContractId
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "negotiation",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
						projectId: activeProjectId,
						contractId: activeContractId,
						table: "contract_negotiations",
						title: "Contract Negotiation",
						subtitle: "Clause-by-clause rounds, redlines, counteroffers and approvals",
						workflow: true,
						aiTask: "negotiation"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "signatures",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignaturesPanel, {
						projectId: activeProjectId,
						contractId: activeContractId
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "compliance",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CompliancePanel, {
						projectId: activeProjectId,
						contractId: activeContractId
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "changes",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
						projectId: activeProjectId,
						contractId: activeContractId,
						table: "contract_variations",
						title: "Change Management",
						subtitle: "Change request → technical → commercial → contract review → approval. Approval posts cost + change order to the project.",
						workflow: true,
						aiTask: "change_impact"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "claims",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
						projectId: activeProjectId,
						contractId: activeContractId,
						table: "contract_claims",
						title: "Claims Management",
						subtitle: "Event → notice → evidence → entitlement → quantum → submission → settlement. Rejection opens a dispute record.",
						workflow: true,
						aiTask: "claim_assess"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "arbitration",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
						projectId: activeProjectId,
						contractId: activeContractId,
						table: "contract_arbitrations",
						title: "Arbitration & Dispute Records",
						subtitle: "Cases, tribunals, submissions, hearings, awards and enforcement",
						workflow: true,
						aiTask: "chronology"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "repository",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RepositoryPanel, {
						projectId: activeProjectId,
						currency: ccy
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "performance",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PerformancePanel, {
						projectId: activeProjectId,
						contractId: activeContractId
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "ai",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiCopilot, { projectId: activeProjectId })
				})
			]
		})] })]
	});
}
function Kpi({ icon, label, value, tone = "default" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: tone === "red" ? "border-destructive/40 bg-destructive/5" : tone === "amber" ? "border-amber-500/40 bg-amber-500/5" : "",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "p-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1.5 text-xs text-muted-foreground",
				children: [icon, label]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1 font-display text-lg font-bold",
				children: value
			})]
		})
	});
}
function labelOf(row) {
	return String(row.title ?? row.obligation ?? row.kpi ?? row.signatory_name ?? row.case_reference ?? row.clause_ref ?? row.id);
}
function RecordForm({ table, initial, onSubmit, submitting }) {
	const fields = FIELDS[table];
	const [state, setState] = (0, import_react.useState)(initial ?? {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: (e) => {
			e.preventDefault();
			const payload = {};
			for (const f of fields) {
				const v = state[f.key];
				if (v === void 0 || v === "") continue;
				payload[f.key] = f.type === "number" ? Number(v) : v;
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
					rows: 4,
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
					type: f.type === "number" ? "number" : f.type === "date" ? "date" : "text",
					step: f.type === "number" ? "any" : void 0,
					required: f.required,
					value: String(state[f.key] ?? ""),
					onChange: (e) => setState((s) => ({
						...s,
						[f.key]: e.target.value
					}))
				})]
			}, f.key))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			type: "submit",
			disabled: submitting,
			children: [submitting && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1.5 h-4 w-4 animate-spin" }), "Save"]
		}) })]
	});
}
function useRecords(projectId, table, contractId) {
	const listFn = useServerFn(listContractRecords);
	return useQuery({
		queryKey: [
			"contracts",
			table,
			projectId,
			contractId ?? "all"
		],
		queryFn: () => listFn({ data: {
			projectId,
			table,
			...contractId && table !== "contracts" ? { contractId } : {}
		} })
	});
}
function exportCsv(rows, name) {
	if (!rows.length) return toast.error("Nothing to export");
	const keys = Object.keys(rows[0]);
	const csv = [keys.join(","), ...rows.map((r) => keys.map((k) => `"${String(r[k] ?? "").replace(/"/g, "\"\"")}"`).join(","))].join("\n");
	const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
	const a = document.createElement("a");
	a.href = url;
	a.download = `${name}.csv`;
	a.click();
	URL.revokeObjectURL(url);
}
function CrudPanel({ projectId, contractId, table, title, subtitle, workflow, aiTask, extraRowActions }) {
	const qc = useQueryClient();
	const upsertFn = useServerFn(upsertContractRecord);
	const deleteFn = useServerFn(deleteContractRecord);
	const transitionFn = useServerFn(transitionContractRecord);
	const aiFn = useServerFn(runContractAiTask);
	const { data: rows, isLoading } = useRecords(projectId, table, contractId);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [q, setQ] = (0, import_react.useState)("");
	const [analysis, setAnalysis] = (0, import_react.useState)(null);
	const invalidate = () => qc.invalidateQueries({ queryKey: ["contracts"] });
	const saveMut = useMutation({
		mutationFn: (payload) => upsertFn({ data: {
			projectId,
			table,
			payload,
			...editing?.id ? { id: String(editing.id) } : {},
			...contractId ? { contractId } : {}
		} }),
		onSuccess: () => {
			setOpen(false);
			setEditing(null);
			invalidate();
			toast.success("Saved");
		},
		onError: (e) => toast.error(e.message)
	});
	const delMut = useMutation({
		mutationFn: (id) => deleteFn({ data: {
			table,
			id
		} }),
		onSuccess: () => {
			invalidate();
			toast.success("Deleted");
		},
		onError: (e) => toast.error(e.message)
	});
	const transMut = useMutation({
		mutationFn: (v) => transitionFn({ data: {
			table,
			id: v.id,
			status: v.status
		} }),
		onSuccess: () => {
			invalidate();
			toast.success("Status updated · downstream modules synced");
		},
		onError: (e) => toast.error(e.message)
	});
	const aiMut = useMutation({
		mutationFn: () => aiFn({ data: {
			projectId,
			task: aiTask,
			...contractId ? { contractId } : {}
		} }),
		onSuccess: (r) => setAnalysis(r.answer),
		onError: (e) => toast.error(e.message)
	});
	const list = (0, import_react.useMemo)(() => {
		const all = rows ?? [];
		if (!q.trim()) return all;
		const t = q.toLowerCase();
		return all.filter((r) => JSON.stringify(r).toLowerCase().includes(t));
	}, [rows, q]);
	const cols = FIELDS[table].filter((f) => f.type !== "textarea").slice(0, 6);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-start justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted-foreground",
				children: subtitle
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute left-2 top-2.5 h-3.5 w-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "h-9 w-48 pl-7",
							placeholder: "Search…",
							value: q,
							onChange: (e) => setQ(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						onClick: () => exportCsv(list, table),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 h-3.5 w-3.5" }), "Export"]
					}),
					aiTask && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						onClick: () => aiMut.mutate(),
						disabled: aiMut.isPending,
						children: [aiMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1 h-3.5 w-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "mr-1 h-3.5 w-3.5" }), "AI analysis"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
						open,
						onOpenChange: (v) => {
							setOpen(v);
							if (!v) setEditing(null);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-3.5 w-3.5" }), "New"]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
							className: "max-w-3xl",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: editing ? "Edit record" : `New ${title.toLowerCase()} record` }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecordForm, {
								table,
								initial: editing ?? void 0,
								submitting: saveMut.isPending,
								onSubmit: (p) => saveMut.mutate(p)
							})]
						})]
					})
				]
			})]
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "py-10 text-center text-sm text-muted-foreground",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mx-auto h-5 w-5 animate-spin" })
		}) : list.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-10 text-center text-sm text-muted-foreground",
			children: "No records yet."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-x-auto rounded-md border border-border/60",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "text-left text-xs uppercase text-muted-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [cols.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-3 py-2",
						children: c.label
					}, c.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-3 py-2 text-right",
						children: "Actions"
					})] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: list.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-t border-border/60 align-top",
					children: [cols.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "px-3 py-2",
						children: c.key === "status" || c.key === "risk_level" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							className: "capitalize",
							children: String(r[c.key] ?? "—").replace(/_/g, " ")
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-foreground/90",
							children: String(r[c.key] ?? "—")
						})
					}, c.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "px-3 py-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-end gap-1",
							children: [
								extraRowActions?.(r),
								workflow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: "",
									onValueChange: (v) => transMut.mutate({
										id: String(r.id),
										status: v
									}),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
										className: "h-8 w-32 text-xs",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Transition" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: WORKFLOW.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: s,
										className: "capitalize",
										children: s.replace(/_/g, " ")
									}, s)) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "sm",
									onClick: () => {
										setEditing(r);
										setOpen(true);
									},
									children: "Edit"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "sm",
									onClick: () => delMut.mutate(String(r.id)),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5 text-destructive" })
								})
							]
						})
					})]
				}, String(r.id))) })]
			})
		}) })] }), analysis && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
			className: "flex items-center gap-2 text-base",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary" }), "AI analysis"]
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "whitespace-pre-wrap text-sm",
			children: analysis
		}) })] })]
	});
}
function AuthoringPanel({ projectId, contractId }) {
	const genFn = useServerFn(generateContractDraft);
	const qc = useQueryClient();
	const [form, setForm] = (0, import_react.useState)("FIDIC Red Book");
	const [scope, setScope] = (0, import_react.useState)("");
	const [parties, setParties] = (0, import_react.useState)("");
	const [jurisdiction, setJurisdiction] = (0, import_react.useState)("");
	const [draft, setDraft] = (0, import_react.useState)("");
	const genMut = useMutation({
		mutationFn: () => genFn({ data: {
			projectId,
			...contractId ? { contractId } : {},
			contractForm: form,
			scope,
			parties,
			jurisdiction
		} }),
		onSuccess: (r) => {
			setDraft(r.body);
			qc.invalidateQueries({ queryKey: ["contracts"] });
			toast.success(contractId ? "Draft generated and saved to the contract" : "Draft generated");
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
			projectId,
			table: "contracts",
			title: "Contract Authoring",
			subtitle: "Create contracts from standard forms with parties, payment, scope, status workflow and version-controlled body text"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
			className: "flex items-center gap-2 text-base",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "h-4 w-4 text-primary" }), "AI-assisted drafting"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-1 text-xs text-muted-foreground",
			children: ["Generates a structured contract with numbered articles, schedules, appendices and a conflict check, using your Clause Library and project data.", contractId ? " The result is saved to the selected contract's body." : " Select a contract above to save the result."]
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 md:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs",
							children: "Standard form"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: form,
							onValueChange: setForm,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: FORMS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: f,
								children: f
							}, f)) })]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs",
							children: "Parties"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: parties,
							onChange: (e) => setParties(e.target.value),
							placeholder: "Employer / Contractor"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs",
							children: "Governing law"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: jurisdiction,
							onChange: (e) => setJurisdiction(e.target.value),
							placeholder: "e.g. Ethiopia / England & Wales"
						})] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					className: "text-xs",
					children: "Scope of works & commercial terms"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					rows: 4,
					value: scope,
					onChange: (e) => setScope(e.target.value),
					placeholder: "Describe the works, value, duration, payment mechanism, LDs, bonds and insurance requirements…"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => genMut.mutate(),
					disabled: scope.trim().length < 5 || genMut.isPending,
					children: [genMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1.5 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "mr-1.5 h-4 w-4" }), "Generate contract draft"]
				}),
				draft && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-end",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							size: "sm",
							onClick: () => {
								const url = URL.createObjectURL(new Blob([draft], { type: "text/markdown" }));
								const a = document.createElement("a");
								a.href = url;
								a.download = "contract-draft.md";
								a.click();
								URL.revokeObjectURL(url);
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 h-3.5 w-3.5" }), "Download"]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "max-h-[520px] overflow-y-auto whitespace-pre-wrap rounded-lg border border-border/60 bg-card/40 p-4 text-sm",
						children: draft
					})]
				})
			]
		})] })]
	});
}
function ClauseLibraryPanel({ projectId, contractId }) {
	const suggestFn = useServerFn(suggestClauses);
	const qc = useQueryClient();
	const [topic, setTopic] = (0, import_react.useState)("");
	const [form, setForm] = (0, import_react.useState)("FIDIC Red Book");
	const [suggestions, setSuggestions] = (0, import_react.useState)([]);
	const run = useMutation({
		mutationFn: (persist) => suggestFn({ data: {
			projectId,
			contractForm: form,
			topic,
			persist,
			...contractId ? { contractId } : {}
		} }),
		onSuccess: (r) => {
			setSuggestions(r.suggestions);
			if (r.inserted) {
				qc.invalidateQueries({ queryKey: ["contracts"] });
				toast.success(`${r.inserted} clauses added to the library`);
			}
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
			projectId,
			table: "contract_clauses",
			title: "Clause Library",
			subtitle: "Reusable clauses by form, jurisdiction, category and risk · searchable, versioned, reusable across contracts"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
			className: "flex items-center gap-2 text-base",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary" }), "AI clause recommendation & conflict detection"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-xs text-muted-foreground",
			children: "Suggests clauses for a topic and flags duplication, contradiction or high-risk drafting against your existing library."
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 md:grid-cols-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: form,
						onValueChange: setForm,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: FORMS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: f,
							children: f
						}, f)) })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "md:col-span-2",
						placeholder: "Topic e.g. delay damages, force majeure, retention release",
						value: topic,
						onChange: (e) => setTopic(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => run.mutate(false),
						disabled: topic.trim().length < 3 || run.isPending,
						children: [run.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1.5 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "mr-1.5 h-4 w-4" }), "Suggest"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						onClick: () => run.mutate(true),
						disabled: topic.trim().length < 3 || run.isPending,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1.5 h-4 w-4" }), "Suggest & add to library"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: suggestions.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-border/60 bg-card/40 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: String(s.title)
									}),
									s.clause_ref ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "outline",
										children: String(s.clause_ref)
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "outline",
										className: "capitalize",
										children: String(s.risk_level ?? "medium")
									}),
									s.is_mandatory ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: "mandatory" }) : null
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 whitespace-pre-wrap text-sm text-muted-foreground",
								children: String(s.standard_text ?? "")
							}),
							s.conflict ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 rounded-md border border-destructive/40 bg-destructive/5 px-2 py-1 text-xs text-destructive",
								children: ["Conflict: ", String(s.conflict)]
							}) : null
						]
					}, i))
				})
			]
		})] })]
	});
}
function SignaturesPanel({ projectId, contractId }) {
	const qc = useQueryClient();
	const signFn = useServerFn(signContract);
	const sendFn = useServerFn(sendForSignature);
	const rejectFn = useServerFn(rejectSignature);
	const invalidate = () => qc.invalidateQueries({ queryKey: ["contracts"] });
	const signMut = useMutation({
		mutationFn: (id) => signFn({ data: { signatureId: id } }),
		onSuccess: (r) => {
			invalidate();
			toast.success(`Signed · hash ${r.hash.slice(0, 12)}…`);
		},
		onError: (e) => toast.error(e.message)
	});
	const rejectMut = useMutation({
		mutationFn: (id) => rejectFn({ data: { signatureId: id } }),
		onSuccess: () => {
			invalidate();
			toast.success("Signature rejected");
		},
		onError: (e) => toast.error(e.message)
	});
	const sendMut = useMutation({
		mutationFn: () => sendFn({ data: { contractId } }),
		onSuccess: (r) => {
			invalidate();
			toast.success(`Sent to ${r.sent} signatory(ies)`);
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "flex flex-wrap items-center justify-between gap-3 py-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Sequence: Draft → Sent for signature → Partially signed → Fully executed. Each signature is sealed with a SHA-256 tamper-evident hash and timestamp; the contract auto-executes when every signatory has signed."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				disabled: !contractId || sendMut.isPending,
				onClick: () => sendMut.mutate(),
				children: [sendMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1 h-3.5 w-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "mr-1 h-3.5 w-3.5" }), "Send for signature"]
			})]
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
			projectId,
			contractId,
			table: "contract_signatures",
			title: "Digital Signatures",
			subtitle: "Signatories, sequencing, status tracking and tamper-evident execution records",
			extraRowActions: (r) => r.signed_at ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
				variant: "outline",
				className: "gap-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3 w-3 text-emerald-500" }), "signed"]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				variant: "outline",
				onClick: () => signMut.mutate(String(r.id)),
				disabled: signMut.isPending,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "mr-1 h-3.5 w-3.5" }), "Sign"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				variant: "ghost",
				onClick: () => rejectMut.mutate(String(r.id)),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-3.5 w-3.5 text-destructive" })
			})] })
		})]
	});
}
function CompliancePanel({ projectId, contractId }) {
	const qc = useQueryClient();
	const extractFn = useServerFn(extractObligations);
	const { data: rows } = useRecords(projectId, "contract_compliance", contractId);
	const list = rows ?? [];
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const soon = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
	const overdue = list.filter((r) => r.due_date && String(r.due_date) < today && r.status !== "approved" && r.status !== "closed");
	const approaching = list.filter((r) => r.due_date && String(r.due_date) >= today && String(r.due_date) <= soon && r.status !== "approved");
	const compliant = list.filter((r) => r.status === "approved" || r.status === "closed");
	const highRisk = list.filter((r) => r.risk_level === "high" || r.risk_level === "critical");
	const extractMut = useMutation({
		mutationFn: () => extractFn({ data: {
			projectId,
			contractId,
			persist: true
		} }),
		onSuccess: (r) => {
			qc.invalidateQueries({ queryKey: ["contracts"] });
			toast.success(`${r.inserted} obligations extracted from the contract`);
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-3 md:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }),
						label: "Compliant",
						value: compliant.length
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4" }),
						label: "Approaching (14d)",
						value: approaching.length,
						tone: approaching.length ? "amber" : "default"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4" }),
						label: "Overdue / breached",
						value: overdue.length,
						tone: overdue.length ? "red" : "default"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gavel, { className: "h-4 w-4" }),
						label: "High risk",
						value: highRisk.length,
						tone: highRisk.length ? "amber" : "default"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "flex flex-wrap items-center justify-between gap-3 py-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Turn contract clauses into trackable obligations with owners, due dates, evidence and escalation."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					disabled: !contractId || extractMut.isPending,
					onClick: () => extractMut.mutate(),
					children: [extractMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1 h-3.5 w-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "mr-1 h-3.5 w-3.5" }), "AI extract obligations"]
				})]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
				projectId,
				contractId,
				table: "contract_compliance",
				title: "Compliance Monitoring",
				subtitle: "Obligations, deadlines, insurances, bonds, permits, notices and reporting duties",
				workflow: true,
				aiTask: "risk_review"
			})
		]
	});
}
function RepositoryPanel({ projectId, currency }) {
	const searchFn = useServerFn(searchContracts);
	const aiFn = useServerFn(runContractAiTask);
	const [q, setQ] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)("");
	const [risk, setRisk] = (0, import_react.useState)("");
	const [summary, setSummary] = (0, import_react.useState)(null);
	const { data: rows, refetch, isFetching } = useQuery({
		queryKey: [
			"contract-search",
			projectId,
			q,
			status,
			risk
		],
		queryFn: () => searchFn({ data: {
			projectId,
			...q ? { q } : {},
			...status ? { status } : {},
			...risk ? { riskLevel: risk } : {}
		} })
	});
	const summarizeMut = useMutation({
		mutationFn: (id) => aiFn({ data: {
			projectId,
			contractId: id,
			task: "summarize"
		} }),
		onSuccess: (r) => setSummary(r.answer),
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-base",
			children: "Contract Repository"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-xs text-muted-foreground",
			children: "Single source of truth · full-text search across titles, numbers, parties and contract body with AI summarisation and obligation extraction."
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-2 md:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "md:col-span-2",
							placeholder: "Search contracts, parties, clause text…",
							value: q,
							onChange: (e) => setQ(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: status || "any",
							onValueChange: (v) => setStatus(v === "any" ? "" : v),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Any status" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "any",
								children: "Any status"
							}), CONTRACT_STATUS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: s,
								className: "capitalize",
								children: s.replace(/_/g, " ")
							}, s))] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: risk || "any",
							onValueChange: (v) => setRisk(v === "any" ? "" : v),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Any risk" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "any",
								children: "Any risk"
							}), RISK.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: s,
								className: "capitalize",
								children: s
							}, s))] })]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "outline",
					onClick: () => refetch(),
					disabled: isFetching,
					children: [isFetching ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1 h-3.5 w-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "mr-1 h-3.5 w-3.5" }), "Search"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto rounded-md border border-border/60",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "text-left text-xs uppercase text-muted-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2",
									children: "Contract"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2",
									children: "Counterparty"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2",
									children: "Form"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2",
									children: "Value"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2",
									children: "Status"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2",
									children: "Risk"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2 text-right",
									children: "AI"
								})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [(rows ?? []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-border/60",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-3 py-2",
									children: [labelOf(c), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-muted-foreground",
										children: String(c.contract_number ?? "")
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: String(c.counterparty ?? "—")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2 text-muted-foreground",
									children: String(c.contract_form ?? "—")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2 font-mono",
									children: money(Number(c.value ?? 0), String(c.currency ?? currency))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "outline",
										className: "capitalize",
										children: String(c.status).replace(/_/g, " ")
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "outline",
										className: "capitalize",
										children: String(c.risk_level)
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2 text-right",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => summarizeMut.mutate(String(c.id)),
										disabled: summarizeMut.isPending,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "mr-1 h-3.5 w-3.5" }), "Summarise"]
									})
								})
							]
						}, String(c.id))), (rows?.length ?? 0) === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 7,
							className: "py-8 text-center text-sm text-muted-foreground",
							children: "No contracts match."
						}) })] })]
					})
				})
			]
		})] }), summary && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
			className: "flex items-center gap-2 text-base",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary" }), "Contract summary"]
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "whitespace-pre-wrap text-sm",
			children: summary
		}) })] })]
	});
}
function PerformancePanel({ projectId, contractId }) {
	const scoreFn = useServerFn(getPerformanceScorecards);
	const { data } = useQuery({
		queryKey: ["contract-scorecards", projectId],
		queryFn: () => scoreFn({ data: { projectId } })
	});
	const tone = (r) => r === "excellent" ? "text-emerald-500" : r === "good" ? "text-sky-500" : r === "watch" ? "text-amber-500" : r === "at_risk" ? "text-destructive" : "text-muted-foreground";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-base",
			children: "Performance scorecards"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-1 text-xs text-muted-foreground",
			children: [
				"Weighted KPI scoring per contract with early-warning alerts. ",
				data?.kpiCount ?? 0,
				" KPI records analysed."
			]
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-3 md:grid-cols-2 lg:grid-cols-3",
			children: [(data?.scorecards ?? []).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-border/60 bg-card/40 p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: s.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: s.counterparty
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `font-display text-2xl font-bold ${tone(s.rating)}`,
							children: s.score ?? "—"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: `mt-1 text-xs capitalize ${tone(s.rating)}`,
						children: [
							s.rating.replace(/_/g, " "),
							" · ",
							s.kpis,
							" KPIs"
						]
					}),
					s.alerts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 space-y-1 text-xs text-amber-500",
						children: s.alerts.map((a, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["⚠ ", a] }, i))
					})
				]
			}, s.contract_id)), (data?.scorecards?.length ?? 0) === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "py-6 text-sm text-muted-foreground",
				children: "No contracts to score yet."
			})]
		}) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
			projectId,
			contractId,
			table: "contract_performance",
			title: "KPI records",
			subtitle: "Schedule, cost, payment, quality, HSE, deliverables and compliance KPIs linked to contractual requirements",
			aiTask: "performance"
		})]
	});
}
function AiCopilot({ projectId }) {
	const askFn = useServerFn(askContractsAi);
	const [persona, setPersona] = (0, import_react.useState)("counsel");
	const [prompt, setPrompt] = (0, import_react.useState)("");
	const [history, setHistory] = (0, import_react.useState)([]);
	const askMut = useMutation({
		mutationFn: () => askFn({ data: {
			projectId,
			prompt,
			persona
		} }),
		onSuccess: (r) => {
			setHistory((h) => [{
				q: prompt,
				a: r.answer
			}, ...h]);
			setPrompt("");
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
		className: "flex items-center gap-2 text-base",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary" }), "AI Contract Intelligence"]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-1 text-xs text-muted-foreground",
		children: "Grounded in live contracts, clauses, obligations, changes, claims, disputes and performance data."
	})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					"counsel",
					"drafting",
					"claims",
					"compliance"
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
					"Which contracts carry the highest commercial exposure and why?",
					"Summarise overdue obligations and the escalation actions required.",
					"Assess entitlement and quantum for our open claims.",
					"Draft a negotiation position on liquidated damages caps."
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
					placeholder: "Ask about exposure, clauses, obligations, claims, disputes or performance…",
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
export { ContractsPage as component };

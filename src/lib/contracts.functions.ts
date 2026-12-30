import { demoServerFn as createServerFn } from "./demo-fn";
const requireSupabaseAuth = undefined as any;
import { z } from "zod";

const CONTRACT_TABLES = [
  "contracts",
  "contract_clauses",
  "contract_negotiations",
  "contract_signatures",
  "contract_compliance",
  "contract_variations",
  "contract_claims",
  "contract_arbitrations",
  "contract_performance",
] as const;
export type ContractTable = (typeof CONTRACT_TABLES)[number];
const contractTableSchema = z.enum(CONTRACT_TABLES);

// ---------- Listing & summary ----------
export const listContractProjects = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("projects")
      .select("id, name, code, country, currency, status, delivery_method")
      .order("name");
    if (error) throw error;
    return data ?? [];
  });

export const getContractsSummary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string }) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase.rpc("contracts_project_summary", {
      _project_id: data.projectId,
    });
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
      avg_performance: Number(r.avg_performance ?? 0),
    };
  });

export const listContractRecords = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; table: ContractTable; contractId?: string; limit?: number }) =>
    z
      .object({
        projectId: z.string().uuid(),
        table: contractTableSchema,
        contractId: z.string().uuid().optional(),
        limit: z.number().int().positive().max(500).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const sb = context.supabase as unknown as {
      from: (t: string) => {
        select: (c: string) => {
          eq: (k: string, v: string) => {
            order: (c: string, o: { ascending: boolean }) => {
              limit: (n: number) => Promise<{ data: unknown; error: unknown }> & {
                eq: (k: string, v: string) => Promise<{ data: unknown; error: unknown }>;
              };
            };
          };
        };
      };
    };
    const base = sb
      .from(data.table)
      .select("*")
      .eq("project_id", data.projectId)
      .order("created_at", { ascending: false })
      .limit(data.limit ?? 200);
    const res =
      data.contractId && data.table !== "contracts"
        ? await base.eq("contract_id", data.contractId)
        : await base;
    if (res.error) throw res.error;
    return (res.data ?? []) as Record<string, string | number | boolean | null>[];
  });


// ---------- Generic upsert / delete ----------
type LooseClient = {
  from: (t: string) => {
    update: (p: Record<string, unknown>) => {
      eq: (k: string, v: string) => {
        select: () => { single: () => Promise<{ data: Record<string, unknown> | null; error: unknown }> };
      };
    };
    insert: (p: Record<string, unknown>) => {
      select: () => { single: () => Promise<{ data: Record<string, unknown> | null; error: unknown }> };
    };
  };
};

export const upsertContractRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (d: { projectId: string; table: ContractTable; payload: Record<string, unknown>; id?: string; contractId?: string }) =>
      z
        .object({
          projectId: z.string().uuid(),
          table: contractTableSchema,
          payload: z.record(z.string(), z.unknown()),
          id: z.string().uuid().optional(),
          contractId: z.string().uuid().optional(),
        })
        .parse(d),
  )
  .handler(async ({ data, context }) => {
    const payload: Record<string, unknown> = { ...data.payload, project_id: data.projectId };
    if (data.table !== "contracts" && data.contractId && !payload.contract_id) {
      payload.contract_id = data.contractId;
    }
    if (data.table === "contracts" && !data.id) payload.created_by = context.userId;

    const sb = context.supabase as unknown as LooseClient;
    let row: Record<string, unknown> | null;
    if (data.id) {
      const r = await sb.from(data.table).update(payload).eq("id", data.id).select().single();
      if (r.error) throw r.error;
      row = r.data;
    } else {
      const r = await sb.from(data.table).insert(payload).select().single();
      if (r.error) throw r.error;
      row = r.data;
    }

    // ---- Cross-module synchronization ----
    // Approved variation → cost item + project change order
    if (data.table === "contract_variations" && payload.status === "approved") {
      const cost = Number(payload.cost_impact ?? row?.cost_impact ?? 0);
      const title = String(payload.title ?? row?.title ?? "Contract variation");
      if (cost !== 0) {
        await sb.from("cost_items").insert({
          project_id: data.projectId,
          category: "Contract variations",
          description: `Variation: ${title}`,
          committed: cost,
          forecast: cost,
          actual: 0,
          source_type: "contract_variations",
          source_id: String(row?.id ?? ""),
          created_by: context.userId,
        });
      }
      await sb.from("change_orders").insert({
        project_id: data.projectId,
        title: `Variation: ${title}`,
        description: String(payload.description ?? ""),
        cost_delta: cost,
        schedule_delta_days: Number(payload.time_impact_days ?? row?.time_impact_days ?? 0),
        status: "approved",
        created_by: context.userId,
      });
    }

    // Open claim → project risk register entry
    if (data.table === "contract_claims" && !data.id) {
      const amount = Number(payload.amount_claimed ?? 0);
      await sb.from("risks").insert({
        project_id: data.projectId,
        title: `Contract claim: ${String(payload.title ?? "Untitled")}`,
        description: String(payload.description ?? ""),
        category: "Commercial",
        probability: 3,
        impact: amount > 1_000_000 ? 5 : amount > 100_000 ? 4 : 3,
        status: "open",
        created_by: context.userId,
      });
    }

    return row as unknown as Record<string, string | number | boolean | null>;
  });

export const deleteContractRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { table: ContractTable; id: string }) =>
    z.object({ table: contractTableSchema, id: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from(data.table).delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

// ---------- Digital signature ----------
export const signContract = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { signatureId: string }) => z.object({ signatureId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const signedAt = new Date().toISOString();
    const hash = Array.from(
      new Uint8Array(
        await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(`${data.signatureId}|${context.userId}|${signedAt}`),
        ),
      ),
    )
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    const { data: row, error } = await context.supabase
      .from("contract_signatures")
      .update({ signed_at: signedAt, status: "approved", verification_hash: hash })
      .eq("id", data.signatureId)
      .select("id, contract_id, project_id")
      .single();
    if (error) throw error;

    // If all signatories have signed, execute the contract
    if (row?.contract_id) {
      const { data: pending } = await context.supabase
        .from("contract_signatures")
        .select("id")
        .eq("contract_id", row.contract_id)
        .is("signed_at", null);
      if ((pending?.length ?? 0) === 0) {
        await context.supabase.from("contracts").update({ status: "executed" }).eq("id", row.contract_id);
      }
    }
    return { ok: true, hash, signed_at: signedAt };
  });

// ---------- AI Contract Copilot ----------
export const askContractsAi = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (d: { projectId: string; prompt: string; persona?: "counsel" | "drafting" | "claims" | "compliance" }) =>
      z
        .object({
          projectId: z.string().uuid(),
          prompt: z.string().min(3).max(4000),
          persona: z.enum(["counsel", "drafting", "claims", "compliance"]).optional(),
        })
        .parse(d),
  )
  .handler(async ({ data, context }) => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) throw new Error("AI gateway not configured");

    const [{ data: project }, summary, { data: contracts }, { data: claims }, { data: compliance }] =
      await Promise.all([
        context.supabase
          .from("projects")
          .select("name, country, currency, status, delivery_method, contract_type, budget")
          .eq("id", data.projectId)
          .maybeSingle(),
        context.supabase.rpc("contracts_project_summary", { _project_id: data.projectId }),
        context.supabase
          .from("contracts")
          .select("title, contract_form, counterparty, value, currency, governing_law, status, risk_level, end_date")
          .eq("project_id", data.projectId)
          .limit(15),
        context.supabase
          .from("contract_claims")
          .select("title, claim_type, amount_claimed, time_claimed_days, status, entitlement_basis")
          .eq("project_id", data.projectId)
          .limit(15),
        context.supabase
          .from("contract_compliance")
          .select("obligation, responsible_party, due_date, status, risk_level")
          .eq("project_id", data.projectId)
          .limit(20),
      ]);

    const personaPrompt = {
      counsel: "Act as senior construction counsel. Advise on contractual exposure, governing law, and negotiation strategy.",
      drafting: "Act as a contract drafting specialist. Produce clear, balanced clause language aligned with FIDIC/NEC/JCT/AIA practice for the stated jurisdiction.",
      claims: "Act as a claims and quantum expert. Assess entitlement, causation, quantum and time impact; recommend evidence and next steps.",
      compliance: "Act as a contract compliance officer. Track obligations, flag overdue items and regulatory exposure by jurisdiction.",
    }[data.persona ?? "counsel"];

    const sys = `${personaPrompt}\nYou are embedded in ETCONX Contracts, a global construction contract lifecycle platform. Always cite figures from the provided JSON context. Note jurisdiction and currency sensitivity. Reply in concise markdown bullets. You provide commercial guidance, not formal legal advice.`;
    const ctx = JSON.stringify({
      project,
      summary: Array.isArray(summary.data) ? summary.data[0] : summary.data,
      contracts,
      claims,
      compliance,
    }).slice(0, 7000);

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: sys },
          { role: "user", content: `LIVE CONTEXT JSON:\n${ctx}\n\nREQUEST: ${data.prompt}` },
        ],
      }),
    });
    if (resp.status === 429) throw new Error("AI rate limit reached. Try again shortly.");
    if (resp.status === 402) throw new Error("AI credits exhausted. Add credits in workspace settings.");
    if (!resp.ok) throw new Error(`AI gateway error: ${resp.status}`);
    const json = await resp.json();
    return { answer: json.choices?.[0]?.message?.content ?? "(no response)" };
  });

// ============================================================
// Contract intelligence layer — authoring, workflow, AI tasks
// ============================================================

const MODEL = "google/gemini-3-flash-preview";

async function callGateway(system: string, user: string): Promise<string> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("AI gateway not configured");
  const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (resp.status === 429) throw new Error("AI rate limit reached. Try again shortly.");
  if (resp.status === 402) throw new Error("AI credits exhausted. Add credits in workspace settings.");
  if (!resp.ok) throw new Error(`AI gateway error: ${resp.status}`);
  const json = await resp.json();
  return json.choices?.[0]?.message?.content ?? "(no response)";
}

function parseJsonBlock<T>(text: string, fallback: T): T {
  const match = text.match(/```(?:json)?\s*([\s\S]*?)```/) ?? [null, text];
  try {
    return JSON.parse(String(match[1]).trim()) as T;
  } catch {
    const arr = text.match(/[[{][\s\S]*[\]}]/);
    if (arr) {
      try {
        return JSON.parse(arr[0]) as T;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

// ---------- Contract dossier (unified Contract ID view) ----------
export const getContractDossier = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { contractId: string }) => z.object({ contractId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const { data: contract, error } = await sb.from("contracts").select("*").eq("id", data.contractId).maybeSingle();
    if (error) throw error;
    const related = await Promise.all(
      (
        [
          "contract_clauses",
          "contract_negotiations",
          "contract_signatures",
          "contract_compliance",
          "contract_variations",
          "contract_claims",
          "contract_arbitrations",
          "contract_performance",
        ] as const
      ).map(async (t) => {
        const r = await (sb as unknown as {
          from: (t: string) => { select: (c: string) => { eq: (k: string, v: string) => Promise<{ data: unknown[] | null }> } };
        })
          .from(t)
          .select("*")
          .eq("contract_id", data.contractId);
        return [t, (r.data ?? []) as Record<string, string | number | boolean | null>[]] as const;
      }),
    );
    return {
      contract,
      related: Object.fromEntries(related) as Record<string, Record<string, string | number | boolean | null>[]>,
    };
  });

// ---------- Repository search ----------
export const searchContracts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; q?: string; status?: string; riskLevel?: string; contractForm?: string }) =>
    z
      .object({
        projectId: z.string().uuid(),
        q: z.string().max(200).optional(),
        status: z.string().optional(),
        riskLevel: z.string().optional(),
        contractForm: z.string().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    let q = context.supabase.from("contracts").select("*").eq("project_id", data.projectId);
    if (data.status) q = q.eq("status", data.status as never);
    if (data.riskLevel) q = q.eq("risk_level", data.riskLevel as never);
    if (data.contractForm) q = q.eq("contract_form", data.contractForm);
    if (data.q) {
      const term = `%${data.q.replace(/[%,]/g, "")}%`;
      q = q.or(
        `title.ilike.${term},contract_number.ilike.${term},counterparty.ilike.${term},employer.ilike.${term},body.ilike.${term},notes.ilike.${term}`,
      );
    }
    const { data: rows, error } = await q.order("created_at", { ascending: false }).limit(300);
    if (error) throw error;
    return rows ?? [];
  });

// ---------- Workflow transitions ----------
export const transitionContractRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { table: ContractTable; id: string; status: string; note?: string }) =>
    z
      .object({
        table: contractTableSchema,
        id: z.string().uuid(),
        status: z.string().min(2).max(40),
        note: z.string().max(2000).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const sb = context.supabase as unknown as {
      from: (t: string) => {
        update: (p: Record<string, unknown>) => {
          eq: (k: string, v: string) => {
            select: () => { single: () => Promise<{ data: Record<string, unknown> | null; error: unknown }> };
          };
        };
        insert: (p: Record<string, unknown>) => Promise<{ error: unknown }>;
      };
    };
    const patch: Record<string, unknown> = { status: data.status };
    if (data.table === "contract_variations" && data.status === "approved") {
      patch.approved_at = new Date().toISOString();
      patch.approved_by = context.userId;
    }
    if (data.table === "contract_compliance" && data.status === "approved") {
      patch.completed_at = new Date().toISOString();
    }
    if (data.note) patch.notes = data.note;
    const r = await sb.from(data.table).update(patch).eq("id", data.id).select().single();
    if (r.error) throw r.error;
    const row = r.data ?? {};

    // Cross-module sync on approval
    if (data.table === "contract_variations" && data.status === "approved") {
      const cost = Number(row.cost_impact ?? 0);
      if (cost !== 0) {
        await sb.from("cost_items").insert({
          project_id: String(row.project_id),
          category: "Contract variations",
          description: `Variation: ${String(row.title ?? "")}`,
          committed: cost,
          forecast: cost,
          actual: 0,
          created_by: context.userId,
        });
      }
      await sb.from("change_orders").insert({
        project_id: String(row.project_id),
        title: `Variation: ${String(row.title ?? "")}`,
        description: String(row.description ?? ""),
        cost_delta: cost,
        schedule_delta_days: Number(row.time_impact_days ?? 0),
        status: "approved",
        created_by: context.userId,
      });
    }
    // Escalated claim → arbitration case
    if (data.table === "contract_claims" && data.status === "rejected") {
      await sb.from("contract_arbitrations").insert({
        project_id: String(row.project_id),
        contract_id: row.contract_id ?? null,
        claim_id: String(row.id),
        case_reference: `DISP-${String(row.claim_number ?? String(row.id).slice(0, 8))}`,
        status: "draft",
        currency: String(row.currency ?? "USD"),
        notes: `Auto-created from rejected claim: ${String(row.title ?? "")}`,
      });
    }
    return row as Record<string, string | number | boolean | null>;
  });

// ---------- Signature workflow ----------
export const sendForSignature = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { contractId: string }) => z.object({ contractId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: sigs, error } = await context.supabase
      .from("contract_signatures")
      .select("id")
      .eq("contract_id", data.contractId)
      .is("signed_at", null);
    if (error) throw error;
    if ((sigs?.length ?? 0) === 0) throw new Error("Add at least one signatory before sending for signature.");
    await context.supabase
      .from("contract_signatures")
      .update({ status: "open" })
      .eq("contract_id", data.contractId)
      .is("signed_at", null);
    await context.supabase.from("contracts").update({ status: "pending_signature" }).eq("id", data.contractId);
    return { ok: true, sent: sigs?.length ?? 0 };
  });

export const rejectSignature = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { signatureId: string; reason?: string }) =>
    z.object({ signatureId: z.string().uuid(), reason: z.string().max(1000).optional() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("contract_signatures")
      .update({ status: "rejected", notes: data.reason ?? "Rejected by signatory" })
      .eq("id", data.signatureId);
    if (error) throw error;
    return { ok: true };
  });

// ---------- Performance scorecards ----------
export const getPerformanceScorecards = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string }) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const [{ data: kpis }, { data: contracts }] = await Promise.all([
      context.supabase
        .from("contract_performance")
        .select("*")
        .eq("project_id", data.projectId)
        .order("period_date", { ascending: false })
        .limit(500),
      context.supabase.from("contracts").select("id, title, counterparty, status, value, currency").eq("project_id", data.projectId),
    ]);
    const byContract = new Map<string, { contract_id: string; title: string; counterparty: string; weighted: number; weight: number; kpis: number; alerts: string[] }>();
    for (const c of contracts ?? []) {
      byContract.set(c.id, {
        contract_id: c.id,
        title: c.title,
        counterparty: c.counterparty ?? "—",
        weighted: 0,
        weight: 0,
        kpis: 0,
        alerts: [],
      });
    }
    for (const k of kpis ?? []) {
      const entry = k.contract_id ? byContract.get(k.contract_id) : undefined;
      if (!entry) continue;
      const w = Number(k.weight ?? 1);
      const score = Number(k.score ?? 0);
      entry.weighted += score * w;
      entry.weight += w;
      entry.kpis += 1;
      if (score < 60) entry.alerts.push(`${k.kpi}: ${score}`);
      if (k.target != null && k.actual != null && Number(k.actual) < Number(k.target) * 0.8) {
        entry.alerts.push(`${k.kpi} below 80% of target`);
      }
    }
    const scorecards = Array.from(byContract.values())
      .map((e) => ({
        ...e,
        score: e.weight > 0 ? Math.round((e.weighted / e.weight) * 10) / 10 : null,
        rating: e.weight === 0 ? "unrated" : e.weighted / e.weight >= 85 ? "excellent" : e.weighted / e.weight >= 70 ? "good" : e.weighted / e.weight >= 55 ? "watch" : "at_risk",
        alerts: Array.from(new Set(e.alerts)).slice(0, 5),
      }))
      .sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
    return { scorecards, kpiCount: kpis?.length ?? 0 };
  });

// ---------- AI: authoring, clause suggestion, analysis ----------
export const generateContractDraft = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (d: { projectId: string; contractId?: string; contractForm: string; scope: string; parties?: string; jurisdiction?: string }) =>
      z
        .object({
          projectId: z.string().uuid(),
          contractId: z.string().uuid().optional(),
          contractForm: z.string().min(2).max(60),
          scope: z.string().min(5).max(4000),
          parties: z.string().max(500).optional(),
          jurisdiction: z.string().max(120).optional(),
        })
        .parse(d),
  )
  .handler(async ({ data, context }) => {
    const [{ data: project }, { data: clauses }] = await Promise.all([
      context.supabase
        .from("projects")
        .select("name, country, currency, delivery_method, budget, start_date, end_date")
        .eq("id", data.projectId)
        .maybeSingle(),
      context.supabase
        .from("contract_clauses")
        .select("title, clause_ref, category, standard_text, is_mandatory, risk_level")
        .eq("project_id", data.projectId)
        .limit(40),
    ]);
    const body = await callGateway(
      "You are a senior construction contract drafter. Produce a structured contract document in markdown with numbered articles, schedules and appendices. Use the specified standard form's conventions (FIDIC/NEC/JCT/AIA/EPC/Design-Build/Consultancy/Subcontract/Supply). Include payment terms, time for completion, variations, claims, dispute resolution, LDs, insurance and bonds. Flag any clause conflicts in a final 'Conflict check' section.",
      JSON.stringify({
        project,
        contract_form: data.contractForm,
        parties: data.parties,
        jurisdiction: data.jurisdiction,
        scope: data.scope,
        clause_library: clauses,
      }).slice(0, 9000),
    );
    if (data.contractId) {
      await context.supabase.from("contracts").update({ body }).eq("id", data.contractId);
    }
    return { body };
  });

export const suggestClauses = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; contractForm?: string; topic: string; persist?: boolean; contractId?: string }) =>
    z
      .object({
        projectId: z.string().uuid(),
        contractForm: z.string().max(60).optional(),
        topic: z.string().min(3).max(500),
        persist: z.boolean().optional(),
        contractId: z.string().uuid().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: existing } = await context.supabase
      .from("contract_clauses")
      .select("title, clause_ref, category, standard_text")
      .eq("project_id", data.projectId)
      .limit(60);
    const raw = await callGateway(
      'You recommend construction contract clauses. Reply ONLY with a JSON array of objects: {"title","clause_ref","category","jurisdiction","risk_level"(low|medium|high|critical),"is_mandatory"(bool),"standard_text","fallback_text","guidance","conflict"(string or null describing contradiction/duplication with existing clauses)}. Max 6 items.',
      JSON.stringify({ contract_form: data.contractForm, topic: data.topic, existing_clauses: existing }).slice(0, 8000),
    );
    type Suggestion = {
      title: string;
      clause_ref?: string;
      category?: string;
      jurisdiction?: string;
      risk_level?: string;
      is_mandatory?: boolean;
      standard_text?: string;
      fallback_text?: string;
      guidance?: string;
      conflict?: string | null;
    };
    const suggestions = parseJsonBlock<Suggestion[]>(raw, []);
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
        risk_level: (["low", "medium", "high", "critical"].includes(String(s.risk_level)) ? s.risk_level : "medium") as "low" | "medium" | "high" | "critical",
        is_mandatory: Boolean(s.is_mandatory),
        standard_text: s.standard_text ?? null,
        fallback_text: s.fallback_text ?? null,
        guidance: s.guidance ?? null,
        created_by: context.userId,
      }));
      const { error } = await context.supabase.from("contract_clauses").insert(rows);
      if (error) throw error;
      inserted = rows.length;
    }
    return { suggestions, inserted };
  });

export const extractObligations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; contractId: string; persist?: boolean }) =>
    z.object({ projectId: z.string().uuid(), contractId: z.string().uuid(), persist: z.boolean().optional() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const [{ data: contract }, { data: clauses }] = await Promise.all([
      context.supabase.from("contracts").select("*").eq("id", data.contractId).maybeSingle(),
      context.supabase.from("contract_clauses").select("title, clause_ref, standard_text").eq("contract_id", data.contractId).limit(60),
    ]);
    if (!contract) throw new Error("Contract not found");
    const raw = await callGateway(
      'You convert construction contract clauses into trackable compliance obligations. Reply ONLY with a JSON array of {"obligation","category"(insurance|bond|permit|notice|reporting|payment|safety|quality|deliverable|other),"clause_ref","responsible_party","frequency"(one-off|weekly|monthly|quarterly|annual),"due_date"(YYYY-MM-DD or null),"risk_level"(low|medium|high|critical)}. Max 15 items. Derive due dates from the contract start/end dates when sensible.',
      JSON.stringify({ contract, clauses }).slice(0, 9000),
    );
    type Ob = { obligation: string; category?: string; clause_ref?: string; responsible_party?: string; frequency?: string; due_date?: string | null; risk_level?: string };
    const obligations = parseJsonBlock<Ob[]>(raw, []);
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
        risk_level: (["low", "medium", "high", "critical"].includes(String(o.risk_level)) ? o.risk_level : "medium") as "low" | "medium" | "high" | "critical",
        status: "open" as const,
      }));
      const { error } = await context.supabase.from("contract_compliance").insert(rows);
      if (error) throw error;
      inserted = rows.length;
    }
    return { obligations, inserted };
  });

const AI_TASKS = ["negotiation", "change_impact", "claim_assess", "chronology", "summarize", "performance", "risk_review"] as const;
export type ContractAiTask = (typeof AI_TASKS)[number];

export const runContractAiTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; contractId?: string; recordId?: string; task: ContractAiTask; prompt?: string }) =>
    z
      .object({
        projectId: z.string().uuid(),
        contractId: z.string().uuid().optional(),
        recordId: z.string().uuid().optional(),
        task: z.enum(AI_TASKS),
        prompt: z.string().max(3000).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const sb = context.supabase;
    const scoped = async <T,>(p: PromiseLike<{ data: T | null }>) => (await p).data ?? null;
    const [contract, clauses, negotiations, variations, claims, arbitrations, compliance, performance] = await Promise.all([
      data.contractId ? scoped(sb.from("contracts").select("*").eq("id", data.contractId).maybeSingle()) : Promise.resolve(null),
      scoped(sb.from("contract_clauses").select("title, clause_ref, category, risk_level, standard_text").eq("project_id", data.projectId).limit(30)),
      scoped(sb.from("contract_negotiations").select("*").eq("project_id", data.projectId).limit(30)),
      scoped(sb.from("contract_variations").select("*").eq("project_id", data.projectId).limit(30)),
      scoped(sb.from("contract_claims").select("*").eq("project_id", data.projectId).limit(30)),
      scoped(sb.from("contract_arbitrations").select("*").eq("project_id", data.projectId).limit(20)),
      scoped(sb.from("contract_compliance").select("*").eq("project_id", data.projectId).limit(40)),
      scoped(sb.from("contract_performance").select("*").eq("project_id", data.projectId).limit(60)),
    ]);

    const systems: Record<ContractAiTask, string> = {
      negotiation:
        "You are a negotiation strategist. Compare original vs proposed clause text, summarise the delta, flag commercial/legal risk shifts, identify unfavourable terms and give concrete counter-position language with fallback positions.",
      change_impact:
        "You are a change-control analyst. For the given variations, assess cost, time, risk and quality impact, list affected contract clauses, BOQ items and milestones, and recommend the workflow stage (technical → commercial → contract → approval).",
      claim_assess:
        "You are a claims and quantum expert. Assess entitlement, causation, quantum and time impact for each claim, score claim risk 0-100, identify missing evidence and next procedural steps with notice-period warnings.",
      chronology:
        "You are a dispute analyst. Build a chronological case timeline from the contract, claims and arbitration records, index key evidence, identify the issues in dispute and procedural deadlines.",
      summarize:
        "You are a contract intelligence engine. Summarise the contract: parties, scope, value, key dates, payment mechanism, LDs, key obligations, top 5 risks, and relationship map to project records.",
      performance:
        "You are a performance analyst. Assess contractor/consultant/supplier performance against KPIs, flag early-warning indicators and anomalies, predict performance risk and give a management summary.",
      risk_review:
        "You are senior construction counsel. Review the contract and clause set for high-risk, contradictory, outdated or missing provisions across the stated jurisdiction.",
    };

    const answer = await callGateway(
      `${systems[data.task]}\nYou are the AI Contract Intelligence layer of ETCONX Contracts. Cite figures from the JSON context. Note jurisdiction and currency sensitivity. Reply in concise markdown. Commercial guidance only, not formal legal advice.`,
      `CONTEXT JSON:\n${JSON.stringify({ contract, clauses, negotiations, variations, claims, arbitrations, compliance, performance, focus_record_id: data.recordId }).slice(0, 9000)}\n\nREQUEST: ${data.prompt ?? "Run the standard analysis for this task."}`,
    );
    return { answer };
  });

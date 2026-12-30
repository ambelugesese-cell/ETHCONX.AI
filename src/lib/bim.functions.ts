import { demoServerFn as createServerFn } from "./demo-fn";
const requireSupabaseAuth = undefined as any;
import { z } from "zod";

const BIM_TABLES = [
  "bim_models",
  "bim_clashes",
  "bim_issues",
  "bim_documents",
  "bim_reality_captures",
  "bim_digital_twins",
  "bim_assets",
  "bim_asset_maintenance",
  "bim_schedule_links",
  "bim_cost_links",
] as const;
export type BimTable = (typeof BIM_TABLES)[number];
const bimTableSchema = z.enum(BIM_TABLES);

// ---------- Listing & summary ----------
export const listProjectsLite = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("projects")
      .select("id, name, code, country, currency, status")
      .order("name");
    if (error) throw error;
    return data ?? [];
  });

export const getBimSummary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string }) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase.rpc("bim_project_summary", { _project_id: data.projectId });
    if (error) throw error;
    const r = (Array.isArray(rows) ? rows[0] : rows) ?? {};
    return {
      models_count: r.models_count ?? 0,
      clashes_open: r.clashes_open ?? 0,
      clashes_critical: r.clashes_critical ?? 0,
      issues_open: r.issues_open ?? 0,
      documents_published: r.documents_published ?? 0,
      twins_active: r.twins_active ?? 0,
      assets_total: r.assets_total ?? 0,
      assets_maintenance: r.assets_maintenance ?? 0,
    };
  });

export const listBimRecords = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; table: BimTable; limit?: number }) =>
    z.object({ projectId: z.string().uuid(), table: bimTableSchema, limit: z.number().int().positive().max(500).optional() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from(data.table)
      .select("*")
      .eq("project_id", data.projectId)
      .order("created_at", { ascending: false })
      .limit(data.limit ?? 200);
    if (error) throw error;
    return rows ?? [];
  });

// ---------- Generic upsert / delete ----------
export const upsertBimRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; table: BimTable; payload: Record<string, unknown>; id?: string }) =>
    z.object({
      projectId: z.string().uuid(),
      table: bimTableSchema,
      payload: z.record(z.string(), z.unknown()),
      id: z.string().uuid().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const payload: Record<string, unknown> = { ...data.payload, project_id: data.projectId };
    const sb = context.supabase as unknown as {
      from: (t: string) => {
        update: (p: Record<string, unknown>) => { eq: (k: string, v: string) => { select: () => { single: () => Promise<{ data: Record<string, unknown> | null; error: unknown }> } } };
        insert: (p: Record<string, unknown>) => { select: () => { single: () => Promise<{ data: Record<string, unknown> | null; error: unknown }> } };
      };
    };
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

    // Cross-module: resolving a clash with a cost impact pushes a cost_items overrun entry
    if (
      data.table === "bim_clashes" &&
      Number(payload.cost_impact ?? 0) > 0 &&
      payload.status === "resolved"
    ) {
      const title = (payload.title as string | undefined) ?? (row?.title as string | undefined) ?? "clash";
      await sb.from("cost_items").insert({
        project_id: data.projectId,
        description: `BIM clash resolution: ${title}`,
        committed: Number(payload.cost_impact),
        actual: 0,
        source_type: "bim_clashes",
      });
    }
    return row as unknown as Record<string, string | number | boolean | null>;
  });

export const deleteBimRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { table: BimTable; id: string }) =>
    z.object({ table: bimTableSchema, id: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from(data.table).delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

// ---------- Telemetry append ----------
export const recordTelemetry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; twinId: string; metric: string; value: number; unit?: string }) =>
    z.object({
      projectId: z.string().uuid(),
      twinId: z.string().uuid(),
      metric: z.string().min(1),
      value: z.number(),
      unit: z.string().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("bim_twin_telemetry").insert({
      project_id: data.projectId, twin_id: data.twinId,
      metric: data.metric, value: data.value, unit: data.unit ?? null,
    });
    if (error) throw error;
    await context.supabase.from("bim_digital_twins").update({ last_sync_at: new Date().toISOString() }).eq("id", data.twinId);
    return { ok: true };
  });

export const listTelemetry = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { twinId: string }) => z.object({ twinId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("bim_twin_telemetry").select("*")
      .eq("twin_id", data.twinId).order("recorded_at", { ascending: false }).limit(100);
    if (error) throw error;
    return rows ?? [];
  });

// ---------- AI BIM Assistant ----------
export const askBimAi = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; prompt: string; persona?: "manager" | "clash" | "twin" | "simulation" }) =>
    z.object({
      projectId: z.string().uuid(),
      prompt: z.string().min(3).max(2000),
      persona: z.enum(["manager", "clash", "twin", "simulation"]).optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) throw new Error("AI gateway not configured");

    const [{ data: project }, summary, { data: clashes }, { data: twins }] = await Promise.all([
      context.supabase.from("projects").select("name, country, currency, status, progress_percent").eq("id", data.projectId).maybeSingle(),
      context.supabase.rpc("bim_project_summary", { _project_id: data.projectId }),
      context.supabase.from("bim_clashes").select("title, clash_type, severity, status, cost_impact, schedule_impact_days")
        .eq("project_id", data.projectId).order("priority_score", { ascending: false }).limit(15),
      context.supabase.from("bim_digital_twins").select("name, twin_type, status, health_score, energy_kwh_24h")
        .eq("project_id", data.projectId).limit(10),
    ]);

    const personaPrompt = {
      manager: "Act as a senior BIM Manager. Review BIM coordination state, ISO 19650 compliance, and recommend corrective actions for design teams.",
      clash: "Act as a Clash Intelligence specialist. Prioritize coordination conflicts by cost, safety and schedule impact. Recommend resolution sequence.",
      twin: "Act as a Digital Twin analytics engineer. Detect anomalies in IoT telemetry, predict failures, suggest maintenance and energy optimization.",
      simulation: "Act as a 4D Construction Simulation analyst. Identify bottlenecks, sequencing risk, resource conflicts and recommend optimized scenarios.",
    }[data.persona ?? "manager"];

    const sys = `${personaPrompt}\nYou are embedded in ETCONX BIM. Always cite numbers from the provided JSON context. Reply in concise markdown bullet points.`;
    const ctx = JSON.stringify({ project, summary: Array.isArray(summary.data) ? summary.data[0] : summary.data, clashes, twins }).slice(0, 6000);

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: sys },
          { role: "user", content: `LIVE CONTEXT JSON:\n${ctx}\n\nQUESTION: ${data.prompt}` },
        ],
      }),
    });
    if (resp.status === 429) throw new Error("AI rate limit reached. Try again shortly.");
    if (resp.status === 402) throw new Error("AI credits exhausted. Add credits in workspace settings.");
    if (!resp.ok) throw new Error(`AI gateway error: ${resp.status}`);
    const json = await resp.json();
    return { answer: json.choices?.[0]?.message?.content ?? "(no response)" };
  });

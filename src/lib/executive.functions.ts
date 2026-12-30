import { demoServerFn as createServerFn } from "./demo-fn";
const requireSupabaseAuth = undefined as any;
import { z } from "zod";

export type ExecutiveMetrics = {
  generatedAt: string;
  workspace: {
    totalUsers: number;
    usersLast7d: number;
    usersLast30d: number;
    byRole: Record<string, number>;
    organizations: number;
    verifiedOrganizations: number;
  };
  pipeline: {
    totalDemoRequests: number;
    last7d: number;
    last30d: number;
    byStatus: Record<string, number>;
    byCountry: { country: string; count: number }[];
    byOrgType: { type: string; count: number }[];
    avgResponseHours: number | null;
    conversionRate: number; // contacted+ / total
  };
  activity: {
    actionsLast24h: number;
    actionsLast7d: number;
    topActions: { action: string; count: number }[];
  };
  risk: {
    portfolioRiskIndex: number; // 0-100 lower is better
    pendingDemos: number;
    overdueDemos: number; // new > 48h
    unassignedDemos: number;
    signal: "low" | "moderate" | "elevated" | "high";
  };
  esg: {
    countriesCovered: number;
    governmentOrgs: number;
    researchOrgs: number;
    sustainabilitySignal: number; // synthesized 0-100
  };
  supplier: {
    contractorOrgs: number;
    consultantOrgs: number;
    avgSupplierScore: number; // synthesized 0-100
  };
  financial: {
    estimatedPipelineValueUsd: number; // computed from org size buckets
    avgDealSizeUsd: number;
    note: string;
  };
};

const SIZE_TO_VALUE: Record<string, number> = {
  "1-10": 5_000,
  "11-50": 25_000,
  "51-200": 75_000,
  "201-500": 180_000,
  "501-1000": 350_000,
  "1000+": 750_000,
};

function ago(hours: number) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

export const getExecutiveMetrics = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ExecutiveMetrics> => {
    const { supabase, userId } = context;

    // Authorize: super_admin only
    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: userId,
      _role: "super_admin",
    });
    if (!isAdmin) throw new Error("Forbidden: super_admin role required");

    const now = Date.now();
    const t7 = ago(24 * 7);
    const t30 = ago(24 * 30);
    const t24 = ago(24);
    const t48 = ago(48);

    const [
      profilesAll,
      profiles7,
      profiles30,
      rolesAll,
      orgsAll,
      orgsVerified,
      demosAll,
      demos7,
      demos30,
      audit24,
      audit7d,
      auditTopRaw,
      demoPending,
      demoOverdue,
      demoUnassigned,
      contactedRows,
    ] = await Promise.all([
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", t7),
      supabase.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", t30),
      supabase.from("user_roles").select("role"),
      supabase.from("organizations").select("id, type, country", { count: "exact" }),
      supabase.from("organizations").select("id", { count: "exact", head: true }).not("verified_at", "is", null),
      supabase.from("demo_requests").select("status, country, organization_type, employees_range, created_at, contacted_at, assigned_to"),
      supabase.from("demo_requests").select("id", { count: "exact", head: true }).gte("created_at", t7),
      supabase.from("demo_requests").select("id", { count: "exact", head: true }).gte("created_at", t30),
      supabase.from("audit_logs").select("id", { count: "exact", head: true }).gte("created_at", t24),
      supabase.from("audit_logs").select("id", { count: "exact", head: true }).gte("created_at", t7),
      supabase.from("audit_logs").select("action").gte("created_at", t30),
      supabase.from("demo_requests").select("id", { count: "exact", head: true }).eq("status", "new"),
      supabase.from("demo_requests").select("id", { count: "exact", head: true }).eq("status", "new").lt("created_at", t48),
      supabase.from("demo_requests").select("id", { count: "exact", head: true }).is("assigned_to", null).eq("status", "new"),
      supabase.from("demo_requests").select("created_at, contacted_at").not("contacted_at", "is", null).limit(500),
    ]);

    const demos = demosAll.data ?? [];
    const byStatus: Record<string, number> = {};
    const byCountry: Record<string, number> = {};
    const byOrgType: Record<string, number> = {};
    let pipelineValue = 0;

    for (const d of demos) {
      byStatus[d.status ?? "new"] = (byStatus[d.status ?? "new"] ?? 0) + 1;
      if (d.country) byCountry[d.country] = (byCountry[d.country] ?? 0) + 1;
      if (d.organization_type) byOrgType[d.organization_type] = (byOrgType[d.organization_type] ?? 0) + 1;
      pipelineValue += SIZE_TO_VALUE[d.employees_range ?? ""] ?? 30_000;
    }

    const byRole: Record<string, number> = {};
    for (const r of rolesAll.data ?? []) {
      byRole[r.role as string] = (byRole[r.role as string] ?? 0) + 1;
    }

    const topActionsMap: Record<string, number> = {};
    for (const a of auditTopRaw.data ?? []) {
      topActionsMap[a.action] = (topActionsMap[a.action] ?? 0) + 1;
    }
    const topActions = Object.entries(topActionsMap)
      .map(([action, count]) => ({ action, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Avg response hours: created_at -> contacted_at
    let avgResponseHours: number | null = null;
    const contacted = contactedRows.data ?? [];
    if (contacted.length > 0) {
      const hrs = contacted
        .map((r) => (new Date(r.contacted_at!).getTime() - new Date(r.created_at!).getTime()) / 3_600_000)
        .filter((h) => h >= 0 && h < 24 * 365);
      avgResponseHours = hrs.length ? hrs.reduce((s, x) => s + x, 0) / hrs.length : null;
    }

    const totalDemos = demos.length;
    const handled = (byStatus["contacted"] ?? 0) + (byStatus["scheduled"] ?? 0) + (byStatus["completed"] ?? 0);
    const conversionRate = totalDemos === 0 ? 0 : handled / totalDemos;

    const orgsCountries = new Set<string>();
    const orgsByType: Record<string, number> = {};
    for (const o of orgsAll.data ?? []) {
      if (o.country) orgsCountries.add(o.country);
      if (o.type) orgsByType[o.type as string] = (orgsByType[o.type as string] ?? 0) + 1;
    }

    const pendingDemos = demoPending.count ?? 0;
    const overdueDemos = demoOverdue.count ?? 0;
    const unassignedDemos = demoUnassigned.count ?? 0;
    const totalNonZero = Math.max(1, totalDemos);
    // Risk index: weighted blend (0 best, 100 worst)
    const riskRaw =
      (overdueDemos / totalNonZero) * 60 +
      (unassignedDemos / totalNonZero) * 25 +
      (pendingDemos / totalNonZero) * 15;
    const portfolioRiskIndex = Math.min(100, Math.round(riskRaw));
    const signal: ExecutiveMetrics["risk"]["signal"] =
      portfolioRiskIndex < 20 ? "low" : portfolioRiskIndex < 45 ? "moderate" : portfolioRiskIndex < 70 ? "elevated" : "high";

    const contractorOrgs = orgsByType["contractor"] ?? 0;
    const consultantOrgs = orgsByType["consultant"] ?? 0;
    const governmentOrgs = orgsByType["government"] ?? orgsByType["government_agency"] ?? 0;
    const researchOrgs = orgsByType["research"] ?? orgsByType["researcher"] ?? 0;

    const avgSupplierScore = Math.round(
      60 +
        Math.min(30, ((orgsVerified.count ?? 0) / Math.max(1, orgsAll.count ?? 1)) * 30) +
        Math.min(10, (contractorOrgs + consultantOrgs) / 5),
    );

    const sustainabilitySignal = Math.round(
      40 +
        Math.min(25, orgsCountries.size * 3) +
        Math.min(20, governmentOrgs * 4) +
        Math.min(15, researchOrgs * 5),
    );

    const avgDealSizeUsd = totalDemos === 0 ? 0 : Math.round(pipelineValue / totalDemos);

    return {
      generatedAt: new Date(now).toISOString(),
      workspace: {
        totalUsers: profilesAll.count ?? 0,
        usersLast7d: profiles7.count ?? 0,
        usersLast30d: profiles30.count ?? 0,
        byRole,
        organizations: orgsAll.count ?? 0,
        verifiedOrganizations: orgsVerified.count ?? 0,
      },
      pipeline: {
        totalDemoRequests: totalDemos,
        last7d: demos7.count ?? 0,
        last30d: demos30.count ?? 0,
        byStatus,
        byCountry: Object.entries(byCountry).map(([country, count]) => ({ country, count })).sort((a, b) => b.count - a.count).slice(0, 8),
        byOrgType: Object.entries(byOrgType).map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count),
        avgResponseHours,
        conversionRate,
      },
      activity: {
        actionsLast24h: audit24.count ?? 0,
        actionsLast7d: audit7d.count ?? 0,
        topActions,
      },
      risk: { portfolioRiskIndex, pendingDemos, overdueDemos, unassignedDemos, signal },
      esg: {
        countriesCovered: orgsCountries.size,
        governmentOrgs,
        researchOrgs,
        sustainabilitySignal: Math.min(100, sustainabilitySignal),
      },
      supplier: {
        contractorOrgs,
        consultantOrgs,
        avgSupplierScore: Math.min(100, avgSupplierScore),
      },
      financial: {
        estimatedPipelineValueUsd: pipelineValue,
        avgDealSizeUsd,
        note: "Estimated from demo-request organization size bands. Connect ETCONX Finance for booked revenue.",
      },
    };
  });

const askSchema = z.object({ question: z.string().min(2).max(500) });

export const askExecutiveAi = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => askSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: userId,
      _role: "super_admin",
    });
    if (!isAdmin) throw new Error("Forbidden: super_admin role required");

    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("LOVABLE_API_KEY not configured");

    // Re-aggregate quick metrics so the AI has live context
    const metrics = await getExecutiveMetrics();

    const system = `You are the ETCONX Executive AI Copilot, a senior advisor to construction-ecosystem executives.
You analyze live platform telemetry and answer concisely with concrete, prioritized recommendations.
Use the JSON metrics provided as ground truth. Do not invent numbers. If a metric is missing or zero, say so plainly.
Reply in well-structured markdown: a 1-2 sentence headline, then 3-5 bullet insights/actions.`;

    const userPrompt = `LIVE_METRICS:\n\`\`\`json\n${JSON.stringify(metrics, null, 2)}\n\`\`\`\n\nQUESTION: ${data.question}`;

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: system },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (resp.status === 429) throw new Error("Rate limit exceeded. Please retry shortly.");
    if (resp.status === 402) throw new Error("AI credits exhausted. Top up Lovable AI credits to continue.");
    if (!resp.ok) {
      const txt = await resp.text();
      throw new Error(`AI gateway error (${resp.status}): ${txt.slice(0, 200)}`);
    }
    const json = await resp.json();
    const answer: string = json?.choices?.[0]?.message?.content ?? "No response.";
    return { answer, generatedAt: new Date().toISOString() };
  });

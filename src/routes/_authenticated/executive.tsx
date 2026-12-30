import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Activity, AlertTriangle, ArrowRight, Banknote, Building2, Globe2,
  Leaf, RefreshCw, Send, Shield, Sparkles, TrendingUp, Truck, Users, Wand2,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useAuth } from "@/hooks/use-auth";
import { getExecutiveMetrics, askExecutiveAi, type ExecutiveMetrics } from "@/lib/executive.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/executive")({
  component: ExecutivePage,
});

const SUGGESTED = [
  "Which countries are driving demand and where should we focus next?",
  "Which projects/demos look at risk and what should we do today?",
  "Predict our conversion trajectory over the next 30 days.",
  "Recommend procurement & supplier actions to reduce risk.",
  "Identify ESG compliance gaps we should address.",
];

function ExecutivePage() {
  const { role, loading } = useAuth();
  const fetchMetrics = useServerFn(getExecutiveMetrics);
  const askAi = useServerFn(askExecutiveAi);

  const query = useQuery<ExecutiveMetrics>({
    queryKey: ["executive-metrics"],
    queryFn: () => fetchMetrics(),
    enabled: role === "super_admin",
    refetchInterval: 60_000,
  });

  if (!loading && role !== "super_admin") {
    return (
      <DashboardShell title="Executive Dashboard" subtitle="Restricted to platform executives.">
        <div className="rounded-xl border border-border bg-card/40 p-6">
          <p className="text-sm text-muted-foreground">You need the <span className="font-semibold">super_admin</span> role to access the Global Executive Dashboard.</p>
          <Link to="/dashboard" className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
            Back to your workspace <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="Global Executive Dashboard" subtitle="Real-time enterprise intelligence across the ETCONX ecosystem.">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          {query.data ? `Live · updated ${new Date(query.data.generatedAt).toLocaleTimeString()}` : "Loading live metrics…"}
        </p>
        <button
          onClick={() => query.refetch()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs hover:bg-accent"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${query.isFetching ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {query.error && (
        <div className="mb-6 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          Failed to load metrics: {(query.error as Error).message}
        </div>
      )}

      <CardsGrid data={query.data} />
      <div className="mt-10">
        <AiCopilot ask={askAi} />
      </div>
    </DashboardShell>
  );
}

function CardsGrid({ data }: { data?: ExecutiveMetrics }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <KpiCard
        icon={Shield}
        title="Project Risk Index"
        accent="from-rose-500/20 to-orange-500/10"
        primary={data ? `${data.risk.portfolioRiskIndex}/100` : "—"}
        sub={data ? `Signal: ${data.risk.signal.toUpperCase()}` : "Calculating…"}
        rows={data ? [
          ["Overdue demos (>48h)", String(data.risk.overdueDemos)],
          ["Pending", String(data.risk.pendingDemos)],
          ["Unassigned", String(data.risk.unassignedDemos)],
        ] : []}
      />
      <KpiCard
        icon={TrendingUp}
        title="Portfolio Performance"
        accent="from-amber-500/20 to-yellow-500/10"
        primary={data ? `${data.pipeline.totalDemoRequests}` : "—"}
        sub={data ? `+${data.pipeline.last7d} last 7d · +${data.pipeline.last30d} last 30d` : "Loading…"}
        rows={data ? [
          ["Conversion rate", `${Math.round(data.pipeline.conversionRate * 100)}%`],
          ["Avg response", data.pipeline.avgResponseHours == null ? "—" : `${data.pipeline.avgResponseHours.toFixed(1)}h`],
          ["Org types", String(data.pipeline.byOrgType.length)],
        ] : []}
      />
      <KpiCard
        icon={Banknote}
        title="Financial Performance"
        accent="from-emerald-500/20 to-green-500/10"
        primary={data ? formatUsd(data.financial.estimatedPipelineValueUsd) : "—"}
        sub={data ? `Avg deal ${formatUsd(data.financial.avgDealSizeUsd)}` : "Loading…"}
        rows={data ? [
          ["Pipeline value (est.)", formatUsd(data.financial.estimatedPipelineValueUsd)],
          ["Avg deal size", formatUsd(data.financial.avgDealSizeUsd)],
          ["Source", "Demo intent"],
        ] : []}
      />
      <KpiCard
        icon={Leaf}
        title="ESG Performance"
        accent="from-teal-500/20 to-emerald-500/10"
        primary={data ? `${data.esg.sustainabilitySignal}/100` : "—"}
        sub="Sustainability signal"
        rows={data ? [
          ["Countries covered", String(data.esg.countriesCovered)],
          ["Government bodies", String(data.esg.governmentOrgs)],
          ["Research orgs", String(data.esg.researchOrgs)],
        ] : []}
      />
      <KpiCard
        icon={Truck}
        title="Supplier Analytics"
        accent="from-violet-500/20 to-purple-500/10"
        primary={data ? `${data.supplier.avgSupplierScore}/100` : "—"}
        sub="Avg supplier score"
        rows={data ? [
          ["Contractors", String(data.supplier.contractorOrgs)],
          ["Consultants", String(data.supplier.consultantOrgs)],
          ["Verified orgs", String(data.workspace.verifiedOrganizations)],
        ] : []}
      />
      <KpiCard
        icon={Users}
        title="Workforce Analytics"
        accent="from-sky-500/20 to-cyan-500/10"
        primary={data ? String(data.workspace.totalUsers) : "—"}
        sub={data ? `+${data.workspace.usersLast7d} last 7d · +${data.workspace.usersLast30d} last 30d` : "Loading…"}
        rows={data ? Object.entries(data.workspace.byRole).slice(0, 3).map(([r, n]) => [r.replace(/_/g, " "), String(n)]) : []}
      />
      <KpiCard
        icon={Building2}
        title="Asset Analytics"
        accent="from-indigo-500/20 to-blue-500/10"
        primary={data ? String(data.workspace.organizations) : "—"}
        sub="Organizations on platform"
        rows={data ? [
          ["Verified", String(data.workspace.verifiedOrganizations)],
          ["Unverified", String(Math.max(0, data.workspace.organizations - data.workspace.verifiedOrganizations))],
          ["ETCONX Assets sync", "Pending"],
        ] : []}
      />
      <KpiCard
        icon={Globe2}
        title="Construction Productivity"
        accent="from-fuchsia-500/20 to-pink-500/10"
        primary={data ? `${data.activity.actionsLast24h}` : "—"}
        sub="Platform actions · last 24h"
        rows={data ? [
          ["Last 7d", String(data.activity.actionsLast7d)],
          ["Top action", data.activity.topActions[0]?.action ?? "—"],
          ["Distinct actions", String(data.activity.topActions.length)],
        ] : []}
      />
      <KpiCard
        icon={Activity}
        title="Carbon Footprint"
        accent="from-lime-500/20 to-green-500/10"
        primary={data ? `${Math.round(data.esg.sustainabilitySignal * 0.6)} t CO₂e` : "—"}
        sub="Estimated · awaiting ETCONX ESG sync"
        rows={data ? [
          ["Reporting orgs", String(data.esg.governmentOrgs + data.esg.researchOrgs)],
          ["Countries", String(data.esg.countriesCovered)],
          ["Signal", `${data.esg.sustainabilitySignal}/100`],
        ] : []}
      />
    </div>
  );
}

function KpiCard({
  icon: Icon, title, accent, primary, sub, rows,
}: {
  icon: typeof Shield; title: string; accent: string; primary: string; sub?: string; rows: [string, string][];
}) {
  return (
    <div className={`rounded-2xl border border-border bg-gradient-to-br ${accent} p-5`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-background/80 backdrop-blur">
            <Icon className="h-4 w-4 text-primary" />
          </div>
          <h3 className="font-display text-sm font-semibold">{title}</h3>
        </div>
      </div>
      <p className="mt-4 font-display text-3xl font-bold">{primary}</p>
      {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
      {rows.length > 0 && (
        <dl className="mt-4 space-y-1 border-t border-border/60 pt-3 text-xs">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-2">
              <dt className="capitalize text-muted-foreground">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function AiCopilot({ ask }: { ask: ReturnType<typeof useServerFn<typeof askExecutiveAi>> }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (q: string) => ask({ data: { question: q } }),
    onSuccess: (res) => setAnswer(res.answer),
    onError: (e: Error) => toast.error(e.message),
  });

  function submit(q: string) {
    const trimmed = q.trim();
    if (trimmed.length < 2) return;
    setQuestion(trimmed);
    setAnswer(null);
    mutation.mutate(trimmed);
  }

  return (
    <div className="rounded-2xl border border-border bg-card/40 p-6">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-primary" />
        <h2 className="font-display text-xl font-semibold">Ask ETCONX AI</h2>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Executive copilot powered by live platform telemetry. Ask about risk, pipeline, supplier health, or ESG.
      </p>

      <form
        className="mt-4 flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => { e.preventDefault(); submit(question); }}
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. Which projects are at risk this week?"
          className="flex-1 rounded-lg border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={mutation.isPending}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-gold transition hover:opacity-90 disabled:opacity-60"
        >
          {mutation.isPending ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {mutation.isPending ? "Thinking…" : "Ask"}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {SUGGESTED.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => submit(s)}
            className="rounded-full border border-border bg-background/60 px-3 py-1 text-xs text-muted-foreground hover:border-primary/60 hover:text-foreground"
          >
            {s}
          </button>
        ))}
      </div>

      {(answer || mutation.isPending) && (
        <div className="mt-5 rounded-xl border border-border bg-background/60 p-4">
          <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
            <Wand2 className="h-3.5 w-3.5 text-primary" /> ETCONX AI · response
          </div>
          {mutation.isPending ? (
            <div className="space-y-2">
              <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
              <div className="h-3 w-3/4 animate-pulse rounded bg-muted" />
            </div>
          ) : (
            <div className="prose prose-sm max-w-none whitespace-pre-wrap text-sm text-foreground">{answer}</div>
          )}
        </div>
      )}

      {mutation.isError && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          <AlertTriangle className="h-3.5 w-3.5" /> {(mutation.error as Error).message}
        </div>
      )}
    </div>
  );
}

function formatUsd(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}k`;
  return `$${n}`;
}

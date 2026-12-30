import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { getProjectsDashboard, askProjectsAi } from "@/lib/projects.functions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, AlertTriangle, Building2, DollarSign, Activity, Loader2, ShieldAlert, FileQuestion, GitCompare, ListChecks } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/apps/projects/")({
  component: OverviewPage,
});

function OverviewPage() {
  const dashFn = useServerFn(getProjectsDashboard);
  const { data, isLoading } = useQuery({
    queryKey: ["projects-dashboard"],
    queryFn: () => dashFn(),
    refetchInterval: 60_000,
  });

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  if (!data) return <p className="text-muted-foreground">No data.</p>;

  const fmt = (n: number) => new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(n);
  const fmtCur = (n: number) => new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(n);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Kpi title="Total Projects" value={fmt(data.totalProjects)} icon={<Building2 className="h-4 w-4" />} subtitle={`${data.activeProjects} active`} />
        <Kpi title="Portfolio Budget" value={fmtCur(data.totalBudgetUsd)} icon={<DollarSign className="h-4 w-4" />} subtitle="Combined budgets" />
        <Kpi title="Avg Progress" value={`${data.avgProgress}%`} icon={<Activity className="h-4 w-4" />} subtitle="Across all projects" />
        <Kpi title="High Risks Open" value={fmt(data.highRisks)} icon={<ShieldAlert className="h-4 w-4" />} subtitle="Score ≥ 15" tone={data.highRisks > 0 ? "danger" : "ok"} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Kpi title="Open Issues" value={fmt(data.openIssues)} icon={<AlertTriangle className="h-4 w-4" />} subtitle="Awaiting action" />
        <Kpi title="Open RFIs" value={fmt(data.openRfis)} icon={<FileQuestion className="h-4 w-4" />} subtitle="Pending response" />
        <Kpi title="Pending COs" value={fmt(data.pendingChangeOrders)} icon={<GitCompare className="h-4 w-4" />} subtitle="Draft / in review" />
        <Kpi title="Safety Incidents" value={fmt(data.openSafetyIncidents)} icon={<ListChecks className="h-4 w-4" />} subtitle="Open" tone={data.openSafetyIncidents > 0 ? "danger" : "ok"} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Project Health</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-2 text-center">
              {(["green", "amber", "red", "unknown"] as const).map((h) => (
                <div key={h} className="rounded-lg border border-border bg-background/60 p-3">
                  <div className={`mx-auto h-2 w-8 rounded ${
                    h === "green" ? "bg-emerald-500" : h === "amber" ? "bg-amber-500" : h === "red" ? "bg-rose-500" : "bg-muted-foreground"
                  }`} />
                  <p className="mt-2 text-2xl font-bold">{data.byHealth[h] ?? 0}</p>
                  <p className="text-xs uppercase text-muted-foreground">{h}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Projects by Country</CardTitle></CardHeader>
          <CardContent>
            {Object.keys(data.byCountry).length === 0 ? (
              <p className="text-sm text-muted-foreground">No projects yet.</p>
            ) : (
              <div className="space-y-2">
                {Object.entries(data.byCountry).slice(0, 8).map(([country, count]) => (
                  <div key={country} className="flex items-center justify-between text-sm">
                    <span>{country}</span>
                    <Badge variant="secondary">{count}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Recent Projects</CardTitle>
          <Link to="/apps/projects/list" className="text-sm text-primary hover:underline">View all →</Link>
        </CardHeader>
        <CardContent>
          {data.projects.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-6 text-center">
              <p className="text-sm text-muted-foreground">No projects yet.</p>
              <Link to="/apps/projects/list" className="mt-3 inline-block text-sm text-primary hover:underline">Create your first project →</Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase text-muted-foreground">
                  <tr><th className="py-2 pr-3">Name</th><th className="pr-3">Country</th><th className="pr-3">Status</th><th className="pr-3">Health</th><th className="pr-3">Progress</th><th></th></tr>
                </thead>
                <tbody>
                  {data.projects.slice(0, 8).map((p) => (
                    <tr key={p.id} className="border-t border-border">
                      <td className="py-2 pr-3 font-medium">{p.name}</td>
                      <td className="pr-3 text-muted-foreground">{p.country}</td>
                      <td className="pr-3"><Badge variant="outline">{p.status}</Badge></td>
                      <td className="pr-3"><HealthDot health={p.health ?? "unknown"} /></td>
                      <td className="pr-3 text-muted-foreground">{Number(p.progress_percent ?? 0)}%</td>
                      <td className="text-right">
                        <Link to="/apps/projects/$projectId" params={{ projectId: p.id }} className="text-primary hover:underline">Open</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <AiCopilot />
    </div>
  );
}

function Kpi({ title, value, subtitle, icon, tone }: { title: string; value: string; subtitle?: string; icon: React.ReactNode; tone?: "ok" | "danger" }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-xs uppercase tracking-wide">{title}</span>
          {icon}
        </div>
        <p className={`mt-2 font-display text-2xl font-bold ${tone === "danger" ? "text-rose-500" : ""}`}>{value}</p>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </CardContent>
    </Card>
  );
}

function HealthDot({ health }: { health: string }) {
  const color = health === "green" ? "bg-emerald-500" : health === "amber" ? "bg-amber-500" : health === "red" ? "bg-rose-500" : "bg-muted-foreground";
  return <span className="inline-flex items-center gap-1.5 text-xs"><span className={`h-2 w-2 rounded-full ${color}`} />{health}</span>;
}

function AiCopilot() {
  const askFn = useServerFn(askProjectsAi);
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const ask = useMutation({
    mutationFn: (question: string) => askFn({ data: { question } }),
    onSuccess: (r) => setAnswer(r.answer),
    onError: (e) => toast.error((e as Error).message),
  });
  const prompts = ["Which projects are at risk?", "What is the portfolio risk score?", "Recommend cost savings opportunities."];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Sparkles className="h-4 w-4 text-primary" /> ETCONX Projects AI Copilot</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {prompts.map((p) => (
            <button key={p} onClick={() => setQ(p)} className="rounded-full border border-border bg-background/60 px-3 py-1 text-xs hover:bg-accent">{p}</button>
          ))}
        </div>
        <Textarea value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about your portfolio…" rows={2} />
        <Button onClick={() => q.trim() && ask.mutate(q)} disabled={ask.isPending || !q.trim()}>
          {ask.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />} Ask
        </Button>
        {answer && (
          <div className="rounded-lg border border-border bg-background/60 p-4 text-sm whitespace-pre-wrap">{answer}</div>
        )}
      </CardContent>
    </Card>
  );
}

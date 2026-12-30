import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getExecReport } from "@/lib/projects.functions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Printer, Loader2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/apps/projects/exec-report")({
  component: ExecReportPage,
});

function ExecReportPage() {
  const fn = useServerFn(getExecReport);
  const { data, isLoading } = useQuery({ queryKey: ["exec-report"], queryFn: () => fn() });

  if (isLoading || !data) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h2 className="font-display text-2xl font-bold">Executive Reporting Pack</h2>
          <p className="text-sm text-muted-foreground">Board-level portfolio, EVM, ESG and risk summary. Generated {new Date(data.generated_at).toLocaleString()}.</p>
        </div>
        <Button onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" /> Print / Save as PDF</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Kpi label="Projects" value={data.projects.length} />
        <Kpi label="Portfolios" value={data.portfolios.length} />
        <Kpi label="Total budget" value={data.totals.totalBudget.toLocaleString()} />
        <Kpi label="Avg ESG" value={`${data.totals.avgEsg}/100`} />
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Portfolios</CardTitle></CardHeader>
        <CardContent>
          <ReportTable
            head={["Name", "Capital allocation", "Currency", "ESG"]}
            rows={data.portfolios.map((p) => [p.name, Number(p.capital_allocation ?? 0).toLocaleString(), p.currency, `${p.esg_score ?? 0}`])}
            empty="No portfolios."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Projects — EVM roll-up</CardTitle></CardHeader>
        <CardContent>
          <ReportTable
            head={["Project", "Country", "Status", "Health", "Progress", "Budget", "Actual", "EV", "PV"]}
            rows={data.projects.map((p) => [
              p.name, p.country, p.status, p.health, `${p.progress_percent ?? 0}%`,
              `${Number(p.budget ?? 0).toLocaleString()} ${p.currency ?? ""}`,
              p.cost_actual.toLocaleString(), p.ev.toLocaleString(), p.pv.toLocaleString(),
            ])}
            empty="No projects."
          />
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">High risks (open, score ≥ 15)</CardTitle></CardHeader>
          <CardContent>
            <ReportTable head={["Title", "Score"]} rows={data.highRisks.map((r) => [r.title, `${r.score}`])} empty="None." />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Open safety incidents</CardTitle></CardHeader>
          <CardContent>
            <ReportTable head={["Severity", "Status"]} rows={data.openSafety.map((s) => [s.severity, s.status])} empty="None." />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">ESG disclosure summary</CardTitle></CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Portfolio-weighted ESG score {data.totals.avgEsg}/100. Multi-country footprint: {Object.keys(data.totals.byCountry).length} countries — {Object.entries(data.totals.byCountry).map(([c, n]) => `${c} (${n})`).join(", ") || "—"}.
        </CardContent>
      </Card>
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string | number }) {
  return (
    <Card><CardContent className="p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold">{value}</p>
    </CardContent></Card>
  );
}

function ReportTable({ head, rows, empty }: { head: string[]; rows: (string | number)[][]; empty: string }) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-xs uppercase text-muted-foreground">
          <tr>{head.map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-border">
              {r.map((c, j) => <td key={j} className="py-1.5 pr-3">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

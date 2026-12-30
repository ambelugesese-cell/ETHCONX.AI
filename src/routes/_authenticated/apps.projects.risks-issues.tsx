import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listChildren } from "@/lib/projects.functions";
import { ProjectPicker } from "@/components/projects/ProjectPicker";
import { CrudPanel, type FieldDef } from "@/components/projects/CrudPanel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert } from "lucide-react";

export const Route = createFileRoute("/_authenticated/apps/projects/risks-issues")({
  component: RisksIssuesPage,
});

const STATUSES = ["open", "in_review", "approved", "closed"];
const CATEGORIES = ["technical", "commercial", "schedule", "cost", "hse", "quality", "environmental", "political", "resource", "design", "procurement", "contractual"];
const RESPONSES = ["avoid", "mitigate", "transfer", "accept"];
const PRIORITY = ["low", "medium", "high", "critical"];

const riskFields: FieldDef[] = [
  { key: "title", label: "Risk", required: true },
  { key: "category", label: "Category", type: "select", options: CATEGORIES, default: "technical" },
  { key: "probability", label: "Prob (1-5)", type: "number", default: 3 },
  { key: "impact", label: "Impact (1-5)", type: "number", default: 3 },
  { key: "score", label: "Score", type: "number", default: 9 },
  { key: "response", label: "Response", type: "select", options: RESPONSES, default: "mitigate" },
  { key: "due_date", label: "Due", type: "date" },
  { key: "status", label: "Status", type: "select", options: STATUSES, default: "open" },
  { key: "description", label: "Description", type: "textarea", hideInTable: true },
  { key: "mitigation", label: "Mitigation / contingency", type: "textarea", hideInTable: true },
];

const issueFields: FieldDef[] = [
  { key: "title", label: "Issue", required: true },
  { key: "priority", label: "Priority", type: "select", options: PRIORITY, default: "medium" },
  { key: "due_date", label: "Due", type: "date" },
  { key: "status", label: "Status", type: "select", options: STATUSES, default: "open" },
  { key: "description", label: "Description", type: "textarea", hideInTable: true },
  { key: "root_cause", label: "Root cause", type: "textarea", hideInTable: true },
  { key: "resolution", label: "Corrective action / resolution", type: "textarea", hideInTable: true },
];

type Row = Record<string, unknown>;

function RisksIssuesPage() {
  const [projectId, setProjectId] = useState<string | undefined>();
  const listFn = useServerFn(listChildren);

  const { data: risks = [] } = useQuery({
    queryKey: ["children", "risks", projectId],
    queryFn: () => listFn({ data: { table: "risks", projectId: projectId! } }) as Promise<Row[]>,
    enabled: !!projectId,
  });
  const { data: issues = [] } = useQuery({
    queryKey: ["children", "issues", projectId],
    queryFn: () => listFn({ data: { table: "issues", projectId: projectId! } }) as Promise<Row[]>,
    enabled: !!projectId,
  });

  const t = new Date().toISOString().slice(0, 10);
  const openRisks = risks.filter((r) => r.status !== "closed");
  const openIssues = issues.filter((r) => r.status !== "closed");

  const matrix: Row[][][] = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => [] as Row[]));
  for (const r of openRisks) {
    const p = Math.min(5, Math.max(1, Number(r.probability ?? 3)));
    const i = Math.min(5, Math.max(1, Number(r.impact ?? 3)));
    matrix[5 - p]![i - 1]!.push(r);
  }
  const cellTone = (p: number, i: number) => {
    const s = p * i;
    return s >= 15 ? "bg-rose-500/25 border-rose-500/50" : s >= 8 ? "bg-amber-500/20 border-amber-500/40" : "bg-emerald-500/15 border-emerald-500/40";
  };

  return (
    <div className="space-y-4">
      <ProjectPicker projectId={projectId} onChange={setProjectId} title="Risks & Issues — registers, matrix and escalation" icon={<ShieldAlert className="h-5 w-5" />} />

      {projectId && (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <Stat label="Open risks" value={openRisks.length} />
            <Stat label="High risks (≥15)" value={openRisks.filter((r) => Number(r.score ?? 0) >= 15).length} danger={openRisks.some((r) => Number(r.score ?? 0) >= 15)} />
            <Stat label="Open issues" value={openIssues.length} />
            <Stat label="Overdue" value={[...openRisks, ...openIssues].filter((r) => r.due_date && String(r.due_date) < t).length} danger />
          </div>

          <Card>
            <CardHeader><CardTitle className="text-base">Risk matrix (probability × impact)</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-6 gap-1 text-xs">
                <div />
                {[1, 2, 3, 4, 5].map((i) => <div key={i} className="text-center text-muted-foreground">I{i}</div>)}
                {[5, 4, 3, 2, 1].map((p, rowIdx) => (
                  <>
                    <div key={`p${p}`} className="flex items-center justify-center text-muted-foreground">P{p}</div>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={`${p}-${i}`} className={`flex min-h-12 items-center justify-center rounded border ${cellTone(p, i)}`}>
                        {matrix[rowIdx]![i - 1]!.length > 0 && <span className="font-semibold">{matrix[rowIdx]![i - 1]!.length}</span>}
                      </div>
                    ))}
                  </>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Top risks</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {openRisks.length === 0 && <p className="text-sm text-muted-foreground">No open risks.</p>}
              {[...openRisks].sort((a, b) => Number(b.score ?? 0) - Number(a.score ?? 0)).slice(0, 6).map((r) => (
                <div key={String(r.id)} className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-sm">
                  <Badge variant={Number(r.score ?? 0) >= 15 ? "destructive" : "outline"}>{Number(r.score ?? 0)}</Badge>
                  <span className="font-medium">{String(r.title)}</span>
                  <span className="text-xs text-muted-foreground">{String(r.category ?? "")} · {String(r.response ?? "")}</span>
                  <span className="ml-auto text-xs text-muted-foreground">due {String(r.due_date ?? "—")}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Tabs defaultValue="risks">
            <TabsList><TabsTrigger value="risks">Risk register</TabsTrigger><TabsTrigger value="issues">Issue register</TabsTrigger></TabsList>
            <TabsContent value="risks" className="mt-4">
              <CrudPanel table="risks" projectId={projectId} title="Risk register" fields={riskFields} emptyText="No risks registered." />
            </TabsContent>
            <TabsContent value="issues" className="mt-4">
              <CrudPanel table="issues" projectId={projectId} title="Issue register" fields={issueFields} emptyText="No issues registered." />
            </TabsContent>
          </Tabs>
        </>
      )}
      {!projectId && <p className="text-sm text-muted-foreground">Pick a project to manage risks and issues.</p>}
    </div>
  );
}

function Stat({ label, value, danger }: { label: string; value: number; danger?: boolean }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className={`mt-1 font-display text-2xl font-bold ${danger && value > 0 ? "text-destructive" : ""}`}>{value}</p>
      </CardContent>
    </Card>
  );
}

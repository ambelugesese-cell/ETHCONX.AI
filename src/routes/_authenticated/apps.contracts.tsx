import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import {
  listContractProjects, getContractsSummary, listContractRecords, upsertContractRecord,
  deleteContractRecord, signContract, askContractsAi, searchContracts, transitionContractRecord,
  sendForSignature, rejectSignature, getPerformanceScorecards, generateContractDraft,
  suggestClauses, extractObligations, runContractAiTask,
  type ContractTable, type ContractAiTask,
} from "@/lib/contracts.functions";
import { DashboardShell } from "@/components/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  ArrowLeft, Sparkles, Plus, Trash2, Loader2, FileSignature, Library, Handshake, PenLine,
  ShieldCheck, GitPullRequest, Gavel, Scale, FolderSearch, Gauge, Send, Download, Wand2,
  CheckCircle2, XCircle, Search,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/apps/contracts")({
  head: () => ({
    meta: [
      { title: "ETCONX Contracts — Contract Lifecycle Management" },
      { name: "description", content: "Author, negotiate, sign, monitor and enforce construction contracts with AI contract intelligence across claims, changes and disputes." },
      { property: "og:title", content: "ETCONX Contracts — Contract Lifecycle Management" },
      { property: "og:description", content: "Enterprise construction contract lifecycle management with AI contract intelligence." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContractsPage,
});

type FieldDef = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "number" | "date" | "select";
  options?: string[];
  required?: boolean;
};

const RISK = ["low", "medium", "high", "critical"];
const WORKFLOW = ["draft", "open", "in_review", "approved", "rejected", "closed"];
const CONTRACT_STATUS = ["draft", "under_negotiation", "pending_signature", "executed", "suspended", "terminated", "closed"];
const FORMS = ["FIDIC Red Book", "FIDIC Yellow Book", "FIDIC Silver Book", "NEC4 ECC", "JCT", "AIA", "EPC", "Design-Build", "Consultancy", "Subcontract", "Supply", "Framework", "Bespoke"];

const sel = (o: string[]) => o;

const FIELDS: Record<ContractTable, FieldDef[]> = {
  contracts: [
    { key: "title", label: "Contract title", required: true },
    { key: "contract_number", label: "Contract number" },
    { key: "contract_form", label: "Standard form", type: "select", options: sel(FORMS) },
    { key: "contract_type", label: "Type (main/sub/consultancy/supply)" },
    { key: "employer", label: "Employer / Client" },
    { key: "counterparty", label: "Counterparty" },
    { key: "counterparty_country", label: "Counterparty country" },
    { key: "value", label: "Contract value", type: "number" },
    { key: "currency", label: "Currency (ISO)" },
    { key: "start_date", label: "Commencement", type: "date" },
    { key: "end_date", label: "Completion", type: "date" },
    { key: "governing_law", label: "Governing law" },
    { key: "dispute_forum", label: "Dispute forum" },
    { key: "language", label: "Language" },
    { key: "payment_terms", label: "Payment terms" },
    { key: "retention_percent", label: "Retention %", type: "number" },
    { key: "liquidated_damages", label: "Liquidated damages" },
    { key: "risk_level", label: "Risk level", type: "select", options: sel(RISK) },
    { key: "status", label: "Status", type: "select", options: sel(CONTRACT_STATUS) },
    { key: "notes", label: "Notes", type: "textarea" },
    { key: "body", label: "Contract body (markdown)", type: "textarea" },
  ],
  contract_clauses: [
    { key: "title", label: "Clause title", required: true },
    { key: "clause_ref", label: "Clause reference" },
    { key: "category", label: "Category (payment/time/risk/…)" },
    { key: "contract_form", label: "Applies to form", type: "select", options: sel(FORMS) },
    { key: "jurisdiction", label: "Jurisdiction" },
    { key: "risk_level", label: "Risk level", type: "select", options: sel(RISK) },
    { key: "standard_text", label: "Standard text", type: "textarea" },
    { key: "fallback_text", label: "Fallback text", type: "textarea" },
    { key: "guidance", label: "Drafting guidance", type: "textarea" },
  ],
  contract_negotiations: [
    { key: "clause_ref", label: "Clause reference", required: true },
    { key: "round", label: "Round", type: "number" },
    { key: "party", label: "Party" },
    { key: "position", label: "Our position", type: "textarea" },
    { key: "proposed_text", label: "Original / proposed text", type: "textarea" },
    { key: "counter_text", label: "Counter text (redline)", type: "textarea" },
    { key: "risk_level", label: "Risk level", type: "select", options: sel(RISK) },
    { key: "status", label: "Status", type: "select", options: sel(WORKFLOW) },
    { key: "outcome", label: "Outcome", type: "textarea" },
  ],
  contract_signatures: [
    { key: "signatory_name", label: "Signatory name", required: true },
    { key: "signatory_role", label: "Role / title" },
    { key: "organization", label: "Organization" },
    { key: "email", label: "Email" },
    { key: "method", label: "Method (e-sign/wet ink)" },
    { key: "status", label: "Status", type: "select", options: sel(WORKFLOW) },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  contract_compliance: [
    { key: "obligation", label: "Obligation", required: true },
    { key: "category", label: "Category (insurance/bond/permit/notice/…)" },
    { key: "clause_ref", label: "Clause reference" },
    { key: "responsible_party", label: "Responsible party" },
    { key: "frequency", label: "Frequency" },
    { key: "due_date", label: "Due date", type: "date" },
    { key: "risk_level", label: "Risk level", type: "select", options: sel(RISK) },
    { key: "status", label: "Status", type: "select", options: sel(WORKFLOW) },
    { key: "evidence_url", label: "Evidence URL" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  contract_variations: [
    { key: "title", label: "Change title", required: true },
    { key: "variation_number", label: "Variation / CO number" },
    { key: "clause_ref", label: "Affected clause" },
    { key: "cost_impact", label: "Cost impact", type: "number" },
    { key: "time_impact_days", label: "Time impact (days)", type: "number" },
    { key: "currency", label: "Currency" },
    { key: "status", label: "Workflow stage", type: "select", options: sel(WORKFLOW) },
    { key: "description", label: "Description & justification", type: "textarea" },
  ],
  contract_claims: [
    { key: "title", label: "Claim title", required: true },
    { key: "claim_number", label: "Claim reference" },
    { key: "claim_type", label: "Type (delay/disruption/variation/EOT/…)" },
    { key: "claimant", label: "Claimant" },
    { key: "respondent", label: "Respondent" },
    { key: "clause_ref", label: "Contract clause" },
    { key: "notice_date", label: "Notice date", type: "date" },
    { key: "submitted_date", label: "Submitted", type: "date" },
    { key: "amount_claimed", label: "Amount claimed", type: "number" },
    { key: "amount_settled", label: "Amount settled", type: "number" },
    { key: "time_claimed_days", label: "Time claimed (days)", type: "number" },
    { key: "currency", label: "Currency" },
    { key: "risk_level", label: "Risk level", type: "select", options: sel(RISK) },
    { key: "status", label: "Status", type: "select", options: sel(WORKFLOW) },
    { key: "entitlement_basis", label: "Entitlement basis", type: "textarea" },
    { key: "description", label: "Cause & narrative", type: "textarea" },
    { key: "resolution", label: "Resolution", type: "textarea" },
  ],
  contract_arbitrations: [
    { key: "case_reference", label: "Case reference", required: true },
    { key: "forum", label: "Forum (ICC/LCIA/DAB/…)" },
    { key: "rules", label: "Rules" },
    { key: "seat", label: "Seat / venue" },
    { key: "tribunal", label: "Tribunal" },
    { key: "filed_date", label: "Filed", type: "date" },
    { key: "hearing_date", label: "Hearing", type: "date" },
    { key: "award_date", label: "Award", type: "date" },
    { key: "amount_awarded", label: "Amount awarded", type: "number" },
    { key: "currency", label: "Currency" },
    { key: "status", label: "Status", type: "select", options: sel(WORKFLOW) },
    { key: "outcome", label: "Outcome", type: "textarea" },
    { key: "notes", label: "Case notes / chronology", type: "textarea" },
  ],
  contract_performance: [
    { key: "kpi", label: "KPI", required: true },
    { key: "period_date", label: "Period", type: "date", required: true },
    { key: "target", label: "Target", type: "number" },
    { key: "actual", label: "Actual", type: "number" },
    { key: "score", label: "Score (0-100)", type: "number" },
    { key: "weight", label: "Weight", type: "number" },
    { key: "trend", label: "Trend (up/flat/down)" },
    { key: "comments", label: "Comments", type: "textarea" },
  ],
};

const money = (n: number, ccy = "USD") =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: ccy, maximumFractionDigits: 0 }).format(n || 0);

function ContractsPage() {
  const listProjectsFn = useServerFn(listContractProjects);
  const summaryFn = useServerFn(getContractsSummary);
  const listFn = useServerFn(listContractRecords);

  const { data: projects } = useQuery({ queryKey: ["contract-projects"], queryFn: () => listProjectsFn() });
  const [projectId, setProjectId] = useState<string | null>(null);
  const activeProjectId = projectId ?? projects?.[0]?.id ?? null;
  const activeProject = projects?.find((p) => p.id === activeProjectId);
  const ccy = activeProject?.currency ?? "USD";

  const { data: summary } = useQuery({
    queryKey: ["contracts-summary", activeProjectId],
    queryFn: () => summaryFn({ data: { projectId: activeProjectId! } }),
    enabled: !!activeProjectId,
    refetchInterval: 60_000,
  });

  const { data: contracts } = useQuery({
    queryKey: ["contracts", "contracts", activeProjectId],
    queryFn: () => listFn({ data: { projectId: activeProjectId!, table: "contracts" } }),
    enabled: !!activeProjectId,
  });

  const [contractId, setContractId] = useState<string | null>(null);
  const activeContractId = contractId ?? (contracts?.[0]?.id ? String(contracts[0].id) : null);

  return (
    <DashboardShell title="ETCONX Contracts" subtitle="Construction Contract Lifecycle Management · FIDIC · NEC · JCT · AIA · EPC">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link to="/apps" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> All super apps
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Label className="text-xs text-muted-foreground">Project</Label>
          <Select value={activeProjectId ?? ""} onValueChange={(v) => { setProjectId(v); setContractId(null); }}>
            <SelectTrigger className="w-64"><SelectValue placeholder="Select a project" /></SelectTrigger>
            <SelectContent>
              {(projects ?? []).map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.name}{p.code ? ` · ${p.code}` : ""}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Label className="text-xs text-muted-foreground">Contract</Label>
          <Select value={activeContractId ?? ""} onValueChange={setContractId}>
            <SelectTrigger className="w-64"><SelectValue placeholder="All contracts" /></SelectTrigger>
            <SelectContent>
              {((contracts ?? []) as Record<string, unknown>[]).map((c) => (
                <SelectItem key={String(c.id)} value={String(c.id)}>
                  {String(c.title)}{c.contract_number ? ` · ${String(c.contract_number)}` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {!activeProjectId ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">
          No projects yet. <Link to="/apps/projects/list" className="text-primary hover:underline">Create one in ETCONX Projects</Link>.
        </CardContent></Card>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
            <Kpi icon={<FileSignature className="h-4 w-4" />} label="Contracts" value={summary?.contracts_total ?? 0} />
            <Kpi icon={<CheckCircle2 className="h-4 w-4" />} label="Executed" value={summary?.contracts_executed ?? 0} />
            <Kpi icon={<Scale className="h-4 w-4" />} label="Portfolio value" value={money(summary?.contract_value ?? 0, ccy)} />
            <Kpi icon={<PenLine className="h-4 w-4" />} label="Signatures pending" value={summary?.signatures_pending ?? 0} tone={(summary?.signatures_pending ?? 0) > 0 ? "amber" : "default"} />
            <Kpi icon={<ShieldCheck className="h-4 w-4" />} label="Compliance overdue" value={summary?.compliance_overdue ?? 0} tone={(summary?.compliance_overdue ?? 0) > 0 ? "red" : "default"} />
            <Kpi icon={<Gavel className="h-4 w-4" />} label="Open claims" value={summary?.claims_open ?? 0} tone={(summary?.claims_open ?? 0) > 0 ? "amber" : "default"} />
            <Kpi icon={<Gauge className="h-4 w-4" />} label="Avg performance" value={summary?.avg_performance ?? 0} />
          </div>

          <Tabs defaultValue="authoring">
            <TabsList className="flex h-auto flex-wrap">
              <TabsTrigger value="authoring"><FileSignature className="mr-1.5 h-3.5 w-3.5" />Authoring</TabsTrigger>
              <TabsTrigger value="clauses"><Library className="mr-1.5 h-3.5 w-3.5" />Clause Library</TabsTrigger>
              <TabsTrigger value="negotiation"><Handshake className="mr-1.5 h-3.5 w-3.5" />Negotiation</TabsTrigger>
              <TabsTrigger value="signatures"><PenLine className="mr-1.5 h-3.5 w-3.5" />Digital Signatures</TabsTrigger>
              <TabsTrigger value="compliance"><ShieldCheck className="mr-1.5 h-3.5 w-3.5" />Compliance</TabsTrigger>
              <TabsTrigger value="changes"><GitPullRequest className="mr-1.5 h-3.5 w-3.5" />Change Mgmt</TabsTrigger>
              <TabsTrigger value="claims"><Gavel className="mr-1.5 h-3.5 w-3.5" />Claims</TabsTrigger>
              <TabsTrigger value="arbitration"><Scale className="mr-1.5 h-3.5 w-3.5" />Arbitration</TabsTrigger>
              <TabsTrigger value="repository"><FolderSearch className="mr-1.5 h-3.5 w-3.5" />Repository</TabsTrigger>
              <TabsTrigger value="performance"><Gauge className="mr-1.5 h-3.5 w-3.5" />Performance</TabsTrigger>
              <TabsTrigger value="ai"><Sparkles className="mr-1.5 h-3.5 w-3.5" />AI Copilot</TabsTrigger>
            </TabsList>

            <TabsContent value="authoring">
              <AuthoringPanel projectId={activeProjectId} contractId={activeContractId} />
            </TabsContent>
            <TabsContent value="clauses">
              <ClauseLibraryPanel projectId={activeProjectId} contractId={activeContractId} />
            </TabsContent>
            <TabsContent value="negotiation">
              <CrudPanel projectId={activeProjectId} contractId={activeContractId} table="contract_negotiations"
                title="Contract Negotiation" subtitle="Clause-by-clause rounds, redlines, counteroffers and approvals"
                workflow aiTask="negotiation" />
            </TabsContent>
            <TabsContent value="signatures">
              <SignaturesPanel projectId={activeProjectId} contractId={activeContractId} />
            </TabsContent>
            <TabsContent value="compliance">
              <CompliancePanel projectId={activeProjectId} contractId={activeContractId} />
            </TabsContent>
            <TabsContent value="changes">
              <CrudPanel projectId={activeProjectId} contractId={activeContractId} table="contract_variations"
                title="Change Management" subtitle="Change request → technical → commercial → contract review → approval. Approval posts cost + change order to the project."
                workflow aiTask="change_impact" />
            </TabsContent>
            <TabsContent value="claims">
              <CrudPanel projectId={activeProjectId} contractId={activeContractId} table="contract_claims"
                title="Claims Management" subtitle="Event → notice → evidence → entitlement → quantum → submission → settlement. Rejection opens a dispute record."
                workflow aiTask="claim_assess" />
            </TabsContent>
            <TabsContent value="arbitration">
              <CrudPanel projectId={activeProjectId} contractId={activeContractId} table="contract_arbitrations"
                title="Arbitration & Dispute Records" subtitle="Cases, tribunals, submissions, hearings, awards and enforcement"
                workflow aiTask="chronology" />
            </TabsContent>
            <TabsContent value="repository">
              <RepositoryPanel projectId={activeProjectId} currency={ccy} />
            </TabsContent>
            <TabsContent value="performance">
              <PerformancePanel projectId={activeProjectId} contractId={activeContractId} />
            </TabsContent>
            <TabsContent value="ai">
              <AiCopilot projectId={activeProjectId} />
            </TabsContent>
          </Tabs>
        </>
      )}
    </DashboardShell>
  );
}

// ---------------- shared ----------------

function Kpi({ icon, label, value, tone = "default" }: { icon: React.ReactNode; label: string; value: number | string; tone?: "default" | "amber" | "red" }) {
  const cls = tone === "red" ? "border-destructive/40 bg-destructive/5" : tone === "amber" ? "border-amber-500/40 bg-amber-500/5" : "";
  return (
    <Card className={cls}>
      <CardContent className="p-3">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">{icon}{label}</div>
        <div className="mt-1 font-display text-lg font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}

function labelOf(row: Record<string, unknown>) {
  return String(row.title ?? row.obligation ?? row.kpi ?? row.signatory_name ?? row.case_reference ?? row.clause_ref ?? row.id);
}

function RecordForm({ table, initial, onSubmit, submitting }: {
  table: ContractTable; initial?: Record<string, unknown>; onSubmit: (p: Record<string, unknown>) => void; submitting: boolean;
}) {
  const fields = FIELDS[table];
  const [state, setState] = useState<Record<string, unknown>>(initial ?? {});
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const payload: Record<string, unknown> = {};
        for (const f of fields) {
          const v = state[f.key];
          if (v === undefined || v === "") continue;
          payload[f.key] = f.type === "number" ? Number(v) : v;
        }
        onSubmit(payload);
      }}
      className="space-y-3"
    >
      <div className="grid max-h-[60vh] gap-3 overflow-y-auto pr-1 md:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key} className={f.type === "textarea" ? "md:col-span-2" : ""}>
            <Label className="text-xs">{f.label}{f.required && <span className="text-destructive"> *</span>}</Label>
            {f.type === "textarea" ? (
              <Textarea rows={4} value={String(state[f.key] ?? "")} onChange={(e) => setState((s) => ({ ...s, [f.key]: e.target.value }))} />
            ) : f.type === "select" ? (
              <Select value={String(state[f.key] ?? "")} onValueChange={(v) => setState((s) => ({ ...s, [f.key]: v }))}>
                <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                <SelectContent>
                  {f.options?.map((o) => <SelectItem key={o} value={o} className="capitalize">{o.replace(/_/g, " ")}</SelectItem>)}
                </SelectContent>
              </Select>
            ) : (
              <Input
                type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                step={f.type === "number" ? "any" : undefined}
                required={f.required}
                value={String(state[f.key] ?? "")}
                onChange={(e) => setState((s) => ({ ...s, [f.key]: e.target.value }))}
              />
            )}
          </div>
        ))}
      </div>
      <DialogFooter>
        <Button type="submit" disabled={submitting}>{submitting && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}Save</Button>
      </DialogFooter>
    </form>
  );
}

function useRecords(projectId: string, table: ContractTable, contractId?: string | null) {
  const listFn = useServerFn(listContractRecords);
  return useQuery({
    queryKey: ["contracts", table, projectId, contractId ?? "all"],
    queryFn: () => listFn({ data: { projectId, table, ...(contractId && table !== "contracts" ? { contractId } : {}) } }),
  });
}

function exportCsv(rows: Record<string, unknown>[], name: string) {
  if (!rows.length) return toast.error("Nothing to export");
  const keys = Object.keys(rows[0]);
  const csv = [keys.join(","), ...rows.map((r) => keys.map((k) => `"${String(r[k] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url; a.download = `${name}.csv`; a.click();
  URL.revokeObjectURL(url);
}

function CrudPanel({ projectId, contractId, table, title, subtitle, workflow, aiTask, extraRowActions }: {
  projectId: string; contractId?: string | null; table: ContractTable; title: string; subtitle: string;
  workflow?: boolean; aiTask?: ContractAiTask;
  extraRowActions?: (row: Record<string, unknown>) => React.ReactNode;
}) {
  const qc = useQueryClient();
  const upsertFn = useServerFn(upsertContractRecord);
  const deleteFn = useServerFn(deleteContractRecord);
  const transitionFn = useServerFn(transitionContractRecord);
  const aiFn = useServerFn(runContractAiTask);

  const { data: rows, isLoading } = useRecords(projectId, table, contractId);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [q, setQ] = useState("");
  const [analysis, setAnalysis] = useState<string | null>(null);

  const invalidate = () => qc.invalidateQueries({ queryKey: ["contracts"] });

  const saveMut = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      upsertFn({ data: { projectId, table, payload, ...(editing?.id ? { id: String(editing.id) } : {}), ...(contractId ? { contractId } : {}) } }),
    onSuccess: () => { setOpen(false); setEditing(null); invalidate(); toast.success("Saved"); },
    onError: (e: Error) => toast.error(e.message),
  });
  const delMut = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { table, id } }),
    onSuccess: () => { invalidate(); toast.success("Deleted"); },
    onError: (e: Error) => toast.error(e.message),
  });
  const transMut = useMutation({
    mutationFn: (v: { id: string; status: string }) => transitionFn({ data: { table, id: v.id, status: v.status } }),
    onSuccess: () => { invalidate(); toast.success("Status updated · downstream modules synced"); },
    onError: (e: Error) => toast.error(e.message),
  });
  const aiMut = useMutation({
    mutationFn: () => aiFn({ data: { projectId, task: aiTask!, ...(contractId ? { contractId } : {}) } }),
    onSuccess: (r) => setAnalysis(r.answer),
    onError: (e: Error) => toast.error(e.message),
  });

  const list = useMemo(() => {
    const all = (rows ?? []) as Record<string, unknown>[];
    if (!q.trim()) return all;
    const t = q.toLowerCase();
    return all.filter((r) => JSON.stringify(r).toLowerCase().includes(t));
  }, [rows, q]);

  const cols = FIELDS[table].filter((f) => f.type !== "textarea").slice(0, 6);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle className="text-base">{title}</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input className="h-9 w-48 pl-7" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <Button variant="outline" size="sm" onClick={() => exportCsv(list, table)}><Download className="mr-1 h-3.5 w-3.5" />Export</Button>
              {aiTask && (
                <Button variant="outline" size="sm" onClick={() => aiMut.mutate()} disabled={aiMut.isPending}>
                  {aiMut.isPending ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Wand2 className="mr-1 h-3.5 w-3.5" />}AI analysis
                </Button>
              )}
              <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
                <DialogTrigger asChild><Button size="sm"><Plus className="mr-1 h-3.5 w-3.5" />New</Button></DialogTrigger>
                <DialogContent className="max-w-3xl">
                  <DialogHeader><DialogTitle>{editing ? "Edit record" : `New ${title.toLowerCase()} record`}</DialogTitle></DialogHeader>
                  <RecordForm table={table} initial={editing ?? undefined} submitting={saveMut.isPending} onSubmit={(p) => saveMut.mutate(p)} />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-10 text-center text-sm text-muted-foreground"><Loader2 className="mx-auto h-5 w-5 animate-spin" /></div>
          ) : list.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No records yet.</p>
          ) : (
            <div className="overflow-x-auto rounded-md border border-border/60">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase text-muted-foreground">
                  <tr>{cols.map((c) => <th key={c.key} className="px-3 py-2">{c.label}</th>)}<th className="px-3 py-2 text-right">Actions</th></tr>
                </thead>
                <tbody>
                  {list.map((r) => (
                    <tr key={String(r.id)} className="border-t border-border/60 align-top">
                      {cols.map((c) => (
                        <td key={c.key} className="px-3 py-2">
                          {c.key === "status" || c.key === "risk_level"
                            ? <Badge variant="outline" className="capitalize">{String(r[c.key] ?? "—").replace(/_/g, " ")}</Badge>
                            : <span className="text-foreground/90">{String(r[c.key] ?? "—")}</span>}
                        </td>
                      ))}
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap items-center justify-end gap-1">
                          {extraRowActions?.(r)}
                          {workflow && (
                            <Select value="" onValueChange={(v) => transMut.mutate({ id: String(r.id), status: v })}>
                              <SelectTrigger className="h-8 w-32 text-xs"><SelectValue placeholder="Transition" /></SelectTrigger>
                              <SelectContent>
                                {WORKFLOW.map((s) => <SelectItem key={s} value={s} className="capitalize">{s.replace(/_/g, " ")}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => { setEditing(r); setOpen(true); }}>Edit</Button>
                          <Button variant="ghost" size="sm" onClick={() => delMut.mutate(String(r.id))}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {analysis && (
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Sparkles className="h-4 w-4 text-primary" />AI analysis</CardTitle></CardHeader>
          <CardContent><div className="whitespace-pre-wrap text-sm">{analysis}</div></CardContent>
        </Card>
      )}
    </div>
  );
}

// ---------------- 1. Authoring ----------------

function AuthoringPanel({ projectId, contractId }: { projectId: string; contractId: string | null }) {
  const genFn = useServerFn(generateContractDraft);
  const qc = useQueryClient();
  const [form, setForm] = useState("FIDIC Red Book");
  const [scope, setScope] = useState("");
  const [parties, setParties] = useState("");
  const [jurisdiction, setJurisdiction] = useState("");
  const [draft, setDraft] = useState("");

  const genMut = useMutation({
    mutationFn: () => genFn({ data: { projectId, ...(contractId ? { contractId } : {}), contractForm: form, scope, parties, jurisdiction } }),
    onSuccess: (r) => { setDraft(r.body); qc.invalidateQueries({ queryKey: ["contracts"] }); toast.success(contractId ? "Draft generated and saved to the contract" : "Draft generated"); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <CrudPanel projectId={projectId} table="contracts" title="Contract Authoring"
        subtitle="Create contracts from standard forms with parties, payment, scope, status workflow and version-controlled body text" />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><Wand2 className="h-4 w-4 text-primary" />AI-assisted drafting</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            Generates a structured contract with numbered articles, schedules, appendices and a conflict check, using your Clause Library and project data.
            {contractId ? " The result is saved to the selected contract's body." : " Select a contract above to save the result."}
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-3 md:grid-cols-3">
            <div>
              <Label className="text-xs">Standard form</Label>
              <Select value={form} onValueChange={setForm}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{FORMS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label className="text-xs">Parties</Label><Input value={parties} onChange={(e) => setParties(e.target.value)} placeholder="Employer / Contractor" /></div>
            <div><Label className="text-xs">Governing law</Label><Input value={jurisdiction} onChange={(e) => setJurisdiction(e.target.value)} placeholder="e.g. Ethiopia / England & Wales" /></div>
          </div>
          <div>
            <Label className="text-xs">Scope of works & commercial terms</Label>
            <Textarea rows={4} value={scope} onChange={(e) => setScope(e.target.value)} placeholder="Describe the works, value, duration, payment mechanism, LDs, bonds and insurance requirements…" />
          </div>
          <Button onClick={() => genMut.mutate()} disabled={scope.trim().length < 5 || genMut.isPending}>
            {genMut.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Sparkles className="mr-1.5 h-4 w-4" />}Generate contract draft
          </Button>
          {draft && (
            <div className="space-y-2">
              <div className="flex justify-end">
                <Button variant="outline" size="sm" onClick={() => {
                  const url = URL.createObjectURL(new Blob([draft], { type: "text/markdown" }));
                  const a = document.createElement("a"); a.href = url; a.download = "contract-draft.md"; a.click(); URL.revokeObjectURL(url);
                }}><Download className="mr-1 h-3.5 w-3.5" />Download</Button>
              </div>
              <div className="max-h-[520px] overflow-y-auto whitespace-pre-wrap rounded-lg border border-border/60 bg-card/40 p-4 text-sm">{draft}</div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ---------------- 2. Clause library ----------------

function ClauseLibraryPanel({ projectId, contractId }: { projectId: string; contractId: string | null }) {
  const suggestFn = useServerFn(suggestClauses);
  const qc = useQueryClient();
  const [topic, setTopic] = useState("");
  const [form, setForm] = useState("FIDIC Red Book");
  const [suggestions, setSuggestions] = useState<Record<string, unknown>[]>([]);

  const run = useMutation({
    mutationFn: (persist: boolean) => suggestFn({ data: { projectId, contractForm: form, topic, persist, ...(contractId ? { contractId } : {}) } }),
    onSuccess: (r) => {
      setSuggestions(r.suggestions as unknown as Record<string, unknown>[]);
      if (r.inserted) { qc.invalidateQueries({ queryKey: ["contracts"] }); toast.success(`${r.inserted} clauses added to the library`); }
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <CrudPanel projectId={projectId} table="contract_clauses" title="Clause Library"
        subtitle="Reusable clauses by form, jurisdiction, category and risk · searchable, versioned, reusable across contracts" />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><Sparkles className="h-4 w-4 text-primary" />AI clause recommendation & conflict detection</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">Suggests clauses for a topic and flags duplication, contradiction or high-risk drafting against your existing library.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-3 md:grid-cols-3">
            <Select value={form} onValueChange={setForm}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{FORMS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
            </Select>
            <Input className="md:col-span-2" placeholder="Topic e.g. delay damages, force majeure, retention release" value={topic} onChange={(e) => setTopic(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <Button onClick={() => run.mutate(false)} disabled={topic.trim().length < 3 || run.isPending}>
              {run.isPending ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Wand2 className="mr-1.5 h-4 w-4" />}Suggest
            </Button>
            <Button variant="outline" onClick={() => run.mutate(true)} disabled={topic.trim().length < 3 || run.isPending}>
              <Plus className="mr-1.5 h-4 w-4" />Suggest & add to library
            </Button>
          </div>
          <div className="space-y-3">
            {suggestions.map((s, i) => (
              <div key={i} className="rounded-lg border border-border/60 bg-card/40 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{String(s.title)}</span>
                  {s.clause_ref ? <Badge variant="outline">{String(s.clause_ref)}</Badge> : null}
                  <Badge variant="outline" className="capitalize">{String(s.risk_level ?? "medium")}</Badge>
                  {s.is_mandatory ? <Badge>mandatory</Badge> : null}
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{String(s.standard_text ?? "")}</p>
                {s.conflict ? (
                  <p className="mt-2 rounded-md border border-destructive/40 bg-destructive/5 px-2 py-1 text-xs text-destructive">Conflict: {String(s.conflict)}</p>
                ) : null}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ---------------- 4. Signatures ----------------

function SignaturesPanel({ projectId, contractId }: { projectId: string; contractId: string | null }) {
  const qc = useQueryClient();
  const signFn = useServerFn(signContract);
  const sendFn = useServerFn(sendForSignature);
  const rejectFn = useServerFn(rejectSignature);

  const invalidate = () => qc.invalidateQueries({ queryKey: ["contracts"] });
  const signMut = useMutation({
    mutationFn: (id: string) => signFn({ data: { signatureId: id } }),
    onSuccess: (r) => { invalidate(); toast.success(`Signed · hash ${r.hash.slice(0, 12)}…`); },
    onError: (e: Error) => toast.error(e.message),
  });
  const rejectMut = useMutation({
    mutationFn: (id: string) => rejectFn({ data: { signatureId: id } }),
    onSuccess: () => { invalidate(); toast.success("Signature rejected"); },
    onError: (e: Error) => toast.error(e.message),
  });
  const sendMut = useMutation({
    mutationFn: () => sendFn({ data: { contractId: contractId! } }),
    onSuccess: (r) => { invalidate(); toast.success(`Sent to ${r.sent} signatory(ies)`); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <p className="text-xs text-muted-foreground">
            Sequence: Draft → Sent for signature → Partially signed → Fully executed. Each signature is sealed with a SHA-256 tamper-evident hash and timestamp; the contract auto-executes when every signatory has signed.
          </p>
          <Button size="sm" disabled={!contractId || sendMut.isPending} onClick={() => sendMut.mutate()}>
            {sendMut.isPending ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Send className="mr-1 h-3.5 w-3.5" />}Send for signature
          </Button>
        </CardContent>
      </Card>

      <CrudPanel
        projectId={projectId} contractId={contractId} table="contract_signatures"
        title="Digital Signatures" subtitle="Signatories, sequencing, status tracking and tamper-evident execution records"
        extraRowActions={(r) => (
          r.signed_at ? (
            <Badge variant="outline" className="gap-1"><CheckCircle2 className="h-3 w-3 text-emerald-500" />signed</Badge>
          ) : (
            <>
              <Button size="sm" variant="outline" onClick={() => signMut.mutate(String(r.id))} disabled={signMut.isPending}>
                <PenLine className="mr-1 h-3.5 w-3.5" />Sign
              </Button>
              <Button size="sm" variant="ghost" onClick={() => rejectMut.mutate(String(r.id))}>
                <XCircle className="h-3.5 w-3.5 text-destructive" />
              </Button>
            </>
          )
        )}
      />
    </div>
  );
}

// ---------------- 5. Compliance ----------------

function CompliancePanel({ projectId, contractId }: { projectId: string; contractId: string | null }) {
  const qc = useQueryClient();
  const extractFn = useServerFn(extractObligations);
  const { data: rows } = useRecords(projectId, "contract_compliance", contractId);

  const list = (rows ?? []) as Record<string, unknown>[];
  const today = new Date().toISOString().slice(0, 10);
  const soon = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
  const overdue = list.filter((r) => r.due_date && String(r.due_date) < today && r.status !== "approved" && r.status !== "closed");
  const approaching = list.filter((r) => r.due_date && String(r.due_date) >= today && String(r.due_date) <= soon && r.status !== "approved");
  const compliant = list.filter((r) => r.status === "approved" || r.status === "closed");
  const highRisk = list.filter((r) => r.risk_level === "high" || r.risk_level === "critical");

  const extractMut = useMutation({
    mutationFn: () => extractFn({ data: { projectId, contractId: contractId!, persist: true } }),
    onSuccess: (r) => { qc.invalidateQueries({ queryKey: ["contracts"] }); toast.success(`${r.inserted} obligations extracted from the contract`); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi icon={<CheckCircle2 className="h-4 w-4" />} label="Compliant" value={compliant.length} />
        <Kpi icon={<ShieldCheck className="h-4 w-4" />} label="Approaching (14d)" value={approaching.length} tone={approaching.length ? "amber" : "default"} />
        <Kpi icon={<XCircle className="h-4 w-4" />} label="Overdue / breached" value={overdue.length} tone={overdue.length ? "red" : "default"} />
        <Kpi icon={<Gavel className="h-4 w-4" />} label="High risk" value={highRisk.length} tone={highRisk.length ? "amber" : "default"} />
      </div>
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <p className="text-xs text-muted-foreground">Turn contract clauses into trackable obligations with owners, due dates, evidence and escalation.</p>
          <Button size="sm" disabled={!contractId || extractMut.isPending} onClick={() => extractMut.mutate()}>
            {extractMut.isPending ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Wand2 className="mr-1 h-3.5 w-3.5" />}AI extract obligations
          </Button>
        </CardContent>
      </Card>
      <CrudPanel projectId={projectId} contractId={contractId} table="contract_compliance"
        title="Compliance Monitoring" subtitle="Obligations, deadlines, insurances, bonds, permits, notices and reporting duties"
        workflow aiTask="risk_review" />
    </div>
  );
}

// ---------------- 9. Repository ----------------

function RepositoryPanel({ projectId, currency }: { projectId: string; currency: string }) {
  const searchFn = useServerFn(searchContracts);
  const aiFn = useServerFn(runContractAiTask);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [risk, setRisk] = useState("");
  const [summary, setSummary] = useState<string | null>(null);

  const { data: rows, refetch, isFetching } = useQuery({
    queryKey: ["contract-search", projectId, q, status, risk],
    queryFn: () => searchFn({ data: { projectId, ...(q ? { q } : {}), ...(status ? { status } : {}), ...(risk ? { riskLevel: risk } : {}) } }),
  });

  const summarizeMut = useMutation({
    mutationFn: (id: string) => aiFn({ data: { projectId, contractId: id, task: "summarize" } }),
    onSuccess: (r) => setSummary(r.answer),
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Contract Repository</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">Single source of truth · full-text search across titles, numbers, parties and contract body with AI summarisation and obligation extraction.</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-2 md:grid-cols-4">
            <Input className="md:col-span-2" placeholder="Search contracts, parties, clause text…" value={q} onChange={(e) => setQ(e.target.value)} />
            <Select value={status || "any"} onValueChange={(v) => setStatus(v === "any" ? "" : v)}>
              <SelectTrigger><SelectValue placeholder="Any status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any status</SelectItem>
                {CONTRACT_STATUS.map((s) => <SelectItem key={s} value={s} className="capitalize">{s.replace(/_/g, " ")}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={risk || "any"} onValueChange={(v) => setRisk(v === "any" ? "" : v)}>
              <SelectTrigger><SelectValue placeholder="Any risk" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any risk</SelectItem>
                {RISK.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Button size="sm" variant="outline" onClick={() => refetch()} disabled={isFetching}>
            {isFetching ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Search className="mr-1 h-3.5 w-3.5" />}Search
          </Button>

          <div className="overflow-x-auto rounded-md border border-border/60">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted-foreground">
                <tr><th className="px-3 py-2">Contract</th><th className="px-3 py-2">Counterparty</th><th className="px-3 py-2">Form</th><th className="px-3 py-2">Value</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Risk</th><th className="px-3 py-2 text-right">AI</th></tr>
              </thead>
              <tbody>
                {((rows ?? []) as Record<string, unknown>[]).map((c) => (
                  <tr key={String(c.id)} className="border-t border-border/60">
                    <td className="px-3 py-2">{labelOf(c)}<div className="text-xs text-muted-foreground">{String(c.contract_number ?? "")}</div></td>
                    <td className="px-3 py-2">{String(c.counterparty ?? "—")}</td>
                    <td className="px-3 py-2 text-muted-foreground">{String(c.contract_form ?? "—")}</td>
                    <td className="px-3 py-2 font-mono">{money(Number(c.value ?? 0), String(c.currency ?? currency))}</td>
                    <td className="px-3 py-2"><Badge variant="outline" className="capitalize">{String(c.status).replace(/_/g, " ")}</Badge></td>
                    <td className="px-3 py-2"><Badge variant="outline" className="capitalize">{String(c.risk_level)}</Badge></td>
                    <td className="px-3 py-2 text-right">
                      <Button size="sm" variant="ghost" onClick={() => summarizeMut.mutate(String(c.id))} disabled={summarizeMut.isPending}>
                        <Sparkles className="mr-1 h-3.5 w-3.5" />Summarise
                      </Button>
                    </td>
                  </tr>
                ))}
                {(rows?.length ?? 0) === 0 && <tr><td colSpan={7} className="py-8 text-center text-sm text-muted-foreground">No contracts match.</td></tr>}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      {summary && (
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Sparkles className="h-4 w-4 text-primary" />Contract summary</CardTitle></CardHeader>
          <CardContent><div className="whitespace-pre-wrap text-sm">{summary}</div></CardContent>
        </Card>
      )}
    </div>
  );
}

// ---------------- 10. Performance ----------------

function PerformancePanel({ projectId, contractId }: { projectId: string; contractId: string | null }) {
  const scoreFn = useServerFn(getPerformanceScorecards);
  const { data } = useQuery({
    queryKey: ["contract-scorecards", projectId],
    queryFn: () => scoreFn({ data: { projectId } }),
  });

  const tone = (r: string) => r === "excellent" ? "text-emerald-500" : r === "good" ? "text-sky-500" : r === "watch" ? "text-amber-500" : r === "at_risk" ? "text-destructive" : "text-muted-foreground";

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Performance scorecards</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">Weighted KPI scoring per contract with early-warning alerts. {data?.kpiCount ?? 0} KPI records analysed.</p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {(data?.scorecards ?? []).map((s) => (
              <div key={s.contract_id} className="rounded-lg border border-border/60 bg-card/40 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{s.title}</p>
                    <p className="text-xs text-muted-foreground">{s.counterparty}</p>
                  </div>
                  <span className={`font-display text-2xl font-bold ${tone(s.rating)}`}>{s.score ?? "—"}</span>
                </div>
                <p className={`mt-1 text-xs capitalize ${tone(s.rating)}`}>{s.rating.replace(/_/g, " ")} · {s.kpis} KPIs</p>
                {s.alerts.length > 0 && (
                  <ul className="mt-2 space-y-1 text-xs text-amber-500">
                    {s.alerts.map((a, i) => <li key={i}>⚠ {a}</li>)}
                  </ul>
                )}
              </div>
            ))}
            {(data?.scorecards?.length ?? 0) === 0 && <p className="py-6 text-sm text-muted-foreground">No contracts to score yet.</p>}
          </div>
        </CardContent>
      </Card>
      <CrudPanel projectId={projectId} contractId={contractId} table="contract_performance"
        title="KPI records" subtitle="Schedule, cost, payment, quality, HSE, deliverables and compliance KPIs linked to contractual requirements"
        aiTask="performance" />
    </div>
  );
}

// ---------------- AI copilot ----------------

function AiCopilot({ projectId }: { projectId: string }) {
  const askFn = useServerFn(askContractsAi);
  const [persona, setPersona] = useState<"counsel" | "drafting" | "claims" | "compliance">("counsel");
  const [prompt, setPrompt] = useState("");
  const [history, setHistory] = useState<{ q: string; a: string }[]>([]);

  const askMut = useMutation({
    mutationFn: () => askFn({ data: { projectId, prompt, persona } }),
    onSuccess: (r) => { setHistory((h) => [{ q: prompt, a: r.answer }, ...h]); setPrompt(""); },
    onError: (e: Error) => toast.error(e.message),
  });

  const suggestions = [
    "Which contracts carry the highest commercial exposure and why?",
    "Summarise overdue obligations and the escalation actions required.",
    "Assess entitlement and quantum for our open claims.",
    "Draft a negotiation position on liquidated damages caps.",
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Sparkles className="h-4 w-4 text-primary" />AI Contract Intelligence</CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">Grounded in live contracts, clauses, obligations, changes, claims, disputes and performance data.</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(["counsel", "drafting", "claims", "compliance"] as const).map((p) => (
            <Button key={p} size="sm" variant={persona === p ? "default" : "outline"} onClick={() => setPersona(p)} className="capitalize">{p}</Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((s) => <Button key={s} size="sm" variant="ghost" className="text-xs" onClick={() => setPrompt(s)}>{s}</Button>)}
        </div>
        <div className="flex gap-2">
          <Textarea rows={2} placeholder="Ask about exposure, clauses, obligations, claims, disputes or performance…" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
          <Button onClick={() => askMut.mutate()} disabled={!prompt.trim() || askMut.isPending}>
            {askMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
        <div className="space-y-3">
          {history.map((h, i) => (
            <div key={i} className="rounded-lg border border-border/60 bg-card/40 p-3">
              <p className="mb-2 text-xs text-muted-foreground">Q: {h.q}</p>
              <div className="whitespace-pre-wrap text-sm">{h.a}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

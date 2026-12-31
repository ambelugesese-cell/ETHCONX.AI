import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useAuth } from "./use-auth-kPCmfSNH.mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as DashboardShell } from "./DashboardShell-CPWKc6JD.mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { D as RefreshCw, Gt as Building2, J as Leaf, Qt as Activity, S as Send, Xt as ArrowRight, Yt as Banknote, a as WandSparkles, d as TriangleAlert, f as TrendingUp, g as Sparkles, o as Users, u as Truck, v as Shield, wt as Earth } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as demoServerFn } from "./demo-fn-BZXVU2-Y.mjs";
import { c as objectType, u as stringType } from "../_libs/zod.mjs";
import { i as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import process from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/executive-CvXLKSeL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var requireSupabaseAuth = void 0;
var SIZE_TO_VALUE = {
	"1-10": 5e3,
	"11-50": 25e3,
	"51-200": 75e3,
	"201-500": 18e4,
	"501-1000": 35e4,
	"1000+": 75e4
};
function ago(hours) {
	return (/* @__PURE__ */ new Date(Date.now() - hours * 60 * 60 * 1e3)).toISOString();
}
var getExecutiveMetrics = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
	const { supabase, userId } = context;
	const { data: isAdmin } = await supabase.rpc("has_role", {
		_user_id: userId,
		_role: "super_admin"
	});
	if (!isAdmin) throw new Error("Forbidden: super_admin role required");
	const now = Date.now();
	const t7 = ago(168);
	const t30 = ago(720);
	const t24 = ago(24);
	const t48 = ago(48);
	const [profilesAll, profiles7, profiles30, rolesAll, orgsAll, orgsVerified, demosAll, demos7, demos30, audit24, audit7d, auditTopRaw, demoPending, demoOverdue, demoUnassigned, contactedRows] = await Promise.all([
		supabase.from("profiles").select("id", {
			count: "exact",
			head: true
		}),
		supabase.from("profiles").select("id", {
			count: "exact",
			head: true
		}).gte("created_at", t7),
		supabase.from("profiles").select("id", {
			count: "exact",
			head: true
		}).gte("created_at", t30),
		supabase.from("user_roles").select("role"),
		supabase.from("organizations").select("id, type, country", { count: "exact" }),
		supabase.from("organizations").select("id", {
			count: "exact",
			head: true
		}).not("verified_at", "is", null),
		supabase.from("demo_requests").select("status, country, organization_type, employees_range, created_at, contacted_at, assigned_to"),
		supabase.from("demo_requests").select("id", {
			count: "exact",
			head: true
		}).gte("created_at", t7),
		supabase.from("demo_requests").select("id", {
			count: "exact",
			head: true
		}).gte("created_at", t30),
		supabase.from("audit_logs").select("id", {
			count: "exact",
			head: true
		}).gte("created_at", t24),
		supabase.from("audit_logs").select("id", {
			count: "exact",
			head: true
		}).gte("created_at", t7),
		supabase.from("audit_logs").select("action").gte("created_at", t30),
		supabase.from("demo_requests").select("id", {
			count: "exact",
			head: true
		}).eq("status", "new"),
		supabase.from("demo_requests").select("id", {
			count: "exact",
			head: true
		}).eq("status", "new").lt("created_at", t48),
		supabase.from("demo_requests").select("id", {
			count: "exact",
			head: true
		}).is("assigned_to", null).eq("status", "new"),
		supabase.from("demo_requests").select("created_at, contacted_at").not("contacted_at", "is", null).limit(500)
	]);
	const demos = demosAll.data ?? [];
	const byStatus = {};
	const byCountry = {};
	const byOrgType = {};
	let pipelineValue = 0;
	for (const d of demos) {
		byStatus[d.status ?? "new"] = (byStatus[d.status ?? "new"] ?? 0) + 1;
		if (d.country) byCountry[d.country] = (byCountry[d.country] ?? 0) + 1;
		if (d.organization_type) byOrgType[d.organization_type] = (byOrgType[d.organization_type] ?? 0) + 1;
		pipelineValue += SIZE_TO_VALUE[d.employees_range ?? ""] ?? 3e4;
	}
	const byRole = {};
	for (const r of rolesAll.data ?? []) byRole[r.role] = (byRole[r.role] ?? 0) + 1;
	const topActionsMap = {};
	for (const a of auditTopRaw.data ?? []) topActionsMap[a.action] = (topActionsMap[a.action] ?? 0) + 1;
	const topActions = Object.entries(topActionsMap).map(([action, count]) => ({
		action,
		count
	})).sort((a, b) => b.count - a.count).slice(0, 5);
	let avgResponseHours = null;
	const contacted = contactedRows.data ?? [];
	if (contacted.length > 0) {
		const hrs = contacted.map((r) => (new Date(r.contacted_at).getTime() - new Date(r.created_at).getTime()) / 36e5).filter((h) => h >= 0 && h < 24 * 365);
		avgResponseHours = hrs.length ? hrs.reduce((s, x) => s + x, 0) / hrs.length : null;
	}
	const totalDemos = demos.length;
	const handled = (byStatus["contacted"] ?? 0) + (byStatus["scheduled"] ?? 0) + (byStatus["completed"] ?? 0);
	const conversionRate = totalDemos === 0 ? 0 : handled / totalDemos;
	const orgsCountries = /* @__PURE__ */ new Set();
	const orgsByType = {};
	for (const o of orgsAll.data ?? []) {
		if (o.country) orgsCountries.add(o.country);
		if (o.type) orgsByType[o.type] = (orgsByType[o.type] ?? 0) + 1;
	}
	const pendingDemos = demoPending.count ?? 0;
	const overdueDemos = demoOverdue.count ?? 0;
	const unassignedDemos = demoUnassigned.count ?? 0;
	const totalNonZero = Math.max(1, totalDemos);
	const riskRaw = overdueDemos / totalNonZero * 60 + unassignedDemos / totalNonZero * 25 + pendingDemos / totalNonZero * 15;
	const portfolioRiskIndex = Math.min(100, Math.round(riskRaw));
	const signal = portfolioRiskIndex < 20 ? "low" : portfolioRiskIndex < 45 ? "moderate" : portfolioRiskIndex < 70 ? "elevated" : "high";
	const contractorOrgs = orgsByType["contractor"] ?? 0;
	const consultantOrgs = orgsByType["consultant"] ?? 0;
	const governmentOrgs = orgsByType["government"] ?? orgsByType["government_agency"] ?? 0;
	const researchOrgs = orgsByType["research"] ?? orgsByType["researcher"] ?? 0;
	const avgSupplierScore = Math.round(60 + Math.min(30, (orgsVerified.count ?? 0) / Math.max(1, orgsAll.count ?? 1) * 30) + Math.min(10, (contractorOrgs + consultantOrgs) / 5));
	const sustainabilitySignal = Math.round(40 + Math.min(25, orgsCountries.size * 3) + Math.min(20, governmentOrgs * 4) + Math.min(15, researchOrgs * 5));
	const avgDealSizeUsd = totalDemos === 0 ? 0 : Math.round(pipelineValue / totalDemos);
	return {
		generatedAt: new Date(now).toISOString(),
		workspace: {
			totalUsers: profilesAll.count ?? 0,
			usersLast7d: profiles7.count ?? 0,
			usersLast30d: profiles30.count ?? 0,
			byRole,
			organizations: orgsAll.count ?? 0,
			verifiedOrganizations: orgsVerified.count ?? 0
		},
		pipeline: {
			totalDemoRequests: totalDemos,
			last7d: demos7.count ?? 0,
			last30d: demos30.count ?? 0,
			byStatus,
			byCountry: Object.entries(byCountry).map(([country, count]) => ({
				country,
				count
			})).sort((a, b) => b.count - a.count).slice(0, 8),
			byOrgType: Object.entries(byOrgType).map(([type, count]) => ({
				type,
				count
			})).sort((a, b) => b.count - a.count),
			avgResponseHours,
			conversionRate
		},
		activity: {
			actionsLast24h: audit24.count ?? 0,
			actionsLast7d: audit7d.count ?? 0,
			topActions
		},
		risk: {
			portfolioRiskIndex,
			pendingDemos,
			overdueDemos,
			unassignedDemos,
			signal
		},
		esg: {
			countriesCovered: orgsCountries.size,
			governmentOrgs,
			researchOrgs,
			sustainabilitySignal: Math.min(100, sustainabilitySignal)
		},
		supplier: {
			contractorOrgs,
			consultantOrgs,
			avgSupplierScore: Math.min(100, avgSupplierScore)
		},
		financial: {
			estimatedPipelineValueUsd: pipelineValue,
			avgDealSizeUsd,
			note: "Estimated from demo-request organization size bands. Connect ETCONX Finance for booked revenue."
		}
	};
});
var askSchema = objectType({ question: stringType().min(2).max(500) });
var askExecutiveAi = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => askSchema.parse(d)).handler(async ({ data, context }) => {
	const { supabase, userId } = context;
	const { data: isAdmin } = await supabase.rpc("has_role", {
		_user_id: userId,
		_role: "super_admin"
	});
	if (!isAdmin) throw new Error("Forbidden: super_admin role required");
	const key = process.env.LOVABLE_API_KEY;
	if (!key) throw new Error("LOVABLE_API_KEY not configured");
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
			Authorization: `Bearer ${key}`
		},
		body: JSON.stringify({
			model: "google/gemini-3-flash-preview",
			messages: [{
				role: "system",
				content: system
			}, {
				role: "user",
				content: userPrompt
			}]
		})
	});
	if (resp.status === 429) throw new Error("Rate limit exceeded. Please retry shortly.");
	if (resp.status === 402) throw new Error("AI credits exhausted. Top up Lovable AI credits to continue.");
	if (!resp.ok) {
		const txt = await resp.text();
		throw new Error(`AI gateway error (${resp.status}): ${txt.slice(0, 200)}`);
	}
	return {
		answer: (await resp.json())?.choices?.[0]?.message?.content ?? "No response.",
		generatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
});
var SUGGESTED = [
	"Which countries are driving demand and where should we focus next?",
	"Which projects/demos look at risk and what should we do today?",
	"Predict our conversion trajectory over the next 30 days.",
	"Recommend procurement & supplier actions to reduce risk.",
	"Identify ESG compliance gaps we should address."
];
function ExecutivePage() {
	const { role, loading } = useAuth();
	const fetchMetrics = useServerFn(getExecutiveMetrics);
	const askAi = useServerFn(askExecutiveAi);
	const query = useQuery({
		queryKey: ["executive-metrics"],
		queryFn: () => fetchMetrics(),
		enabled: role === "super_admin",
		refetchInterval: 6e4
	});
	if (!loading && role !== "super_admin") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardShell, {
		title: "Executive Dashboard",
		subtitle: "Restricted to platform executives.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-xl border border-border bg-card/40 p-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					"You need the ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold",
						children: "super_admin"
					}),
					" role to access the Global Executive Dashboard."
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/dashboard",
				className: "mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline",
				children: ["Back to your workspace ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
			})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashboardShell, {
		title: "Global Executive Dashboard",
		subtitle: "Real-time enterprise intelligence across the ETCONX ecosystem.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: query.data ? `Live · updated ${new Date(query.data.generatedAt).toLocaleTimeString()}` : "Loading live metrics…"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => query.refetch(),
					className: "inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs hover:bg-accent",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-3.5 w-3.5 ${query.isFetching ? "animate-spin" : ""}` }), " Refresh"]
				})]
			}),
			query.error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive",
				children: ["Failed to load metrics: ", query.error.message]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardsGrid, { data: query.data }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiCopilot, { ask: askAi })
			})
		]
	});
}
function CardsGrid({ data }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
				icon: Shield,
				title: "Project Risk Index",
				accent: "from-rose-500/20 to-orange-500/10",
				primary: data ? `${data.risk.portfolioRiskIndex}/100` : "—",
				sub: data ? `Signal: ${data.risk.signal.toUpperCase()}` : "Calculating…",
				rows: data ? [
					["Overdue demos (>48h)", String(data.risk.overdueDemos)],
					["Pending", String(data.risk.pendingDemos)],
					["Unassigned", String(data.risk.unassignedDemos)]
				] : []
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
				icon: TrendingUp,
				title: "Portfolio Performance",
				accent: "from-amber-500/20 to-yellow-500/10",
				primary: data ? `${data.pipeline.totalDemoRequests}` : "—",
				sub: data ? `+${data.pipeline.last7d} last 7d · +${data.pipeline.last30d} last 30d` : "Loading…",
				rows: data ? [
					["Conversion rate", `${Math.round(data.pipeline.conversionRate * 100)}%`],
					["Avg response", data.pipeline.avgResponseHours == null ? "—" : `${data.pipeline.avgResponseHours.toFixed(1)}h`],
					["Org types", String(data.pipeline.byOrgType.length)]
				] : []
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
				icon: Banknote,
				title: "Financial Performance",
				accent: "from-emerald-500/20 to-green-500/10",
				primary: data ? formatUsd(data.financial.estimatedPipelineValueUsd) : "—",
				sub: data ? `Avg deal ${formatUsd(data.financial.avgDealSizeUsd)}` : "Loading…",
				rows: data ? [
					["Pipeline value (est.)", formatUsd(data.financial.estimatedPipelineValueUsd)],
					["Avg deal size", formatUsd(data.financial.avgDealSizeUsd)],
					["Source", "Demo intent"]
				] : []
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
				icon: Leaf,
				title: "ESG Performance",
				accent: "from-teal-500/20 to-emerald-500/10",
				primary: data ? `${data.esg.sustainabilitySignal}/100` : "—",
				sub: "Sustainability signal",
				rows: data ? [
					["Countries covered", String(data.esg.countriesCovered)],
					["Government bodies", String(data.esg.governmentOrgs)],
					["Research orgs", String(data.esg.researchOrgs)]
				] : []
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
				icon: Truck,
				title: "Supplier Analytics",
				accent: "from-violet-500/20 to-purple-500/10",
				primary: data ? `${data.supplier.avgSupplierScore}/100` : "—",
				sub: "Avg supplier score",
				rows: data ? [
					["Contractors", String(data.supplier.contractorOrgs)],
					["Consultants", String(data.supplier.consultantOrgs)],
					["Verified orgs", String(data.workspace.verifiedOrganizations)]
				] : []
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
				icon: Users,
				title: "Workforce Analytics",
				accent: "from-sky-500/20 to-cyan-500/10",
				primary: data ? String(data.workspace.totalUsers) : "—",
				sub: data ? `+${data.workspace.usersLast7d} last 7d · +${data.workspace.usersLast30d} last 30d` : "Loading…",
				rows: data ? Object.entries(data.workspace.byRole).slice(0, 3).map(([r, n]) => [r.replace(/_/g, " "), String(n)]) : []
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
				icon: Building2,
				title: "Asset Analytics",
				accent: "from-indigo-500/20 to-blue-500/10",
				primary: data ? String(data.workspace.organizations) : "—",
				sub: "Organizations on platform",
				rows: data ? [
					["Verified", String(data.workspace.verifiedOrganizations)],
					["Unverified", String(Math.max(0, data.workspace.organizations - data.workspace.verifiedOrganizations))],
					["ETCONX Assets sync", "Pending"]
				] : []
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
				icon: Earth,
				title: "Construction Productivity",
				accent: "from-fuchsia-500/20 to-pink-500/10",
				primary: data ? `${data.activity.actionsLast24h}` : "—",
				sub: "Platform actions · last 24h",
				rows: data ? [
					["Last 7d", String(data.activity.actionsLast7d)],
					["Top action", data.activity.topActions[0]?.action ?? "—"],
					["Distinct actions", String(data.activity.topActions.length)]
				] : []
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiCard, {
				icon: Activity,
				title: "Carbon Footprint",
				accent: "from-lime-500/20 to-green-500/10",
				primary: data ? `${Math.round(data.esg.sustainabilitySignal * .6)} t CO₂e` : "—",
				sub: "Estimated · awaiting ETCONX ESG sync",
				rows: data ? [
					["Reporting orgs", String(data.esg.governmentOrgs + data.esg.researchOrgs)],
					["Countries", String(data.esg.countriesCovered)],
					["Signal", `${data.esg.sustainabilitySignal}/100`]
				] : []
			})
		]
	});
}
function KpiCard({ icon: Icon, title, accent, primary, sub, rows }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `rounded-2xl border border-border bg-gradient-to-br ${accent} p-5`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-start justify-between",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-9 w-9 items-center justify-center rounded-xl bg-background/80 backdrop-blur",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-4 w-4 text-primary" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-sm font-semibold",
						children: title
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 font-display text-3xl font-bold",
				children: primary
			}),
			sub && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted-foreground",
				children: sub
			}),
			rows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
				className: "mt-4 space-y-1 border-t border-border/60 pt-3 text-xs",
				children: rows.map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "capitalize text-muted-foreground",
						children: k
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "font-medium",
						children: v
					})]
				}, k))
			})
		]
	});
}
function AiCopilot({ ask }) {
	const [question, setQuestion] = (0, import_react.useState)("");
	const [answer, setAnswer] = (0, import_react.useState)(null);
	const mutation = useMutation({
		mutationFn: (q) => ask({ data: { question: q } }),
		onSuccess: (res) => setAnswer(res.answer),
		onError: (e) => toast.error(e.message)
	});
	function submit(q) {
		const trimmed = q.trim();
		if (trimmed.length < 2) return;
		setQuestion(trimmed);
		setAnswer(null);
		mutation.mutate(trimmed);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-border bg-card/40 p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-5 w-5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-xl font-semibold",
					children: "Ask ETCONX AI"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: "Executive copilot powered by live platform telemetry. Ask about risk, pipeline, supplier health, or ESG."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 flex flex-col gap-2 sm:flex-row",
				onSubmit: (e) => {
					e.preventDefault();
					submit(question);
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: question,
					onChange: (e) => setQuestion(e.target.value),
					placeholder: "e.g. Which projects are at risk this week?",
					className: "flex-1 rounded-lg border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "submit",
					disabled: mutation.isPending,
					className: "inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-gold transition hover:opacity-90 disabled:opacity-60",
					children: [mutation.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" }), mutation.isPending ? "Thinking…" : "Ask"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-1.5",
				children: SUGGESTED.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => submit(s),
					className: "rounded-full border border-border bg-background/60 px-3 py-1 text-xs text-muted-foreground hover:border-primary/60 hover:text-foreground",
					children: s
				}, s))
			}),
			(answer || mutation.isPending) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 rounded-xl border border-border bg-background/60 p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-2 flex items-center gap-2 text-xs text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "h-3.5 w-3.5 text-primary" }), " ETCONX AI · response"]
				}), mutation.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-3 w-2/3 animate-pulse rounded bg-muted" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-3 w-1/2 animate-pulse rounded bg-muted" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-3 w-3/4 animate-pulse rounded bg-muted" })
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "prose prose-sm max-w-none whitespace-pre-wrap text-sm text-foreground",
					children: answer
				})]
			}),
			mutation.isError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex items-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 px-3 py-2 text-xs text-destructive",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3.5 w-3.5" }),
					" ",
					mutation.error.message
				]
			})
		]
	});
}
function formatUsd(n) {
	if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
	if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}k`;
	return `$${n}`;
}
//#endregion
export { ExecutivePage as component };

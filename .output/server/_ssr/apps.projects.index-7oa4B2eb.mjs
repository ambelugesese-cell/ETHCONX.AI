import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { Et as DollarSign, G as ListChecks, Gt as Building2, Qt as Activity, W as LoaderCircle, b as ShieldAlert, ct as GitCompare, d as TriangleAlert, g as Sparkles, vt as FileQuestionMark } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { m as getProjectsDashboard, t as askProjectsAi } from "./projects.functions-CqXcLwQ4.mjs";
import { i as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.projects.index-7oa4B2eb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function OverviewPage() {
	const dashFn = useServerFn(getProjectsDashboard);
	const { data, isLoading } = useQuery({
		queryKey: ["projects-dashboard"],
		queryFn: () => dashFn(),
		refetchInterval: 6e4
	});
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex justify-center py-12",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin text-muted-foreground" })
	});
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-muted-foreground",
		children: "No data."
	});
	const fmt = (n) => new Intl.NumberFormat(void 0, {
		notation: "compact",
		maximumFractionDigits: 1
	}).format(n);
	const fmtCur = (n) => new Intl.NumberFormat(void 0, {
		style: "currency",
		currency: "USD",
		notation: "compact",
		maximumFractionDigits: 1
	}).format(n);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 md:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						title: "Total Projects",
						value: fmt(data.totalProjects),
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-4 w-4" }),
						subtitle: `${data.activeProjects} active`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						title: "Portfolio Budget",
						value: fmtCur(data.totalBudgetUsd),
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DollarSign, { className: "h-4 w-4" }),
						subtitle: "Combined budgets"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						title: "Avg Progress",
						value: `${data.avgProgress}%`,
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-4 w-4" }),
						subtitle: "Across all projects"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						title: "High Risks Open",
						value: fmt(data.highRisks),
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-4 w-4" }),
						subtitle: "Score ≥ 15",
						tone: data.highRisks > 0 ? "danger" : "ok"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 md:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						title: "Open Issues",
						value: fmt(data.openIssues),
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4" }),
						subtitle: "Awaiting action"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						title: "Open RFIs",
						value: fmt(data.openRfis),
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileQuestionMark, { className: "h-4 w-4" }),
						subtitle: "Pending response"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						title: "Pending COs",
						value: fmt(data.pendingChangeOrders),
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitCompare, { className: "h-4 w-4" }),
						subtitle: "Draft / in review"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						title: "Safety Incidents",
						value: fmt(data.openSafetyIncidents),
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, { className: "h-4 w-4" }),
						subtitle: "Open",
						tone: data.openSafetyIncidents > 0 ? "danger" : "ok"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Project Health"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-4 gap-2 text-center",
					children: [
						"green",
						"amber",
						"red",
						"unknown"
					].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-border bg-background/60 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `mx-auto h-2 w-8 rounded ${h === "green" ? "bg-emerald-500" : h === "amber" ? "bg-amber-500" : h === "red" ? "bg-rose-500" : "bg-muted-foreground"}` }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-2xl font-bold",
								children: data.byHealth[h] ?? 0
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs uppercase text-muted-foreground",
								children: h
							})
						]
					}, h))
				}) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Projects by Country"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: Object.keys(data.byCountry).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No projects yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: Object.entries(data.byCountry).slice(0, 8).map(([country, count]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: country }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "secondary",
							children: count
						})]
					}, country))
				}) })] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "flex flex-row items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Recent Projects"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/apps/projects/list",
					className: "text-sm text-primary hover:underline",
					children: "View all →"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: data.projects.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-dashed border-border p-6 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No projects yet."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/apps/projects/list",
					className: "mt-3 inline-block text-sm text-primary hover:underline",
					children: "Create your first project →"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "text-left text-xs uppercase text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-3",
								children: "Name"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "pr-3",
								children: "Country"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "pr-3",
								children: "Status"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "pr-3",
								children: "Health"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "pr-3",
								children: "Progress"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.projects.slice(0, 8).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-3 font-medium",
								children: p.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "pr-3 text-muted-foreground",
								children: p.country
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "pr-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									children: p.status
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "pr-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HealthDot, { health: p.health ?? "unknown" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "pr-3 text-muted-foreground",
								children: [Number(p.progress_percent ?? 0), "%"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "text-right",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/apps/projects/$projectId",
									params: { projectId: p.id },
									className: "text-primary hover:underline",
									children: "Open"
								})
							})
						]
					}, p.id)) })]
				})
			}) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiCopilot, {})
		]
	});
}
function Kpi({ title, value, subtitle, icon, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs uppercase tracking-wide",
					children: title
				}), icon]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `mt-2 font-display text-2xl font-bold ${tone === "danger" ? "text-rose-500" : ""}`,
				children: value
			}),
			subtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: subtitle
			})
		]
	}) });
}
function HealthDot({ health }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1.5 text-xs",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `h-2 w-2 rounded-full ${health === "green" ? "bg-emerald-500" : health === "amber" ? "bg-amber-500" : health === "red" ? "bg-rose-500" : "bg-muted-foreground"}` }), health]
	});
}
function AiCopilot() {
	const askFn = useServerFn(askProjectsAi);
	const [q, setQ] = (0, import_react.useState)("");
	const [answer, setAnswer] = (0, import_react.useState)(null);
	const ask = useMutation({
		mutationFn: (question) => askFn({ data: { question } }),
		onSuccess: (r) => setAnswer(r.answer),
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
		className: "flex items-center gap-2 text-base",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary" }), " ETCONX Projects AI Copilot"]
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					"Which projects are at risk?",
					"What is the portfolio risk score?",
					"Recommend cost savings opportunities."
				].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setQ(p),
					className: "rounded-full border border-border bg-background/60 px-3 py-1 text-xs hover:bg-accent",
					children: p
				}, p))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				value: q,
				onChange: (e) => setQ(e.target.value),
				placeholder: "Ask about your portfolio…",
				rows: 2
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: () => q.trim() && ask.mutate(q),
				disabled: ask.isPending || !q.trim(),
				children: [ask.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "mr-2 h-4 w-4" }), " Ask"]
			}),
			answer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg border border-border bg-background/60 p-4 text-sm whitespace-pre-wrap",
				children: answer
			})
		]
	})] });
}
//#endregion
export { OverviewPage as component };

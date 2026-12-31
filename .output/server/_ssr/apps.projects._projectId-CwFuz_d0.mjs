import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-Bz10AdTE.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { A as Plus, At as ClipboardList, D as RefreshCw, Dt as Dice5, Et as DollarSign, Ht as Camera, Pt as CircleCheck, Qt as Activity, Ut as Calendar, W as LoaderCircle, X as LayoutDashboard, Zt as ArrowLeft, b as ShieldAlert, ct as GitCompare, d as TriangleAlert, f as TrendingUp, ft as FolderOpen, g as Sparkles, gt as FileText, kt as CloudRain, m as Trash2, nt as HardHat, s as UsersRound, vt as FileQuestionMark, zt as ChartNoAxesGantt } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { A as signDailyLogUpload, D as recalcCpm, O as runMonteCarlo, T as listRiskSimulations, _ as getResourceUtilization, d as getGanttData, f as getProject, j as upsertChild, l as getDailyLogPhotoUrls, n as attachDailyLogPhoto, p as getProjectEvm, r as deleteChild, s as deleteRiskSimulation, t as askProjectsAi, v as getRiskHeatmap, x as listChildren, y as getWorkforceForecast } from "./projects.functions-CqXcLwQ4.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-CCJRliUM.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, s as DialogTrigger, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { t as Route } from "./apps.projects._projectId-BTaB5E1h.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.projects._projectId-CwFuz_d0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ProjectDetailPage() {
	const { projectId } = Route.useParams();
	const getFn = useServerFn(getProject);
	const evmFn = useServerFn(getProjectEvm);
	const { data: project, isLoading } = useQuery({
		queryKey: ["project", projectId],
		queryFn: () => getFn({ data: { id: projectId } })
	});
	const { data: evm } = useQuery({
		queryKey: ["project-evm", projectId],
		queryFn: () => evmFn({ data: { projectId } }),
		refetchInterval: 3e4
	});
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex justify-center py-12",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin" })
	});
	if (!project) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Project not found." });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center justify-between",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/apps/projects/list",
					className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " All projects"]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "p-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-start justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-2xl font-bold",
							children: project.name
						}),
						project.code && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: project.code
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-wrap gap-2 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									children: project.country
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									children: project.currency
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									children: project.delivery_method.replace(/_/g, " ")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "secondary",
									children: project.status
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
									variant: "secondary",
									children: ["Health: ", project.health]
								})
							]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-4 text-sm md:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
								label: "Budget",
								value: `${Number(project.budget ?? 0).toLocaleString()} ${project.currency}`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
								label: "Progress",
								value: `${Number(project.progress_percent ?? 0)}%`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
								label: "CPI",
								value: evm ? Number(evm.cpi).toFixed(2) : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
								label: "SPI",
								value: evm ? Number(evm.spi).toFixed(2) : "—"
							})
						]
					})]
				})
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				defaultValue: "overview",
				className: "w-full",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsList, {
						className: "flex h-auto flex-wrap justify-start gap-1 bg-card/40 p-1",
						children: TABS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
							value: t.id,
							className: "gap-1.5 text-xs",
							children: [t.icon, t.label]
						}, t.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "overview",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OverviewTab, {
							project,
							evm
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "schedule",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId,
							table: "schedule_tasks",
							cfg: SCHEDULE_CFG
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "gantt",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GanttTab, { projectId })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "calendars",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId,
							table: "project_calendars",
							cfg: CALENDARS_CFG
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "weather",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId,
							table: "weather_events",
							cfg: WEATHER_CFG
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "resources",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId,
							table: "resources",
							cfg: RESOURCES_CFG
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "assignments",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId,
							table: "resource_assignments",
							cfg: ASSIGNMENTS_CFG
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "utilization",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UtilizationTab, { projectId })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "cost",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CostTab, {
							projectId,
							evm,
							currency: project.currency
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "risks",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId,
							table: "risks",
							cfg: RISKS_CFG
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "montecarlo",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonteCarloTab, { projectId })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "issues",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId,
							table: "issues",
							cfg: ISSUES_CFG
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "rfis",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId,
							table: "rfis",
							cfg: RFIS_CFG
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "changes",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId,
							table: "change_orders",
							cfg: CHANGES_CFG
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "logs",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogsTab, { projectId })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "meetings",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId,
							table: "meetings",
							cfg: MEETINGS_CFG
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "docs",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId,
							table: "project_documents",
							cfg: DOCS_CFG
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "quality",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId,
							table: "quality_inspections",
							cfg: QUALITY_CFG
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "ncrs",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId,
							table: "ncrs",
							cfg: NCRS_CFG
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "safety",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId,
							table: "safety_incidents",
							cfg: SAFETY_CFG
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "observations",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId,
							table: "safety_observations",
							cfg: OBSERVATIONS_CFG
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "ai",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiTab, { projectId })
					})
				]
			})
		]
	});
}
var TABS = [
	{
		id: "overview",
		label: "Overview",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, { className: "h-3.5 w-3.5" })
	},
	{
		id: "schedule",
		label: "Schedule",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-3.5 w-3.5" })
	},
	{
		id: "gantt",
		label: "Gantt / CPM",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartNoAxesGantt, { className: "h-3.5 w-3.5" })
	},
	{
		id: "calendars",
		label: "Calendars",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "h-3.5 w-3.5" })
	},
	{
		id: "weather",
		label: "Weather",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudRain, { className: "h-3.5 w-3.5" })
	},
	{
		id: "resources",
		label: "Resources",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsersRound, { className: "h-3.5 w-3.5" })
	},
	{
		id: "assignments",
		label: "Assignments",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsersRound, { className: "h-3.5 w-3.5" })
	},
	{
		id: "utilization",
		label: "Utilization",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "h-3.5 w-3.5" })
	},
	{
		id: "cost",
		label: "Cost / EVM",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DollarSign, { className: "h-3.5 w-3.5" })
	},
	{
		id: "risks",
		label: "Risks",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-3.5 w-3.5" })
	},
	{
		id: "montecarlo",
		label: "Monte Carlo",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dice5, { className: "h-3.5 w-3.5" })
	},
	{
		id: "issues",
		label: "Issues",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-3.5 w-3.5" })
	},
	{
		id: "rfis",
		label: "RFIs",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileQuestionMark, { className: "h-3.5 w-3.5" })
	},
	{
		id: "changes",
		label: "Change Orders",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitCompare, { className: "h-3.5 w-3.5" })
	},
	{
		id: "logs",
		label: "Daily Logs",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "h-3.5 w-3.5" })
	},
	{
		id: "meetings",
		label: "Meetings",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsersRound, { className: "h-3.5 w-3.5" })
	},
	{
		id: "docs",
		label: "Documents",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, { className: "h-3.5 w-3.5" })
	},
	{
		id: "quality",
		label: "Quality",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-3.5 w-3.5" })
	},
	{
		id: "ncrs",
		label: "NCRs",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-3.5 w-3.5" })
	},
	{
		id: "safety",
		label: "Safety",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardHat, { className: "h-3.5 w-3.5" })
	},
	{
		id: "observations",
		label: "Observations",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-3.5 w-3.5" })
	},
	{
		id: "ai",
		label: "AI Copilot",
		icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-3.5 w-3.5" })
	}
];
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs uppercase tracking-wide text-muted-foreground",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-0.5 font-display text-lg font-bold",
		children: value
	})] });
}
function OverviewTab({ project, evm }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-base",
			children: "Details"
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "space-y-2 text-sm",
			children: [
				project.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: project.description
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Client",
					value: project.client_name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Contractor",
					value: project.contractor_name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Contract type",
					value: project.contract_type
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Location",
					value: [project.city, project.region].filter(Boolean).join(", ")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "Start",
					value: project.start_date
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
					label: "End",
					value: project.end_date
				})
			]
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-base",
			children: "Earned Value Management"
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: !evm ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Loading…"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-4 gap-2 text-center",
			children: [
				["PV", evm.pv],
				["EV", evm.ev],
				["AC", evm.ac],
				["BAC", evm.bac],
				["CPI", evm.cpi],
				["SPI", evm.spi],
				["EAC", evm.eac],
				["ETC", evm.etc]
			].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-border bg-background/60 p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs uppercase text-muted-foreground",
					children: k
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 font-display text-lg font-bold",
					children: typeof v === "number" ? k === "CPI" || k === "SPI" ? v.toFixed(2) : v.toLocaleString() : "—"
				})]
			}, k))
		}) })] })]
	});
}
function Row({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex justify-between gap-3 border-t border-border py-1.5 first:border-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: value || "—" })]
	});
}
function CostTab({ projectId, evm, currency }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [evm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
			className: "text-base",
			children: ["EVM — ", currency]
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-2 gap-2 md:grid-cols-4",
			children: [
				["Planned Value", evm.pv],
				["Earned Value", evm.ev],
				["Actual Cost", evm.ac],
				["Budget at Completion", evm.bac]
			].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-border bg-background/60 p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs uppercase text-muted-foreground",
					children: k
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 font-display text-lg font-bold",
					children: Number(v).toLocaleString()
				})]
			}, k))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-3 grid grid-cols-2 gap-2 md:grid-cols-4",
			children: [
				[
					"CPI",
					evm.cpi.toFixed(2),
					evm.cpi >= 1 ? "ok" : "bad"
				],
				[
					"SPI",
					evm.spi.toFixed(2),
					evm.spi >= 1 ? "ok" : "bad"
				],
				[
					"EAC",
					Number(evm.eac).toLocaleString(),
					"neutral"
				],
				[
					"ETC",
					Number(evm.etc).toLocaleString(),
					"neutral"
				]
			].map(([k, v, tone]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-border bg-background/60 p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs uppercase text-muted-foreground",
					children: k
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: `mt-1 font-display text-lg font-bold ${tone === "bad" ? "text-rose-500" : tone === "ok" ? "text-emerald-500" : ""}`,
					children: v
				})]
			}, k))
		})] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
			projectId,
			table: "cost_items",
			cfg: COST_CFG
		})]
	});
}
function CrudPanel({ projectId, table, cfg }) {
	const listFn = useServerFn(listChildren);
	const upsertFn = useServerFn(upsertChild);
	const delFn = useServerFn(deleteChild);
	const qc = useQueryClient();
	const [open, setOpen] = (0, import_react.useState)(false);
	const { data, isLoading } = useQuery({
		queryKey: [
			"children",
			table,
			projectId
		],
		queryFn: () => listFn({ data: {
			table,
			projectId
		} })
	});
	const create = useMutation({
		mutationFn: (values) => upsertFn({ data: {
			table,
			projectId,
			values
		} }),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: [
				"children",
				table,
				projectId
			] });
			qc.invalidateQueries({ queryKey: ["project-evm", projectId] });
			qc.invalidateQueries({ queryKey: ["projects-dashboard"] });
			setOpen(false);
			toast.success("Saved");
		},
		onError: (e) => toast.error(e.message)
	});
	const remove = useMutation({
		mutationFn: (id) => delFn({ data: {
			table,
			projectId,
			id
		} }),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: [
				"children",
				table,
				projectId
			] });
			toast.success("Deleted");
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-display text-lg font-semibold",
				children: cfg.title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: cfg.subtitle
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
				open,
				onOpenChange: setOpen,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1.5 h-4 w-4" }), " Add"]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[90vh] overflow-y-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["New ", cfg.title.toLowerCase().replace(/s$/, "")] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DynamicForm, {
						fields: cfg.fields,
						defaults: cfg.defaults,
						onSubmit: (v) => create.mutate(v),
						pending: create.isPending
					})]
				})]
			})]
		}), isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex justify-center py-8",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-muted-foreground" })
		}) : !data || data.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "p-8 text-center text-sm text-muted-foreground",
			children: cfg.emptyText
		}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "p-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "bg-card/50 text-left text-xs uppercase text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [cfg.columns.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-2.5",
							children: c.label
						}, c.name)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-border",
						children: [cfg.columns.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-4 py-2.5 text-muted-foreground",
							children: c.render ? c.render(row) : String(row[c.name] ?? "—")
						}, c.name)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-4 text-right",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => confirm("Delete?") && remove.mutate(row.id),
								className: "text-muted-foreground hover:text-rose-500",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
							})
						})]
					}, row.id)) })]
				})
			})
		}) })]
	});
}
function DynamicForm({ fields, defaults, onSubmit, pending }) {
	const [v, setV] = (0, import_react.useState)(defaults);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: (e) => {
			e.preventDefault();
			onSubmit(v);
		},
		className: "space-y-3",
		children: [fields.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
			className: "mb-1.5 block text-xs",
			children: [f.label, f.required && " *"]
		}), f.type === "textarea" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
			rows: 2,
			value: v[f.name] ?? "",
			onChange: (e) => setV({
				...v,
				[f.name]: e.target.value
			}),
			placeholder: f.placeholder
		}) : f.type === "select" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
			value: v[f.name] ?? "",
			onValueChange: (val) => setV({
				...v,
				[f.name]: val
			}),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select…" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: f.options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
				value: o,
				children: o.replace(/_/g, " ")
			}, o)) })]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			required: f.required,
			type: f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "datetime" ? "datetime-local" : "text",
			step: f.type === "number" ? "any" : void 0,
			value: v[f.name] ?? "",
			onChange: (e) => setV({
				...v,
				[f.name]: f.type === "number" ? Number(e.target.value) : e.target.value
			}),
			placeholder: f.placeholder
		})] }, f.name)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			type: "submit",
			disabled: pending,
			children: [pending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }) : null, " Save"]
		}) })]
	});
}
function AiTab({ projectId }) {
	const askFn = useServerFn(askProjectsAi);
	const [q, setQ] = (0, import_react.useState)("");
	const [includeBim, setIncludeBim] = (0, import_react.useState)(true);
	const [answer, setAnswer] = (0, import_react.useState)(null);
	const ask = useMutation({
		mutationFn: (question) => askFn({ data: {
			question,
			projectId,
			includeBim
		} }),
		onSuccess: (r) => setAnswer(r.answer),
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
		className: "flex items-center gap-2 text-base",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary" }), " Project AI Copilot"]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs text-muted-foreground",
		children: "Unified grounding across Projects, BIM clashes, digital twins, and resource utilization."
	})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					"Summarize project health, EVM, critical path and top risks.",
					"Which unresolved BIM clashes pose the biggest cost risk?",
					"Are any resources overallocated this month?",
					"Predict completion date based on current SPI and weather impact.",
					"List top 3 proactive actions for this week."
				].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setQ(p),
					className: "rounded-full border border-border bg-background/60 px-3 py-1 text-xs hover:bg-accent",
					children: p
				}, p))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				value: q,
				onChange: (e) => setQ(e.target.value),
				placeholder: "Ask anything about this project…",
				rows: 2
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2 text-xs text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: includeBim,
						onChange: (e) => setIncludeBim(e.target.checked),
						className: "h-3.5 w-3.5"
					}), "Include BIM clashes, digital twins & resource utilization"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => q.trim() && ask.mutate(q),
					disabled: ask.isPending || !q.trim(),
					children: [ask.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "mr-2 h-4 w-4" }), " Ask"]
				})]
			}),
			answer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-lg border border-border bg-background/60 p-4 text-sm whitespace-pre-wrap",
				children: answer
			})
		]
	})] });
}
var WORKFLOW = [
	"draft",
	"open",
	"in_review",
	"approved",
	"rejected",
	"closed"
];
var PRIORITY = [
	"low",
	"medium",
	"high",
	"critical"
];
var SCHEDULE_CFG = {
	title: "Schedule Tasks",
	subtitle: "WBS, dates, dependencies, baseline, weather impact. CPM-ready.",
	emptyText: "No tasks. Add tasks to begin scheduling.",
	fields: [
		{
			name: "wbs",
			label: "WBS code",
			type: "text",
			placeholder: "1.2.3"
		},
		{
			name: "name",
			label: "Task name",
			type: "text",
			required: true
		},
		{
			name: "description",
			label: "Description",
			type: "textarea"
		},
		{
			name: "start_date",
			label: "Start",
			type: "date"
		},
		{
			name: "end_date",
			label: "End",
			type: "date"
		},
		{
			name: "duration_days",
			label: "Duration (days)",
			type: "number"
		},
		{
			name: "percent_complete",
			label: "% complete",
			type: "number"
		},
		{
			name: "predecessors",
			label: "Predecessor task IDs (comma-sep)",
			type: "text"
		},
		{
			name: "dependency_type",
			label: "Dependency",
			type: "select",
			options: [
				"FS",
				"SS",
				"FF",
				"SF"
			]
		},
		{
			name: "lag_days",
			label: "Lag (days)",
			type: "number"
		},
		{
			name: "weather_impact_days",
			label: "Weather impact (days)",
			type: "number"
		},
		{
			name: "baseline_start",
			label: "Baseline start",
			type: "date"
		},
		{
			name: "baseline_end",
			label: "Baseline end",
			type: "date"
		},
		{
			name: "float_days",
			label: "Float (days)",
			type: "number"
		}
	],
	columns: [
		{
			name: "wbs",
			label: "WBS"
		},
		{
			name: "name",
			label: "Task"
		},
		{
			name: "start_date",
			label: "Start"
		},
		{
			name: "end_date",
			label: "End"
		},
		{
			name: "is_critical",
			label: "CPM",
			render: (r) => r.is_critical ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				variant: "destructive",
				children: "Critical"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
				variant: "secondary",
				children: [Number(r.float_days ?? 0), "d float"]
			})
		},
		{
			name: "percent_complete",
			label: "% Done",
			render: (r) => `${Number(r.percent_complete ?? 0)}%`
		}
	],
	defaults: {
		percent_complete: 0,
		float_days: 0,
		dependency_type: "FS",
		lag_days: 0,
		weather_impact_days: 0
	}
};
var RESOURCES_CFG = {
	title: "Resources",
	subtitle: "Labor, equipment, subcontractors, materials.",
	emptyText: "No resources yet.",
	fields: [
		{
			name: "name",
			label: "Name",
			type: "text",
			required: true
		},
		{
			name: "resource_type",
			label: "Type",
			type: "select",
			options: [
				"labor",
				"equipment",
				"material",
				"subcontractor",
				"specialist"
			]
		},
		{
			name: "unit",
			label: "Unit",
			type: "text",
			placeholder: "hour, day, m³"
		},
		{
			name: "rate",
			label: "Rate",
			type: "number"
		},
		{
			name: "currency",
			label: "Currency",
			type: "text"
		},
		{
			name: "availability",
			label: "Availability %",
			type: "number"
		},
		{
			name: "skills",
			label: "Skills / Notes",
			type: "textarea"
		}
	],
	columns: [
		{
			name: "name",
			label: "Name"
		},
		{
			name: "resource_type",
			label: "Type"
		},
		{
			name: "rate",
			label: "Rate"
		},
		{
			name: "currency",
			label: "Cur"
		},
		{
			name: "availability",
			label: "Avail %"
		}
	],
	defaults: {
		resource_type: "labor",
		unit: "hour",
		rate: 0,
		currency: "USD",
		availability: 100
	}
};
var COST_CFG = {
	title: "Cost Items",
	subtitle: "Budget, committed, actual, forecast & EVM values.",
	emptyText: "No cost items.",
	fields: [
		{
			name: "category",
			label: "Category",
			type: "text",
			placeholder: "e.g. concrete works"
		},
		{
			name: "description",
			label: "Description",
			type: "text",
			required: true
		},
		{
			name: "budget",
			label: "Budget",
			type: "number"
		},
		{
			name: "committed",
			label: "Committed",
			type: "number"
		},
		{
			name: "actual",
			label: "Actual",
			type: "number"
		},
		{
			name: "forecast",
			label: "Forecast",
			type: "number"
		},
		{
			name: "planned_value",
			label: "Planned Value (PV)",
			type: "number"
		},
		{
			name: "earned_value",
			label: "Earned Value (EV)",
			type: "number"
		},
		{
			name: "currency",
			label: "Currency",
			type: "text"
		},
		{
			name: "period_date",
			label: "Period date",
			type: "date"
		}
	],
	columns: [
		{
			name: "category",
			label: "Category"
		},
		{
			name: "description",
			label: "Description"
		},
		{
			name: "budget",
			label: "Budget"
		},
		{
			name: "actual",
			label: "Actual"
		},
		{
			name: "forecast",
			label: "Forecast"
		},
		{
			name: "currency",
			label: "Cur"
		}
	],
	defaults: {
		budget: 0,
		committed: 0,
		actual: 0,
		forecast: 0,
		planned_value: 0,
		earned_value: 0,
		currency: "USD"
	}
};
var RISKS_CFG = {
	title: "Risk Register",
	subtitle: "Probability × Impact = Score. Political, financial, environmental, regulatory.",
	emptyText: "No risks identified.",
	fields: [
		{
			name: "title",
			label: "Risk",
			type: "text",
			required: true
		},
		{
			name: "description",
			label: "Description",
			type: "textarea"
		},
		{
			name: "category",
			label: "Category",
			type: "text",
			placeholder: "schedule, cost, safety, political…"
		},
		{
			name: "probability",
			label: "Probability (1–5)",
			type: "number"
		},
		{
			name: "impact",
			label: "Impact (1–5)",
			type: "number"
		},
		{
			name: "mitigation",
			label: "Mitigation plan",
			type: "textarea"
		},
		{
			name: "status",
			label: "Status",
			type: "select",
			options: WORKFLOW
		},
		{
			name: "due_date",
			label: "Due date",
			type: "date"
		}
	],
	columns: [
		{
			name: "title",
			label: "Risk"
		},
		{
			name: "category",
			label: "Category"
		},
		{
			name: "probability",
			label: "P"
		},
		{
			name: "impact",
			label: "I"
		},
		{
			name: "score",
			label: "Score",
			render: (r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				variant: Number(r.score ?? 0) >= 15 ? "destructive" : "secondary",
				children: r.score
			})
		},
		{
			name: "status",
			label: "Status"
		}
	],
	defaults: {
		probability: 3,
		impact: 3,
		status: "open"
	}
};
var ISSUES_CFG = {
	title: "Issues",
	subtitle: "Track, escalate, resolve project issues.",
	emptyText: "No open issues.",
	fields: [
		{
			name: "title",
			label: "Title",
			type: "text",
			required: true
		},
		{
			name: "description",
			label: "Description",
			type: "textarea"
		},
		{
			name: "priority",
			label: "Priority",
			type: "select",
			options: PRIORITY
		},
		{
			name: "status",
			label: "Status",
			type: "select",
			options: WORKFLOW
		},
		{
			name: "root_cause",
			label: "Root cause",
			type: "textarea"
		},
		{
			name: "due_date",
			label: "Due",
			type: "date"
		}
	],
	columns: [
		{
			name: "title",
			label: "Issue"
		},
		{
			name: "priority",
			label: "Priority"
		},
		{
			name: "status",
			label: "Status"
		},
		{
			name: "due_date",
			label: "Due"
		}
	],
	defaults: {
		priority: "medium",
		status: "open"
	}
};
var RFIS_CFG = {
	title: "RFIs",
	subtitle: "Requests for Information with cost & schedule impact tracking.",
	emptyText: "No RFIs.",
	fields: [
		{
			name: "rfi_number",
			label: "RFI #",
			type: "text"
		},
		{
			name: "subject",
			label: "Subject",
			type: "text",
			required: true
		},
		{
			name: "question",
			label: "Question",
			type: "textarea",
			required: true
		},
		{
			name: "response",
			label: "Response",
			type: "textarea"
		},
		{
			name: "cost_impact",
			label: "Cost impact",
			type: "number"
		},
		{
			name: "schedule_impact_days",
			label: "Schedule impact (days)",
			type: "number"
		},
		{
			name: "currency",
			label: "Currency",
			type: "text"
		},
		{
			name: "status",
			label: "Status",
			type: "select",
			options: WORKFLOW
		},
		{
			name: "due_date",
			label: "Due",
			type: "date"
		}
	],
	columns: [
		{
			name: "rfi_number",
			label: "#"
		},
		{
			name: "subject",
			label: "Subject"
		},
		{
			name: "cost_impact",
			label: "Cost impact"
		},
		{
			name: "schedule_impact_days",
			label: "Days"
		},
		{
			name: "status",
			label: "Status"
		}
	],
	defaults: {
		status: "open",
		cost_impact: 0,
		schedule_impact_days: 0,
		currency: "USD"
	}
};
var CHANGES_CFG = {
	title: "Change Orders",
	subtitle: "Approved change orders auto-create cost items and update forecast.",
	emptyText: "No change orders.",
	fields: [
		{
			name: "co_number",
			label: "CO #",
			type: "text"
		},
		{
			name: "title",
			label: "Title",
			type: "text",
			required: true
		},
		{
			name: "description",
			label: "Description",
			type: "textarea"
		},
		{
			name: "reason",
			label: "Reason",
			type: "textarea"
		},
		{
			name: "cost_delta",
			label: "Cost delta",
			type: "number"
		},
		{
			name: "schedule_delta_days",
			label: "Schedule delta (days)",
			type: "number"
		},
		{
			name: "currency",
			label: "Currency",
			type: "text"
		},
		{
			name: "status",
			label: "Status",
			type: "select",
			options: WORKFLOW
		}
	],
	columns: [
		{
			name: "co_number",
			label: "#"
		},
		{
			name: "title",
			label: "Title"
		},
		{
			name: "cost_delta",
			label: "Cost Δ"
		},
		{
			name: "schedule_delta_days",
			label: "Days Δ"
		},
		{
			name: "status",
			label: "Status"
		}
	],
	defaults: {
		status: "draft",
		cost_delta: 0,
		schedule_delta_days: 0,
		currency: "USD"
	}
};
var LOGS_CFG = {
	title: "Daily Logs",
	subtitle: "Site activity, workforce, weather, materials, incidents.",
	emptyText: "No daily logs.",
	fields: [
		{
			name: "log_date",
			label: "Date",
			type: "date"
		},
		{
			name: "workforce_count",
			label: "Workforce count",
			type: "number"
		},
		{
			name: "weather",
			label: "Weather",
			type: "text"
		},
		{
			name: "temperature_c",
			label: "Temp (°C)",
			type: "number"
		},
		{
			name: "equipment_used",
			label: "Equipment used",
			type: "textarea"
		},
		{
			name: "materials_delivered",
			label: "Materials delivered",
			type: "textarea"
		},
		{
			name: "activities",
			label: "Activities",
			type: "textarea"
		},
		{
			name: "incidents",
			label: "Incidents",
			type: "textarea"
		},
		{
			name: "progress_percent",
			label: "Progress %",
			type: "number"
		},
		{
			name: "narrative",
			label: "Narrative",
			type: "textarea"
		}
	],
	columns: [
		{
			name: "log_date",
			label: "Date"
		},
		{
			name: "workforce_count",
			label: "Workforce"
		},
		{
			name: "weather",
			label: "Weather"
		},
		{
			name: "progress_percent",
			label: "Progress %"
		}
	],
	defaults: { workforce_count: 0 }
};
var MEETINGS_CFG = {
	title: "Meetings",
	subtitle: "Agenda, attendees, minutes, decisions.",
	emptyText: "No meetings recorded.",
	fields: [
		{
			name: "title",
			label: "Title",
			type: "text",
			required: true
		},
		{
			name: "meeting_date",
			label: "When",
			type: "datetime"
		},
		{
			name: "location",
			label: "Location",
			type: "text"
		},
		{
			name: "attendees",
			label: "Attendees",
			type: "textarea"
		},
		{
			name: "agenda",
			label: "Agenda",
			type: "textarea"
		},
		{
			name: "minutes",
			label: "Minutes",
			type: "textarea"
		},
		{
			name: "decisions",
			label: "Decisions",
			type: "textarea"
		}
	],
	columns: [
		{
			name: "title",
			label: "Title"
		},
		{
			name: "meeting_date",
			label: "When"
		},
		{
			name: "location",
			label: "Where"
		}
	],
	defaults: {}
};
var DOCS_CFG = {
	title: "Documents",
	subtitle: "Version, ISO 19650 metadata, approval workflow.",
	emptyText: "No documents.",
	fields: [
		{
			name: "title",
			label: "Title",
			type: "text",
			required: true
		},
		{
			name: "document_code",
			label: "Document code",
			type: "text"
		},
		{
			name: "category",
			label: "Category",
			type: "text"
		},
		{
			name: "version",
			label: "Version",
			type: "text"
		},
		{
			name: "iso19650_status",
			label: "ISO 19650 status code",
			type: "text",
			placeholder: "S0, S1, S2…"
		},
		{
			name: "url",
			label: "URL",
			type: "text"
		},
		{
			name: "notes",
			label: "Notes",
			type: "textarea"
		},
		{
			name: "approval_status",
			label: "Approval",
			type: "select",
			options: WORKFLOW
		}
	],
	columns: [
		{
			name: "title",
			label: "Title"
		},
		{
			name: "document_code",
			label: "Code"
		},
		{
			name: "version",
			label: "Ver"
		},
		{
			name: "approval_status",
			label: "Approval"
		}
	],
	defaults: {
		version: "A",
		approval_status: "draft",
		category: "general"
	}
};
var QUALITY_CFG = {
	title: "Quality Inspections",
	subtitle: "Checklists, audits, results.",
	emptyText: "No inspections yet.",
	fields: [
		{
			name: "inspection_date",
			label: "Date",
			type: "date"
		},
		{
			name: "area",
			label: "Area",
			type: "text"
		},
		{
			name: "inspector",
			label: "Inspector",
			type: "text"
		},
		{
			name: "checklist",
			label: "Checklist / items",
			type: "textarea"
		},
		{
			name: "result",
			label: "Result",
			type: "select",
			options: [
				"pass",
				"fail",
				"conditional"
			]
		},
		{
			name: "notes",
			label: "Notes",
			type: "textarea"
		}
	],
	columns: [
		{
			name: "inspection_date",
			label: "Date"
		},
		{
			name: "area",
			label: "Area"
		},
		{
			name: "inspector",
			label: "Inspector"
		},
		{
			name: "result",
			label: "Result"
		}
	],
	defaults: { result: "pass" }
};
var NCRS_CFG = {
	title: "Non-Conformance Reports & Punch List",
	subtitle: "Defects, corrective actions, closeout.",
	emptyText: "No NCRs.",
	fields: [
		{
			name: "title",
			label: "Title",
			type: "text",
			required: true
		},
		{
			name: "description",
			label: "Description",
			type: "textarea"
		},
		{
			name: "severity",
			label: "Severity",
			type: "select",
			options: PRIORITY
		},
		{
			name: "corrective_action",
			label: "Corrective action",
			type: "textarea"
		},
		{
			name: "status",
			label: "Status",
			type: "select",
			options: WORKFLOW
		},
		{
			name: "due_date",
			label: "Due",
			type: "date"
		}
	],
	columns: [
		{
			name: "title",
			label: "Title"
		},
		{
			name: "severity",
			label: "Severity"
		},
		{
			name: "status",
			label: "Status"
		},
		{
			name: "due_date",
			label: "Due"
		}
	],
	defaults: {
		severity: "medium",
		status: "open"
	}
};
var SAFETY_CFG = {
	title: "Safety Incidents",
	subtitle: "Incidents, injuries, near-misses, corrective actions.",
	emptyText: "No safety incidents — keep it that way.",
	fields: [
		{
			name: "incident_date",
			label: "Date / time",
			type: "datetime"
		},
		{
			name: "incident_type",
			label: "Type",
			type: "select",
			options: [
				"near_miss",
				"first_aid",
				"lost_time",
				"fatality",
				"property_damage",
				"environmental"
			]
		},
		{
			name: "severity",
			label: "Severity",
			type: "select",
			options: PRIORITY
		},
		{
			name: "location",
			label: "Location",
			type: "text"
		},
		{
			name: "description",
			label: "Description",
			type: "textarea"
		},
		{
			name: "injured_persons",
			label: "Injured persons",
			type: "number"
		},
		{
			name: "corrective_action",
			label: "Corrective action",
			type: "textarea"
		},
		{
			name: "status",
			label: "Status",
			type: "select",
			options: WORKFLOW
		}
	],
	columns: [
		{
			name: "incident_date",
			label: "When"
		},
		{
			name: "incident_type",
			label: "Type"
		},
		{
			name: "severity",
			label: "Severity"
		},
		{
			name: "status",
			label: "Status"
		}
	],
	defaults: {
		incident_type: "near_miss",
		severity: "low",
		injured_persons: 0,
		status: "open"
	}
};
var OBSERVATIONS_CFG = {
	title: "Safety Observations",
	subtitle: "Hazards, behaviors, toolbox talks, walks.",
	emptyText: "No observations logged.",
	fields: [
		{
			name: "observation_date",
			label: "Date",
			type: "date"
		},
		{
			name: "category",
			label: "Category",
			type: "text"
		},
		{
			name: "description",
			label: "Description",
			type: "textarea",
			required: true
		},
		{
			name: "action_taken",
			label: "Action taken",
			type: "textarea"
		}
	],
	columns: [
		{
			name: "observation_date",
			label: "Date"
		},
		{
			name: "category",
			label: "Category"
		},
		{
			name: "description",
			label: "Description"
		}
	],
	defaults: { category: "general" }
};
var CALENDARS_CFG = {
	title: "Project Calendars",
	subtitle: "Workdays, hours, holidays per region/country. Drives CPM working-time math.",
	emptyText: "No calendars defined. Most projects use one calendar per region.",
	fields: [
		{
			name: "name",
			label: "Name",
			type: "text",
			required: true,
			placeholder: "Kenya HQ 5-day"
		},
		{
			name: "country",
			label: "Country (ISO)",
			type: "text",
			placeholder: "KE, NG, ZA…"
		},
		{
			name: "workdays",
			label: "Workdays",
			type: "text",
			placeholder: "MTWTF"
		},
		{
			name: "hours_per_day",
			label: "Hours per day",
			type: "number"
		},
		{
			name: "holidays",
			label: "Holidays (JSON array of dates)",
			type: "textarea",
			placeholder: "[\"2026-12-25\",\"2027-01-01\"]"
		},
		{
			name: "is_default",
			label: "Default? (true/false)",
			type: "text"
		}
	],
	columns: [
		{
			name: "name",
			label: "Name"
		},
		{
			name: "country",
			label: "Country"
		},
		{
			name: "workdays",
			label: "Workdays"
		},
		{
			name: "hours_per_day",
			label: "h/d"
		},
		{
			name: "is_default",
			label: "Default",
			render: (r) => r.is_default ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				variant: "default",
				children: "Default"
			}) : "—"
		}
	],
	defaults: {
		workdays: "MTWTF",
		hours_per_day: 8,
		holidays: "[]",
		is_default: false
	}
};
var ASSIGNMENTS_CFG = {
	title: "Resource Assignments",
	subtitle: "Allocate labor / equipment to tasks. Powers leveling & forecasting.",
	emptyText: "No assignments yet.",
	fields: [
		{
			name: "resource_id",
			label: "Resource ID (uuid)",
			type: "text",
			required: true
		},
		{
			name: "task_id",
			label: "Task ID (uuid, optional)",
			type: "text"
		},
		{
			name: "hours_per_day",
			label: "Hours per day",
			type: "number"
		},
		{
			name: "start_date",
			label: "Start",
			type: "date",
			required: true
		},
		{
			name: "end_date",
			label: "End",
			type: "date",
			required: true
		},
		{
			name: "notes",
			label: "Notes",
			type: "textarea"
		}
	],
	columns: [
		{
			name: "resource_id",
			label: "Resource"
		},
		{
			name: "task_id",
			label: "Task"
		},
		{
			name: "hours_per_day",
			label: "h/d"
		},
		{
			name: "start_date",
			label: "Start"
		},
		{
			name: "end_date",
			label: "End"
		}
	],
	defaults: { hours_per_day: 8 }
};
var WEATHER_CFG = {
	title: "Weather Events",
	subtitle: "Logged adverse weather days that extended task durations.",
	emptyText: "No weather events recorded.",
	fields: [
		{
			name: "event_date",
			label: "Date",
			type: "date",
			required: true
		},
		{
			name: "condition",
			label: "Condition",
			type: "text",
			placeholder: "heavy rain, cyclone, heatwave…"
		},
		{
			name: "severity",
			label: "Severity",
			type: "select",
			options: [
				"low",
				"medium",
				"high",
				"critical"
			]
		},
		{
			name: "impact_days",
			label: "Impact (days)",
			type: "number"
		},
		{
			name: "notes",
			label: "Notes",
			type: "textarea"
		}
	],
	columns: [
		{
			name: "event_date",
			label: "Date"
		},
		{
			name: "condition",
			label: "Condition"
		},
		{
			name: "severity",
			label: "Severity"
		},
		{
			name: "impact_days",
			label: "Days"
		}
	],
	defaults: {
		severity: "medium",
		impact_days: 1
	}
};
function GanttTab({ projectId }) {
	const ganttFn = useServerFn(getGanttData);
	const recalcFn = useServerFn(recalcCpm);
	const qc = useQueryClient();
	const { data, isLoading, refetch } = useQuery({
		queryKey: ["gantt", projectId],
		queryFn: () => ganttFn({ data: { projectId } })
	});
	const recalc = useMutation({
		mutationFn: () => recalcFn({ data: { projectId } }),
		onSuccess: (r) => {
			toast.success(`CPM recalculated · ${r.critical_count} critical tasks · finish ${r.project_finish ?? "—"}`);
			qc.invalidateQueries({ queryKey: ["gantt", projectId] });
			qc.invalidateQueries({ queryKey: [
				"children",
				"schedule_tasks",
				projectId
			] });
		},
		onError: (e) => toast.error(e.message)
	});
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex justify-center py-10",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" })
	});
	const tasks = data?.tasks ?? [];
	const minDate = data?.minDate ? new Date(data.minDate) : null;
	const maxDate = data?.maxDate ? new Date(data.maxDate) : null;
	const totalDays = minDate && maxDate ? Math.max(1, Math.ceil((+maxDate - +minDate) / 864e5) + 1) : 1;
	const dayWidth = 8;
	const chartWidth = totalDays * dayWidth;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
		className: "flex flex-row items-center justify-between gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-base",
			children: "Gantt & Critical Path"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: "Red = critical path · grey = float · dashed = baseline"
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				size: "sm",
				onClick: () => refetch(),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-1.5 h-3.5 w-3.5" }), " Reload"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				onClick: () => recalc.mutate(),
				disabled: recalc.isPending,
				children: [recalc.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1.5 h-3.5 w-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartNoAxesGantt, { className: "mr-1.5 h-3.5 w-3.5" }), "Recalculate CPM"]
			})]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [tasks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "py-8 text-center text-sm text-muted-foreground",
		children: "Add schedule tasks with start & end dates to see the Gantt chart."
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-x-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-[280px] shrink-0 border-r border-border",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-8 border-b border-border bg-muted/40 px-3 py-2 text-xs font-semibold",
					children: "Task"
				}), tasks.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex h-8 items-center gap-2 border-b border-border px-3 text-xs",
					children: [t.is_critical && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-2 rounded-full bg-rose-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "truncate",
						title: t.name,
						children: [t.wbs ? `${t.wbs} · ` : "", t.name]
					})]
				}, t.id))]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				style: { width: chartWidth },
				className: "relative",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-8 border-b border-border bg-muted/40 text-[10px] text-muted-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-full items-end gap-0 pl-1",
						children: minDate && Array.from({ length: Math.min(totalDays, 60) }).map((_, i) => {
							const idx = Math.floor(i * totalDays / Math.min(totalDays, 60));
							const d = /* @__PURE__ */ new Date(+minDate + idx * 864e5);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								style: { width: chartWidth / Math.min(totalDays, 60) },
								className: "border-l border-border/40 pl-1",
								children: d.toISOString().slice(5, 10)
							}, i);
						})
					})
				}), tasks.map((t) => {
					const s = t.start_date ?? t.early_start;
					const e = t.end_date ?? t.early_finish;
					if (!s || !e || !minDate) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-8 border-b border-border" }, t.id);
					const startDays = Math.max(0, Math.floor((+new Date(s) - +minDate) / 864e5));
					const lengthDays = Math.max(1, Math.ceil((+new Date(e) - +new Date(s)) / 864e5) + 1);
					const pct = Math.min(100, Number(t.percent_complete ?? 0));
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative h-8 border-b border-border",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `absolute top-1.5 h-5 rounded ${t.is_critical ? "bg-rose-500/80" : "bg-primary/70"}`,
							style: {
								left: startDays * dayWidth,
								width: lengthDays * dayWidth
							},
							title: `${t.name} · ${s} → ${e} · ${pct}%`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-full rounded-l bg-foreground/30",
								style: { width: `${pct}%` }
							})
						}), t.baseline_start && t.baseline_end && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "absolute top-0.5 h-1 rounded border border-dashed border-muted-foreground/60",
							style: {
								left: Math.max(0, Math.floor((+new Date(t.baseline_start) - +minDate) / 864e5)) * dayWidth,
								width: Math.max(1, Math.ceil((+new Date(t.baseline_end) - +new Date(t.baseline_start)) / 864e5) + 1) * dayWidth
							}
						})]
					}, t.id);
				})]
			})]
		})
	}), (data?.weather ?? []).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 rounded-lg border border-border bg-background/40 p-3 text-xs",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mb-2 flex items-center gap-1.5 font-semibold",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudRain, { className: "h-3.5 w-3.5" }), " Recorded weather impact"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2",
			children: (data?.weather ?? []).map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
				variant: w.severity === "critical" || w.severity === "high" ? "destructive" : "secondary",
				children: [
					w.event_date,
					" · ",
					w.condition,
					" · +",
					w.impact_days,
					"d"
				]
			}, i))
		})]
	})] })] });
}
function UtilizationTab({ projectId }) {
	const utilFn = useServerFn(getResourceUtilization);
	const forecastFn = useServerFn(getWorkforceForecast);
	const { data: util, isLoading } = useQuery({
		queryKey: ["util", projectId],
		queryFn: () => utilFn({ data: { projectId } })
	});
	const { data: forecast } = useQuery({
		queryKey: ["forecast", projectId],
		queryFn: () => forecastFn({ data: { projectId } })
	});
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex justify-center py-10",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-base",
			children: "Resource Leveling"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: "Capacity vs assigned hours. Overallocated rows flag conflicts to resolve."
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: (util ?? []).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-8 text-center text-sm text-muted-foreground",
			children: "Add resources and assignments to see utilization."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-2",
			children: (util ?? []).map((r) => {
				const pct = Math.min(150, Number(r.utilization_pct ?? 0));
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-border bg-background/40 p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: r.resource_name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								r.resource_type,
								" · ",
								Number(r.assigned_hours).toLocaleString(),
								"h assigned / ",
								Number(r.capacity_hours).toLocaleString(),
								"h capacity"
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							variant: r.overallocated ? "destructive" : pct >= 80 ? "default" : "secondary",
							children: [Number(r.utilization_pct).toFixed(1), "%"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 h-2 w-full rounded-full bg-muted overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `h-full ${r.overallocated ? "bg-rose-500" : pct >= 80 ? "bg-amber-500" : "bg-emerald-500"}`,
							style: { width: `${Math.min(100, pct)}%` }
						})
					})]
				}, r.resource_id);
			})
		}) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-base",
			children: "Workforce Forecast (hours per month)"
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: (forecast ?? []).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-6 text-center text-sm text-muted-foreground",
			children: "No assignments to forecast yet."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex items-end gap-2 overflow-x-auto pb-2",
			children: (forecast ?? []).map((m) => {
				const max = Math.max(...(forecast ?? []).map((x) => x.total));
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col items-center gap-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-[140px] w-10 items-end rounded-md bg-muted/40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-full rounded-md bg-primary/70",
								style: { height: `${max > 0 ? m.total / max * 140 : 0}px` },
								title: `${m.total}h`
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] text-muted-foreground",
							children: m.month
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] font-semibold",
							children: [Math.round(m.total), "h"]
						})
					]
				}, m.month);
			})
		}) })] })]
	});
}
function MonteCarloTab({ projectId }) {
	const runFn = useServerFn(runMonteCarlo);
	const listFn = useServerFn(listRiskSimulations);
	const delFn = useServerFn(deleteRiskSimulation);
	const heatFn = useServerFn(getRiskHeatmap);
	const qc = useQueryClient();
	const [iterations, setIterations] = (0, import_react.useState)(2e3);
	const { data: sims } = useQuery({
		queryKey: ["risk-sims", projectId],
		queryFn: () => listFn({ data: { projectId } })
	});
	const { data: heat } = useQuery({
		queryKey: ["risk-heatmap", projectId],
		queryFn: () => heatFn({ data: { projectId } })
	});
	const run = useMutation({
		mutationFn: () => runFn({ data: {
			projectId,
			iterations
		} }),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["risk-sims", projectId] });
			toast.success("Simulation complete");
		},
		onError: (e) => toast.error(e.message)
	});
	const remove = useMutation({
		mutationFn: (id) => delFn({ data: { id } }),
		onSuccess: () => qc.invalidateQueries({ queryKey: ["risk-sims", projectId] })
	});
	const latest = sims?.[0];
	const dist = latest?.distribution ?? [];
	const maxCount = dist.reduce((m, d) => Math.max(m, d.count), 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "flex flex-row items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Monte Carlo risk simulation"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Runs against your open risks (probability × impact) scaled by project budget & duration."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "number",
						value: iterations,
						onChange: (e) => setIterations(Number(e.target.value)),
						className: "w-24",
						min: 100,
						max: 2e4
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => run.mutate(),
						disabled: run.isPending,
						children: [run.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dice5, { className: "mr-2 h-4 w-4" }), " Run"]
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: !latest ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "No simulations yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-2 md:grid-cols-4",
				children: [
					"p10",
					"p50",
					"p80",
					"p90"
				].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-border bg-background/60 p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs uppercase text-muted-foreground",
							children: [k.toUpperCase(), " cost"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 font-display text-lg font-bold",
							children: Number(latest[`${k}_cost`] ?? 0).toLocaleString()
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [Number(latest[`${k}_days`] ?? 0), " days"]
						})
					]
				}, k))
			}), dist.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mb-2 text-xs text-muted-foreground",
					children: [
						"Cost impact distribution (",
						latest.iterations,
						" iterations)"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex h-40 items-end gap-0.5",
					children: dist.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 bg-primary/60 hover:bg-primary",
						style: { height: `${maxCount ? d.count / maxCount * 100 : 0}%` },
						title: `${d.x.toLocaleString()} — ${d.count} runs`
					}, i))
				})]
			})] }) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "5×5 Risk heatmap (probability × impact)"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: !heat ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "inline-block",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("table", {
					className: "border-collapse",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [heat.grid.map((row, ri) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: "pr-2 text-right text-xs text-muted-foreground",
						children: ["P", 5 - ri]
					}), row.map((n, ci) => {
						const score = (5 - ri) * (ci + 1);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: `h-14 w-14 border border-border text-center font-bold text-white ${score >= 15 ? "bg-rose-500/70" : score >= 8 ? "bg-amber-500/70" : "bg-emerald-500/60"}`,
							title: heat.titles[ri][ci].join("\n"),
							children: n || ""
						}, ci);
					})] }, ri)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {}), [
						1,
						2,
						3,
						4,
						5
					].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: "pt-1 text-center text-xs text-muted-foreground",
						children: ["I", i]
					}, i))] })] })
				})
			}) })] }),
			sims && sims.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Simulation history"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-1 text-sm",
				children: sims.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-t border-border py-1.5 first:border-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted-foreground",
							children: [
								new Date(s.created_at).toLocaleString(),
								" · ",
								s.iterations,
								" runs"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["P80 cost: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: Number(s.p80_cost ?? 0).toLocaleString() })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => remove.mutate(s.id),
							className: "text-muted-foreground hover:text-rose-500",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
						})
					]
				}, s.id))
			}) })] })
		]
	});
}
function LogsTab({ projectId }) {
	const listFn = useServerFn(listChildren);
	const { data: logs } = useQuery({
		queryKey: [
			"children",
			"daily_logs",
			projectId
		],
		queryFn: () => listFn({ data: {
			table: "daily_logs",
			projectId
		} })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
			projectId,
			table: "daily_logs",
			cfg: LOGS_CFG
		}), logs && logs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
			className: "text-base flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-4 w-4" }), " Log photos"]
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
			className: "space-y-4",
			children: logs.slice(0, 5).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogPhotos, {
				projectId,
				logId: l.id,
				label: l.log_date ?? "Log"
			}, l.id))
		})] })]
	});
}
function LogPhotos({ projectId, logId, label }) {
	const signFn = useServerFn(signDailyLogUpload);
	const attachFn = useServerFn(attachDailyLogPhoto);
	const urlsFn = useServerFn(getDailyLogPhotoUrls);
	const qc = useQueryClient();
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const { data } = useQuery({
		queryKey: ["log-photos", logId],
		queryFn: () => urlsFn({ data: { logId } })
	});
	async function onFiles(files) {
		if (!files || files.length === 0) return;
		setUploading(true);
		try {
			for (const f of Array.from(files)) {
				const { path, token } = await signFn({ data: {
					projectId,
					logId,
					filename: f.name
				} });
				const { error } = await supabase.storage.from("daily-log-photos").uploadToSignedUrl(path, token, f);
				if (error) throw error;
				await attachFn({ data: {
					logId,
					path
				} });
			}
			qc.invalidateQueries({ queryKey: ["log-photos", logId] });
			toast.success("Uploaded");
		} catch (e) {
			toast.error(e.message);
		} finally {
			setUploading(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg border border-border p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs hover:bg-accent",
				children: [
					uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-3.5 w-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "h-3.5 w-3.5" }),
					" Add photo",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "file",
						accept: "image/*",
						capture: "environment",
						multiple: true,
						className: "hidden",
						onChange: (e) => onFiles(e.target.files)
					})
				]
			})]
		}), data && data.photos.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-2 flex flex-wrap gap-2",
			children: data.photos.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: p.url,
				target: "_blank",
				rel: "noreferrer",
				className: "block h-16 w-16 overflow-hidden rounded border border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: p.url,
					alt: "",
					className: "h-full w-full object-cover"
				})
			}, p.path))
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-xs text-muted-foreground",
			children: "No photos yet."
		})]
	});
}
//#endregion
export { ProjectDetailPage as component };

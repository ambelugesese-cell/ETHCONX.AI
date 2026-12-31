import { h as Outlet, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as DashboardShell } from "./DashboardShell-CPWKc6JD.mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { Et as DollarSign, Gt as Building2, K as Link2, Kt as Briefcase, Qt as Activity, X as LayoutDashboard, Z as Layers, Zt as ArrowLeft, b as ShieldAlert, ct as GitCompare, mt as Flag, pt as FolderKanban, s as UsersRound, ut as Gauge, x as Settings2, xt as FileChartColumnIncreasing, y as ShieldCheck, z as Map, zt as ChartNoAxesGantt } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.projects-LYXAfa6q.js
var import_jsx_runtime = require_jsx_runtime();
function ProjectsLayout() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashboardShell, {
		title: "ETCONX Projects",
		subtitle: "Enterprise project management across portfolios, programs and projects.",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-6 flex flex-wrap items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/apps",
				className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " All super apps"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				className: "flex flex-wrap gap-1 rounded-lg border border-border bg-card/40 p-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, { className: "h-4 w-4" }),
						label: "Overview",
						exact: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/list",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, { className: "h-4 w-4" }),
						label: "Projects"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/portfolios",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "h-4 w-4" }),
						label: "Portfolios"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/programs",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderKanban, { className: "h-4 w-4" }),
						label: "Programs"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/scheduling",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartNoAxesGantt, { className: "h-4 w-4" }),
						label: "Scheduling"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/critical-path",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-4 w-4" }),
						label: "Critical Path"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/resources",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsersRound, { className: "h-4 w-4" }),
						label: "Resources"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/cost-control",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DollarSign, { className: "h-4 w-4" }),
						label: "Cost Control"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/milestones",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "h-4 w-4" }),
						label: "Milestones"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/baselines",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "h-4 w-4" }),
						label: "Baselines"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/health",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-4 w-4" }),
						label: "Health"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/dependencies",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, { className: "h-4 w-4" }),
						label: "Dependencies"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/risks-issues",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-4 w-4" }),
						label: "Risks & Issues"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/changes",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitCompare, { className: "h-4 w-4" }),
						label: "Change Control"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/kpis",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, { className: "h-4 w-4" }),
						label: "KPIs"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/reports",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileChartColumnIncreasing, { className: "h-4 w-4" }),
						label: "Reports"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/approvals",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4" }),
						label: "Approvals"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/map",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Map, { className: "h-4 w-4" }),
						label: "GIS Map"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
						to: "/apps/projects/settings",
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings2, { className: "h-4 w-4" }),
						label: "Settings"
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})]
	});
}
function NavLink({ to, icon, label, exact }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to,
		activeOptions: { exact },
		className: "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground",
		activeProps: { className: "bg-primary/15 text-foreground" },
		children: [icon, label]
	});
}
//#endregion
export { ProjectsLayout as component };

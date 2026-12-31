import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { Ct as ExternalLink, s as UsersRound } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { _ as getResourceUtilization, w as listProjects, y as getWorkforceForecast } from "./projects.functions-CqXcLwQ4.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C0WYWEQX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.projects.resources-DyszKt7d.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ResourcesPage() {
	const listFn = useServerFn(listProjects);
	const utilFn = useServerFn(getResourceUtilization);
	const foreFn = useServerFn(getWorkforceForecast);
	const [projectId, setProjectId] = (0, import_react.useState)();
	const { data: projects = [] } = useQuery({
		queryKey: ["projects-all"],
		queryFn: () => listFn({ data: {} })
	});
	const { data: util = [] } = useQuery({
		queryKey: ["res-util", projectId],
		queryFn: () => utilFn({ data: { projectId } }),
		enabled: !!projectId
	});
	const { data: forecast = [] } = useQuery({
		queryKey: ["res-forecast", projectId],
		queryFn: () => foreFn({ data: { projectId } }),
		enabled: !!projectId
	});
	const maxTotal = forecast.reduce((m, f) => Math.max(m, f.total), 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UsersRound, { className: "h-5 w-5" }), " Resource Planning — Labor · Equipment · Subs"]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "flex flex-wrap items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "min-w-64",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: projectId,
						onValueChange: setProjectId,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select a project…" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: projects.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
							value: p.id,
							children: [
								p.name,
								" · ",
								p.country
							]
						}, p.id)) })]
					})
				}), projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/apps/projects/$projectId",
					params: { projectId },
					className: "ml-auto text-sm text-primary hover:underline inline-flex items-center gap-1",
					children: ["Open project ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3 w-3" })]
				})]
			})] }),
			projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Utilization & overallocation"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Resource" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Type" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Capacity (h)" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Assigned (h)" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Utilization" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" })
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [util.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: r.resource_name }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "outline",
					children: r.resource_type
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: Math.round(Number(r.capacity_hours)) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: Math.round(Number(r.assigned_hours)) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-2 w-24 rounded bg-muted",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `h-2 rounded ${r.overallocated ? "bg-destructive" : "bg-primary"}`,
							style: { width: `${Math.min(100, Number(r.utilization_pct))}%` }
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "tabular-nums text-xs",
						children: [Number(r.utilization_pct), "%"]
					})]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: r.overallocated ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "destructive",
					children: "Overallocated"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "secondary",
					children: "OK"
				}) })
			] }, r.resource_id)), util.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
				colSpan: 6,
				className: "text-center text-sm text-muted-foreground",
				children: "No resources assigned yet."
			}) })] })] }) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Workforce forecast (monthly hours)"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: forecast.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "No assignments to forecast."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-1",
				children: forecast.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-[80px_1fr_80px] items-center gap-3 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-muted-foreground",
							children: f.month
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "relative h-4 rounded bg-muted/40",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute inset-y-0 rounded bg-primary/70",
								style: { width: `${maxTotal ? f.total / maxTotal * 100 : 0}%` }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-right tabular-nums",
							children: [Math.round(f.total), "h"]
						})
					]
				}, f.month))
			}) })] })] }),
			!projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Pick a project to view resources."
			})
		]
	});
}
//#endregion
export { ResourcesPage as component };

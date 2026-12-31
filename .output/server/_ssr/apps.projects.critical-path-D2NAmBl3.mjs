import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { Ct as ExternalLink, D as RefreshCw, W as LoaderCircle, b as ShieldAlert, d as TriangleAlert } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { D as recalcCpm, d as getGanttData, w as listProjects } from "./projects.functions-CqXcLwQ4.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C0WYWEQX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.projects.critical-path-D2NAmBl3.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CriticalPathPage() {
	const listFn = useServerFn(listProjects);
	const ganttFn = useServerFn(getGanttData);
	const recalcFn = useServerFn(recalcCpm);
	const qc = useQueryClient();
	const [projectId, setProjectId] = (0, import_react.useState)();
	const { data: projects = [] } = useQuery({
		queryKey: ["projects-all"],
		queryFn: () => listFn({ data: {} })
	});
	const { data: gantt } = useQuery({
		queryKey: ["gantt", projectId],
		queryFn: () => ganttFn({ data: { projectId } }),
		enabled: !!projectId
	});
	const recalc = useMutation({
		mutationFn: () => recalcFn({ data: { projectId } }),
		onSuccess: (r) => {
			toast.success(`Critical path recalculated — ${r.critical_count} critical tasks`);
			qc.invalidateQueries({ queryKey: ["gantt", projectId] });
		},
		onError: (e) => toast.error(e.message)
	});
	const { critical, nearCritical, delayed, avgFloat } = (0, import_react.useMemo)(() => {
		const tasks = gantt?.tasks ?? [];
		const crit = tasks.filter((t) => t.is_critical);
		const near = tasks.filter((t) => !t.is_critical && Number(t.float_days ?? 0) <= 3);
		const del = tasks.filter((t) => t.end_date && t.percent_complete != null && Number(t.percent_complete) < 100 && new Date(t.end_date) < /* @__PURE__ */ new Date());
		const floats = tasks.map((t) => Number(t.float_days ?? 0));
		return {
			critical: crit,
			nearCritical: near,
			delayed: del,
			avgFloat: floats.length ? Math.round(floats.reduce((a, b) => a + b, 0) / floats.length * 10) / 10 : 0
		};
	}, [gantt]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-5 w-5" }), " Critical Path Analysis"]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "flex flex-wrap items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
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
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						disabled: !projectId || recalc.isPending,
						onClick: () => recalc.mutate(),
						children: [recalc.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-2 h-4 w-4" }), "Recalculate"]
					}),
					projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/apps/projects/$projectId",
						params: { projectId },
						className: "ml-auto text-sm text-primary hover:underline inline-flex items-center gap-1",
						children: ["Open project ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3 w-3" })]
					})
				]
			})] }),
			projectId && gantt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3 md:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Critical tasks"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-display text-2xl font-bold text-destructive",
								children: critical.length
							})]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Near-critical (≤3d float)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-display text-2xl font-bold",
								children: nearCritical.length
							})]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Delayed tasks"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-display text-2xl font-bold",
								children: delayed.length
							})]
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Avg float (days)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-display text-2xl font-bold",
								children: avgFloat
							})]
						}) })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
					className: "text-base flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "h-4 w-4 text-destructive" }), " Critical path tasks"]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "WBS" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Task" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "ES" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "EF" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Float" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "% Complete" })
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [critical.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "text-xs text-muted-foreground",
						children: t.wbs ?? "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: t.name }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: t.early_start ?? t.start_date ?? "—" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: t.early_finish ?? t.end_date ?? "—" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "destructive",
						children: [Number(t.float_days ?? 0), "d"]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [Number(t.percent_complete ?? 0), "%"] })
				] }, t.id)), critical.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					colSpan: 6,
					className: "text-center text-sm text-muted-foreground",
					children: "No critical tasks. Run recalculation."
				}) })] })] }) })] }),
				nearCritical.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Near-critical watchlist"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
					className: "flex flex-wrap gap-2",
					children: nearCritical.slice(0, 30).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "outline",
						children: [
							t.name,
							" · ",
							Number(t.float_days ?? 0),
							"d float"
						]
					}, t.id))
				})] })
			] }),
			!projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Pick a project to analyze its critical path."
			})
		]
	});
}
//#endregion
export { CriticalPathPage as component };

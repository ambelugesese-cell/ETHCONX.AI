import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { Ht as Camera, Qt as Activity, W as LoaderCircle } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as ProjectPicker } from "./ProjectPicker-nxjd0zh9.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { d as getProjectHealth, m as listHealthSnapshots, x as snapshotProjectHealth } from "./projects-enterprise.functions-Rz-mUVWE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.projects.health-CfMArUol.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var LABELS = {
	schedule: "Schedule",
	cost: "Cost",
	scope: "Scope",
	quality: "Quality",
	hse: "HSE",
	risk: "Risk",
	procurement: "Procurement",
	contract: "Contract",
	resources: "Resources",
	design: "Design",
	cashflow: "Cash flow"
};
function ragClass(rag) {
	return rag === "green" ? "bg-emerald-500" : rag === "amber" ? "bg-amber-500" : "bg-rose-500";
}
function HealthPage() {
	const qc = useQueryClient();
	const [projectId, setProjectId] = (0, import_react.useState)();
	const [commentary, setCommentary] = (0, import_react.useState)("");
	const [actions, setActions] = (0, import_react.useState)("");
	const healthFn = useServerFn(getProjectHealth);
	const snapFn = useServerFn(snapshotProjectHealth);
	const histFn = useServerFn(listHealthSnapshots);
	const { data: health, isLoading } = useQuery({
		queryKey: ["health", projectId],
		queryFn: () => healthFn({ data: { projectId } }),
		enabled: !!projectId
	});
	const { data: history = [] } = useQuery({
		queryKey: ["health-history", projectId],
		queryFn: () => histFn({ data: { projectId } }),
		enabled: !!projectId
	});
	const snapshot = useMutation({
		mutationFn: () => snapFn({ data: {
			projectId,
			commentary: commentary || void 0,
			correctiveActions: actions || void 0
		} }),
		onSuccess: () => {
			toast.success("Health snapshot stored");
			setCommentary("");
			setActions("");
			qc.invalidateQueries({ queryKey: ["health-history", projectId] });
			qc.invalidateQueries({ queryKey: ["projects-dashboard"] });
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectPicker, {
				projectId,
				onChange: setProjectId,
				title: "Project Health — automated RAG scoring engine",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-5 w-5" })
			}),
			projectId && isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-center py-10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin text-muted-foreground" })
			}),
			projectId && health && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Overall health"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "flex flex-wrap items-center gap-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `h-12 w-12 rounded-full ${ragClass(health.rag)}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-3xl font-bold",
							children: health.overall
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs uppercase text-muted-foreground",
							children: [health.rag, " · composite score"]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid flex-1 gap-2 sm:grid-cols-2 lg:grid-cols-3",
						children: health.dimensions.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg border border-border bg-background/60 p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: LABELS[d.dimension] ?? d.dimension }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: d.rag === "green" ? "secondary" : d.rag === "amber" ? "outline" : "destructive",
										children: Math.round(d.score)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-2 h-1.5 rounded bg-muted",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `h-1.5 rounded ${ragClass(d.rag)}`,
										style: { width: `${Math.min(100, d.score)}%` }
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-muted-foreground",
									children: d.detail
								})
							]
						}, d.dimension))
					})]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Manager commentary & recovery actions"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs",
							children: "Commentary"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							rows: 2,
							value: commentary,
							onChange: (e) => setCommentary(e.target.value),
							placeholder: "Explain the current rating…"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs",
							children: "Corrective / recovery actions"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							rows: 2,
							value: actions,
							onChange: (e) => setActions(e.target.value),
							placeholder: "Actions agreed to recover…"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: () => snapshot.mutate(),
							disabled: snapshot.isPending,
							children: [snapshot.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "mr-2 h-4 w-4" }), " Store snapshot & update project"]
						})
					]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Health trend & history"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-3",
					children: [
						history.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "No snapshots stored yet."
						}),
						history.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-end gap-1",
							children: [...history].reverse().map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex-1",
								title: `${Math.round(Number(h.overall_score))} · ${new Date(h.captured_at).toLocaleDateString()}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `${ragClass(String(h.overall_rag))} rounded-t`,
									style: { height: `${Math.max(4, Number(h.overall_score))}px` }
								})
							}, h.id))
						}),
						history.slice(0, 8).map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg border border-border bg-background/60 px-3 py-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `h-2 w-2 rounded-full ${ragClass(String(h.overall_rag))}` }),
											" ",
											new Date(h.captured_at).toLocaleString()
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: "outline",
										children: Math.round(Number(h.overall_score))
									})]
								}),
								h.commentary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-muted-foreground",
									children: h.commentary
								}),
								h.corrective_actions && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs text-primary",
									children: ["Action: ", h.corrective_actions]
								})
							]
						}, h.id))
					]
				})] })
			] }),
			!projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Pick a project to score its health."
			})
		]
	});
}
//#endregion
export { HealthPage as component };

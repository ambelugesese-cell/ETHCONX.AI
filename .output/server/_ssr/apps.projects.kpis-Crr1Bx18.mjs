import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { D as RefreshCw, W as LoaderCircle, g as Sparkles, ut as Gauge } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as CardContent, t as Card } from "./card-BXjpJ96D.mjs";
import { x as listChildren } from "./projects.functions-CqXcLwQ4.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as ProjectPicker } from "./ProjectPicker-nxjd0zh9.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { _ as recalcKpis, b as seedStandardKpis } from "./projects-enterprise.functions-Rz-mUVWE.mjs";
import { t as CrudPanel } from "./CrudPanel-WOM--c01.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.projects.kpis-Crr1Bx18.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var fields = [
	{
		key: "name",
		label: "KPI",
		required: true
	},
	{
		key: "category",
		label: "Category",
		type: "select",
		options: [
			"schedule",
			"cost",
			"quality",
			"safety",
			"productivity",
			"procurement",
			"contract",
			"resources",
			"risk",
			"sustainability",
			"stakeholder"
		],
		default: "schedule"
	},
	{
		key: "formula",
		label: "Formula",
		type: "select",
		options: [
			"cpi",
			"spi",
			"cost_variance",
			"schedule_variance",
			"eac",
			"progress",
			"resource_utilization",
			"overdue_activities",
			"manual"
		],
		default: "manual"
	},
	{
		key: "unit",
		label: "Unit"
	},
	{
		key: "target_value",
		label: "Target",
		type: "number"
	},
	{
		key: "threshold_amber",
		label: "Amber",
		type: "number"
	},
	{
		key: "threshold_red",
		label: "Red",
		type: "number"
	},
	{
		key: "current_value",
		label: "Current",
		type: "number"
	},
	{
		key: "frequency",
		label: "Frequency",
		type: "select",
		options: [
			"daily",
			"weekly",
			"monthly",
			"quarterly"
		],
		default: "monthly",
		hideInTable: true
	},
	{
		key: "owner_name",
		label: "Owner",
		hideInTable: true
	},
	{
		key: "data_source",
		label: "Data source",
		hideInTable: true
	}
];
function rag(r) {
	const v = Number(r.current_value ?? NaN);
	if (Number.isNaN(v)) return "unknown";
	const red = r.threshold_red === null || r.threshold_red === void 0 ? null : Number(r.threshold_red);
	const amber = r.threshold_amber === null || r.threshold_amber === void 0 ? null : Number(r.threshold_amber);
	const target = r.target_value === null || r.target_value === void 0 ? null : Number(r.target_value);
	if (red === null || amber === null || target === null) return "unknown";
	if (target >= amber) return v >= amber ? "green" : v >= red ? "amber" : "red";
	return v <= amber ? "green" : v <= red ? "amber" : "red";
}
function KpisPage() {
	const qc = useQueryClient();
	const [projectId, setProjectId] = (0, import_react.useState)();
	const listFn = useServerFn(listChildren);
	const recalcFn = useServerFn(recalcKpis);
	const seedFn = useServerFn(seedStandardKpis);
	const key = [
		"children",
		"project_kpis",
		projectId
	];
	const { data: rows = [] } = useQuery({
		queryKey: key,
		queryFn: () => listFn({ data: {
			table: "project_kpis",
			projectId
		} }),
		enabled: !!projectId
	});
	const recalc = useMutation({
		mutationFn: () => recalcFn({ data: { projectId } }),
		onSuccess: (r) => {
			toast.success(`${r.updated} KPIs recalculated`);
			qc.invalidateQueries({ queryKey: key });
		},
		onError: (e) => toast.error(e.message)
	});
	const seed = useMutation({
		mutationFn: () => seedFn({ data: { projectId } }),
		onSuccess: (r) => {
			toast.success(`${r.inserted} standard KPIs added`);
			qc.invalidateQueries({ queryKey: key });
		},
		onError: (e) => toast.error(e.message)
	});
	const counts = rows.reduce((a, r) => {
		const k = rag(r);
		a[k] = (a[k] ?? 0) + 1;
		return a;
	}, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectPicker, {
				projectId,
				onChange: setProjectId,
				title: "KPIs & Performance — configurable scorecards",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, { className: "h-5 w-5" })
			}),
			projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 md:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "KPIs tracked",
							value: rows.length
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "On target",
							value: counts.green ?? 0
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Warning",
							value: counts.amber ?? 0
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Off target",
							value: counts.red ?? 0,
							danger: (counts.red ?? 0) > 0
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-3 md:grid-cols-2 lg:grid-cols-3",
					children: rows.map((r) => {
						const state = rag(r);
						const hist = Array.isArray(r.history) ? r.history : [];
						const max = Math.max(1, ...hist.map((h) => Math.abs(Number(h.value))));
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
							className: "p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium",
										children: String(r.name)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs uppercase text-muted-foreground",
										children: String(r.category)
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: state === "green" ? "secondary" : state === "red" ? "destructive" : "outline",
										children: state
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 font-display text-2xl font-bold",
									children: [r.current_value === null || r.current_value === void 0 ? "—" : Number(r.current_value).toLocaleString(), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-1 text-xs font-normal text-muted-foreground",
										children: String(r.unit ?? "")
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: ["Target ", String(r.target_value ?? "—")]
								}),
								hist.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3 flex h-8 items-end gap-0.5",
									children: hist.slice(-20).map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex-1 rounded-t bg-primary/60",
										style: { height: `${Math.max(2, Math.abs(Number(h.value)) / max * 32)}px` }
									}, i))
								})
							]
						}) }, String(r.id));
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
					table: "project_kpis",
					projectId,
					title: "KPI definitions",
					fields,
					emptyText: "No KPIs defined.",
					extraActions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						onClick: () => seed.mutate(),
						disabled: seed.isPending,
						children: [seed.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1.5 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "mr-1.5 h-4 w-4" }), " Standard set"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "sm",
						onClick: () => recalc.mutate(),
						disabled: recalc.isPending,
						children: [recalc.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1.5 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "mr-1.5 h-4 w-4" }), " Recalculate"]
					})] })
				})
			] }),
			!projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Pick a project to manage KPIs."
			})
		]
	});
}
function Stat({ label, value, danger }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs uppercase tracking-wide text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: `mt-1 font-display text-2xl font-bold ${danger ? "text-destructive" : ""}`,
			children: value
		})]
	}) });
}
//#endregion
export { KpisPage as component };

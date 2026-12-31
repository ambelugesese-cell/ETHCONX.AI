import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { mt as Flag } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { x as listChildren } from "./projects.functions-CqXcLwQ4.mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as ProjectPicker } from "./ProjectPicker-nxjd0zh9.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as CrudPanel } from "./CrudPanel-WOM--c01.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.projects.milestones-B3GZIO9D.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TYPES = [
	"contractual",
	"design",
	"procurement",
	"construction",
	"inspection",
	"payment",
	"commissioning",
	"completion"
];
var STATUSES = [
	"draft",
	"open",
	"in_review",
	"approved",
	"rejected",
	"closed"
];
var today = () => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
var fields = [
	{
		key: "code",
		label: "Milestone ID"
	},
	{
		key: "name",
		label: "Name",
		required: true
	},
	{
		key: "milestone_type",
		label: "Type",
		type: "select",
		options: TYPES,
		default: "construction"
	},
	{
		key: "owner_name",
		label: "Owner"
	},
	{
		key: "wbs_code",
		label: "WBS",
		hideInTable: true
	},
	{
		key: "contract_reference",
		label: "Contract ref",
		hideInTable: true
	},
	{
		key: "planned_date",
		label: "Planned",
		type: "date"
	},
	{
		key: "baseline_date",
		label: "Baseline",
		type: "date",
		hideInTable: true
	},
	{
		key: "forecast_date",
		label: "Forecast",
		type: "date"
	},
	{
		key: "actual_date",
		label: "Actual",
		type: "date"
	},
	{
		key: "is_critical",
		label: "Critical",
		type: "checkbox"
	},
	{
		key: "status",
		label: "Status",
		type: "select",
		options: STATUSES,
		default: "open"
	},
	{
		key: "description",
		label: "Description",
		type: "textarea",
		hideInTable: true
	}
];
function variance(r) {
	const base = r.baseline_date ?? r.planned_date;
	const cur = r.actual_date ?? r.forecast_date ?? r.planned_date;
	if (!base || !cur) return null;
	return Math.round((new Date(cur).getTime() - new Date(base).getTime()) / 864e5);
}
function MilestonesPage() {
	const [projectId, setProjectId] = (0, import_react.useState)();
	const listFn = useServerFn(listChildren);
	const { data: rows = [] } = useQuery({
		queryKey: [
			"children",
			"project_milestones",
			projectId
		],
		queryFn: () => listFn({ data: {
			table: "project_milestones",
			projectId
		} }),
		enabled: !!projectId
	});
	const t = today();
	const overdue = rows.filter((r) => !r.actual_date && String(r.forecast_date ?? r.planned_date ?? "") < t && (r.planned_date || r.forecast_date));
	const upcoming = rows.filter((r) => !r.actual_date && String(r.forecast_date ?? r.planned_date ?? "") >= t).sort((a, b) => String(a.forecast_date ?? a.planned_date).localeCompare(String(b.forecast_date ?? b.planned_date))).slice(0, 6);
	const done = rows.filter((r) => r.actual_date);
	const onTime = done.filter((r) => (variance(r) ?? 0) <= 0).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectPicker, {
				projectId,
				onChange: setProjectId,
				title: "Milestones — contractual, payment & completion gates",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "h-5 w-5" })
			}),
			projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 md:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
							label: "Total",
							value: rows.length
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
							label: "Achieved",
							value: done.length
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
							label: "On time",
							value: done.length ? `${Math.round(onTime / done.length * 100)}%` : "—"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
							label: "Overdue",
							value: overdue.length,
							tone: overdue.length ? "danger" : void 0
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 lg:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "Upcoming milestones"
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-2",
						children: [upcoming.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Nothing scheduled ahead."
						}), upcoming.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between rounded-lg border border-border bg-background/60 px-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2",
								children: [Boolean(r.is_critical) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-2 rounded-full bg-rose-500" }), String(r.name)]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: "outline",
								children: String(r.forecast_date ?? r.planned_date ?? "—")
							})]
						}, String(r.id)))]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
						className: "text-base",
						children: "Overdue milestones"
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "space-y-2",
						children: [overdue.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "No overdue milestones."
						}), overdue.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: String(r.name) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "destructive",
								children: [variance(r), "d late"]
							})]
						}, String(r.id)))]
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
					table: "project_milestones",
					projectId,
					title: "Milestone register",
					fields: fields.map((f) => f.key === "status" ? {
						...f,
						render: (r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							children: String(r.status)
						})
					} : f.key === "actual_date" ? {
						...f,
						render: (r) => r.actual_date ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							String(r.actual_date),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
								variant: "secondary",
								className: "ml-1",
								children: [variance(r), "d"]
							})
						] }) : "—"
					} : f),
					emptyText: "No milestones defined for this project."
				})
			] }),
			!projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Pick a project to manage milestones."
			})
		]
	});
}
function Kpi({ label, value, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs uppercase tracking-wide text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: `mt-1 font-display text-2xl font-bold ${tone === "danger" ? "text-destructive" : ""}`,
			children: value
		})]
	}) });
}
//#endregion
export { MilestonesPage as component };

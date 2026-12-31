import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { K as Link2 } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { x as listChildren } from "./projects.functions-CqXcLwQ4.mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as ProjectPicker } from "./ProjectPicker-nxjd0zh9.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as CrudPanel } from "./CrudPanel-WOM--c01.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.projects.dependencies-CB-G1hoT.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ENTITY = [
	"activity",
	"wbs",
	"project",
	"program",
	"portfolio",
	"resource",
	"procurement",
	"design",
	"approval",
	"contractor",
	"consultant"
];
var fields = [
	{
		key: "name",
		label: "Dependency",
		required: true
	},
	{
		key: "source_type",
		label: "Source type",
		type: "select",
		options: ENTITY,
		default: "activity"
	},
	{
		key: "source_ref",
		label: "Source"
	},
	{
		key: "target_type",
		label: "Target type",
		type: "select",
		options: ENTITY,
		default: "activity",
		hideInTable: true
	},
	{
		key: "target_ref",
		label: "Target"
	},
	{
		key: "relation_type",
		label: "Relation",
		type: "select",
		options: [
			"FS",
			"SS",
			"FF",
			"SF"
		],
		default: "FS"
	},
	{
		key: "lag_days",
		label: "Lead/Lag (d)",
		type: "number",
		default: 0
	},
	{
		key: "owner_name",
		label: "Owner"
	},
	{
		key: "due_date",
		label: "Due",
		type: "date"
	},
	{
		key: "impact",
		label: "Impact",
		type: "select",
		options: [
			"low",
			"medium",
			"high",
			"critical"
		],
		default: "medium"
	},
	{
		key: "priority",
		label: "Priority",
		type: "select",
		options: [
			"low",
			"medium",
			"high",
			"critical"
		],
		default: "medium"
	},
	{
		key: "status",
		label: "Status",
		type: "select",
		options: [
			"draft",
			"open",
			"in_review",
			"approved",
			"rejected",
			"closed"
		],
		default: "open"
	},
	{
		key: "risk_notes",
		label: "Risk notes",
		type: "textarea",
		hideInTable: true
	},
	{
		key: "description",
		label: "Description",
		type: "textarea",
		hideInTable: true
	}
];
function DependenciesPage() {
	const [projectId, setProjectId] = (0, import_react.useState)();
	const listFn = useServerFn(listChildren);
	const { data: rows = [] } = useQuery({
		queryKey: [
			"children",
			"project_dependencies",
			projectId
		],
		queryFn: () => listFn({ data: {
			table: "project_dependencies",
			projectId
		} }),
		enabled: !!projectId
	});
	const t = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const openRows = rows.filter((r) => [
		"open",
		"in_review",
		"draft"
	].includes(String(r.status)));
	const overdue = openRows.filter((r) => r.due_date && String(r.due_date) < t);
	const critical = openRows.filter((r) => ["high", "critical"].includes(String(r.impact)));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectPicker, {
				projectId,
				onChange: setProjectId,
				title: "Dependencies — cross-activity, project & stakeholder links",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, { className: "h-5 w-5" })
			}),
			projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 md:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Total",
							value: rows.length
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Open",
							value: openRows.length
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Overdue",
							value: overdue.length,
							danger: overdue.length > 0
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "High impact",
							value: critical.length,
							danger: critical.length > 0
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Dependency network"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-2",
					children: [rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "No dependencies mapped yet."
					}), rows.slice(0, 20).map((r) => {
						const late = Boolean(r.due_date) && String(r.due_date) < t && !["approved", "closed"].includes(String(r.status));
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 text-sm ${late ? "border-destructive/40 bg-destructive/5" : "border-border bg-background/60"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									children: String(r.source_type)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: String(r.source_ref ?? "—")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted-foreground",
									children: [
										"→ ",
										String(r.relation_type),
										Number(r.lag_days) ? ` ${Number(r.lag_days) > 0 ? "+" : ""}${Number(r.lag_days)}d` : "",
										" →"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									children: String(r.target_type)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: String(r.target_ref ?? "—")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ml-auto text-xs text-muted-foreground",
									children: [
										String(r.owner_name ?? "unassigned"),
										" · due ",
										String(r.due_date ?? "—")
									]
								}),
								late && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "destructive",
									children: "Overdue"
								})
							]
						}, String(r.id));
					})]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
					table: "project_dependencies",
					projectId,
					title: "Dependency register",
					fields,
					emptyText: "No dependencies registered."
				})
			] }),
			!projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Pick a project to manage dependencies."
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
export { DependenciesPage as component };

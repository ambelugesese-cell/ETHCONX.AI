import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { b as ShieldAlert } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { x as listChildren } from "./projects.functions-CqXcLwQ4.mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as ProjectPicker } from "./ProjectPicker-nxjd0zh9.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-CCJRliUM.mjs";
import { t as CrudPanel } from "./CrudPanel-WOM--c01.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.projects.risks-issues-Ha2AV6IP.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STATUSES = [
	"open",
	"in_review",
	"approved",
	"closed"
];
var CATEGORIES = [
	"technical",
	"commercial",
	"schedule",
	"cost",
	"hse",
	"quality",
	"environmental",
	"political",
	"resource",
	"design",
	"procurement",
	"contractual"
];
var RESPONSES = [
	"avoid",
	"mitigate",
	"transfer",
	"accept"
];
var PRIORITY = [
	"low",
	"medium",
	"high",
	"critical"
];
var riskFields = [
	{
		key: "title",
		label: "Risk",
		required: true
	},
	{
		key: "category",
		label: "Category",
		type: "select",
		options: CATEGORIES,
		default: "technical"
	},
	{
		key: "probability",
		label: "Prob (1-5)",
		type: "number",
		default: 3
	},
	{
		key: "impact",
		label: "Impact (1-5)",
		type: "number",
		default: 3
	},
	{
		key: "score",
		label: "Score",
		type: "number",
		default: 9
	},
	{
		key: "response",
		label: "Response",
		type: "select",
		options: RESPONSES,
		default: "mitigate"
	},
	{
		key: "due_date",
		label: "Due",
		type: "date"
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
	},
	{
		key: "mitigation",
		label: "Mitigation / contingency",
		type: "textarea",
		hideInTable: true
	}
];
var issueFields = [
	{
		key: "title",
		label: "Issue",
		required: true
	},
	{
		key: "priority",
		label: "Priority",
		type: "select",
		options: PRIORITY,
		default: "medium"
	},
	{
		key: "due_date",
		label: "Due",
		type: "date"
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
	},
	{
		key: "root_cause",
		label: "Root cause",
		type: "textarea",
		hideInTable: true
	},
	{
		key: "resolution",
		label: "Corrective action / resolution",
		type: "textarea",
		hideInTable: true
	}
];
function RisksIssuesPage() {
	const [projectId, setProjectId] = (0, import_react.useState)();
	const listFn = useServerFn(listChildren);
	const { data: risks = [] } = useQuery({
		queryKey: [
			"children",
			"risks",
			projectId
		],
		queryFn: () => listFn({ data: {
			table: "risks",
			projectId
		} }),
		enabled: !!projectId
	});
	const { data: issues = [] } = useQuery({
		queryKey: [
			"children",
			"issues",
			projectId
		],
		queryFn: () => listFn({ data: {
			table: "issues",
			projectId
		} }),
		enabled: !!projectId
	});
	const t = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const openRisks = risks.filter((r) => r.status !== "closed");
	const openIssues = issues.filter((r) => r.status !== "closed");
	const matrix = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => []));
	for (const r of openRisks) {
		const p = Math.min(5, Math.max(1, Number(r.probability ?? 3)));
		const i = Math.min(5, Math.max(1, Number(r.impact ?? 3)));
		matrix[5 - p][i - 1].push(r);
	}
	const cellTone = (p, i) => {
		const s = p * i;
		return s >= 15 ? "bg-rose-500/25 border-rose-500/50" : s >= 8 ? "bg-amber-500/20 border-amber-500/40" : "bg-emerald-500/15 border-emerald-500/40";
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectPicker, {
				projectId,
				onChange: setProjectId,
				title: "Risks & Issues — registers, matrix and escalation",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-5 w-5" })
			}),
			projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 md:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Open risks",
							value: openRisks.length
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "High risks (≥15)",
							value: openRisks.filter((r) => Number(r.score ?? 0) >= 15).length,
							danger: openRisks.some((r) => Number(r.score ?? 0) >= 15)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Open issues",
							value: openIssues.length
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Overdue",
							value: [...openRisks, ...openIssues].filter((r) => r.due_date && String(r.due_date) < t).length,
							danger: true
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Risk matrix (probability × impact)"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-6 gap-1 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {}),
						[
							1,
							2,
							3,
							4,
							5
						].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center text-muted-foreground",
							children: ["I", i]
						}, i)),
						[
							5,
							4,
							3,
							2,
							1
						].map((p, rowIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-center text-muted-foreground",
							children: ["P", p]
						}, `p${p}`), [
							1,
							2,
							3,
							4,
							5
						].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `flex min-h-12 items-center justify-center rounded border ${cellTone(p, i)}`,
							children: matrix[rowIdx][i - 1].length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold",
								children: matrix[rowIdx][i - 1].length
							})
						}, `${p}-${i}`))] }))
					]
				}) })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Top risks"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-2",
					children: [openRisks.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "No open risks."
					}), [...openRisks].sort((a, b) => Number(b.score ?? 0) - Number(a.score ?? 0)).slice(0, 6).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								variant: Number(r.score ?? 0) >= 15 ? "destructive" : "outline",
								children: Number(r.score ?? 0)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: String(r.title)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-muted-foreground",
								children: [
									String(r.category ?? ""),
									" · ",
									String(r.response ?? "")
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ml-auto text-xs text-muted-foreground",
								children: ["due ", String(r.due_date ?? "—")]
							})
						]
					}, String(r.id)))]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
					defaultValue: "risks",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "risks",
							children: "Risk register"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "issues",
							children: "Issue register"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "risks",
							className: "mt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
								table: "risks",
								projectId,
								title: "Risk register",
								fields: riskFields,
								emptyText: "No risks registered."
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
							value: "issues",
							className: "mt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
								table: "issues",
								projectId,
								title: "Issue register",
								fields: issueFields,
								emptyText: "No issues registered."
							})
						})
					]
				})
			] }),
			!projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Pick a project to manage risks and issues."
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
			className: `mt-1 font-display text-2xl font-bold ${danger && value > 0 ? "text-destructive" : ""}`,
			children: value
		})]
	}) });
}
//#endregion
export { RisksIssuesPage as component };

import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { Xt as ArrowRight, ct as GitCompare } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { x as listChildren } from "./projects.functions-CqXcLwQ4.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as ProjectPicker } from "./ProjectPicker-nxjd0zh9.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { t as advanceChangeOrder } from "./projects-enterprise.functions-Rz-mUVWE.mjs";
import { t as CrudPanel } from "./CrudPanel-WOM--c01.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.projects.changes-CSeAK_DN.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STAGES = [
	"draft",
	"open",
	"in_review",
	"approved",
	"rejected",
	"closed"
];
var STAGE_LABEL = {
	draft: "Draft",
	open: "Submitted",
	in_review: "Technical / cost review",
	approved: "Approved",
	rejected: "Rejected",
	closed: "Implemented & closed"
};
var fields = [
	{
		key: "title",
		label: "Change",
		required: true
	},
	{
		key: "reason",
		label: "Type / reason",
		type: "select",
		options: [
			"client_change",
			"design_change",
			"site_condition",
			"variation",
			"contractor_proposal",
			"regulatory",
			"value_engineering",
			"emergency"
		],
		default: "variation"
	},
	{
		key: "cost_delta",
		label: "Cost impact",
		type: "number",
		default: 0
	},
	{
		key: "schedule_delta_days",
		label: "Time impact (d)",
		type: "number",
		default: 0
	},
	{
		key: "currency",
		label: "Currency",
		default: "USD"
	},
	{
		key: "status",
		label: "Status",
		type: "select",
		options: [...STAGES],
		default: "draft"
	},
	{
		key: "description",
		label: "Description & justification",
		type: "textarea",
		hideInTable: true
	}
];
function ChangesPage() {
	const qc = useQueryClient();
	const [projectId, setProjectId] = (0, import_react.useState)();
	const listFn = useServerFn(listChildren);
	const advanceFn = useServerFn(advanceChangeOrder);
	const key = [
		"children",
		"change_orders",
		projectId
	];
	const { data: rows = [] } = useQuery({
		queryKey: key,
		queryFn: () => listFn({ data: {
			table: "change_orders",
			projectId
		} }),
		enabled: !!projectId
	});
	const advance = useMutation({
		mutationFn: (v) => advanceFn({ data: {
			projectId,
			id: v.id,
			status: v.status
		} }),
		onSuccess: (_r, v) => {
			toast.success(v.status === "approved" ? "Approved — budget and schedule updated" : `Moved to ${STAGE_LABEL[v.status]}`);
			qc.invalidateQueries({ queryKey: key });
			qc.invalidateQueries({ queryKey: ["projects-dashboard"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const pending = rows.filter((r) => [
		"draft",
		"open",
		"in_review"
	].includes(String(r.status)));
	const approved = rows.filter((r) => r.status === "approved" || r.status === "closed");
	const approvedCost = approved.reduce((s, r) => s + Number(r.cost_delta ?? 0), 0);
	const approvedDays = approved.reduce((s, r) => s + Number(r.schedule_delta_days ?? 0), 0);
	const next = (s) => {
		const i = STAGES.indexOf(s);
		if (s === "approved") return "closed";
		if (s === "rejected" || s === "closed") return null;
		return STAGES[i + 1] ?? null;
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectPicker, {
				projectId,
				onChange: setProjectId,
				title: "Change Control — variations, change orders & impact",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitCompare, { className: "h-5 w-5" })
			}),
			projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 md:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Changes",
							value: String(rows.length)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Pending",
							value: String(pending.length)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Approved cost impact",
							value: Math.round(approvedCost).toLocaleString(),
							danger: approvedCost > 0
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Approved time impact",
							value: `${approvedDays} d`,
							danger: approvedDays > 0
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Change workflow"
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-2",
					children: [rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "No change requests raised."
					}), rows.map((r) => {
						const status = String(r.status);
						const nx = next(status);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg border border-border bg-background/60 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: String(r.title)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
										variant: status === "approved" ? "secondary" : status === "rejected" ? "destructive" : "outline",
										children: STAGE_LABEL[status] ?? status
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs text-muted-foreground",
										children: [
											Number(r.cost_delta ?? 0).toLocaleString(),
											" ",
											String(r.currency ?? "USD"),
											" · ",
											Number(r.schedule_delta_days ?? 0),
											"d"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "ml-auto flex gap-1",
										children: [nx && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											size: "sm",
											variant: "outline",
											disabled: advance.isPending,
											onClick: () => advance.mutate({
												id: String(r.id),
												status: nx
											}),
											children: [
												STAGE_LABEL[nx],
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-1.5 h-3.5 w-3.5" })
											]
										}), status !== "rejected" && status !== "closed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "ghost",
											disabled: advance.isPending,
											onClick: () => advance.mutate({
												id: String(r.id),
												status: "rejected"
											}),
											children: "Reject"
										})]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 flex flex-wrap gap-1",
								children: STAGES.filter((s) => s !== "rejected").map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `rounded px-2 py-0.5 text-[11px] ${s === status ? "bg-primary/20 text-foreground" : "bg-muted text-muted-foreground"}`,
									children: STAGE_LABEL[s]
								}, s))
							})]
						}, String(r.id));
					})]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
					table: "change_orders",
					projectId,
					title: "Change register",
					fields,
					emptyText: "No change orders."
				})
			] }),
			!projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Pick a project to manage change control."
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
export { ChangesPage as component };

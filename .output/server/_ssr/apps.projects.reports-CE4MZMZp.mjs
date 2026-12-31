import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { E as Save, Tt as Download, W as LoaderCircle, j as Play, m as Trash2, xt as FileChartColumnIncreasing } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as ProjectPicker } from "./ProjectPicker-nxjd0zh9.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { h as listSavedReports, l as deleteSavedReport, v as runReport, y as saveReport } from "./projects-enterprise.functions-Rz-mUVWE.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C0WYWEQX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.projects.reports-CE4MZMZp.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var REPORT_TYPES = [
	"project_status",
	"schedule",
	"cost",
	"earned_value",
	"resources",
	"risks",
	"issues",
	"changes",
	"milestones",
	"kpis",
	"health"
];
var FREQ = [
	"none",
	"weekly",
	"monthly",
	"quarterly"
];
function ReportsPage() {
	const qc = useQueryClient();
	const [projectId, setProjectId] = (0, import_react.useState)();
	const [reportType, setReportType] = (0, import_react.useState)("project_status");
	const [filter, setFilter] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [freq, setFreq] = (0, import_react.useState)("none");
	const runFn = useServerFn(runReport);
	const listFn = useServerFn(listSavedReports);
	const saveFn = useServerFn(saveReport);
	const delFn = useServerFn(deleteSavedReport);
	const { data: report, isFetching, refetch } = useQuery({
		queryKey: [
			"report",
			projectId,
			reportType
		],
		queryFn: () => runFn({ data: {
			projectId,
			reportType
		} }),
		enabled: !!projectId
	});
	const savedKey = ["saved-reports", projectId];
	const { data: saved = [] } = useQuery({
		queryKey: savedKey,
		queryFn: () => listFn({ data: { projectId } }),
		enabled: !!projectId
	});
	const save = useMutation({
		mutationFn: () => saveFn({ data: {
			projectId,
			name,
			reportType,
			shared: true,
			scheduleFrequency: freq === "none" ? void 0 : freq
		} }),
		onSuccess: () => {
			toast.success("Report saved");
			setName("");
			qc.invalidateQueries({ queryKey: savedKey });
		},
		onError: (e) => toast.error(e.message)
	});
	const remove = useMutation({
		mutationFn: (id) => delFn({ data: { id } }),
		onSuccess: () => {
			toast.success("Removed");
			qc.invalidateQueries({ queryKey: savedKey });
		},
		onError: (e) => toast.error(e.message)
	});
	const rows = (report?.rows ?? []).filter((r) => !filter.trim() ? true : JSON.stringify(r).toLowerCase().includes(filter.toLowerCase()));
	const columns = report?.columns ?? [];
	const exportCsv = () => {
		const head = columns.join(",");
		const body = rows.map((r) => columns.map((c) => `"${String(r[c] ?? "").replace(/"/g, "\"\"")}"`).join(",")).join("\n");
		const blob = new Blob([`${head}\n${body}`], { type: "text/csv" });
		const a = document.createElement("a");
		a.href = URL.createObjectURL(blob);
		a.download = `${reportType}-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`;
		a.click();
		URL.revokeObjectURL(a.href);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectPicker, {
				projectId,
				onChange: setProjectId,
				title: "Reports — enterprise reporting centre",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileChartColumnIncreasing, { className: "h-5 w-5" })
			}),
			projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Report builder"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-end gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "min-w-48",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: reportType,
								onValueChange: (v) => setReportType(v),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: REPORT_TYPES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: r,
									children: r.replace(/_/g, " ")
								}, r)) })]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "max-w-56",
							placeholder: "Filter rows…",
							value: filter,
							onChange: (e) => setFilter(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							size: "sm",
							onClick: () => refetch(),
							disabled: isFetching,
							children: [isFetching ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1.5 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "mr-1.5 h-4 w-4" }), " Run"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							size: "sm",
							onClick: exportCsv,
							disabled: rows.length === 0,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1.5 h-4 w-4" }), " CSV"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ml-auto flex items-end gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									className: "max-w-44",
									placeholder: "Save as…",
									value: name,
									onChange: (e) => setName(e.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: freq,
									onValueChange: setFreq,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
										className: "w-32",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: FREQ.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: f,
										children: f
									}, f)) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									disabled: !name || save.isPending,
									onClick: () => save.mutate(),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "mr-1.5 h-4 w-4" }), " Save"]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: columns.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: c.replace(/_/g, " ") }, c)) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableBody, { children: [rows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: columns.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: r[c] === null || r[c] === void 0 ? "—" : String(r[c]) }, c)) }, i)), rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						colSpan: Math.max(1, columns.length),
						className: "text-center text-sm text-muted-foreground",
						children: "No data for this report."
					}) })] })] })
				})]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Saved & scheduled reports"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-2",
				children: [saved.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No saved reports yet."
				}), saved.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: s.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							children: s.report_type.replace(/_/g, " ")
						}),
						s.schedule_frequency && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "secondary",
							children: s.schedule_frequency
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ml-auto flex gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								onClick: () => setReportType(s.report_type),
								children: "Load"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								onClick: () => remove.mutate(s.id),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
							})]
						})
					]
				}, s.id))]
			})] })] }),
			!projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Pick a project to run reports."
			})
		]
	});
}
//#endregion
export { ReportsPage as component };

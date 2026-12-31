import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { A as Plus, Nt as CircleX, Pt as CircleCheck, W as LoaderCircle, l as Undo2, m as Trash2, y as ShieldCheck } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as ProjectPicker } from "./ProjectPicker-nxjd0zh9.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, s as DialogTrigger, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { f as listApprovals, i as createApproval, o as decideApprovalStep, s as deleteApproval } from "./projects-enterprise.functions-Rz-mUVWE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.projects.approvals-BZdlYH_A.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TYPES = [
	"project",
	"budget",
	"schedule_baseline",
	"cost_change",
	"change_request",
	"variation_order",
	"risk_response",
	"milestone",
	"report",
	"project_closure"
];
function ApprovalsPage() {
	const qc = useQueryClient();
	const [projectId, setProjectId] = (0, import_react.useState)();
	const listFn = useServerFn(listApprovals);
	const createFn = useServerFn(createApproval);
	const decideFn = useServerFn(decideApprovalStep);
	const delFn = useServerFn(deleteApproval);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [form, setForm] = (0, import_react.useState)({
		title: "",
		requestType: "change_request",
		description: "",
		valueAmount: "0",
		currency: "USD",
		mode: "sequential",
		dueDate: "",
		approvers: "Project Manager, Contracts Manager, Client Representative"
	});
	const key = ["approvals", projectId];
	const { data: rows = [] } = useQuery({
		queryKey: key,
		queryFn: () => listFn({ data: { projectId } }),
		enabled: !!projectId
	});
	const create = useMutation({
		mutationFn: () => createFn({ data: {
			projectId,
			title: form.title,
			requestType: form.requestType,
			description: form.description || void 0,
			valueAmount: Number(form.valueAmount || 0),
			currency: form.currency,
			mode: form.mode,
			dueDate: form.dueDate || void 0,
			approvers: form.approvers.split(",").map((a) => ({ name: a.trim() })).filter((a) => a.name)
		} }),
		onSuccess: () => {
			toast.success("Approval request raised");
			setOpen(false);
			qc.invalidateQueries({ queryKey: key });
		},
		onError: (e) => toast.error(e.message)
	});
	const decide = useMutation({
		mutationFn: (v) => decideFn({ data: {
			projectId,
			...v
		} }),
		onSuccess: (r) => {
			toast.success(`Recorded — request is ${r.status}`);
			qc.invalidateQueries({ queryKey: key });
		},
		onError: (e) => toast.error(e.message)
	});
	const remove = useMutation({
		mutationFn: (id) => delFn({ data: { id } }),
		onSuccess: () => {
			toast.success("Deleted");
			qc.invalidateQueries({ queryKey: key });
		},
		onError: (e) => toast.error(e.message)
	});
	const t = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const pending = rows.filter((r) => [
		"open",
		"in_review",
		"draft"
	].includes(r.status));
	const overdue = pending.filter((r) => r.due_date && r.due_date < t);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectPicker, {
				projectId,
				onChange: setProjectId,
				title: "Approvals — governance & delegation of authority",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5" })
			}),
			projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 md:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Requests",
						value: rows.length
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Pending",
						value: pending.length
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Overdue",
						value: overdue.length,
						danger: overdue.length > 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Approved",
						value: rows.filter((r) => r.status === "approved").length
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "flex flex-row items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-base",
					children: "Approval requests"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
					open,
					onOpenChange: setOpen,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1.5 h-4 w-4" }), " New request"]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
						className: "sm:max-w-lg",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Raise approval request" }) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										className: "text-xs",
										children: "Title *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.title,
										onChange: (e) => setForm({
											...form,
											title: e.target.value
										})
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 gap-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-xs",
												children: "Type"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
												value: form.requestType,
												onValueChange: (v) => setForm({
													...form,
													requestType: v
												}),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: TYPES.map((t2) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
													value: t2,
													children: t2.replace(/_/g, " ")
												}, t2)) })]
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-xs",
												children: "Mode"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
												value: form.mode,
												onValueChange: (v) => setForm({
													...form,
													mode: v
												}),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
													value: "sequential",
													children: "Sequential"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
													value: "parallel",
													children: "Parallel"
												})] })]
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-xs",
												children: "Value"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "number",
												value: form.valueAmount,
												onChange: (e) => setForm({
													...form,
													valueAmount: e.target.value
												})
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-xs",
												children: "Currency"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												value: form.currency,
												onChange: (e) => setForm({
													...form,
													currency: e.target.value
												})
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "text-xs",
												children: "Due date"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "date",
												value: form.dueDate,
												onChange: (e) => setForm({
													...form,
													dueDate: e.target.value
												})
											})] })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										className: "text-xs",
										children: "Approvers (comma separated, in order)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										value: form.approvers,
										onChange: (e) => setForm({
											...form,
											approvers: e.target.value
										})
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										className: "text-xs",
										children: "Description"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										rows: 3,
										value: form.description,
										onChange: (e) => setForm({
											...form,
											description: e.target.value
										})
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								onClick: () => setOpen(false),
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								disabled: !form.title || create.isPending,
								onClick: () => create.mutate(),
								children: [create.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), " Submit"]
							})] })
						]
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No approval requests raised."
				}), rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-border bg-background/60 p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: r.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									children: r.request_type.replace(/_/g, " ")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: r.status === "approved" ? "secondary" : r.status === "rejected" ? "destructive" : "outline",
									children: r.status
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-muted-foreground",
									children: [
										Number(r.value_amount).toLocaleString(),
										" ",
										r.currency,
										" · due ",
										r.due_date ?? "—"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "icon",
									className: "ml-auto",
									onClick: () => remove.mutate(r.id),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
								})
							]
						}),
						r.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: r.description
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 space-y-1",
							children: r.steps.map((s) => {
								const blocked = r.mode === "sequential" && s.stage > r.current_stage && s.decision === "pending";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2 rounded border border-border/60 px-2 py-1.5 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
											variant: "outline",
											children: ["Stage ", s.stage]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: s.approver_name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
											variant: s.decision === "approved" ? "secondary" : s.decision === "rejected" ? "destructive" : "outline",
											children: s.decision
										}),
										s.comments && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-muted-foreground",
											children: [
												"“",
												s.comments,
												"”"
											]
										}),
										s.decision === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "ml-auto flex gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													disabled: blocked || decide.isPending,
													onClick: () => decide.mutate({
														stepId: s.id,
														decision: "approved"
													}),
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4 text-emerald-500" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													disabled: blocked || decide.isPending,
													onClick: () => decide.mutate({
														stepId: s.id,
														decision: "returned",
														comments: "Returned for revision"
													}),
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, { className: "h-4 w-4 text-amber-500" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													disabled: blocked || decide.isPending,
													onClick: () => decide.mutate({
														stepId: s.id,
														decision: "rejected"
													}),
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "h-4 w-4 text-destructive" })
												})
											]
										})
									]
								}, s.id);
							})
						})
					]
				}, r.id))]
			})] })] }),
			!projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Pick a project to manage approvals."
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
export { ApprovalsPage as component };

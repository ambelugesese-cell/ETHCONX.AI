import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { A as Plus, N as Pencil, W as LoaderCircle, m as Trash2, x as Settings2 } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-CCJRliUM.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, s as DialogTrigger, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { S as upsertSetting, g as listSettings, u as deleteSetting } from "./projects-enterprise.functions-Rz-mUVWE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.projects.settings-B29X7mUu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CATEGORIES = [
	"organization",
	"project_type",
	"project_phase",
	"project_status",
	"numbering",
	"wbs_template",
	"calendar",
	"working_hours",
	"holiday",
	"currency",
	"cost_category",
	"cost_code",
	"role",
	"permission",
	"workflow",
	"escalation",
	"notification",
	"custom_field",
	"integration",
	"localization"
];
function SettingsPage() {
	const qc = useQueryClient();
	const listFn = useServerFn(listSettings);
	const upsertFn = useServerFn(upsertSetting);
	const delFn = useServerFn(deleteSetting);
	const { data: rows = [], isLoading } = useQuery({
		queryKey: ["etx-settings"],
		queryFn: () => listFn()
	});
	const [open, setOpen] = (0, import_react.useState)(false);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)({
		category: "project_type",
		key: "",
		label: "",
		value: "{}",
		sort_order: "0",
		active: true
	});
	const startNew = (category) => {
		setEditing(null);
		setForm({
			category,
			key: "",
			label: "",
			value: "{}",
			sort_order: "0",
			active: true
		});
		setOpen(true);
	};
	const startEdit = (s) => {
		setEditing(s);
		setForm({
			category: s.category,
			key: s.key,
			label: s.label ?? "",
			value: JSON.stringify(s.value ?? {}, null, 0),
			sort_order: String(s.sort_order ?? 0),
			active: s.active
		});
		setOpen(true);
	};
	const save = useMutation({
		mutationFn: () => {
			let value = {};
			try {
				value = form.value.trim() ? JSON.parse(form.value) : {};
			} catch {
				throw new Error("Value must be valid JSON, e.g. {\"code\":\"RD\"}");
			}
			return upsertFn({ data: {
				id: editing?.id,
				category: form.category,
				key: form.key,
				label: form.label || void 0,
				value,
				sort_order: Number(form.sort_order || 0),
				active: form.active
			} });
		},
		onSuccess: () => {
			toast.success("Configuration saved");
			setOpen(false);
			qc.invalidateQueries({ queryKey: ["etx-settings"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const remove = useMutation({
		mutationFn: (id) => delFn({ data: { id } }),
		onSuccess: () => {
			toast.success("Removed");
			qc.invalidateQueries({ queryKey: ["etx-settings"] });
		},
		onError: (e) => toast.error(e.message)
	});
	const groups = Array.from(new Set([...CATEGORIES, ...rows.map((r) => r.category)]));
	const [tab, setTab] = (0, import_react.useState)(groups[0] ?? "organization");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "flex flex-row items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
				className: "flex items-center gap-2 text-base",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings2, { className: "h-5 w-5" }), " Settings — enterprise configuration"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				onClick: () => startNew(tab),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1.5 h-4 w-4" }), " Add entry"]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
			value: tab,
			onValueChange: setTab,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsList, {
				className: "flex h-auto flex-wrap justify-start",
				children: groups.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
					value: g,
					className: "text-xs",
					children: g.replace(/_/g, " ")
				}, g))
			}), groups.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
				value: g,
				className: "mt-4 space-y-2",
				children: [rows.filter((r) => r.category === g).length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						"Nothing configured under ",
						g.replace(/_/g, " "),
						" yet."
					]
				}), rows.filter((r) => r.category === g).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: s.label || s.key
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							children: s.key
						}),
						!s.active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "secondary",
							children: "inactive"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: JSON.stringify(s.value ?? {})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ml-auto flex gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								onClick: () => startEdit(s),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								onClick: () => remove.mutate(s.id),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
							})]
						})
					]
				}, s.id))]
			}, g))]
		})] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
			open,
			onOpenChange: setOpen,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: editing ? "Edit configuration" : "New configuration" }) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs",
							children: "Category"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: form.category,
							onValueChange: (v) => setForm({
								...form,
								category: v
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: groups.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: g,
								children: g.replace(/_/g, " ")
							}, g)) })]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs",
							children: "Key *"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: form.key,
							onChange: (e) => setForm({
								...form,
								key: e.target.value
							}),
							placeholder: "road_infrastructure"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs",
							children: "Label"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: form.label,
							onChange: (e) => setForm({
								...form,
								label: e.target.value
							}),
							placeholder: "Road & Infrastructure"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							className: "text-xs",
							children: "Value (JSON)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: form.value,
							onChange: (e) => setForm({
								...form,
								value: e.target.value
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								className: "text-xs",
								children: "Sort order"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "number",
								value: form.sort_order,
								onChange: (e) => setForm({
									...form,
									sort_order: e.target.value
								})
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-end gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "active",
									type: "checkbox",
									checked: form.active,
									onChange: (e) => setForm({
										...form,
										active: e.target.checked
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "active",
									className: "text-xs",
									children: "Active"
								})]
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: () => setOpen(false),
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					disabled: !form.key || save.isPending,
					onClick: () => save.mutate(),
					children: [save.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), " Save"]
				})] })
			] })]
		})]
	});
}
//#endregion
export { SettingsPage as component };

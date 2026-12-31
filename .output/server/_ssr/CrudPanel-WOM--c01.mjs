import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { A as Plus, C as Search, N as Pencil, Tt as Download, W as LoaderCircle, m as Trash2 } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { j as upsertChild, r as deleteChild, x as listChildren } from "./projects.functions-CqXcLwQ4.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, s as DialogTrigger, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-C0WYWEQX.mjs";
import { t as Checkbox } from "./checkbox-kt6FvQcE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/CrudPanel-WOM--c01.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CrudPanel({ table, projectId, title, fields, emptyText = "No records yet.", extraActions, rowActions, filterFn }) {
	const qc = useQueryClient();
	const listFn = useServerFn(listChildren);
	const saveFn = useServerFn(upsertChild);
	const delFn = useServerFn(deleteChild);
	const [search, setSearch] = (0, import_react.useState)("");
	const [open, setOpen] = (0, import_react.useState)(false);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)({});
	const queryKey = [
		"children",
		table,
		projectId
	];
	const { data: rows = [], isLoading } = useQuery({
		queryKey,
		queryFn: () => listFn({ data: {
			table,
			projectId
		} }),
		enabled: !!projectId
	});
	const save = useMutation({
		mutationFn: (payload) => saveFn({ data: {
			table,
			projectId,
			id: payload.id,
			values: payload.values
		} }),
		onSuccess: () => {
			toast.success("Saved");
			setOpen(false);
			setEditing(null);
			qc.invalidateQueries({ queryKey });
		},
		onError: (e) => toast.error(e.message)
	});
	const remove = useMutation({
		mutationFn: (id) => delFn({ data: {
			table,
			projectId,
			id
		} }),
		onSuccess: () => {
			toast.success("Deleted");
			qc.invalidateQueries({ queryKey });
		},
		onError: (e) => toast.error(e.message)
	});
	const visible = (0, import_react.useMemo)(() => {
		const q = search.trim().toLowerCase();
		return rows.filter((r) => filterFn ? filterFn(r) : true).filter((r) => q ? JSON.stringify(r).toLowerCase().includes(q) : true);
	}, [
		rows,
		search,
		filterFn
	]);
	const tableFields = fields.filter((f) => !f.hideInTable);
	const openNew = () => {
		const init = {};
		for (const f of fields) if (f.default !== void 0) init[f.key] = f.default;
		setForm(init);
		setEditing(null);
		setOpen(true);
	};
	const openEdit = (row) => {
		const init = {};
		for (const f of fields) init[f.key] = row[f.key] ?? "";
		setForm(init);
		setEditing(row);
		setOpen(true);
	};
	const submit = () => {
		for (const f of fields) if (f.required && (form[f.key] === void 0 || form[f.key] === "" || form[f.key] === null)) {
			toast.error(`${f.label} is required`);
			return;
		}
		const values = {};
		for (const f of fields) {
			const v = form[f.key];
			values[f.key] = f.type === "number" ? v === "" || v === void 0 ? null : Number(v) : v ?? null;
		}
		save.mutate({
			id: editing ? editing.id : void 0,
			values
		});
	};
	const exportCsv = () => {
		const header = tableFields.map((f) => f.label).join(",");
		const body = visible.map((r) => tableFields.map((f) => `"${String(r[f.key] ?? "").replace(/"/g, "\"\"")}"`).join(",")).join("\n");
		const blob = new Blob([`${header}\n${body}`], { type: "text/csv" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `${table}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
		className: "flex flex-row flex-wrap items-center justify-between gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
			className: "text-base",
			children: [
				title,
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					variant: "secondary",
					className: "ml-2",
					children: visible.length
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: search,
						onChange: (e) => setSearch(e.target.value),
						placeholder: "Search…",
						className: "w-48 pl-8"
					})]
				}),
				extraActions,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "sm",
					onClick: exportCsv,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1.5 h-4 w-4" }), " CSV"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
					open,
					onOpenChange: setOpen,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							onClick: openNew,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1.5 h-4 w-4" }), " New"]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
						className: "max-h-[85vh] overflow-y-auto sm:max-w-2xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: [
								editing ? "Edit" : "New",
								" — ",
								title
							] }) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-3 sm:grid-cols-2",
								children: fields.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: f.type === "textarea" ? "sm:col-span-2" : "",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
										className: "text-xs",
										children: [f.label, f.required && " *"]
									}), f.type === "textarea" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										rows: 3,
										value: String(form[f.key] ?? ""),
										onChange: (e) => setForm({
											...form,
											[f.key]: e.target.value
										})
									}) : f.type === "select" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: String(form[f.key] ?? ""),
										onValueChange: (v) => setForm({
											...form,
											[f.key]: v
										}),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select…" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: (f.options ?? []).map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: o,
											children: o
										}, o)) })]
									}) : f.type === "checkbox" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "pt-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
											checked: Boolean(form[f.key]),
											onCheckedChange: (c) => setForm({
												...form,
												[f.key]: Boolean(c)
											})
										})
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: f.type === "number" ? "number" : f.type === "date" ? "date" : "text",
										value: String(form[f.key] ?? ""),
										onChange: (e) => setForm({
											...form,
											[f.key]: e.target.value
										})
									})]
								}, f.key))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								onClick: () => setOpen(false),
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: submit,
								disabled: save.isPending,
								children: [save.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-2 h-4 w-4 animate-spin" }), " Save"]
							})] })
						]
					})]
				})
			]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex justify-center py-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-muted-foreground" })
	}) : visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "py-6 text-center text-sm text-muted-foreground",
		children: emptyText
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-x-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [tableFields.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: f.label }, f.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
			className: "text-right",
			children: "Actions"
		})] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: visible.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [tableFields.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "max-w-56 truncate",
			children: f.render ? f.render(r) : f.type === "checkbox" ? r[f.key] ? "Yes" : "No" : String(r[f.key] ?? "—")
		}, f.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
			className: "text-right",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-end gap-1",
				children: [
					rowActions?.(r),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "icon",
						onClick: () => openEdit(r),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "icon",
						onClick: () => remove.mutate(String(r.id)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
					})
				]
			})
		})] }, String(r.id))) })] })
	}) })] });
}
//#endregion
export { CrudPanel as t };

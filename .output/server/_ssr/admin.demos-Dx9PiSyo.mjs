import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-Bz10AdTE.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useAuth } from "./use-auth-kPCmfSNH.mjs";
import { t as DashboardShell } from "./DashboardShell-CPWKc6JD.mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { C as Search, Tt as Download, _t as FileSpreadsheet } from "../_libs/lucide-react.mjs";
import { n as writeSync, t as utils } from "../_libs/xlsx.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.demos-Dx9PiSyo.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AdminDemos() {
	const { user, role, loading } = useAuth();
	const [rows, setRows] = (0, import_react.useState)([]);
	const [loadingRows, setLoadingRows] = (0, import_react.useState)(true);
	const [search, setSearch] = (0, import_react.useState)("");
	const [countryFilter, setCountryFilter] = (0, import_react.useState)("");
	const [orgTypeFilter, setOrgTypeFilter] = (0, import_react.useState)("");
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("");
	const [fromDate, setFromDate] = (0, import_react.useState)("");
	const [toDate, setToDate] = (0, import_react.useState)("");
	const [expandedId, setExpandedId] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!loading && role !== "super_admin") return;
		if (role === "super_admin") load();
	}, [role, loading]);
	async function load() {
		setLoadingRows(true);
		const { data, error } = await supabase.from("demo_requests").select("*").order("created_at", { ascending: false });
		setLoadingRows(false);
		if (error) return toast.error(error.message);
		setRows(data ?? []);
	}
	async function logAudit(action, entity_id, metadata) {
		if (!user) return;
		await supabase.from("audit_logs").insert({
			actor_id: user.id,
			action,
			entity: "demo_request",
			entity_id,
			metadata
		});
	}
	async function updateStatus(id, status) {
		const prev = rows.find((r) => r.id === id);
		const patch = { status };
		if (status === "contacted" && !prev?.contacted_at) patch.contacted_at = (/* @__PURE__ */ new Date()).toISOString();
		const { error } = await supabase.from("demo_requests").update(patch).eq("id", id);
		if (error) return toast.error(error.message);
		setRows((r) => r.map((x) => x.id === id ? {
			...x,
			...patch
		} : x));
		await logAudit("status_change", id, {
			from: prev?.status ?? null,
			to: status
		});
		toast.success("Status updated");
	}
	async function saveNotes(id, notes) {
		const { error } = await supabase.from("demo_requests").update({ internal_notes: notes }).eq("id", id);
		if (error) return toast.error(error.message);
		setRows((r) => r.map((x) => x.id === id ? {
			...x,
			internal_notes: notes
		} : x));
		await logAudit("notes_updated", id, {});
		toast.success("Notes saved");
	}
	const filtered = (0, import_react.useMemo)(() => {
		const q = search.trim().toLowerCase();
		return rows.filter((r) => {
			if (q && ![
				r.full_name,
				r.email,
				r.organization_name
			].some((v) => v.toLowerCase().includes(q))) return false;
			if (countryFilter && !(r.country ?? "").toLowerCase().includes(countryFilter.toLowerCase())) return false;
			if (orgTypeFilter && r.organization_type !== orgTypeFilter) return false;
			if (statusFilter && r.status !== statusFilter) return false;
			if (fromDate && new Date(r.created_at) < new Date(fromDate)) return false;
			if (toDate && new Date(r.created_at) > /* @__PURE__ */ new Date(toDate + "T23:59:59")) return false;
			return true;
		});
	}, [
		rows,
		search,
		countryFilter,
		orgTypeFilter,
		statusFilter,
		fromDate,
		toDate
	]);
	const orgTypes = (0, import_react.useMemo)(() => Array.from(new Set(rows.map((r) => r.organization_type).filter(Boolean))), [rows]);
	function buildRows() {
		return filtered.map((r) => ({
			Created: new Date(r.created_at).toISOString(),
			Name: r.full_name,
			Email: r.email,
			Organization: r.organization_name,
			"Job Title": r.job_title ?? "",
			Country: r.country ?? "",
			Phone: r.phone ?? "",
			"Org Type": r.organization_type ?? "",
			Employees: r.employees_range ?? "",
			Modules: (r.interested_modules ?? []).join("; "),
			"Preferred Date": r.preferred_demo_date ?? "",
			Status: r.status,
			"Contacted At": r.contacted_at ?? "",
			Message: (r.message ?? "").replace(/\n/g, " ")
		}));
	}
	function exportCsv() {
		const data = buildRows();
		const ws = utils.json_to_sheet(data);
		const csv = utils.sheet_to_csv(ws);
		download(new Blob([csv], { type: "text/csv;charset=utf-8;" }), "csv");
	}
	function exportXlsx() {
		const data = buildRows();
		const ws = utils.json_to_sheet(data);
		const wb = utils.book_new();
		utils.book_append_sheet(wb, ws, "Demo Requests");
		const buf = writeSync(wb, {
			type: "array",
			bookType: "xlsx"
		});
		download(new Blob([buf], { type: "application/octet-stream" }), "xlsx");
	}
	function download(blob, ext) {
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `etconx-demo-requests-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.${ext}`;
		a.click();
		URL.revokeObjectURL(url);
	}
	if (!loading && role !== "super_admin") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardShell, {
		title: "Access denied",
		subtitle: "You need super admin permissions to view this page.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "If you should have access, contact an ETCONX administrator."
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashboardShell, {
		title: "Demo requests",
		subtitle: `${rows.length} total · ${filtered.length} shown`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card/60 p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-[200px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "mb-1 block text-xs font-medium text-muted-foreground",
						children: "Search"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: search,
							onChange: (e) => setSearch(e.target.value),
							placeholder: "Name, email, organization…",
							className: "w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2 text-sm"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-xs font-medium text-muted-foreground",
					children: "Country"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: countryFilter,
					onChange: (e) => setCountryFilter(e.target.value),
					placeholder: "Filter…",
					className: "rounded-lg border border-border bg-background px-3 py-2 text-sm"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-xs font-medium text-muted-foreground",
					children: "Org type"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: orgTypeFilter,
					onChange: (e) => setOrgTypeFilter(e.target.value),
					className: "rounded-lg border border-border bg-background px-3 py-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "All"
					}), orgTypes.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: o,
						children: o
					}, o))]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-xs font-medium text-muted-foreground",
					children: "Status"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: statusFilter,
					onChange: (e) => setStatusFilter(e.target.value),
					className: "rounded-lg border border-border bg-background px-3 py-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "All"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "new",
							children: "New"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "contacted",
							children: "Contacted"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "scheduled",
							children: "Scheduled"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "completed",
							children: "Completed"
						})
					]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-xs font-medium text-muted-foreground",
					children: "From"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "date",
					value: fromDate,
					onChange: (e) => setFromDate(e.target.value),
					className: "rounded-lg border border-border bg-background px-3 py-2 text-sm"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "mb-1 block text-xs font-medium text-muted-foreground",
					children: "To"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "date",
					value: toDate,
					onChange: (e) => setToDate(e.target.value),
					className: "rounded-lg border border-border bg-background px-3 py-2 text-sm"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ml-auto flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: exportCsv,
						className: "inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-semibold hover:bg-accent",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), " CSV"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: exportXlsx,
						className: "inline-flex items-center gap-2 rounded-lg bg-gradient-primary px-3 py-2 text-sm font-semibold text-primary-foreground shadow-gold hover:opacity-90",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileSpreadsheet, { className: "h-4 w-4" }), " Excel"]
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-6 overflow-x-auto rounded-xl border border-border bg-card/60",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "border-b border-border bg-background/40 text-left text-xs uppercase text-muted-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3",
							children: "Date"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3",
							children: "Name"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3",
							children: "Organization"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3",
							children: "Country"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3",
							children: "Email"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3",
							children: "Status"
						})
					] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [
					loadingRows && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 6,
						className: "px-4 py-8 text-center text-muted-foreground",
						children: "Loading…"
					}) }),
					!loadingRows && filtered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 6,
						className: "px-4 py-8 text-center text-muted-foreground",
						children: "No requests."
					}) }),
					filtered.flatMap((r) => {
						const isExp = expandedId === r.id;
						const rows = [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "cursor-pointer border-b border-border/60 last:border-0 hover:bg-background/40",
							onClick: () => setExpandedId(isExp ? null : r.id),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-3 text-xs text-muted-foreground",
									children: new Date(r.created_at).toLocaleDateString()
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-4 py-3 font-medium",
									children: [r.full_name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-muted-foreground",
										children: r.job_title
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-4 py-3",
									children: [r.organization_name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-muted-foreground",
										children: r.organization_type
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-3",
									children: r.country
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: `mailto:${r.email}`,
										onClick: (e) => e.stopPropagation(),
										className: "text-primary hover:underline",
										children: r.email
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-3",
									onClick: (e) => e.stopPropagation(),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: r.status,
										onChange: (e) => updateStatus(r.id, e.target.value),
										className: "rounded-lg border border-border bg-background px-2 py-1 text-xs",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "new",
												children: "New"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "contacted",
												children: "Contacted"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "scheduled",
												children: "Scheduled"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "completed",
												children: "Completed"
											})
										]
									})
								})
							]
						}, r.id)];
						if (isExp) rows.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", {
							className: "border-b border-border/60 bg-background/30",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 6,
								className: "px-4 py-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-4 md:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 text-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-muted-foreground",
													children: "Phone:"
												}),
												" ",
												r.phone || "—"
											] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-muted-foreground",
													children: "Employees:"
												}),
												" ",
												r.employees_range || "—"
											] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-muted-foreground",
													children: "Preferred date:"
												}),
												" ",
												r.preferred_demo_date || "—"
											] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-muted-foreground",
													children: "Modules:"
												}),
												" ",
												(r.interested_modules ?? []).join(", ") || "—"
											] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-muted-foreground",
												children: "Message:"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 whitespace-pre-wrap rounded border border-border bg-background p-2 text-xs",
												children: r.message || "—"
											})] })
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "mb-1 block text-xs font-medium text-muted-foreground",
										children: "Internal notes"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotesEditor, {
										initial: r.internal_notes ?? "",
										onSave: (v) => saveNotes(r.id, v)
									})] })]
								})
							})
						}, r.id + "-exp"));
						return rows;
					})
				] })]
			})
		})]
	});
}
function NotesEditor({ initial, onSave }) {
	const [value, setValue] = (0, import_react.useState)(initial);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
		value,
		onChange: (e) => setValue(e.target.value),
		rows: 5,
		placeholder: "Add internal notes…",
		className: "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		onClick: () => onSave(value),
		className: "mt-2 rounded-lg bg-gradient-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-gold hover:opacity-90",
		children: "Save notes"
	})] });
}
//#endregion
export { AdminDemos as component };

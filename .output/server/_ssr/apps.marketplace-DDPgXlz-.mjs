import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-Bz10AdTE.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as DashboardShell } from "./DashboardShell-CPWKc6JD.mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { A as Plus, C as Search, D as RefreshCw, Gt as Building2, I as Package, Jt as Bell, Kt as Briefcase, N as Pencil, Q as Landmark, R as MessageSquare, St as Eye, Tt as Download, X as LayoutDashboard, Xt as ArrowRight, Zt as ArrowLeft, _ as ShoppingCart, c as Upload, g as Sparkles, gt as FileText, h as Store, lt as Gavel, m as Trash2, n as Wrench, nt as HardHat, o as Users, tt as Heart, u as Truck, wt as Earth, y as ShieldCheck } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { i as useQuery, o as useQueryClient, r as useSuspenseQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { i as csv, t as ACTIONS } from "./marketplace-B71fItTK.mjs";
import { a as contextOptions, c as markMarketRead, d as marketSummary, f as removeMarketplaceMember, i as checkoutMarket, l as marketAction, n as askMarketplaceAi, o as createMarketOrganization, p as saveMarketRow, r as changeMarketCart, s as listMarketRows, t as Route, u as marketCart } from "./apps.marketplace-uR_-W2Cv.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.marketplace-DDPgXlz-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function RecordForm({ title, fields, initial, onSave, onClose, pending }) {
	const [row, setRow] = (0, import_react.useState)(() => ({
		...Object.fromEntries(fields.map((f) => [f.key, f.default ?? ""])),
		...initial
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: true,
		onOpenChange: (o) => !o && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[85vh] max-w-2xl overflow-y-auto",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: title }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-4 sm:grid-cols-2",
				onSubmit: (e) => {
					e.preventDefault();
					const out = { ...row };
					for (const f of fields) {
						if (f.type === "number") out[f.key] = Number(out[f.key]);
						if (f.type === "datetime-local") out[f.key] = new Date(String(out[f.key])).toISOString();
						if (f.options && out[f.key] === "") out[f.key] = null;
					}
					onSave(out);
				},
				children: [fields.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: `grid gap-1.5 text-sm ${f.type === "textarea" ? "sm:col-span-2" : ""}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [f.label, f.required ? " *" : ""] }), f.options ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": f.label + (f.required ? " *" : ""),
						required: f.required,
						className: "h-10 rounded-lg border bg-background px-3",
						value: String(row[f.key] ?? ""),
						onChange: (e) => setRow({
							...row,
							[f.key]: e.target.value
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Choose…"
						}), f.options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: o.value,
							children: o.label
						}, o.value))]
					}) : f.type === "textarea" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						required: f.required,
						value: String(row[f.key] ?? ""),
						onChange: (e) => setRow({
							...row,
							[f.key]: e.target.value
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						required: f.required,
						type: f.type ?? "text",
						step: f.type === "number" ? "any" : void 0,
						min: f.type === "number" ? 0 : void 0,
						value: String(row[f.key] ?? ""),
						onChange: (e) => setRow({
							...row,
							[f.key]: e.target.value
						})
					})]
				}, f.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-end gap-2 sm:col-span-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						type: "button",
						onClick: onClose,
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: pending,
						type: "submit",
						children: pending ? "Saving…" : "Save record"
					})]
				})]
			})]
		})
	});
}
function MarketDocuments({ table, id, userId, canUpload }) {
	const qc = useQueryClient();
	const key = [
		"marketplace-documents",
		table,
		id
	];
	const docs = useQuery({
		queryKey: key,
		queryFn: async () => {
			const r = await supabase.from("marketplace_documents").select("*").eq("entity_table", table).eq("entity_id", id).order("created_at", { ascending: false });
			if (r.error) throw r.error;
			return r.data;
		}
	});
	const upload = useMutation({
		mutationFn: async (file) => {
			if (file.size === 0 || file.size > 15 * 1024 * 1024) throw new Error("Choose a nonempty file smaller than 15 MB");
			const path = `${userId}/${table}/${id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
			const r = await supabase.storage.from("marketplace-documents").upload(path, file);
			if (r.error) throw r.error;
			const meta = await supabase.from("marketplace_documents").insert({
				entity_table: table,
				entity_id: id,
				storage_path: path,
				name: file.name,
				mime_type: file.type || "application/octet-stream",
				size_bytes: file.size,
				created_by: userId
			});
			if (meta.error) {
				await supabase.storage.from("marketplace-documents").remove([path]);
				throw meta.error;
			}
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: key });
			toast.success("Document uploaded");
		},
		onError: (e) => toast.error(e.message)
	});
	const open = useMutation({
		mutationFn: async (path) => {
			const r = await supabase.storage.from("marketplace-documents").createSignedUrl(path, 60);
			if (r.error) throw r.error;
			window.open(r.data.signedUrl, "_blank", "noopener,noreferrer");
		},
		onError: (e) => toast.error(e.message)
	});
	const remove = useMutation({
		mutationFn: async (d) => {
			const r = await supabase.storage.from("marketplace-documents").remove([d.storage_path]);
			if (r.error) throw r.error;
			const m = await supabase.from("marketplace_documents").delete().eq("id", d.id);
			if (m.error) throw m.error;
		},
		onSuccess: () => qc.invalidateQueries({ queryKey: key }),
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-5 border-t pt-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				className: "mb-3 flex items-center gap-2 font-semibold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-4 w-4" }), "Linked documents"]
			}),
			docs.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				children: "Documents could not be loaded."
			}),
			docs.data?.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2 border-b py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "link",
					className: "min-w-0 truncate p-0",
					disabled: open.isPending,
					onClick: () => open.mutate(d.storage_path),
					children: d.name
				}), d.created_by === userId && canUpload && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					size: "icon",
					"aria-label": `Delete ${d.name}`,
					disabled: remove.isPending,
					onClick: () => confirm("Delete this document?") && remove.mutate(d),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
				})]
			}, d.id)),
			!docs.isLoading && !docs.data?.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-muted-foreground",
				children: "No documents attached."
			}),
			canUpload && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "h-4 w-4" }),
					upload.isPending ? "Uploading…" : "Upload document",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						"aria-label": "Upload document",
						type: "file",
						className: "sr-only",
						disabled: upload.isPending,
						accept: ".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv,.docx,.xlsx",
						onChange: (e) => {
							const f = e.target.files?.[0];
							if (f) upload.mutate(f);
							e.target.value = "";
						}
					})
				]
			})
		]
	});
}
var modules = [
	{
		id: "overview",
		label: "Command center",
		icon: LayoutDashboard
	},
	{
		id: "product",
		label: "Product catalog",
		icon: Package
	},
	{
		id: "equipment",
		label: "Equipment rental",
		icon: Truck
	},
	{
		id: "material",
		label: "Material marketplace",
		icon: Building2
	},
	{
		id: "contractor",
		label: "Contractor marketplace",
		icon: HardHat
	},
	{
		id: "consultant",
		label: "Consultant marketplace",
		icon: Briefcase
	},
	{
		id: "worker",
		label: "Labor marketplace",
		icon: Users
	},
	{
		id: "service",
		label: "Service marketplace",
		icon: Wrench
	},
	{
		id: "tenders",
		label: "Bidding platform",
		icon: Gavel
	},
	{
		id: "bids",
		label: "Bid evaluation",
		icon: Gavel
	},
	{
		id: "payments",
		label: "Escrow & ConPay",
		icon: Landmark
	},
	{
		id: "verifications",
		label: "Supplier verification",
		icon: ShieldCheck
	},
	{
		id: "shipments",
		label: "Logistics integration",
		icon: Truck
	},
	{
		id: "orders",
		label: "Orders",
		icon: ShoppingCart
	},
	{
		id: "engagements",
		label: "Bookings & applications",
		icon: FileText
	},
	{
		id: "cart",
		label: "Cart & wishlist",
		icon: Heart
	},
	{
		id: "messages",
		label: "Messages",
		icon: MessageSquare
	},
	{
		id: "notifications",
		label: "Notifications",
		icon: Bell
	},
	{
		id: "members",
		label: "Company & permissions",
		icon: Users
	},
	{
		id: "audit",
		label: "Audit trail",
		icon: FileText
	},
	{
		id: "ai",
		label: "ETCONX AI",
		icon: Sparkles
	}
];
var listingKinds = [
	"product",
	"equipment",
	"material",
	"contractor",
	"consultant",
	"worker",
	"service"
];
var words = (s) => s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
var value = (v) => String(v ?? "");
var money = (v, c) => `${c} ${Number(v ?? 0).toLocaleString(void 0, { maximumFractionDigits: 2 })}`;
var field = (key, label, type = "text", required = false, def) => ({
	key,
	label,
	type,
	required,
	default: def
});
function download(name, rows) {
	const url = URL.createObjectURL(new Blob([csv(rows)], { type: "text/csv;charset=utf-8" }));
	const a = document.createElement("a");
	a.href = url;
	a.download = name;
	a.click();
	URL.revokeObjectURL(url);
}
function MarketplacePage() {
	const { data: ctx } = useSuspenseQuery(contextOptions());
	const search = Route.useSearch();
	const navigate = Route.useNavigate();
	const qc = useQueryClient();
	const orgId = (ctx.organizations.find((o) => o.id === search.org) ?? ctx.organizations[0])?.id ?? "";
	const current = modules.find((m) => m.id === search.module) ?? modules[0];
	const mode = current.id;
	const [createOrg, setCreateOrg] = (0, import_react.useState)(false);
	const fn = useServerFn(createMarketOrganization);
	const orgMutation = useMutation({
		mutationFn: (r) => fn({ data: {
			name: value(r.name),
			country: value(r.country)
		} }),
		onSuccess: async (r) => {
			await qc.invalidateQueries({ queryKey: ["marketplace-context"] });
			setCreateOrg(false);
			navigate({ search: (p) => ({
				...p,
				org: r.id
			}) });
			toast.success("Company workspace created");
		},
		onError: (e) => toast.error(e.message)
	});
	const go = (module) => navigate({ search: (p) => ({
		...p,
		module,
		q: void 0,
		status: void 0,
		page: 0,
		scope: void 0
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashboardShell, {
		title: "ETCONX Marketplace",
		subtitle: "The connected construction commerce workspace.",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/apps",
					className: "flex items-center gap-2 text-sm text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), "All ETCONX apps"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Earth, { className: "h-4 w-4 text-primary" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "Ethiopia first · Global ready"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							"aria-label": "Company workspace",
							className: "max-w-60 rounded-lg border bg-card px-3 py-2 text-sm",
							value: orgId,
							onChange: (e) => navigate({ search: (p) => ({
								...p,
								org: e.target.value,
								page: 0
							}) }),
							children: [ctx.organizations.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: o.id,
								children: o.name
							}, o.id)), !orgId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "No company selected" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => setCreateOrg(true),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-4 w-4" }), "Company"]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 rounded-2xl border border-primary/25 bg-linear-to-br from-primary/10 via-card to-card p-6 sm:p-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-primary",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "h-5 w-5" }), "Construction commerce, connected"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap items-end justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-2xl font-semibold sm:text-3xl",
						children: "Source better. Deliver together."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-xl text-sm text-muted-foreground",
						children: "Materials, machines and expertise — one shared journey from discovery to delivery."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => go("product"),
						children: ["Explore catalog", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-2 h-4 w-4" })]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "min-w-0 rounded-xl border bg-card/60 p-3 lg:sticky lg:top-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "px-3 pb-3 text-[10px] uppercase tracking-widest text-muted-foreground",
						children: "Marketplace workspace"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						"aria-label": "Marketplace modules",
						className: "flex gap-1 overflow-x-auto lg:flex-col",
						children: modules.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => go(m.id),
							className: `flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${mode === m.id ? "bg-primary/15 font-medium text-primary" : "text-muted-foreground hover:bg-accent"} ${i === 12 ? "lg:mt-3 lg:border-t" : ""}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(m.icon, { className: "h-4 w-4 shrink-0" }), m.label]
						}, m.id))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
					className: "min-w-0 space-y-5",
					children: [!orgId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-xl border bg-card p-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "mb-4 h-10 w-10 text-primary" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xl font-semibold",
								children: "Start with your company"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "my-3 text-sm text-muted-foreground",
								children: "Create a company workspace to publish listings, source materials, reserve equipment and manage your transactions. Your existing ETCONX sign-in is shared across all modules."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => setCreateOrg(true),
								children: "Create company workspace"
							})
						]
					}) : mode === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Overview, {
						orgId,
						go
					}) : mode === "cart" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cart, {
						orgId,
						ctx,
						go
					}) : mode === "ai" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ai, { orgId }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Register, {
						mode,
						title: current.label,
						orgId,
						ctx,
						go
					}, `${mode}-${orgId}`), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed bg-card/30 px-4 py-3 text-xs text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 text-primary" }), "Company-scoped records · Audited workflows"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "No funds held by ETCONX" })]
					})]
				})]
			}),
			createOrg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecordForm, {
				title: "Create company workspace",
				fields: [field("name", "Company name", "text", true), field("country", "Country", "text", true, "Ethiopia")],
				initial: {},
				pending: orgMutation.isPending,
				onClose: () => setCreateOrg(false),
				onSave: (r) => orgMutation.mutate(r)
			})
		]
	});
}
function Overview({ orgId, go }) {
	const fn = useServerFn(marketSummary);
	const q = useQuery({
		queryKey: [
			"marketplace",
			"summary",
			orgId
		],
		queryFn: () => fn({ data: { orgId } })
	});
	if (q.error) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "alert",
		children: q.error.message
	});
	const d = q.data ?? {};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-3 sm:grid-cols-2 xl:grid-cols-3",
			children: [
				[
					"Published listings",
					"published",
					Package
				],
				[
					"Active tenders",
					"open_tenders",
					Gavel
				],
				[
					"Company orders",
					"orders",
					ShoppingCart
				],
				[
					"Equipment listings",
					"equipment",
					Truck
				],
				[
					"Approved supplier reviews",
					"verified",
					ShieldCheck
				],
				[
					"Pending payment agreements",
					"payments_pending",
					Landmark
				]
			].map(([label, k, Icon]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border bg-card p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-4 w-4 text-primary" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-3xl font-semibold",
					children: q.isPending ? "…" : value(d[k] ?? 0)
				})]
			}, k))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-xl border bg-card p-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-lg font-semibold",
					children: "One workspace. Every trade."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Start with a listing or tender, connect it to a project, and keep the resulting order, booking, documents and delivery in one auditable chain."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-5 grid gap-3 sm:grid-cols-2",
					children: [
						[
							"Publish your first listing",
							"product",
							Package
						],
						[
							"Source bulk materials",
							"material",
							Building2
						],
						[
							"Reserve equipment",
							"equipment",
							Truck
						],
						[
							"Publish a construction tender",
							"tenders",
							Gavel
						]
					].map(([label, id, Icon]) => {
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => go(String(id)),
							className: "flex items-center gap-3 rounded-lg border p-4 text-left text-sm hover:border-primary",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5 text-primary" }),
								String(label),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-auto h-4 w-4" })
							]
						}, String(id));
					})
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-xl border bg-card p-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-semibold",
					children: "Order value by currency"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "my-2 text-xs text-muted-foreground",
					children: "Committed orders, excluding cancelled orders. Not revenue or settled funds."
				}),
				(Array.isArray(d.order_totals) ? d.order_totals : []).map((x, i) => x && typeof x === "object" && !Array.isArray(x) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-xl font-medium",
					children: money(x.amount, value(x.currency))
				}, i) : null),
				!(Array.isArray(d.order_totals) && d.order_totals.length) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No orders recorded yet."
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-xl border border-gold/30 bg-gold/5 p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				className: "flex items-center gap-2 font-semibold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Landmark, { className: "h-5 w-5" }), "ConPay · Partner connection pending"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				children: "Payment agreements and disputes can be recorded. Funding, releases, refunds and reconciliation remain unavailable until a licensed financial partner is connected."
			})]
		})
	] });
}
function makeFields(table, ctx, lookups) {
	const options = (rows, key = "id", label = "name") => rows.map((r) => ({
		value: value(r[key]),
		label: value(r[label]) || value(r.reference) || value(r.title) || value(r.id)
	}));
	const select = (key, label, rows, required = true) => ({
		key,
		label,
		required,
		options: options(rows)
	});
	const project = select("project_id", "ETCONX project (optional)", ctx.projects, false);
	const currency = field("currency", "Currency", "text", true, "ETB");
	if (table === "listings") return [
		field("title", "Listing title", "text", true),
		field("category", "Category / specialization", "text", true),
		field("description", "Description", "textarea"),
		field("specifications", "Technical specifications / skills", "textarea"),
		field("brand", "Brand / qualifications"),
		field("country", "Country", "text", true, "Ethiopia"),
		field("city", "City"),
		currency,
		field("price", "Unit price / rate", "number", true, 0),
		field("unit", "Pricing unit (rental: day)", "text", true, "unit"),
		field("stock", "Available stock", "number", true, 0),
		field("minimum_quantity", "Minimum quantity", "number", true, 1),
		select("supplier_id", "Procurement supplier (optional)", ctx.suppliers, false)
	];
	if (table === "tenders") return [
		field("title", "Tender title", "text", true),
		field("description", "Scope of works", "textarea", true),
		field("criteria", "Evaluation criteria", "textarea", true),
		field("deadline", "Submission deadline (local time)", "datetime-local", true),
		field("budget", "Indicative budget", "number", true, 0),
		currency,
		field("country", "Country", "text", true, "Ethiopia"),
		project
	];
	if (table === "bids") return [
		select("tender_id", "Tender", lookups.tenders ?? []),
		field("technical_proposal", "Technical proposal", "textarea", true),
		field("amount", "Financial bid amount", "number", true)
	];
	if (table === "verifications") return [
		select("supplier_id", "Your registered supplier", ctx.suppliers),
		field("license_number", "Business license number", "text", true),
		field("tax_id", "Tax identification", "text", true),
		field("expiry_date", "License expiry", "date", true),
		field("notes", "Document checklist / notes", "textarea")
	];
	if (table === "shipments") return [
		select("order_id", "Accepted order", lookups.orders ?? []),
		select("carrier_org_id", "Carrier company (optional)", ctx.directory, false),
		field("carrier_name", "Carrier name", "text", true),
		field("vehicle", "Vehicle / registration"),
		field("origin", "Pickup address", "text", true),
		field("destination", "Delivery address", "text", true),
		field("scheduled_date", "Scheduled delivery date", "date", true)
	];
	if (table === "messages") return [select("recipient_org_id", "Recipient company", ctx.directory), field("body", "Message", "textarea", true)];
	if (table === "members") return [field("user_id", "Existing user ID", "text", true), {
		key: "role",
		label: "Permission role",
		required: true,
		options: [
			"admin",
			"buyer",
			"seller",
			"finance",
			"compliance",
			"logistics",
			"viewer"
		].map((x) => ({
			value: x,
			label: words(x)
		}))
	}];
	if (table === "engagements") return [
		field("start_date", "Start date", "date", true),
		field("end_date", "End date", "date", true),
		field("quantity", "Quantity", "number", true, 1),
		field("notes", "Requirements / application notes", "textarea", true),
		project
	];
	if (table === "payments") return [
		field("amount", "Payment agreement amount", "number", true),
		field("milestone", "Milestone / payment purpose", "text", true, "Full settlement"),
		field("notes", "Agreement notes", "textarea")
	];
	return [];
}
function Register({ mode, title, orgId, ctx, go }) {
	const search = Route.useSearch(), navigate = Route.useNavigate(), qc = useQueryClient();
	const isListing = listingKinds.includes(mode);
	const table = isListing ? "listings" : mode;
	const list = useServerFn(listMarketRows), save = useServerFn(saveMarketRow), act = useServerFn(marketAction), cart = useServerFn(changeMarketCart), read = useServerFn(markMarketRead), removeMember = useServerFn(removeMarketplaceMember);
	const q = useQuery({
		queryKey: [
			"marketplace",
			table,
			orgId,
			search
		],
		queryFn: () => list({ data: {
			table,
			orgId,
			kind: isListing ? mode : void 0,
			q: search.q,
			status: search.status,
			country: search.country,
			page: search.page,
			scope: search.scope
		} })
	});
	const lookups = useQuery({
		queryKey: [
			"marketplace",
			"lookups",
			orgId
		],
		queryFn: async () => {
			const [tenders, orders] = await Promise.all([list({ data: {
				table: "tenders",
				orgId,
				status: "open"
			} }), list({ data: {
				table: "orders",
				orgId,
				status: "accepted"
			} })]);
			return {
				tenders: tenders.rows,
				orders: orders.rows
			};
		}
	});
	const [form, setForm] = (0, import_react.useState)(null);
	const [detail, setDetail] = (0, import_react.useState)(null);
	const [action, setAction] = (0, import_react.useState)(null);
	const [compared, setCompared] = (0, import_react.useState)([]);
	const invalidate = () => {
		qc.invalidateQueries({ queryKey: ["marketplace-context"] });
		return qc.invalidateQueries({ queryKey: ["marketplace"] });
	};
	const remove = useMutation({
		mutationFn: (id) => removeMember({ data: { id } }),
		onSuccess: invalidate,
		onError: (e) => toast.error(e.message)
	});
	const write = useMutation({
		mutationFn: (r) => save({ data: {
			table: form.table,
			row: r,
			id: form?.id
		} }),
		onSuccess: () => {
			setForm(null);
			invalidate();
			toast.success("Record saved");
		},
		onError: (e) => toast.error(e.message)
	});
	const transition = useMutation({
		mutationFn: (r) => act({ data: {
			table,
			id: value(action.row.id),
			status: action.status,
			notes: value(r.notes),
			score: r.score === void 0 ? void 0 : Number(r.score)
		} }),
		onSuccess: () => {
			setAction(null);
			invalidate();
			toast.success("Workflow updated");
		},
		onError: (e) => toast.error(e.message)
	});
	const add = useMutation({
		mutationFn: (r) => cart({ data: r }),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["marketplace-cart"] });
			toast.success("Saved to cart / wishlist");
		},
		onError: (e) => toast.error(e.message)
	});
	const mark = useMutation({
		mutationFn: (id) => read({ data: { id } }),
		onSuccess: invalidate,
		onError: (e) => toast.error(e.message)
	});
	const selected = ctx.organizations.find((o) => o.id === orgId);
	const role = selected?.created_by === ctx.userId ? "admin" : ctx.members.find((m) => m.organization_id === orgId && m.user_id === ctx.userId)?.role ?? "viewer";
	const orgCan = (roles) => role === "admin" || roles.includes(role);
	const canEdit = (r) => value(r.organization_id) === orgId && orgCan(["seller"]);
	const partyCan = (r, status) => {
		if (table === "listings") return canEdit(r);
		if (table === "orders") return status === "cancelled" || status === "completed" ? r.buyer_org_id === orgId && orgCan(["buyer"]) : r.seller_org_id === orgId && orgCan(["seller", "logistics"]);
		if (table === "engagements") return ["cancelled", "completed"].includes(status) ? r.requester_org_id === orgId && orgCan(["buyer"]) : r.provider_org_id === orgId && orgCan(["seller"]);
		if (table === "tenders") return r.organization_id === orgId && orgCan(["buyer"]);
		if (table === "bids") {
			const tender = r.tender;
			return !!tender && typeof tender === "object" && !Array.isArray(tender) && tender.organization_id === orgId && tender.status === "evaluation" && orgCan(["buyer"]);
		}
		if (table === "verifications") return ctx.isAdmin;
		return orgCan(table === "payments" ? [
			"finance",
			"buyer",
			"seller"
		] : ["logistics", "seller"]);
	};
	const create = () => setForm({
		table,
		row: table === "listings" ? {
			organization_id: orgId,
			kind: mode,
			status: "draft",
			unit: mode === "equipment" ? "day" : "unit"
		} : table === "messages" ? { sender_org_id: orgId } : { organization_id: orgId },
		title: `New ${title.toLowerCase()}`
	});
	const canCreate = isListing ? orgCan(["seller"]) : ["tenders", "bids"].includes(table) ? orgCan(["buyer", "seller"]) : table === "verifications" ? orgCan(["seller"]) : table === "shipments" ? orgCan(["seller", "logistics"]) : table === "messages" ? role !== "viewer" : table === "members" ? selected?.created_by === ctx.userId : false;
	const columns = {
		orders: [
			"reference",
			"subtotal",
			"currency",
			"delivery_address"
		],
		engagements: [
			"kind",
			"start_date",
			"end_date",
			"amount",
			"currency",
			"notes"
		],
		tenders: [
			"title",
			"country",
			"deadline",
			"budget",
			"currency"
		],
		bids: [
			"technical_proposal",
			"amount",
			"score",
			"evaluation_notes"
		],
		verifications: [
			"license_number",
			"tax_id",
			"expiry_date",
			"review_notes"
		],
		payments: [
			"milestone",
			"amount",
			"currency",
			"provider",
			"notes"
		],
		shipments: [
			"carrier_name",
			"vehicle",
			"origin",
			"destination",
			"scheduled_date"
		],
		messages: [
			"body",
			"sender_org_id",
			"recipient_org_id"
		],
		members: ["user_id", "role"],
		audit: [
			"entity",
			"action",
			"actor_id",
			"created_at"
		],
		notifications: ["title", "created_at"]
	};
	const rows = q.data?.rows ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex flex-wrap items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-1 text-[10px] uppercase tracking-widest text-primary",
				children: "Integrated Marketplace"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-semibold",
				children: title
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						disabled: q.isFetching,
						onClick: () => q.refetch(),
						"aria-label": "Refresh records",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						disabled: !rows.length,
						onClick: () => download(`${table}-page-${(search.page ?? 0) + 1}.csv`, rows),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "mr-1 h-4 w-4" }), "Export page"]
					}),
					canCreate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						onClick: create,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-4 w-4" }), isListing ? "New listing" : "New record"]
					})
				]
			})]
		}),
		table === "payments" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "rounded-xl border border-gold/30 bg-gold/5 p-4 text-sm",
			children: "ConPay connection pending. These are payment agreements, not funded escrow. Create an agreement from an order or booking; no funds are moved."
		}),
		table === "verifications" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "rounded-xl border bg-card p-4 text-sm text-muted-foreground",
			children: ["Submit evidence for a supplier you registered in ETCONX Procurement. Only a platform administrator can review it. Approval records a manual document review, not automated bank or government verification. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/apps/procurement",
				className: "text-primary underline",
				children: "Open Procurement"
			})]
		}),
		table === "members" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "rounded-xl border bg-card p-4 text-sm text-muted-foreground",
			children: "The company owner manages membership using an existing ETCONX user ID. Buyers source and book; sellers publish and fulfill; finance manages agreements; logistics handles delivery; viewers read only."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap gap-2 rounded-xl border bg-card/60 p-3",
			children: [
				["listings", "tenders"].includes(table) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative min-w-48 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-3 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						"aria-label": "Search marketplace",
						className: "pl-9",
						placeholder: "Search construction offerings…",
						value: search.q ?? "",
						onChange: (e) => navigate({ search: (p) => ({
							...p,
							q: e.target.value || void 0,
							page: 0
						}) })
					})]
				}),
				![
					"audit",
					"members",
					"messages",
					"notifications"
				].includes(table) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					"aria-label": "Filter status",
					className: "w-40",
					placeholder: "Filter status…",
					value: search.status ?? "",
					onChange: (e) => navigate({ search: (p) => ({
						...p,
						status: e.target.value || void 0,
						page: 0
					}) })
				}),
				" ",
				["listings", "tenders"].includes(table) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					"aria-label": "Filter country",
					className: "w-40",
					placeholder: "Country…",
					value: search.country ?? "",
					onChange: (e) => navigate({ search: (p) => ({
						...p,
						country: e.target.value || void 0,
						page: 0
					}) })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Listing scope",
					className: "rounded-lg border bg-background px-3 text-sm",
					value: search.scope ?? "",
					onChange: (e) => navigate({ search: (p) => ({
						...p,
						scope: e.target.value || void 0,
						page: 0
					}) }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Discover all"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "own",
						children: "My company"
					})]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "self-center text-xs text-muted-foreground",
					children: [q.data?.count ?? 0, " matching records"]
				})
			]
		}),
		q.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			className: "rounded-lg border border-destructive p-4",
			children: q.error.message
		}),
		q.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "p-6 text-muted-foreground",
			children: "Loading Marketplace records…"
		}) : !rows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-xl border border-dashed p-10 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, { className: "mx-auto mb-3 h-8 w-8 text-muted-foreground" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "font-semibold",
					children: [
						"No ",
						title.toLowerCase(),
						" records yet"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: canCreate ? "Add a real record to start the workflow." : "Records will appear here when your company participates in a workflow."
				})
			]
		}) : isListing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-4 sm:grid-cols-2",
			children: rows.map((r) => {
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "overflow-hidden rounded-xl border bg-card",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between border-b bg-primary/5 p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-lg border border-primary/20 bg-primary/10 p-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(modules.find((m) => m.id === r.kind)?.icon ?? Package, { className: "h-7 w-7 text-primary" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: value(r.category)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: r.status === "published" ? "default" : "secondary",
							children: value(r.status)
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold",
								children: value(r.title)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: [
									ctx.directory.find((o) => o.id === r.organization_id)?.name ?? "Marketplace company",
									" · ",
									[r.city, r.country].filter(Boolean).join(", ")
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "my-3 line-clamp-2 min-h-10 text-sm text-muted-foreground",
								children: value(r.description) || "Open this listing for specifications and supporting documents."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xl font-semibold",
								children: [money(r.price, value(r.currency)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ml-1 text-xs font-normal text-muted-foreground",
									children: ["/ ", value(r.unit)]
								})]
							}),
							["product", "material"].includes(mode) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: [
									value(r.stock),
									" available · min. ",
									value(r.minimum_quantity)
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										onClick: () => setDetail(r),
										children: "Details"
									}),
									r.organization_id !== orgId && r.status === "published" && orgCan(["buyer"]) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [["product", "material"].includes(mode) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										disabled: add.isPending,
										onClick: () => add.mutate({
											listingId: value(r.id),
											quantity: Number(r.minimum_quantity),
											saved: false
										}),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, { className: "mr-1 h-4 w-4" }), "Add to cart"]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										onClick: () => setForm({
											table: "engagements",
											title: mode === "worker" ? "Recruit / request availability" : "Request booking / engagement",
											row: {
												listing_id: r.id,
												requester_org_id: orgId,
												provider_org_id: r.organization_id,
												kind: {
													equipment: "rental",
													contractor: "contractor",
													consultant: "consultation",
													worker: "application",
													service: "service"
												}[mode] ?? "service",
												currency: r.currency,
												amount: 0
											}
										}),
										children: "Request"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										"aria-label": `Wishlist ${value(r.title)}`,
										disabled: add.isPending,
										onClick: () => add.mutate({
											listingId: value(r.id),
											quantity: 1,
											saved: true
										}),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "h-4 w-4" })
									})] }),
									canEdit(r) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => setForm({
											table: "listings",
											row: r,
											id: value(r.id),
											title: "Edit listing"
										}),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "mr-1 h-3 w-3" }), "Edit"]
									}), (ACTIONS.listings?.[value(r.status)] ?? []).map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										onClick: () => setAction({
											row: r,
											status: st
										}),
										children: words(st)
									}, st))] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => setCompared((p) => p.some((x) => x.id === r.id) ? p.filter((x) => x.id !== r.id) : p.length < 3 ? [...p, r] : p),
										children: compared.some((x) => x.id === r.id) ? "Uncompare" : "Compare"
									})
								]
							})
						]
					})]
				}, value(r.id));
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-x-auto rounded-xl border bg-card",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full text-left text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "border-b bg-muted/30",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [(columns[table] ?? []).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "whitespace-nowrap px-4 py-3 text-xs font-medium text-muted-foreground",
						children: words(k)
					}, k)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-4 py-3 text-xs",
						children: "Status / actions"
					})] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-b last:border-0",
					children: [(columns[table] ?? []).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "max-w-64 px-4 py-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "line-clamp-2",
							children: k.endsWith("_org_id") ? ctx.directory.find((o) => o.id === r[k])?.name ?? value(r[k]) : value(r[k]) || "—"
						})
					}, k)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "min-w-40 px-4 py-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-1.5",
							children: [
								r.status && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "secondary",
									children: words(value(r.status))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									"aria-label": `View record ${value(r.id)}`,
									onClick: () => setDetail(r),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" })
								}),
								(ACTIONS[table]?.[value(r.status)] ?? []).filter((st) => partyCan(r, st)).map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									disabled: transition.isPending,
									onClick: () => setAction({
										row: r,
										status: st
									}),
									children: words(st)
								}, st)),
								table === "tenders" && r.status === "open" && r.organization_id !== orgId && orgCan(["buyer", "seller"]) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									onClick: () => setForm({
										table: "bids",
										title: "Submit sealed bid",
										row: {
											tender_id: r.id,
											organization_id: orgId
										}
									}),
									children: "Submit bid"
								}),
								["orders", "engagements"].includes(table) && [
									"accepted",
									"active",
									"dispatched",
									"delivered",
									"completed"
								].includes(value(r.status)) && (r.buyer_org_id === orgId || r.requester_org_id === orgId) && orgCan(["buyer", "finance"]) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => setForm({
										table: "payments",
										title: "Create pending ConPay agreement",
										row: {
											[table === "orders" ? "order_id" : "engagement_id"]: r.id,
											buyer_org_id: r.buyer_org_id ?? r.requester_org_id,
											seller_org_id: r.seller_org_id ?? r.provider_org_id,
											currency: r.currency,
											amount: r.subtotal ?? r.amount,
											milestone: "Full settlement"
										}
									}),
									children: "Payment agreement"
								}),
								table === "members" && selected?.created_by === ctx.userId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => setForm({
										table: "members",
										id: value(r.id),
										title: "Edit permissions",
										row: r
									}),
									children: "Edit permissions"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									disabled: remove.isPending,
									onClick: () => confirm("Remove this user from this company?") && remove.mutate(value(r.id)),
									children: "Remove member"
								})] }),
								table === "notifications" && !r.read_at && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									disabled: mark.isPending,
									onClick: () => mark.mutate(value(r.id)),
									children: "Mark read"
								})
							]
						})
					})]
				}, value(r.id))) })]
			})
		}),
		q.data && q.data.count > 24 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-end gap-3 text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					disabled: (search.page ?? 0) === 0,
					onClick: () => navigate({ search: (p) => ({
						...p,
						page: (p.page ?? 0) - 1
					}) }),
					children: "Previous"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					"Page ",
					(search.page ?? 0) + 1,
					" of ",
					Math.ceil(q.data.count / 24)
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					disabled: ((search.page ?? 0) + 1) * 24 >= q.data.count,
					onClick: () => navigate({ search: (p) => ({
						...p,
						page: (p.page ?? 0) + 1
					}) }),
					children: "Next"
				})
			]
		}),
		compared.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-xl border bg-card p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-semibold",
					children: "Compare offerings (up to 3)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					size: "sm",
					onClick: () => setCompared([]),
					children: "Clear comparison"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 grid gap-4 sm:grid-cols-3",
				children: compared.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border p-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
							className: "font-semibold",
							children: value(r.title)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "my-2 text-primary",
							children: [
								money(r.price, value(r.currency)),
								" / ",
								value(r.unit)
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "whitespace-pre-wrap text-xs text-muted-foreground",
							children: value(r.specifications) || "Specifications not provided"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-xs",
							children: [
								"Stock: ",
								value(r.stock),
								" · ",
								value(r.country)
							]
						})
					]
				}, value(r.id)))
			})]
		}),
		form && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecordForm, {
			title: form.title,
			fields: makeFields(form.table, ctx, lookups.data ?? {}),
			initial: form.row,
			pending: write.isPending,
			onClose: () => setForm(null),
			onSave: (r) => write.mutate(r)
		}),
		action && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecordForm, {
			title: `Confirm ${words(action.status)}`,
			fields: [...table === "bids" && ["awarded", "shortlisted"].includes(action.status) ? [field("score", "Evaluation score (0–100)", "number", true)] : [], field("notes", table === "shipments" ? "Proof of delivery / exception notes" : table === "bids" ? "Evaluation justification" : "Review / workflow notes", "textarea", ["bids", "verifications"].includes(table) || table === "shipments" && action.status === "delivered")],
			initial: {},
			pending: transition.isPending,
			onClose: () => setAction(null),
			onSave: (r) => transition.mutate(r)
		}),
		detail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: true,
			onOpenChange: (o) => !o && setDetail(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "max-h-[85vh] max-w-2xl overflow-y-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: value(detail.title) || value(detail.reference) || title }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
						className: "grid gap-3 sm:grid-cols-2",
						children: Object.entries(detail).filter(([k]) => ![
							"id",
							"created_by",
							"updated_at"
						].includes(k)).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-xs text-muted-foreground",
								children: words(k)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "mt-1 break-words whitespace-pre-wrap text-sm",
								children: k.endsWith("_org_id") || k === "organization_id" ? ctx.directory.find((o) => o.id === v)?.name ?? value(v) : typeof v === "object" ? JSON.stringify(v) : value(v) || "—"
							})]
						}, k))
					}),
					table === "orders" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrderLines, {
						id: value(detail.id),
						orgId
					}),
					" ",
					[
						"listings",
						"tenders",
						"bids",
						"verifications",
						"orders",
						"engagements",
						"shipments"
					].includes(table) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarketDocuments, {
						table,
						id: value(detail.id),
						userId: ctx.userId,
						canUpload: table === "listings" ? canEdit(detail) : table === "tenders" ? detail.organization_id === orgId && detail.status === "draft" && orgCan(["buyer"]) : table === "bids" || table === "verifications" ? detail.organization_id === orgId && role !== "viewer" : role !== "viewer"
					}),
					table === "tenders" && detail.organization_id === orgId && detail.status === "evaluation" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: () => {
							setDetail(null);
							go("bids");
						},
						children: "Open sealed bids for evaluation"
					})
				]
			})
		})
	] });
}
function OrderLines({ id, orgId }) {
	const fn = useServerFn(listMarketRows);
	const q = useQuery({
		queryKey: [
			"marketplace",
			"order-lines",
			id
		],
		queryFn: () => fn({ data: {
			table: "order_items",
			orgId,
			parentId: id
		} })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-4 border-t pt-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mb-2 font-semibold",
				children: "Order items"
			}),
			q.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				children: q.error.message
			}),
			q.data?.rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "py-1 text-sm",
				children: [
					value(r.title),
					" — ",
					value(r.quantity),
					" × ",
					value(r.unit_price),
					" = ",
					value(r.line_total)
				]
			}, value(r.id)))
		]
	});
}
function Cart({ orgId, ctx, go }) {
	const fn = useServerFn(marketCart), change = useServerFn(changeMarketCart), checkout = useServerFn(checkoutMarket);
	const qc = useQueryClient();
	const q = useQuery({
		queryKey: ["marketplace-cart"],
		queryFn: () => fn()
	});
	const [address, setAddress] = (0, import_react.useState)(""), [projectId, setProject] = (0, import_react.useState)("");
	const update = useMutation({
		mutationFn: (r) => change({ data: r }),
		onSuccess: () => qc.invalidateQueries({ queryKey: ["marketplace-cart"] }),
		onError: (e) => toast.error(e.message)
	});
	const place = useMutation({
		mutationFn: () => checkout({ data: {
			orgId,
			address,
			projectId: projectId || void 0
		} }),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["marketplace"] });
			qc.invalidateQueries({ queryKey: ["marketplace-cart"] });
			toast.success("Order placed; stock reserved. No payment processed.");
			go("orders");
		},
		onError: (e) => toast.error(e.message)
	});
	const rows = q.data ?? [];
	const totals = {};
	for (const r of rows) if (!r.saved && r.marketplace_listings) {
		const l = r.marketplace_listings;
		totals[l.currency] = (totals[l.currency] ?? 0) + l.price * r.quantity;
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-xl border bg-card p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-semibold",
				children: "Cart & wishlist"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "my-3 text-sm text-muted-foreground",
				children: "Checkout one supplier and currency at a time. An order reserves stock, but does not process payment. Wishlist items are excluded."
			}),
			q.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				children: q.error.message
			}),
			rows.map((r) => {
				const l = r.marketplace_listings;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3 border-b py-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium",
						children: l?.title ?? "Unavailable listing"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							r.saved ? "Wishlist" : "Cart",
							" · ",
							l ? money(l.price, l.currency) : "Unavailable"
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								"aria-label": `Quantity ${l?.title ?? r.id}`,
								className: "w-20",
								type: "number",
								min: 1,
								value: r.quantity,
								onChange: (e) => {
									const n = Number(e.target.value);
									if (n > 0) update.mutate({
										listingId: r.listing_id,
										quantity: n,
										saved: r.saved
									});
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								disabled: update.isPending,
								onClick: () => update.mutate({
									listingId: r.listing_id,
									quantity: r.quantity,
									saved: !r.saved
								}),
								children: r.saved ? "Move to cart" : "Save for later"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								disabled: update.isPending,
								onClick: () => update.mutate({
									listingId: r.listing_id,
									quantity: 1,
									remove: true
								}),
								children: "Remove"
							})
						]
					})]
				}, r.id);
			}),
			!q.isLoading && !rows.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "py-6 text-muted-foreground",
				children: "Your cart is empty. Discover products and materials to start an order."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "my-4",
				children: Object.entries(totals).map(([c, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xl font-semibold",
					children: ["Subtotal: ", money(n, c)]
				}, c))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-3",
				onSubmit: (e) => {
					e.preventDefault();
					place.mutate();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1 text-sm",
						children: ["Delivery address", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							required: true,
							minLength: 5,
							value: address,
							onChange: (e) => setAddress(e.target.value),
							placeholder: "Site, street, city, country"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1 text-sm",
						children: ["ETCONX project (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "h-10 rounded-lg border bg-background px-3",
							value: projectId,
							onChange: (e) => setProject(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "No project linked"
							}), ctx.projects.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: p.id,
								children: p.name
							}, p.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "justify-self-start",
						type: "submit",
						disabled: place.isPending || !rows.some((r) => !r.saved),
						children: place.isPending ? "Placing order…" : "Place order & reserve stock"
					})
				]
			})
		]
	});
}
function Ai({ orgId }) {
	const fn = useServerFn(askMarketplaceAi);
	const [question, setQuestion] = (0, import_react.useState)("");
	const q = useMutation({
		mutationFn: () => fn({ data: {
			orgId,
			question
		} }),
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-xl border bg-card p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "flex items-center gap-2 text-xl font-semibold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-5 w-5 text-primary" }), "ETCONX Marketplace AI"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "my-3 text-sm text-muted-foreground",
				children: "Ask about marketplace activity, sourcing considerations, BOQ planning and bid completeness. Answers use your company aggregates and a bounded published-listing sample. Human review is required for legal, financial, employment and compliance decisions."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: (e) => {
					e.preventDefault();
					q.mutate();
				},
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					"aria-label": "Ask Marketplace AI",
					required: true,
					minLength: 3,
					placeholder: "What should I check before sourcing reinforcement steel?",
					value: question,
					onChange: (e) => setQuestion(e.target.value)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: q.isPending,
					children: q.isPending ? "Analyzing…" : "Ask AI"
				})]
			}),
			q.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted-foreground",
				children: "Reviewing current marketplace context…"
			}),
			q.data?.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "mt-4 text-destructive",
				children: q.data.error
			}),
			q.data?.answer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5 whitespace-pre-wrap rounded-lg border bg-background/50 p-5 text-sm leading-relaxed",
				children: q.data.answer
			})
		]
	});
}
//#endregion
export { MarketplacePage as component };

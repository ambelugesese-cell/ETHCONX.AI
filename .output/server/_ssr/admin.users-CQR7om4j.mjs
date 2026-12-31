import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-Bz10AdTE.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useAuth } from "./use-auth-kPCmfSNH.mjs";
import { t as DashboardShell } from "./DashboardShell-CPWKc6JD.mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { C as Search, v as Shield } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.users-CQR7om4j.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ROLE_OPTIONS = [
	"super_admin",
	"government_agency",
	"contractor",
	"consultant",
	"client",
	"researcher",
	"student"
];
function AdminUsers() {
	const { user, role, loading } = useAuth();
	const [profiles, setProfiles] = (0, import_react.useState)([]);
	const [roles, setRoles] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(true);
	const [search, setSearch] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!loading && role === "super_admin") load();
	}, [role, loading]);
	async function load() {
		setBusy(true);
		const [{ data: p, error: pe }, { data: r, error: re }] = await Promise.all([supabase.from("profiles").select("id,email,full_name,organization,country,job_title,created_at").order("created_at", { ascending: false }), supabase.from("user_roles").select("user_id,role")]);
		setBusy(false);
		if (pe) toast.error(pe.message);
		if (re) toast.error(re.message);
		setProfiles(p ?? []);
		setRoles(r ?? []);
	}
	const rolesByUser = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		for (const r of roles) {
			const arr = m.get(r.user_id) ?? [];
			arr.push(r.role);
			m.set(r.user_id, arr);
		}
		return m;
	}, [roles]);
	const filtered = (0, import_react.useMemo)(() => {
		const q = search.trim().toLowerCase();
		if (!q) return profiles;
		return profiles.filter((p) => [
			p.email,
			p.full_name,
			p.organization
		].some((v) => (v ?? "").toLowerCase().includes(q)));
	}, [profiles, search]);
	async function logAudit(action, entity_id, metadata) {
		if (!user) return;
		await supabase.from("audit_logs").insert({
			actor_id: user.id,
			action,
			entity: "user_role",
			entity_id,
			metadata
		});
	}
	async function grant(userId, newRole) {
		if ((rolesByUser.get(userId) ?? []).includes(newRole)) return toast.info("Role already granted");
		const { error } = await supabase.from("user_roles").insert({
			user_id: userId,
			role: newRole
		});
		if (error) return toast.error(error.message);
		setRoles((r) => [...r, {
			user_id: userId,
			role: newRole
		}]);
		await logAudit("role_granted", userId, { role: newRole });
		toast.success(`Granted ${newRole}`);
	}
	async function revoke(userId, target) {
		const { error } = await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", target);
		if (error) return toast.error(error.message);
		setRoles((r) => r.filter((x) => !(x.user_id === userId && x.role === target)));
		await logAudit("role_revoked", userId, { role: target });
		toast.success(`Revoked ${target}`);
	}
	if (!loading && role !== "super_admin") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardShell, {
		title: "Access denied",
		subtitle: "Super admin only.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Contact an ETCONX administrator if you should have access."
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashboardShell, {
		title: "Users & roles",
		subtitle: `${profiles.length} users`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex items-center gap-3 rounded-xl border border-border bg-card/60 p-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: search,
					onChange: (e) => setSearch(e.target.value),
					placeholder: "Search by name, email, organization…",
					className: "w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2 text-sm"
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-6 overflow-x-auto rounded-xl border border-border bg-card/60",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "border-b border-border bg-background/40 text-left text-xs uppercase text-muted-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3",
							children: "User"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3",
							children: "Organization"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3",
							children: "Roles"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-4 py-3",
							children: "Grant"
						})
					] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [
					busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 4,
						className: "px-4 py-8 text-center text-muted-foreground",
						children: "Loading…"
					}) }),
					!busy && filtered.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 4,
						className: "px-4 py-8 text-center text-muted-foreground",
						children: "No users."
					}) }),
					filtered.map((p) => {
						const userRoles = rolesByUser.get(p.id) ?? [];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-border/60 last:border-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-4 py-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-medium",
										children: p.full_name || "—"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-muted-foreground",
										children: p.email
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-4 py-3",
									children: [p.organization || "—", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-xs text-muted-foreground",
										children: p.country
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-1",
										children: [userRoles.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-muted-foreground",
											children: "None"
										}), userRoles.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-xs font-medium text-primary",
											children: [
												r === "super_admin" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "h-3 w-3" }),
												r,
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													onClick: () => revoke(p.id, r),
													className: "ml-1 text-muted-foreground hover:text-destructive",
													title: "Revoke",
													children: "×"
												})
											]
										}, r))]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-4 py-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										defaultValue: "",
										onChange: (e) => {
											const v = e.target.value;
											if (v) {
												grant(p.id, v);
												e.target.value = "";
											}
										},
										className: "rounded-lg border border-border bg-background px-2 py-1 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "+ Add role…"
										}), ROLE_OPTIONS.filter((r) => !userRoles.includes(r)).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: r,
											children: r
										}, r))]
									})
								})
							]
						}, p.id);
					})
				] })]
			})
		})]
	});
}
//#endregion
export { AdminUsers as component };

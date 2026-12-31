import { n as useAuth } from "./use-auth-kPCmfSNH.mjs";
import { t as DashboardShell } from "./DashboardShell-CPWKc6JD.mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { Gt as Building2, J as Leaf, Q as Landmark, Yt as Banknote, _ as ShoppingCart, g as Sparkles, n as Wrench, nt as HardHat, qt as Boxes, yt as FilePenLine } from "../_libs/lucide-react.mjs";
import { t as Route } from "./dashboard._role-DMkQzyIa.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard._role-CLhIdl1w.js
var import_jsx_runtime = require_jsx_runtime();
var ROLE_LABELS = {
	government: "Government Agency",
	contractor: "Contractor",
	consultant: "Consultant",
	client: "Client",
	researcher: "Researcher",
	student: "Student"
};
var MODULES = [
	{
		icon: Building2,
		name: "Projects"
	},
	{
		icon: Boxes,
		name: "BIM"
	},
	{
		icon: ShoppingCart,
		name: "Procurement"
	},
	{
		icon: FilePenLine,
		name: "Contracts"
	},
	{
		icon: HardHat,
		name: "Site"
	},
	{
		icon: Sparkles,
		name: "AI Assistant"
	},
	{
		icon: Wrench,
		name: "Assets"
	},
	{
		icon: Banknote,
		name: "Finance"
	},
	{
		icon: Leaf,
		name: "ESG"
	},
	{
		icon: Landmark,
		name: "Gov Portal"
	}
];
function RoleDashboard() {
	const { role: roleParam } = Route.useParams();
	const { user } = useAuth();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardShell, {
		title: `${ROLE_LABELS[roleParam] ?? roleParam} dashboard`,
		subtitle: `Welcome, ${user?.email ?? ""}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-5",
			children: MODULES.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "group rounded-xl border border-border bg-card/60 p-5 transition hover:border-primary/50",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(m.icon, { className: "h-6 w-6 text-primary" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 font-semibold",
						children: m.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1 text-xs text-muted-foreground",
						children: "Open module"
					})
				]
			}, m.name))
		})
	});
}
//#endregion
export { RoleDashboard as component };

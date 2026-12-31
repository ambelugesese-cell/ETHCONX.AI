import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useAuth, t as dashboardPathForRole } from "./use-auth-kPCmfSNH.mjs";
import { b as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as DashboardShell } from "./DashboardShell-CPWKc6JD.mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-DIy8uIdH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function DashboardIndex() {
	const { role, loading } = useAuth();
	const navigate = useNavigate();
	(0, import_react.useEffect)(() => {
		if (!loading && role) {
			const path = dashboardPathForRole(role);
			if (path !== "/dashboard") navigate({ to: path });
		}
	}, [
		role,
		loading,
		navigate
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardShell, {
		title: "Loading your workspace…",
		subtitle: "Redirecting to your role dashboard.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-2 w-32 animate-pulse rounded bg-muted" })
	});
}
//#endregion
export { DashboardIndex as component };

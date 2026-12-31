import { i as __toESM } from "../_runtime.mjs";
import { n as onDemoAuthStateChange, t as getDemoSession } from "./demo-auth-C5rKKjtm.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/use-auth-kPCmfSNH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
function useAuth() {
	const [session, setSession] = (0, import_react.useState)(() => getDemoSession());
	const [user, setUser] = (0, import_react.useState)(() => getDemoSession()?.user ?? null);
	const [role, setRole] = (0, import_react.useState)(() => getDemoSession()?.user.user_metadata.role ?? null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const current = getDemoSession();
		setSession(current);
		setUser(current?.user ?? null);
		setRole(current?.user.user_metadata.role ?? null);
		setLoading(false);
		const sub = onDemoAuthStateChange((_event, s) => {
			setSession(s);
			setUser(s?.user ?? null);
			setRole(s?.user.user_metadata.role ?? null);
		});
		return () => sub.unsubscribe();
	}, []);
	return {
		session,
		user,
		role,
		loading
	};
}
function dashboardPathForRole(role) {
	switch (role) {
		case "super_admin": return "/admin/demos";
		case "government_agency": return "/dashboard/government";
		case "contractor": return "/dashboard/contractor";
		case "consultant": return "/dashboard/consultant";
		case "client": return "/dashboard/client";
		case "researcher": return "/dashboard/researcher";
		case "student": return "/dashboard/student";
		default: return "/dashboard";
	}
}
//#endregion
export { useAuth as n, dashboardPathForRole as t };

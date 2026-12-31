import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as DashboardShell } from "./DashboardShell-CPWKc6JD.mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.marketplace-eZCn6iZ2.js
var import_jsx_runtime = require_jsx_runtime();
var SplitErrorComponent = ({ error }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashboardShell, {
	title: "Marketplace unavailable",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "alert",
		children: error instanceof Error ? error.message : "Could not load your workspace."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/apps/marketplace",
		children: "Try again"
	})]
});
//#endregion
export { SplitErrorComponent as errorComponent };

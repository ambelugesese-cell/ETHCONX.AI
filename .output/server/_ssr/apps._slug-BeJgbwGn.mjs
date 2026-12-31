import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as DashboardShell } from "./DashboardShell-CPWKc6JD.mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps._slug-BeJgbwGn.js
var import_jsx_runtime = require_jsx_runtime();
var SplitNotFoundComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardShell, {
	title: "App not found",
	subtitle: "That super app does not exist.",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/apps",
		className: "text-primary hover:underline",
		children: "Back to apps"
	})
});
//#endregion
export { SplitNotFoundComponent as notFoundComponent };

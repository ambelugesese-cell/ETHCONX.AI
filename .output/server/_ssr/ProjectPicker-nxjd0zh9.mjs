import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { Ct as ExternalLink } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { w as listProjects } from "./projects.functions-CqXcLwQ4.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ProjectPicker-nxjd0zh9.js
var import_jsx_runtime = require_jsx_runtime();
function ProjectPicker({ projectId, onChange, title, icon, children }) {
	const listFn = useServerFn(listProjects);
	const { data: projects = [] } = useQuery({
		queryKey: ["projects-all"],
		queryFn: () => listFn({ data: {} })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
		className: "flex items-center gap-2",
		children: [icon, title]
	}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "flex flex-wrap items-center gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-w-64",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: projectId,
					onValueChange: onChange,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select a project…" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: projects.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
						value: p.id,
						children: [
							p.name,
							" · ",
							p.country
						]
					}, p.id)) })]
				})
			}),
			children,
			projectId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/apps/projects/$projectId",
				params: { projectId },
				className: "ml-auto inline-flex items-center gap-1 text-sm text-primary hover:underline",
				children: ["Open project ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3 w-3" })]
			})
		]
	})] });
}
//#endregion
export { ProjectPicker as t };

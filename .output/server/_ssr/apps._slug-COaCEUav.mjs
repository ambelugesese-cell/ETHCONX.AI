import { Kt as redirect, Yt as notFound, _ as createFileRoute, g as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as getSuperApp } from "./super-apps-0uz02Axy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps._slug-COaCEUav.js
var $$splitComponentImporter = () => import("./apps._slug-Cs3eO_U2.mjs");
var $$splitNotFoundComponentImporter = () => import("./apps._slug-BeJgbwGn.mjs");
var Route = createFileRoute("/_authenticated/apps/$slug")({
	loader: ({ params }) => {
		const app = getSuperApp(params.slug);
		if (!app) throw notFound();
		if (params.slug === "contracts") throw redirect({ to: "/apps/contracts" });
		if (params.slug === "bim") throw redirect({ to: "/apps/bim" });
		if (params.slug === "site") throw redirect({ to: "/apps/site" });
		if (params.slug === "procurement") throw redirect({ to: "/apps/procurement" });
		if (params.slug === "projects") throw redirect({ to: "/apps/projects" });
		if (params.slug === "assets") throw redirect({ to: "/apps/assets" });
		if (params.slug === "finance") throw redirect({ to: "/apps/finance" });
		if (params.slug === "marketplace") throw redirect({ to: "/apps/marketplace" });
		return { slug: app.slug };
	},
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

import { i as __toESM } from "../_runtime.mjs";
import { t as getDemoSession } from "./demo-auth-C5rKKjtm.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { Kt as redirect, _ as createFileRoute, d as Scripts, f as HeadContent, g as lazyRouteComponent, h as Outlet, m as createRouter, v as createRootRouteWithContext, x as useRouter, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
import { t as Route$38 } from "./apps._slug-COaCEUav.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { a as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as Route$39 } from "./apps.marketplace-uR_-W2Cv.mjs";
import { t as Route$40 } from "./apps.projects._projectId-BTaB5E1h.mjs";
import { t as Route$41 } from "./dashboard._role-DMkQzyIa.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-GVUlQ5AY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-48zRXHr5.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
}
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-gradient",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$37 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "ETCONX.AI — Africa's Intelligent Digital Construction Ecosystem" },
			{
				name: "description",
				content: "AI-powered platform connecting governments, contractors, consultants and suppliers across the entire infrastructure lifecycle — BIM, procurement, contracts, site, ESG and finance in one."
			},
			{
				name: "author",
				content: "ETCONX.AI"
			},
			{
				property: "og:title",
				content: "ETCONX.AI — Digital Construction Ecosystem"
			},
			{
				property: "og:description",
				content: "Africa's intelligent operating system for construction and infrastructure delivery."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$37.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QueryClientProvider, {
		client: queryClient,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
			position: "top-right",
			richColors: true
		})]
	});
}
var $$splitComponentImporter$36 = () => import("./routes-CNq67O00.mjs");
var Route$36 = createFileRoute("/")({
	head: () => ({ meta: [
		{ title: "ETCONX.AI — Africa's Intelligent Digital Construction Ecosystem" },
		{
			name: "description",
			content: "The digital operating system for construction. AI, BIM, procurement, contracts, site intelligence, ESG and finance — unified for governments, contractors and consultants."
		},
		{
			property: "og:title",
			content: "ETCONX.AI — Digital Construction Ecosystem"
		},
		{
			property: "og:description",
			content: "Africa's intelligent digital backbone for infrastructure delivery."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$36, "component")
});
var $$splitComponentImporter$35 = () => import("./route-Di7iQBCH.mjs");
var Route$35 = createFileRoute("/_authenticated")({
	ssr: false,
	beforeLoad: async () => {
		const session = getDemoSession();
		if (!session?.user) throw redirect({ to: "/auth" });
		return { user: session.user };
	},
	component: lazyRouteComponent($$splitComponentImporter$35, "component")
});
var $$splitComponentImporter$34 = () => import("./apps-En-07lbg.mjs");
var Route$34 = createFileRoute("/apps")({
	head: () => ({ meta: [
		{ title: "ETCONX Super Apps — Unified Digital Construction Ecosystem" },
		{
			name: "description",
			content: "Ten enterprise super apps on one AI-powered data platform: Projects, BIM, Procurement, Contracts, Site, Assets, Finance, ESG, Academy and Marketplace."
		},
		{
			property: "og:title",
			content: "ETCONX Super Apps"
		},
		{
			property: "og:description",
			content: "One platform. Ten super apps. Unified construction intelligence."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$34, "component")
});
var $$splitComponentImporter$33 = () => import("./auth-uvzrgV6K.mjs");
var Route$33 = createFileRoute("/auth")({
	head: () => ({ meta: [{ title: "Sign in · ETCONX.AI" }, {
		name: "description",
		content: "Sign in or create your ETCONX.AI account to access Africa's intelligent digital construction ecosystem."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$33, "component")
});
var $$splitComponentImporter$32 = () => import("./demo-DyspL6V2.mjs");
var Route$32 = createFileRoute("/demo")({
	head: () => ({ meta: [{ title: "Request a demo · ETCONX.AI" }, {
		name: "description",
		content: "Book a personalized demo of the ETCONX.AI digital construction platform for your organization."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$32, "component")
});
var $$splitComponentImporter$31 = () => import("./reset-password-Di8G2CRU.mjs");
var Route$31 = createFileRoute("/reset-password")({
	head: () => ({ meta: [{ title: "Reset password · ETCONX.AI" }, {
		name: "description",
		content: "Set a new password for your ETCONX.AI account using the secure recovery link sent to your email."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$31, "component")
});
var $$splitComponentImporter$30 = () => import("./dashboard-DIy8uIdH.mjs");
var Route$30 = createFileRoute("/_authenticated/dashboard")({ component: lazyRouteComponent($$splitComponentImporter$30, "component") });
var $$splitComponentImporter$29 = () => import("./executive-CvXLKSeL.mjs");
var Route$29 = createFileRoute("/_authenticated/executive")({ component: lazyRouteComponent($$splitComponentImporter$29, "component") });
var $$splitComponentImporter$28 = () => import("./admin.demos-Dx9PiSyo.mjs");
var Route$28 = createFileRoute("/_authenticated/admin/demos")({ component: lazyRouteComponent($$splitComponentImporter$28, "component") });
var $$splitComponentImporter$27 = () => import("./admin.users-CQR7om4j.mjs");
var Route$27 = createFileRoute("/_authenticated/admin/users")({ component: lazyRouteComponent($$splitComponentImporter$27, "component") });
var $$splitComponentImporter$26 = () => import("./apps.assets-DaAY0gec.mjs");
var Route$26 = createFileRoute("/_authenticated/apps/assets")({
	head: () => ({ meta: [{ title: "ETCONX Assets — Asset Lifecycle Management" }, {
		name: "description",
		content: "Asset registry, tagging, maintenance, IoT, work orders, facilities and lifecycle cost."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$26, "component")
});
var $$splitComponentImporter$25 = () => import("./apps.bim-C4QyHMJ-.mjs");
var Route$25 = createFileRoute("/_authenticated/apps/bim")({ component: lazyRouteComponent($$splitComponentImporter$25, "component") });
var $$splitComponentImporter$24 = () => import("./apps.contracts-Drg691v9.mjs");
var Route$24 = createFileRoute("/_authenticated/apps/contracts")({
	head: () => ({ meta: [
		{ title: "ETCONX Contracts — Contract Lifecycle Management" },
		{
			name: "description",
			content: "Author, negotiate, sign, monitor and enforce construction contracts with AI contract intelligence across claims, changes and disputes."
		},
		{
			property: "og:title",
			content: "ETCONX Contracts — Contract Lifecycle Management"
		},
		{
			property: "og:description",
			content: "Enterprise construction contract lifecycle management with AI contract intelligence."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$24, "component")
});
var $$splitComponentImporter$23 = () => import("./apps.finance-BjCMY0NC.mjs");
var Route$23 = createFileRoute("/_authenticated/apps/finance")({
	head: () => ({ meta: [
		{ title: "ETCONX Finance — Construction Financial Management" },
		{
			name: "description",
			content: "Project accounting, budgets, forecasting, cash flow, invoices, payment certificates, tax and ERP integration."
		},
		{
			property: "og:title",
			content: "ETCONX Finance"
		},
		{
			property: "og:description",
			content: "Construction and infrastructure financial management."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$23, "component")
});
var $$splitComponentImporter$22 = () => import("./apps.procurement-BNbk7TA0.mjs");
var Route$22 = createFileRoute("/_authenticated/apps/procurement")({
	head: () => ({ meta: [
		{ title: "ETCONX Procurement — Supplier to Inventory" },
		{
			name: "description",
			content: "Supplier onboarding, RFQs, tenders, evaluations, purchase orders, logistics, inventory and supplier performance in one procurement platform."
		},
		{
			property: "og:title",
			content: "ETCONX Procurement — Supplier to Inventory"
		},
		{
			property: "og:description",
			content: "End-to-end construction procurement with workflows, approvals and audit trails."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$22, "component")
});
var $$splitComponentImporter$21 = () => import("./apps.projects-LYXAfa6q.mjs");
var Route$21 = createFileRoute("/_authenticated/apps/projects")({ component: lazyRouteComponent($$splitComponentImporter$21, "component") });
var $$splitComponentImporter$20 = () => import("./apps.site-DOURI5U1.mjs");
var Route$20 = createFileRoute("/_authenticated/apps/site")({
	head: () => ({ meta: [
		{ title: "ETCONX Site — Field Operations Platform" },
		{
			name: "description",
			content: "Site diaries, daily progress, workforce, equipment, safety, quality, punch lists and offline field capture in one connected SiteOS workspace."
		},
		{
			property: "og:title",
			content: "ETCONX Site — Field Operations Platform"
		},
		{
			property: "og:description",
			content: "Offline-first construction field operations: diaries, progress, workforce GPS, equipment, safety, quality and punch lists."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$20, "component")
});
var $$splitComponentImporter$19 = () => import("./apps.projects.index-7oa4B2eb.mjs");
var Route$19 = createFileRoute("/_authenticated/apps/projects/")({ component: lazyRouteComponent($$splitComponentImporter$19, "component") });
var $$splitComponentImporter$18 = () => import("./apps.projects.approvals-BZdlYH_A.mjs");
var Route$18 = createFileRoute("/_authenticated/apps/projects/approvals")({ component: lazyRouteComponent($$splitComponentImporter$18, "component") });
var $$splitComponentImporter$17 = () => import("./apps.projects.baselines-Dra9uv_8.mjs");
var Route$17 = createFileRoute("/_authenticated/apps/projects/baselines")({ component: lazyRouteComponent($$splitComponentImporter$17, "component") });
var $$splitComponentImporter$16 = () => import("./apps.projects.changes-CSeAK_DN.mjs");
var Route$16 = createFileRoute("/_authenticated/apps/projects/changes")({ component: lazyRouteComponent($$splitComponentImporter$16, "component") });
var $$splitComponentImporter$15 = () => import("./apps.projects.cost-control-tCdKoE2R.mjs");
var Route$15 = createFileRoute("/_authenticated/apps/projects/cost-control")({ component: lazyRouteComponent($$splitComponentImporter$15, "component") });
var $$splitComponentImporter$14 = () => import("./apps.projects.critical-path-D2NAmBl3.mjs");
var Route$14 = createFileRoute("/_authenticated/apps/projects/critical-path")({ component: lazyRouteComponent($$splitComponentImporter$14, "component") });
var $$splitComponentImporter$13 = () => import("./apps.projects.dependencies-CB-G1hoT.mjs");
var Route$13 = createFileRoute("/_authenticated/apps/projects/dependencies")({ component: lazyRouteComponent($$splitComponentImporter$13, "component") });
var $$splitComponentImporter$12 = () => import("./apps.projects.exec-report-B_fpH96N.mjs");
var Route$12 = createFileRoute("/_authenticated/apps/projects/exec-report")({ component: lazyRouteComponent($$splitComponentImporter$12, "component") });
var $$splitComponentImporter$11 = () => import("./apps.projects.health-CfMArUol.mjs");
var Route$11 = createFileRoute("/_authenticated/apps/projects/health")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./apps.projects.kpis-Crr1Bx18.mjs");
var Route$10 = createFileRoute("/_authenticated/apps/projects/kpis")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
var $$splitComponentImporter$9 = () => import("./apps.projects.list-ytZJogUb.mjs");
var Route$9 = createFileRoute("/_authenticated/apps/projects/list")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./apps.projects.map-CYOzwcm9.mjs");
var Route$8 = createFileRoute("/_authenticated/apps/projects/map")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./apps.projects.milestones-B3GZIO9D.mjs");
var Route$7 = createFileRoute("/_authenticated/apps/projects/milestones")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./apps.projects.portfolios-DUkT79sW.mjs");
var Route$6 = createFileRoute("/_authenticated/apps/projects/portfolios")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("./apps.projects.programs-x3zLl2Fk.mjs");
var Route$5 = createFileRoute("/_authenticated/apps/projects/programs")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./apps.projects.reports-CE4MZMZp.mjs");
var Route$4 = createFileRoute("/_authenticated/apps/projects/reports")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./apps.projects.resources-DyszKt7d.mjs");
var Route$3 = createFileRoute("/_authenticated/apps/projects/resources")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./apps.projects.risks-issues-Ha2AV6IP.mjs");
var Route$2 = createFileRoute("/_authenticated/apps/projects/risks-issues")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./apps.projects.scheduling-C1QkbADO.mjs");
var Route$1 = createFileRoute("/_authenticated/apps/projects/scheduling")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./apps.projects.settings-B29X7mUu.mjs");
var Route = createFileRoute("/_authenticated/apps/projects/settings")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var IndexRoute = Route$36.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$37
});
var AuthenticatedRouteRoute = Route$35.update({
	id: "/_authenticated",
	getParentRoute: () => Route$37
});
var AppsRoute = Route$34.update({
	id: "/apps",
	path: "/apps",
	getParentRoute: () => Route$37
});
var AuthRoute = Route$33.update({
	id: "/auth",
	path: "/auth",
	getParentRoute: () => Route$37
});
var DemoRoute = Route$32.update({
	id: "/demo",
	path: "/demo",
	getParentRoute: () => Route$37
});
var ResetPasswordRoute = Route$31.update({
	id: "/reset-password",
	path: "/reset-password",
	getParentRoute: () => Route$37
});
var AuthenticatedDashboardRoute = Route$30.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedExecutiveRoute = Route$29.update({
	id: "/executive",
	path: "/executive",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAdminDemosRoute = Route$28.update({
	id: "/admin/demos",
	path: "/admin/demos",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAdminUsersRoute = Route$27.update({
	id: "/admin/users",
	path: "/admin/users",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppsSlugRoute = Route$38.update({
	id: "/apps/$slug",
	path: "/apps/$slug",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppsAssetsRoute = Route$26.update({
	id: "/apps/assets",
	path: "/apps/assets",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppsBimRoute = Route$25.update({
	id: "/apps/bim",
	path: "/apps/bim",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppsContractsRoute = Route$24.update({
	id: "/apps/contracts",
	path: "/apps/contracts",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppsFinanceRoute = Route$23.update({
	id: "/apps/finance",
	path: "/apps/finance",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppsMarketplaceRoute = Route$39.update({
	id: "/apps/marketplace",
	path: "/apps/marketplace",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppsProcurementRoute = Route$22.update({
	id: "/apps/procurement",
	path: "/apps/procurement",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppsProjectsRoute = Route$21.update({
	id: "/apps/projects",
	path: "/apps/projects",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAppsSiteRoute = Route$20.update({
	id: "/apps/site",
	path: "/apps/site",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedDashboardRoleRoute = Route$41.update({
	id: "/$role",
	path: "/$role",
	getParentRoute: () => AuthenticatedDashboardRoute
});
var AuthenticatedAppsProjectsIndexRoute = Route$19.update({
	id: "/",
	path: "/",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsProjectIdRoute = Route$40.update({
	id: "/$projectId",
	path: "/$projectId",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsApprovalsRoute = Route$18.update({
	id: "/approvals",
	path: "/approvals",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsBaselinesRoute = Route$17.update({
	id: "/baselines",
	path: "/baselines",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsChangesRoute = Route$16.update({
	id: "/changes",
	path: "/changes",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsCostControlRoute = Route$15.update({
	id: "/cost-control",
	path: "/cost-control",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsCriticalPathRoute = Route$14.update({
	id: "/critical-path",
	path: "/critical-path",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsDependenciesRoute = Route$13.update({
	id: "/dependencies",
	path: "/dependencies",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsExecReportRoute = Route$12.update({
	id: "/exec-report",
	path: "/exec-report",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsHealthRoute = Route$11.update({
	id: "/health",
	path: "/health",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsKpisRoute = Route$10.update({
	id: "/kpis",
	path: "/kpis",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsListRoute = Route$9.update({
	id: "/list",
	path: "/list",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsMapRoute = Route$8.update({
	id: "/map",
	path: "/map",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsMilestonesRoute = Route$7.update({
	id: "/milestones",
	path: "/milestones",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsPortfoliosRoute = Route$6.update({
	id: "/portfolios",
	path: "/portfolios",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsProgramsRoute = Route$5.update({
	id: "/programs",
	path: "/programs",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsReportsRoute = Route$4.update({
	id: "/reports",
	path: "/reports",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsResourcesRoute = Route$3.update({
	id: "/resources",
	path: "/resources",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsRisksIssuesRoute = Route$2.update({
	id: "/risks-issues",
	path: "/risks-issues",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsSchedulingRoute = Route$1.update({
	id: "/scheduling",
	path: "/scheduling",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedAppsProjectsSettingsRoute = Route.update({
	id: "/settings",
	path: "/settings",
	getParentRoute: () => AuthenticatedAppsProjectsRoute
});
var AuthenticatedDashboardRouteChildren = { AuthenticatedDashboardRoleRoute };
var AuthenticatedDashboardRouteWithChildren = AuthenticatedDashboardRoute._addFileChildren(AuthenticatedDashboardRouteChildren);
var AuthenticatedAppsProjectsRouteChildren = {
	AuthenticatedAppsProjectsProjectIdRoute,
	AuthenticatedAppsProjectsApprovalsRoute,
	AuthenticatedAppsProjectsBaselinesRoute,
	AuthenticatedAppsProjectsChangesRoute,
	AuthenticatedAppsProjectsCostControlRoute,
	AuthenticatedAppsProjectsCriticalPathRoute,
	AuthenticatedAppsProjectsDependenciesRoute,
	AuthenticatedAppsProjectsExecReportRoute,
	AuthenticatedAppsProjectsHealthRoute,
	AuthenticatedAppsProjectsKpisRoute,
	AuthenticatedAppsProjectsListRoute,
	AuthenticatedAppsProjectsMapRoute,
	AuthenticatedAppsProjectsMilestonesRoute,
	AuthenticatedAppsProjectsPortfoliosRoute,
	AuthenticatedAppsProjectsProgramsRoute,
	AuthenticatedAppsProjectsReportsRoute,
	AuthenticatedAppsProjectsResourcesRoute,
	AuthenticatedAppsProjectsRisksIssuesRoute,
	AuthenticatedAppsProjectsSchedulingRoute,
	AuthenticatedAppsProjectsSettingsRoute,
	AuthenticatedAppsProjectsIndexRoute
};
var AuthenticatedRouteRouteChildren = {
	AuthenticatedDashboardRoute: AuthenticatedDashboardRouteWithChildren,
	AuthenticatedExecutiveRoute,
	AuthenticatedAdminDemosRoute,
	AuthenticatedAdminUsersRoute,
	AuthenticatedAppsSlugRoute,
	AuthenticatedAppsAssetsRoute,
	AuthenticatedAppsBimRoute,
	AuthenticatedAppsContractsRoute,
	AuthenticatedAppsFinanceRoute,
	AuthenticatedAppsMarketplaceRoute,
	AuthenticatedAppsProcurementRoute,
	AuthenticatedAppsProjectsRoute: AuthenticatedAppsProjectsRoute._addFileChildren(AuthenticatedAppsProjectsRouteChildren),
	AuthenticatedAppsSiteRoute
};
var rootRouteChildren = {
	IndexRoute,
	AuthenticatedRouteRoute: AuthenticatedRouteRoute._addFileChildren(AuthenticatedRouteRouteChildren),
	AppsRoute,
	AuthRoute,
	DemoRoute,
	ResetPasswordRoute
};
var routeTree = Route$37._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	return createRouter({
		routeTree,
		context: { queryClient: new QueryClient() },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };

import { i as signOutDemo } from "./demo-auth-C5rKKjtm.mjs";
import { n as useAuth } from "./use-auth-kPCmfSNH.mjs";
import { t as instance } from "../_libs/i18next.mjs";
import { n as initReactI18next, t as useTranslation } from "../_libs/react-i18next.mjs";
import { b as useNavigate, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Browser } from "../_libs/i18next-browser-languagedetector+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { At as ClipboardList, H as LogOut, Ot as Cpu, Y as LayoutGrid, at as Globe, bt as FileChartColumn, o as Users, ut as Gauge, z as Map } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/i18n-DSIbh7F9.js
var resources = {
	en: { common: {
		projects: "Projects",
		portfolios: "Portfolios",
		programs: "Programs",
		overview: "Overview",
		map: "Global Map",
		executive_report: "Executive Report",
		language: "Language",
		status: "Status",
		country: "Country",
		health: "Health",
		progress: "Progress",
		budget: "Budget",
		currency: "Currency",
		monte_carlo: "Monte Carlo",
		run_simulation: "Run simulation",
		iterations: "Iterations",
		photos: "Photos",
		upload: "Upload",
		loading: "Loading…",
		no_data: "No data",
		save: "Save",
		delete: "Delete",
		open: "Open"
	} },
	fr: { common: {
		projects: "Projets",
		portfolios: "Portefeuilles",
		programs: "Programmes",
		overview: "Aperçu",
		map: "Carte mondiale",
		executive_report: "Rapport exécutif",
		language: "Langue",
		status: "Statut",
		country: "Pays",
		health: "Santé",
		progress: "Avancement",
		budget: "Budget",
		currency: "Devise",
		monte_carlo: "Monte Carlo",
		run_simulation: "Lancer la simulation",
		iterations: "Itérations",
		photos: "Photos",
		upload: "Téléverser",
		loading: "Chargement…",
		no_data: "Aucune donnée",
		save: "Enregistrer",
		delete: "Supprimer",
		open: "Ouvrir"
	} },
	ar: { common: {
		projects: "المشاريع",
		portfolios: "المحافظ",
		programs: "البرامج",
		overview: "نظرة عامة",
		map: "الخريطة العالمية",
		executive_report: "التقرير التنفيذي",
		language: "اللغة",
		status: "الحالة",
		country: "الدولة",
		health: "الصحة",
		progress: "التقدم",
		budget: "الميزانية",
		currency: "العملة",
		monte_carlo: "مونت كارلو",
		run_simulation: "تشغيل المحاكاة",
		iterations: "التكرارات",
		photos: "الصور",
		upload: "رفع",
		loading: "جاري التحميل…",
		no_data: "لا توجد بيانات",
		save: "حفظ",
		delete: "حذف",
		open: "فتح"
	} },
	pt: { common: {
		projects: "Projetos",
		portfolios: "Portfólios",
		programs: "Programas",
		overview: "Visão geral",
		map: "Mapa global",
		executive_report: "Relatório executivo",
		language: "Idioma",
		status: "Estado",
		country: "País",
		health: "Saúde",
		progress: "Progresso",
		budget: "Orçamento",
		currency: "Moeda",
		monte_carlo: "Monte Carlo",
		run_simulation: "Executar simulação",
		iterations: "Iterações",
		photos: "Fotos",
		upload: "Enviar",
		loading: "Carregando…",
		no_data: "Sem dados",
		save: "Salvar",
		delete: "Excluir",
		open: "Abrir"
	} },
	sw: { common: {
		projects: "Miradi",
		portfolios: "Kikundi cha Miradi",
		programs: "Programu",
		overview: "Muhtasari",
		map: "Ramani ya Kimataifa",
		executive_report: "Ripoti ya Utendaji",
		language: "Lugha",
		status: "Hali",
		country: "Nchi",
		health: "Afya",
		progress: "Maendeleo",
		budget: "Bajeti",
		currency: "Sarafu",
		monte_carlo: "Monte Carlo",
		run_simulation: "Endesha muundo",
		iterations: "Marudio",
		photos: "Picha",
		upload: "Pakia",
		loading: "Inapakia…",
		no_data: "Hakuna data",
		save: "Hifadhi",
		delete: "Futa",
		open: "Fungua"
	} }
};
if (!instance.isInitialized) {
	instance.use(Browser).use(initReactI18next).init({
		resources,
		fallbackLng: "en",
		supportedLngs: [
			"en",
			"fr",
			"ar",
			"pt",
			"sw"
		],
		ns: ["common"],
		defaultNS: "common",
		interpolation: { escapeValue: false },
		detection: {
			order: ["localStorage", "navigator"],
			caches: ["localStorage"]
		}
	});
	if (typeof document !== "undefined") {
		const applyDir = (lng) => {
			document.documentElement.lang = lng;
			document.documentElement.dir = lng === "ar" ? "rtl" : "ltr";
		};
		applyDir(instance.language || "en");
		instance.on("languageChanged", applyDir);
	}
}
var i18n_default = instance;
var SUPPORTED_LANGUAGES = [
	{
		code: "en",
		label: "English"
	},
	{
		code: "fr",
		label: "Français"
	},
	{
		code: "ar",
		label: "العربية"
	},
	{
		code: "pt",
		label: "Português"
	},
	{
		code: "sw",
		label: "Kiswahili"
	}
];
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/DashboardShell-CPWKc6JD.js
var import_jsx_runtime = require_jsx_runtime();
function LanguageSwitcher() {
	const { i18n: hookI18n } = useTranslation();
	const current = hookI18n.language?.split("-")[0] ?? "en";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1 text-xs",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "h-3.5 w-3.5 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
			"aria-label": "Language",
			value: current,
			onChange: (e) => void i18n_default.changeLanguage(e.target.value),
			className: "bg-transparent outline-none",
			children: SUPPORTED_LANGUAGES.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: l.code,
				children: l.label
			}, l.code))
		})]
	});
}
function DashboardShell({ title, subtitle, children }) {
	const navigate = useNavigate();
	const { role } = useAuth();
	async function signOut() {
		signOutDemo();
		toast.success("Signed out");
		navigate({ to: "/" });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "border-b border-border bg-card/40",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-7xl items-center justify-between px-6 py-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cpu, { className: "h-4 w-4 text-primary-foreground" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-display font-bold",
						children: ["ETCONX", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gradient",
							children: ".AI"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/apps",
							className: "hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground sm:inline-flex",
							activeProps: { className: "bg-accent text-foreground" },
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, { className: "h-4 w-4" }), " Apps"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/apps/projects/map",
							className: "hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground md:inline-flex",
							activeProps: { className: "bg-accent text-foreground" },
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Map, { className: "h-4 w-4" }), " Map"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/apps/projects/exec-report",
							className: "hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground md:inline-flex",
							activeProps: { className: "bg-accent text-foreground" },
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileChartColumn, { className: "h-4 w-4" }), " Report"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanguageSwitcher, {}),
						role === "super_admin" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							className: "mr-2 hidden gap-1 sm:flex",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/executive",
									className: "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground",
									activeProps: { className: "bg-accent text-foreground" },
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gauge, { className: "h-4 w-4" }), " Executive"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/admin/demos",
									className: "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground",
									activeProps: { className: "bg-accent text-foreground" },
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "h-4 w-4" }), " Demos"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/admin/users",
									className: "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground",
									activeProps: { className: "bg-accent text-foreground" },
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "h-4 w-4" }), " Users"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: signOut,
							className: "inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm hover:bg-accent",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-4 w-4" }), " Sign out"]
						})
					]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-7xl px-6 py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-3xl font-bold",
					children: title
				}),
				subtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-muted-foreground",
					children: subtitle
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-8",
					children
				})
			]
		})]
	});
}
//#endregion
export { DashboardShell as t };

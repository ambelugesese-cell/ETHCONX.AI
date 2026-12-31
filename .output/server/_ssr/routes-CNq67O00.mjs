import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { Gt as Building2, J as Leaf, Ot as Cpu, Pt as CircleCheck, Q as Landmark, Vt as ChartColumn, Xt as ArrowRight, Yt as Banknote, _ as ShoppingCart, g as Sparkles, h as Store, it as GraduationCap, n as Wrench, nt as HardHat, qt as Boxes, wt as Earth, y as ShieldCheck, yt as FilePenLine } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CNq67O00.js
var import_jsx_runtime = require_jsx_runtime();
var hero_etconx_default = "/assets/hero-etconx-ZbAUb9xH.jpg";
var signInClass = "hidden text-sm text-muted-foreground hover:text-foreground sm:inline";
var ctaButtonClass = "inline-flex items-center gap-1.5 rounded-lg bg-gradient-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-gold transition hover:opacity-90";
var modules = [
	{
		icon: Building2,
		title: "Digital Project Delivery",
		desc: "End-to-end lifecycle: WBS, scheduling, budgets, progress, delay analysis and portfolio reporting."
	},
	{
		icon: Boxes,
		title: "BIM Collaboration Hub",
		desc: "ISO 19650 CDE, model viewer, clash detection, 4D scheduling, 5D cost and digital twin integration."
	},
	{
		icon: ShoppingCart,
		title: "Procurement Marketplace",
		desc: "RFI, RFQ, e-bidding, vendor verification, contract awards and procurement analytics."
	},
	{
		icon: FilePenLine,
		title: "Contract Administration",
		desc: "Repository, variations, claims, payment certification, digital approvals and performance tracking."
	},
	{
		icon: HardHat,
		title: "Construction Site Intelligence",
		desc: "Daily reports, QA/HSE inspections, drone data, mobile field reporting and incident management."
	},
	{
		icon: Sparkles,
		title: "ETCONX AI Assistant",
		desc: "Risk and delay prediction, cost forecasting, contract analysis, smart search and engineering support."
	},
	{
		icon: Wrench,
		title: "Infrastructure Asset Management",
		desc: "Asset registry, maintenance planning, facility management and lifecycle cost analytics."
	},
	{
		icon: Banknote,
		title: "Digital Construction Finance",
		desc: "Budgeting, cash flow, payments, forecasting, funding and infrastructure finance analytics."
	},
	{
		icon: Leaf,
		title: "Sustainability & ESG Center",
		desc: "Carbon tracking, energy monitoring, ESG reporting, SDG alignment and compliance."
	},
	{
		icon: Landmark,
		title: "Government Infrastructure Portal",
		desc: "Public project registry, monitoring, digital approvals and procurement transparency."
	}
];
var superApps = [
	{
		name: "ETCONX Projects",
		slug: "projects",
		icon: Building2
	},
	{
		name: "ETCONX BIM",
		slug: "bim",
		icon: Boxes
	},
	{
		name: "ETCONX Procurement",
		slug: "procurement",
		icon: ShoppingCart
	},
	{
		name: "ETCONX Contracts",
		slug: "contracts",
		icon: FilePenLine
	},
	{
		name: "ETCONX Site",
		slug: "site",
		icon: HardHat
	},
	{
		name: "ETCONX Assets",
		slug: "assets",
		icon: Wrench
	},
	{
		name: "ETCONX Finance",
		slug: "finance",
		icon: Banknote
	},
	{
		name: "ETCONX ESG",
		slug: "esg",
		icon: Leaf
	},
	{
		name: "ETCONX Academy",
		slug: "academy",
		icon: GraduationCap
	},
	{
		name: "ETCONX Marketplace",
		slug: "marketplace",
		icon: Store
	}
];
var tiers = [
	{
		name: "Starter",
		price: "Free",
		features: [
			"1 project",
			"Up to 5 users",
			"Core BIM viewer",
			"Community support"
		],
		cta: "Get started"
	},
	{
		name: "Professional",
		price: "$249",
		per: "/mo",
		features: [
			"Unlimited projects",
			"Full BIM + CDE",
			"Procurement & contracts",
			"AI assistant (standard)"
		],
		cta: "Start trial",
		featured: true
	},
	{
		name: "Enterprise",
		price: "Custom",
		features: [
			"SSO & advanced RBAC",
			"Digital twin & 5D BIM",
			"Premium AI analytics",
			"Dedicated success team"
		],
		cta: "Talk to sales"
	},
	{
		name: "Government",
		price: "Custom",
		features: [
			"National infrastructure portal",
			"Procurement transparency",
			"Compliance & audit suite",
			"On-prem / sovereign cloud"
		],
		cta: "Request brief"
	}
];
var customers = [
	"Government Ministries",
	"Infrastructure Authorities",
	"Municipalities",
	"Contractors",
	"Consultants",
	"Architects & Engineers",
	"Developers",
	"Suppliers",
	"Universities",
	"Development Banks",
	"NGOs",
	"Asset Owners"
];
function Index() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Nav, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hero, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stats, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modules, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SuperApps, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AIShowcase, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pricing, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Customers, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Vision, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CTA, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Footer, {})
		]
	});
}
function Nav() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: "sticky top-0 z-50 glass",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-7xl items-center justify-between px-6 py-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary shadow-glow",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cpu, { className: "h-5 w-5 text-primary-foreground" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-display text-xl font-bold tracking-tight",
						children: ["ETCONX", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gradient",
							children: ".AI"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					className: "hidden items-center gap-8 text-sm text-muted-foreground md:flex",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "#modules",
							className: "hover:text-foreground transition-colors",
							children: "Platform"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "#apps",
							className: "hover:text-foreground transition-colors",
							children: "Super Apps"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "#pricing",
							className: "hover:text-foreground transition-colors",
							children: "Pricing"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "#vision",
							className: "hover:text-foreground transition-colors",
							children: "Vision"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/auth",
						className: signInClass,
						children: "Sign in"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/demo",
						className: ctaButtonClass,
						children: ["Request demo ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-3.5 w-3.5" })]
					})]
				})
			]
		})
	});
}
function Hero() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "relative overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 grid-bg opacity-40",
				"aria-hidden": true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 bg-gradient-to-b from-transparent via-background/40 to-background",
				"aria-hidden": true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-32",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative z-10",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-1.5 w-1.5 animate-pulse rounded-full bg-primary" }), "Africa's Digital Construction Operating System"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "mt-6 font-display text-5xl font-bold leading-[1.05] tracking-tight md:text-6xl lg:text-7xl",
							children: [
								"Build the future of ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gradient",
									children: "infrastructure"
								}),
								", intelligently."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-6 max-w-xl text-lg text-muted-foreground",
							children: "ETCONX.AI unites governments, contractors, consultants and suppliers on a single AI-powered platform — BIM, procurement, contracts, site intelligence, ESG and finance, across the entire project lifecycle."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 flex flex-wrap items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/demo",
								className: "inline-flex items-center gap-2 rounded-lg bg-gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-gold transition hover:opacity-90",
								children: ["Request a demo ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#modules",
								className: "inline-flex items-center gap-2 rounded-lg border border-border bg-card/50 px-6 py-3 text-sm font-semibold text-foreground hover:bg-card",
								children: "Explore the platform"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-10 flex flex-wrap items-center gap-6 text-xs text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4 text-primary" }), " ISO 19650 compliant"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Earth, { className: "h-4 w-4 text-primary" }), " Built for Africa & emerging markets"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-gold" }), " AI native"]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute -inset-4 rounded-3xl bg-gradient-primary opacity-30 blur-3xl",
						"aria-hidden": true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: hero_etconx_default,
						alt: "Smart African city with BIM wireframe overlays and construction cranes at sunset",
						width: 1920,
						height: 1080,
						className: "relative rounded-2xl border border-border shadow-elegant"
					})]
				})]
			})
		]
	});
}
function Stats() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "border-y border-border bg-card/30",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 py-12 md:grid-cols-4",
			children: [
				{
					v: "10+",
					l: "Integrated platform modules"
				},
				{
					v: "1",
					l: "Unified operating system"
				},
				{
					v: "ISO 19650",
					l: "BIM standard compliance"
				},
				{
					v: "54",
					l: "African markets in vision"
				}
			].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "font-display text-3xl font-bold text-gradient md:text-4xl",
				children: i.v
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1 text-sm text-muted-foreground",
				children: i.l
			})] }, i.l))
		})
	});
}
function Modules() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "modules",
		className: "mx-auto max-w-7xl px-6 py-24",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
			eyebrow: "Core Platform Modules",
			title: "One platform. The entire construction lifecycle.",
			sub: "From the first feasibility study to operations & maintenance — every workflow, every stakeholder, one intelligent system."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3",
			children: modules.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "group relative overflow-hidden rounded-2xl border border-border bg-gradient-card p-6 transition hover:border-primary/40 hover:shadow-glow",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute right-4 top-4 font-display text-xs text-muted-foreground/60",
						children: ["0", i + 1]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(m.icon, { className: "h-5 w-5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mt-4 font-display text-lg font-semibold",
						children: m.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm leading-relaxed text-muted-foreground",
						children: m.desc
					})
				]
			}, m.title))
		})]
	});
}
function SuperApps() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "apps",
		className: "relative border-y border-border bg-card/30 py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-7xl px-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
					eyebrow: "ETCONX Super Apps",
					title: "Specialised apps. Shared intelligence.",
					sub: "Every super app plugs into the same data layer, so insights flow from the site to the boardroom instantly."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-14 grid grid-cols-2 gap-4 md:grid-cols-5",
					children: superApps.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/apps/$slug",
						params: { slug: a.slug },
						className: "glass flex flex-col items-center gap-3 rounded-2xl p-6 text-center transition hover:-translate-y-1 hover:shadow-gold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(a.icon, { className: "h-6 w-6" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-semibold",
							children: a.name
						})]
					}, a.name))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-10 flex justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/apps",
						className: "inline-flex items-center gap-1.5 rounded-lg border border-border bg-card/60 px-5 py-2.5 text-sm font-semibold hover:bg-accent",
						children: ["Explore all super apps ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
					})
				})
			]
		})
	});
}
function AIShowcase() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "mx-auto max-w-7xl px-6 py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid items-center gap-12 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-3.5 w-3.5" }), " ETCONX AI"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "mt-4 font-display text-4xl font-bold leading-tight md:text-5xl",
					children: [
						"A construction-native ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gradient",
							children: "AI engine"
						}),
						" trained for delivery."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-muted-foreground",
					children: "Purpose-built models understand BIM, contracts, schedules and site data — augmenting every team from project planners to ministers."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-8 grid gap-3",
					children: [
						"Risk & delay prediction across portfolios",
						"Automated cost forecasting and earned-value insights",
						"Contract clause analysis and claim risk scoring",
						"Conversational document search across the CDE",
						"Smart recommendations for procurement & scheduling",
						"Generative reporting for boards and regulators"
					].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-start gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mt-0.5 h-5 w-5 flex-none text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-foreground/90",
							children: i
						})]
					}, i))
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute -inset-6 rounded-3xl bg-gradient-primary opacity-20 blur-3xl",
					"aria-hidden": true
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative space-y-3 rounded-2xl border border-border bg-card/80 p-6 shadow-elegant",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 border-b border-border pb-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary-foreground" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-semibold",
									children: "ETCONX Copilot"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "ml-auto text-xs text-muted-foreground",
									children: "Live"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bubble, {
							role: "user",
							children: "Forecast cost overrun risk on the Lagos Coastal Highway package 3."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Bubble, {
							role: "ai",
							children: [
								"Package 3 shows a ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
									className: "text-gold",
									children: "14.2% overrun probability"
								}),
								" in Q3. Top drivers: bitumen price volatility, 11-day schedule slip on subgrade works, and 3 open RFIs above SLA. Recommended actions: lock supplier contract, re-baseline schedule, escalate RFIs to consultant."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bubble, {
							role: "user",
							children: "Summarise variation orders above $50k this month."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Bubble, {
							role: "ai",
							children: [
								"7 VOs totalling ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
									className: "text-primary",
									children: "$2.41M"
								}),
								". 4 require client approval. Drafting executive memo…"
							]
						})
					]
				})]
			})]
		})
	});
}
function Bubble({ role, children }) {
	const isUser = role === "user";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `flex ${isUser ? "justify-end" : "justify-start"}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${isUser ? "bg-primary/15 text-foreground border border-primary/30" : "bg-secondary text-foreground border border-border"}`,
			children
		})
	});
}
function Pricing() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "pricing",
		className: "border-y border-border bg-card/30 py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-7xl px-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
					eyebrow: "Revenue Model",
					title: "Flexible plans for teams, enterprises and governments.",
					sub: "From single contractors to national infrastructure programmes."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4",
					children: tiers.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `relative rounded-2xl border p-6 ${t.featured ? "border-primary/60 bg-gradient-card shadow-glow" : "border-border bg-card/60"}`,
						children: [
							t.featured && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute -top-3 left-6 rounded-full bg-gradient-primary px-3 py-0.5 text-xs font-semibold text-primary-foreground",
								children: "Most popular"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-display text-lg font-semibold",
								children: t.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex items-baseline gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-display text-4xl font-bold",
									children: t.price
								}), t.per && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm text-muted-foreground",
									children: t.per
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-6 space-y-2 text-sm",
								children: t.features.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-start gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mt-0.5 h-4 w-4 flex-none text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-foreground/90",
										children: f
									})]
								}, f))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/demo",
								className: `mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${t.featured ? "bg-gradient-primary text-primary-foreground hover:opacity-90" : "border border-border bg-secondary text-foreground hover:bg-accent"}`,
								children: t.cta
							})
						]
					}, t.name))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-10 grid gap-4 text-sm text-muted-foreground md:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Note, {
							icon: Store,
							title: "Marketplace fees",
							body: "Transaction-based revenue on supplier and procurement services."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Note, {
							icon: GraduationCap,
							title: "Training & certification",
							body: "BIM, Digital Construction and ETCONX Professional certifications."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Note, {
							icon: ChartColumn,
							title: "AI premium services",
							body: "Predictive analytics, digital twin operations and advanced reporting."
						})
					]
				})
			]
		})
	});
}
function Note({ icon: Icon, title, body }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "glass rounded-xl p-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2 text-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-4 w-4 text-gold" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-semibold",
				children: title
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1.5",
			children: body
		})]
	});
}
function Customers() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto max-w-7xl px-6 py-24",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
			eyebrow: "Built for every stakeholder",
			title: "One ecosystem, the whole industry."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-12 flex flex-wrap justify-center gap-3",
			children: customers.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rounded-full border border-border bg-card/70 px-4 py-2 text-sm text-foreground/90 hover:border-primary/50 transition",
				children: c
			}, c))
		})]
	});
}
function Vision() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "vision",
		className: "relative overflow-hidden border-y border-border bg-card/30 py-24",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "absolute inset-0 grid-bg opacity-30",
			"aria-hidden": true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative mx-auto max-w-4xl px-6 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold",
					children: "Long-Term Vision"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "mt-5 font-display text-4xl font-bold leading-tight md:text-5xl",
					children: [
						"Africa's digital backbone for ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gradient",
							children: "construction & infrastructure"
						}),
						"."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5 text-lg text-muted-foreground",
					children: "By integrating AI, BIM, procurement, project management, digital governance, sustainability and asset operations into one platform, ETCONX.AI will enable smarter, faster, more transparent and more sustainable infrastructure delivery across Africa and emerging markets worldwide."
				})
			]
		})]
	});
}
function CTA() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "cta",
		className: "mx-auto max-w-7xl px-6 py-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative overflow-hidden rounded-3xl border border-primary/30 bg-gradient-card p-10 shadow-elegant md:p-16",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gradient-primary opacity-30 blur-3xl",
					"aria-hidden": true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-gold/30 opacity-30 blur-3xl",
					"aria-hidden": true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-3xl font-bold leading-tight md:text-4xl",
						children: "Ready to digitise your next project — or your nation's infrastructure?"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 max-w-2xl text-muted-foreground",
						children: "Join the ETCONX.AI early access programme and bring your projects, teams and supply chain onto one intelligent platform."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/demo",
							className: "inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-gold transition hover:opacity-90",
							children: ["Request a demo ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/auth",
							className: "inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background/80 px-6 py-3 text-sm font-semibold text-foreground hover:bg-accent",
							children: "Sign in to ETCONX"
						})]
					})]
				})
			]
		})
	});
}
function Footer() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		className: "border-t border-border bg-card/40",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cpu, { className: "h-5 w-5 text-primary-foreground" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-display text-xl font-bold",
						children: ["ETCONX", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-gradient",
							children: ".AI"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted-foreground",
					children: "Africa's intelligent digital construction ecosystem."
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FooterCol, {
					title: "Platform",
					items: [
						"Project Delivery",
						"BIM Hub",
						"Procurement",
						"Contracts",
						"Site Intelligence"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FooterCol, {
					title: "Solutions",
					items: [
						"Governments",
						"Contractors",
						"Consultants",
						"Suppliers",
						"Developers"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FooterCol, {
					title: "Company",
					items: [
						"About",
						"ETCONX Academy",
						"Partners",
						"Contact",
						"Careers"
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "border-t border-border py-6 text-center text-xs text-muted-foreground",
			children: [
				"© ",
				(/* @__PURE__ */ new Date()).getFullYear(),
				" ETCONX.AI — Building Africa's digital infrastructure backbone."
			]
		})]
	});
}
function FooterCol({ title, items }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "font-display text-sm font-semibold text-foreground",
		children: title
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "mt-3 space-y-2 text-sm text-muted-foreground",
		children: items.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: "#",
			className: "hover:text-foreground transition-colors",
			children: i
		}) }, i))
	})] });
}
function SectionHeading({ eyebrow, title, sub }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs font-semibold uppercase tracking-[0.2em] text-primary",
				children: eyebrow
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-3 font-display text-4xl font-bold leading-tight md:text-5xl",
				children: title
			}),
			sub && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-muted-foreground",
				children: sub
			})
		]
	});
}
//#endregion
export { Index as component };

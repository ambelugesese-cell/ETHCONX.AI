import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as useNavigate, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { Ot as Cpu, Pt as CircleCheck, Zt as ArrowLeft } from "../_libs/lucide-react.mjs";
import { c as objectType, o as literalType, u as stringType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/demo-DyspL6V2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MODULES = [
	"Digital Project Delivery",
	"BIM Collaboration Hub",
	"Procurement Marketplace",
	"Contract Administration",
	"Construction Site Intelligence",
	"ETCONX AI Assistant",
	"Infrastructure Asset Management",
	"Digital Construction Finance",
	"Sustainability & ESG Center",
	"Government Infrastructure Portal"
];
var ORG_TYPES = [
	"Government Agency",
	"Contractor",
	"Consultant / A&E",
	"Developer",
	"Supplier",
	"Academic / Research",
	"NGO",
	"Other"
];
var EMPLOYEE_RANGES = [
	"1–10",
	"11–50",
	"51–200",
	"201–1000",
	"1000+"
];
var schema = objectType({
	full_name: stringType().trim().min(2).max(100),
	organization_name: stringType().trim().min(2).max(200),
	job_title: stringType().trim().max(100).optional().or(literalType("")),
	country: stringType().trim().max(100).optional().or(literalType("")),
	email: stringType().trim().email().max(255),
	phone: stringType().trim().max(40).optional().or(literalType("")),
	organization_type: stringType().max(100).optional().or(literalType("")),
	employees_range: stringType().max(40).optional().or(literalType("")),
	preferred_demo_date: stringType().optional().or(literalType("")),
	message: stringType().trim().max(2e3).optional().or(literalType(""))
});
function DemoPage() {
	const navigate = useNavigate();
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [done, setDone] = (0, import_react.useState)(false);
	const [modules, setModules] = (0, import_react.useState)([]);
	const [form, setForm] = (0, import_react.useState)({
		full_name: "",
		organization_name: "",
		job_title: "",
		country: "",
		email: "",
		phone: "",
		organization_type: "",
		employees_range: "",
		preferred_demo_date: "",
		message: ""
	});
	function update(k, v) {
		setForm((f) => ({
			...f,
			[k]: v
		}));
	}
	function toggleModule(m) {
		setModules((prev) => prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]);
	}
	async function handleSubmit(e) {
		e.preventDefault();
		const parsed = schema.safeParse(form);
		if (!parsed.success) return toast.error(parsed.error.issues[0].message);
		setSubmitting(true);
		await new Promise((r) => setTimeout(r, 250));
		setSubmitting(false);
		setDone(true);
		toast.success("Demo request submitted (Demo mode)");
	}
	if (done) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-background grid-bg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex h-16 w-16 items-center justify-center rounded-full bg-primary/15",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-8 w-8 text-primary" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-6 font-display text-3xl font-bold",
					children: "Thank you!"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-muted-foreground",
					children: "Your demo request has been received. An ETCONX.AI specialist will reach out within 1 business day to confirm your session."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 flex gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-semibold hover:bg-accent",
						children: "Back home"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/auth",
						className: "rounded-lg bg-gradient-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-gold hover:opacity-90",
						children: "Sign in"
					})]
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "border-b border-border bg-card/40",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-5xl items-center justify-between px-6 py-4",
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
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => navigate({ to: "/" }),
					className: "inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Back"]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-6 py-12",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-4xl font-bold",
					children: "Request a demo"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-muted-foreground",
					children: "Tell us about your organization and what you'd like to see. We'll tailor the demo to your priorities and modules of interest."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSubmit,
					className: "mt-10 space-y-6 rounded-2xl border border-border bg-card/60 p-6 md:p-8 shadow-elegant",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 md:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Full name *",
									value: form.full_name,
									onChange: (v) => update("full_name", v),
									required: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Organization *",
									value: form.organization_name,
									onChange: (v) => update("organization_name", v),
									required: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Job title",
									value: form.job_title,
									onChange: (v) => update("job_title", v)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Country",
									value: form.country,
									onChange: (v) => update("country", v)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Work email *",
									type: "email",
									value: form.email,
									onChange: (v) => update("email", v),
									required: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Phone number",
									value: form.phone,
									onChange: (v) => update("phone", v)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
									label: "Organization type",
									value: form.organization_type,
									onChange: (v) => update("organization_type", v),
									options: ORG_TYPES
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Select, {
									label: "Number of employees",
									value: form.employees_range,
									onChange: (v) => update("employees_range", v),
									options: EMPLOYEE_RANGES
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Preferred demo date",
									type: "date",
									value: form.preferred_demo_date,
									onChange: (v) => update("preferred_demo_date", v)
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-2 block text-sm font-medium",
							children: "Interested modules"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-2 sm:grid-cols-2",
							children: MODULES.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-sm hover:border-primary/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: modules.includes(m),
									onChange: () => toggleModule(m),
									className: "rounded border-border"
								}), m]
							}, m))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "mb-1 block text-sm font-medium",
							children: "Message"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: form.message,
							onChange: (e) => update("message", e.target.value),
							rows: 4,
							maxLength: 2e3,
							placeholder: "Tell us about your project, goals, or specific questions…",
							className: "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: submitting,
							className: "w-full rounded-lg bg-gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-gold transition hover:opacity-90 disabled:opacity-50",
							children: submitting ? "Submitting…" : "Request demo"
						})
					]
				})
			]
		})]
	});
}
function Field({ label, type = "text", value, onChange, required }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
		className: "mb-1 block text-sm font-medium",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		type,
		value,
		required,
		onChange: (e) => onChange(e.target.value),
		className: "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
	})] });
}
function Select({ label, value, onChange, options }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
		className: "mb-1 block text-sm font-medium",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
		value,
		onChange: (e) => onChange(e.target.value),
		className: "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
			value: "",
			children: "Select…"
		}), options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
			value: o,
			children: o
		}, o))]
	})] });
}
//#endregion
export { DemoPage as component };

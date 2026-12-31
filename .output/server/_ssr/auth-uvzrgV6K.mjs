import { i as __toESM } from "../_runtime.mjs";
import { r as signInDemo } from "./demo-auth-C5rKKjtm.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useAuth, t as dashboardPathForRole } from "./use-auth-kPCmfSNH.mjs";
import { b as useNavigate, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { Ot as Cpu, Zt as ArrowLeft } from "../_libs/lucide-react.mjs";
import { a as enumType, c as objectType, o as literalType, u as stringType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-uvzrgV6K.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ROLES = [
	{
		value: "client",
		label: "Client / Project Owner"
	},
	{
		value: "contractor",
		label: "Contractor"
	},
	{
		value: "consultant",
		label: "Consultant"
	},
	{
		value: "government_agency",
		label: "Government Agency"
	},
	{
		value: "researcher",
		label: "Researcher"
	},
	{
		value: "student",
		label: "Student"
	}
];
var signupSchema = objectType({
	fullName: stringType().trim().min(2).max(100),
	organization: stringType().trim().max(200).optional().or(literalType("")),
	email: stringType().trim().email().max(255),
	password: stringType().min(8).max(72),
	role: enumType([
		"client",
		"contractor",
		"consultant",
		"government_agency",
		"researcher",
		"student"
	])
});
function AuthPage() {
	const navigate = useNavigate();
	const { user, role, loading } = useAuth();
	const [mode, setMode] = (0, import_react.useState)("signin");
	const [signupSent, setSignupSent] = (0, import_react.useState)(false);
	const [resetSent, setResetSent] = (0, import_react.useState)(false);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [organization, setOrganization] = (0, import_react.useState)("");
	const [signupRole, setSignupRole] = (0, import_react.useState)("client");
	const [remember, setRemember] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		if (!loading && user && role) navigate({ to: dashboardPathForRole(role) });
	}, [
		user,
		role,
		loading,
		navigate
	]);
	async function handleSignIn(e) {
		e.preventDefault();
		setSubmitting(true);
		signInDemo({
			email: email.trim().toLowerCase() || "demo@etconx.ai",
			role: "super_admin"
		});
		setSubmitting(false);
		toast.success("Welcome back (Demo mode)");
	}
	async function handleSignUp(e) {
		e.preventDefault();
		const parsed = signupSchema.safeParse({
			fullName,
			organization,
			email,
			password,
			role: signupRole
		});
		if (!parsed.success) return toast.error(parsed.error.issues[0].message);
		setSubmitting(true);
		signInDemo({
			email: parsed.data.email,
			fullName: parsed.data.fullName,
			organization: parsed.data.organization,
			role: parsed.data.role
		});
		setSubmitting(false);
		toast.success("Demo account active");
	}
	async function resendConfirmation() {
		toast.success("Demo mode: no email confirmation needed");
	}
	async function handleReset(e) {
		e?.preventDefault();
		const cleanEmail = email.trim().toLowerCase();
		if (!stringType().email().safeParse(cleanEmail).success) return toast.error("Enter a valid email address");
		setEmail(cleanEmail);
		setResetSent(true);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-background grid-bg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					className: "mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Back to ETCONX.AI"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "mt-6 font-display text-3xl font-bold",
					children: [
						mode === "signin" && "Welcome back",
						mode === "signup" && "Create your account",
						mode === "reset" && "Reset your password"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: [
						mode === "signin" && "Sign in to access your ETCONX workspace.",
						mode === "signup" && "Join the digital construction ecosystem.",
						mode === "reset" && "We'll email you a secure reset link."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 rounded-2xl border border-border bg-card/60 p-6 shadow-elegant",
					children: [
						mode === "signin" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSignIn,
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Email",
									type: "email",
									value: email,
									onChange: setEmail,
									required: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Password",
									type: "password",
									value: password,
									onChange: setPassword,
									required: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "inline-flex items-center gap-2 text-muted-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: remember,
											onChange: (e) => setRemember(e.target.checked),
											className: "rounded border-border"
										}), "Remember me"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setMode("reset"),
										className: "text-primary hover:underline",
										children: "Forgot password?"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, {
									submitting,
									children: "Sign in"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-center text-sm text-muted-foreground",
									children: ["New to ETCONX? ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setMode("signup"),
										className: "text-primary hover:underline",
										children: "Create an account"
									})]
								})
							]
						}),
						mode === "signup" && !signupSent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSignUp,
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Full name",
									value: fullName,
									onChange: setFullName,
									required: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Organization",
									value: organization,
									onChange: setOrganization
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "mb-1 block text-sm font-medium text-foreground",
									children: "I am a"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: signupRole,
									onChange: (e) => setSignupRole(e.target.value),
									className: "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary",
									children: ROLES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: r.value,
										children: r.label
									}, r.value))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Email",
									type: "email",
									value: email,
									onChange: setEmail,
									required: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Password (min 8 chars)",
									type: "password",
									value: password,
									onChange: setPassword,
									required: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, {
									submitting,
									children: "Create account"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-center text-sm text-muted-foreground",
									children: ["Already have an account? ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setMode("signin"),
										className: "text-primary hover:underline",
										children: "Sign in"
									})]
								})
							]
						}),
						mode === "signup" && signupSent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary",
									children: "✓"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-xl font-bold",
									children: "Check your email"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: [
										"We sent a confirmation link to ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-foreground",
											children: email
										}),
										". Click it to activate your account."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: resendConfirmation,
									className: "text-sm text-primary hover:underline",
									children: "Resend confirmation"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-center text-sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setSignupSent(false);
											setMode("signin");
										},
										className: "text-primary hover:underline",
										children: "Back to sign in"
									})
								})
							]
						}),
						mode === "reset" && !resetSent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleReset,
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Email",
									type: "email",
									value: email,
									onChange: setEmail,
									required: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitButton, {
									submitting,
									children: "Send reset link"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-center text-sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setMode("signin"),
										className: "text-primary hover:underline",
										children: "Back to sign in"
									})
								})
							]
						}),
						mode === "reset" && resetSent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary",
									children: "✓"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-xl font-bold",
									children: "Check your email"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: [
										"If an account exists for ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-foreground",
											children: email
										}),
										", we've sent a secure reset link. It expires shortly — open it on this device."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleReset(),
									disabled: submitting,
									className: "text-sm text-primary hover:underline disabled:opacity-50",
									children: "Resend reset link"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-center text-sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setResetSent(false);
											setMode("signin");
										},
										className: "text-primary hover:underline",
										children: "Back to sign in"
									})
								})
							]
						})
					]
				})
			]
		})
	});
}
function Field({ label, type = "text", value, onChange, required }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
		className: "mb-1 block text-sm font-medium text-foreground",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		type,
		value,
		required,
		onChange: (e) => onChange(e.target.value),
		className: "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
	})] });
}
function SubmitButton({ submitting, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "submit",
		disabled: submitting,
		className: "w-full rounded-lg bg-gradient-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-gold transition hover:opacity-90 disabled:opacity-50",
		children: submitting ? "Please wait…" : children
	});
}
//#endregion
export { AuthPage as component };

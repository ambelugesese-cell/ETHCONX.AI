import { i as __toESM } from "../_runtime.mjs";
import { t as supabase } from "./client-Bz10AdTE.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as useNavigate, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { $ as KeyRound, V as MailCheck, Zt as ArrowLeft } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reset-password-Di8G2CRU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ResetPasswordPage() {
	const navigate = useNavigate();
	const [status, setStatus] = (0, import_react.useState)("verifying");
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const { data: sub } = supabase.auth.onAuthStateChange((event) => {
			if (cancelled) return;
			if (event === "PASSWORD_RECOVERY") setStatus("ready");
		});
		(async () => {
			const code = new URLSearchParams(window.location.search).get("code");
			if (code) {
				const { error } = await supabase.auth.exchangeCodeForSession(code);
				if (cancelled) return;
				if (error) return setStatus("invalid");
				return setStatus("ready");
			}
			const hash = window.location.hash;
			const isRecoveryHash = hash.includes("type=recovery") || hash.includes("access_token=");
			const deadline = Date.now() + (isRecoveryHash ? 4e3 : 1e3);
			while (Date.now() < deadline) {
				const { data } = await supabase.auth.getSession();
				if (cancelled) return;
				if (data.session) return setStatus("ready");
				await new Promise((r) => setTimeout(r, 250));
			}
			if (!cancelled) setStatus("invalid");
		})();
		return () => {
			cancelled = true;
			sub.subscription.unsubscribe();
		};
	}, []);
	async function handleSubmit(e) {
		e.preventDefault();
		if (password.length < 8) return toast.error("Password must be at least 8 characters");
		if (password !== confirm) return toast.error("Passwords do not match");
		setSubmitting(true);
		const { error } = await supabase.auth.updateUser({ password });
		setSubmitting(false);
		if (error) {
			toast.error(error.message);
			if (error.message.toLowerCase().includes("session")) setStatus("invalid");
			return;
		}
		setStatus("done");
		toast.success("Password updated");
		await supabase.auth.signOut();
		setTimeout(() => navigate({ to: "/auth" }), 1500);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-background grid-bg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/auth",
				className: "mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Back to sign in"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-border bg-card/60 p-6 shadow-elegant",
				children: [
					status === "verifying" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 text-center py-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { className: "mx-auto h-8 w-8 text-muted-foreground animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Verifying your recovery link…"
						})]
					}),
					status === "invalid" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-display text-2xl font-bold",
								children: "Link expired or invalid"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "This password reset link is invalid, already used, or expired. Request a new one from the sign-in page."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => navigate({ to: "/auth" }),
								className: "w-full rounded-lg bg-gradient-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-gold transition hover:opacity-90",
								children: "Request a new reset link"
							})
						]
					}),
					status === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSubmit,
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-display text-2xl font-bold",
								children: "Set a new password"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: "Choose a strong password you'll remember."
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "mb-1 block text-sm font-medium",
								children: "New password"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								value: password,
								required: true,
								minLength: 8,
								autoComplete: "new-password",
								onChange: (e) => setPassword(e.target.value),
								className: "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "mb-1 block text-sm font-medium",
								children: "Confirm password"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								value: confirm,
								required: true,
								minLength: 8,
								autoComplete: "new-password",
								onChange: (e) => setConfirm(e.target.value),
								className: "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: submitting,
								className: "w-full rounded-lg bg-gradient-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-gold transition hover:opacity-90 disabled:opacity-50",
								children: submitting ? "Updating…" : "Update password"
							})
						]
					}),
					status === "done" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailCheck, { className: "h-6 w-6" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-display text-2xl font-bold",
								children: "Password updated"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Redirecting you to sign in…"
							})
						]
					})
				]
			})]
		})
	});
}
//#endregion
export { ResetPasswordPage as component };

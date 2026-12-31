//#region node_modules/.nitro/vite/services/ssr/assets/demo-auth-C5rKKjtm.js
var STORAGE_KEY = "etconx_demo_session";
var SIGNED_OUT_KEY = "etconx_demo_signed_out";
var DEFAULT_USER = {
	id: "demo-user-001",
	email: "demo@etconx.ai",
	user_metadata: {
		full_name: "Demo User",
		organization: "ETCONX Digital Build",
		role: "super_admin"
	}
};
var listeners = /* @__PURE__ */ new Set();
function notify(event, session) {
	for (const fn of listeners) try {
		fn(event, session);
	} catch {}
}
function getDemoSession() {
	if (typeof window === "undefined") return {
		access_token: "demo-token",
		user: DEFAULT_USER
	};
	if (window.localStorage.getItem(SIGNED_OUT_KEY) === "true") return null;
	const raw = window.localStorage.getItem(STORAGE_KEY);
	if (raw) try {
		return JSON.parse(raw);
	} catch {}
	const session = {
		access_token: "demo-token",
		user: DEFAULT_USER
	};
	window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
	return session;
}
function signInDemo(opts) {
	const session = {
		access_token: "demo-token",
		user: {
			id: "demo-user-001",
			email: opts.email?.trim() || DEFAULT_USER.email,
			user_metadata: {
				full_name: opts.fullName?.trim() || DEFAULT_USER.user_metadata.full_name,
				organization: opts.organization?.trim() || DEFAULT_USER.user_metadata.organization,
				role: opts.role || DEFAULT_USER.user_metadata.role
			}
		}
	};
	if (typeof window !== "undefined") {
		window.localStorage.removeItem(SIGNED_OUT_KEY);
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
	}
	notify("SIGNED_IN", session);
	return session;
}
function signOutDemo() {
	if (typeof window !== "undefined") {
		window.localStorage.setItem(SIGNED_OUT_KEY, "true");
		window.localStorage.removeItem(STORAGE_KEY);
	}
	notify("SIGNED_OUT", null);
}
function onDemoAuthStateChange(cb) {
	listeners.add(cb);
	return { unsubscribe: () => {
		listeners.delete(cb);
	} };
}
//#endregion
export { signOutDemo as i, onDemoAuthStateChange as n, signInDemo as r, getDemoSession as t };

export type AppRole =
  | "super_admin"
  | "government_agency"
  | "contractor"
  | "consultant"
  | "client"
  | "researcher"
  | "student";

export interface DemoUser {
  id: string;
  email: string;
  user_metadata: {
    full_name: string;
    organization?: string;
    role: AppRole;
  };
}

export interface DemoSession {
  access_token: string;
  user: DemoUser;
}

const STORAGE_KEY = "etconx_demo_session";
const SIGNED_OUT_KEY = "etconx_demo_signed_out";

const DEFAULT_USER: DemoUser = {
  id: "demo-user-001",
  email: "demo@etconx.ai",
  user_metadata: {
    full_name: "Demo User",
    organization: "ETCONX Digital Build",
    role: "super_admin",
  },
};

type AuthListener = (event: string, session: DemoSession | null) => void;
const listeners = new Set<AuthListener>();

function notify(event: string, session: DemoSession | null) {
  for (const fn of listeners) {
    try {
      fn(event, session);
    } catch {
      // ignore listener errors
    }
  }
}

export function getDemoSession(): DemoSession | null {
  if (typeof window === "undefined") {
    return { access_token: "demo-token", user: DEFAULT_USER };
  }
  if (window.localStorage.getItem(SIGNED_OUT_KEY) === "true") {
    return null;
  }
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as DemoSession;
    } catch {
      // fall through to default
    }
  }
  const session: DemoSession = { access_token: "demo-token", user: DEFAULT_USER };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  return session;
}

export function signInDemo(opts: {
  email?: string;
  fullName?: string;
  organization?: string;
  role?: AppRole;
}): DemoSession {
  const user: DemoUser = {
    id: "demo-user-001",
    email: opts.email?.trim() || DEFAULT_USER.email,
    user_metadata: {
      full_name: opts.fullName?.trim() || DEFAULT_USER.user_metadata.full_name,
      organization: opts.organization?.trim() || DEFAULT_USER.user_metadata.organization,
      role: opts.role || DEFAULT_USER.user_metadata.role,
    },
  };
  const session: DemoSession = { access_token: "demo-token", user };
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(SIGNED_OUT_KEY);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }
  notify("SIGNED_IN", session);
  return session;
}

export function signOutDemo(): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(SIGNED_OUT_KEY, "true");
    window.localStorage.removeItem(STORAGE_KEY);
  }
  notify("SIGNED_OUT", null);
}

export function onDemoAuthStateChange(cb: AuthListener): { unsubscribe: () => void } {
  listeners.add(cb);
  return {
    unsubscribe: () => {
      listeners.delete(cb);
    },
  };
}

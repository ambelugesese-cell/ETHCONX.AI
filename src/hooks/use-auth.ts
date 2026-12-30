import { useCallback, useEffect, useState } from "react";
import type { AppRole, DemoSession, DemoUser } from "@/lib/demo-auth";

export type { AppRole };

export function notifyAuthChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("etconx:auth-changed"));
  }
}

export function useAuth() {
  const [session, setSession] = useState<DemoSession | null>(null);
  const [user, setUser] = useState<DemoUser | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session", { credentials: "include" });
      if (!res.ok) {
        setSession(null);
        setUser(null);
        setRole(null);
        return;
      }
      const data = await res.json();
      setSession(data.session ?? null);
      setUser(data.user ?? null);
      setRole((data.role as AppRole) ?? null);
    } catch {
      setSession(null);
      setUser(null);
      setRole(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
    const handler = () => {
      loadSession();
    };
    window.addEventListener("etconx:auth-changed", handler);
    return () => window.removeEventListener("etconx:auth-changed", handler);
  }, [loadSession]);

  return { session, user, role, loading };
}

export function dashboardPathForRole(role: AppRole | null): string {
  switch (role) {
    case "super_admin":
      return "/admin/demos";
    case "government_agency":
      return "/dashboard/government";
    case "contractor":
      return "/dashboard/contractor";
    case "consultant":
      return "/dashboard/consultant";
    case "client":
      return "/dashboard/client";
    case "researcher":
      return "/dashboard/researcher";
    case "student":
      return "/dashboard/student";
    default:
      return "/dashboard";
  }
}

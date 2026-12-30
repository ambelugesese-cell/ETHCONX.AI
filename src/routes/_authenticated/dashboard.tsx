import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { useAuth, dashboardPathForRole } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: DashboardIndex,
});

function DashboardIndex() {
  const { role, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && role) {
      const path = dashboardPathForRole(role);
      if (path !== "/dashboard") navigate({ to: path as never });
    }
  }, [role, loading, navigate]);
  return (
    <DashboardShell title="Loading your workspace…" subtitle="Redirecting to your role dashboard.">
      <div className="h-2 w-32 animate-pulse rounded bg-muted" />
    </DashboardShell>
  );
}

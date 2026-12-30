import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/DashboardShell";
import { useAuth } from "@/hooks/use-auth";
import { Building2, Boxes, ShoppingCart, FileSignature, HardHat, Sparkles, Wrench, Banknote, Leaf, Landmark } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard/$role")({
  component: RoleDashboard,
});

const ROLE_LABELS: Record<string, string> = {
  government: "Government Agency",
  contractor: "Contractor",
  consultant: "Consultant",
  client: "Client",
  researcher: "Researcher",
  student: "Student",
};

const MODULES = [
  { icon: Building2, name: "Projects" },
  { icon: Boxes, name: "BIM" },
  { icon: ShoppingCart, name: "Procurement" },
  { icon: FileSignature, name: "Contracts" },
  { icon: HardHat, name: "Site" },
  { icon: Sparkles, name: "AI Assistant" },
  { icon: Wrench, name: "Assets" },
  { icon: Banknote, name: "Finance" },
  { icon: Leaf, name: "ESG" },
  { icon: Landmark, name: "Gov Portal" },
];

function RoleDashboard() {
  const { role: roleParam } = Route.useParams();
  const { user } = useAuth();
  const label = ROLE_LABELS[roleParam] ?? roleParam;
  return (
    <DashboardShell title={`${label} dashboard`} subtitle={`Welcome, ${user?.email ?? ""}`}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {MODULES.map((m) => (
          <div key={m.name} className="group rounded-xl border border-border bg-card/60 p-5 transition hover:border-primary/50">
            <m.icon className="h-6 w-6 text-primary" />
            <div className="mt-3 font-semibold">{m.name}</div>
            <div className="mt-1 text-xs text-muted-foreground">Open module</div>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}

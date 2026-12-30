import { Link, useNavigate } from "@tanstack/react-router";
import { Cpu, LogOut, Users, ClipboardList, LayoutGrid, Gauge, Map, FileBarChart2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth, notifyAuthChanged } from "@/hooks/use-auth";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export function DashboardShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  const navigate = useNavigate();
  const { role } = useAuth();
  async function signOut() {
    await fetch("/api/auth/signout", { method: "POST", credentials: "include" });
    notifyAuthChanged();
    toast.success("Signed out");
    navigate({ to: "/" });
  }
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/40">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary"><Cpu className="h-4 w-4 text-primary-foreground" /></div>
            <span className="font-display font-bold">ETCONX<span className="text-gradient">.AI</span></span>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/apps" className="hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground sm:inline-flex" activeProps={{ className: "bg-accent text-foreground" }}>
              <LayoutGrid className="h-4 w-4" /> Apps
            </Link>
            <Link to="/apps/projects/map" className="hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground md:inline-flex" activeProps={{ className: "bg-accent text-foreground" }}>
              <Map className="h-4 w-4" /> Map
            </Link>
            <Link to="/apps/projects/exec-report" className="hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground md:inline-flex" activeProps={{ className: "bg-accent text-foreground" }}>
              <FileBarChart2 className="h-4 w-4" /> Report
            </Link>
            <LanguageSwitcher />
            {role === "super_admin" && (
              <nav className="mr-2 hidden gap-1 sm:flex">
                <Link to="/executive" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground" activeProps={{ className: "bg-accent text-foreground" }}>
                  <Gauge className="h-4 w-4" /> Executive
                </Link>
                <Link to="/admin/demos" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground" activeProps={{ className: "bg-accent text-foreground" }}>
                  <ClipboardList className="h-4 w-4" /> Demos
                </Link>
                <Link to="/admin/users" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground" activeProps={{ className: "bg-accent text-foreground" }}>
                  <Users className="h-4 w-4" /> Users
                </Link>
              </nav>
            )}

            <button onClick={signOut} className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm hover:bg-accent">
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>

        </div>
      </header>
      <div className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="font-display text-3xl font-bold">{title}</h1>
        {subtitle && <p className="mt-2 text-muted-foreground">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}

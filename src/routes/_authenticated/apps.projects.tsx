import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { DashboardShell } from "@/components/DashboardShell";
import {
  Building2, LayoutDashboard, FolderKanban, Briefcase, ArrowLeft, GanttChart, ShieldAlert,
  Users2, DollarSign, Flag, Layers, Activity, Link2, GitCompare, Gauge, FileBarChart,
  ShieldCheck, Settings2, Map as MapIcon,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/apps/projects")({
  component: ProjectsLayout,
});

function ProjectsLayout() {
  return (
    <DashboardShell title="ETCONX Projects" subtitle="Enterprise project management across portfolios, programs and projects.">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link to="/apps" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> All super apps
        </Link>
        <nav className="flex flex-wrap gap-1 rounded-lg border border-border bg-card/40 p-1">
          <NavLink to="/apps/projects" icon={<LayoutDashboard className="h-4 w-4" />} label="Overview" exact />
          <NavLink to="/apps/projects/list" icon={<Briefcase className="h-4 w-4" />} label="Projects" />
          <NavLink to="/apps/projects/portfolios" icon={<Building2 className="h-4 w-4" />} label="Portfolios" />
          <NavLink to="/apps/projects/programs" icon={<FolderKanban className="h-4 w-4" />} label="Programs" />
          <NavLink to="/apps/projects/scheduling" icon={<GanttChart className="h-4 w-4" />} label="Scheduling" />
          <NavLink to="/apps/projects/critical-path" icon={<ShieldAlert className="h-4 w-4" />} label="Critical Path" />
          <NavLink to="/apps/projects/resources" icon={<Users2 className="h-4 w-4" />} label="Resources" />
          <NavLink to="/apps/projects/cost-control" icon={<DollarSign className="h-4 w-4" />} label="Cost Control" />
          <NavLink to="/apps/projects/milestones" icon={<Flag className="h-4 w-4" />} label="Milestones" />
          <NavLink to="/apps/projects/baselines" icon={<Layers className="h-4 w-4" />} label="Baselines" />
          <NavLink to="/apps/projects/health" icon={<Activity className="h-4 w-4" />} label="Health" />
          <NavLink to="/apps/projects/dependencies" icon={<Link2 className="h-4 w-4" />} label="Dependencies" />
          <NavLink to="/apps/projects/risks-issues" icon={<ShieldAlert className="h-4 w-4" />} label="Risks & Issues" />
          <NavLink to="/apps/projects/changes" icon={<GitCompare className="h-4 w-4" />} label="Change Control" />
          <NavLink to="/apps/projects/kpis" icon={<Gauge className="h-4 w-4" />} label="KPIs" />
          <NavLink to="/apps/projects/reports" icon={<FileBarChart className="h-4 w-4" />} label="Reports" />
          <NavLink to="/apps/projects/approvals" icon={<ShieldCheck className="h-4 w-4" />} label="Approvals" />
          <NavLink to="/apps/projects/map" icon={<MapIcon className="h-4 w-4" />} label="GIS Map" />
          <NavLink to="/apps/projects/settings" icon={<Settings2 className="h-4 w-4" />} label="Settings" />
        </nav>
      </div>
      <Outlet />
    </DashboardShell>
  );
}


function NavLink({ to, icon, label, exact }: { to: string; icon: React.ReactNode; label: string; exact?: boolean }) {
  return (
    <Link
      to={to}
      activeOptions={{ exact }}
      className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
      activeProps={{ className: "bg-primary/15 text-foreground" }}
    >
      {icon}
      {label}
    </Link>
  );
}

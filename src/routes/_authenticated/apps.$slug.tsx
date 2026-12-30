import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { getSuperApp, SUPER_APPS } from "@/lib/super-apps";
import { Sparkles, ArrowLeft, ArrowRight, CheckCircle2, Wand2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/apps/$slug")({
  loader: ({ params }) => {
    const app = getSuperApp(params.slug);
    if (!app) throw notFound();
    if (params.slug === "contracts") throw redirect({ to: "/apps/contracts" });
    if (params.slug === "bim") throw redirect({ to: "/apps/bim" });
    if (params.slug === "site") throw redirect({ to: "/apps/site" });
    if (params.slug === "procurement") throw redirect({ to: "/apps/procurement" });
    if (params.slug === "projects") throw redirect({ to: "/apps/projects" });
    if (params.slug === "assets") throw redirect({ to: "/apps/assets" });
    if (params.slug === "finance") throw redirect({ to: "/apps/finance" });
    if (params.slug === "marketplace") throw redirect({ to: "/apps/marketplace" });
    return { slug: app.slug };
  },
  notFoundComponent: () => (
    <DashboardShell title="App not found" subtitle="That super app does not exist.">
      <Link to="/apps" className="text-primary hover:underline">Back to apps</Link>
    </DashboardShell>
  ),
  component: AppShell,
});

function AppShell() {
  const { slug } = Route.useParams();
  const app = getSuperApp(slug)!;
  const [activeModule, setActiveModule] = useState(app.modules[0]);
  const Icon = app.icon;

  return (
    <DashboardShell title={app.name} subtitle={app.tagline}>
      <div className="mb-6 flex items-center justify-between">
        <Link to="/apps" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> All super apps
        </Link>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" /> Live · synced across ecosystem
        </div>
      </div>

      <div className={`mb-8 overflow-hidden rounded-2xl border border-border bg-gradient-to-br ${app.accent} p-6`}>
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-background/80 backdrop-blur">
            <Icon className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <h2 className="font-display text-xl font-semibold">{app.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{app.tagline}</p>
            <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
              <span>{app.modules.length} modules</span>
              <span>·</span>
              <span>{app.aiFunctions.length} AI functions</span>
              <span>·</span>
              <span>Real-time sync</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px,1fr]">
        <aside className="rounded-xl border border-border bg-card/40 p-3">
          <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Modules</p>
          <nav className="flex flex-col gap-0.5">
            {app.modules.map((m) => (
              <button
                key={m}
                onClick={() => setActiveModule(m)}
                className={`rounded-lg px-3 py-2 text-left text-sm transition ${
                  activeModule === m
                    ? "bg-primary/15 text-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                {m}
              </button>
            ))}
          </nav>
        </aside>

        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card/40 p-6">
            <h3 className="font-display text-lg font-semibold">{activeModule}</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Module workspace placeholder. This is where {activeModule.toLowerCase()} dashboards, lists,
              forms and analytics for {app.name} will live. Wire to your data model when ready.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {["Records", "Open items", "Insights"].map((label) => (
                <div key={label} className="rounded-lg border border-border bg-background/60 p-4">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="mt-1 font-display text-2xl font-bold">—</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card/40 p-6">
            <div className="flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-primary" />
              <h3 className="font-display text-lg font-semibold">AI functions</h3>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">Powered by ETCONX AI Copilot.</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {app.aiFunctions.map((f) => (
                <div key={f} className="flex items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> {f}
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-2 rounded-lg border border-dashed border-primary/40 bg-primary/5 px-4 py-3 text-sm">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">Ask ETCONX AI — coming soon to this app.</span>
            </div>
          </div>

          <AppSwitcher currentSlug={app.slug} />
        </div>
      </div>
    </DashboardShell>
  );
}

function AppSwitcher({ currentSlug }: { currentSlug: string }) {
  const others = SUPER_APPS.filter((a) => a.slug !== currentSlug).slice(0, 6);
  return (
    <div className="rounded-xl border border-border bg-card/40 p-6">
      <h3 className="font-display text-lg font-semibold">Jump to another super app</h3>
      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {others.map((a) => (
          <Link
            key={a.slug}
            to="/apps/$slug"
            params={{ slug: a.slug }}
            className="group flex items-center justify-between rounded-lg border border-border bg-background/60 px-3 py-2 text-sm hover:border-primary/60"
          >
            <span className="flex items-center gap-2">
              <a.icon className="h-4 w-4 text-primary" /> {a.name}
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-foreground" />
          </Link>
        ))}
      </div>
    </div>
  );
}

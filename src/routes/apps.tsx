import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Cpu, Sparkles } from "lucide-react";
import { SUPER_APPS } from "@/lib/super-apps";

export const Route = createFileRoute("/apps")({
  head: () => ({
    meta: [
      { title: "ETCONX Super Apps — Unified Digital Construction Ecosystem" },
      { name: "description", content: "Ten enterprise super apps on one AI-powered data platform: Projects, BIM, Procurement, Contracts, Site, Assets, Finance, ESG, Academy and Marketplace." },
      { property: "og:title", content: "ETCONX Super Apps" },
      { property: "og:description", content: "One platform. Ten super apps. Unified construction intelligence." },
    ],
  }),
  component: AppsHub,
});

function AppsHub() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/40">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary"><Cpu className="h-4 w-4 text-primary-foreground" /></div>
            <span className="font-display font-bold">ETCONX<span className="text-gradient">.AI</span></span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link to="/auth" className="hidden text-sm text-muted-foreground hover:text-foreground sm:inline">Sign in</Link>
            <Link to="/demo" className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-gold hover:opacity-90">Request demo</Link>
          </nav>
        </div>
      </header>

      <section className="border-b border-border bg-gradient-to-b from-card/40 to-background">
        <div className="mx-auto max-w-7xl px-6 py-16 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" /> Unified enterprise data architecture
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold sm:text-5xl">ETCONX Super Apps</h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Ten specialized super apps operating on one intelligent data platform. Actions in one app
            automatically synchronize across the ecosystem — projects, BIM, procurement, contracts, site,
            assets, finance, ESG, academy and marketplace.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SUPER_APPS.map((app) => (
            <Link
              key={app.slug}
              to="/apps/$slug"
              params={{ slug: app.slug }}
              className={`group relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br ${app.accent} p-6 transition hover:border-primary/60 hover:shadow-gold`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-background/80 backdrop-blur">
                  <app.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold">{app.name}</h3>
                  <p className="text-xs text-muted-foreground">{app.tagline}</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                {app.modules.length} modules · {app.aiFunctions.length} AI functions
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {app.modules.slice(0, 4).map((m) => (
                  <span key={m} className="rounded-full bg-background/60 px-2 py-0.5 text-[11px] text-muted-foreground">{m}</span>
                ))}
                {app.modules.length > 4 && (
                  <span className="rounded-full bg-background/60 px-2 py-0.5 text-[11px] text-muted-foreground">+{app.modules.length - 4} more</span>
                )}
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary opacity-0 transition group-hover:opacity-100">
                Open app <ArrowRight className="h-4 w-4" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-card/30">
        <div className="mx-auto max-w-7xl px-6 py-12 text-center">
          <h2 className="font-display text-2xl font-semibold">Sign in to access the workspace</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
            Each super app is available inside your ETCONX workspace with role-based access, AI copilot and real-time sync.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/auth" className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-gold hover:opacity-90">Sign in</Link>
            <Link to="/demo" className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-semibold hover:bg-accent">Request demo</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

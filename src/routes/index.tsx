import { createFileRoute, Link } from "@tanstack/react-router";
import heroImg from "@/assets/hero-etconx.jpg";
import {
  Building2, Boxes, ShoppingCart, FileSignature, HardHat, Sparkles,
  Wrench, Banknote, Leaf, Landmark, ArrowRight, CheckCircle2,
  Cpu, ShieldCheck, Globe2, BarChart3, GraduationCap, Store,
} from "lucide-react";

const signInClass = "hidden text-sm text-muted-foreground hover:text-foreground sm:inline";
const ctaButtonClass = "inline-flex items-center gap-1.5 rounded-lg bg-gradient-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-gold transition hover:opacity-90";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ETCONX.AI — Africa's Intelligent Digital Construction Ecosystem" },
      { name: "description", content: "The digital operating system for construction. AI, BIM, procurement, contracts, site intelligence, ESG and finance — unified for governments, contractors and consultants." },
      { property: "og:title", content: "ETCONX.AI — Digital Construction Ecosystem" },
      { property: "og:description", content: "Africa's intelligent digital backbone for infrastructure delivery." },
    ],
  }),
  component: Index,
});

const modules = [
  { icon: Building2, title: "Digital Project Delivery", desc: "End-to-end lifecycle: WBS, scheduling, budgets, progress, delay analysis and portfolio reporting." },
  { icon: Boxes, title: "BIM Collaboration Hub", desc: "ISO 19650 CDE, model viewer, clash detection, 4D scheduling, 5D cost and digital twin integration." },
  { icon: ShoppingCart, title: "Procurement Marketplace", desc: "RFI, RFQ, e-bidding, vendor verification, contract awards and procurement analytics." },
  { icon: FileSignature, title: "Contract Administration", desc: "Repository, variations, claims, payment certification, digital approvals and performance tracking." },
  { icon: HardHat, title: "Construction Site Intelligence", desc: "Daily reports, QA/HSE inspections, drone data, mobile field reporting and incident management." },
  { icon: Sparkles, title: "ETCONX AI Assistant", desc: "Risk and delay prediction, cost forecasting, contract analysis, smart search and engineering support." },
  { icon: Wrench, title: "Infrastructure Asset Management", desc: "Asset registry, maintenance planning, facility management and lifecycle cost analytics." },
  { icon: Banknote, title: "Digital Construction Finance", desc: "Budgeting, cash flow, payments, forecasting, funding and infrastructure finance analytics." },
  { icon: Leaf, title: "Sustainability & ESG Center", desc: "Carbon tracking, energy monitoring, ESG reporting, SDG alignment and compliance." },
  { icon: Landmark, title: "Government Infrastructure Portal", desc: "Public project registry, monitoring, digital approvals and procurement transparency." },
];

const superApps = [
  { name: "ETCONX Projects", slug: "projects", icon: Building2 },
  { name: "ETCONX BIM", slug: "bim", icon: Boxes },
  { name: "ETCONX Procurement", slug: "procurement", icon: ShoppingCart },
  { name: "ETCONX Contracts", slug: "contracts", icon: FileSignature },
  { name: "ETCONX Site", slug: "site", icon: HardHat },
  { name: "ETCONX Assets", slug: "assets", icon: Wrench },
  { name: "ETCONX Finance", slug: "finance", icon: Banknote },
  { name: "ETCONX ESG", slug: "esg", icon: Leaf },
  { name: "ETCONX Academy", slug: "academy", icon: GraduationCap },
  { name: "ETCONX Marketplace", slug: "marketplace", icon: Store },
];


const tiers = [
  { name: "Starter", price: "Free", features: ["1 project", "Up to 5 users", "Core BIM viewer", "Community support"], cta: "Get started" },
  { name: "Professional", price: "$249", per: "/mo", features: ["Unlimited projects", "Full BIM + CDE", "Procurement & contracts", "AI assistant (standard)"], cta: "Start trial", featured: true },
  { name: "Enterprise", price: "Custom", features: ["SSO & advanced RBAC", "Digital twin & 5D BIM", "Premium AI analytics", "Dedicated success team"], cta: "Talk to sales" },
  { name: "Government", price: "Custom", features: ["National infrastructure portal", "Procurement transparency", "Compliance & audit suite", "On-prem / sovereign cloud"], cta: "Request brief" },
];

const customers = [
  "Government Ministries", "Infrastructure Authorities", "Municipalities", "Contractors",
  "Consultants", "Architects & Engineers", "Developers", "Suppliers",
  "Universities", "Development Banks", "NGOs", "Asset Owners",
];

function Index() {
  return (
    <div className="min-h-screen">
      <Nav />
      <Hero />
      <Stats />
      <Modules />
      <SuperApps />
      <AIShowcase />
      <Pricing />
      <Customers />
      <Vision />
      <CTA />
      <Footer />
    </div>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-50 glass">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary shadow-glow">
            <Cpu className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight">
            ETCONX<span className="text-gradient">.AI</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          <a href="#modules" className="hover:text-foreground transition-colors">Platform</a>
          <a href="#apps" className="hover:text-foreground transition-colors">Super Apps</a>
          <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
          <a href="#vision" className="hover:text-foreground transition-colors">Vision</a>
        </nav>
        <div className="flex items-center gap-3">
          <Link to="/auth" className={signInClass}>Sign in</Link>
          <Link to="/auth?mode=signup" className={ctaButtonClass}>
            Sign up <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/40 to-background" aria-hidden />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-32">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
            Africa's Digital Construction Operating System
          </div>
          <h1 className="mt-6 font-display text-5xl font-bold leading-[1.05] tracking-tight md:text-6xl lg:text-7xl">
            Build the future of <span className="text-gradient">infrastructure</span>, intelligently.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            ETCONX.AI unites governments, contractors, consultants and suppliers on a single
            AI-powered platform — BIM, procurement, contracts, site intelligence, ESG and
            finance, across the entire project lifecycle.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/demo" className="inline-flex items-center gap-2 rounded-lg bg-gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-gold transition hover:opacity-90">
              Request a demo <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#modules" className="inline-flex items-center gap-2 rounded-lg border border-border bg-card/50 px-6 py-3 text-sm font-semibold text-foreground hover:bg-card">
              Explore the platform
            </a>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-6 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-primary" /> ISO 19650 compliant</span>
            <span className="inline-flex items-center gap-1.5"><Globe2 className="h-4 w-4 text-primary" /> Built for Africa & emerging markets</span>
            <span className="inline-flex items-center gap-1.5"><Sparkles className="h-4 w-4 text-gold" /> AI native</span>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-4 rounded-3xl bg-gradient-primary opacity-30 blur-3xl" aria-hidden />
          <img
            src={typeof heroImg === "string" ? heroImg : (heroImg as { src: string }).src}
            alt="Smart African city with BIM wireframe overlays and construction cranes at sunset"
            width={1920}
            height={1080}
            className="relative rounded-2xl border border-border shadow-elegant"
          />
        </div>
      </div>
    </section>
  );
}

function Stats() {
  const items = [
    { v: "10+", l: "Integrated platform modules" },
    { v: "1", l: "Unified operating system" },
    { v: "ISO 19650", l: "BIM standard compliance" },
    { v: "54", l: "African markets in vision" },
  ];
  return (
    <section className="border-y border-border bg-card/30">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 py-12 md:grid-cols-4">
        {items.map((i) => (
          <div key={i.l}>
            <div className="font-display text-3xl font-bold text-gradient md:text-4xl">{i.v}</div>
            <div className="mt-1 text-sm text-muted-foreground">{i.l}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Modules() {
  return (
    <section id="modules" className="mx-auto max-w-7xl px-6 py-24">
      <SectionHeading
        eyebrow="Core Platform Modules"
        title="One platform. The entire construction lifecycle."
        sub="From the first feasibility study to operations & maintenance — every workflow, every stakeholder, one intelligent system."
      />
      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((m, i) => (
          <div key={m.title} className="group relative overflow-hidden rounded-2xl border border-border bg-gradient-card p-6 transition hover:border-primary/40 hover:shadow-glow">
            <div className="absolute right-4 top-4 font-display text-xs text-muted-foreground/60">0{i + 1}</div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
              <m.icon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold">{m.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{m.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function SuperApps() {
  return (
    <section id="apps" className="relative border-y border-border bg-card/30 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="ETCONX Super Apps"
          title="Specialised apps. Shared intelligence."
          sub="Every super app plugs into the same data layer, so insights flow from the site to the boardroom instantly."
        />
        <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-5">
          {superApps.map((a) => (
            <Link
              key={a.name}
              to="/apps/$slug"
              params={{ slug: a.slug }}
              className="glass flex flex-col items-center gap-3 rounded-2xl p-6 text-center transition hover:-translate-y-1 hover:shadow-gold"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground">
                <a.icon className="h-6 w-6" />
              </div>
              <div className="text-sm font-semibold">{a.name}</div>
            </Link>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <Link to="/apps" className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card/60 px-5 py-2.5 text-sm font-semibold hover:bg-accent">
            Explore all super apps <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}


function AIShowcase() {
  const items = [
    "Risk & delay prediction across portfolios",
    "Automated cost forecasting and earned-value insights",
    "Contract clause analysis and claim risk scoring",
    "Conversational document search across the CDE",
    "Smart recommendations for procurement & scheduling",
    "Generative reporting for boards and regulators",
  ];
  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
            <Sparkles className="h-3.5 w-3.5" /> ETCONX AI
          </div>
          <h2 className="mt-4 font-display text-4xl font-bold leading-tight md:text-5xl">
            A construction-native <span className="text-gradient">AI engine</span> trained for delivery.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Purpose-built models understand BIM, contracts, schedules and site data — augmenting
            every team from project planners to ministers.
          </p>
          <ul className="mt-8 grid gap-3">
            {items.map((i) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-primary" />
                <span className="text-foreground/90">{i}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative">
          <div className="absolute -inset-6 rounded-3xl bg-gradient-primary opacity-20 blur-3xl" aria-hidden />
          <div className="relative space-y-3 rounded-2xl border border-border bg-card/80 p-6 shadow-elegant">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary"><Sparkles className="h-4 w-4 text-primary-foreground" /></div>
              <div className="text-sm font-semibold">ETCONX Copilot</div>
              <div className="ml-auto text-xs text-muted-foreground">Live</div>
            </div>
            <Bubble role="user">Forecast cost overrun risk on the Lagos Coastal Highway package 3.</Bubble>
            <Bubble role="ai">
              Package 3 shows a <b className="text-gold">14.2% overrun probability</b> in Q3.
              Top drivers: bitumen price volatility, 11-day schedule slip on subgrade works, and 3 open RFIs above SLA.
              Recommended actions: lock supplier contract, re-baseline schedule, escalate RFIs to consultant.
            </Bubble>
            <Bubble role="user">Summarise variation orders above $50k this month.</Bubble>
            <Bubble role="ai">7 VOs totalling <b className="text-primary">$2.41M</b>. 4 require client approval. Drafting executive memo…</Bubble>
          </div>
        </div>
      </div>
    </section>
  );
}

function Bubble({ role, children }: { role: "user" | "ai"; children: React.ReactNode }) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
        isUser ? "bg-primary/15 text-foreground border border-primary/30" : "bg-secondary text-foreground border border-border"
      }`}>{children}</div>
    </div>
  );
}

function Pricing() {
  return (
    <section id="pricing" className="border-y border-border bg-card/30 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          eyebrow="Revenue Model"
          title="Flexible plans for teams, enterprises and governments."
          sub="From single contractors to national infrastructure programmes."
        />
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {tiers.map((t) => (
            <div key={t.name} className={`relative rounded-2xl border p-6 ${
              t.featured ? "border-primary/60 bg-gradient-card shadow-glow" : "border-border bg-card/60"
            }`}>
              {t.featured && (
                <div className="absolute -top-3 left-6 rounded-full bg-gradient-primary px-3 py-0.5 text-xs font-semibold text-primary-foreground">Most popular</div>
              )}
              <div className="font-display text-lg font-semibold">{t.name}</div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="font-display text-4xl font-bold">{t.price}</span>
                {t.per && <span className="text-sm text-muted-foreground">{t.per}</span>}
              </div>
              <ul className="mt-6 space-y-2 text-sm">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-primary" />
                    <span className="text-foreground/90">{f}</span>
                  </li>
                ))}
              </ul>
              <Link to="/demo" className={`mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                t.featured ? "bg-gradient-primary text-primary-foreground hover:opacity-90" : "border border-border bg-secondary text-foreground hover:bg-accent"
              }`}>
                {t.cta}
              </Link>
            </div>
          ))}
        </div>
        <div className="mt-10 grid gap-4 text-sm text-muted-foreground md:grid-cols-3">
          <Note icon={Store} title="Marketplace fees" body="Transaction-based revenue on supplier and procurement services." />
          <Note icon={GraduationCap} title="Training & certification" body="BIM, Digital Construction and ETCONX Professional certifications." />
          <Note icon={BarChart3} title="AI premium services" body="Predictive analytics, digital twin operations and advanced reporting." />
        </div>
      </div>
    </section>
  );
}

function Note({ icon: Icon, title, body }: { icon: typeof Store; title: string; body: string }) {
  return (
    <div className="glass rounded-xl p-5">
      <div className="flex items-center gap-2 text-foreground">
        <Icon className="h-4 w-4 text-gold" /><span className="font-semibold">{title}</span>
      </div>
      <p className="mt-1.5">{body}</p>
    </div>
  );
}

function Customers() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <SectionHeading eyebrow="Built for every stakeholder" title="One ecosystem, the whole industry." />
      <div className="mt-12 flex flex-wrap justify-center gap-3">
        {customers.map((c) => (
          <span key={c} className="rounded-full border border-border bg-card/70 px-4 py-2 text-sm text-foreground/90 hover:border-primary/50 transition">
            {c}
          </span>
        ))}
      </div>
    </section>
  );
}

function Vision() {
  return (
    <section id="vision" className="relative overflow-hidden border-y border-border bg-card/30 py-24">
      <div className="absolute inset-0 grid-bg opacity-30" aria-hidden />
      <div className="relative mx-auto max-w-4xl px-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
          Long-Term Vision
        </div>
        <h2 className="mt-5 font-display text-4xl font-bold leading-tight md:text-5xl">
          Africa's digital backbone for <span className="text-gradient">construction & infrastructure</span>.
        </h2>
        <p className="mt-5 text-lg text-muted-foreground">
          By integrating AI, BIM, procurement, project management, digital governance, sustainability
          and asset operations into one platform, ETCONX.AI will enable smarter, faster, more
          transparent and more sustainable infrastructure delivery across Africa and emerging
          markets worldwide.
        </p>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section id="cta" className="mx-auto max-w-7xl px-6 py-24">
      <div className="relative overflow-hidden rounded-3xl border border-primary/30 bg-gradient-card p-10 shadow-elegant md:p-16">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gradient-primary opacity-30 blur-3xl" aria-hidden />
        <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-gold/30 opacity-30 blur-3xl" aria-hidden />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="font-display text-3xl font-bold leading-tight md:text-4xl">
              Ready to digitise your next project — or your nation's infrastructure?
            </h2>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              Join the ETCONX.AI early access programme and bring your projects, teams and supply chain onto one intelligent platform.
            </p>
          </div>
          <div className="grid gap-3">
            <Link to="/demo" className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-gold transition hover:opacity-90">
              Request a demo <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/auth" className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background/80 px-6 py-3 text-sm font-semibold text-foreground hover:bg-accent">
              Sign in to ETCONX
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary"><Cpu className="h-5 w-5 text-primary-foreground" /></div>
            <span className="font-display text-xl font-bold">ETCONX<span className="text-gradient">.AI</span></span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Africa's intelligent digital construction ecosystem.</p>
        </div>
        <FooterCol title="Platform" items={["Project Delivery", "BIM Hub", "Procurement", "Contracts", "Site Intelligence"]} />
        <FooterCol title="Solutions" items={["Governments", "Contractors", "Consultants", "Suppliers", "Developers"]} />
        <FooterCol title="Company" items={["About", "ETCONX Academy", "Partners", "Contact", "Careers"]} />
      </div>
      <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} ETCONX.AI — Building Africa's digital infrastructure backbone.
      </div>
    </footer>
  );
}

function FooterCol({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <div className="font-display text-sm font-semibold text-foreground">{title}</div>
      <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
        {items.map((i) => (<li key={i}><a href="#" className="hover:text-foreground transition-colors">{i}</a></li>))}
      </ul>
    </div>
  );
}

function SectionHeading({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <div className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</div>
      <h2 className="mt-3 font-display text-4xl font-bold leading-tight md:text-5xl">{title}</h2>
      {sub && <p className="mt-4 text-muted-foreground">{sub}</p>}
    </div>
  );
}

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, Cpu } from "lucide-react";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Request a demo · ETCONX.AI" },
      { name: "description", content: "Book a personalized demo of the ETCONX.AI digital construction platform for your organization." },
    ],
  }),
  component: DemoPage,
});

const MODULES = [
  "Digital Project Delivery", "BIM Collaboration Hub", "Procurement Marketplace",
  "Contract Administration", "Construction Site Intelligence", "ETCONX AI Assistant",
  "Infrastructure Asset Management", "Digital Construction Finance",
  "Sustainability & ESG Center", "Government Infrastructure Portal",
];

const ORG_TYPES = ["Government Agency", "Contractor", "Consultant / A&E", "Developer", "Supplier", "Academic / Research", "NGO", "Other"];
const EMPLOYEE_RANGES = ["1–10", "11–50", "51–200", "201–1000", "1000+"];

const schema = z.object({
  full_name: z.string().trim().min(2).max(100),
  organization_name: z.string().trim().min(2).max(200),
  job_title: z.string().trim().max(100).optional().or(z.literal("")),
  country: z.string().trim().max(100).optional().or(z.literal("")),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  organization_type: z.string().max(100).optional().or(z.literal("")),
  employees_range: z.string().max(40).optional().or(z.literal("")),
  preferred_demo_date: z.string().optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
});

function DemoPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [modules, setModules] = useState<string[]>([]);
  const [form, setForm] = useState({
    full_name: "", organization_name: "", job_title: "", country: "",
    email: "", phone: "", organization_type: "", employees_range: "",
    preferred_demo_date: "", message: "",
  });

  function update<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function toggleModule(m: string) {
    setModules((prev) => prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 250));
    setSubmitting(false);
    setDone(true);
    toast.success("Demo request submitted (Demo mode)");
  }

  if (done) {
    return (
      <div className="min-h-screen bg-background grid-bg">
        <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/15">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>
          <h1 className="mt-6 font-display text-3xl font-bold">Thank you!</h1>
          <p className="mt-3 text-muted-foreground">
            Your demo request has been received. An ETCONX.AI specialist will reach out within 1 business day to confirm your session.
          </p>
          <div className="mt-8 flex gap-3">
            <Link to="/" className="rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-semibold hover:bg-accent">Back home</Link>
            <Link to="/auth" className="rounded-lg bg-gradient-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-gold hover:opacity-90">Sign in</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/40">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary"><Cpu className="h-4 w-4 text-primary-foreground" /></div>
            <span className="font-display font-bold">ETCONX<span className="text-gradient">.AI</span></span>
          </Link>
          <button onClick={() => navigate({ to: "/" })} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="font-display text-4xl font-bold">Request a demo</h1>
        <p className="mt-3 text-muted-foreground">
          Tell us about your organization and what you'd like to see. We'll tailor the demo to your priorities and modules of interest.
        </p>

        <form onSubmit={handleSubmit} className="mt-10 space-y-6 rounded-2xl border border-border bg-card/60 p-6 md:p-8 shadow-elegant">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Full name *" value={form.full_name} onChange={(v) => update("full_name", v)} required />
            <Field label="Organization *" value={form.organization_name} onChange={(v) => update("organization_name", v)} required />
            <Field label="Job title" value={form.job_title} onChange={(v) => update("job_title", v)} />
            <Field label="Country" value={form.country} onChange={(v) => update("country", v)} />
            <Field label="Work email *" type="email" value={form.email} onChange={(v) => update("email", v)} required />
            <Field label="Phone number" value={form.phone} onChange={(v) => update("phone", v)} />
            <Select label="Organization type" value={form.organization_type} onChange={(v) => update("organization_type", v)} options={ORG_TYPES} />
            <Select label="Number of employees" value={form.employees_range} onChange={(v) => update("employees_range", v)} options={EMPLOYEE_RANGES} />
            <Field label="Preferred demo date" type="date" value={form.preferred_demo_date} onChange={(v) => update("preferred_demo_date", v)} />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Interested modules</label>
            <div className="grid gap-2 sm:grid-cols-2">
              {MODULES.map((m) => (
                <label key={m} className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-sm hover:border-primary/50">
                  <input type="checkbox" checked={modules.includes(m)} onChange={() => toggleModule(m)} className="rounded border-border" />
                  {m}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Message</label>
            <textarea
              value={form.message}
              onChange={(e) => update("message", e.target.value)}
              rows={4}
              maxLength={2000}
              placeholder="Tell us about your project, goals, or specific questions…"
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-gold transition hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Submitting…" : "Request demo"}
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, type = "text", value, onChange, required }: { label: string; type?: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
      />
    </div>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
      >
        <option value="">Select…</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

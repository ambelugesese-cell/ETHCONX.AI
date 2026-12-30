import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { useAuth, dashboardPathForRole, notifyAuthChanged, type AppRole } from "@/hooks/use-auth";
import { Cpu, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in · ETCONX.AI" },
      { name: "description", content: "Sign in or create your ETCONX.AI account to access Africa's intelligent digital construction ecosystem." },
    ],
  }),
  component: AuthPage,
});

type Mode = "signin" | "signup" | "reset";

const ROLES: { value: AppRole; label: string }[] = [
  { value: "client", label: "Client / Project Owner" },
  { value: "contractor", label: "Contractor" },
  { value: "consultant", label: "Consultant" },
  { value: "government_agency", label: "Government Agency" },
  { value: "researcher", label: "Researcher" },
  { value: "student", label: "Student" },
];

const signupSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  organization: z.string().trim().max(200).optional().or(z.literal("")),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(72),
  role: z.enum(["client", "contractor", "consultant", "government_agency", "researcher", "student"]),
});

function AuthPage() {
  const navigate = useNavigate();
  const { user, role, loading } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");

  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get("mode");
    if (m === "signup" || m === "reset") {
      setMode(m);
    }
  }, []);
  const [signupSent, setSignupSent] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [organization, setOrganization] = useState("");
  const [signupRole, setSignupRole] = useState<AppRole>("client");
  const [otp, setOtp] = useState("");
  const [remember, setRemember] = useState(true);

  useEffect(() => {
    if (!loading && user && role) {
      navigate({ to: dashboardPathForRole(role) as never });
    }
  }, [user, role, loading, navigate]);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 403 && data.needsVerification) {
          setMode("signup");
          setSignupSent(true);
          toast.error(data.error);
          return;
        }
        toast.error(data.error || "Failed to sign in");
        return;
      }
      notifyAuthChanged();
      toast.success("Welcome back");
      navigate({ to: dashboardPathForRole(data.role) as never });
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    const parsed = signupSchema.safeParse({ fullName, organization, email, password, role: signupRole });
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to create account");
        return;
      }
      setSignupSent(true);
      toast.success("Verification code sent to your email.");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (otp.trim().length !== 6) return toast.error("Enter the 6-digit verification code");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim().toLowerCase(), otp: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Invalid verification code");
        return;
      }
      notifyAuthChanged();
      toast.success("Email verified — welcome to ETCONX.AI");
      navigate({ to: dashboardPathForRole(data.role) as never });
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function resendConfirmation() {
    try {
      const res = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      if (!res.ok) return toast.error("Failed to resend code");
      toast.success("A new 6-digit code has been sent to your email.");
    } catch {
      toast.error("Network error. Please try again.");
    }
  }

  async function handleReset(e?: React.FormEvent) {
    e?.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!z.string().email().safeParse(cleanEmail).success) return toast.error("Enter a valid email address");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, origin: window.location.origin }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to send reset link");
        return;
      }
      setEmail(cleanEmail);
      setResetSent(true);
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }



  return (
    <div className="min-h-screen bg-background grid-bg">
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
        <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to ETCONX.AI
        </Link>
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary">
            <Cpu className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-bold">ETCONX<span className="text-gradient">.AI</span></span>
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold">
          {mode === "signin" && "Welcome back"}
          {mode === "signup" && "Create your account"}
          {mode === "reset" && "Reset your password"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {mode === "signin" && "Sign in to access your ETCONX workspace."}
          {mode === "signup" && "Join the digital construction ecosystem."}
          {mode === "reset" && "We'll email you a secure reset link."}
        </p>

        <div className="mt-8 rounded-2xl border border-border bg-card/60 p-6 shadow-elegant">

          {mode === "signin" && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <Field label="Email" type="email" value={email} onChange={setEmail} required />
              <Field label="Password" type="password" value={password} onChange={setPassword} required />
              <div className="flex items-center justify-between text-sm">
                <label className="inline-flex items-center gap-2 text-muted-foreground">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="rounded border-border" />
                  Remember me
                </label>
                <button type="button" onClick={() => setMode("reset")} className="text-primary hover:underline">Forgot password?</button>
              </div>
              <SubmitButton submitting={submitting}>Sign in</SubmitButton>
              <p className="text-center text-sm text-muted-foreground">
                New to ETCONX? <button type="button" onClick={() => setMode("signup")} className="text-primary hover:underline">Create an account</button>
              </p>
            </form>
          )}

          {mode === "signup" && !signupSent && (
            <form onSubmit={handleSignUp} className="space-y-4">
              <Field label="Full name" value={fullName} onChange={setFullName} required />
              <Field label="Organization" value={organization} onChange={setOrganization} />
              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">I am a</label>
                <select
                  value={signupRole}
                  onChange={(e) => setSignupRole(e.target.value as AppRole)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary"
                >
                  {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>
              <Field label="Email" type="email" value={email} onChange={setEmail} required />
              <Field label="Password (min 8 chars)" type="password" value={password} onChange={setPassword} required />
              <SubmitButton submitting={submitting}>Create account</SubmitButton>
              <p className="text-center text-sm text-muted-foreground">
                Already have an account? <button type="button" onClick={() => setMode("signin")} className="text-primary hover:underline">Sign in</button>
              </p>
            </form>
          )}

          {mode === "signup" && signupSent && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary">✓</div>
                <h2 className="font-display text-xl font-bold">Verify your email</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Enter the 6-digit OTP sent to <span className="font-medium text-foreground">{email}</span>.
                </p>
              </div>
              <Field label="6-digit OTP code" value={otp} onChange={setOtp} required />
              <SubmitButton submitting={submitting}>Verify &amp; continue</SubmitButton>
              <div className="flex items-center justify-between text-sm">
                <button type="button" onClick={resendConfirmation} className="text-primary hover:underline">Resend code</button>
                <button type="button" onClick={() => { setSignupSent(false); setMode("signin"); }} className="text-muted-foreground hover:text-foreground">Back to sign in</button>
              </div>
            </form>
          )}

          {mode === "reset" && !resetSent && (
            <form onSubmit={handleReset} className="space-y-4">
              <Field label="Email" type="email" value={email} onChange={setEmail} required />
              <SubmitButton submitting={submitting}>Send reset link</SubmitButton>
              <p className="text-center text-sm">
                <button type="button" onClick={() => setMode("signin")} className="text-primary hover:underline">Back to sign in</button>
              </p>
            </form>
          )}

          {mode === "reset" && resetSent && (
            <div className="space-y-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary">✓</div>
              <h2 className="font-display text-xl font-bold">Check your email</h2>
              <p className="text-sm text-muted-foreground">
                If an account exists for <span className="font-medium text-foreground">{email}</span>, we've sent a secure reset link. It expires shortly — open it on this device.
              </p>
              <button type="button" onClick={() => handleReset()} disabled={submitting} className="text-sm text-primary hover:underline disabled:opacity-50">
                Resend reset link
              </button>
              <p className="text-center text-sm">
                <button type="button" onClick={() => { setResetSent(false); setMode("signin"); }} className="text-primary hover:underline">Back to sign in</button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, type = "text", value, onChange, required }: { label: string; type?: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-foreground">{label}</label>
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

function SubmitButton({ submitting, children }: { submitting: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={submitting}
      className="w-full rounded-lg bg-gradient-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-gold transition hover:opacity-90 disabled:opacity-50"
    >
      {submitting ? "Please wait…" : children}
    </button>
  );
}

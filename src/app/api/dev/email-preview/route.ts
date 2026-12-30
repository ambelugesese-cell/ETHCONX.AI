import { NextResponse } from "next/server";
import {
  signupVerificationEmail,
  otpResendEmail,
  welcomeEmail,
  passwordResetEmail,
  passwordChangedEmail,
  emailChangedEmail,
  securityAlertEmail,
  type EmailTemplateResult,
} from "@/lib/email-templates";

export async function GET(req: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { searchParams } = new URL(req.url);
  const template = searchParams.get("template") || "signup";
  const format = searchParams.get("format") || "html";

  const templates: Record<string, () => EmailTemplateResult> = {
    signup: () =>
      signupVerificationEmail({
        fullName: "Amara Okafor-Nwosu",
        otp: "482910",
        expiresMinutes: 15,
      }),
    resend: () =>
      otpResendEmail({
        fullName: "Amara Okafor-Nwosu",
        otp: "739204",
        expiresMinutes: 15,
      }),
    welcome: () =>
      welcomeEmail({
        fullName: "Amara Okafor-Nwosu",
        dashboardUrl: "https://etconx.ai/dashboard",
      }),
    reset: () =>
      passwordResetEmail({
        fullName: "Amara Okafor-Nwosu",
        otp: "519283",
        resetUrl: "https://etconx.ai/reset-password?email=amara%40example.com&token=519283",
        expiresMinutes: 15,
      }),
    "password-changed": () =>
      passwordChangedEmail({
        fullName: "Amara Okafor-Nwosu",
      }),
    "email-changed": () =>
      emailChangedEmail({
        fullName: "Amara Okafor-Nwosu",
        newEmail: "amara.new@etconx.ai",
      }),
    "security-alert": () =>
      securityAlertEmail({
        fullName: "Amara Okafor-Nwosu",
        eventTitle: "New sign-in from unrecognized device",
        eventDetails: "A sign-in to your ETCONX.AI account occurred from Chrome on Windows.",
      }),
  };

  const factory = templates[template] ?? templates.signup;
  const result = factory();

  if (format === "text") {
    return new NextResponse(result.text, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return new NextResponse(result.html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

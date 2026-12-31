import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, userRoles } from "@/db/schema";
import { sendEmail } from "@/lib/email/brevo";
import { welcomeEmail } from "@/lib/email-templates";
import {
  signSessionToken,
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
} from "@/lib/auth-server";

const verifySchema = z.object({
  email: z.string().trim().email(),
  otp: z.string().trim().length(6),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid 6-digit verification code." }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    if (user.emailVerified) {
      return NextResponse.json({ error: "Email is already verified. Please sign in." }, { status: 400 });
    }

    if (!user.emailOtp || user.emailOtp !== parsed.data.otp) {
      return NextResponse.json({ error: "Invalid verification code." }, { status: 400 });
    }

    if (!user.emailOtpExpiresAt || user.emailOtpExpiresAt.getTime() < Date.now()) {
      return NextResponse.json({ error: "Verification code has expired. Please request a new one." }, { status: 400 });
    }

    await db
      .update(users)
      .set({
        emailVerified: true,
        emailOtp: null,
        emailOtpExpiresAt: null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id));

    const [roleRow] = await db
      .select({ role: userRoles.role })
      .from(userRoles)
      .where(eq(userRoles.userId, user.id))
      .limit(1);

    const role = roleRow?.role ?? "client";

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      organization: user.organization,
      role,
    });

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://etconx.ai";
    const welcome = welcomeEmail({
      fullName: user.fullName,
      dashboardUrl: `${baseUrl}/dashboard`,
    });
    await sendEmail({
      to: { email: user.email, name: user.fullName },
      subject: welcome.subject,
      htmlContent: welcome.html,
      textContent: welcome.text,
    }).catch((err) => {
      console.warn("[API /auth/verify-otp] Welcome email failed:", err instanceof Error ? err.message : "Unknown");
    });

    const res = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        user_metadata: {
          full_name: user.fullName,
          organization: user.organization,
          role,
        },
      },
      role,
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions());
    return res;
  } catch (err: any) {
    console.error("[API /auth/verify-otp]", err);
    return NextResponse.json({ error: err?.message || "Failed to verify OTP" }, { status: 500 });
  }
}

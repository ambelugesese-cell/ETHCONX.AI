import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { sendEmail } from "@/lib/email/brevo";
import { otpResendEmail } from "@/lib/email-templates";

const resendSchema = z.object({
  email: z.string().trim().email(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = resendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (!user || user.emailVerified) {
      return NextResponse.json({ ok: true });
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await db
      .update(users)
      .set({
        emailOtp: otp,
        emailOtpExpiresAt: expiresAt,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id));

    const tpl = otpResendEmail({
      fullName: user.fullName,
      otp,
      expiresMinutes: 15,
    });

    await sendEmail({
      to: { email, name: user.fullName },
      subject: tpl.subject,
      htmlContent: tpl.html,
      textContent: tpl.text,
    });

    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    console.error("[API /auth/resend-otp]", {
      message: err instanceof Error ? err.message : "Unknown error",
    });
    return NextResponse.json(
      { error: "Unable to send verification email right now. Please try again shortly." },
      { status: 500 },
    );
  }
}

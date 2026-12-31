import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, userRoles } from "@/db/schema";
import { hashPassword } from "@/lib/auth-server";
import { sendEmail } from "@/lib/email/brevo";
import { signupVerificationEmail } from "@/lib/email-templates";

const signupSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  organization: z.string().trim().max(200).optional().or(z.literal("")),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(72),
  role: z.enum(["client", "contractor", "consultant", "government_agency", "researcher", "student"]),
});

function generateOtp(): string {
  return crypto.randomInt(100000, 999999).toString();
}

export async function POST(req: Request) {
  let createdUserId: string | null = null;

  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const passwordHash = hashPassword(parsed.data.password);
    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    const [createdUser] = await db
      .insert(users)
      .values({
        email,
        passwordHash,
        fullName: parsed.data.fullName,
        organization: parsed.data.organization || null,
        emailVerified: false,
        emailOtp: otp,
        emailOtpExpiresAt: expiresAt,
      })
      .returning();

    createdUserId = createdUser.id;

    await db.insert(userRoles).values({
      userId: createdUser.id,
      role: parsed.data.role,
    });

    const tpl = signupVerificationEmail({
      fullName: parsed.data.fullName,
      otp,
      expiresMinutes: 15,
    });

    await sendEmail({
      to: { email, name: parsed.data.fullName },
      subject: tpl.subject,
      htmlContent: tpl.html,
      textContent: tpl.text,
    });

    return NextResponse.json({
      needsVerification: true,
      email,
    });
  } catch (err: unknown) {
    if (createdUserId) {
      await db.delete(users).where(eq(users.id, createdUserId)).catch(() => {});
    }
    const isEmailError = err instanceof Error && err.message === "Email delivery failed";
    console.error("[API /auth/signup]", {
      message: err instanceof Error ? err.message : "Unknown error",
    });
    return NextResponse.json(
      {
        error: isEmailError
          ? "Unable to send verification email right now. Please try again shortly."
          : "Failed to create account. Please try again.",
      },
      { status: 500 },
    );
  }
}

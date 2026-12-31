import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { hashPassword } from "@/lib/auth-server";
import { sendEmail } from "@/lib/email/brevo";
import { passwordChangedEmail } from "@/lib/email-templates";

const confirmSchema = z.object({
  email: z.string().trim().email(),
  token: z.string().trim().length(6),
  password: z.string().min(8).max(72),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = confirmSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (!user || !user.resetToken || user.resetToken !== parsed.data.token) {
      return NextResponse.json({ error: "Invalid or expired reset code." }, { status: 400 });
    }

    if (!user.resetTokenExpiresAt || user.resetTokenExpiresAt.getTime() < Date.now()) {
      return NextResponse.json({ error: "Reset code has expired. Please request a new one." }, { status: 400 });
    }

    const passwordHash = hashPassword(parsed.data.password);

    await db
      .update(users)
      .set({
        passwordHash,
        resetToken: null,
        resetTokenExpiresAt: null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id));

    const changed = passwordChangedEmail({ fullName: user.fullName });
    await sendEmail({
      to: { email: user.email, name: user.fullName },
      subject: changed.subject,
      htmlContent: changed.html,
      textContent: changed.text,
    }).catch((err) => {
      console.warn("[API /auth/confirm-reset-password] Notification email failed:", err instanceof Error ? err.message : "Unknown");
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("[API /auth/confirm-reset-password]", err);
    return NextResponse.json({ error: err?.message || "Failed to update password" }, { status: 500 });
  }
}

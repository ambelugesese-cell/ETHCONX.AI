import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, userRoles } from "@/db/schema";
import {
  verifyPassword,
  signSessionToken,
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
} from "@/lib/auth-server";

const signinSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = signinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid login credentials. Check your email or password." },
        { status: 401 },
      );
    }

    if (!user.emailVerified) {
      return NextResponse.json(
        {
          error: "Please verify your email with the 6-digit OTP sent to your inbox.",
          needsVerification: true,
          email: user.email,
        },
        { status: 403 },
      );
    }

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
    console.error("[API /auth/signin]", err);
    return NextResponse.json({ error: err?.message || "Failed to sign in" }, { status: 500 });
  }
}

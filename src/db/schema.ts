import { pgTable, uuid, text, timestamp, pgEnum, boolean } from "drizzle-orm/pg-core";

export const appRoleEnum = pgEnum("app_role", [
  "super_admin",
  "government_agency",
  "contractor",
  "consultant",
  "client",
  "researcher",
  "student",
]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name").notNull(),
  organization: text("organization"),
  emailVerified: boolean("email_verified").notNull().default(false),
  emailOtp: text("email_otp"),
  emailOtpExpiresAt: timestamp("email_otp_expires_at", { withTimezone: true }),
  resetToken: text("reset_token"),
  resetTokenExpiresAt: timestamp("reset_token_expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const userRoles = pgTable("user_roles", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  role: appRoleEnum("role").notNull().default("client"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

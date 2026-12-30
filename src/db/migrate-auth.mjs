import fs from "node:fs";
import postgres from "postgres";

const env = fs.readFileSync(".env", "utf8");
const match = env.match(/^DATABASE_URL=["']?([^"'\r\n]+)["']?/m);
if (!match) {
  console.error("DATABASE_URL not found in .env");
  process.exit(1);
}

const sql = postgres(match[1], { ssl: "require" });

try {
  await sql.unsafe(`
    DO $$ BEGIN
      CREATE TYPE app_role AS ENUM ('super_admin', 'government_agency', 'contractor', 'consultant', 'client', 'researcher', 'student');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE TABLE IF NOT EXISTS users (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email text NOT NULL UNIQUE,
      password_hash text NOT NULL,
      full_name text NOT NULL,
      organization text,
      email_verified boolean NOT NULL DEFAULT false,
      email_otp text,
      email_otp_expires_at timestamptz,
      reset_token text,
      reset_token_expires_at timestamptz,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );

    ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified boolean NOT NULL DEFAULT false;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS email_otp text;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS email_otp_expires_at timestamptz;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token text;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expires_at timestamptz;

    CREATE TABLE IF NOT EXISTS user_roles (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role app_role NOT NULL DEFAULT 'client',
      created_at timestamptz NOT NULL DEFAULT now()
    );
  `);
  console.log("Successfully updated users and user_roles in Neon without touching existing tables.");
} finally {
  await sql.end();
}

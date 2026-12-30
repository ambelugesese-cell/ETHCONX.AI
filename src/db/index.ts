import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.warn("[Neon DB] DATABASE_URL is not set. Database queries will fail until configured.");
}

const globalForDb = globalThis as unknown as {
  pgClient: ReturnType<typeof postgres> | undefined;
};

const client =
  globalForDb.pgClient ??
  postgres(connectionString || "postgres://localhost:5432/etconx", {
    ssl: connectionString?.includes("neon.tech") || process.env.NODE_ENV === "production" ? "require" : false,
    max: 10,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.pgClient = client;
}

export const db = drizzle(client, { schema });

import { demoDb } from "@/lib/demo-fn";

// Detached from Supabase: safe in-memory stub for demo mode.
export const supabaseAdmin = demoDb;

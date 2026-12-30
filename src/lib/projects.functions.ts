import { demoServerFn as createServerFn } from "./demo-fn";
const requireSupabaseAuth = undefined as any;
import { z } from "zod";

// Whitelist of project child tables we support generic CRUD for.
const CHILD_TABLES = [
  "schedule_tasks",
  "resources",
  "cost_items",
  "risks",
  "issues",
  "rfis",
  "change_orders",
  "daily_logs",
  "meetings",
  "meeting_actions",
  "project_documents",
  "quality_inspections",
  "ncrs",
  "safety_incidents",
  "safety_observations",
  "project_calendars",
  "resource_assignments",
  "weather_events",
  "project_milestones",
  "project_dependencies",
  "project_kpis",
] as const;
export type ChildTable = (typeof CHILD_TABLES)[number];


const childTableSchema = z.enum(CHILD_TABLES);

// Exported input types for forms
export type PortfolioInput = {
  id?: string;
  name: string;
  description?: string | null;
  region?: string | null;
  strategic_objective?: string | null;
  capital_allocation: number;
  currency: string;
  esg_score: number;
};

export type ProgramInput = {
  id?: string;
  portfolio_id?: string | null;
  name: string;
  description?: string | null;
  benefits_target?: string | null;
  benefits_realized?: string | null;
  governance_notes?: string | null;
  status: "planning" | "active" | "on_hold" | "completed" | "cancelled";
  health: "green" | "amber" | "red" | "unknown";
  start_date?: string | null;
  end_date?: string | null;
};

export type ProjectInput = {
  id?: string;
  program_id?: string | null;
  portfolio_id?: string | null;
  code?: string | null;
  name: string;
  description?: string | null;
  country: string;
  region?: string | null;
  city?: string | null;
  currency: string;
  delivery_method: "design_bid_build" | "design_build" | "epc" | "ppp" | "ipd" | "construction_management" | "other";
  contract_type?: string | null;
  client_name?: string | null;
  contractor_name?: string | null;
  budget: number;
  contingency: number;
  start_date?: string | null;
  end_date?: string | null;
  status: "planning" | "active" | "on_hold" | "completed" | "cancelled";
  health: "green" | "amber" | "red" | "unknown";
  progress_percent: number;
  esg_score: number;
};

// ============== PORTFOLIOS ==============
export const listPortfolios = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("portfolios")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const upsertPortfolio = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      id: z.string().uuid().optional(),
      name: z.string().min(1),
      description: z.string().optional().nullable(),
      region: z.string().optional().nullable(),
      strategic_objective: z.string().optional().nullable(),
      capital_allocation: z.coerce.number().default(0),
      currency: z.string().default("USD"),
      esg_score: z.coerce.number().default(0),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const payload = { ...data, owner_id: context.userId };
    const { data: row, error } = data.id
      ? await context.supabase.from("portfolios").update(payload).eq("id", data.id).select().single()
      : await context.supabase.from("portfolios").insert(payload).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deletePortfolio = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("portfolios").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ============== PROGRAMS ==============
export const listPrograms = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("programs")
      .select("*, portfolios(name)")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const upsertProgram = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      id: z.string().uuid().optional(),
      portfolio_id: z.string().uuid().optional().nullable(),
      name: z.string().min(1),
      description: z.string().optional().nullable(),
      benefits_target: z.string().optional().nullable(),
      benefits_realized: z.string().optional().nullable(),
      governance_notes: z.string().optional().nullable(),
      status: z.enum(["planning", "active", "on_hold", "completed", "cancelled"]).default("planning"),
      health: z.enum(["green", "amber", "red", "unknown"]).default("unknown"),
      start_date: z.string().optional().nullable(),
      end_date: z.string().optional().nullable(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const payload = { ...data, owner_id: context.userId };
    const { data: row, error } = data.id
      ? await context.supabase.from("programs").update(payload).eq("id", data.id).select().single()
      : await context.supabase.from("programs").insert(payload).select().single();
    if (error) throw new Error(error.message);
    return row;
  });

export const deleteProgram = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("programs").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ============== PROJECTS ==============
export const listProjects = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      country: z.string().optional(),
      status: z.string().optional(),
      portfolioId: z.string().uuid().optional(),
      programId: z.string().uuid().optional(),
    }).parse(d ?? {}),
  )
  .handler(async ({ data, context }) => {
    let q = context.supabase
      .from("projects")
      .select("*, programs(name), portfolios(name)")
      .order("created_at", { ascending: false });
    if (data.country) q = q.eq("country", data.country);
    if (data.status) q = q.eq("status", data.status as never);
    if (data.portfolioId) q = q.eq("portfolio_id", data.portfolioId);
    if (data.programId) q = q.eq("program_id", data.programId);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const getProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: project, error } = await context.supabase
      .from("projects")
      .select("*, programs(name), portfolios(name)")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!project) throw new Error("Project not found");
    return project;
  });

export const upsertProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      id: z.string().uuid().optional(),
      program_id: z.string().uuid().optional().nullable(),
      portfolio_id: z.string().uuid().optional().nullable(),
      code: z.string().optional().nullable(),
      name: z.string().min(1),
      description: z.string().optional().nullable(),
      country: z.string().default("Nigeria"),
      region: z.string().optional().nullable(),
      city: z.string().optional().nullable(),
      currency: z.string().default("USD"),
      delivery_method: z.enum([
        "design_bid_build","design_build","epc","ppp","ipd","construction_management","other",
      ]).default("design_bid_build"),
      contract_type: z.string().optional().nullable(),
      client_name: z.string().optional().nullable(),
      contractor_name: z.string().optional().nullable(),
      budget: z.coerce.number().default(0),
      contingency: z.coerce.number().default(0),
      start_date: z.string().optional().nullable(),
      end_date: z.string().optional().nullable(),
      status: z.enum(["planning","active","on_hold","completed","cancelled"]).default("planning"),
      health: z.enum(["green","amber","red","unknown"]).default("unknown"),
      progress_percent: z.coerce.number().min(0).max(100).default(0),
      esg_score: z.coerce.number().default(0),
      latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
      longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const payload = { ...data, owner_id: context.userId };
    const { data: row, error } = data.id
      ? await context.supabase.from("projects").update(payload).eq("id", data.id).select().single()
      : await context.supabase.from("projects").insert(payload).select().single();
    if (error) throw new Error(error.message);
    // Audit
    await context.supabase.from("project_audit_log").insert({
      project_id: row!.id,
      actor_id: context.userId,
      module: "projects",
      action: data.id ? "update" : "create",
      entity_id: row!.id,
      details: { name: row!.name },
    });
    return row;
  });

export const deleteProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("projects").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ============== GENERIC CHILD CRUD ==============
export const listChildren = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      table: childTableSchema,
      projectId: z.string().uuid(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from(data.table)
      .select("*")
      .eq("project_id", data.projectId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const upsertChild = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      table: childTableSchema,
      projectId: z.string().uuid(),
      id: z.string().uuid().optional(),
      values: z.record(z.string(), z.any()),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const payload: Record<string, unknown> = {
      ...data.values,
      project_id: data.projectId,
      created_by: context.userId,
    };
    // Strip empty strings to null
    for (const k of Object.keys(payload)) if (payload[k] === "") payload[k] = null;

    const { data: row, error } = data.id
      ? await context.supabase
          .from(data.table)
          .update(payload as never)
          .eq("id", data.id)
          .select()
          .single()
      : await context.supabase
          .from(data.table)
          .insert(payload as never)
          .select()
          .single();
    if (error) throw new Error(error.message);

    // Cross-module sync: change order approval -> cost item + schedule shift
    if (
      data.table === "change_orders" &&
      (payload.status === "approved") &&
      (payload as { cost_delta?: number }).cost_delta !== undefined
    ) {
      const co = row as { id: string; cost_delta: number; currency: string; title: string; schedule_delta_days: number };
      if (Number(co.cost_delta) !== 0) {
        await context.supabase.from("cost_items").insert({
          project_id: data.projectId,
          category: "change_order",
          description: `CO: ${co.title}`,
          budget: 0,
          committed: Number(co.cost_delta),
          actual: 0,
          forecast: Number(co.cost_delta),
          currency: co.currency,
          source_type: "change_orders",
          source_id: co.id,
          created_by: context.userId,
        });
      }
    }

    // Cross-module sync: RFI with cost impact -> pending cost item
    if (data.table === "rfis" && (payload as { cost_impact?: number }).cost_impact) {
      const rfi = row as { id: string; cost_impact: number; currency: string; subject: string };
      if (Number(rfi.cost_impact) > 0 && !data.id) {
        await context.supabase.from("cost_items").insert({
          project_id: data.projectId,
          category: "rfi_impact",
          description: `RFI: ${rfi.subject}`,
          budget: 0,
          committed: 0,
          actual: 0,
          forecast: Number(rfi.cost_impact),
          currency: rfi.currency,
          source_type: "rfis",
          source_id: rfi.id,
          created_by: context.userId,
        });
      }
    }

    await context.supabase.from("project_audit_log").insert({
      project_id: data.projectId,
      actor_id: context.userId,
      module: data.table,
      action: data.id ? "update" : "create",
      entity_id: (row as { id: string }).id,
      details: payload as never,
    });

    return row;
  });

export const deleteChild = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      table: childTableSchema,
      projectId: z.string().uuid(),
      id: z.string().uuid(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from(data.table).delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    await context.supabase.from("project_audit_log").insert({
      project_id: data.projectId,
      actor_id: context.userId,
      module: data.table,
      action: "delete",
      entity_id: data.id,
    });
    return { ok: true };
  });

// ============== EVM + DASHBOARD ==============
export const getProjectEvm = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase.rpc("calculate_evm", { _project_id: data.projectId });
    if (error) throw new Error(error.message);
    type Evm = { pv: number; ev: number; ac: number; cpi: number; spi: number; eac: number; etc: number; bac: number };
    const row = (rows as unknown as Array<Evm>)?.[0];
    const result: Evm = row
      ? { pv: Number(row.pv), ev: Number(row.ev), ac: Number(row.ac), cpi: Number(row.cpi), spi: Number(row.spi), eac: Number(row.eac), etc: Number(row.etc), bac: Number(row.bac) }
      : { pv: 0, ev: 0, ac: 0, cpi: 1, spi: 1, eac: 0, etc: 0, bac: 0 };
    return result;
  });

export const getProjectsDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [projectsR, risksR, issuesR, rfisR, cosR, safetyR] = await Promise.all([
      context.supabase.from("projects").select("id,name,country,currency,status,health,progress_percent,budget,start_date,end_date"),
      context.supabase.from("risks").select("id,score,status"),
      context.supabase.from("issues").select("id,priority,status"),
      context.supabase.from("rfis").select("id,status,cost_impact"),
      context.supabase.from("change_orders").select("id,status,cost_delta"),
      context.supabase.from("safety_incidents").select("id,severity,status"),
    ]);

    const projects = projectsR.data ?? [];
    const risks = risksR.data ?? [];
    const issues = issuesR.data ?? [];
    const rfis = rfisR.data ?? [];
    const cos = cosR.data ?? [];
    const safety = safetyR.data ?? [];

    const byCountry: Record<string, number> = {};
    const byHealth: Record<string, number> = { green: 0, amber: 0, red: 0, unknown: 0 };
    let totalBudget = 0;
    for (const p of projects) {
      byCountry[p.country ?? "—"] = (byCountry[p.country ?? "—"] ?? 0) + 1;
      byHealth[p.health ?? "unknown"] = (byHealth[p.health ?? "unknown"] ?? 0) + 1;
      totalBudget += Number(p.budget ?? 0);
    }

    return {
      totalProjects: projects.length,
      activeProjects: projects.filter((p) => p.status === "active").length,
      totalBudgetUsd: totalBudget,
      byCountry,
      byHealth,
      highRisks: risks.filter((r) => (r.score ?? 0) >= 15 && r.status === "open").length,
      openIssues: issues.filter((i) => i.status === "open").length,
      openRfis: rfis.filter((r) => r.status === "open").length,
      pendingChangeOrders: cos.filter((c) => c.status === "in_review" || c.status === "draft").length,
      openSafetyIncidents: safety.filter((s) => s.status === "open").length,
      avgProgress:
        projects.length > 0
          ? Math.round(projects.reduce((a, p) => a + Number(p.progress_percent ?? 0), 0) / projects.length)
          : 0,
      projects,
    };
  });

// ============== ADVANCED SCHEDULING — GANTT + CPM ==============
export const getGanttData = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ projectId: z.string().uuid(), versionId: z.string().uuid().nullable().optional() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    // If any versions exist for this project, prefer the requested version, else the current one.
    let versionId = data.versionId ?? null;
    let versionsExist = false;
    const versionsR = await context.supabase
      .from("schedule_versions")
      .select("id,is_current")
      .eq("project_id", data.projectId);
    if (!versionsR.error && versionsR.data && versionsR.data.length) {
      versionsExist = true;
      if (!versionId) versionId = versionsR.data.find((v) => v.is_current)?.id ?? versionsR.data[0].id;
    }

    let q = context.supabase
      .from("schedule_tasks")
      .select("id,name,wbs,start_date,end_date,duration_days,percent_complete,predecessors,is_critical,float_days,baseline_start,baseline_end,dependency_type,lag_days,weather_impact_days,early_start,early_finish,late_start,late_finish,version_id,external_id")
      .eq("project_id", data.projectId)
      .order("start_date", { ascending: true, nullsFirst: false });
    if (versionsExist && versionId) q = q.eq("version_id", versionId);

    const [tasksR, weatherR] = await Promise.all([
      q,
      context.supabase.from("weather_events").select("event_date,condition,severity,impact_days").eq("project_id", data.projectId),
    ]);
    if (tasksR.error) throw new Error(tasksR.error.message);
    const tasks = tasksR.data ?? [];
    const allDates = tasks.flatMap((t) => [t.start_date, t.end_date, t.early_start, t.early_finish]).filter(Boolean) as string[];
    const minDate = allDates.length ? allDates.reduce((a, b) => (a < b ? a : b)) : null;
    const maxDate = allDates.length ? allDates.reduce((a, b) => (a > b ? a : b)) : null;
    return { tasks, weather: weatherR.data ?? [], minDate, maxDate, versionId };
  });

export const recalcCpm = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase.rpc("recalc_cpm", { _project_id: data.projectId });
    if (error) throw new Error(error.message);
    const row = (rows as unknown as Array<{ tasks_updated: number; critical_count: number; project_finish: string | null }>)?.[0];
    return row ?? { tasks_updated: 0, critical_count: 0, project_finish: null };
  });

// ============== SCHEDULE IMPORT (Primavera P6 XER / MS Project MSPDI XML) ==============
const importedTaskSchema = z.object({
  external_id: z.string(),
  name: z.string().min(1),
  wbs: z.string().nullable(),
  start_date: z.string().nullable(),
  end_date: z.string().nullable(),
  duration_days: z.number().nullable(),
  percent_complete: z.number().min(0).max(100).default(0),
  predecessors: z.string().nullable(),
  lag_days: z.number().default(0),
  dependency_type: z.string().default("FS"),
});

const importCalendarSchema = z.object({
  name: z.string().min(1).max(120),
  country: z.string().max(4).nullable().optional(),
  timezone: z.string().min(1).max(64),
  workdays: z.string().regex(/^.{7}$/, "workdays must be 7 chars"),
  hours_per_day: z.number().positive().max(24),
  holidays: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).max(2000).default([]),
}).nullable().optional();

export const importScheduleTasks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])

  .inputValidator((d: unknown) =>
    z.object({
      projectId: z.string().uuid(),
      source: z.enum(["primavera_p6", "ms_project_xml"]),
      // Modes:
      //  - "new_version" (default): create a new version, keep prior versions + their tasks, set new one current
      //  - "replace_all": delete ALL prior versions and their tasks, then create v1
      //  - "update_current": overwrite the tasks of the currently active version (keep version_no, mappings preserved by external_id)
      mode: z.enum(["new_version", "replace_all", "update_current"]).default("new_version"),
      versionName: z.string().min(1).max(160).optional(),
      versionNotes: z.string().max(2000).optional(),
      // Legacy flag (kept for compatibility): true == replace_all
      replace: z.boolean().default(false),
      tasks: z.array(importedTaskSchema).min(1).max(5000),
      calendar: importCalendarSchema,
      snap_to_workdays: z.boolean().default(true),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const proj = await context.supabase.from("projects").select("id").eq("id", data.projectId).maybeSingle();
    if (proj.error) throw new Error(proj.error.message);
    if (!proj.data) throw new Error("Project not found or access denied.");

    const effectiveMode = data.replace ? "replace_all" : data.mode;

    // ---- REPLACE ALL: wipe every prior version (tasks cascade) and start clean at v1
    if (effectiveMode === "replace_all") {
      const delV = await context.supabase.from("schedule_versions").delete().eq("project_id", data.projectId);
      if (delV.error) throw new Error(`Failed to clear prior versions: ${delV.error.message}`);
      // Also remove any legacy tasks that pre-date versioning (no version_id yet).
      const delT = await context.supabase.from("schedule_tasks").delete().eq("project_id", data.projectId).is("version_id", null);
      if (delT.error) throw new Error(`Failed to clear legacy tasks: ${delT.error.message}`);
    }

    // ---- Calendar (optional) — create per import so historical versions keep their calendar
    let calendarId: string | null = null;
    const cal = data.calendar ?? null;
    if (cal) {
      await context.supabase.from("project_calendars").update({ is_default: false }).eq("project_id", data.projectId);
      const insCal = await context.supabase.from("project_calendars").insert({
        project_id: data.projectId,
        name: cal.name,
        country: cal.country ?? null,
        workdays: cal.workdays,
        hours_per_day: cal.hours_per_day,
        holidays: cal.holidays,
        is_default: true,
        created_by: context.userId,
      }).select("id").single();
      if (insCal.error) throw new Error(`Calendar create failed: ${insCal.error.message}`);
      calendarId = insCal.data.id;
    }

    // ---- Resolve target version row
    let versionRow: { id: string; version_no: number } | null = null;

    if (effectiveMode === "update_current") {
      const cur = await context.supabase
        .from("schedule_versions")
        .select("id,version_no")
        .eq("project_id", data.projectId)
        .eq("is_current", true)
        .maybeSingle();
      if (cur.error) throw new Error(cur.error.message);
      if (cur.data) {
        // Wipe just this version's tasks (cascade), then reuse the version row.
        const delT = await context.supabase.from("schedule_tasks").delete().eq("version_id", cur.data.id);
        if (delT.error) throw new Error(`Failed to clear current version tasks: ${delT.error.message}`);
        const upd = await context.supabase
          .from("schedule_versions")
          .update({
            name: data.versionName ?? `v${cur.data.version_no} (updated)`,
            source: data.source,
            notes: data.versionNotes ?? null,
            calendar_id: calendarId,
          })
          .eq("id", cur.data.id)
          .select("id,version_no")
          .single();
        if (upd.error) throw new Error(upd.error.message);
        versionRow = upd.data;
      }
      // If no current version exists yet, fall through to create a new one.
    }

    if (!versionRow) {
      // Next version_no for this project
      const maxR = await context.supabase
        .from("schedule_versions")
        .select("version_no")
        .eq("project_id", data.projectId)
        .order("version_no", { ascending: false })
        .limit(1)
        .maybeSingle();
      const nextNo = (maxR.data?.version_no ?? 0) + 1;

      // Demote existing current version — enforced by partial unique index
      await context.supabase
        .from("schedule_versions")
        .update({ is_current: false })
        .eq("project_id", data.projectId)
        .eq("is_current", true);

      const insV = await context.supabase.from("schedule_versions").insert({
        project_id: data.projectId,
        version_no: nextNo,
        name: data.versionName ?? `v${nextNo} — ${new Date().toISOString().slice(0, 10)}`,
        source: data.source,
        notes: data.versionNotes ?? null,
        calendar_id: calendarId,
        is_current: true,
        created_by: context.userId,
      }).select("id,version_no").single();
      if (insV.error) throw new Error(`Version create failed: ${insV.error.message}`);
      versionRow = insV.data;
    }

    // ---- Snap dates to workdays
    const snap = (iso: string | null, direction: "forward" | "backward"): string | null => {
      if (!iso || !cal || !data.snap_to_workdays) return iso;
      const isWork = (d: string) => {
        const wd = (new Date(`${d}T00:00:00Z`).getUTCDay() + 6) % 7;
        const week = ["M", "T", "W", "T", "F", "S", "S"];
        return cal.workdays[wd] !== "_" && cal.workdays[wd] === week[wd] && !cal.holidays.includes(d);
      };
      const step = direction === "forward" ? 1 : -1;
      let d = iso;
      for (let i = 0; i < 30 && !isWork(d); i++) {
        const dt = new Date(`${d}T00:00:00Z`);
        dt.setUTCDate(dt.getUTCDate() + step);
        d = dt.toISOString().slice(0, 10);
      }
      return d;
    };

    let snapped = 0;
    const rows = data.tasks.map((t) => {
      const s = snap(t.start_date, "forward");
      const e = snap(t.end_date, "backward");
      if (s !== t.start_date || e !== t.end_date) snapped++;
      return {
        project_id: data.projectId,
        created_by: context.userId,
        name: t.name.slice(0, 500),
        wbs: t.wbs,
        start_date: s,
        end_date: e,
        duration_days: t.duration_days,
        percent_complete: t.percent_complete,
        lag_days: t.lag_days,
        dependency_type: t.dependency_type,
        calendar_id: calendarId,
        version_id: versionRow.id,
        external_id: t.external_id,
        description: `Imported (${data.source}) · ext_id=${t.external_id}`,
      };
    });

    const inserted: Array<{ id: string; external_id: string | null }> = [];
    for (let i = 0; i < rows.length; i += 500) {
      const chunk = rows.slice(i, i + 500);
      const ins = await context.supabase.from("schedule_tasks").insert(chunk).select("id,external_id");
      if (ins.error) throw new Error(`Insert failed at chunk ${i}: ${ins.error.message}`);
      inserted.push(...(ins.data ?? []));
    }

    // ---- Rebuild predecessor links (external_id → new UUID, scoped to this version)
    const extToId = new Map<string, string>();
    for (const r of inserted) {
      if (r.external_id) extToId.set(r.external_id, r.id);
    }

    let linkUpdates = 0;
    for (const t of data.tasks) {
      if (!t.predecessors) continue;
      const id = extToId.get(t.external_id);
      if (!id) continue;
      const mapped = t.predecessors
        .split(",")
        .map((s) => extToId.get(s.trim()))
        .filter(Boolean)
        .join(",");
      if (!mapped) continue;
      const upd = await context.supabase
        .from("schedule_tasks")
        .update({ predecessors: mapped })
        .eq("id", id);
      if (upd.error) throw new Error(`Predecessor link failed: ${upd.error.message}`);
      linkUpdates++;
    }

    // Update task_count on the version row
    await context.supabase
      .from("schedule_versions")
      .update({ task_count: inserted.length })
      .eq("id", versionRow.id);

    const cpm = await context.supabase.rpc("recalc_cpm", { _project_id: data.projectId });
    const cpmRow = (cpm.data as unknown as Array<{ tasks_updated: number; critical_count: number; project_finish: string | null }>)?.[0];

    return {
      inserted: inserted.length,
      linked: linkUpdates,
      snapped,
      calendar_id: calendarId,
      version_id: versionRow.id,
      version_no: versionRow.version_no,
      mode: effectiveMode,
      cpm: cpmRow ?? { tasks_updated: 0, critical_count: 0, project_finish: null },
    };
  });

// ============== SCHEDULE VERSIONS — list, activate, delete ==============
export const listScheduleVersions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const r = await context.supabase
      .from("schedule_versions")
      .select("id,version_no,name,source,notes,calendar_id,task_count,is_current,created_at,created_by")
      .eq("project_id", data.projectId)
      .order("version_no", { ascending: false });
    if (r.error) throw new Error(r.error.message);
    return r.data ?? [];
  });

export const setCurrentScheduleVersion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ projectId: z.string().uuid(), versionId: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    // Ensure the version belongs to this project
    const v = await context.supabase
      .from("schedule_versions")
      .select("id")
      .eq("id", data.versionId)
      .eq("project_id", data.projectId)
      .maybeSingle();
    if (v.error) throw new Error(v.error.message);
    if (!v.data) throw new Error("Version not found for this project.");

    // Demote others first (partial unique index enforces one current per project)
    const demote = await context.supabase
      .from("schedule_versions")
      .update({ is_current: false })
      .eq("project_id", data.projectId)
      .eq("is_current", true);
    if (demote.error) throw new Error(demote.error.message);

    const promote = await context.supabase
      .from("schedule_versions")
      .update({ is_current: true })
      .eq("id", data.versionId);
    if (promote.error) throw new Error(promote.error.message);

    await context.supabase.rpc("recalc_cpm", { _project_id: data.projectId });
    return { ok: true };
  });

export const deleteScheduleVersion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ projectId: z.string().uuid(), versionId: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const cur = await context.supabase
      .from("schedule_versions")
      .select("id,is_current")
      .eq("id", data.versionId)
      .eq("project_id", data.projectId)
      .maybeSingle();
    if (cur.error) throw new Error(cur.error.message);
    if (!cur.data) throw new Error("Version not found.");

    const del = await context.supabase.from("schedule_versions").delete().eq("id", data.versionId);
    if (del.error) throw new Error(del.error.message);

    // If we removed the active one, promote the newest remaining version.
    if (cur.data.is_current) {
      const next = await context.supabase
        .from("schedule_versions")
        .select("id")
        .eq("project_id", data.projectId)
        .order("version_no", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (next.data) {
        await context.supabase.from("schedule_versions").update({ is_current: true }).eq("id", next.data.id);
      }
    }
    return { ok: true };
  });


// ============== RESOURCE LEVELING ==============
export const getResourceUtilization = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase.rpc("resource_utilization", { _project_id: data.projectId });
    if (error) throw new Error(error.message);
    return (rows ?? []) as Array<{
      resource_id: string; resource_name: string; resource_type: string;
      capacity_hours: number; assigned_hours: number; utilization_pct: number; overallocated: boolean;
    }>;
  });

export const getWorkforceForecast = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: assigns, error } = await context.supabase
      .from("resource_assignments")
      .select("start_date,end_date,hours_per_day,resource_id,resources(name,resource_type)")
      .eq("project_id", data.projectId);
    if (error) throw new Error(error.message);
    // Aggregate hours per month
    const byMonth: Record<string, { labor: number; equipment: number; subcontractor: number; material: number; total: number }> = {};
    for (const a of assigns ?? []) {
      const start = new Date(a.start_date);
      const end = new Date(a.end_date);
      const cursor = new Date(start);
      while (cursor <= end) {
        const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
        if (!byMonth[key]) byMonth[key] = { labor: 0, equipment: 0, subcontractor: 0, material: 0, total: 0 };
        const type = (a as { resources?: { resource_type?: string } }).resources?.resource_type ?? "labor";
        const bucket = (type in byMonth[key] ? type : "labor") as keyof typeof byMonth[string];
        (byMonth[key][bucket] as number) += Number(a.hours_per_day);
        byMonth[key].total += Number(a.hours_per_day);
        cursor.setDate(cursor.getDate() + 1);
      }
    }
    return Object.entries(byMonth)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([month, v]) => ({ month, ...v }));
  });

// ============== AI COPILOT (expanded with BIM + cross-app grounding) ==============
export const askProjectsAi = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      question: z.string().min(2),
      projectId: z.string().uuid().optional(),
      includeBim: z.boolean().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("LOVABLE_API_KEY missing");

    let projectCtx: Record<string, unknown> = {};
    if (data.projectId) {
      const [pR, risksR, issuesR, evmR, tasksR] = await Promise.all([
        context.supabase.from("projects").select("*").eq("id", data.projectId).maybeSingle(),
        context.supabase.from("risks").select("title,score,status,mitigation").eq("project_id", data.projectId).limit(20),
        context.supabase.from("issues").select("title,priority,status").eq("project_id", data.projectId).limit(20),
        context.supabase.rpc("calculate_evm", { _project_id: data.projectId }),
        context.supabase.from("schedule_tasks").select("name,is_critical,float_days,percent_complete,end_date").eq("project_id", data.projectId).order("end_date", { ascending: false }).limit(15),
      ]);
      projectCtx = {
        project: pR.data,
        risks: risksR.data,
        issues: issuesR.data,
        evm: (evmR.data as unknown as Array<unknown>)?.[0],
        criticalTasks: (tasksR.data ?? []).filter((t) => t.is_critical),
      };
      if (data.includeBim) {
        const [clashR, twinsR, utilR] = await Promise.all([
          context.supabase.from("bim_clashes").select("title,severity,status,cost_impact").eq("project_id", data.projectId).limit(20),
          context.supabase.from("bim_digital_twins").select("name,status,asset_type").eq("project_id", data.projectId).limit(10),
          context.supabase.rpc("resource_utilization", { _project_id: data.projectId }),
        ]);
        projectCtx.bimClashes = clashR.data;
        projectCtx.digitalTwins = twinsR.data;
        projectCtx.resourceUtilization = utilR.data;
      }
    } else {
      const { data: projects } = await context.supabase
        .from("projects")
        .select("name,country,status,health,progress_percent,budget,currency")
        .limit(50);
      projectCtx = { projects };
    }

    const sys = `You are the ETCONX Projects AI Copilot for a global digital construction platform.
You analyze portfolio, project, EVM, schedule, critical path, risk, BIM clash, digital twin and resource utilization data.
Reply concisely with bullet points. Always include currency where relevant.
Surface proactive alerts: cost overrun risk, schedule slip, overallocated resources, unresolved critical clashes, predicted completion delay.
End with a "Recommended Actions" section (max 3 items).
If data is empty for an area, state it plainly.`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: sys },
          { role: "user", content: `Live data:\n${JSON.stringify(projectCtx).slice(0, 14000)}\n\nQuestion: ${data.question}` },
        ],
      }),
    });
    if (res.status === 429) throw new Error("AI rate limit reached. Please try again shortly.");
    if (res.status === 402) throw new Error("AI credits exhausted. Add credits in workspace settings.");
    if (!res.ok) throw new Error(`AI error ${res.status}`);
    const json = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
    return { answer: json.choices?.[0]?.message?.content ?? "No response." };
  });


// ============== MONTE CARLO RISK SIMULATION ==============
// Risks use a 1-5 probability + 1-5 impact scale. We map that into stochastic
// cost/schedule impacts scaled off the project's own budget & duration.
function normalRand() {
  const u = Math.max(Math.random(), 1e-9);
  const v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function pctile(arr: number[], p: number) {
  if (arr.length === 0) return 0;
  const idx = Math.min(arr.length - 1, Math.max(0, Math.floor((p / 100) * (arr.length - 1))));
  return arr[idx];
}

export const runMonteCarlo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    projectId: z.string().uuid(),
    iterations: z.coerce.number().min(100).max(20000).default(2000),
    notes: z.string().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const [risksR, projR] = await Promise.all([
      context.supabase.from("risks")
        .select("probability,impact")
        .eq("project_id", data.projectId)
        .eq("status", "open"),
      context.supabase.from("projects")
        .select("budget,start_date,end_date")
        .eq("id", data.projectId).maybeSingle(),
    ]);
    if (risksR.error) throw new Error(risksR.error.message);
    if (projR.error) throw new Error(projR.error.message);
    const list = risksR.data ?? [];
    const budget = Number(projR.data?.budget ?? 0);
    const durationDays = projR.data?.start_date && projR.data?.end_date
      ? Math.max(30, Math.round((new Date(projR.data.end_date).getTime() - new Date(projR.data.start_date).getTime()) / 86_400_000))
      : 365;

    const costs: number[] = [];
    const days: number[] = [];
    for (let i = 0; i < data.iterations; i++) {
      let c = 0, d = 0;
      for (const r of list) {
        const p = Math.min(1, Math.max(0, Number(r.probability ?? 3) / 5));
        if (Math.random() < p) {
          const impact = Number(r.impact ?? 3);
          const noise = 0.7 + Math.abs(normalRand()) * 0.4;
          // Cost impact: each impact-point ≈ 1% of budget, jittered.
          c += budget * (impact / 100) * noise;
          // Schedule impact: each impact-point ≈ 1.5% of duration, jittered.
          d += durationDays * (impact / 100) * 1.5 * noise;
        }
      }
      costs.push(c);
      days.push(d);
    }
    costs.sort((a, b) => a - b);
    days.sort((a, b) => a - b);

    // Distribution histogram (30 buckets) for cost
    const min = costs[0] ?? 0;
    const max = costs[costs.length - 1] ?? 0;
    const buckets = 30;
    const dist: Array<{ x: number; count: number }> = [];
    if (max > min) {
      const w = (max - min) / buckets;
      const counts = new Array(buckets).fill(0);
      for (const v of costs) {
        const b = Math.min(buckets - 1, Math.floor((v - min) / w));
        counts[b]++;
      }
      for (let i = 0; i < buckets; i++) dist.push({ x: Math.round(min + w * (i + 0.5)), count: counts[i] });
    }

    const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / (a.length || 1);
    const result = {
      project_id: data.projectId,
      run_by: context.userId,
      iterations: data.iterations,
      p10_cost: pctile(costs, 10),
      p50_cost: pctile(costs, 50),
      p80_cost: pctile(costs, 80),
      p90_cost: pctile(costs, 90),
      p10_days: Math.round(pctile(days, 10)),
      p50_days: Math.round(pctile(days, 50)),
      p80_days: Math.round(pctile(days, 80)),
      p90_days: Math.round(pctile(days, 90)),
      mean_cost: mean(costs),
      mean_days: mean(days),
      distribution: dist,
      notes: data.notes ?? null,
    };
    const { data: row, error: insErr } = await context.supabase
      .from("risk_simulations").insert(result).select().single();
    if (insErr) throw new Error(insErr.message);
    return row;
  });

export const listRiskSimulations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("risk_simulations").select("*").eq("project_id", data.projectId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const deleteRiskSimulation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("risk_simulations").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// Risk heatmap 5x5 (probability x impact) — buckets from existing risk register
export const getRiskHeatmap = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("risks").select("probability,impact,title,status")
      .eq("project_id", data.projectId);
    if (error) throw new Error(error.message);
    const grid: number[][] = Array.from({ length: 5 }, () => new Array(5).fill(0));
    const titles: string[][][] = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => [] as string[]));
    for (const r of rows ?? []) {
      const p = Math.min(5, Math.max(1, Number((r as { probability: number | null }).probability ?? 3)));
      const i = Math.min(5, Math.max(1, Number((r as { impact: number | null }).impact ?? 3)));
      grid[5 - p][i - 1]++;
      titles[5 - p][i - 1].push((r as { title: string }).title);
    }
    return { grid, titles };
  });

// ============== DAILY LOG PHOTOS ==============
export const signDailyLogUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    projectId: z.string().uuid(),
    logId: z.string().uuid(),
    filename: z.string().min(1),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const safe = data.filename.replace(/[^a-zA-Z0-9_.-]/g, "_");
    const path = `${data.projectId}/${data.logId}/${Date.now()}_${safe}`;
    const { data: signed, error } = await context.supabase.storage
      .from("daily-log-photos").createSignedUploadUrl(path);
    if (error) throw new Error(error.message);
    return { path, token: signed.token, signedUrl: signed.signedUrl };
  });

export const attachDailyLogPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    logId: z.string().uuid(),
    path: z.string().min(1),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("daily_logs")
      .select("photos").eq("id", data.logId).maybeSingle();
    if (error) throw new Error(error.message);
    const existing = Array.isArray(row?.photos) ? (row!.photos as string[]) : [];
    const next = [...existing, data.path];
    const { error: uErr } = await context.supabase.from("daily_logs")
      .update({ photos: next }).eq("id", data.logId);
    if (uErr) throw new Error(uErr.message);
    return { ok: true, photos: next };
  });

export const getDailyLogPhotoUrls = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ logId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("daily_logs")
      .select("photos,project_id").eq("id", data.logId).maybeSingle();
    if (error) throw new Error(error.message);
    const paths = Array.isArray(row?.photos) ? (row!.photos as string[]) : [];
    if (paths.length === 0) return { photos: [] as Array<{ path: string; url: string }> };
    const { data: signed, error: sErr } = await context.supabase.storage
      .from("daily-log-photos").createSignedUrls(paths, 3600);
    if (sErr) throw new Error(sErr.message);
    return { photos: (signed ?? []).map((s, i) => ({ path: paths[i], url: s.signedUrl ?? "" })) };
  });

// ============== MAP + EXEC REPORT DATA ==============
export const getProjectsMap = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: {
    country?: string | null;
    delivery_method?: string | null;
    risk_level?: "low" | "medium" | "high" | "critical" | null;
    search?: string | null;
    limit?: number | null;
  } | undefined) => input ?? {})
  .handler(async ({ data, context }) => {
    const limit = Math.min(Math.max(Number(data.limit ?? 2000), 1), 5000);
    let q = context.supabase
      .from("projects")
      .select("id,name,country,status,health,progress_percent,latitude,longitude,budget,currency,delivery_method")
      .not("latitude", "is", null).not("longitude", "is", null)
      .limit(limit);
    if (data.country) q = q.eq("country", data.country);
    if (data.delivery_method) q = q.eq("delivery_method", data.delivery_method as never);
    if (data.search && data.search.trim()) {
      const s = data.search.trim().replace(/[,%()]/g, " ");
      q = q.or(`name.ilike.%${s}%,country.ilike.%${s}%`);
    }
    const pR = await q;
    if (pR.error) throw new Error(pR.error.message);
    const projects = pR.data ?? [];
    const ids = projects.map((p) => p.id);
    let riskByProject = new Map<string, number>();
    if (ids.length > 0) {
      const rR = await context.supabase
        .from("risks").select("project_id,score,status")
        .in("project_id", ids).eq("status", "open");
      for (const r of rR.data ?? []) {
        const cur = riskByProject.get(r.project_id) ?? 0;
        riskByProject.set(r.project_id, Math.max(cur, Number(r.score ?? 0)));
      }
    }
    const withRisk = projects
      .filter((p) => p.latitude != null && p.longitude != null)
      .map((p) => {
        const top = riskByProject.get(p.id) ?? 0;
        const risk_level: "low" | "medium" | "high" | "critical" =
          top >= 20 ? "critical" : top >= 15 ? "high" : top >= 8 ? "medium" : "low";
        return { ...p, top_risk_score: top, risk_level };
      });
    const filtered = data.risk_level
      ? withRisk.filter((p) => p.risk_level === data.risk_level)
      : withRisk;
    return { markers: filtered, total: filtered.length, truncated: projects.length >= limit };
  });

export const getProjectsMapFacets = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("projects").select("country,delivery_method")
      .not("latitude", "is", null).not("longitude", "is", null);
    if (error) throw new Error(error.message);
    const countries = Array.from(new Set((data ?? []).map((r) => r.country).filter(Boolean) as string[])).sort();
    const delivery_methods = Array.from(new Set((data ?? []).map((r) => r.delivery_method).filter(Boolean) as string[])).sort();
    return { countries, delivery_methods };
  });

export const getExecReport = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [pR, rR, sR, cR, poR] = await Promise.all([
      context.supabase.from("projects").select("id,name,country,currency,status,health,progress_percent,budget,esg_score").limit(100),
      context.supabase.from("risks").select("id,project_id,title,score,status").gte("score", 15).eq("status", "open").limit(50),
      context.supabase.from("safety_incidents").select("id,project_id,severity,status").eq("status", "open").limit(50),
      context.supabase.from("cost_items").select("project_id,budget,actual,earned_value,planned_value").limit(500),
      context.supabase.from("portfolios").select("id,name,capital_allocation,currency,esg_score").limit(50),
    ]);
    const projects = pR.data ?? [];
    const cost = cR.data ?? [];
    const sumBy = (id: string, k: "budget" | "actual" | "earned_value" | "planned_value") =>
      cost.filter((c) => c.project_id === id).reduce((s, c) => s + Number(c[k] ?? 0), 0);
    return {
      generated_at: new Date().toISOString(),
      portfolios: poR.data ?? [],
      projects: projects.map((p) => ({
        ...p,
        cost_budget: sumBy(p.id, "budget"),
        cost_actual: sumBy(p.id, "actual"),
        ev: sumBy(p.id, "earned_value"),
        pv: sumBy(p.id, "planned_value"),
      })),
      highRisks: rR.data ?? [],
      openSafety: sR.data ?? [],
      totals: {
        totalBudget: projects.reduce((s, p) => s + Number(p.budget ?? 0), 0),
        avgEsg: projects.length ? Math.round(projects.reduce((s, p) => s + Number(p.esg_score ?? 0), 0) / projects.length) : 0,
        byCountry: projects.reduce<Record<string, number>>((acc, p) => {
          const c = (p.country as string) || "—"; acc[c] = (acc[c] ?? 0) + 1; return acc;
        }, {}),
      },
    };
  });

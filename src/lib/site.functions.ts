import { demoServerFn as createServerFn } from "./demo-fn";
const requireSupabaseAuth = undefined as any;
import { z } from "zod";

const SITE_TABLES = [
  "site_diaries",
  "site_progress_reports",
  "site_workers",
  "site_attendance",
  "site_equipment",
  "site_equipment_logs",
  "site_safety_inspections",
  "site_safety_findings",
  "site_incidents",
  "site_quality_inspections",
  "site_punch_items",
] as const;
export type SiteTable = (typeof SITE_TABLES)[number];
const siteTableSchema = z.enum(SITE_TABLES);

type AnySb = {
  from: (t: string) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
};
type Row = Record<string, unknown>;
type SerRow = Record<string, string | number | boolean | null>;

// ---------- Projects ----------
export const listSiteProjects = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("projects")
      .select("id, name, code, country, currency, status, latitude, longitude")
      .order("name");
    if (error) throw error;
    return data ?? [];
  });

// ---------- Summary / analytics ----------
export const getSiteSummary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string }) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase.rpc("site_project_summary", { _project_id: data.projectId });
    if (error) throw error;
    const r = ((Array.isArray(rows) ? rows[0] : rows) ?? {}) as Record<string, number>;
    return {
      diaries_total: r.diaries_total ?? 0,
      diaries_pending: r.diaries_pending ?? 0,
      progress_today: r.progress_today ?? 0,
      workers_total: r.workers_total ?? 0,
      present_today: r.present_today ?? 0,
      equipment_total: r.equipment_total ?? 0,
      equipment_active: r.equipment_active ?? 0,
      utilization_pct: r.utilization_pct ?? 0,
      safety_findings_open: r.safety_findings_open ?? 0,
      safety_findings_overdue: r.safety_findings_overdue ?? 0,
      incidents_open: r.incidents_open ?? 0,
      incidents_30d: r.incidents_30d ?? 0,
      quality_failed: r.quality_failed ?? 0,
      punch_open: r.punch_open ?? 0,
      punch_overdue: r.punch_overdue ?? 0,
    };
  });

export const getSiteAnalytics = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; days?: number }) =>
    z.object({ projectId: z.string().uuid(), days: z.number().int().min(7).max(180).optional() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const days = data.days ?? 30;
    const since = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
    const sb = context.supabase as unknown as AnySb;

    const [progress, attendance, equip, punch, findings, incidents, quality] = await Promise.all([
      sb.from("site_progress_reports").select("report_date, planned_qty, actual_qty, percent_complete, delay_hours")
        .eq("project_id", data.projectId).gte("report_date", since).order("report_date"),
      sb.from("site_attendance").select("attendance_date, hours_worked, overtime_hours, absent")
        .eq("project_id", data.projectId).gte("attendance_date", since),
      sb.from("site_equipment_logs").select("log_date, operating_hours, idle_hours, downtime_hours, fuel_litres")
        .eq("project_id", data.projectId).gte("log_date", since),
      sb.from("site_punch_items").select("status, priority, discipline, due_date").eq("project_id", data.projectId),
      sb.from("site_safety_findings").select("status, severity, due_date").eq("project_id", data.projectId),
      sb.from("site_incidents").select("incident_type, severity, occurred_at, lost_time_hours, status").eq("project_id", data.projectId),
      sb.from("site_quality_inspections").select("result, discipline, contractor").eq("project_id", data.projectId),
    ]);

    const byDay = new Map<string, { date: string; planned: number; actual: number; percent: number; n: number; labor: number; op: number; idle: number }>();
    const touch = (d: string) => {
      if (!byDay.has(d)) byDay.set(d, { date: d, planned: 0, actual: 0, percent: 0, n: 0, labor: 0, op: 0, idle: 0 });
      return byDay.get(d)!;
    };
    for (const p of (progress.data ?? []) as Row[]) {
      const e = touch(String(p.report_date));
      e.planned += Number(p.planned_qty ?? 0);
      e.actual += Number(p.actual_qty ?? 0);
      e.percent += Number(p.percent_complete ?? 0);
      e.n += 1;
    }
    for (const a of (attendance.data ?? []) as Row[]) {
      touch(String(a.attendance_date)).labor += Number(a.hours_worked ?? 0) + Number(a.overtime_hours ?? 0);
    }
    for (const l of (equip.data ?? []) as Row[]) {
      const e = touch(String(l.log_date));
      e.op += Number(l.operating_hours ?? 0);
      e.idle += Number(l.idle_hours ?? 0) + Number(l.downtime_hours ?? 0);
    }

    const series = [...byDay.values()]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(d => ({
        date: d.date,
        planned: Math.round(d.planned * 100) / 100,
        actual: Math.round(d.actual * 100) / 100,
        avg_percent: d.n ? Math.round((d.percent / d.n) * 10) / 10 : 0,
        labor_hours: Math.round(d.labor * 10) / 10,
        equipment_utilization: d.op + d.idle > 0 ? Math.round((d.op / (d.op + d.idle)) * 1000) / 10 : 0,
      }));

    const count = <T extends Row>(rows: T[], key: string) => {
      const m: Record<string, number> = {};
      for (const r of rows) {
        const k = String(r[key] ?? "unspecified");
        m[k] = (m[k] ?? 0) + 1;
      }
      return m;
    };

    const totalLabor = ((attendance.data ?? []) as Row[]).reduce((s, a) => s + Number(a.hours_worked ?? 0) + Number(a.overtime_hours ?? 0), 0);
    const absent = ((attendance.data ?? []) as Row[]).filter(a => a.absent).length;
    const fuel = ((equip.data ?? []) as Row[]).reduce((s, l) => s + Number(l.fuel_litres ?? 0), 0);
    const opHours = ((equip.data ?? []) as Row[]).reduce((s, l) => s + Number(l.operating_hours ?? 0), 0);
    const incidentRows = (incidents.data ?? []) as Row[];
    const lostTime = incidentRows.reduce((s, i) => s + Number(i.lost_time_hours ?? 0), 0);
    const nearMiss = incidentRows.filter(i => i.incident_type === "near_miss").length;
    const qualityRows = (quality.data ?? []) as Row[];
    const failed = qualityRows.filter(q => q.result === "fail").length;

    return {
      days,
      series,
      labor: {
        total_hours: Math.round(totalLabor * 10) / 10,
        absent_records: absent,
        attendance_records: (attendance.data ?? []).length,
      },
      equipment: {
        fuel_litres: Math.round(fuel * 10) / 10,
        operating_hours: Math.round(opHours * 10) / 10,
        fuel_per_hour: opHours > 0 ? Math.round((fuel / opHours) * 100) / 100 : 0,
      },
      punch_by_status: count((punch.data ?? []) as Row[], "status"),
      punch_by_discipline: count((punch.data ?? []) as Row[], "discipline"),
      findings_by_severity: count((findings.data ?? []) as Row[], "severity"),
      incidents_by_type: count(incidentRows, "incident_type"),
      safety: {
        lost_time_hours: Math.round(lostTime * 10) / 10,
        near_miss: nearMiss,
        total_incidents: incidentRows.length,
        frequency_per_100k_hours: totalLabor > 0 ? Math.round((incidentRows.length / totalLabor) * 100000 * 100) / 100 : 0,
      },
      quality: {
        total: qualityRows.length,
        failed,
        pass_rate_pct: qualityRows.length ? Math.round(((qualityRows.length - failed) / qualityRows.length) * 1000) / 10 : 0,
      },
    };
  });

// ---------- Generic listing ----------
export const listSiteRecords = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; table: SiteTable; search?: string; status?: string; limit?: number }) =>
    z.object({
      projectId: z.string().uuid(),
      table: siteTableSchema,
      search: z.string().max(120).optional(),
      status: z.string().max(60).optional(),
      limit: z.number().int().positive().max(500).optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const sb = context.supabase as unknown as AnySb;
    let q = sb.from(data.table).select("*").eq("project_id", data.projectId);
    if (data.status) q = q.eq("status", data.status);
    if (data.search) {
      const cols: Record<string, string> = {
        site_diaries: "activities,location,weather",
        site_progress_reports: "activity,remarks,responsible_party",
        site_workers: "full_name,trade,employer,employee_no",
        site_attendance: "work_zone,activity",
        site_equipment: "name,equipment_no,equipment_type,owner,operator",
        site_equipment_logs: "operator,breakdown,remarks",
        site_safety_inspections: "title,inspector,contractor,location",
        site_safety_findings: "finding,responsible_person,category",
        site_incidents: "description,location,incident_no,responsible_org",
        site_quality_inspections: "title,inspector,contractor,specification_ref",
        site_punch_items: "title,description,location,responsible_contractor,punch_no",
      };
      const list = (cols[data.table] ?? "").split(",").filter(Boolean);
      if (list.length) q = q.or(list.map(c => `${c}.ilike.%${data.search}%`).join(","));
    }
    const { data: rows, error } = await q.order("created_at", { ascending: false }).limit(data.limit ?? 200);
    if (error) throw error;
    return (rows ?? []) as unknown as SerRow[];
  });

// ---------- Cross-module sync on write ----------
async function crossModuleSync(sb: AnySb, table: SiteTable, projectId: string, row: Row) {
  // Safety finding of critical severity → project risk register
  if (table === "site_safety_findings" && row.severity === "critical") {
    await sb.from("risks").insert({
      project_id: projectId,
      title: `Safety finding: ${String(row.finding ?? "").slice(0, 120)}`,
      category: "safety",
      probability: 4,
      impact: 5,
      score: 20,
      status: "open",
      mitigation: String(row.corrective_action ?? ""),
    });
  }
  // Incident (accident/fatality) → safety incident register used by health scoring
  if (table === "site_incidents" && ["accident", "fatality", "environmental"].includes(String(row.incident_type))) {
    await sb.from("safety_incidents").insert({
      project_id: projectId,
      title: `${String(row.incident_type).replace(/_/g, " ")} — ${String(row.location ?? "site")}`,
      description: String(row.description ?? ""),
      severity: row.severity ?? "medium",
      incident_date: String(row.occurred_at ?? new Date().toISOString()).slice(0, 10),
      status: "open",
    });
  }
  // Failed quality inspection → NCR
  if (table === "site_quality_inspections" && row.result === "fail") {
    await sb.from("ncrs").insert({
      project_id: projectId,
      title: `NCR — ${String(row.title ?? "quality failure")}`,
      description: `Spec ${String(row.specification_ref ?? "n/a")}. ${String(row.test_results ?? "")}`,
      severity: "high",
      status: "open",
    });
  }
  // Progress report → keep linked schedule task % complete in step
  if (table === "site_progress_reports" && row.task_id && row.cumulative_percent != null) {
    await sb.from("schedule_tasks")
      .update({ percent_complete: Number(row.cumulative_percent) })
      .eq("id", row.task_id);
  }
}

// ---------- Generic upsert ----------
export const upsertSiteRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; table: SiteTable; payload: Record<string, unknown>; id?: string }) =>
    z.object({
      projectId: z.string().uuid(),
      table: siteTableSchema,
      payload: z.record(z.string(), z.unknown()),
      id: z.string().uuid().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const sb = context.supabase as unknown as AnySb;
    const payload: Row = { ...data.payload, project_id: data.projectId };

    let row: Row | null;
    if (data.id) {
      const r = await sb.from(data.table).update(payload).eq("id", data.id).select().single();
      if (r.error) throw r.error;
      row = r.data as Row;
    } else {
      const r = await sb.from(data.table).insert(payload).select().single();
      if (r.error) throw r.error;
      row = r.data as Row;
    }
    await crossModuleSync(sb, data.table, data.projectId, { ...(row ?? {}), ...payload });
    return row as unknown as SerRow;
  });

export const deleteSiteRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { table: SiteTable; id: string }) =>
    z.object({ table: siteTableSchema, id: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const sb = context.supabase as unknown as AnySb;
    const { error } = await sb.from(data.table).delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

// ---------- Approval workflow ----------
const APPROVABLE = ["site_diaries", "site_progress_reports", "site_safety_inspections", "site_quality_inspections"] as const;

export const transitionSiteRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { table: (typeof APPROVABLE)[number]; id: string; action: "submit" | "approve" | "reject"; reason?: string }) =>
    z.object({
      table: z.enum(APPROVABLE),
      id: z.string().uuid(),
      action: z.enum(["submit", "approve", "reject"]),
      reason: z.string().max(500).optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const sb = context.supabase as unknown as AnySb;
    const patch: Row =
      data.action === "submit"
        ? { status: "submitted" }
        : data.action === "approve"
          ? { status: "approved", approved_by: context.userId, approved_at: new Date().toISOString() }
          : { status: "rejected", approved_by: context.userId, approved_at: new Date().toISOString() };
    if (data.action === "reject" && data.table === "site_diaries") patch.rejection_reason = data.reason ?? null;

    const { data: row, error } = await sb.from(data.table).update(patch).eq("id", data.id).select().single();
    if (error) throw error;
    return row as unknown as SerRow;
  });

// ---------- Punch list status workflow ----------
export const setPunchStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; status: string; verifiedBy?: string }) =>
    z.object({
      id: z.string().uuid(),
      status: z.enum(["open", "assigned", "in_progress", "ready_for_inspection", "rejected", "completed", "closed"]),
      verifiedBy: z.string().max(120).optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const sb = context.supabase as unknown as AnySb;
    const patch: Row = { status: data.status };
    if (data.status === "completed" || data.status === "closed") {
      patch.verified_by = data.verifiedBy ?? null;
      patch.verified_at = new Date().toISOString();
      if (data.status === "closed") patch.closed_at = new Date().toISOString();
    }
    const { data: row, error } = await sb.from("site_punch_items").update(patch).eq("id", data.id).select().single();
    if (error) throw error;
    return row as unknown as SerRow;
  });

// ---------- GPS workforce tracking ----------
export const workforceCheck = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: {
    projectId: string; workerId: string; direction: "in" | "out";
    latitude?: number; longitude?: number; workZone?: string; activity?: string; shift?: string;
    clientUuid?: string; capturedOffline?: boolean; timestamp?: string;
  }) =>
    z.object({
      projectId: z.string().uuid(),
      workerId: z.string().uuid(),
      direction: z.enum(["in", "out"]),
      latitude: z.number().min(-90).max(90).optional(),
      longitude: z.number().min(-180).max(180).optional(),
      workZone: z.string().max(120).optional(),
      activity: z.string().max(200).optional(),
      shift: z.string().max(60).optional(),
      clientUuid: z.string().max(64).optional(),
      capturedOffline: z.boolean().optional(),
      timestamp: z.string().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const sb = context.supabase as unknown as AnySb;
    const when = data.timestamp ? new Date(data.timestamp) : new Date();
    const day = when.toISOString().slice(0, 10);

    // Geofence: within 2km of the project's registered coordinates
    let inside: boolean | null = null;
    if (data.latitude != null && data.longitude != null) {
      const { data: project } = await sb.from("projects").select("latitude, longitude").eq("id", data.projectId).maybeSingle();
      const plat = Number(project?.latitude), plng = Number(project?.longitude);
      if (Number.isFinite(plat) && Number.isFinite(plng)) {
        const R = 6371;
        const toRad = (v: number) => (v * Math.PI) / 180;
        const dLat = toRad(data.latitude - plat), dLng = toRad(data.longitude - plng);
        const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(plat)) * Math.cos(toRad(data.latitude)) * Math.sin(dLng / 2) ** 2;
        inside = 2 * R * Math.asin(Math.sqrt(a)) <= 2;
      }
    }

    const { data: existing } = await sb
      .from("site_attendance").select("*")
      .eq("project_id", data.projectId).eq("worker_id", data.workerId).eq("attendance_date", day)
      .maybeSingle();

    if (data.direction === "in") {
      const patch: Row = {
        project_id: data.projectId, worker_id: data.workerId, attendance_date: day,
        check_in: when.toISOString(), shift: data.shift ?? null, work_zone: data.workZone ?? null,
        activity: data.activity ?? null, in_latitude: data.latitude ?? null, in_longitude: data.longitude ?? null,
        inside_geofence: inside, absent: false, captured_offline: data.capturedOffline ?? false,
        client_uuid: data.clientUuid ?? null,
      };
      if (existing?.id) {
        const { data: row, error } = await sb.from("site_attendance").update(patch).eq("id", existing.id).select().single();
        if (error) throw error;
        return row as unknown as SerRow;
      }
      const { data: row, error } = await sb.from("site_attendance").insert(patch).select().single();
      if (error) throw error;
      return row as unknown as SerRow;
    }

    if (!existing?.id) throw new Error("No check-in found for today — check in first.");
    const start = existing.check_in ? new Date(String(existing.check_in)).getTime() : when.getTime();
    const hours = Math.max(0, Math.round(((when.getTime() - start) / 3600000) * 100) / 100);
    const { data: row, error } = await sb.from("site_attendance").update({
      check_out: when.toISOString(),
      out_latitude: data.latitude ?? null,
      out_longitude: data.longitude ?? null,
      hours_worked: Math.min(hours, 8),
      overtime_hours: Math.max(0, hours - 8),
      inside_geofence: inside ?? existing.inside_geofence,
    }).eq("id", existing.id).select().single();
    if (error) throw error;
    return row as unknown as SerRow;
  });

export const listWorkforceMap = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; date?: string }) =>
    z.object({ projectId: z.string().uuid(), date: z.string().optional() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const sb = context.supabase as unknown as AnySb;
    const day = data.date ?? new Date().toISOString().slice(0, 10);
    const { data: rows, error } = await sb
      .from("site_attendance")
      .select("*, site_workers(full_name, trade, employer)")
      .eq("project_id", data.projectId)
      .eq("attendance_date", day)
      .order("check_in", { ascending: false });
    if (error) throw error;
    return (rows ?? []) as unknown as SerRow[];
  });

// ---------- Offline sync ----------
const syncItemSchema = z.object({
  clientUuid: z.string().min(1).max(64),
  table: siteTableSchema,
  payload: z.record(z.string(), z.unknown()),
  capturedAt: z.string().optional(),
});

export const pushOfflineQueue = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; items: unknown[] }) =>
    z.object({ projectId: z.string().uuid(), items: z.array(syncItemSchema).max(100) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const sb = context.supabase as unknown as AnySb;
    const results: { clientUuid: string; state: "synced" | "conflict" | "failed"; id?: string; message?: string }[] = [];

    for (const item of data.items) {
      try {
        // Duplicate prevention: same client_uuid already stored for this project
        const { data: dup } = await sb.from(item.table).select("id")
          .eq("project_id", data.projectId).eq("client_uuid", item.clientUuid).maybeSingle();

        if (dup?.id) {
          results.push({ clientUuid: item.clientUuid, state: "conflict", id: dup.id, message: "Already synced on server" });
        } else {
          const { data: row, error } = await sb.from(item.table).insert({
            ...item.payload,
            project_id: data.projectId,
            client_uuid: item.clientUuid,
            captured_offline: true,
          }).select("id").single();
          if (error) throw error;
          results.push({ clientUuid: item.clientUuid, state: "synced", id: row.id as string });
          await crossModuleSync(sb, item.table, data.projectId, item.payload as Row);
        }
      } catch (e) {
        results.push({ clientUuid: item.clientUuid, state: "failed", message: e instanceof Error ? e.message : "Sync failed" });
      }

      const last = results[results.length - 1]!;
      await sb.from("site_sync_log").upsert({
        project_id: data.projectId,
        entity: item.table,
        client_uuid: item.clientUuid,
        record_id: last.id ?? null,
        state: last.state,
        message: last.message ?? null,
        captured_at: item.capturedAt ?? null,
        synced_at: new Date().toISOString(),
        user_id: context.userId,
      }, { onConflict: "user_id,entity,client_uuid" });
    }

    return { results, synced: results.filter(r => r.state === "synced").length };
  });

export const listSyncLog = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string }) => z.object({ projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = context.supabase as unknown as AnySb;
    const { data: rows, error } = await sb.from("site_sync_log").select("*")
      .eq("project_id", data.projectId).order("synced_at", { ascending: false }).limit(100);
    if (error) throw error;
    return (rows ?? []) as unknown as SerRow[];
  });

// ---------- AI Copilot ----------
export const askSiteAi = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; prompt: string; persona?: "supervisor" | "safety" | "quality" | "productivity" }) =>
    z.object({
      projectId: z.string().uuid(),
      prompt: z.string().min(3).max(2000),
      persona: z.enum(["supervisor", "safety", "quality", "productivity"]).optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const apiKey = process.env['LOVABLE_API_KEY'];
    if (!apiKey) throw new Error("AI gateway not configured");
    const sb = context.supabase as unknown as AnySb;

    const [{ data: project }, summary, diaries, incidents, punch] = await Promise.all([
      sb.from("projects").select("name, country, currency, status, progress_percent").eq("id", data.projectId).maybeSingle(),
      context.supabase.rpc("site_project_summary", { _project_id: data.projectId }),
      sb.from("site_diaries").select("entry_date, weather, workforce_count, delays, activities").eq("project_id", data.projectId).order("entry_date", { ascending: false }).limit(10),
      sb.from("site_incidents").select("incident_type, severity, occurred_at, description, status").eq("project_id", data.projectId).order("occurred_at", { ascending: false }).limit(10),
      sb.from("site_punch_items").select("title, status, priority, due_date, responsible_contractor").eq("project_id", data.projectId).limit(20),
    ]);

    const personaPrompt = {
      supervisor: "Act as a Site Superintendent. Review daily field operations, workforce and equipment productivity, and give a prioritised action list for tomorrow.",
      safety: "Act as a HSE Manager. Analyse incidents, near misses and open safety findings. Identify recurring risk patterns and required corrective actions with deadlines.",
      quality: "Act as a QA/QC Manager. Analyse inspections, failures, NCR trends and punch list ageing. Recommend contractor-specific quality interventions.",
      productivity: "Act as a Construction Productivity Analyst. Compare planned vs actual quantities, labour hours and equipment utilisation. Quantify losses and recommend improvements.",
    }[data.persona ?? "supervisor"];

    const ctx = JSON.stringify({
      project,
      summary: Array.isArray(summary.data) ? summary.data[0] : summary.data,
      recent_diaries: diaries.data,
      incidents: incidents.data,
      punch_items: punch.data,
    }).slice(0, 6000);

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: `${personaPrompt}\nYou are embedded in ETCONX Site (SiteOS). Cite numbers from the JSON context. Reply in concise markdown bullets.` },
          { role: "user", content: `LIVE SITE CONTEXT JSON:\n${ctx}\n\nQUESTION: ${data.prompt}` },
        ],
      }),
    });
    if (resp.status === 429) throw new Error("AI rate limit reached. Try again shortly.");
    if (resp.status === 402) throw new Error("AI credits exhausted. Add credits in workspace settings.");
    if (!resp.ok) throw new Error(`AI gateway error: ${resp.status}`);
    const json = await resp.json();
    return { answer: json.choices?.[0]?.message?.content ?? "(no response)" };
  });

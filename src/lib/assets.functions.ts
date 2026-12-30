import { demoServerFn as createServerFn } from "./demo-fn";
const requireSupabaseAuth = undefined as any;
import { z } from "zod";

export const ASSET_TABLES = [
  "assets", "asset_facilities", "asset_tags", "asset_scans", "asset_maintenance_plans",
  "asset_work_orders", "asset_health_history", "asset_iot_devices", "asset_iot_readings",
  "asset_service_requests", "asset_costs", "asset_audit",
] as const;
export type AssetTable = (typeof ASSET_TABLES)[number];
const READONLY: AssetTable[] = ["asset_audit", "asset_scans", "asset_health_history", "asset_iot_readings"];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loose = { from: (t: string) => any };
const L = (c: unknown) => c as Loose;

async function audit(sb: Loose, projectId: string, userId: string, entity: string, action: string, assetId: string | null, oldV: unknown, newV: unknown) {
  await sb.from("asset_audit").insert({ project_id: projectId, asset_id: assetId, entity, action, old_value: oldV ?? null, new_value: newV ?? null, actor_id: userId });
}
function must<T>(r: { data: T; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data;
}
const today = () => new Date().toISOString().slice(0, 10);

const FREQ_DAYS: Record<string, number> = { daily: 1, weekly: 7, monthly: 30, quarterly: 91, "semi-annual": 182, annual: 365 };
function addDays(d: string, n: number) { const x = new Date(d); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }

export function healthState(i: number, status?: string) {
  if (status === "out_of_service" || status === "retired") return "out_of_service";
  if (i >= 85) return "operational";
  if (i >= 70) return "normal";
  if (i >= 55) return "attention_required";
  if (i >= 35) return "degraded";
  return "critical";
}

// ---------- Generic CRUD ----------
export const listAssetRows = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { table: AssetTable; projectId: string }) => z.object({ table: z.enum(ASSET_TABLES), projectId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const r = await L(context.supabase).from(data.table).select("*").eq("project_id", data.projectId).order("created_at", { ascending: false }).limit(1000);
    return must<Row[]>(r) as Row[];
  });

export const upsertAssetRow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { table: AssetTable; projectId: string; row: Row }) => z.object({ table: z.enum(ASSET_TABLES), projectId: z.string().uuid(), row: z.record(z.string(), z.unknown()) }).parse(d))
  .handler(async ({ data, context }) => {
    if (READONLY.includes(data.table)) throw new Error("This record type is read-only");
    const sb = L(context.supabase);
    const { id, created_at: _c, updated_at: _u, ...rest } = data.row as Row;
    const clean: Row = {};
    for (const [k, v] of Object.entries(rest)) clean[k] = v === "" ? null : v;
    clean.project_id = data.projectId;
    if (data.table === "assets" && !id && clean.serial_number) {
      const dup = must<Row[]>(await sb.from("assets").select("asset_code,name").eq("project_id", data.projectId).eq("serial_number", clean.serial_number).limit(1));
      if (dup.length) throw new Error(`Duplicate: serial already registered as ${dup[0].asset_code} (${dup[0].name})`);
    }
    let saved: Row;
    if (id) {
      const old = must<Row>(await sb.from(data.table).select("*").eq("id", id).single());
      saved = must<Row>(await sb.from(data.table).update(clean).eq("id", id).select().single());
      const changedOld: Row = {}, changedNew: Row = {};
      for (const k of Object.keys(clean)) if (String(old[k] ?? "") !== String(saved[k] ?? "")) { changedOld[k] = old[k]; changedNew[k] = saved[k]; }
      await audit(sb, data.projectId, context.userId, data.table, "update", (data.table === "assets" ? id : (saved.asset_id as string)) as string ?? null, changedOld, changedNew);
    } else {
      clean.created_by = context.userId;
      saved = must<Row>(await sb.from(data.table).insert(clean).select().single());
      await audit(sb, data.projectId, context.userId, data.table, "create", (data.table === "assets" ? saved.id : saved.asset_id) as string ?? null, null, saved);
      if (data.table === "assets") await createTag(sb, data.projectId, context.userId, saved);
    }
    return saved;
  });

export const deleteAssetRow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { table: AssetTable; projectId: string; id: string }) => z.object({ table: z.enum(ASSET_TABLES), projectId: z.string().uuid(), id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    if (READONLY.includes(data.table)) throw new Error("This record type is read-only");
    const sb = L(context.supabase);
    const old = must<Row>(await sb.from(data.table).select("*").eq("id", data.id).single());
    must(await sb.from(data.table).delete().eq("id", data.id));
    await audit(sb, data.projectId, context.userId, data.table, "delete", null, old, null);
    return { ok: true };
  });

// ---------- Registry: bulk import + transfer ----------
export const importAssets = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; rows: Row[] }) => z.object({ projectId: z.string().uuid(), rows: z.array(z.record(z.string(), z.unknown())).max(2000) }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase);
    const existing = must<Row[]>(await sb.from("assets").select("serial_number").eq("project_id", data.projectId));
    const serials = new Set(existing.map((e) => String(e.serial_number ?? "")).filter(Boolean));
    const allowed = ["name", "asset_type", "category", "subcategory", "owner", "contractor", "responsible", "latitude", "longitude", "installed_on", "commissioned_on", "warranty_until", "manufacturer", "model", "serial_number", "capital_cost", "replacement_value", "useful_life_years", "condition_score", "status", "currency"];
    let created = 0, skipped = 0;
    for (const r of data.rows) {
      if (!r.name) { skipped++; continue; }
      const s = String(r.serial_number ?? "");
      if (s && serials.has(s)) { skipped++; continue; }
      const row: Row = { project_id: data.projectId, created_by: context.userId };
      for (const k of allowed) if (r[k] !== undefined && r[k] !== "") row[k] = r[k];
      const res = await sb.from("assets").insert(row).select().single();
      if (res.error) { skipped++; continue; }
      if (s) serials.add(s);
      await createTag(sb, data.projectId, context.userId, res.data);
      created++;
    }
    await audit(sb, data.projectId, context.userId, "assets", "bulk_import", null, null, { created, skipped });
    return { created, skipped };
  });

// ---------- Tagging ----------
async function createTag(sb: Loose, projectId: string, userId: string, asset: Row, reason?: string) {
  if (reason) await sb.from("asset_tags").update({ active: false, replaced_reason: reason }).eq("asset_id", asset.id).eq("active", true);
  const n = must<Row[]>(await sb.from("asset_tags").select("id").eq("asset_id", asset.id)).length;
  const cat = String(asset.category ?? asset.asset_type ?? "GEN").slice(0, 3).toUpperCase();
  const tag = `${asset.asset_code}-${cat}${n > 0 ? `-R${n}` : ""}`;
  return must<Row>(await sb.from("asset_tags").insert({ project_id: projectId, asset_id: asset.id, tag_code: tag, barcode: tag.replace(/[^A-Z0-9]/g, ""), created_by: userId }).select().single());
}

export const replaceTag = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; assetId: string; reason: string }) => z.object({ projectId: z.string().uuid(), assetId: z.string().uuid(), reason: z.string().min(1).max(300) }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase);
    const asset = must<Row>(await sb.from("assets").select("*").eq("id", data.assetId).single());
    const t = await createTag(sb, data.projectId, context.userId, asset, data.reason);
    await audit(sb, data.projectId, context.userId, "asset_tags", "replace", data.assetId, null, { tag: t.tag_code, reason: data.reason });
    return t;
  });

export const scanTag = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; code: string; lat?: number | null; lng?: number | null }) => z.object({ projectId: z.string().uuid(), code: z.string().min(1).max(100), lat: z.number().nullable().optional(), lng: z.number().nullable().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase);
    const code = data.code.trim();
    let asset: Row | null = null;
    const tags = must<Row[]>(await sb.from("asset_tags").select("*").eq("project_id", data.projectId).or(`tag_code.eq.${code},barcode.eq.${code},nfc_id.eq.${code}`).limit(1));
    if (tags.length) asset = must<Row>(await sb.from("assets").select("*").eq("id", tags[0].asset_id).single());
    else {
      const a = must<Row[]>(await sb.from("assets").select("*").eq("project_id", data.projectId).eq("asset_code", code).limit(1));
      asset = a[0] ?? null;
    }
    if (!asset) throw new Error("No asset found for this tag");
    if (tags.length && !tags[0].active) throw new Error(`Tag retired (${tags[0].replaced_reason ?? "replaced"}). Use the current label.`);
    await sb.from("asset_scans").insert({ project_id: data.projectId, asset_id: asset.id, tag_code: code, latitude: data.lat ?? null, longitude: data.lng ?? null, scanned_by: context.userId });
    const [wos, plans] = await Promise.all([
      sb.from("asset_work_orders").select("*").eq("asset_id", asset.id).order("created_at", { ascending: false }).limit(20),
      sb.from("asset_maintenance_plans").select("*").eq("asset_id", asset.id),
    ]);
    return { asset, workOrders: (wos.data ?? []) as Row[], plans: (plans.data ?? []) as Row[] };
  });

// ---------- Work orders ----------
const WO_FLOW = ["draft", "submitted", "approved", "assigned", "in_progress", "inspection", "completed", "closed"] as const;
export const WO_STATUSES = WO_FLOW;

export const advanceWorkOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; id: string; status: string; completion?: { notes?: string; signedOffBy?: string; laborHours?: number; laborCost?: number; materialCost?: number; conditionAfter?: number } }) =>
    z.object({ projectId: z.string().uuid(), id: z.string().uuid(), status: z.enum([...WO_FLOW, "cancelled"]), completion: z.object({ notes: z.string().max(4000).optional(), signedOffBy: z.string().max(200).optional(), laborHours: z.number().min(0).optional(), laborCost: z.number().min(0).optional(), materialCost: z.number().min(0).optional(), conditionAfter: z.number().min(0).max(100).optional() }).optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase);
    const wo = must<Row>(await sb.from("asset_work_orders").select("*").eq("id", data.id).single());
    const patch: Row = { status: data.status };
    if (data.status === "assigned" && !wo.assigned_to) throw new Error("Assign a technician before moving to Assigned");
    if (data.status === "in_progress" && !wo.actual_start) patch.actual_start = new Date().toISOString();
    if (data.status === "completed") {
      const c = data.completion ?? {};
      if (!c.notes || !c.signedOffBy) throw new Error("Completion evidence required: work notes and technician sign-off");
      Object.assign(patch, { actual_end: new Date().toISOString(), completion_notes: c.notes, signed_off_by: c.signedOffBy, labor_hours: c.laborHours ?? wo.labor_hours, labor_cost: c.laborCost ?? wo.labor_cost, material_cost: c.materialCost ?? wo.material_cost, condition_after: c.conditionAfter ?? null });
    }
    const saved = must<Row>(await sb.from("asset_work_orders").update(patch).eq("id", data.id).select().single());
    if (data.status === "closed" && saved.asset_id) {
      const total = Number(saved.labor_cost ?? 0) + Number(saved.material_cost ?? 0);
      if (total > 0) await sb.from("asset_costs").insert({ project_id: data.projectId, asset_id: saved.asset_id, cost_type: saved.work_type === "preventive" ? "maintenance" : "repair", amount: total, work_order_id: saved.id, notes: `${saved.wo_number} ${saved.title}`, created_by: context.userId });
      const assetPatch: Row = { status: "operational" };
      if (saved.condition_after != null) assetPatch.condition_score = saved.condition_after;
      await sb.from("assets").update(assetPatch).eq("id", saved.asset_id);
      if (saved.plan_id) {
        const plan = must<Row>(await sb.from("asset_maintenance_plans").select("*").eq("id", saved.plan_id).single());
        const step = (FREQ_DAYS[String(plan.frequency)] ?? 30) * Number(plan.interval_value ?? 1);
        await sb.from("asset_maintenance_plans").update({ last_done: today(), next_due: addDays(today(), step) }).eq("id", plan.id);
      }
      await recalcOne(sb, data.projectId, saved.asset_id as string);
    }
    await audit(sb, data.projectId, context.userId, "asset_work_orders", `status:${data.status}`, (saved.asset_id as string) ?? null, { status: wo.status }, { status: data.status });
    return saved;
  });

// ---------- Scheduling / PM ----------
export const generateDueWorkOrders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; horizonDays?: number }) => z.object({ projectId: z.string().uuid(), horizonDays: z.number().int().min(0).max(365).optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase);
    const limit = addDays(today(), data.horizonDays ?? 7);
    const plans = must<Row[]>(await sb.from("asset_maintenance_plans").select("*").eq("project_id", data.projectId).eq("active", true).lte("next_due", limit));
    const open = must<Row[]>(await sb.from("asset_work_orders").select("plan_id,status").eq("project_id", data.projectId).not("plan_id", "is", null));
    const busy = new Set(open.filter((o) => !["closed", "cancelled"].includes(String(o.status))).map((o) => o.plan_id));
    let created = 0;
    for (const p of plans) {
      if (busy.has(p.id)) continue;
      must(await sb.from("asset_work_orders").insert({
        project_id: data.projectId, asset_id: p.asset_id, plan_id: p.id, title: `PM: ${p.title}`, source: "preventive_schedule",
        work_type: "preventive", priority: String(p.next_due) < today() ? "high" : "medium", status: p.assigned_to ? "assigned" : "approved",
        assigned_to: p.assigned_to, planned_start: p.next_due, planned_end: p.next_due, materials: p.spare_parts,
        labor_hours: p.est_hours, description: [p.checklist && `Checklist:\n${p.checklist}`, p.safety && `Safety: ${p.safety}`, p.tools && `Tools: ${p.tools}`].filter(Boolean).join("\n\n"), created_by: context.userId,
      }));
      created++;
    }
    await audit(sb, data.projectId, context.userId, "asset_maintenance_plans", "generate_work_orders", null, null, { created });
    return { created, checked: plans.length };
  });

// ---------- Health ----------
async function recalcOne(sb: Loose, projectId: string, assetId: string) {
  const a = must<Row>(await sb.from("assets").select("*").eq("id", assetId).single());
  const since = new Date(Date.now() - 365 * 864e5).toISOString();
  const [wos, devs, plans] = await Promise.all([
    sb.from("asset_work_orders").select("work_type,created_at").eq("asset_id", assetId).gte("created_at", since),
    sb.from("asset_iot_devices").select("status,last_value,min_threshold,max_threshold").eq("asset_id", assetId),
    sb.from("asset_maintenance_plans").select("next_due,active").eq("asset_id", assetId).eq("active", true),
  ]);
  const condition = Number(a.condition_score ?? 100);
  const ageYrs = a.installed_on ? (Date.now() - new Date(String(a.installed_on)).getTime()) / (365 * 864e5) : 0;
  const life = Number(a.useful_life_years ?? 20) || 20;
  const ageScore = Math.max(0, 100 - (ageYrs / life) * 100);
  const failures = ((wos.data ?? []) as Row[]).filter((w) => ["corrective", "emergency", "repair"].includes(String(w.work_type))).length;
  const failScore = Math.max(0, 100 - failures * 15);
  const overdue = ((plans.data ?? []) as Row[]).filter((p) => p.next_due && String(p.next_due) < today()).length;
  const pmScore = Math.max(0, 100 - overdue * 20);
  const breaches = ((devs.data ?? []) as Row[]).filter((d) => d.last_value != null && ((d.max_threshold != null && Number(d.last_value) > Number(d.max_threshold)) || (d.min_threshold != null && Number(d.last_value) < Number(d.min_threshold)))).length;
  const sensorScore = Math.max(0, 100 - breaches * 30);
  const warrantyOk = a.warranty_until ? String(a.warranty_until) >= today() : false;
  const idx = Math.round(condition * 0.35 + ageScore * 0.15 + failScore * 0.15 + pmScore * 0.15 + sensorScore * 0.15 + (warrantyOk ? 100 : 60) * 0.05);
  const state = healthState(idx, String(a.status));
  const factors = { condition, ageScore: Math.round(ageScore), failures, overduePm: overdue, sensorBreaches: breaches, warrantyOk, remainingLifeYrs: Math.max(0, +(life - ageYrs).toFixed(1)) };
  await sb.from("assets").update({ health_index: idx, health_state: state }).eq("id", assetId);
  await sb.from("asset_health_history").insert({ project_id: projectId, asset_id: assetId, health_index: idx, health_state: state, factors });
  if (state === "critical" && String(a.health_state) !== "critical") {
    await sb.from("asset_work_orders").insert({ project_id: projectId, asset_id: assetId, title: `Inspection: ${a.name} health critical (${idx})`, source: "health_alert", work_type: "inspection", priority: "critical", status: "submitted", description: JSON.stringify(factors) });
  }
  return { idx, state };
}

export const recalcAssetHealth = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; assetId?: string }) => z.object({ projectId: z.string().uuid(), assetId: z.string().uuid().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase);
    const ids = data.assetId ? [data.assetId] : must<Row[]>(await sb.from("assets").select("id").eq("project_id", data.projectId)).map((r) => r.id as string);
    for (const id of ids) await recalcOne(sb, data.projectId, id);
    return { updated: ids.length };
  });

// ---------- IoT ----------
export const ingestReading = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; deviceId: string; value: number; battery?: number }) => z.object({ projectId: z.string().uuid(), deviceId: z.string().uuid(), value: z.number().finite(), battery: z.number().min(0).max(100).optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase);
    const dev = must<Row>(await sb.from("asset_iot_devices").select("*").eq("id", data.deviceId).single());
    const breach = (dev.max_threshold != null && data.value > Number(dev.max_threshold)) || (dev.min_threshold != null && data.value < Number(dev.min_threshold));
    await sb.from("asset_iot_readings").insert({ project_id: data.projectId, device_id: dev.id, value: data.value, breach });
    await sb.from("asset_iot_devices").update({ last_value: data.value, last_seen: new Date().toISOString(), status: breach ? "alarm" : "online", ...(data.battery != null ? { battery_pct: data.battery } : {}) }).eq("id", dev.id);
    let workOrder: Row | null = null;
    if (breach && dev.auto_work_order) {
      const open = must<Row[]>(await sb.from("asset_work_orders").select("id,status").eq("asset_id", dev.asset_id).eq("source", "iot_alert").not("status", "in", "(closed,cancelled,completed)"));
      if (!open.length) workOrder = must<Row>(await sb.from("asset_work_orders").insert({ project_id: data.projectId, asset_id: dev.asset_id, title: `IoT alarm: ${dev.name} = ${data.value}${dev.unit ?? ""}`, source: "iot_alert", work_type: "corrective", priority: "high", status: "submitted", description: `Threshold ${dev.min_threshold ?? "–"} … ${dev.max_threshold ?? "–"} breached`, created_by: context.userId }).select().single());
    }
    const health = await recalcOne(sb, data.projectId, dev.asset_id as string);
    return { breach, workOrder, health };
  });

// ---------- Facility service requests ----------
export const convertServiceRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; id: string; approve: boolean }) => z.object({ projectId: z.string().uuid(), id: z.string().uuid(), approve: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase);
    const sr = must<Row>(await sb.from("asset_service_requests").select("*").eq("id", data.id).single());
    if (!data.approve) { await sb.from("asset_service_requests").update({ status: "rejected" }).eq("id", data.id); return { ok: true }; }
    const wo = must<Row>(await sb.from("asset_work_orders").insert({ project_id: data.projectId, asset_id: sr.asset_id, title: sr.title, source: "facility_request", work_type: sr.category === "cleaning" ? "service" : "corrective", priority: sr.priority, status: "approved", description: `${sr.description ?? ""}\nRequested by: ${sr.requester ?? "—"}`, created_by: context.userId }).select().single());
    await sb.from("asset_service_requests").update({ status: "converted", work_order_id: wo.id }).eq("id", data.id);
    await audit(sb, data.projectId, context.userId, "asset_service_requests", "convert", (sr.asset_id as string) ?? null, null, { work_order: wo.wo_number });
    return { ok: true, workOrder: wo };
  });

// ---------- Lifecycle cost ----------
export const lifecycleAnalysis = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { projectId: string; assetId: string; discountRate: number; residualPct: number }) => z.object({ projectId: z.string().uuid(), assetId: z.string().uuid(), discountRate: z.number().min(0).max(50), residualPct: z.number().min(0).max(100) }).parse(d))
  .handler(async ({ data, context }) => {
    const sb = L(context.supabase);
    const a = must<Row>(await sb.from("assets").select("*").eq("id", data.assetId).single());
    const costs = must<Row[]>(await sb.from("asset_costs").select("*").eq("asset_id", data.assetId));
    const byType: Record<string, number> = {};
    for (const c of costs) byType[String(c.cost_type)] = (byType[String(c.cost_type)] ?? 0) + Number(c.amount ?? 0);
    const capital = Number(a.capital_cost ?? 0);
    const life = Number(a.useful_life_years ?? 20) || 20;
    const start = a.installed_on ? new Date(String(a.installed_on)) : new Date(String(a.created_at));
    const ageYrs = Math.max(0.25, (Date.now() - start.getTime()) / (365 * 864e5));
    const opex = costs.filter((c) => !["capital", "design", "construction", "acquisition", "disposal", "residual"].includes(String(c.cost_type)));
    const opexTotal = opex.reduce((s, c) => s + Number(c.amount ?? 0), 0);
    const annualOpex = opexTotal / ageYrs;
    const residual = Number(a.replacement_value || capital) * (data.residualPct / 100);
    const cumulative = capital + costs.reduce((s, c) => s + (c.cost_type === "residual" ? -1 : 1) * Number(c.amount ?? 0), 0);
    const remainingYrs = Math.max(0, life - ageYrs);
    const r = data.discountRate / 100;
    let npvRemaining = 0;
    for (let y = 1; y <= Math.ceil(remainingYrs); y++) npvRemaining += annualOpex / Math.pow(1 + r, y);
    const npvResidual = residual / Math.pow(1 + r, Math.ceil(remainingYrs));
    const projection = [5, 10, 20, 30].map((h) => {
      let nominal = 0, discounted = 0;
      for (let y = 1; y <= h; y++) {
        const replace = Math.abs(((ageYrs + y) % life)) < 1 ? Number(a.replacement_value || capital) : 0;
        const v = annualOpex * Math.pow(1.03, y) + replace;
        nominal += v; discounted += v / Math.pow(1 + r, y);
      }
      return { horizon: h, nominal: Math.round(nominal), discounted: Math.round(discounted) };
    });
    // Repair vs replace: keep running with rising opex vs replace now with 40% lower opex
    const horizon = 10;
    let keep = 0, replace = Number(a.replacement_value || capital);
    for (let y = 1; y <= horizon; y++) { keep += (annualOpex * Math.pow(1.08, y)) / Math.pow(1 + r, y); replace += (annualOpex * 0.6 * Math.pow(1.03, y)) / Math.pow(1 + r, y); }
    return {
      asset: { name: a.name, code: a.asset_code, currency: a.currency },
      byType, capital, cumulative: Math.round(cumulative), annualOpex: Math.round(annualOpex),
      costPerYear: Math.round(cumulative / ageYrs), ageYrs: +ageYrs.toFixed(1), remainingYrs: +remainingYrs.toFixed(1),
      remainingLifecycleCost: Math.round(annualOpex * remainingYrs), npvRemaining: Math.round(npvRemaining - npvResidual),
      discountedLcc: Math.round(capital + npvRemaining - npvResidual), residual: Math.round(residual),
      replacementYear: start.getFullYear() + Math.round(life),
      projection, scenario: { horizon, repair: Math.round(keep), replace: Math.round(replace), recommendation: keep > replace ? "Replace" : "Repair / keep" },
    };
  });

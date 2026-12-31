import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as DashboardShell } from "./DashboardShell-CPWKc6JD.mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { A as Plus, At as ClipboardList, Et as DollarSign, Ht as Camera, M as Plane, Qt as Activity, S as Send, W as LoaderCircle, Z as Layers, Zt as ArrowLeft, ft as FolderOpen, g as Sparkles, m as Trash2, n as Wrench, qt as Boxes, st as GitMerge } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as demoServerFn } from "./demo-fn-BZXVU2-Y.mjs";
import { i as CardTitle, n as CardContent, r as CardHeader, t as Card } from "./card-BXjpJ96D.mjs";
import { a as enumType, c as objectType, d as unknownType, l as recordType, s as numberType, u as stringType } from "../_libs/zod.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-CCJRliUM.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, s as DialogTrigger, t as Dialog } from "./dialog-DIo89e4g.mjs";
import { t as Label } from "./label-DBD1bRRP.mjs";
import process from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.bim-C4QyHMJ-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var requireSupabaseAuth = void 0;
var bimTableSchema = enumType([
	"bim_models",
	"bim_clashes",
	"bim_issues",
	"bim_documents",
	"bim_reality_captures",
	"bim_digital_twins",
	"bim_assets",
	"bim_asset_maintenance",
	"bim_schedule_links",
	"bim_cost_links"
]);
var listProjectsLite = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
	const { data, error } = await context.supabase.from("projects").select("id, name, code, country, currency, status").order("name");
	if (error) throw error;
	return data ?? [];
});
var getBimSummary = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ projectId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { data: rows, error } = await context.supabase.rpc("bim_project_summary", { _project_id: data.projectId });
	if (error) throw error;
	const r = (Array.isArray(rows) ? rows[0] : rows) ?? {};
	return {
		models_count: r.models_count ?? 0,
		clashes_open: r.clashes_open ?? 0,
		clashes_critical: r.clashes_critical ?? 0,
		issues_open: r.issues_open ?? 0,
		documents_published: r.documents_published ?? 0,
		twins_active: r.twins_active ?? 0,
		assets_total: r.assets_total ?? 0,
		assets_maintenance: r.assets_maintenance ?? 0
	};
});
var listBimRecords = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	table: bimTableSchema,
	limit: numberType().int().positive().max(500).optional()
}).parse(d)).handler(async ({ data, context }) => {
	const { data: rows, error } = await context.supabase.from(data.table).select("*").eq("project_id", data.projectId).order("created_at", { ascending: false }).limit(data.limit ?? 200);
	if (error) throw error;
	return rows ?? [];
});
var upsertBimRecord = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	table: bimTableSchema,
	payload: recordType(stringType(), unknownType()),
	id: stringType().uuid().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const payload = {
		...data.payload,
		project_id: data.projectId
	};
	const sb = context.supabase;
	let row;
	if (data.id) {
		const r = await sb.from(data.table).update(payload).eq("id", data.id).select().single();
		if (r.error) throw r.error;
		row = r.data;
	} else {
		const r = await sb.from(data.table).insert(payload).select().single();
		if (r.error) throw r.error;
		row = r.data;
	}
	if (data.table === "bim_clashes" && Number(payload.cost_impact ?? 0) > 0 && payload.status === "resolved") {
		const title = payload.title ?? row?.title ?? "clash";
		await sb.from("cost_items").insert({
			project_id: data.projectId,
			description: `BIM clash resolution: ${title}`,
			committed: Number(payload.cost_impact),
			actual: 0,
			source_type: "bim_clashes"
		});
	}
	return row;
});
var deleteBimRecord = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: bimTableSchema,
	id: stringType().uuid()
}).parse(d)).handler(async ({ data, context }) => {
	const { error } = await context.supabase.from(data.table).delete().eq("id", data.id);
	if (error) throw error;
	return { ok: true };
});
var recordTelemetry = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	twinId: stringType().uuid(),
	metric: stringType().min(1),
	value: numberType(),
	unit: stringType().optional()
}).parse(d)).handler(async ({ data, context }) => {
	const { error } = await context.supabase.from("bim_twin_telemetry").insert({
		project_id: data.projectId,
		twin_id: data.twinId,
		metric: data.metric,
		value: data.value,
		unit: data.unit ?? null
	});
	if (error) throw error;
	await context.supabase.from("bim_digital_twins").update({ last_sync_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", data.twinId);
	return { ok: true };
});
var listTelemetry = demoServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ twinId: stringType().uuid() }).parse(d)).handler(async ({ data, context }) => {
	const { data: rows, error } = await context.supabase.from("bim_twin_telemetry").select("*").eq("twin_id", data.twinId).order("recorded_at", { ascending: false }).limit(100);
	if (error) throw error;
	return rows ?? [];
});
var askBimAi = demoServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	projectId: stringType().uuid(),
	prompt: stringType().min(3).max(2e3),
	persona: enumType([
		"manager",
		"clash",
		"twin",
		"simulation"
	]).optional()
}).parse(d)).handler(async ({ data, context }) => {
	const apiKey = process.env.LOVABLE_API_KEY;
	if (!apiKey) throw new Error("AI gateway not configured");
	const [{ data: project }, summary, { data: clashes }, { data: twins }] = await Promise.all([
		context.supabase.from("projects").select("name, country, currency, status, progress_percent").eq("id", data.projectId).maybeSingle(),
		context.supabase.rpc("bim_project_summary", { _project_id: data.projectId }),
		context.supabase.from("bim_clashes").select("title, clash_type, severity, status, cost_impact, schedule_impact_days").eq("project_id", data.projectId).order("priority_score", { ascending: false }).limit(15),
		context.supabase.from("bim_digital_twins").select("name, twin_type, status, health_score, energy_kwh_24h").eq("project_id", data.projectId).limit(10)
	]);
	const sys = `${{
		manager: "Act as a senior BIM Manager. Review BIM coordination state, ISO 19650 compliance, and recommend corrective actions for design teams.",
		clash: "Act as a Clash Intelligence specialist. Prioritize coordination conflicts by cost, safety and schedule impact. Recommend resolution sequence.",
		twin: "Act as a Digital Twin analytics engineer. Detect anomalies in IoT telemetry, predict failures, suggest maintenance and energy optimization.",
		simulation: "Act as a 4D Construction Simulation analyst. Identify bottlenecks, sequencing risk, resource conflicts and recommend optimized scenarios."
	}[data.persona ?? "manager"]}\nYou are embedded in ETCONX BIM. Always cite numbers from the provided JSON context. Reply in concise markdown bullet points.`;
	const ctx = JSON.stringify({
		project,
		summary: Array.isArray(summary.data) ? summary.data[0] : summary.data,
		clashes,
		twins
	}).slice(0, 6e3);
	const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			model: "google/gemini-3-flash-preview",
			messages: [{
				role: "system",
				content: sys
			}, {
				role: "user",
				content: `LIVE CONTEXT JSON:\n${ctx}\n\nQUESTION: ${data.prompt}`
			}]
		})
	});
	if (resp.status === 429) throw new Error("AI rate limit reached. Try again shortly.");
	if (resp.status === 402) throw new Error("AI credits exhausted. Add credits in workspace settings.");
	if (!resp.ok) throw new Error(`AI gateway error: ${resp.status}`);
	return { answer: (await resp.json()).choices?.[0]?.message?.content ?? "(no response)" };
});
var DISCIPLINES = [
	"architectural",
	"structural",
	"mep",
	"civil",
	"landscape",
	"infrastructure",
	"other"
];
var MODEL_STATUS = [
	"wip",
	"shared",
	"published",
	"archived"
];
var SEVERITY = [
	"low",
	"medium",
	"high",
	"critical"
];
var CLASH_TYPE = [
	"hard",
	"soft",
	"clearance",
	"workflow"
];
var CLASH_STATUS = [
	"open",
	"in_review",
	"resolved",
	"approved",
	"closed"
];
var FIELDS = {
	bim_models: [
		{
			key: "name",
			label: "Model name",
			required: true
		},
		{
			key: "discipline",
			label: "Discipline",
			type: "select",
			options: DISCIPLINES.map((v) => ({
				value: v,
				label: v
			}))
		},
		{
			key: "version",
			label: "Version"
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: MODEL_STATUS.map((v) => ({
				value: v,
				label: v
			}))
		},
		{
			key: "file_format",
			label: "Format (IFC/RVT/NWD)"
		},
		{
			key: "file_size_mb",
			label: "Size (MB)",
			type: "number"
		},
		{
			key: "element_count",
			label: "Elements",
			type: "number"
		},
		{
			key: "lod",
			label: "LOD (e.g. 300)"
		},
		{
			key: "file_url",
			label: "File URL"
		},
		{
			key: "notes",
			label: "Notes",
			type: "textarea"
		}
	],
	bim_clashes: [
		{
			key: "title",
			label: "Title",
			required: true
		},
		{
			key: "clash_type",
			label: "Type",
			type: "select",
			options: CLASH_TYPE.map((v) => ({
				value: v,
				label: v
			}))
		},
		{
			key: "severity",
			label: "Severity",
			type: "select",
			options: SEVERITY.map((v) => ({
				value: v,
				label: v
			}))
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: CLASH_STATUS.map((v) => ({
				value: v,
				label: v
			}))
		},
		{
			key: "discipline_a",
			label: "Discipline A",
			type: "select",
			options: DISCIPLINES.map((v) => ({
				value: v,
				label: v
			}))
		},
		{
			key: "discipline_b",
			label: "Discipline B",
			type: "select",
			options: DISCIPLINES.map((v) => ({
				value: v,
				label: v
			}))
		},
		{
			key: "element_a",
			label: "Element A"
		},
		{
			key: "element_b",
			label: "Element B"
		},
		{
			key: "location",
			label: "Location / Grid"
		},
		{
			key: "cost_impact",
			label: "Cost impact",
			type: "number"
		},
		{
			key: "schedule_impact_days",
			label: "Delay (days)",
			type: "number"
		},
		{
			key: "priority_score",
			label: "Priority score (0-100)",
			type: "number"
		},
		{
			key: "resolution",
			label: "Resolution notes",
			type: "textarea"
		}
	],
	bim_issues: [
		{
			key: "title",
			label: "Title",
			required: true
		},
		{
			key: "severity",
			label: "Severity",
			type: "select",
			options: SEVERITY.map((v) => ({
				value: v,
				label: v
			}))
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: CLASH_STATUS.map((v) => ({
				value: v,
				label: v
			}))
		},
		{
			key: "location",
			label: "Location"
		},
		{
			key: "element_id",
			label: "Element ID"
		},
		{
			key: "due_date",
			label: "Due date",
			type: "date"
		},
		{
			key: "description",
			label: "Description",
			type: "textarea"
		}
	],
	bim_documents: [
		{
			key: "name",
			label: "Document name",
			required: true
		},
		{
			key: "doc_type",
			label: "Type (drawing/spec/report)"
		},
		{
			key: "version",
			label: "Version"
		},
		{
			key: "status",
			label: "ISO 19650 status",
			type: "select",
			options: MODEL_STATUS.map((v) => ({
				value: v,
				label: v
			}))
		},
		{
			key: "discipline",
			label: "Discipline",
			type: "select",
			options: DISCIPLINES.map((v) => ({
				value: v,
				label: v
			}))
		},
		{
			key: "file_url",
			label: "File URL"
		},
		{
			key: "file_size_mb",
			label: "Size (MB)",
			type: "number"
		},
		{
			key: "notes",
			label: "Notes",
			type: "textarea"
		}
	],
	bim_reality_captures: [
		{
			key: "name",
			label: "Capture name",
			required: true
		},
		{
			key: "capture_type",
			label: "Type",
			type: "select",
			options: [
				"lidar",
				"laser_scan",
				"drone",
				"photogrammetry",
				"satellite",
				"iot"
			].map((v) => ({
				value: v,
				label: v
			}))
		},
		{
			key: "captured_at",
			label: "Captured at",
			type: "date"
		},
		{
			key: "location",
			label: "Location"
		},
		{
			key: "area_sqm",
			label: "Area (sqm)",
			type: "number"
		},
		{
			key: "point_count",
			label: "Point count",
			type: "number"
		},
		{
			key: "deviation_mm",
			label: "Deviation (mm)",
			type: "number"
		},
		{
			key: "file_url",
			label: "File URL"
		},
		{
			key: "notes",
			label: "Notes",
			type: "textarea"
		}
	],
	bim_digital_twins: [
		{
			key: "name",
			label: "Twin name",
			required: true
		},
		{
			key: "twin_type",
			label: "Type (building/infra/equipment)"
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: [
				"active",
				"degraded",
				"offline",
				"decommissioned"
			].map((v) => ({
				value: v,
				label: v
			}))
		},
		{
			key: "iot_endpoint",
			label: "IoT endpoint URL"
		},
		{
			key: "sensors_count",
			label: "Sensors",
			type: "number"
		},
		{
			key: "health_score",
			label: "Health score (0-100)",
			type: "number"
		},
		{
			key: "energy_kwh_24h",
			label: "Energy 24h (kWh)",
			type: "number"
		},
		{
			key: "occupancy_pct",
			label: "Occupancy %",
			type: "number"
		},
		{
			key: "notes",
			label: "Notes",
			type: "textarea"
		}
	],
	bim_assets: [
		{
			key: "asset_tag",
			label: "Asset tag",
			required: true
		},
		{
			key: "name",
			label: "Name",
			required: true
		},
		{
			key: "category",
			label: "Category"
		},
		{
			key: "location",
			label: "Location"
		},
		{
			key: "manufacturer",
			label: "Manufacturer"
		},
		{
			key: "model_number",
			label: "Model"
		},
		{
			key: "serial_number",
			label: "Serial"
		},
		{
			key: "install_date",
			label: "Installed",
			type: "date"
		},
		{
			key: "warranty_until",
			label: "Warranty until",
			type: "date"
		},
		{
			key: "status",
			label: "Status",
			type: "select",
			options: [
				"operational",
				"maintenance",
				"faulty",
				"retired"
			].map((v) => ({
				value: v,
				label: v
			}))
		},
		{
			key: "maintenance_interval_days",
			label: "Maint. interval (days)",
			type: "number"
		},
		{
			key: "cost_value",
			label: "Asset value",
			type: "number"
		}
	],
	bim_asset_maintenance: [
		{
			key: "asset_id",
			label: "Asset ID (uuid)",
			required: true
		},
		{
			key: "task_type",
			label: "Task"
		},
		{
			key: "scheduled_for",
			label: "Scheduled for",
			type: "date"
		},
		{
			key: "status",
			label: "Status"
		},
		{
			key: "cost",
			label: "Cost",
			type: "number"
		},
		{
			key: "notes",
			label: "Notes",
			type: "textarea"
		}
	],
	bim_schedule_links: [
		{
			key: "element_id",
			label: "Element ID",
			required: true
		},
		{
			key: "element_name",
			label: "Element name"
		},
		{
			key: "sequence",
			label: "Sequence",
			type: "number"
		}
	],
	bim_cost_links: [
		{
			key: "element_id",
			label: "Element ID",
			required: true
		},
		{
			key: "element_name",
			label: "Element name"
		},
		{
			key: "quantity",
			label: "Quantity",
			type: "number"
		},
		{
			key: "uom",
			label: "UoM"
		},
		{
			key: "unit_cost",
			label: "Unit cost",
			type: "number"
		}
	]
};
function BimPage() {
	const listProjectsFn = useServerFn(listProjectsLite);
	const summaryFn = useServerFn(getBimSummary);
	const { data: projects } = useQuery({
		queryKey: ["bim-projects"],
		queryFn: () => listProjectsFn()
	});
	const [projectId, setProjectId] = (0, import_react.useState)(null);
	const activeProjectId = projectId ?? projects?.[0]?.id ?? null;
	const activeProject = projects?.find((p) => p.id === activeProjectId);
	const { data: summary } = useQuery({
		queryKey: ["bim-summary", activeProjectId],
		queryFn: () => summaryFn({ data: { projectId: activeProjectId } }),
		enabled: !!activeProjectId,
		refetchInterval: 6e4
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DashboardShell, {
		title: "ETCONX BIM",
		subtitle: "Digital Twin & BIM Collaboration Platform · ISO 19650, IFC, COBie",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-6 flex flex-wrap items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/apps",
				className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " All super apps"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					className: "text-xs text-muted-foreground",
					children: "Project"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: activeProjectId ?? "",
					onValueChange: setProjectId,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						className: "w-72",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select a project" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: (projects ?? []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
						value: p.id,
						children: [p.name, p.code ? ` · ${p.code}` : ""]
					}, p.id)) })]
				})]
			})]
		}), !activeProjectId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "py-12 text-center text-muted-foreground",
			children: [
				"No projects yet. ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/apps/projects/list",
					className: "text-primary hover:underline",
					children: "Create one in ETCONX Projects"
				}),
				"."
			]
		}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Boxes, { className: "h-4 w-4" }),
						label: "Models",
						value: summary?.models_count ?? 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitMerge, { className: "h-4 w-4" }),
						label: "Open clashes",
						value: summary?.clashes_open ?? 0,
						tone: summary && summary.clashes_open > 0 ? "amber" : "default"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitMerge, { className: "h-4 w-4" }),
						label: "Critical",
						value: summary?.clashes_critical ?? 0,
						tone: summary && summary.clashes_critical > 0 ? "red" : "default"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "h-4 w-4" }),
						label: "Open issues",
						value: summary?.issues_open ?? 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, { className: "h-4 w-4" }),
						label: "Published docs",
						value: summary?.documents_published ?? 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "h-4 w-4" }),
						label: "Active twins",
						value: summary?.twins_active ?? 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, { className: "h-4 w-4" }),
						label: "Assets",
						value: summary?.assets_total ?? 0
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KpiTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, { className: "h-4 w-4" }),
						label: "In maintenance",
						value: summary?.assets_maintenance ?? 0,
						tone: summary && summary.assets_maintenance > 0 ? "amber" : "default"
					})
				]
			}),
			activeProject && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 text-xs text-muted-foreground",
				children: [
					"Active: ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium text-foreground",
						children: activeProject.name
					}),
					" · ",
					activeProject.country,
					" · ",
					activeProject.currency
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				defaultValue: "models",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
						className: "flex flex-wrap h-auto",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "models",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Boxes, { className: "mr-1.5 h-3.5 w-3.5" }), "3D Models"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "fourD",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "mr-1.5 h-3.5 w-3.5" }), "4D Sequence"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "fiveD",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DollarSign, { className: "mr-1.5 h-3.5 w-3.5" }), "5D Cost"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "clashes",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitMerge, { className: "mr-1.5 h-3.5 w-3.5" }), "Clashes"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "issues",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardList, { className: "mr-1.5 h-3.5 w-3.5" }), "Coordination"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "cde",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, { className: "mr-1.5 h-3.5 w-3.5" }), "CDE (ISO 19650)"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "reality",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "mr-1.5 h-3.5 w-3.5" }), "Reality Capture"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "drones",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plane, { className: "mr-1.5 h-3.5 w-3.5" }), "Drone & GIS"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "twins",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "mr-1.5 h-3.5 w-3.5" }), "Digital Twins"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "assets",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, { className: "mr-1.5 h-3.5 w-3.5" }), "Assets (AIM)"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
								value: "ai",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "mr-1.5 h-3.5 w-3.5" }), "AI Copilot"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "models",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId: activeProjectId,
							table: "bim_models",
							title: "3D BIM Models",
							subtitle: "Multidisciplinary federated models · IFC/Revit/Navisworks"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "fourD",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId: activeProjectId,
							table: "bim_schedule_links",
							title: "4D Schedule Links",
							subtitle: "Link model elements to schedule tasks for sequencing simulation"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "fiveD",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId: activeProjectId,
							table: "bim_cost_links",
							title: "5D Cost Links",
							subtitle: "Quantity takeoff and BOQ linked to cost items"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "clashes",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId: activeProjectId,
							table: "bim_clashes",
							title: "Clash Detection",
							subtitle: "Hard, soft and clearance clashes · resolving with a cost impact auto-syncs to ETCONX cost items"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "issues",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId: activeProjectId,
							table: "bim_issues",
							title: "Model Coordination Issues",
							subtitle: "BIM issues, markups and review actions"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "cde",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId: activeProjectId,
							table: "bim_documents",
							title: "Common Data Environment",
							subtitle: "ISO 19650 document lifecycle: WIP → Shared → Published → Archived"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "reality",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId: activeProjectId,
							table: "bim_reality_captures",
							title: "Reality Capture",
							subtitle: "LiDAR, laser scans, photogrammetry, satellite, IoT"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "drones",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
							className: "text-base flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plane, { className: "h-4 w-4" }), "Drone surveys & GIS"]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								"Drone flights, orthomosaics and GIS layers are captured as reality captures with type ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									children: "drone"
								}),
								" or ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: "outline",
									children: "satellite"
								}),
								". Switch to the Reality Capture tab to register a new survey."
							]
						}) })] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "twins",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TwinsPanel, { projectId: activeProjectId })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "assets",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
							projectId: activeProjectId,
							table: "bim_assets",
							title: "Asset Information Models",
							subtitle: "Lifecycle asset registry · warranty, maintenance, COBie handover"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "ai",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AiCopilot, { projectId: activeProjectId })
					})
				]
			})
		] })]
	});
}
function KpiTile({ icon, label, value, tone = "default" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: tone === "red" ? "border-destructive/40 bg-destructive/5" : tone === "amber" ? "border-amber-500/40 bg-amber-500/5" : "",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "p-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1.5 text-xs text-muted-foreground",
				children: [icon, label]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1 font-display text-xl font-bold",
				children: value
			})]
		})
	});
}
function CrudPanel({ projectId, table, title, subtitle }) {
	const qc = useQueryClient();
	const listFn = useServerFn(listBimRecords);
	const upsertFn = useServerFn(upsertBimRecord);
	const deleteFn = useServerFn(deleteBimRecord);
	const { data: rows, isLoading } = useQuery({
		queryKey: [
			"bim",
			table,
			projectId
		],
		queryFn: () => listFn({ data: {
			projectId,
			table
		} })
	});
	const fields = FIELDS[table];
	const [open, setOpen] = (0, import_react.useState)(false);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const saveMut = useMutation({
		mutationFn: (payload) => upsertFn({ data: {
			projectId,
			table,
			payload,
			id: editing?.id
		} }),
		onSuccess: () => {
			toast.success("Saved");
			qc.invalidateQueries({ queryKey: [
				"bim",
				table,
				projectId
			] });
			qc.invalidateQueries({ queryKey: ["bim-summary", projectId] });
			setOpen(false);
			setEditing(null);
		},
		onError: (e) => toast.error(e.message)
	});
	const delMut = useMutation({
		mutationFn: (id) => deleteFn({ data: {
			table,
			id
		} }),
		onSuccess: () => {
			toast.success("Deleted");
			qc.invalidateQueries({ queryKey: [
				"bim",
				table,
				projectId
			] });
			qc.invalidateQueries({ queryKey: ["bim-summary", projectId] });
		},
		onError: (e) => toast.error(e.message)
	});
	const primaryCols = (0, import_react.useMemo)(() => fields.slice(0, 4).map((f) => f.key), [fields]);
	const titleKey = fields[0]?.key ?? "id";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
		className: "flex flex-row items-start justify-between gap-3 space-y-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
			className: "text-base",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-xs text-muted-foreground",
			children: subtitle
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
			open,
			onOpenChange: (v) => {
				setOpen(v);
				if (!v) setEditing(null);
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					onClick: () => setEditing(null),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-4 w-4" }), "New"]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "max-w-2xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: [
					editing ? "Edit" : "Create",
					" ",
					title
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DynamicForm, {
					fields,
					initial: editing ?? {},
					submitting: saveMut.isPending,
					onSubmit: (payload) => saveMut.mutate(payload)
				})]
			})]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin" }) : (rows?.length ?? 0) === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "py-6 text-center text-sm text-muted-foreground",
		children: "No records yet."
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-x-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "w-full text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
				className: "text-left text-xs uppercase text-muted-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					primaryCols.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "py-2 pr-4",
						children: fields.find((f) => f.key === c)?.label ?? c
					}, c)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "py-2 pr-4",
						children: "Updated"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "py-2" })
				] })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: "border-t border-border/60 hover:bg-accent/30",
				children: [
					primaryCols.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "py-2 pr-4",
						children: c === titleKey ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "text-left font-medium hover:underline",
							onClick: () => {
								setEditing(r);
								setOpen(true);
							},
							children: String(r[c] ?? "—")
						}) : isStatusKey(c) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "secondary",
							className: "capitalize",
							children: String(r[c] ?? "—").replace(/_/g, " ")
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: formatCell(r[c])
						})
					}, c)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "py-2 pr-4 text-xs text-muted-foreground",
						children: r.updated_at ? new Date(String(r.updated_at)).toLocaleDateString() : "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "py-2 text-right",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "icon",
							variant: "ghost",
							onClick: () => {
								if (confirm("Delete this record?")) delMut.mutate(String(r.id));
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
						})
					})
				]
			}, String(r.id))) })]
		})
	}) })] });
}
function isStatusKey(k) {
	return [
		"status",
		"severity",
		"clash_type",
		"discipline",
		"discipline_a",
		"discipline_b",
		"capture_type"
	].includes(k);
}
function formatCell(v) {
	if (v == null || v === "") return "—";
	if (typeof v === "number") return v.toLocaleString();
	return String(v);
}
function DynamicForm({ fields, initial, submitting, onSubmit }) {
	const [state, setState] = (0, import_react.useState)(() => {
		const init = {};
		for (const f of fields) init[f.key] = initial[f.key] ?? "";
		return init;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: (e) => {
			e.preventDefault();
			const payload = {};
			for (const f of fields) {
				const v = state[f.key];
				if (v === "" || v == null) continue;
				payload[f.key] = f.type === "number" ? Number(v) : v;
			}
			onSubmit(payload);
		},
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-3 md:grid-cols-2 max-h-[60vh] overflow-y-auto pr-1",
			children: fields.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: f.type === "textarea" ? "md:col-span-2" : "",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
					className: "text-xs",
					children: [f.label, f.required && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-destructive",
						children: " *"
					})]
				}), f.type === "textarea" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					rows: 3,
					value: String(state[f.key] ?? ""),
					onChange: (e) => setState((s) => ({
						...s,
						[f.key]: e.target.value
					}))
				}) : f.type === "select" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: String(state[f.key] ?? ""),
					onValueChange: (v) => setState((s) => ({
						...s,
						[f.key]: v
					})),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select…" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: f.options?.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: o.value,
						className: "capitalize",
						children: o.label.replace(/_/g, " ")
					}, o.value)) })]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: f.type === "number" ? "number" : f.type === "date" ? "date" : "text",
					placeholder: f.placeholder,
					value: String(state[f.key] ?? ""),
					onChange: (e) => setState((s) => ({
						...s,
						[f.key]: e.target.value
					})),
					required: f.required,
					step: f.type === "number" ? "any" : void 0
				})]
			}, f.key))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			type: "submit",
			disabled: submitting,
			children: [submitting && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1.5 h-4 w-4 animate-spin" }), "Save"]
		}) })]
	});
}
function TwinsPanel({ projectId }) {
	const listFn = useServerFn(listBimRecords);
	const { data: twins } = useQuery({
		queryKey: [
			"bim",
			"bim_digital_twins",
			projectId
		],
		queryFn: () => listFn({ data: {
			projectId,
			table: "bim_digital_twins"
		} })
	});
	const [selectedId, setSelectedId] = (0, import_react.useState)(null);
	const activeId = selectedId ?? (twins?.[0])?.id ?? null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudPanel, {
			projectId,
			table: "bim_digital_twins",
			title: "Digital Twins",
			subtitle: "Live BIM + IoT synchronization · sensors, sustainability, occupancy"
		}), activeId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-base",
				children: "Telemetry stream"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted-foreground",
				children: "Live IoT readings for the selected twin"
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
				value: activeId ?? "",
				onValueChange: setSelectedId,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
					className: "w-64",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Select twin" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: (twins ?? []).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
					value: String(t.id),
					children: String(t.name)
				}, String(t.id))) })]
			})]
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TelemetryPanel, {
			projectId,
			twinId: activeId
		}) })] })]
	});
}
function TelemetryPanel({ projectId, twinId }) {
	const qc = useQueryClient();
	const listFn = useServerFn(listTelemetry);
	const recordFn = useServerFn(recordTelemetry);
	const { data: rows } = useQuery({
		queryKey: ["telemetry", twinId],
		queryFn: () => listFn({ data: { twinId } }),
		refetchInterval: 15e3
	});
	const [metric, setMetric] = (0, import_react.useState)("temperature");
	const [value, setValue] = (0, import_react.useState)("");
	const [unit, setUnit] = (0, import_react.useState)("C");
	const addMut = useMutation({
		mutationFn: () => recordFn({ data: {
			projectId,
			twinId,
			metric,
			value: Number(value),
			unit
		} }),
		onSuccess: () => {
			setValue("");
			qc.invalidateQueries({ queryKey: ["telemetry", twinId] });
			toast.success("Telemetry recorded");
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-1 gap-2 md:grid-cols-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					placeholder: "Metric",
					value: metric,
					onChange: (e) => setMetric(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "number",
					step: "any",
					placeholder: "Value",
					value,
					onChange: (e) => setValue(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					placeholder: "Unit",
					value: unit,
					onChange: (e) => setUnit(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => addMut.mutate(),
					disabled: !value || addMut.isPending,
					children: [addMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mr-1 h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "mr-1 h-4 w-4" }), "Record"]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "max-h-72 overflow-y-auto rounded-md border border-border/60",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "text-left text-xs uppercase text-muted-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "py-2 px-3",
							children: "Metric"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "py-2 px-3",
							children: "Value"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "py-2 px-3",
							children: "Unit"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "py-2 px-3",
							children: "Recorded"
						})
					] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [(rows ?? []).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-t border-border/60",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "py-2 px-3",
							children: String(r.metric)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "py-2 px-3 font-mono",
							children: Number(r.value).toLocaleString()
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "py-2 px-3 text-muted-foreground",
							children: String(r.unit ?? "")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "py-2 px-3 text-xs text-muted-foreground",
							children: new Date(String(r.recorded_at)).toLocaleString()
						})
					]
				}, String(r.id))), (rows?.length ?? 0) === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
					colSpan: 4,
					className: "py-6 text-center text-sm text-muted-foreground",
					children: "No telemetry yet."
				}) })] })]
			})
		})]
	});
}
function AiCopilot({ projectId }) {
	const askFn = useServerFn(askBimAi);
	const [persona, setPersona] = (0, import_react.useState)("manager");
	const [prompt, setPrompt] = (0, import_react.useState)("");
	const [history, setHistory] = (0, import_react.useState)([]);
	const askMut = useMutation({
		mutationFn: () => askFn({ data: {
			projectId,
			prompt,
			persona
		} }),
		onSuccess: (res) => {
			setHistory((h) => [{
				q: prompt,
				a: res.answer
			}, ...h]);
			setPrompt("");
		},
		onError: (e) => toast.error(e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, {
		className: "text-base flex items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-primary" }), "AI BIM Copilot"]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-1 text-xs text-muted-foreground",
		children: "Powered by live BIM, clash, twin and project data. Switch persona for specialised analysis."
	})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					"manager",
					"clash",
					"twin",
					"simulation"
				].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: persona === p ? "default" : "outline",
					onClick: () => setPersona(p),
					className: "capitalize",
					children: p
				}, p))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					"Which clashes should we resolve first based on cost and safety impact?",
					"Are any digital twins showing anomalies?",
					"Generate an ISO 19650 BIM coordination report summary.",
					"Predict the next maintenance windows for the asset portfolio."
				].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "ghost",
					className: "text-xs",
					onClick: () => setPrompt(s),
					children: s
				}, s))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					rows: 2,
					placeholder: "Ask about clashes, models, twins, ISO 19650 compliance, maintenance…",
					value: prompt,
					onChange: (e) => setPrompt(e.target.value)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => askMut.mutate(),
					disabled: !prompt.trim() || askMut.isPending,
					children: askMut.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: history.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-border/60 bg-card/40 p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mb-2 text-xs text-muted-foreground",
						children: ["Q: ", h.q]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "prose prose-sm prose-invert max-w-none whitespace-pre-wrap text-sm",
						children: h.a
					})]
				}, i))
			})
		]
	})] });
}
//#endregion
export { BimPage as component };

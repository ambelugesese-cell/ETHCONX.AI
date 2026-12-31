import { a as enumType, c as objectType, i as coerce, u as stringType } from "../_libs/zod.mjs";
import { d as getRequest } from "./esm-DfWlTJug.mjs";
import { n as createMiddleware } from "./createStart-DwZhSttb.mjs";
import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import process from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/marketplace-B71fItTK.js
var requireSupabaseAuth = createMiddleware({ type: "function" }).server(async ({ next }) => {
	const SUPABASE_URL = process.env.SUPABASE_URL;
	const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
	if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
		const message = `Missing Supabase environment variable(s): ${[...!SUPABASE_URL ? ["SUPABASE_URL"] : [], ...!SUPABASE_PUBLISHABLE_KEY ? ["SUPABASE_PUBLISHABLE_KEY"] : []].join(", ")}. Connect Supabase in Lovable Cloud.`;
		console.error(`[Supabase] ${message}`);
		throw new Error(message);
	}
	const request = getRequest();
	if (!request?.headers) throw new Error("Unauthorized: No request headers available");
	const authHeader = request.headers.get("authorization");
	if (!authHeader) throw new Error("Unauthorized: No authorization header provided");
	if (!authHeader.startsWith("Bearer ")) throw new Error("Unauthorized: Only Bearer tokens are supported");
	const token = authHeader.replace("Bearer ", "");
	if (!token) throw new Error("Unauthorized: No token provided");
	const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
		global: { headers: { Authorization: `Bearer ${token}` } },
		auth: {
			storage: void 0,
			persistSession: false,
			autoRefreshToken: false
		}
	});
	const { data, error } = await supabase.auth.getClaims(token);
	if (error || !data?.claims) throw new Error("Unauthorized: Invalid token");
	if (!data.claims.sub) throw new Error("Unauthorized: No user ID found in token");
	return next({ context: {
		supabase,
		userId: data.claims.sub,
		claims: data.claims
	} });
});
var KINDS = [
	"product",
	"equipment",
	"material",
	"contractor",
	"consultant",
	"worker",
	"service"
];
var TABLES = [
	"listings",
	"orders",
	"order_items",
	"engagements",
	"tenders",
	"bids",
	"verifications",
	"payments",
	"shipments",
	"messages",
	"notifications",
	"audit",
	"members"
];
var text = stringType().trim().max(1e4);
var required = text.min(1);
var uuid = stringType().uuid();
var number = coerce.number().finite().nonnegative();
var date = stringType().regex(/^\d{4}-\d{2}-\d{2}$/);
var project = uuid.nullable().optional();
var listingSchema = objectType({
	organization_id: uuid,
	supplier_id: uuid.nullable().optional(),
	kind: enumType(KINDS),
	title: required.max(180),
	category: required.max(120),
	description: text.default(""),
	specifications: text.default(""),
	brand: text.default(""),
	country: required.default("Ethiopia"),
	city: text.default(""),
	currency: stringType().regex(/^[A-Z]{3}$/).default("ETB"),
	price: number,
	unit: required.default("unit"),
	stock: number.default(0),
	minimum_quantity: coerce.number().positive().default(1),
	status: enumType([
		"draft",
		"published",
		"paused",
		"archived"
	]).default("draft")
});
var createSchemas = {
	listings: listingSchema,
	engagements: objectType({
		listing_id: uuid,
		requester_org_id: uuid,
		provider_org_id: uuid,
		project_id: project,
		kind: enumType([
			"rental",
			"contractor",
			"consultation",
			"application",
			"service"
		]),
		start_date: date,
		end_date: date,
		quantity: coerce.number().positive().default(1),
		amount: number.default(0),
		currency: required.default("ETB"),
		notes: text.default("")
	}).refine((x) => x.end_date >= x.start_date, "End date must follow start date"),
	tenders: objectType({
		organization_id: uuid,
		project_id: project,
		title: required,
		description: text.default(""),
		criteria: required,
		country: required.default("Ethiopia"),
		currency: stringType().regex(/^[A-Z]{3}$/).default("ETB"),
		budget: number.default(0),
		deadline: stringType().datetime({ offset: true })
	}),
	bids: objectType({
		tender_id: uuid,
		organization_id: uuid,
		technical_proposal: required,
		amount: coerce.number().positive()
	}),
	verifications: objectType({
		organization_id: uuid,
		supplier_id: uuid,
		license_number: required,
		tax_id: required,
		expiry_date: date,
		notes: text.default("")
	}),
	payments: objectType({
		order_id: uuid.nullable().optional(),
		engagement_id: uuid.nullable().optional(),
		buyer_org_id: uuid,
		seller_org_id: uuid,
		amount: coerce.number().positive(),
		currency: required,
		milestone: required,
		notes: text.default("")
	}).refine((x) => !!x.order_id !== !!x.engagement_id, "Choose one order or engagement"),
	shipments: objectType({
		order_id: uuid,
		carrier_org_id: uuid.nullable().optional(),
		carrier_name: required,
		vehicle: text.default(""),
		origin: required,
		destination: required,
		scheduled_date: date
	}),
	messages: objectType({
		sender_org_id: uuid,
		recipient_org_id: uuid,
		body: required.max(4e3)
	}),
	members: objectType({
		organization_id: uuid,
		user_id: uuid,
		role: enumType([
			"admin",
			"buyer",
			"seller",
			"finance",
			"compliance",
			"logistics",
			"viewer"
		])
	})
};
var ACTIONS = {
	listings: {
		draft: ["published"],
		published: ["paused", "archived"],
		paused: ["published", "archived"]
	},
	orders: {
		placed: ["accepted", "cancelled"],
		accepted: ["dispatched"],
		dispatched: ["delivered"],
		delivered: ["completed"]
	},
	engagements: {
		requested: [
			"accepted",
			"rejected",
			"cancelled"
		],
		accepted: ["active"],
		active: ["completed"]
	},
	tenders: {
		draft: ["open", "cancelled"],
		open: ["evaluation", "cancelled"],
		evaluation: ["awarded"]
	},
	bids: {
		submitted: [
			"shortlisted",
			"rejected",
			"awarded"
		],
		shortlisted: ["awarded", "rejected"]
	},
	verifications: {
		submitted: ["under_review"],
		under_review: ["approved", "rejected"],
		approved: ["expired"]
	},
	payments: { pending_provider: ["disputed", "cancelled"] },
	shipments: {
		booked: ["picked_up"],
		picked_up: ["in_transit"],
		in_transit: ["delivered", "exception"],
		exception: ["in_transit"]
	}
};
function validateTransition(table, from, to) {
	if (!ACTIONS[table]?.[from]?.includes(to)) throw new Error("This workflow transition is not allowed");
}
function csv(rows) {
	const keys = [...new Set(rows.flatMap(Object.keys))];
	const esc = (v) => "\"" + String(v ?? "").replace(/^[=+@-]/, "'$&").replace(/"/g, "\"\"") + "\"";
	return [keys.map(esc).join(","), ...rows.map((r) => keys.map((k) => esc(typeof r[k] === "object" ? JSON.stringify(r[k]) : r[k])).join(","))].join("\n");
}
//#endregion
export { listingSchema as a, csv as i, TABLES as n, requireSupabaseAuth as o, createSchemas as r, validateTransition as s, ACTIONS as t };

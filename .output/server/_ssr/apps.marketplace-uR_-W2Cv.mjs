import { _ as createFileRoute, g as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as enumType, c as objectType, d as unknownType, l as recordType, r as booleanType, s as numberType, u as stringType } from "../_libs/zod.mjs";
import { n as queryOptions } from "../_libs/tanstack__react-query.mjs";
import { a as TSS_SERVER_FUNCTION, l as createServerFn } from "./esm-DfWlTJug.mjs";
import { n as TABLES, o as requireSupabaseAuth, r as createSchemas } from "./marketplace-B71fItTK.mjs";
import { t as getServerFnById } from "../__23tanstack-start-server-fn-resolver-D8pFfg73.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.marketplace-uR_-W2Cv.js
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var marketplaceContext = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("0623e25c1a2c593bd34fb044b5ef1a418010b10d5255630016e71b7bae5cf08f"));
var createMarketOrganization = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	name: stringType().trim().min(2).max(160),
	country: stringType().trim().min(2).max(80)
}).parse(d)).handler(createSsrRpc("7c2be285de00a0157d7cd65e112d2e722434685b7146ac6cd21901aa88f4b5fd"));
var marketSummary = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ orgId: stringType().uuid() }).parse(d)).handler(createSsrRpc("cd4cdc88fad5e5141e8eaa285bef10a4ebcb8755b28d18b7fce1e012abdfbeb3"));
var listMarketRows = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: enumType(TABLES),
	orgId: stringType().uuid(),
	kind: stringType().max(30).optional(),
	q: stringType().max(120).optional(),
	status: stringType().max(30).optional(),
	country: stringType().max(80).optional(),
	page: numberType().int().min(0).max(1e5).default(0),
	parentId: stringType().uuid().optional(),
	scope: stringType().optional()
}).parse(d)).handler(createSsrRpc("9b4262c6c47a5b2749692aa16344a98e761b63122b84c1e106ed571c676d33dd"));
var saveMarketRow = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => {
	const base = objectType({
		table: enumType([
			"listings",
			"engagements",
			"tenders",
			"bids",
			"verifications",
			"payments",
			"shipments",
			"messages",
			"members"
		]),
		row: recordType(unknownType()),
		id: stringType().uuid().optional()
	}).parse(d);
	return {
		...base,
		row: createSchemas[base.table].parse(base.row)
	};
}).handler(createSsrRpc("58ebbb374af0c31646402a79566c9657b36a5d7d58a3ed33d9a5c85a13d14bc8"));
var marketAction = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	table: enumType(TABLES),
	id: stringType().uuid(),
	status: stringType().max(30),
	notes: stringType().max(4e3).default(""),
	score: numberType().min(0).max(100).optional()
}).parse(d)).handler(createSsrRpc("2e323d5ca53991f70c54c0b86177af89f48e611ff0148ab7cc1f7cae0dac8189"));
var marketCart = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("4d7e65092bfe7d0c4b73e9df8f75e1da55caf44ed21887a6cc78bff2e93add11"));
var changeMarketCart = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	listingId: stringType().uuid(),
	quantity: numberType().positive(),
	saved: booleanType().default(false),
	remove: booleanType().default(false)
}).parse(d)).handler(createSsrRpc("51d411b96661a9f6c978338e8578300496064e1ad136afeb7c11544b90a996be"));
var checkoutMarket = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	orgId: stringType().uuid(),
	address: stringType().trim().min(5).max(2e3),
	projectId: stringType().uuid().optional()
}).parse(d)).handler(createSsrRpc("f334f3a5aa94a7bd3cf106d55599834951fa8a43bdf1a00f4941b822e935851e"));
var markMarketRead = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(createSsrRpc("e3c8aeceed481767d6ebf0f5be34e2d61b9776b5825027564182015ab789eda2"));
var askMarketplaceAi = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	orgId: stringType().uuid(),
	question: stringType().trim().min(3).max(4e3)
}).parse(d)).handler(createSsrRpc("13b02065ec7634f525e72baa516f08a1c3250e39db5b8fdaea636df5e784a7d9"));
var removeMarketplaceMember = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(createSsrRpc("91fa050b2b25145c29928945ad577efb26fcb8a65492e59d82f6107f85090b80"));
var contextOptions = () => queryOptions({
	queryKey: ["marketplace-context"],
	queryFn: () => marketplaceContext()
});
var $$splitComponentImporter = () => import("./apps.marketplace-DDPgXlz-.mjs");
var $$splitNotFoundComponentImporter = () => import("./apps.marketplace-BJCsCkFQ.mjs");
var $$splitErrorComponentImporter = () => import("./apps.marketplace-eZCn6iZ2.mjs");
var Route = createFileRoute("/_authenticated/apps/marketplace")({
	validateSearch: (s) => ({
		module: typeof s.module === "string" ? s.module : void 0,
		q: typeof s.q === "string" ? s.q : void 0,
		status: typeof s.status === "string" ? s.status : void 0,
		country: typeof s.country === "string" ? s.country : void 0,
		scope: typeof s.scope === "string" ? s.scope : void 0,
		page: Number.isFinite(Number(s.page)) ? Math.max(0, Number(s.page)) : 0,
		org: typeof s.org === "string" ? s.org : void 0
	}),
	loader: ({ context }) => context.queryClient.ensureQueryData(contextOptions()),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent"),
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
	head: () => ({ meta: [
		{ title: "ETCONX Marketplace — Construction Commerce" },
		{
			name: "description",
			content: "Buy construction materials, reserve equipment, engage professionals and manage tenders, verification and logistics in one ETCONX workspace."
		},
		{
			property: "og:title",
			content: "ETCONX Marketplace"
		},
		{
			property: "og:description",
			content: "Integrated construction commerce, built for Ethiopia and beyond."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { contextOptions as a, markMarketRead as c, marketSummary as d, removeMarketplaceMember as f, checkoutMarket as i, marketAction as l, askMarketplaceAi as n, createMarketOrganization as o, saveMarketRow as p, changeMarketCart as r, listMarketRows as s, Route as t, marketCart as u };

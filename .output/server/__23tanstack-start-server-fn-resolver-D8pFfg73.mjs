//#region node_modules/.nitro/vite/services/ssr/assets/__23tanstack-start-server-fn-resolver-D8pFfg73.js
var manifest = {
	"0623e25c1a2c593bd34fb044b5ef1a418010b10d5255630016e71b7bae5cf08f": {
		functionName: "marketplaceContext_createServerFn_handler",
		importer: () => import("./_ssr/marketplace.functions-DlRPK47u.mjs")
	},
	"13b02065ec7634f525e72baa516f08a1c3250e39db5b8fdaea636df5e784a7d9": {
		functionName: "askMarketplaceAi_createServerFn_handler",
		importer: () => import("./_ssr/marketplace.functions-DlRPK47u.mjs")
	},
	"2e323d5ca53991f70c54c0b86177af89f48e611ff0148ab7cc1f7cae0dac8189": {
		functionName: "marketAction_createServerFn_handler",
		importer: () => import("./_ssr/marketplace.functions-DlRPK47u.mjs")
	},
	"4d7e65092bfe7d0c4b73e9df8f75e1da55caf44ed21887a6cc78bff2e93add11": {
		functionName: "marketCart_createServerFn_handler",
		importer: () => import("./_ssr/marketplace.functions-DlRPK47u.mjs")
	},
	"51d411b96661a9f6c978338e8578300496064e1ad136afeb7c11544b90a996be": {
		functionName: "changeMarketCart_createServerFn_handler",
		importer: () => import("./_ssr/marketplace.functions-DlRPK47u.mjs")
	},
	"58ebbb374af0c31646402a79566c9657b36a5d7d58a3ed33d9a5c85a13d14bc8": {
		functionName: "saveMarketRow_createServerFn_handler",
		importer: () => import("./_ssr/marketplace.functions-DlRPK47u.mjs")
	},
	"7c2be285de00a0157d7cd65e112d2e722434685b7146ac6cd21901aa88f4b5fd": {
		functionName: "createMarketOrganization_createServerFn_handler",
		importer: () => import("./_ssr/marketplace.functions-DlRPK47u.mjs")
	},
	"91fa050b2b25145c29928945ad577efb26fcb8a65492e59d82f6107f85090b80": {
		functionName: "removeMarketplaceMember_createServerFn_handler",
		importer: () => import("./_ssr/marketplace.functions-DlRPK47u.mjs")
	},
	"9b4262c6c47a5b2749692aa16344a98e761b63122b84c1e106ed571c676d33dd": {
		functionName: "listMarketRows_createServerFn_handler",
		importer: () => import("./_ssr/marketplace.functions-DlRPK47u.mjs")
	},
	"cd4cdc88fad5e5141e8eaa285bef10a4ebcb8755b28d18b7fce1e012abdfbeb3": {
		functionName: "marketSummary_createServerFn_handler",
		importer: () => import("./_ssr/marketplace.functions-DlRPK47u.mjs")
	},
	"e3c8aeceed481767d6ebf0f5be34e2d61b9776b5825027564182015ab789eda2": {
		functionName: "markMarketRead_createServerFn_handler",
		importer: () => import("./_ssr/marketplace.functions-DlRPK47u.mjs")
	},
	"f334f3a5aa94a7bd3cf106d55599834951fa8a43bdf1a00f4941b822e935851e": {
		functionName: "checkoutMarket_createServerFn_handler",
		importer: () => import("./_ssr/marketplace.functions-DlRPK47u.mjs")
	}
};
async function getServerFnById(id, access) {
	const serverFnInfo = manifest[id];
	if (!serverFnInfo) throw new Error("Server function info not found for " + id);
	const fnModule = serverFnInfo.module ??= await serverFnInfo.importer();
	if (!fnModule) throw new Error("Server function module not resolved for " + id);
	const action = fnModule[serverFnInfo.functionName];
	if (!action) throw new Error("Server function module export not resolved for serverFn ID: " + id);
	return action;
}
//#endregion
export { getServerFnById as t };

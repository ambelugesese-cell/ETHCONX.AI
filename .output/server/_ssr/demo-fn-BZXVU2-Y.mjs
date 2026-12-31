//#region node_modules/.nitro/vite/services/ssr/assets/demo-fn-BZXVU2-Y.js
var now = (/* @__PURE__ */ new Date()).toISOString();
var DEMO_TABLES = {
	portfolios: [{
		id: "port-001",
		name: "East Africa Transport Corridor",
		description: "Strategic rail, highway, and logistics hub investments across East Africa.",
		region: "East Africa",
		strategic_objective: "Reduce regional freight transit times by 35%",
		capital_allocation: 125e7,
		currency: "USD",
		esg_score: 84,
		created_at: now
	}, {
		id: "port-002",
		name: "West Africa Clean Energy & Urban Grid",
		description: "Solar microgrids, transmission lines, and smart urban substations.",
		region: "West Africa",
		strategic_objective: "Deliver 450 MW of clean grid capacity",
		capital_allocation: 68e7,
		currency: "USD",
		esg_score: 91,
		created_at: now
	}],
	programs: [{
		id: "prog-001",
		portfolio_id: "port-001",
		name: "Nairobi–Mombasa Expressway Modernization",
		description: "Widening, smart tolling, and bridge rehabilitation.",
		status: "active",
		health: "green",
		start_date: "2025-02-01",
		end_date: "2027-11-30",
		created_at: now
	}, {
		id: "prog-002",
		portfolio_id: "port-002",
		name: "Accra Smart Civic & Transit Hub",
		description: "Net-zero multimodal terminal and civic complex.",
		status: "active",
		health: "amber",
		start_date: "2025-05-15",
		end_date: "2028-03-31",
		created_at: now
	}],
	projects: [
		{
			id: "proj-001",
			program_id: "prog-001",
			code: "NME-101",
			name: "Athi River Viaduct & Interchange",
			description: "4.2 km elevated viaduct and smart interchange.",
			status: "active",
			health: "green",
			country: "Kenya",
			city: "Nairobi",
			latitude: -1.456,
			longitude: 36.978,
			budget: 145e6,
			actual_cost: 684e5,
			currency: "USD",
			progress_pct: 48,
			start_date: "2025-03-01",
			end_date: "2027-06-30",
			created_at: now
		},
		{
			id: "proj-002",
			program_id: "prog-002",
			code: "ASH-204",
			name: "Accra Central Multimodal Terminal",
			description: "Solar-roofed BRT & rail interchange with retail concourse.",
			status: "active",
			health: "amber",
			country: "Ghana",
			city: "Accra",
			latitude: 5.56,
			longitude: -.205,
			budget: 92e6,
			actual_cost: 412e5,
			currency: "USD",
			progress_pct: 42,
			start_date: "2025-06-01",
			end_date: "2027-12-15",
			created_at: now
		},
		{
			id: "proj-003",
			program_id: "prog-001",
			code: "KGL-309",
			name: "Kigali Green Innovation District",
			description: "LEED Platinum commercial & research campus.",
			status: "planning",
			health: "green",
			country: "Rwanda",
			city: "Kigali",
			latitude: -1.944,
			longitude: 30.061,
			budget: 64e6,
			actual_cost: 85e5,
			currency: "USD",
			progress_pct: 15,
			start_date: "2026-01-10",
			end_date: "2028-08-20",
			created_at: now
		}
	],
	schedule_tasks: [
		{
			id: "task-001",
			project_id: "proj-001",
			name: "Piling & Substructure Foundations",
			start_date: "2025-03-15",
			end_date: "2025-09-30",
			progress: 100,
			status: "completed",
			is_critical: true,
			created_at: now
		},
		{
			id: "task-002",
			project_id: "proj-001",
			name: "Precast Box Girder Erection",
			start_date: "2025-10-01",
			end_date: "2026-08-30",
			progress: 62,
			status: "in_progress",
			is_critical: true,
			created_at: now
		},
		{
			id: "task-003",
			project_id: "proj-002",
			name: "Steel Roof Truss Fabrication",
			start_date: "2025-11-01",
			end_date: "2026-05-15",
			progress: 75,
			status: "in_progress",
			is_critical: true,
			created_at: now
		}
	],
	risks: [{
		id: "risk-001",
		project_id: "proj-001",
		title: "Monsoon seasonal drainage delays",
		severity: "medium",
		probability: .4,
		impact: .6,
		status: "mitigated",
		mitigation: "Pre-installed temporary box culverts and dewatering pumps.",
		created_at: now
	}, {
		id: "risk-002",
		project_id: "proj-002",
		title: "Imported structural steel customs lead time",
		severity: "high",
		probability: .55,
		impact: .8,
		status: "open",
		mitigation: "Dual-sourcing from Tema port bonded warehouse.",
		created_at: now
	}],
	issues: [{
		id: "iss-001",
		project_id: "proj-001",
		title: "Utility fiber relocation at Chainage 2+400",
		priority: "high",
		status: "in_progress",
		created_at: now
	}],
	project_milestones: [{
		id: "ms-001",
		project_id: "proj-001",
		title: "Viaduct Deck Closure",
		due_date: "2026-09-15",
		status: "on_track",
		created_at: now
	}],
	assets: [{
		id: "ast-001",
		name: "Liebherr 280 EC-H Tower Crane #4",
		asset_tag: "ETX-CRN-004",
		category: "Heavy Lifting",
		status: "operational",
		health_score: 94,
		location: "Athi River Site A",
		created_at: now
	}, {
		id: "ast-002",
		name: "CAT 336 Hydraulic Excavator",
		asset_tag: "ETX-EXC-012",
		category: "Earthmoving",
		status: "maintenance",
		health_score: 76,
		location: "Accra Terminal Zone 2",
		created_at: now
	}],
	work_orders: [{
		id: "wo-001",
		asset_id: "ast-002",
		title: "500-Hour Hydraulic Filter & Seal Service",
		status: "in_progress",
		priority: "high",
		due_date: "2026-04-10",
		created_at: now
	}],
	contracts: [{
		id: "con-001",
		project_id: "proj-001",
		title: "FIDIC Silver Book — Athi River Viaduct EPC",
		contractor_name: "Pan-African Civil Works Ltd",
		value: 142e6,
		currency: "USD",
		status: "active",
		signed_at: "2025-02-20",
		created_at: now
	}],
	tenders: [{
		id: "ten-001",
		title: "Solar Microgrid & Battery Storage Package — Accra",
		category: "MEP & Energy",
		budget: 185e5,
		currency: "USD",
		status: "open",
		closing_date: "2026-05-30",
		created_at: now
	}],
	marketplace_listings: [{
		id: "mkt-001",
		title: "Grade 500B Rebar — 2,500 MT Lot",
		category: "Structural Steel",
		price: 780,
		unit: "MT",
		currency: "USD",
		supplier_name: "Mombasa Steel Mills",
		location: "Mombasa, Kenya",
		verified: true,
		status: "active",
		created_at: now
	}, {
		id: "mkt-002",
		title: "Low-Carbon CEM III/A Concrete Supply",
		category: "Concrete & Aggregates",
		price: 112,
		unit: "m³",
		currency: "USD",
		supplier_name: "Tema EcoCrete",
		location: "Tema, Ghana",
		verified: true,
		status: "active",
		created_at: now
	}],
	demo_requests: [{
		id: "demo-001",
		full_name: "Amara Okafor",
		organization_name: "Lagos State Infrastructure Board",
		job_title: "Director of Capital Projects",
		country: "Nigeria",
		email: "a.okafor@lsib.gov.ng",
		organization_type: "Government Agency",
		status: "scheduled",
		created_at: now
	}]
};
function createQueryBuilder(table) {
	if (!DEMO_TABLES[table]) DEMO_TABLES[table] = [];
	const rows = DEMO_TABLES[table];
	const filters = [];
	let orderBy = null;
	let limitCount = null;
	let mode = "select";
	let payload = null;
	let isSingle = false;
	const execute = async () => {
		if (mode === "insert") {
			const inserted = (Array.isArray(payload) ? payload : [payload]).map((item) => ({
				id: item.id || `${table}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
				created_at: item.created_at || (/* @__PURE__ */ new Date()).toISOString(),
				...item
			}));
			rows.unshift(...inserted);
			return {
				data: isSingle ? inserted[0] : inserted,
				error: null,
				count: inserted.length
			};
		}
		if (mode === "upsert") {
			const items = Array.isArray(payload) ? payload : [payload];
			const result = [];
			for (const item of items) {
				const idx = item.id ? rows.findIndex((r) => r.id === item.id) : -1;
				if (idx >= 0) {
					rows[idx] = {
						...rows[idx],
						...item,
						updated_at: (/* @__PURE__ */ new Date()).toISOString()
					};
					result.push(rows[idx]);
				} else {
					const created = {
						id: item.id || `${table}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
						created_at: item.created_at || (/* @__PURE__ */ new Date()).toISOString(),
						...item
					};
					rows.unshift(created);
					result.push(created);
				}
			}
			return {
				data: isSingle ? result[0] : result,
				error: null,
				count: result.length
			};
		}
		if (mode === "update") {
			const updated = [];
			for (let i = 0; i < rows.length; i++) if (filters.every((f) => f(rows[i]))) {
				rows[i] = {
					...rows[i],
					...payload,
					updated_at: (/* @__PURE__ */ new Date()).toISOString()
				};
				updated.push(rows[i]);
			}
			return {
				data: isSingle ? updated[0] ?? null : updated,
				error: null,
				count: updated.length
			};
		}
		if (mode === "delete") {
			const remaining = [];
			const deleted = [];
			for (const r of rows) if (filters.every((f) => f(r))) deleted.push(r);
			else remaining.push(r);
			DEMO_TABLES[table] = remaining;
			return {
				data: isSingle ? deleted[0] ?? null : deleted,
				error: null,
				count: deleted.length
			};
		}
		let result = rows.filter((r) => filters.every((f) => f(r)));
		if (orderBy) {
			const { col, asc } = orderBy;
			result = [...result].sort((a, b) => {
				const va = a?.[col] ?? "";
				const vb = b?.[col] ?? "";
				if (va < vb) return asc ? -1 : 1;
				if (va > vb) return asc ? 1 : -1;
				return 0;
			});
		}
		const total = result.length;
		if (limitCount !== null) result = result.slice(0, limitCount);
		return {
			data: isSingle ? result[0] ?? null : result,
			error: null,
			count: total
		};
	};
	const builder = {
		select: () => builder,
		insert: (data) => {
			mode = "insert";
			payload = data;
			return builder;
		},
		update: (data) => {
			mode = "update";
			payload = data;
			return builder;
		},
		upsert: (data) => {
			mode = "upsert";
			payload = data;
			return builder;
		},
		delete: () => {
			mode = "delete";
			return builder;
		},
		eq: (col, val) => {
			filters.push((r) => r?.[col] === val);
			return builder;
		},
		neq: (col, val) => {
			filters.push((r) => r?.[col] !== val);
			return builder;
		},
		gte: (col, val) => {
			filters.push((r) => r?.[col] >= val);
			return builder;
		},
		lte: (col, val) => {
			filters.push((r) => r?.[col] <= val);
			return builder;
		},
		in: (col, vals) => {
			filters.push((r) => Array.isArray(vals) && vals.includes(r?.[col]));
			return builder;
		},
		ilike: (col, pattern) => {
			const needle = pattern.replace(/%/g, "").toLowerCase();
			filters.push((r) => String(r?.[col] ?? "").toLowerCase().includes(needle));
			return builder;
		},
		or: () => builder,
		order: (col, opts) => {
			orderBy = {
				col,
				asc: opts?.ascending ?? true
			};
			return builder;
		},
		limit: (n) => {
			limitCount = n;
			return builder;
		},
		single: () => {
			isSingle = true;
			return execute();
		},
		maybeSingle: () => {
			isSingle = true;
			return execute();
		},
		then: (resolve, reject) => execute().then(resolve, reject)
	};
	return builder;
}
var demoDb = {
	from: (table) => createQueryBuilder(table),
	rpc: async () => ({
		data: null,
		error: null
	}),
	storage: { from: () => ({
		createSignedUploadUrl: async (path) => ({
			data: {
				signedUrl: "",
				path,
				token: "demo-token"
			},
			error: null
		}),
		createSignedUrl: async (path) => ({
			data: { signedUrl: path },
			error: null
		}),
		getPublicUrl: (path) => ({ data: { publicUrl: path } })
	}) }
};
function demoServerFn(_opts) {
	let validator;
	const chain = {
		middleware: (_mw) => chain,
		inputValidator: (fn) => {
			validator = fn;
			return chain;
		},
		validator: (fn) => {
			validator = fn;
			return chain;
		},
		handler: (fn) => {
			return async (opts) => {
				return fn({
					data: validator ? validator(opts?.data) : opts?.data,
					context: {
						userId: "demo-user-001",
						supabase: demoDb
					}
				});
			};
		}
	};
	return chain;
}
//#endregion
export { demoServerFn as t };

import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-arrow+[...].mjs";
import { W as LoaderCircle, t as X } from "../_libs/lucide-react.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as CardContent, t as Card } from "./card-BXjpJ96D.mjs";
import { g as getProjectsMapFacets, h as getProjectsMap } from "./projects.functions-CqXcLwQ4.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Dg1urBTx.mjs";
import { o as keepPreviousData } from "../_libs/tanstack__query-core.mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-Bq5vK6RO.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Badge } from "./badge-D1Dupn2y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/apps.projects.map-CYOzwcm9.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var RISK_COLORS$1 = {
	low: "#16a34a",
	medium: "#eab308",
	high: "#f97316",
	critical: "#dc2626"
};
function ProjectsMap({ markers }) {
	const containerRef = (0, import_react.useRef)(null);
	const mapRef = (0, import_react.useRef)(null);
	const layerRef = (0, import_react.useRef)(null);
	const [ready, setReady] = (0, import_react.useState)(false);
	const libsRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		(async () => {
			const L = await import("../_libs/leaflet.mjs").then((n) => /* @__PURE__ */ __toESM(n.t()));
			await Promise.resolve({});
			await Promise.resolve({});
			await Promise.resolve({});
			await import("../_libs/leaflet.markercluster.mjs").then((n) => /* @__PURE__ */ __toESM(n.t()));
			if (cancelled || !containerRef.current) return;
			libsRef.current = { L };
			const center = markers.length ? [markers.reduce((s, m) => s + m.latitude, 0) / markers.length, markers.reduce((s, m) => s + m.longitude, 0) / markers.length] : [9, 20];
			const map = L.map(containerRef.current, { scrollWheelZoom: true }).setView(center, markers.length ? 3 : 2);
			L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a>" }).addTo(map);
			mapRef.current = map;
			setReady(true);
		})();
		return () => {
			cancelled = true;
			mapRef.current?.remove?.();
			mapRef.current = null;
			layerRef.current = null;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!ready || !libsRef.current || !mapRef.current) return;
		const { L } = libsRef.current;
		const map = mapRef.current;
		if (layerRef.current) map.removeLayer(layerRef.current);
		const cluster = L.markerClusterGroup({
			chunkedLoading: true,
			spiderfyOnMaxZoom: true,
			showCoverageOnHover: false
		});
		markers.forEach((m) => {
			const color = RISK_COLORS$1[m.risk_level ?? "low"];
			const icon = L.divIcon({
				className: "etx-marker",
				html: `<span style="display:block;width:18px;height:18px;border-radius:9999px;background:${color};border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.35)"></span>`,
				iconSize: [18, 18],
				iconAnchor: [9, 9]
			});
			const popup = `
        <div style="min-width:200px">
          <div style="font-weight:600;margin-bottom:2px">${escapeHtml(m.name)}</div>
          <div style="font-size:12px;color:#666">${escapeHtml(m.country ?? "—")} · ${escapeHtml(m.status ?? "—")}</div>
          <div style="font-size:12px">Delivery: ${escapeHtml(m.delivery_method ?? "—")}</div>
          <div style="font-size:12px">Risk: <b style="color:${color}">${m.risk_level ?? "low"}</b> (max score ${m.top_risk_score ?? 0})</div>
          <div style="font-size:12px">Health: ${escapeHtml(m.health ?? "unknown")} · Progress: ${m.progress_percent ?? 0}%</div>
          ${m.budget != null ? `<div style="font-size:12px">Budget: ${Number(m.budget).toLocaleString()} ${escapeHtml(m.currency ?? "")}</div>` : ""}
          <a href="/apps/projects/${m.id}" style="color:#3b82f6;font-size:12px">Open project →</a>
        </div>`;
			L.marker([m.latitude, m.longitude], { icon }).bindPopup(popup).addTo(cluster);
		});
		cluster.addTo(map);
		layerRef.current = cluster;
		if (markers.length > 0) {
			const bounds = L.latLngBounds(markers.map((m) => [m.latitude, m.longitude]));
			if (bounds.isValid()) map.fitBounds(bounds, {
				padding: [40, 40],
				maxZoom: 6
			});
		}
	}, [markers, ready]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-[560px] overflow-hidden rounded-lg border border-border",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			ref: containerRef,
			style: {
				height: "100%",
				width: "100%"
			}
		})
	});
}
function escapeHtml(s) {
	return s.replace(/[&<>"']/g, (c) => ({
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;",
		"'": "&#39;"
	})[c]);
}
var RISK_LEVELS = [
	"low",
	"medium",
	"high",
	"critical"
];
var RISK_COLORS = {
	low: "#16a34a",
	medium: "#eab308",
	high: "#f97316",
	critical: "#dc2626"
};
function useDebounced(value, ms = 300) {
	const [v, setV] = (0, import_react.useState)(value);
	(0, import_react.useEffect)(() => {
		const t = setTimeout(() => setV(value), ms);
		return () => clearTimeout(t);
	}, [value, ms]);
	return v;
}
function MapPage() {
	const mapFn = useServerFn(getProjectsMap);
	const facetsFn = useServerFn(getProjectsMapFacets);
	const [country, setCountry] = (0, import_react.useState)("all");
	const [delivery, setDelivery] = (0, import_react.useState)("all");
	const [risk, setRisk] = (0, import_react.useState)("all");
	const [search, setSearch] = (0, import_react.useState)("");
	const debouncedSearch = useDebounced(search, 300);
	const facets = useQuery({
		queryKey: ["projects-map-facets"],
		queryFn: () => facetsFn()
	});
	const filters = (0, import_react.useMemo)(() => ({
		country: country === "all" ? null : country,
		delivery_method: delivery === "all" ? null : delivery,
		risk_level: risk === "all" ? null : risk,
		search: debouncedSearch || null
	}), [
		country,
		delivery,
		risk,
		debouncedSearch
	]);
	const { data, isLoading, isFetching } = useQuery({
		queryKey: ["projects-map", filters],
		queryFn: () => mapFn({ data: filters }),
		placeholderData: keepPreviousData
	});
	const markers = (0, import_react.useMemo)(() => (data?.markers ?? []).map((p) => ({
		id: p.id,
		name: p.name,
		country: p.country,
		status: p.status,
		health: p.health,
		latitude: Number(p.latitude),
		longitude: Number(p.longitude),
		progress_percent: p.progress_percent,
		currency: p.currency,
		budget: p.budget,
		delivery_method: p.delivery_method,
		risk_level: p.risk_level,
		top_risk_score: p.top_risk_score
	})), [data]);
	const activeFilters = [
		country !== "all" && {
			k: "country",
			v: country,
			clear: () => setCountry("all")
		},
		delivery !== "all" && {
			k: "delivery",
			v: delivery,
			clear: () => setDelivery("all")
		},
		risk !== "all" && {
			k: "risk",
			v: risk,
			clear: () => setRisk("all")
		},
		search && {
			k: "search",
			v: search,
			clear: () => setSearch("")
		}
	].filter(Boolean);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-2xl font-bold",
				children: "Global project map"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Server-side filtered markers. Country, delivery method, and risk level are applied in the database for fast response on large portfolios."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "grid gap-3 p-4 md:grid-cols-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Search project or country…",
						value: search,
						onChange: (e) => setSearch(e.target.value),
						className: "md:col-span-2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: country,
						onValueChange: setCountry,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Country" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "all",
							children: "All countries"
						}), (facets.data?.countries ?? []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: c,
							children: c
						}, c))] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: delivery,
						onValueChange: setDelivery,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Delivery method" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "all",
							children: "All delivery methods"
						}), (facets.data?.delivery_methods ?? []).map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: d,
							children: d.replace(/_/g, " ")
						}, d))] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: risk,
						onValueChange: setRisk,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Risk level" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "all",
							children: "All risk levels"
						}), RISK_LEVELS.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: r,
							children: r
						}, r))] })]
					})
				]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted-foreground",
						children: [
							data?.total ?? 0,
							" project",
							(data?.total ?? 0) === 1 ? "" : "s",
							data?.truncated && " (result truncated — narrow filters to see more)",
							isFetching && !isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 opacity-70",
								children: "updating…"
							})
						]
					}),
					activeFilters.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
						variant: "secondary",
						className: "gap-1",
						children: [
							f.k,
							": ",
							f.v,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: f.clear,
								className: "ml-1 opacity-70 hover:opacity-100",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3 w-3" })
							})
						]
					}, f.k)),
					activeFilters.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "sm",
						onClick: () => {
							setCountry("all");
							setDelivery("all");
							setRisk("all");
							setSearch("");
						},
						children: "Clear all"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-auto flex flex-wrap items-center gap-3 text-xs text-muted-foreground",
						children: RISK_LEVELS.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "inline-block h-3 w-3 rounded-full",
								style: { background: RISK_COLORS[r] }
							}), r]
						}, r))
					})
				]
			}),
			isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex justify-center py-12",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin" })
			}) : markers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, {
				className: "p-8 text-center text-sm text-muted-foreground",
				children: "No projects match these filters. Adjust or clear filters to see results."
			}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectsMap, { markers })
		]
	});
}
//#endregion
export { MapPage as component };

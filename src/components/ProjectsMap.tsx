import { useEffect, useRef, useState } from "react";

type RiskLevel = "low" | "medium" | "high" | "critical";

export type ProjectMarker = {
  id: string;
  name: string;
  country: string | null;
  status: string | null;
  health: string | null;
  latitude: number;
  longitude: number;
  progress_percent?: number | null;
  currency?: string | null;
  budget?: number | null;
  delivery_method?: string | null;
  risk_level?: RiskLevel;
  top_risk_score?: number;
};

const RISK_COLORS: Record<RiskLevel, string> = {
  low: "#16a34a",
  medium: "#eab308",
  high: "#f97316",
  critical: "#dc2626",
};

export function ProjectsMap({ markers }: { markers: ProjectMarker[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<unknown>(null);
  const layerRef = useRef<unknown>(null);
  const [ready, setReady] = useState(false);
  const libsRef = useRef<{ L: typeof import("leaflet") } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = await import("leaflet");
      await import("leaflet/dist/leaflet.css");
      await import("leaflet.markercluster/dist/MarkerCluster.css");
      await import("leaflet.markercluster/dist/MarkerCluster.Default.css");
      await import("leaflet.markercluster");
      if (cancelled || !containerRef.current) return;
      libsRef.current = { L };
      const center: [number, number] = markers.length
        ? [markers.reduce((s, m) => s + m.latitude, 0) / markers.length, markers.reduce((s, m) => s + m.longitude, 0) / markers.length]
        : [9, 20];
      const map = L.map(containerRef.current, { scrollWheelZoom: true }).setView(center, markers.length ? 3 : 2);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      mapRef.current = map;
      setReady(true);
    })();
    return () => {
      cancelled = true;
      const m = mapRef.current as { remove?: () => void } | null;
      m?.remove?.();
      mapRef.current = null;
      layerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready || !libsRef.current || !mapRef.current) return;
    const { L } = libsRef.current;
    const map = mapRef.current as ReturnType<typeof L.map>;
    if (layerRef.current) {
      map.removeLayer(layerRef.current as never);
    }
    const cluster = (L as unknown as { markerClusterGroup: (opts?: Record<string, unknown>) => import("leaflet").LayerGroup })
      .markerClusterGroup({ chunkedLoading: true, spiderfyOnMaxZoom: true, showCoverageOnHover: false });
    markers.forEach((m) => {
      const color = RISK_COLORS[m.risk_level ?? "low"];
      const icon = L.divIcon({
        className: "etx-marker",
        html: `<span style="display:block;width:18px;height:18px;border-radius:9999px;background:${color};border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.35)"></span>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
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
      const bounds = L.latLngBounds(markers.map((m) => [m.latitude, m.longitude] as [number, number]));
      if (bounds.isValid()) map.fitBounds(bounds, { padding: [40, 40], maxZoom: 6 });
    }
  }, [markers, ready]);

  return (
    <div className="h-[560px] overflow-hidden rounded-lg border border-border">
      <div ref={containerRef} style={{ height: "100%", width: "100%" }} />
    </div>
  );
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

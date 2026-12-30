import { createFileRoute } from "@tanstack/react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { getProjectsMap, getProjectsMapFacets } from "@/lib/projects.functions";
import { ProjectsMap, type ProjectMarker } from "@/components/ProjectsMap";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, X } from "lucide-react";

export const Route = createFileRoute("/_authenticated/apps/projects/map")({
  component: MapPage,
});

const RISK_LEVELS = ["low", "medium", "high", "critical"] as const;
type RiskLevel = (typeof RISK_LEVELS)[number];
const RISK_COLORS: Record<RiskLevel, string> = {
  low: "#16a34a", medium: "#eab308", high: "#f97316", critical: "#dc2626",
};

function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function MapPage() {
  const mapFn = useServerFn(getProjectsMap);
  const facetsFn = useServerFn(getProjectsMapFacets);

  const [country, setCountry] = useState<string>("all");
  const [delivery, setDelivery] = useState<string>("all");
  const [risk, setRisk] = useState<string>("all");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounced(search, 300);

  const facets = useQuery({ queryKey: ["projects-map-facets"], queryFn: () => facetsFn() });

  const filters = useMemo(() => ({
    country: country === "all" ? null : country,
    delivery_method: delivery === "all" ? null : delivery,
    risk_level: risk === "all" ? null : (risk as RiskLevel),
    search: debouncedSearch || null,
  }), [country, delivery, risk, debouncedSearch]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["projects-map", filters],
    queryFn: () => mapFn({ data: filters }),
    placeholderData: keepPreviousData,
  });

  const markers: ProjectMarker[] = useMemo(
    () => (data?.markers ?? []).map((p) => ({
      id: p.id, name: p.name, country: p.country, status: p.status, health: p.health,
      latitude: Number(p.latitude), longitude: Number(p.longitude),
      progress_percent: p.progress_percent, currency: p.currency, budget: p.budget,
      delivery_method: p.delivery_method, risk_level: p.risk_level, top_risk_score: p.top_risk_score,
    })),
    [data],
  );

  const activeFilters = [
    country !== "all" && { k: "country", v: country, clear: () => setCountry("all") },
    delivery !== "all" && { k: "delivery", v: delivery, clear: () => setDelivery("all") },
    risk !== "all" && { k: "risk", v: risk, clear: () => setRisk("all") },
    search && { k: "search", v: search, clear: () => setSearch("") },
  ].filter(Boolean) as { k: string; v: string; clear: () => void }[];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl font-bold">Global project map</h2>
        <p className="text-sm text-muted-foreground">Server-side filtered markers. Country, delivery method, and risk level are applied in the database for fast response on large portfolios.</p>
      </div>

      <Card>
        <CardContent className="grid gap-3 p-4 md:grid-cols-5">
          <Input placeholder="Search project or country…" value={search} onChange={(e) => setSearch(e.target.value)} className="md:col-span-2" />
          <Select value={country} onValueChange={setCountry}>
            <SelectTrigger><SelectValue placeholder="Country" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All countries</SelectItem>
              {(facets.data?.countries ?? []).map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={delivery} onValueChange={setDelivery}>
            <SelectTrigger><SelectValue placeholder="Delivery method" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All delivery methods</SelectItem>
              {(facets.data?.delivery_methods ?? []).map((d) => <SelectItem key={d} value={d}>{d.replace(/_/g, " ")}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={risk} onValueChange={setRisk}>
            <SelectTrigger><SelectValue placeholder="Risk level" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All risk levels</SelectItem>
              {RISK_LEVELS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground">
          {data?.total ?? 0} project{(data?.total ?? 0) === 1 ? "" : "s"}
          {data?.truncated && " (result truncated — narrow filters to see more)"}
          {isFetching && !isLoading && <span className="ml-2 opacity-70">updating…</span>}
        </span>
        {activeFilters.map((f) => (
          <Badge key={f.k} variant="secondary" className="gap-1">
            {f.k}: {f.v}
            <button onClick={f.clear} className="ml-1 opacity-70 hover:opacity-100"><X className="h-3 w-3" /></button>
          </Badge>
        ))}
        {activeFilters.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => { setCountry("all"); setDelivery("all"); setRisk("all"); setSearch(""); }}>
            Clear all
          </Button>
        )}
        <span className="ml-auto flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {RISK_LEVELS.map((r) => (
            <span key={r} className="inline-flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded-full" style={{ background: RISK_COLORS[r] }} />
              {r}
            </span>
          ))}
        </span>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin" /></div>
      ) : markers.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">No projects match these filters. Adjust or clear filters to see results.</CardContent></Card>
      ) : (
        <ProjectsMap markers={markers} />
      )}
    </div>
  );
}

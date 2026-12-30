import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { DashboardShell } from "@/components/DashboardShell";
import { useAuth, type AppRole } from "@/hooks/use-auth";
import { Search, Shield } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/users")({
  component: AdminUsers,
});

type ProfileRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  organization: string | null;
  country: string | null;
  job_title: string | null;
  created_at: string;
};
type RoleRow = { user_id: string; role: AppRole };

const ROLE_OPTIONS: AppRole[] = [
  "super_admin", "government_agency", "contractor", "consultant", "client", "researcher", "student",
];

function AdminUsers() {
  const { user, role, loading } = useAuth();
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [busy, setBusy] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!loading && role === "super_admin") load();
  }, [role, loading]);

  async function load() {
    setBusy(true);
    const [{ data: p, error: pe }, { data: r, error: re }] = await Promise.all([
      supabase.from("profiles").select("id,email,full_name,organization,country,job_title,created_at").order("created_at", { ascending: false }),
      supabase.from("user_roles").select("user_id,role"),
    ]);
    setBusy(false);
    if (pe) toast.error(pe.message);
    if (re) toast.error(re.message);
    setProfiles((p ?? []) as ProfileRow[]);
    setRoles((r ?? []) as RoleRow[]);
  }

  const rolesByUser = useMemo(() => {
    const m = new Map<string, AppRole[]>();
    for (const r of roles) {
      const arr = m.get(r.user_id) ?? [];
      arr.push(r.role);
      m.set(r.user_id, arr);
    }
    return m;
  }, [roles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return profiles;
    return profiles.filter((p) =>
      [p.email, p.full_name, p.organization].some((v) => (v ?? "").toLowerCase().includes(q))
    );
  }, [profiles, search]);

  async function logAudit(action: string, entity_id: string, metadata: Record<string, string | number | boolean | null>) {
    if (!user) return;
    await supabase.from("audit_logs").insert({
      actor_id: user.id, action, entity: "user_role", entity_id, metadata: metadata as never,
    });
  }

  async function grant(userId: string, newRole: AppRole) {
    const existing = rolesByUser.get(userId) ?? [];
    if (existing.includes(newRole)) return toast.info("Role already granted");
    const { error } = await supabase.from("user_roles").insert({ user_id: userId, role: newRole });
    if (error) return toast.error(error.message);
    setRoles((r) => [...r, { user_id: userId, role: newRole }]);
    await logAudit("role_granted", userId, { role: newRole });
    toast.success(`Granted ${newRole}`);
  }

  async function revoke(userId: string, target: AppRole) {
    const { error } = await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", target);
    if (error) return toast.error(error.message);
    setRoles((r) => r.filter((x) => !(x.user_id === userId && x.role === target)));
    await logAudit("role_revoked", userId, { role: target });
    toast.success(`Revoked ${target}`);
  }

  if (!loading && role !== "super_admin") {
    return (
      <DashboardShell title="Access denied" subtitle="Super admin only.">
        <p className="text-sm text-muted-foreground">Contact an ETCONX administrator if you should have access.</p>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell title="Users & roles" subtitle={`${profiles.length} users`}>
      <div className="flex items-center gap-3 rounded-xl border border-border bg-card/60 p-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, organization…"
            className="w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card/60">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-background/40 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Organization</th>
              <th className="px-4 py-3">Roles</th>
              <th className="px-4 py-3">Grant</th>
            </tr>
          </thead>
          <tbody>
            {busy && <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Loading…</td></tr>}
            {!busy && filtered.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">No users.</td></tr>}
            {filtered.map((p) => {
              const userRoles = rolesByUser.get(p.id) ?? [];
              return (
                <tr key={p.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3">
                    <div className="font-medium">{p.full_name || "—"}</div>
                    <div className="text-xs text-muted-foreground">{p.email}</div>
                  </td>
                  <td className="px-4 py-3">{p.organization || "—"}<div className="text-xs text-muted-foreground">{p.country}</div></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {userRoles.length === 0 && <span className="text-xs text-muted-foreground">None</span>}
                      {userRoles.map((r) => (
                        <span key={r} className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-xs font-medium text-primary">
                          {r === "super_admin" && <Shield className="h-3 w-3" />}
                          {r}
                          <button onClick={() => revoke(p.id, r)} className="ml-1 text-muted-foreground hover:text-destructive" title="Revoke">×</button>
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      defaultValue=""
                      onChange={(e) => { const v = e.target.value as AppRole; if (v) { grant(p.id, v); e.target.value = ""; } }}
                      className="rounded-lg border border-border bg-background px-2 py-1 text-xs"
                    >
                      <option value="">+ Add role…</option>
                      {ROLE_OPTIONS.filter((r) => !userRoles.includes(r)).map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}

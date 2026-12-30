import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

export type AttachEntity = "suppliers" | "rfqs" | "tenders" | "tender_bids" | "quotations" | "vendor_evaluations";

export const DOC_KINDS: Record<AttachEntity, string[]> = {
  suppliers: ["registration", "tax_clearance", "licence", "insurance", "iso_certificate", "hse_policy", "company_profile", "bank_letter", "other"],
  rfqs: ["specification", "boq", "drawing", "terms", "addendum", "clarification", "other"],
  tenders: ["tender_document", "specification", "boq", "drawing", "addendum", "evaluation_form", "opening_record", "award_report", "other"],
  tender_bids: ["technical_bid", "financial_bid", "bid_bond", "priced_boq", "other"],
  quotations: ["quotation", "priced_boq", "datasheet", "other"],
  vendor_evaluations: ["evaluation_form", "conflict_declaration", "other"],
};

type Att = { id: string; doc_kind: string; file_name: string; file_path: string; size_bytes: number | null; created_at: string; uploaded_by: string };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;
const BUCKET = "procurement-docs";

export function AttachmentsDialog({ entity, entityId, projectId, label, onClose }: {
  entity: AttachEntity; entityId: string; projectId: string; label: string; onClose: () => void;
}) {
  const qc = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState(DOC_KINDS[entity][0]);
  const [busy, setBusy] = useState(false);
  const key = ["proc-att", entity, entityId];
  const { data: files = [], isLoading } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await db.from("procurement_attachments").select("*").eq("entity_type", entity).eq("entity_id", entityId).order("created_at", { ascending: false });
      if (error) throw error;
      return data as Att[];
    },
  });

  async function upload(list: FileList | null) {
    if (!list?.length) return;
    setBusy(true);
    try {
      for (const f of Array.from(list)) {
        if (f.size > 20 * 1024 * 1024) { toast.error(`${f.name} is over 20MB`); continue; }
        const safe = f.name.replace(/[^\w.\-]+/g, "_").slice(-120);
        const folder = entity === "suppliers" ? "suppliers" : projectId;
        const path = `${folder}/${entity}/${entityId}/${crypto.randomUUID()}-${safe}`;
        const up = await supabase.storage.from(BUCKET).upload(path, f, { contentType: f.type || undefined });
        if (up.error) throw up.error;
        const { error } = await db.from("procurement_attachments").insert({
          entity_type: entity, entity_id: entityId, project_id: entity === "suppliers" ? null : projectId,
          doc_kind: kind, file_name: f.name.slice(0, 255), file_path: path, mime_type: f.type || null, size_bytes: f.size,
        });
        if (error) { await supabase.storage.from(BUCKET).remove([path]); throw error; }
      }
      toast.success("Uploaded");
      qc.invalidateQueries({ queryKey: key });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  async function open(a: Att) {
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(a.file_path, 300, { download: a.file_name });
    if (error) return toast.error(error.message);
    window.open(data.signedUrl, "_blank", "noopener");
  }

  async function remove(a: Att) {
    if (!confirm(`Delete ${a.file_name}?`)) return;
    const { error } = await db.from("procurement_attachments").delete().eq("id", a.id);
    if (error) return toast.error(error.message);
    await supabase.storage.from(BUCKET).remove([a.file_path]);
    toast.success("Deleted");
    qc.invalidateQueries({ queryKey: key });
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader><DialogTitle>Documents — {label}</DialogTitle></DialogHeader>
        <div className="flex flex-wrap items-center gap-2">
          <select className="h-9 rounded-md border border-input bg-background px-2 text-sm" value={kind} onChange={(e) => setKind(e.target.value)}>
            {DOC_KINDS[entity].map((k) => <option key={k} value={k}>{k.replace(/_/g, " ")}</option>)}
          </select>
          <input ref={input} type="file" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
          <Button size="sm" onClick={() => input.current?.click()} disabled={busy}>
            {busy ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Upload className="mr-1 h-4 w-4" />}Upload files
          </Button>
          <span className="text-xs text-muted-foreground">Up to 20MB each</span>
        </div>
        <div className="max-h-80 space-y-1 overflow-auto">
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : files.length === 0 ? <p className="text-sm text-muted-foreground">No documents yet.</p> : files.map((a) => (
            <div key={a.id} className="flex items-center gap-2 rounded-md border border-border p-2 text-sm">
              <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{a.file_name}</div>
                <div className="text-xs text-muted-foreground">{new Date(a.created_at).toLocaleString()} · {a.size_bytes ? `${Math.ceil(a.size_bytes / 1024)} KB` : ""}</div>
              </div>
              <Badge variant="outline">{a.doc_kind.replace(/_/g, " ")}</Badge>
              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => open(a)}><Download className="h-3.5 w-3.5" /></Button>
              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => remove(a)}><Trash2 className="h-3.5 w-3.5" /></Button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

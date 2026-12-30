CREATE TABLE public.procurement_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL CHECK (entity_type IN ('suppliers','rfqs','tenders','tender_bids','quotations','vendor_evaluations')),
  entity_id uuid NOT NULL,
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE,
  doc_kind text NOT NULL DEFAULT 'other',
  file_name text NOT NULL,
  file_path text NOT NULL UNIQUE,
  mime_type text,
  size_bytes bigint,
  notes text,
  uploaded_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.procurement_attachments(entity_type, entity_id);
GRANT SELECT, INSERT, DELETE ON public.procurement_attachments TO authenticated;
GRANT ALL ON public.procurement_attachments TO service_role;
ALTER TABLE public.procurement_attachments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View attachments" ON public.procurement_attachments FOR SELECT TO authenticated
USING (CASE WHEN project_id IS NULL THEN entity_type = 'suppliers' ELSE public.is_project_member(auth.uid(), project_id) END);
CREATE POLICY "Add attachments" ON public.procurement_attachments FOR INSERT TO authenticated
WITH CHECK (uploaded_by = auth.uid() AND CASE WHEN project_id IS NULL THEN entity_type = 'suppliers' ELSE public.is_project_member(auth.uid(), project_id) END);
CREATE POLICY "Remove own or admin" ON public.procurement_attachments FOR DELETE TO authenticated
USING (uploaded_by = auth.uid() OR public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "proc docs read" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'procurement-docs' AND (
  (storage.foldername(name))[1] = 'suppliers'
  OR public.is_project_member(auth.uid(), ((storage.foldername(name))[1])::uuid)));
CREATE POLICY "proc docs write" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'procurement-docs' AND (
  (storage.foldername(name))[1] = 'suppliers'
  OR public.is_project_member(auth.uid(), ((storage.foldername(name))[1])::uuid)));
CREATE POLICY "proc docs delete" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'procurement-docs' AND owner = auth.uid());
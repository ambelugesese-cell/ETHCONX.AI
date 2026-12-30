
CREATE POLICY "Project members read daily-log photos"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'daily-log-photos'
    AND public.is_project_member(auth.uid(), (split_part(name, '/', 1))::uuid)
  );

CREATE POLICY "Project members upload daily-log photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'daily-log-photos'
    AND public.is_project_member(auth.uid(), (split_part(name, '/', 1))::uuid)
  );

CREATE POLICY "Project members delete daily-log photos"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'daily-log-photos'
    AND public.is_project_member(auth.uid(), (split_part(name, '/', 1))::uuid)
  );

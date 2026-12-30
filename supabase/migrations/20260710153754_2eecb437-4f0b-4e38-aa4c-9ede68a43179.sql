
-- Version history for imported schedules
CREATE TABLE public.schedule_versions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  version_no INTEGER NOT NULL,
  name TEXT NOT NULL,
  source TEXT NOT NULL,
  notes TEXT,
  calendar_id UUID REFERENCES public.project_calendars(id) ON DELETE SET NULL,
  task_count INTEGER NOT NULL DEFAULT 0,
  is_current BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (project_id, version_no)
);

CREATE INDEX schedule_versions_project_idx ON public.schedule_versions(project_id, version_no DESC);
CREATE UNIQUE INDEX schedule_versions_current_uidx ON public.schedule_versions(project_id) WHERE is_current;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.schedule_versions TO authenticated;
GRANT ALL ON public.schedule_versions TO service_role;

ALTER TABLE public.schedule_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Project members can view schedule versions"
  ON public.schedule_versions FOR SELECT TO authenticated
  USING (public.is_project_member(auth.uid(), project_id));

CREATE POLICY "Project members can insert schedule versions"
  ON public.schedule_versions FOR INSERT TO authenticated
  WITH CHECK (public.is_project_member(auth.uid(), project_id));

CREATE POLICY "Project members can update schedule versions"
  ON public.schedule_versions FOR UPDATE TO authenticated
  USING (public.is_project_member(auth.uid(), project_id))
  WITH CHECK (public.is_project_member(auth.uid(), project_id));

CREATE POLICY "Project members can delete schedule versions"
  ON public.schedule_versions FOR DELETE TO authenticated
  USING (public.is_project_member(auth.uid(), project_id));

CREATE TRIGGER trg_schedule_versions_updated
  BEFORE UPDATE ON public.schedule_versions
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Tag tasks with the version they belong to, and preserve the source system ID for cross-version mapping.
ALTER TABLE public.schedule_tasks
  ADD COLUMN IF NOT EXISTS version_id UUID REFERENCES public.schedule_versions(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS external_id TEXT;

CREATE INDEX IF NOT EXISTS schedule_tasks_version_idx ON public.schedule_tasks(version_id);
CREATE INDEX IF NOT EXISTS schedule_tasks_project_external_idx ON public.schedule_tasks(project_id, external_id);

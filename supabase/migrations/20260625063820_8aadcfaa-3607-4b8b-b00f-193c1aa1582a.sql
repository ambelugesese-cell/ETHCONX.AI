
ALTER TABLE public.schedule_tasks
  ADD COLUMN IF NOT EXISTS baseline_start date,
  ADD COLUMN IF NOT EXISTS baseline_end date,
  ADD COLUMN IF NOT EXISTS dependency_type text NOT NULL DEFAULT 'FS',
  ADD COLUMN IF NOT EXISTS lag_days integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS calendar_id uuid,
  ADD COLUMN IF NOT EXISTS weather_impact_days integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS early_start date,
  ADD COLUMN IF NOT EXISTS early_finish date,
  ADD COLUMN IF NOT EXISTS late_start date,
  ADD COLUMN IF NOT EXISTS late_finish date;

CREATE TABLE IF NOT EXISTS public.project_calendars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name text NOT NULL,
  workdays text NOT NULL DEFAULT 'MTWTF',
  hours_per_day numeric(5,2) NOT NULL DEFAULT 8,
  country text,
  holidays jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_default boolean NOT NULL DEFAULT false,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_project_calendars_project ON public.project_calendars(project_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_calendars TO authenticated;
GRANT ALL ON public.project_calendars TO service_role;
ALTER TABLE public.project_calendars ENABLE ROW LEVEL SECURITY;
CREATE POLICY "project_calendars_select" ON public.project_calendars FOR SELECT TO authenticated USING (true);
CREATE POLICY "project_calendars_write" ON public.project_calendars FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(), 'super_admin'));
CREATE TRIGGER trg_project_calendars_updated BEFORE UPDATE ON public.project_calendars
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE IF NOT EXISTS public.resource_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  task_id uuid REFERENCES public.schedule_tasks(id) ON DELETE CASCADE,
  resource_id uuid NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  hours_per_day numeric(5,2) NOT NULL DEFAULT 8,
  start_date date NOT NULL,
  end_date date NOT NULL,
  notes text,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_resource_assignments_project ON public.resource_assignments(project_id);
CREATE INDEX IF NOT EXISTS idx_resource_assignments_resource ON public.resource_assignments(resource_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resource_assignments TO authenticated;
GRANT ALL ON public.resource_assignments TO service_role;
ALTER TABLE public.resource_assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "resource_assignments_select" ON public.resource_assignments FOR SELECT TO authenticated USING (true);
CREATE POLICY "resource_assignments_write" ON public.resource_assignments FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(), 'super_admin'));
CREATE TRIGGER trg_resource_assignments_updated BEFORE UPDATE ON public.resource_assignments
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE IF NOT EXISTS public.weather_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  event_date date NOT NULL,
  condition text NOT NULL,
  severity text NOT NULL DEFAULT 'medium',
  impact_days integer NOT NULL DEFAULT 0,
  affected_task_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  notes text,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_weather_events_project ON public.weather_events(project_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.weather_events TO authenticated;
GRANT ALL ON public.weather_events TO service_role;
ALTER TABLE public.weather_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "weather_events_select" ON public.weather_events FOR SELECT TO authenticated USING (true);
CREATE POLICY "weather_events_write" ON public.weather_events FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(), 'super_admin'));
CREATE TRIGGER trg_weather_events_updated BEFORE UPDATE ON public.weather_events
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE OR REPLACE FUNCTION public.recalc_cpm(_project_id uuid)
RETURNS TABLE(tasks_updated integer, critical_count integer, project_finish date)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  proj_finish date;
  changed integer := 0;
  crit integer := 0;
BEGIN
  WITH RECURSIVE
  tasks AS (
    SELECT id, start_date, end_date, duration_days, predecessors, lag_days, weather_impact_days
    FROM schedule_tasks WHERE project_id = _project_id
  ),
  fwd AS (
    SELECT t.id,
           COALESCE(t.start_date, CURRENT_DATE) AS es,
           COALESCE(t.end_date, COALESCE(t.start_date, CURRENT_DATE) + COALESCE(t.duration_days,0) + COALESCE(t.weather_impact_days,0)) AS ef
    FROM tasks t WHERE COALESCE(t.predecessors,'') = ''
    UNION ALL
    SELECT t.id,
           f.ef + COALESCE(t.lag_days,0) + 1 AS es,
           f.ef + COALESCE(t.lag_days,0) + COALESCE(t.duration_days,1) + COALESCE(t.weather_impact_days,0) AS ef
    FROM tasks t JOIN fwd f ON position(f.id::text in COALESCE(t.predecessors,'')) > 0
  )
  UPDATE schedule_tasks st
  SET early_start = sub.es, early_finish = sub.ef
  FROM (SELECT id, MIN(es) AS es, MAX(ef) AS ef FROM fwd GROUP BY id) sub
  WHERE st.id = sub.id;

  GET DIAGNOSTICS changed = ROW_COUNT;

  SELECT MAX(early_finish) INTO proj_finish FROM schedule_tasks WHERE project_id = _project_id;

  UPDATE schedule_tasks st
  SET late_finish = proj_finish,
      late_start = proj_finish - COALESCE(duration_days,1) + 1,
      float_days = GREATEST(0, (proj_finish - COALESCE(early_finish, proj_finish))),
      is_critical = (COALESCE(early_finish, proj_finish) = proj_finish)
  WHERE project_id = _project_id;

  SELECT COUNT(*) INTO crit FROM schedule_tasks WHERE project_id = _project_id AND is_critical = true;

  RETURN QUERY SELECT changed, crit, proj_finish;
END $$;

CREATE OR REPLACE FUNCTION public.resource_utilization(_project_id uuid)
RETURNS TABLE(
  resource_id uuid,
  resource_name text,
  resource_type text,
  capacity_hours numeric,
  assigned_hours numeric,
  utilization_pct numeric,
  overallocated boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH proj AS (
    SELECT COALESCE((end_date - start_date) + 1, 30)::numeric AS proj_days
    FROM projects WHERE id = _project_id
  ),
  assigns AS (
    SELECT ra.resource_id,
           SUM(((ra.end_date - ra.start_date) + 1) * ra.hours_per_day) AS assigned
    FROM resource_assignments ra
    WHERE ra.project_id = _project_id
    GROUP BY ra.resource_id
  )
  SELECT r.id, r.name, r.resource_type,
         (SELECT proj_days FROM proj) * 8 * (COALESCE(r.availability,100)/100.0) AS capacity_hours,
         COALESCE(a.assigned, 0) AS assigned_hours,
         CASE WHEN (SELECT proj_days FROM proj) * 8 > 0
              THEN ROUND(COALESCE(a.assigned,0) / ((SELECT proj_days FROM proj) * 8 * (COALESCE(r.availability,100)/100.0)) * 100, 1)
              ELSE 0 END AS utilization_pct,
         COALESCE(a.assigned,0) > (SELECT proj_days FROM proj) * 8 * (COALESCE(r.availability,100)/100.0) AS overallocated
  FROM resources r
  LEFT JOIN assigns a ON a.resource_id = r.id
  WHERE r.project_id = _project_id;
$$;

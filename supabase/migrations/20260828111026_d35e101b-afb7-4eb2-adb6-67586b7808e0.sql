-- ============ ENUMS ============
DO $$ BEGIN CREATE TYPE public.site_entry_status AS ENUM ('draft','submitted','approved','rejected'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.punch_status AS ENUM ('open','assigned','in_progress','ready_for_inspection','rejected','completed','closed'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.site_incident_type AS ENUM ('accident','near_miss','property_damage','environmental','unsafe_act','unsafe_condition','fatality'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.site_sync_state AS ENUM ('pending','synced','conflict','failed'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============ SITE DIARIES ============
CREATE TABLE public.site_diaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  entry_date date NOT NULL DEFAULT CURRENT_DATE,
  location text,
  weather text,
  temperature_c numeric,
  work_start time,
  work_end time,
  activities text,
  quantities text,
  materials_delivered text,
  workforce_count integer DEFAULT 0,
  equipment_used text,
  subcontractor_activities text,
  visitors text,
  constraints text,
  delays text,
  instructions text,
  photo_urls text[] DEFAULT '{}',
  video_urls text[] DEFAULT '{}',
  latitude numeric,
  longitude numeric,
  signature_name text,
  signed_at timestamptz,
  status public.site_entry_status NOT NULL DEFAULT 'draft',
  approved_by uuid REFERENCES auth.users(id),
  approved_at timestamptz,
  rejection_reason text,
  client_uuid text,
  captured_offline boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id) DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, client_uuid)
);

-- ============ DAILY PROGRESS REPORTS ============
CREATE TABLE public.site_progress_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  diary_id uuid REFERENCES public.site_diaries(id) ON DELETE SET NULL,
  task_id uuid REFERENCES public.schedule_tasks(id) ON DELETE SET NULL,
  report_date date NOT NULL DEFAULT CURRENT_DATE,
  activity text NOT NULL,
  planned_qty numeric DEFAULT 0,
  actual_qty numeric DEFAULT 0,
  unit text,
  percent_complete numeric DEFAULT 0,
  cumulative_percent numeric DEFAULT 0,
  labor_count integer DEFAULT 0,
  labor_hours numeric DEFAULT 0,
  equipment_count integer DEFAULT 0,
  materials text,
  delays text,
  delay_hours numeric DEFAULT 0,
  weather text,
  safety_issues text,
  quality_issues text,
  responsible_party text,
  remarks text,
  photo_urls text[] DEFAULT '{}',
  status public.site_entry_status NOT NULL DEFAULT 'draft',
  approved_by uuid REFERENCES auth.users(id),
  approved_at timestamptz,
  client_uuid text,
  captured_offline boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id) DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, client_uuid)
);

-- ============ WORKFORCE ============
CREATE TABLE public.site_workers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  employee_no text,
  full_name text NOT NULL,
  trade text,
  employer text,
  skill_level text,
  certifications text,
  certification_expiry date,
  phone text,
  emergency_contact text,
  employment_status text DEFAULT 'active',
  daily_rate numeric,
  currency text DEFAULT 'USD',
  work_zone text,
  notes text,
  created_by uuid REFERENCES auth.users(id) DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.site_attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  worker_id uuid REFERENCES public.site_workers(id) ON DELETE CASCADE,
  attendance_date date NOT NULL DEFAULT CURRENT_DATE,
  check_in timestamptz,
  check_out timestamptz,
  shift text,
  hours_worked numeric DEFAULT 0,
  overtime_hours numeric DEFAULT 0,
  absent boolean NOT NULL DEFAULT false,
  absence_reason text,
  work_zone text,
  activity text,
  in_latitude numeric,
  in_longitude numeric,
  out_latitude numeric,
  out_longitude numeric,
  inside_geofence boolean,
  productivity_score numeric,
  approved_by uuid REFERENCES auth.users(id),
  client_uuid text,
  captured_offline boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id) DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, client_uuid)
);

-- ============ EQUIPMENT ============
CREATE TABLE public.site_equipment (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  equipment_no text,
  name text NOT NULL,
  equipment_type text,
  owner text,
  operator text,
  capacity text,
  operating_status text DEFAULT 'operational',
  location text,
  latitude numeric,
  longitude numeric,
  fuel_type text,
  hourly_rate numeric,
  currency text DEFAULT 'USD',
  utilization_target_pct numeric DEFAULT 75,
  last_maintenance date,
  next_maintenance date,
  last_inspection date,
  insurance_expiry date,
  registration_expiry date,
  notes text,
  created_by uuid REFERENCES auth.users(id) DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.site_equipment_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  equipment_id uuid REFERENCES public.site_equipment(id) ON DELETE CASCADE,
  log_date date NOT NULL DEFAULT CURRENT_DATE,
  operating_hours numeric DEFAULT 0,
  idle_hours numeric DEFAULT 0,
  downtime_hours numeric DEFAULT 0,
  fuel_litres numeric DEFAULT 0,
  operator text,
  breakdown text,
  maintenance_required text,
  transferred_to text,
  latitude numeric,
  longitude numeric,
  remarks text,
  client_uuid text,
  captured_offline boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id) DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, client_uuid)
);

-- ============ SAFETY ============
CREATE TABLE public.site_safety_inspections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  checklist_type text,
  inspection_date date NOT NULL DEFAULT CURRENT_DATE,
  inspector text,
  contractor text,
  location text,
  latitude numeric,
  longitude numeric,
  items_total integer DEFAULT 0,
  items_compliant integer DEFAULT 0,
  score_pct numeric,
  observations text,
  photo_urls text[] DEFAULT '{}',
  signature_name text,
  status public.site_entry_status NOT NULL DEFAULT 'draft',
  approved_by uuid REFERENCES auth.users(id),
  approved_at timestamptz,
  client_uuid text,
  captured_offline boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id) DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, client_uuid)
);

CREATE TABLE public.site_safety_findings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  inspection_id uuid REFERENCES public.site_safety_inspections(id) ON DELETE CASCADE,
  finding text NOT NULL,
  severity public.priority_level NOT NULL DEFAULT 'medium',
  category text,
  corrective_action text,
  responsible_person text,
  due_date date,
  closed_at timestamptz,
  status public.workflow_status NOT NULL DEFAULT 'open',
  photo_urls text[] DEFAULT '{}',
  created_by uuid REFERENCES auth.users(id) DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ============ INCIDENTS ============
CREATE TABLE public.site_incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  incident_no text,
  incident_type public.site_incident_type NOT NULL DEFAULT 'near_miss',
  severity public.priority_level NOT NULL DEFAULT 'medium',
  occurred_at timestamptz NOT NULL DEFAULT now(),
  location text,
  latitude numeric,
  longitude numeric,
  activity text,
  people_involved text,
  witnesses text,
  description text,
  immediate_action text,
  medical_response text,
  responsible_org text,
  lost_time_hours numeric DEFAULT 0,
  investigation_notes text,
  root_cause text,
  corrective_action text,
  preventive_action text,
  responsible_person text,
  due_date date,
  reportable boolean NOT NULL DEFAULT false,
  photo_urls text[] DEFAULT '{}',
  status public.workflow_status NOT NULL DEFAULT 'open',
  closed_at timestamptz,
  verified_by uuid REFERENCES auth.users(id),
  client_uuid text,
  captured_offline boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id) DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, client_uuid)
);

-- ============ QUALITY ============
CREATE TABLE public.site_quality_inspections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  request_no text,
  title text NOT NULL,
  inspection_type text,
  discipline text,
  inspection_date date NOT NULL DEFAULT CURRENT_DATE,
  inspector text,
  contractor text,
  location text,
  latitude numeric,
  longitude numeric,
  specification_ref text,
  criteria text,
  test_results text,
  measurement numeric,
  tolerance text,
  result text DEFAULT 'pending',
  corrective_action text,
  drawing_ref text,
  photo_urls text[] DEFAULT '{}',
  signature_name text,
  status public.site_entry_status NOT NULL DEFAULT 'draft',
  approved_by uuid REFERENCES auth.users(id),
  approved_at timestamptz,
  client_uuid text,
  captured_offline boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id) DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, client_uuid)
);

-- ============ PUNCH LIST ============
CREATE TABLE public.site_punch_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  punch_no text,
  title text NOT NULL,
  description text,
  discipline text,
  location text,
  drawing_ref text,
  priority public.priority_level NOT NULL DEFAULT 'medium',
  responsible_contractor text,
  responsible_person text,
  due_date date,
  status public.punch_status NOT NULL DEFAULT 'open',
  quality_inspection_id uuid REFERENCES public.site_quality_inspections(id) ON DELETE SET NULL,
  before_photo_urls text[] DEFAULT '{}',
  after_photo_urls text[] DEFAULT '{}',
  latitude numeric,
  longitude numeric,
  verified_by text,
  verified_at timestamptz,
  closed_at timestamptz,
  client_uuid text,
  captured_offline boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES auth.users(id) DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, client_uuid)
);

-- ============ OFFLINE SYNC LOG ============
CREATE TABLE public.site_sync_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE,
  entity text NOT NULL,
  client_uuid text NOT NULL,
  record_id uuid,
  state public.site_sync_state NOT NULL DEFAULT 'pending',
  attempts integer NOT NULL DEFAULT 0,
  message text,
  captured_at timestamptz,
  synced_at timestamptz,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, entity, client_uuid)
);

-- ============ GRANTS ============
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_diaries TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_progress_reports TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_workers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_attendance TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_equipment TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_equipment_logs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_safety_inspections TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_safety_findings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_incidents TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_quality_inspections TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_punch_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_sync_log TO authenticated;
GRANT ALL ON public.site_diaries, public.site_progress_reports, public.site_workers, public.site_attendance,
  public.site_equipment, public.site_equipment_logs, public.site_safety_inspections, public.site_safety_findings,
  public.site_incidents, public.site_quality_inspections, public.site_punch_items, public.site_sync_log TO service_role;

-- ============ RLS ============
ALTER TABLE public.site_diaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_progress_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_equipment_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_safety_inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_safety_findings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_quality_inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_punch_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_sync_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "site_diaries project access" ON public.site_diaries FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "site_progress_reports project access" ON public.site_progress_reports FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "site_workers project access" ON public.site_workers FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "site_attendance project access" ON public.site_attendance FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "site_equipment project access" ON public.site_equipment FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "site_equipment_logs project access" ON public.site_equipment_logs FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "site_safety_inspections project access" ON public.site_safety_inspections FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "site_safety_findings project access" ON public.site_safety_findings FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "site_incidents project access" ON public.site_incidents FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "site_quality_inspections project access" ON public.site_quality_inspections FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "site_punch_items project access" ON public.site_punch_items FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "site_sync_log own rows" ON public.site_sync_log FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- ============ TRIGGERS ============
CREATE TRIGGER trg_site_diaries_touch BEFORE UPDATE ON public.site_diaries FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_site_progress_touch BEFORE UPDATE ON public.site_progress_reports FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_site_workers_touch BEFORE UPDATE ON public.site_workers FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_site_attendance_touch BEFORE UPDATE ON public.site_attendance FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_site_equipment_touch BEFORE UPDATE ON public.site_equipment FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_site_equipment_logs_touch BEFORE UPDATE ON public.site_equipment_logs FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_site_safety_insp_touch BEFORE UPDATE ON public.site_safety_inspections FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_site_safety_find_touch BEFORE UPDATE ON public.site_safety_findings FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_site_incidents_touch BEFORE UPDATE ON public.site_incidents FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_site_quality_touch BEFORE UPDATE ON public.site_quality_inspections FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_site_punch_touch BEFORE UPDATE ON public.site_punch_items FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_site_sync_touch BEFORE UPDATE ON public.site_sync_log FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ============ INDEXES ============
CREATE INDEX idx_site_diaries_project_date ON public.site_diaries(project_id, entry_date DESC);
CREATE INDEX idx_site_progress_project_date ON public.site_progress_reports(project_id, report_date DESC);
CREATE INDEX idx_site_attendance_project_date ON public.site_attendance(project_id, attendance_date DESC);
CREATE INDEX idx_site_equipment_logs_project_date ON public.site_equipment_logs(project_id, log_date DESC);
CREATE INDEX idx_site_punch_project_status ON public.site_punch_items(project_id, status);
CREATE INDEX idx_site_incidents_project_time ON public.site_incidents(project_id, occurred_at DESC);

-- ============ SUMMARY RPC ============
CREATE OR REPLACE FUNCTION public.site_project_summary(_project_id uuid)
RETURNS TABLE(
  diaries_total integer, diaries_pending integer, progress_today numeric,
  workers_total integer, present_today integer, equipment_total integer,
  equipment_active integer, utilization_pct numeric,
  safety_findings_open integer, safety_findings_overdue integer,
  incidents_open integer, incidents_30d integer,
  quality_failed integer, punch_open integer, punch_overdue integer
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT
    (SELECT COUNT(*)::int FROM site_diaries WHERE project_id=_project_id),
    (SELECT COUNT(*)::int FROM site_diaries WHERE project_id=_project_id AND status='submitted'),
    (SELECT COALESCE(ROUND(AVG(percent_complete),1),0) FROM site_progress_reports WHERE project_id=_project_id AND report_date=CURRENT_DATE),
    (SELECT COUNT(*)::int FROM site_workers WHERE project_id=_project_id AND employment_status='active'),
    (SELECT COUNT(*)::int FROM site_attendance WHERE project_id=_project_id AND attendance_date=CURRENT_DATE AND absent=false),
    (SELECT COUNT(*)::int FROM site_equipment WHERE project_id=_project_id),
    (SELECT COUNT(*)::int FROM site_equipment WHERE project_id=_project_id AND operating_status='operational'),
    (SELECT COALESCE(ROUND(AVG(CASE WHEN (operating_hours+idle_hours+downtime_hours)>0
        THEN operating_hours/(operating_hours+idle_hours+downtime_hours)*100 ELSE 0 END),1),0)
      FROM site_equipment_logs WHERE project_id=_project_id AND log_date > CURRENT_DATE - 30),
    (SELECT COUNT(*)::int FROM site_safety_findings WHERE project_id=_project_id AND status IN ('open','in_review')),
    (SELECT COUNT(*)::int FROM site_safety_findings WHERE project_id=_project_id AND status IN ('open','in_review') AND due_date < CURRENT_DATE),
    (SELECT COUNT(*)::int FROM site_incidents WHERE project_id=_project_id AND status IN ('open','in_review')),
    (SELECT COUNT(*)::int FROM site_incidents WHERE project_id=_project_id AND occurred_at > now() - interval '30 days'),
    (SELECT COUNT(*)::int FROM site_quality_inspections WHERE project_id=_project_id AND result='fail'),
    (SELECT COUNT(*)::int FROM site_punch_items WHERE project_id=_project_id AND status NOT IN ('closed','completed')),
    (SELECT COUNT(*)::int FROM site_punch_items WHERE project_id=_project_id AND status NOT IN ('closed','completed') AND due_date < CURRENT_DATE);
$$;
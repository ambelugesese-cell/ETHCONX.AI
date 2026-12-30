
-- ===== ENUMS =====
DO $$ BEGIN
  CREATE TYPE public.project_status AS ENUM ('planning','active','on_hold','completed','cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.project_health AS ENUM ('green','amber','red','unknown');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.delivery_method AS ENUM ('design_bid_build','design_build','epc','ppp','ipd','construction_management','other');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.project_member_role AS ENUM ('owner','pm','engineer','contractor','consultant','client','viewer');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.workflow_status AS ENUM ('draft','open','in_review','approved','rejected','closed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.priority_level AS ENUM ('low','medium','high','critical');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ===== PORTFOLIOS =====
CREATE TABLE public.portfolios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  region text,
  strategic_objective text,
  capital_allocation numeric(18,2) DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  esg_score numeric(5,2) DEFAULT 0,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.portfolios TO authenticated;
GRANT ALL ON public.portfolios TO service_role;
ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "portfolios_select" ON public.portfolios FOR SELECT TO authenticated USING (true);
CREATE POLICY "portfolios_insert" ON public.portfolios FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());
CREATE POLICY "portfolios_update" ON public.portfolios FOR UPDATE TO authenticated USING (owner_id = auth.uid() OR public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "portfolios_delete" ON public.portfolios FOR DELETE TO authenticated USING (owner_id = auth.uid() OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_portfolios_updated BEFORE UPDATE ON public.portfolios FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ===== PROGRAMS =====
CREATE TABLE public.programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  portfolio_id uuid REFERENCES public.portfolios(id) ON DELETE SET NULL,
  name text NOT NULL,
  description text,
  benefits_target text,
  benefits_realized text,
  governance_notes text,
  status public.project_status NOT NULL DEFAULT 'planning',
  health public.project_health NOT NULL DEFAULT 'unknown',
  start_date date,
  end_date date,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.programs TO authenticated;
GRANT ALL ON public.programs TO service_role;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "programs_select" ON public.programs FOR SELECT TO authenticated USING (true);
CREATE POLICY "programs_insert" ON public.programs FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());
CREATE POLICY "programs_update" ON public.programs FOR UPDATE TO authenticated USING (owner_id = auth.uid() OR public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "programs_delete" ON public.programs FOR DELETE TO authenticated USING (owner_id = auth.uid() OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_programs_updated BEFORE UPDATE ON public.programs FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ===== PROJECTS =====
CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid REFERENCES public.programs(id) ON DELETE SET NULL,
  portfolio_id uuid REFERENCES public.portfolios(id) ON DELETE SET NULL,
  code text,
  name text NOT NULL,
  description text,
  country text NOT NULL DEFAULT 'Nigeria',
  region text,
  city text,
  currency text NOT NULL DEFAULT 'USD',
  delivery_method public.delivery_method NOT NULL DEFAULT 'design_bid_build',
  contract_type text,
  client_name text,
  contractor_name text,
  budget numeric(18,2) DEFAULT 0,
  contingency numeric(18,2) DEFAULT 0,
  start_date date,
  end_date date,
  status public.project_status NOT NULL DEFAULT 'planning',
  health public.project_health NOT NULL DEFAULT 'unknown',
  progress_percent numeric(5,2) NOT NULL DEFAULT 0,
  esg_score numeric(5,2) DEFAULT 0,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- ===== PROJECT MEMBERS =====
CREATE TABLE public.project_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.project_member_role NOT NULL DEFAULT 'viewer',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(project_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_members TO authenticated;
GRANT ALL ON public.project_members TO service_role;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;

-- Helper function (security definer to avoid recursion)
CREATE OR REPLACE FUNCTION public.is_project_member(_user_id uuid, _project_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id = _project_id AND p.owner_id = _user_id
  ) OR EXISTS (
    SELECT 1 FROM public.project_members m
    WHERE m.project_id = _project_id AND m.user_id = _user_id
  );
$$;

CREATE POLICY "projects_select" ON public.projects FOR SELECT TO authenticated USING (true);
CREATE POLICY "projects_insert" ON public.projects FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());
CREATE POLICY "projects_update" ON public.projects FOR UPDATE TO authenticated USING (owner_id = auth.uid() OR public.is_project_member(auth.uid(), id) OR public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "projects_delete" ON public.projects FOR DELETE TO authenticated USING (owner_id = auth.uid() OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_projects_updated BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE POLICY "project_members_select" ON public.project_members FOR SELECT TO authenticated USING (true);
CREATE POLICY "project_members_manage" ON public.project_members FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = auth.uid()) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = auth.uid()) OR public.has_role(auth.uid(),'super_admin'));

-- ===== Generic child-table helper macro pattern via PL/pgSQL =====
-- Each child table follows the same pattern: project_id FK + RLS based on is_project_member

-- SCHEDULE TASKS
CREATE TABLE public.schedule_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  wbs text,
  name text NOT NULL,
  description text,
  start_date date,
  end_date date,
  duration_days integer,
  percent_complete numeric(5,2) NOT NULL DEFAULT 0,
  predecessors text,
  is_critical boolean NOT NULL DEFAULT false,
  float_days integer DEFAULT 0,
  assignee_id uuid REFERENCES auth.users(id),
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.schedule_tasks TO authenticated;
GRANT ALL ON public.schedule_tasks TO service_role;
ALTER TABLE public.schedule_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "schedule_tasks_select" ON public.schedule_tasks FOR SELECT TO authenticated USING (true);
CREATE POLICY "schedule_tasks_write" ON public.schedule_tasks FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_schedule_tasks_updated BEFORE UPDATE ON public.schedule_tasks FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- RESOURCES
CREATE TABLE public.resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name text NOT NULL,
  resource_type text NOT NULL DEFAULT 'labor',
  unit text DEFAULT 'hour',
  rate numeric(18,2) DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  availability numeric(5,2) DEFAULT 100,
  skills text,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resources TO authenticated;
GRANT ALL ON public.resources TO service_role;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "resources_select" ON public.resources FOR SELECT TO authenticated USING (true);
CREATE POLICY "resources_write" ON public.resources FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_resources_updated BEFORE UPDATE ON public.resources FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- COST ITEMS (with EVM)
CREATE TABLE public.cost_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  category text NOT NULL DEFAULT 'general',
  description text NOT NULL,
  budget numeric(18,2) NOT NULL DEFAULT 0,
  committed numeric(18,2) NOT NULL DEFAULT 0,
  actual numeric(18,2) NOT NULL DEFAULT 0,
  forecast numeric(18,2) NOT NULL DEFAULT 0,
  planned_value numeric(18,2) NOT NULL DEFAULT 0,
  earned_value numeric(18,2) NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  period_date date DEFAULT CURRENT_DATE,
  source_type text,
  source_id uuid,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cost_items TO authenticated;
GRANT ALL ON public.cost_items TO service_role;
ALTER TABLE public.cost_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cost_items_select" ON public.cost_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "cost_items_write" ON public.cost_items FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_cost_items_updated BEFORE UPDATE ON public.cost_items FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- RISKS
CREATE TABLE public.risks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  category text DEFAULT 'general',
  probability integer NOT NULL DEFAULT 3 CHECK (probability BETWEEN 1 AND 5),
  impact integer NOT NULL DEFAULT 3 CHECK (impact BETWEEN 1 AND 5),
  score integer GENERATED ALWAYS AS (probability * impact) STORED,
  mitigation text,
  owner_id uuid REFERENCES auth.users(id),
  status public.workflow_status NOT NULL DEFAULT 'open',
  due_date date,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.risks TO authenticated;
GRANT ALL ON public.risks TO service_role;
ALTER TABLE public.risks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "risks_select" ON public.risks FOR SELECT TO authenticated USING (true);
CREATE POLICY "risks_write" ON public.risks FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_risks_updated BEFORE UPDATE ON public.risks FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ISSUES
CREATE TABLE public.issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  task_id uuid REFERENCES public.schedule_tasks(id) ON DELETE SET NULL,
  risk_id uuid REFERENCES public.risks(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text,
  priority public.priority_level NOT NULL DEFAULT 'medium',
  status public.workflow_status NOT NULL DEFAULT 'open',
  root_cause text,
  assignee_id uuid REFERENCES auth.users(id),
  due_date date,
  resolved_at timestamptz,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.issues TO authenticated;
GRANT ALL ON public.issues TO service_role;
ALTER TABLE public.issues ENABLE ROW LEVEL SECURITY;
CREATE POLICY "issues_select" ON public.issues FOR SELECT TO authenticated USING (true);
CREATE POLICY "issues_write" ON public.issues FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_issues_updated BEFORE UPDATE ON public.issues FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- RFIs
CREATE TABLE public.rfis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  rfi_number text,
  subject text NOT NULL,
  question text NOT NULL,
  response text,
  cost_impact numeric(18,2) DEFAULT 0,
  schedule_impact_days integer DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  status public.workflow_status NOT NULL DEFAULT 'open',
  requested_by uuid REFERENCES auth.users(id),
  responded_by uuid REFERENCES auth.users(id),
  responded_at timestamptz,
  due_date date,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.rfis TO authenticated;
GRANT ALL ON public.rfis TO service_role;
ALTER TABLE public.rfis ENABLE ROW LEVEL SECURITY;
CREATE POLICY "rfis_select" ON public.rfis FOR SELECT TO authenticated USING (true);
CREATE POLICY "rfis_write" ON public.rfis FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_rfis_updated BEFORE UPDATE ON public.rfis FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- CHANGE ORDERS
CREATE TABLE public.change_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  co_number text,
  title text NOT NULL,
  description text,
  reason text,
  cost_delta numeric(18,2) NOT NULL DEFAULT 0,
  schedule_delta_days integer NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  status public.workflow_status NOT NULL DEFAULT 'draft',
  submitted_at timestamptz,
  approved_at timestamptz,
  approved_by uuid REFERENCES auth.users(id),
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.change_orders TO authenticated;
GRANT ALL ON public.change_orders TO service_role;
ALTER TABLE public.change_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "change_orders_select" ON public.change_orders FOR SELECT TO authenticated USING (true);
CREATE POLICY "change_orders_write" ON public.change_orders FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_change_orders_updated BEFORE UPDATE ON public.change_orders FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- DAILY LOGS
CREATE TABLE public.daily_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  log_date date NOT NULL DEFAULT CURRENT_DATE,
  workforce_count integer DEFAULT 0,
  weather text,
  temperature_c numeric(5,2),
  equipment_used text,
  materials_delivered text,
  activities text,
  incidents text,
  progress_percent numeric(5,2),
  narrative text,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.daily_logs TO authenticated;
GRANT ALL ON public.daily_logs TO service_role;
ALTER TABLE public.daily_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "daily_logs_select" ON public.daily_logs FOR SELECT TO authenticated USING (true);
CREATE POLICY "daily_logs_write" ON public.daily_logs FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_daily_logs_updated BEFORE UPDATE ON public.daily_logs FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- MEETINGS
CREATE TABLE public.meetings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  meeting_date timestamptz NOT NULL DEFAULT now(),
  location text,
  attendees text,
  agenda text,
  minutes text,
  decisions text,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.meetings TO authenticated;
GRANT ALL ON public.meetings TO service_role;
ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "meetings_select" ON public.meetings FOR SELECT TO authenticated USING (true);
CREATE POLICY "meetings_write" ON public.meetings FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_meetings_updated BEFORE UPDATE ON public.meetings FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.meeting_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id uuid NOT NULL REFERENCES public.meetings(id) ON DELETE CASCADE,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  action text NOT NULL,
  assignee_id uuid REFERENCES auth.users(id),
  due_date date,
  status public.workflow_status NOT NULL DEFAULT 'open',
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.meeting_actions TO authenticated;
GRANT ALL ON public.meeting_actions TO service_role;
ALTER TABLE public.meeting_actions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "meeting_actions_select" ON public.meeting_actions FOR SELECT TO authenticated USING (true);
CREATE POLICY "meeting_actions_write" ON public.meeting_actions FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_meeting_actions_updated BEFORE UPDATE ON public.meeting_actions FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- DOCUMENTS
CREATE TABLE public.project_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  document_code text,
  category text DEFAULT 'general',
  version text DEFAULT 'A',
  iso19650_status text,
  url text,
  notes text,
  approval_status public.workflow_status NOT NULL DEFAULT 'draft',
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_documents TO authenticated;
GRANT ALL ON public.project_documents TO service_role;
ALTER TABLE public.project_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "project_documents_select" ON public.project_documents FOR SELECT TO authenticated USING (true);
CREATE POLICY "project_documents_write" ON public.project_documents FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_project_documents_updated BEFORE UPDATE ON public.project_documents FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- QUALITY
CREATE TABLE public.quality_inspections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  inspection_date date NOT NULL DEFAULT CURRENT_DATE,
  area text,
  inspector text,
  checklist text,
  result text DEFAULT 'pass',
  notes text,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.quality_inspections TO authenticated;
GRANT ALL ON public.quality_inspections TO service_role;
ALTER TABLE public.quality_inspections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "quality_inspections_select" ON public.quality_inspections FOR SELECT TO authenticated USING (true);
CREATE POLICY "quality_inspections_write" ON public.quality_inspections FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_quality_inspections_updated BEFORE UPDATE ON public.quality_inspections FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.ncrs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  inspection_id uuid REFERENCES public.quality_inspections(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text,
  severity public.priority_level NOT NULL DEFAULT 'medium',
  corrective_action text,
  status public.workflow_status NOT NULL DEFAULT 'open',
  due_date date,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ncrs TO authenticated;
GRANT ALL ON public.ncrs TO service_role;
ALTER TABLE public.ncrs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ncrs_select" ON public.ncrs FOR SELECT TO authenticated USING (true);
CREATE POLICY "ncrs_write" ON public.ncrs FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_ncrs_updated BEFORE UPDATE ON public.ncrs FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- SAFETY
CREATE TABLE public.safety_incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  incident_date timestamptz NOT NULL DEFAULT now(),
  incident_type text NOT NULL DEFAULT 'near_miss',
  severity public.priority_level NOT NULL DEFAULT 'low',
  location text,
  description text,
  injured_persons integer DEFAULT 0,
  corrective_action text,
  status public.workflow_status NOT NULL DEFAULT 'open',
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.safety_incidents TO authenticated;
GRANT ALL ON public.safety_incidents TO service_role;
ALTER TABLE public.safety_incidents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "safety_incidents_select" ON public.safety_incidents FOR SELECT TO authenticated USING (true);
CREATE POLICY "safety_incidents_write" ON public.safety_incidents FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_safety_incidents_updated BEFORE UPDATE ON public.safety_incidents FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.safety_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  observation_date date NOT NULL DEFAULT CURRENT_DATE,
  category text DEFAULT 'general',
  description text NOT NULL,
  action_taken text,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.safety_observations TO authenticated;
GRANT ALL ON public.safety_observations TO service_role;
ALTER TABLE public.safety_observations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "safety_observations_select" ON public.safety_observations FOR SELECT TO authenticated USING (true);
CREATE POLICY "safety_observations_write" ON public.safety_observations FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_safety_observations_updated BEFORE UPDATE ON public.safety_observations FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- PROJECT AUDIT LOG
CREATE TABLE public.project_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES auth.users(id),
  module text NOT NULL,
  action text NOT NULL,
  entity_id uuid,
  details jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.project_audit_log TO authenticated;
GRANT ALL ON public.project_audit_log TO service_role;
ALTER TABLE public.project_audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "project_audit_log_select" ON public.project_audit_log FOR SELECT TO authenticated USING (true);
CREATE POLICY "project_audit_log_insert" ON public.project_audit_log FOR INSERT TO authenticated
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));

-- ===== HELPER FUNCTIONS =====
CREATE OR REPLACE FUNCTION public.calculate_evm(_project_id uuid)
RETURNS TABLE (pv numeric, ev numeric, ac numeric, cpi numeric, spi numeric, eac numeric, etc numeric, bac numeric)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH agg AS (
    SELECT
      COALESCE(SUM(planned_value),0) AS pv,
      COALESCE(SUM(earned_value),0) AS ev,
      COALESCE(SUM(actual),0) AS ac,
      COALESCE(SUM(budget),0) AS bac
    FROM public.cost_items WHERE project_id = _project_id
  )
  SELECT
    pv, ev, ac,
    CASE WHEN ac > 0 THEN ROUND(ev/ac,3) ELSE 1 END AS cpi,
    CASE WHEN pv > 0 THEN ROUND(ev/pv,3) ELSE 1 END AS spi,
    CASE WHEN ac > 0 AND ev > 0 THEN ROUND(bac * (ac/NULLIF(ev,0)),2) ELSE bac END AS eac,
    CASE WHEN ac > 0 AND ev > 0 THEN ROUND((bac * (ac/NULLIF(ev,0))) - ac,2) ELSE bac - ac END AS etc,
    bac
  FROM agg;
$$;

CREATE OR REPLACE FUNCTION public.calculate_project_health(_project_id uuid)
RETURNS public.project_health
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  red_risks integer;
  open_issues integer;
  open_safety integer;
  cpi_val numeric;
  spi_val numeric;
BEGIN
  SELECT COUNT(*) INTO red_risks FROM public.risks WHERE project_id = _project_id AND status = 'open' AND score >= 15;
  SELECT COUNT(*) INTO open_issues FROM public.issues WHERE project_id = _project_id AND status = 'open' AND priority IN ('high','critical');
  SELECT COUNT(*) INTO open_safety FROM public.safety_incidents WHERE project_id = _project_id AND status = 'open' AND severity IN ('high','critical');
  SELECT cpi, spi INTO cpi_val, spi_val FROM public.calculate_evm(_project_id);

  IF red_risks > 2 OR open_safety > 0 OR COALESCE(cpi_val,1) < 0.85 OR COALESCE(spi_val,1) < 0.85 THEN
    RETURN 'red';
  ELSIF red_risks > 0 OR open_issues > 2 OR COALESCE(cpi_val,1) < 0.95 OR COALESCE(spi_val,1) < 0.95 THEN
    RETURN 'amber';
  ELSE
    RETURN 'green';
  END IF;
END $$;

-- Indexes for performance
CREATE INDEX idx_projects_owner ON public.projects(owner_id);
CREATE INDEX idx_projects_status ON public.projects(status);
CREATE INDEX idx_project_members_user ON public.project_members(user_id);
CREATE INDEX idx_schedule_tasks_project ON public.schedule_tasks(project_id);
CREATE INDEX idx_cost_items_project ON public.cost_items(project_id);
CREATE INDEX idx_risks_project ON public.risks(project_id);
CREATE INDEX idx_issues_project ON public.issues(project_id);
CREATE INDEX idx_rfis_project ON public.rfis(project_id);
CREATE INDEX idx_change_orders_project ON public.change_orders(project_id);
CREATE INDEX idx_daily_logs_project ON public.daily_logs(project_id);

-- ============ MILESTONES ============
CREATE TABLE public.project_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  code text,
  name text NOT NULL,
  description text,
  milestone_type text NOT NULL DEFAULT 'construction',
  owner_name text,
  wbs_code text,
  task_id uuid REFERENCES public.schedule_tasks(id) ON DELETE SET NULL,
  contract_reference text,
  planned_date date,
  baseline_date date,
  forecast_date date,
  actual_date date,
  is_critical boolean NOT NULL DEFAULT false,
  status public.workflow_status NOT NULL DEFAULT 'open',
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_milestones TO authenticated;
GRANT ALL ON public.project_milestones TO service_role;
ALTER TABLE public.project_milestones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "members manage milestones" ON public.project_milestones FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE TRIGGER trg_milestones_touch BEFORE UPDATE ON public.project_milestones FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ============ DEPENDENCIES ============
CREATE TABLE public.project_dependencies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  source_type text NOT NULL DEFAULT 'activity',
  source_ref text,
  source_task_id uuid REFERENCES public.schedule_tasks(id) ON DELETE SET NULL,
  target_type text NOT NULL DEFAULT 'activity',
  target_ref text,
  target_task_id uuid REFERENCES public.schedule_tasks(id) ON DELETE SET NULL,
  relation_type text NOT NULL DEFAULT 'FS',
  lag_days integer NOT NULL DEFAULT 0,
  owner_name text,
  due_date date,
  impact text NOT NULL DEFAULT 'medium',
  priority public.priority_level NOT NULL DEFAULT 'medium',
  risk_notes text,
  status public.workflow_status NOT NULL DEFAULT 'open',
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_dependencies TO authenticated;
GRANT ALL ON public.project_dependencies TO service_role;
ALTER TABLE public.project_dependencies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "members manage dependencies" ON public.project_dependencies FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE TRIGGER trg_dependencies_touch BEFORE UPDATE ON public.project_dependencies FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ============ BASELINES ============
CREATE TABLE public.project_baselines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  baseline_type text NOT NULL DEFAULT 'schedule',
  version integer NOT NULL DEFAULT 1,
  name text NOT NULL,
  description text,
  approval_status public.workflow_status NOT NULL DEFAULT 'draft',
  approved_by uuid,
  approved_at timestamptz,
  effective_date date,
  locked boolean NOT NULL DEFAULT false,
  snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
  totals jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_baselines TO authenticated;
GRANT ALL ON public.project_baselines TO service_role;
ALTER TABLE public.project_baselines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "members manage baselines" ON public.project_baselines FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE TRIGGER trg_baselines_touch BEFORE UPDATE ON public.project_baselines FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- prevent overwriting approved/locked baselines
CREATE OR REPLACE FUNCTION public.guard_locked_baseline()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF OLD.locked = true AND NEW.locked = true THEN
    RAISE EXCEPTION 'Approved baselines are locked and cannot be modified';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_baselines_lock BEFORE UPDATE ON public.project_baselines FOR EACH ROW EXECUTE FUNCTION public.guard_locked_baseline();

-- ============ HEALTH SNAPSHOTS ============
CREATE TABLE public.project_health_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  captured_at timestamptz NOT NULL DEFAULT now(),
  overall_score numeric NOT NULL DEFAULT 0,
  overall_rag public.project_health NOT NULL DEFAULT 'unknown',
  dimensions jsonb NOT NULL DEFAULT '{}'::jsonb,
  commentary text,
  corrective_actions text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_health_snapshots TO authenticated;
GRANT ALL ON public.project_health_snapshots TO service_role;
ALTER TABLE public.project_health_snapshots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "members manage health snapshots" ON public.project_health_snapshots FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));

-- ============ KPIs ============
CREATE TABLE public.project_kpis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name text NOT NULL,
  category text NOT NULL DEFAULT 'schedule',
  formula text,
  unit text,
  target_value numeric,
  threshold_amber numeric,
  threshold_red numeric,
  current_value numeric,
  frequency text NOT NULL DEFAULT 'monthly',
  owner_name text,
  data_source text,
  status public.workflow_status NOT NULL DEFAULT 'open',
  last_calculated_at timestamptz,
  history jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_kpis TO authenticated;
GRANT ALL ON public.project_kpis TO service_role;
ALTER TABLE public.project_kpis ENABLE ROW LEVEL SECURITY;
CREATE POLICY "members manage kpis" ON public.project_kpis FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE TRIGGER trg_kpis_touch BEFORE UPDATE ON public.project_kpis FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ============ APPROVALS ============
CREATE TABLE public.approval_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  request_type text NOT NULL DEFAULT 'change_request',
  title text NOT NULL,
  description text,
  entity_table text,
  entity_id uuid,
  value_amount numeric NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  mode text NOT NULL DEFAULT 'sequential',
  current_stage integer NOT NULL DEFAULT 1,
  due_date date,
  status public.workflow_status NOT NULL DEFAULT 'open',
  requested_by uuid,
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.approval_requests TO authenticated;
GRANT ALL ON public.approval_requests TO service_role;
ALTER TABLE public.approval_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "members manage approvals" ON public.approval_requests FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE TRIGGER trg_approvals_touch BEFORE UPDATE ON public.approval_requests FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.approval_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES public.approval_requests(id) ON DELETE CASCADE,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  stage integer NOT NULL DEFAULT 1,
  approver_name text NOT NULL,
  approver_id uuid,
  approver_role text,
  decision text NOT NULL DEFAULT 'pending',
  comments text,
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.approval_steps TO authenticated;
GRANT ALL ON public.approval_steps TO service_role;
ALTER TABLE public.approval_steps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "members manage approval steps" ON public.approval_steps FOR ALL TO authenticated
  USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE TRIGGER trg_approval_steps_touch BEFORE UPDATE ON public.approval_steps FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ============ SAVED REPORTS ============
CREATE TABLE public.saved_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE,
  name text NOT NULL,
  report_type text NOT NULL DEFAULT 'project_status',
  definition jsonb NOT NULL DEFAULT '{}'::jsonb,
  shared boolean NOT NULL DEFAULT false,
  schedule_frequency text,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_reports TO authenticated;
GRANT ALL ON public.saved_reports TO service_role;
ALTER TABLE public.saved_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owners manage saved reports" ON public.saved_reports FOR ALL TO authenticated
  USING (created_by = auth.uid() OR shared = true) WITH CHECK (created_by = auth.uid());
CREATE TRIGGER trg_saved_reports_touch BEFORE UPDATE ON public.saved_reports FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ============ SETTINGS ============
CREATE TABLE public.etx_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL,
  key text NOT NULL,
  label text,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (category, key)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.etx_settings TO authenticated;
GRANT ALL ON public.etx_settings TO service_role;
ALTER TABLE public.etx_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "settings readable by signed in" ON public.etx_settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "admins write settings" ON public.etx_settings FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'government_agency'));
CREATE POLICY "admins update settings" ON public.etx_settings FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin') OR public.has_role(auth.uid(), 'government_agency'));
CREATE POLICY "admins delete settings" ON public.etx_settings FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'super_admin'));
CREATE TRIGGER trg_settings_touch BEFORE UPDATE ON public.etx_settings FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

INSERT INTO public.etx_settings (category, key, label, value, sort_order) VALUES
  ('project_type','building','Building','{}',1),
  ('project_type','road','Road & Highway','{}',2),
  ('project_type','bridge','Bridge','{}',3),
  ('project_type','water','Water & Sanitation','{}',4),
  ('project_type','energy','Energy & Power','{}',5),
  ('project_phase','initiation','Initiation','{}',1),
  ('project_phase','design','Design','{}',2),
  ('project_phase','procurement','Procurement','{}',3),
  ('project_phase','construction','Construction','{}',4),
  ('project_phase','commissioning','Commissioning','{}',5),
  ('project_phase','closeout','Closeout','{}',6),
  ('cost_code','01','Preliminaries','{}',1),
  ('cost_code','02','Substructure','{}',2),
  ('cost_code','03','Superstructure','{}',3),
  ('cost_code','04','MEP','{}',4),
  ('cost_code','05','External works','{}',5),
  ('currency','USD','US Dollar','{}',1),
  ('currency','EUR','Euro','{}',2),
  ('currency','ETB','Ethiopian Birr','{}',3),
  ('currency','KES','Kenyan Shilling','{}',4),
  ('currency','NGN','Nigerian Naira','{}',5);

-- ============ HEALTH SCORING FUNCTION ============
CREATE OR REPLACE FUNCTION public.project_health_dimensions(_project_id uuid)
RETURNS TABLE(dimension text, score numeric, rag text, detail text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_cpi numeric; v_spi numeric;
  v_late int; v_crit_risk int; v_open_issue int; v_hse int; v_ncr int;
  v_pending_change int; v_overdue_dep int; v_ms_late int;
BEGIN
  SELECT cpi, spi INTO v_cpi, v_spi FROM public.calculate_evm(_project_id);
  SELECT COUNT(*) INTO v_late FROM public.schedule_tasks WHERE project_id=_project_id AND end_date < CURRENT_DATE AND COALESCE(percent_complete,0) < 100;
  SELECT COUNT(*) INTO v_crit_risk FROM public.risks WHERE project_id=_project_id AND status='open' AND score >= 15;
  SELECT COUNT(*) INTO v_open_issue FROM public.issues WHERE project_id=_project_id AND status='open' AND priority IN ('high','critical');
  SELECT COUNT(*) INTO v_hse FROM public.safety_incidents WHERE project_id=_project_id AND status='open' AND severity IN ('high','critical');
  SELECT COUNT(*) INTO v_ncr FROM public.ncrs WHERE project_id=_project_id AND status <> 'closed';
  SELECT COUNT(*) INTO v_pending_change FROM public.change_orders WHERE project_id=_project_id AND status IN ('draft','open','in_review');
  SELECT COUNT(*) INTO v_overdue_dep FROM public.project_dependencies WHERE project_id=_project_id AND status IN ('open','in_review') AND due_date < CURRENT_DATE;
  SELECT COUNT(*) INTO v_ms_late FROM public.project_milestones WHERE project_id=_project_id AND actual_date IS NULL AND COALESCE(forecast_date, planned_date) < CURRENT_DATE;

  RETURN QUERY
  SELECT * FROM (VALUES
    ('schedule', GREATEST(0, LEAST(100, ROUND(COALESCE(v_spi,1)*100 - v_late*5))), '', v_late || ' overdue activities'),
    ('cost', GREATEST(0, LEAST(100, ROUND(COALESCE(v_cpi,1)*100))), '', 'CPI ' || COALESCE(v_cpi,1)),
    ('scope', GREATEST(0, 100 - v_pending_change*8)::numeric, '', v_pending_change || ' pending changes'),
    ('quality', GREATEST(0, 100 - v_ncr*10)::numeric, '', v_ncr || ' open NCRs'),
    ('hse', GREATEST(0, 100 - v_hse*30)::numeric, '', v_hse || ' serious incidents'),
    ('risk', GREATEST(0, 100 - v_crit_risk*15)::numeric, '', v_crit_risk || ' critical risks'),
    ('procurement', GREATEST(0, 100 - v_overdue_dep*10)::numeric, '', v_overdue_dep || ' overdue dependencies'),
    ('contract', GREATEST(0, 100 - v_open_issue*8)::numeric, '', v_open_issue || ' priority issues'),
    ('resources', (SELECT GREATEST(0, 100 - COUNT(*)*10)::numeric FROM public.resource_utilization(_project_id) WHERE overallocated), '', 'resource loading'),
    ('design', GREATEST(0, 100 - (SELECT COUNT(*) FROM public.rfis WHERE project_id=_project_id AND status IN ('open','in_review'))*6)::numeric, '', 'open RFIs'),
    ('cashflow', GREATEST(0, LEAST(100, ROUND(COALESCE(v_cpi,1)*95)))::numeric, '', 'forecast vs budget')
  ) AS t(dimension, score, rag, detail);
END $$;
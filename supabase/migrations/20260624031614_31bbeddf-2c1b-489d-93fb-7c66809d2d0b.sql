
-- Enums
DO $$ BEGIN
  CREATE TYPE public.bim_discipline AS ENUM ('architectural','structural','mep','civil','landscape','infrastructure','other');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.bim_model_status AS ENUM ('wip','shared','published','archived');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.bim_clash_type AS ENUM ('hard','soft','clearance','workflow');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.bim_severity AS ENUM ('low','medium','high','critical');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.bim_clash_status AS ENUM ('open','in_review','resolved','approved','closed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.bim_capture_type AS ENUM ('lidar','laser_scan','drone','photogrammetry','satellite','iot');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.bim_twin_status AS ENUM ('active','degraded','offline','decommissioned');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.bim_asset_status AS ENUM ('operational','maintenance','faulty','retired');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 1. bim_models
CREATE TABLE public.bim_models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  discipline public.bim_discipline NOT NULL DEFAULT 'architectural',
  version TEXT NOT NULL DEFAULT '1.0',
  status public.bim_model_status NOT NULL DEFAULT 'wip',
  file_url TEXT,
  file_format TEXT DEFAULT 'IFC',
  file_size_mb NUMERIC(12,2),
  element_count INTEGER DEFAULT 0,
  lod TEXT,
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bim_models TO authenticated;
GRANT ALL ON public.bim_models TO service_role;
ALTER TABLE public.bim_models ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bim_models project access" ON public.bim_models FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_bim_models_touch BEFORE UPDATE ON public.bim_models FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 2. bim_clashes
CREATE TABLE public.bim_clashes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  model_id UUID REFERENCES public.bim_models(id) ON DELETE SET NULL,
  clash_type public.bim_clash_type NOT NULL DEFAULT 'hard',
  severity public.bim_severity NOT NULL DEFAULT 'medium',
  status public.bim_clash_status NOT NULL DEFAULT 'open',
  title TEXT NOT NULL,
  description TEXT,
  element_a TEXT,
  element_b TEXT,
  discipline_a public.bim_discipline,
  discipline_b public.bim_discipline,
  location TEXT,
  cost_impact NUMERIC(14,2) DEFAULT 0,
  schedule_impact_days INTEGER DEFAULT 0,
  priority_score INTEGER DEFAULT 0,
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  resolution TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bim_clashes TO authenticated;
GRANT ALL ON public.bim_clashes TO service_role;
ALTER TABLE public.bim_clashes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bim_clashes project access" ON public.bim_clashes FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_bim_clashes_touch BEFORE UPDATE ON public.bim_clashes FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 3. bim_issues
CREATE TABLE public.bim_issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  model_id UUID REFERENCES public.bim_models(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  status public.bim_clash_status NOT NULL DEFAULT 'open',
  severity public.bim_severity NOT NULL DEFAULT 'medium',
  location TEXT,
  element_id TEXT,
  markup_url TEXT,
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  due_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bim_issues TO authenticated;
GRANT ALL ON public.bim_issues TO service_role;
ALTER TABLE public.bim_issues ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bim_issues project access" ON public.bim_issues FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_bim_issues_touch BEFORE UPDATE ON public.bim_issues FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 4. bim_schedule_links (4D)
CREATE TABLE public.bim_schedule_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  model_id UUID NOT NULL REFERENCES public.bim_models(id) ON DELETE CASCADE,
  task_id UUID REFERENCES public.schedule_tasks(id) ON DELETE CASCADE,
  element_id TEXT NOT NULL,
  element_name TEXT,
  sequence INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bim_schedule_links TO authenticated;
GRANT ALL ON public.bim_schedule_links TO service_role;
ALTER TABLE public.bim_schedule_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bim_schedule_links project access" ON public.bim_schedule_links FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));

-- 5. bim_cost_links (5D)
CREATE TABLE public.bim_cost_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  model_id UUID NOT NULL REFERENCES public.bim_models(id) ON DELETE CASCADE,
  cost_item_id UUID REFERENCES public.cost_items(id) ON DELETE SET NULL,
  element_id TEXT NOT NULL,
  element_name TEXT,
  quantity NUMERIC(14,3) DEFAULT 0,
  uom TEXT DEFAULT 'EA',
  unit_cost NUMERIC(14,2) DEFAULT 0,
  total_cost NUMERIC(14,2) GENERATED ALWAYS AS (COALESCE(quantity,0) * COALESCE(unit_cost,0)) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bim_cost_links TO authenticated;
GRANT ALL ON public.bim_cost_links TO service_role;
ALTER TABLE public.bim_cost_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bim_cost_links project access" ON public.bim_cost_links FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));

-- 6. bim_documents (CDE / ISO 19650)
CREATE TABLE public.bim_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  doc_type TEXT NOT NULL DEFAULT 'drawing',
  version TEXT NOT NULL DEFAULT '1.0',
  status public.bim_model_status NOT NULL DEFAULT 'wip',
  discipline public.bim_discipline,
  file_url TEXT,
  file_size_mb NUMERIC(12,2),
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bim_documents TO authenticated;
GRANT ALL ON public.bim_documents TO service_role;
ALTER TABLE public.bim_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bim_documents project access" ON public.bim_documents FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_bim_documents_touch BEFORE UPDATE ON public.bim_documents FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 7. bim_reality_captures
CREATE TABLE public.bim_reality_captures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  capture_type public.bim_capture_type NOT NULL DEFAULT 'drone',
  name TEXT NOT NULL,
  captured_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  location TEXT,
  area_sqm NUMERIC(14,2),
  point_count BIGINT,
  file_url TEXT,
  deviation_mm NUMERIC(10,2),
  status TEXT DEFAULT 'processed',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bim_reality_captures TO authenticated;
GRANT ALL ON public.bim_reality_captures TO service_role;
ALTER TABLE public.bim_reality_captures ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bim_reality_captures project access" ON public.bim_reality_captures FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_bim_captures_touch BEFORE UPDATE ON public.bim_reality_captures FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 8. bim_digital_twins
CREATE TABLE public.bim_digital_twins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  model_id UUID REFERENCES public.bim_models(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  twin_type TEXT NOT NULL DEFAULT 'building',
  status public.bim_twin_status NOT NULL DEFAULT 'active',
  iot_endpoint TEXT,
  sensors_count INTEGER DEFAULT 0,
  last_sync_at TIMESTAMPTZ,
  health_score INTEGER DEFAULT 100,
  energy_kwh_24h NUMERIC(12,2) DEFAULT 0,
  occupancy_pct NUMERIC(5,2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bim_digital_twins TO authenticated;
GRANT ALL ON public.bim_digital_twins TO service_role;
ALTER TABLE public.bim_digital_twins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bim_digital_twins project access" ON public.bim_digital_twins FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_bim_twins_touch BEFORE UPDATE ON public.bim_digital_twins FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 9. bim_twin_telemetry
CREATE TABLE public.bim_twin_telemetry (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  twin_id UUID NOT NULL REFERENCES public.bim_digital_twins(id) ON DELETE CASCADE,
  metric TEXT NOT NULL,
  value NUMERIC(18,4) NOT NULL,
  unit TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bim_twin_telemetry TO authenticated;
GRANT ALL ON public.bim_twin_telemetry TO service_role;
ALTER TABLE public.bim_twin_telemetry ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bim_twin_telemetry project access" ON public.bim_twin_telemetry FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE INDEX idx_bim_telemetry_twin_time ON public.bim_twin_telemetry(twin_id, recorded_at DESC);

-- 10. bim_assets (AIM)
CREATE TABLE public.bim_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  twin_id UUID REFERENCES public.bim_digital_twins(id) ON DELETE SET NULL,
  asset_tag TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT,
  location TEXT,
  manufacturer TEXT,
  model_number TEXT,
  serial_number TEXT,
  install_date DATE,
  warranty_until DATE,
  status public.bim_asset_status NOT NULL DEFAULT 'operational',
  maintenance_interval_days INTEGER DEFAULT 90,
  last_maintenance_at TIMESTAMPTZ,
  next_maintenance_at TIMESTAMPTZ,
  cost_value NUMERIC(14,2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bim_assets TO authenticated;
GRANT ALL ON public.bim_assets TO service_role;
ALTER TABLE public.bim_assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bim_assets project access" ON public.bim_assets FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_bim_assets_touch BEFORE UPDATE ON public.bim_assets FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 11. bim_asset_maintenance
CREATE TABLE public.bim_asset_maintenance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  asset_id UUID NOT NULL REFERENCES public.bim_assets(id) ON DELETE CASCADE,
  scheduled_for TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'scheduled',
  task_type TEXT,
  performed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  cost NUMERIC(14,2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bim_asset_maintenance TO authenticated;
GRANT ALL ON public.bim_asset_maintenance TO service_role;
ALTER TABLE public.bim_asset_maintenance ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bim_asset_maintenance project access" ON public.bim_asset_maintenance FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_bim_maintenance_touch BEFORE UPDATE ON public.bim_asset_maintenance FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Helper: BIM project summary
CREATE OR REPLACE FUNCTION public.bim_project_summary(_project_id UUID)
RETURNS TABLE(
  models_count INTEGER,
  clashes_open INTEGER,
  clashes_critical INTEGER,
  issues_open INTEGER,
  documents_published INTEGER,
  twins_active INTEGER,
  assets_total INTEGER,
  assets_maintenance INTEGER
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT
    (SELECT COUNT(*)::int FROM bim_models WHERE project_id=_project_id),
    (SELECT COUNT(*)::int FROM bim_clashes WHERE project_id=_project_id AND status IN ('open','in_review')),
    (SELECT COUNT(*)::int FROM bim_clashes WHERE project_id=_project_id AND severity='critical' AND status<>'closed'),
    (SELECT COUNT(*)::int FROM bim_issues WHERE project_id=_project_id AND status IN ('open','in_review')),
    (SELECT COUNT(*)::int FROM bim_documents WHERE project_id=_project_id AND status='published'),
    (SELECT COUNT(*)::int FROM bim_digital_twins WHERE project_id=_project_id AND status='active'),
    (SELECT COUNT(*)::int FROM bim_assets WHERE project_id=_project_id),
    (SELECT COUNT(*)::int FROM bim_assets WHERE project_id=_project_id AND status='maintenance');
$$;

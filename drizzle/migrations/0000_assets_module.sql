CREATE TABLE public.asset_facilities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  parent_id uuid REFERENCES public.asset_facilities(id) ON DELETE SET NULL,
  level text NOT NULL DEFAULT 'facility',
  name text NOT NULL,
  code text,
  occupancy integer DEFAULT 0,
  area_m2 numeric DEFAULT 0,
  systems text,
  latitude numeric, longitude numeric,
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  facility_id uuid REFERENCES public.asset_facilities(id) ON DELETE SET NULL,
  asset_code text NOT NULL DEFAULT ('ETX-AST-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,8))),
  name text NOT NULL,
  asset_type text NOT NULL DEFAULT 'equipment',
  category text, subcategory text,
  owner text, contractor text, responsible text,
  latitude numeric, longitude numeric,
  installed_on date, commissioned_on date, warranty_until date,
  manufacturer text, model text, serial_number text,
  capital_cost numeric DEFAULT 0, replacement_value numeric DEFAULT 0,
  useful_life_years numeric DEFAULT 20,
  condition_score numeric DEFAULT 100,
  status text NOT NULL DEFAULT 'operational',
  health_index numeric DEFAULT 100,
  health_state text DEFAULT 'normal',
  operating_hours numeric DEFAULT 0,
  currency text DEFAULT 'USD',
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX assets_code_uq ON public.assets(asset_code);
CREATE TABLE public.asset_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  asset_id uuid,
  entity text NOT NULL,
  action text NOT NULL,
  old_value jsonb, new_value jsonb,
  actor_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.asset_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  asset_id uuid NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  tag_code text NOT NULL,
  barcode text, nfc_id text,
  active boolean NOT NULL DEFAULT true,
  replaced_reason text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.asset_scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  asset_id uuid NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  tag_code text,
  latitude numeric, longitude numeric,
  scanned_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.asset_maintenance_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  asset_id uuid NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  title text NOT NULL,
  plan_type text NOT NULL DEFAULT 'preventive',
  trigger_type text NOT NULL DEFAULT 'calendar',
  frequency text NOT NULL DEFAULT 'monthly',
  interval_value numeric DEFAULT 1,
  next_due date,
  last_done date,
  assigned_to text,
  skill text, tools text, spare_parts text, safety text,
  checklist text,
  est_hours numeric DEFAULT 0, est_cost numeric DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.asset_work_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  asset_id uuid REFERENCES public.assets(id) ON DELETE SET NULL,
  plan_id uuid REFERENCES public.asset_maintenance_plans(id) ON DELETE SET NULL,
  wo_number text NOT NULL DEFAULT ('WO-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,8))),
  title text NOT NULL,
  source text NOT NULL DEFAULT 'manual',
  work_type text NOT NULL DEFAULT 'corrective',
  priority text NOT NULL DEFAULT 'medium',
  status text NOT NULL DEFAULT 'draft',
  description text,
  assigned_to text,
  planned_start date, planned_end date,
  actual_start timestamptz, actual_end timestamptz,
  materials text,
  labor_hours numeric DEFAULT 0,
  labor_cost numeric DEFAULT 0, material_cost numeric DEFAULT 0,
  condition_after numeric,
  completion_notes text,
  signed_off_by text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.asset_health_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  asset_id uuid NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  health_index numeric NOT NULL,
  health_state text NOT NULL,
  factors jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.asset_iot_devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  asset_id uuid NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  name text NOT NULL,
  sensor_type text NOT NULL DEFAULT 'temperature',
  unit text,
  min_threshold numeric, max_threshold numeric,
  auto_work_order boolean NOT NULL DEFAULT true,
  battery_pct numeric,
  status text NOT NULL DEFAULT 'online',
  last_value numeric,
  last_seen timestamptz,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.asset_iot_readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  device_id uuid NOT NULL REFERENCES public.asset_iot_devices(id) ON DELETE CASCADE,
  value numeric NOT NULL,
  breach boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.asset_service_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  facility_id uuid REFERENCES public.asset_facilities(id) ON DELETE SET NULL,
  asset_id uuid REFERENCES public.assets(id) ON DELETE SET NULL,
  title text NOT NULL,
  category text DEFAULT 'maintenance',
  priority text DEFAULT 'medium',
  status text NOT NULL DEFAULT 'submitted',
  requester text,
  description text,
  work_order_id uuid REFERENCES public.asset_work_orders(id) ON DELETE SET NULL,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.asset_costs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  asset_id uuid NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  cost_type text NOT NULL DEFAULT 'maintenance',
  amount numeric NOT NULL DEFAULT 0,
  cost_date date DEFAULT CURRENT_DATE,
  is_estimate boolean NOT NULL DEFAULT false,
  work_order_id uuid REFERENCES public.asset_work_orders(id) ON DELETE SET NULL,
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['asset_facilities','assets','asset_audit','asset_tags','asset_scans','asset_maintenance_plans','asset_work_orders','asset_health_history','asset_iot_devices','asset_iot_readings','asset_service_requests','asset_costs'] LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE INDEX ON public.%I(project_id)', t);
    IF t = 'asset_audit' THEN
      EXECUTE format('CREATE POLICY "members read" ON public.%I FOR SELECT TO authenticated USING (public.is_project_member(auth.uid(), project_id))', t);
      EXECUTE format('CREATE POLICY "members insert" ON public.%I FOR INSERT TO authenticated WITH CHECK (public.is_project_member(auth.uid(), project_id))', t);
    ELSE
      EXECUTE format('CREATE POLICY "members all" ON public.%I FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id))', t);
    END IF;
    IF t NOT IN ('asset_audit','asset_scans','asset_health_history','asset_iot_readings') THEN
      EXECUTE format('CREATE TRIGGER touch_%s BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at()', t, t);
    END IF;
  END LOOP;
END $$;
REVOKE UPDATE, DELETE ON public.asset_audit FROM authenticated;
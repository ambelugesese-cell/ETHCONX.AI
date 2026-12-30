
-- Geo coords for GIS map view
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS latitude numeric,
  ADD COLUMN IF NOT EXISTS longitude numeric;

-- Photo attachments for daily logs (list of storage paths)
ALTER TABLE public.daily_logs
  ADD COLUMN IF NOT EXISTS photos jsonb NOT NULL DEFAULT '[]'::jsonb;

-- Monte Carlo simulation runs per project
CREATE TABLE IF NOT EXISTS public.risk_simulations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  run_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  iterations integer NOT NULL DEFAULT 1000,
  p10_cost numeric,
  p50_cost numeric,
  p80_cost numeric,
  p90_cost numeric,
  p10_days integer,
  p50_days integer,
  p80_days integer,
  p90_days integer,
  mean_cost numeric,
  mean_days numeric,
  distribution jsonb,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.risk_simulations TO authenticated;
GRANT ALL ON public.risk_simulations TO service_role;

ALTER TABLE public.risk_simulations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Project members read simulations"
  ON public.risk_simulations FOR SELECT TO authenticated
  USING (public.is_project_member(auth.uid(), project_id));

CREATE POLICY "Project members insert simulations"
  ON public.risk_simulations FOR INSERT TO authenticated
  WITH CHECK (public.is_project_member(auth.uid(), project_id));

CREATE POLICY "Project members update simulations"
  ON public.risk_simulations FOR UPDATE TO authenticated
  USING (public.is_project_member(auth.uid(), project_id));

CREATE POLICY "Project members delete simulations"
  ON public.risk_simulations FOR DELETE TO authenticated
  USING (public.is_project_member(auth.uid(), project_id));

CREATE TRIGGER risk_simulations_updated_at
  BEFORE UPDATE ON public.risk_simulations
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

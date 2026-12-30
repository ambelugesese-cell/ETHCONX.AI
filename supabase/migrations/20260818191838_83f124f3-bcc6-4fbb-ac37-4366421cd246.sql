-- ETCONX Contracts
DO $$ BEGIN
  CREATE TYPE public.contract_status AS ENUM ('draft','under_negotiation','pending_signature','executed','suspended','terminated','closed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.contract_risk AS ENUM ('low','medium','high','critical');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 1. contracts
CREATE TABLE public.contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  contract_number TEXT,
  title TEXT NOT NULL,
  contract_form TEXT,
  contract_type TEXT,
  counterparty TEXT,
  counterparty_country TEXT,
  employer TEXT,
  value NUMERIC(18,2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  start_date DATE,
  end_date DATE,
  governing_law TEXT,
  language TEXT DEFAULT 'en',
  dispute_forum TEXT,
  retention_percent NUMERIC(6,2),
  liquidated_damages TEXT,
  payment_terms TEXT,
  status public.contract_status NOT NULL DEFAULT 'draft',
  risk_level public.contract_risk NOT NULL DEFAULT 'medium',
  body TEXT,
  notes TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contracts TO authenticated;
GRANT ALL ON public.contracts TO service_role;
ALTER TABLE public.contracts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contracts project access" ON public.contracts FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_contracts_touch BEFORE UPDATE ON public.contracts FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 2. contract_clauses (library)
CREATE TABLE public.contract_clauses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  contract_id UUID REFERENCES public.contracts(id) ON DELETE SET NULL,
  clause_ref TEXT,
  title TEXT NOT NULL,
  category TEXT,
  jurisdiction TEXT,
  contract_form TEXT,
  risk_level public.contract_risk NOT NULL DEFAULT 'low',
  standard_text TEXT,
  fallback_text TEXT,
  guidance TEXT,
  is_mandatory BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contract_clauses TO authenticated;
GRANT ALL ON public.contract_clauses TO service_role;
ALTER TABLE public.contract_clauses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contract_clauses project access" ON public.contract_clauses FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_contract_clauses_touch BEFORE UPDATE ON public.contract_clauses FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 3. contract_negotiations
CREATE TABLE public.contract_negotiations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  contract_id UUID REFERENCES public.contracts(id) ON DELETE CASCADE,
  round INTEGER NOT NULL DEFAULT 1,
  clause_ref TEXT,
  party TEXT,
  position TEXT,
  proposed_text TEXT,
  counter_text TEXT,
  risk_level public.contract_risk NOT NULL DEFAULT 'medium',
  status workflow_status NOT NULL DEFAULT 'open',
  outcome TEXT,
  raised_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contract_negotiations TO authenticated;
GRANT ALL ON public.contract_negotiations TO service_role;
ALTER TABLE public.contract_negotiations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contract_negotiations project access" ON public.contract_negotiations FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_contract_negotiations_touch BEFORE UPDATE ON public.contract_negotiations FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 4. contract_signatures
CREATE TABLE public.contract_signatures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  contract_id UUID REFERENCES public.contracts(id) ON DELETE CASCADE,
  signatory_name TEXT NOT NULL,
  signatory_role TEXT,
  organization TEXT,
  email TEXT,
  method TEXT DEFAULT 'electronic',
  status workflow_status NOT NULL DEFAULT 'open',
  signed_at TIMESTAMPTZ,
  ip_address TEXT,
  verification_hash TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contract_signatures TO authenticated;
GRANT ALL ON public.contract_signatures TO service_role;
ALTER TABLE public.contract_signatures ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contract_signatures project access" ON public.contract_signatures FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_contract_signatures_touch BEFORE UPDATE ON public.contract_signatures FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 5. contract_compliance
CREATE TABLE public.contract_compliance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  contract_id UUID REFERENCES public.contracts(id) ON DELETE CASCADE,
  obligation TEXT NOT NULL,
  clause_ref TEXT,
  category TEXT,
  responsible_party TEXT,
  frequency TEXT,
  due_date DATE,
  completed_at TIMESTAMPTZ,
  evidence_url TEXT,
  risk_level public.contract_risk NOT NULL DEFAULT 'medium',
  status workflow_status NOT NULL DEFAULT 'open',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contract_compliance TO authenticated;
GRANT ALL ON public.contract_compliance TO service_role;
ALTER TABLE public.contract_compliance ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contract_compliance project access" ON public.contract_compliance FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_contract_compliance_touch BEFORE UPDATE ON public.contract_compliance FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 6. contract_variations
CREATE TABLE public.contract_variations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  contract_id UUID REFERENCES public.contracts(id) ON DELETE CASCADE,
  variation_number TEXT,
  title TEXT NOT NULL,
  description TEXT,
  clause_ref TEXT,
  cost_impact NUMERIC(18,2) NOT NULL DEFAULT 0,
  time_impact_days INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  status workflow_status NOT NULL DEFAULT 'draft',
  approved_at TIMESTAMPTZ,
  approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contract_variations TO authenticated;
GRANT ALL ON public.contract_variations TO service_role;
ALTER TABLE public.contract_variations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contract_variations project access" ON public.contract_variations FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_contract_variations_touch BEFORE UPDATE ON public.contract_variations FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 7. contract_claims
CREATE TABLE public.contract_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  contract_id UUID REFERENCES public.contracts(id) ON DELETE CASCADE,
  claim_number TEXT,
  title TEXT NOT NULL,
  claim_type TEXT,
  claimant TEXT,
  respondent TEXT,
  entitlement_basis TEXT,
  clause_ref TEXT,
  amount_claimed NUMERIC(18,2) NOT NULL DEFAULT 0,
  amount_settled NUMERIC(18,2),
  time_claimed_days INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  notice_date DATE,
  submitted_date DATE,
  status workflow_status NOT NULL DEFAULT 'open',
  risk_level public.contract_risk NOT NULL DEFAULT 'medium',
  description TEXT,
  resolution TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contract_claims TO authenticated;
GRANT ALL ON public.contract_claims TO service_role;
ALTER TABLE public.contract_claims ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contract_claims project access" ON public.contract_claims FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_contract_claims_touch BEFORE UPDATE ON public.contract_claims FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 8. contract_arbitrations
CREATE TABLE public.contract_arbitrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  contract_id UUID REFERENCES public.contracts(id) ON DELETE CASCADE,
  claim_id UUID REFERENCES public.contract_claims(id) ON DELETE SET NULL,
  case_reference TEXT,
  forum TEXT,
  seat TEXT,
  rules TEXT,
  tribunal TEXT,
  filed_date DATE,
  hearing_date DATE,
  award_date DATE,
  amount_awarded NUMERIC(18,2),
  currency TEXT NOT NULL DEFAULT 'USD',
  outcome TEXT,
  status workflow_status NOT NULL DEFAULT 'open',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contract_arbitrations TO authenticated;
GRANT ALL ON public.contract_arbitrations TO service_role;
ALTER TABLE public.contract_arbitrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contract_arbitrations project access" ON public.contract_arbitrations FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_contract_arbitrations_touch BEFORE UPDATE ON public.contract_arbitrations FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 9. contract_performance
CREATE TABLE public.contract_performance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  contract_id UUID REFERENCES public.contracts(id) ON DELETE CASCADE,
  period_date DATE NOT NULL DEFAULT CURRENT_DATE,
  kpi TEXT NOT NULL,
  target NUMERIC(14,2),
  actual NUMERIC(14,2),
  score NUMERIC(6,2),
  weight NUMERIC(6,2),
  trend TEXT,
  comments TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contract_performance TO authenticated;
GRANT ALL ON public.contract_performance TO service_role;
ALTER TABLE public.contract_performance ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contract_performance project access" ON public.contract_performance FOR ALL
  USING (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.is_project_member(auth.uid(), project_id) OR public.has_role(auth.uid(),'super_admin'));
CREATE TRIGGER trg_contract_performance_touch BEFORE UPDATE ON public.contract_performance FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE INDEX idx_contracts_project ON public.contracts(project_id);
CREATE INDEX idx_contract_clauses_project ON public.contract_clauses(project_id);
CREATE INDEX idx_contract_claims_project ON public.contract_claims(project_id);

-- Summary function
CREATE OR REPLACE FUNCTION public.contracts_project_summary(_project_id UUID)
RETURNS TABLE(
  contracts_total INTEGER,
  contracts_executed INTEGER,
  contract_value NUMERIC,
  clauses_count INTEGER,
  negotiations_open INTEGER,
  signatures_pending INTEGER,
  compliance_overdue INTEGER,
  variations_pending INTEGER,
  variation_cost NUMERIC,
  claims_open INTEGER,
  claims_value NUMERIC,
  arbitrations_open INTEGER,
  avg_performance NUMERIC
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT
    (SELECT COUNT(*)::int FROM contracts WHERE project_id=_project_id),
    (SELECT COUNT(*)::int FROM contracts WHERE project_id=_project_id AND status='executed'),
    (SELECT COALESCE(SUM(value),0) FROM contracts WHERE project_id=_project_id),
    (SELECT COUNT(*)::int FROM contract_clauses WHERE project_id=_project_id),
    (SELECT COUNT(*)::int FROM contract_negotiations WHERE project_id=_project_id AND status IN ('draft','open','in_review')),
    (SELECT COUNT(*)::int FROM contract_signatures WHERE project_id=_project_id AND signed_at IS NULL),
    (SELECT COUNT(*)::int FROM contract_compliance WHERE project_id=_project_id AND due_date < CURRENT_DATE AND completed_at IS NULL),
    (SELECT COUNT(*)::int FROM contract_variations WHERE project_id=_project_id AND status IN ('draft','open','in_review')),
    (SELECT COALESCE(SUM(cost_impact),0) FROM contract_variations WHERE project_id=_project_id AND status='approved'),
    (SELECT COUNT(*)::int FROM contract_claims WHERE project_id=_project_id AND status IN ('draft','open','in_review')),
    (SELECT COALESCE(SUM(amount_claimed),0) FROM contract_claims WHERE project_id=_project_id AND status IN ('draft','open','in_review')),
    (SELECT COUNT(*)::int FROM contract_arbitrations WHERE project_id=_project_id AND status IN ('draft','open','in_review')),
    (SELECT COALESCE(ROUND(AVG(score),1),0) FROM contract_performance WHERE project_id=_project_id);
$$;
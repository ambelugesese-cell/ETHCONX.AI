
-- ENUMS
DO $$ BEGIN CREATE TYPE public.supplier_status AS ENUM ('draft','pending_review','approved','rejected','suspended','blacklisted'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.rfq_status AS ENUM ('draft','in_review','approved','issued','clarification','closed','cancelled','awarded'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.tender_method AS ENUM ('open','restricted','invited','prequalified'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.tender_stage AS ENUM ('draft','published','clarification','submission_closed','opening','technical_evaluation','financial_evaluation','negotiation','award_recommended','awarded','cancelled'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.po_status AS ENUM ('draft','pending_approval','approved','issued','acknowledged','partially_received','completed','cancelled','closed'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.delivery_status AS ENUM ('planned','dispatched','in_transit','delayed','delivered','partially_delivered','rejected','returned'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.inventory_txn_type AS ENUM ('receive','inspect','accept','store','transfer','issue','return','adjust','reserve','dispose'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- SUPPLIERS (org-wide)
CREATE TABLE public.suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_code text NOT NULL UNIQUE DEFAULT ('SUP-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,8))),
  name text NOT NULL,
  legal_name text,
  supplier_type text DEFAULT 'supplier',
  country text,
  city text,
  address text,
  website text,
  email text,
  phone text,
  registration_number text,
  license_number text,
  license_expiry date,
  tax_id text,
  vat_number text,
  bank_name text,
  bank_account text,
  bank_swift text,
  currency text DEFAULT 'USD',
  categories text[] DEFAULT '{}',
  capabilities text,
  certifications text,
  experience text,
  employees integer,
  annual_turnover numeric,
  status public.supplier_status NOT NULL DEFAULT 'draft',
  qualification_score numeric DEFAULT 0,
  performance_score numeric DEFAULT 0,
  risk_level text DEFAULT 'medium',
  compliance_notes text,
  rejection_reason text,
  self_registered boolean DEFAULT false,
  approved_at timestamptz,
  approved_by uuid,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.supplier_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id uuid NOT NULL REFERENCES public.suppliers(id) ON DELETE CASCADE,
  name text NOT NULL,
  job_title text,
  email text,
  phone text,
  is_primary boolean DEFAULT false,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.supplier_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id uuid NOT NULL REFERENCES public.suppliers(id) ON DELETE CASCADE,
  doc_type text NOT NULL,
  title text NOT NULL,
  reference text,
  file_path text,
  issue_date date,
  expiry_date date,
  verified boolean DEFAULT false,
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.supplier_kpis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kpi_key text NOT NULL UNIQUE,
  label text NOT NULL,
  weight numeric NOT NULL DEFAULT 10,
  target numeric DEFAULT 100,
  threshold numeric DEFAULT 60,
  active boolean DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.supplier_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id uuid NOT NULL REFERENCES public.suppliers(id) ON DELETE CASCADE,
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE,
  period text,
  kpi_key text NOT NULL,
  score numeric NOT NULL DEFAULT 0,
  weight numeric NOT NULL DEFAULT 10,
  comment text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.supplier_performance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id uuid NOT NULL REFERENCES public.suppliers(id) ON DELETE CASCADE,
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE,
  period text,
  on_time_delivery numeric DEFAULT 0,
  quality_acceptance numeric DEFAULT 0,
  defect_rate numeric DEFAULT 0,
  response_time_hours numeric DEFAULT 0,
  compliance_score numeric DEFAULT 0,
  safety_score numeric DEFAULT 0,
  cost_performance numeric DEFAULT 0,
  overall_score numeric DEFAULT 0,
  rating text,
  action_type text,
  action_notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- RFQ
CREATE TABLE public.rfqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  rfq_number text NOT NULL DEFAULT ('RFQ-' || to_char(now(),'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,6))),
  title text NOT NULL,
  description text,
  category text,
  cost_code text,
  currency text DEFAULT 'USD',
  budget_amount numeric,
  issue_date date DEFAULT CURRENT_DATE,
  due_date date,
  delivery_location text,
  technical_requirements text,
  commercial_requirements text,
  status public.rfq_status NOT NULL DEFAULT 'draft',
  awarded_supplier_id uuid REFERENCES public.suppliers(id) ON DELETE SET NULL,
  award_notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.rfq_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES public.rfqs(id) ON DELETE CASCADE,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  line_no integer DEFAULT 1,
  description text NOT NULL,
  specification text,
  quantity numeric NOT NULL DEFAULT 1,
  unit text DEFAULT 'ea',
  required_date date,
  estimated_unit_price numeric,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.rfq_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES public.rfqs(id) ON DELETE CASCADE,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  supplier_id uuid NOT NULL REFERENCES public.suppliers(id) ON DELETE CASCADE,
  invited_at timestamptz DEFAULT now(),
  responded_at timestamptz,
  status text DEFAULT 'invited',
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (rfq_id, supplier_id)
);

CREATE TABLE public.quotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid REFERENCES public.rfqs(id) ON DELETE CASCADE,
  tender_id uuid,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  supplier_id uuid NOT NULL REFERENCES public.suppliers(id) ON DELETE CASCADE,
  quote_number text,
  currency text DEFAULT 'USD',
  total_amount numeric DEFAULT 0,
  delivery_days integer,
  validity_days integer,
  payment_terms text,
  technical_score numeric,
  financial_score numeric,
  total_score numeric,
  rank integer,
  status text DEFAULT 'submitted',
  notes text,
  submitted_at timestamptz DEFAULT now(),
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.quotation_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id uuid NOT NULL REFERENCES public.quotations(id) ON DELETE CASCADE,
  rfq_item_id uuid REFERENCES public.rfq_items(id) ON DELETE SET NULL,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  description text NOT NULL,
  quantity numeric DEFAULT 1,
  unit text DEFAULT 'ea',
  unit_price numeric DEFAULT 0,
  line_total numeric DEFAULT 0,
  lead_time_days integer,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- TENDERS
CREATE TABLE public.tenders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  tender_number text NOT NULL DEFAULT ('TND-' || to_char(now(),'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,6))),
  title text NOT NULL,
  scope text,
  method public.tender_method NOT NULL DEFAULT 'open',
  category text,
  currency text DEFAULT 'USD',
  estimated_value numeric,
  eligibility_criteria text,
  evaluation_criteria text,
  submission_requirements text,
  contract_conditions text,
  publish_date date DEFAULT CURRENT_DATE,
  clarification_deadline date,
  submission_deadline timestamptz,
  opening_date timestamptz,
  stage public.tender_stage NOT NULL DEFAULT 'draft',
  financial_unlocked boolean NOT NULL DEFAULT false,
  awarded_supplier_id uuid REFERENCES public.suppliers(id) ON DELETE SET NULL,
  award_value numeric,
  award_notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.tender_bids (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tender_id uuid NOT NULL REFERENCES public.tenders(id) ON DELETE CASCADE,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  supplier_id uuid NOT NULL REFERENCES public.suppliers(id) ON DELETE CASCADE,
  bid_reference text,
  bid_amount numeric,
  currency text DEFAULT 'USD',
  submitted_at timestamptz DEFAULT now(),
  late_submission boolean DEFAULT false,
  technical_score numeric,
  technical_pass boolean,
  financial_score numeric,
  combined_score numeric,
  rank integer,
  status text DEFAULT 'submitted',
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.tender_clarifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tender_id uuid NOT NULL REFERENCES public.tenders(id) ON DELETE CASCADE,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  supplier_id uuid REFERENCES public.suppliers(id) ON DELETE SET NULL,
  kind text DEFAULT 'clarification',
  question text,
  answer text,
  issued_at timestamptz DEFAULT now(),
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- VENDOR EVALUATION
CREATE TABLE public.vendor_evaluations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  supplier_id uuid NOT NULL REFERENCES public.suppliers(id) ON DELETE CASCADE,
  rfq_id uuid REFERENCES public.rfqs(id) ON DELETE SET NULL,
  tender_id uuid REFERENCES public.tenders(id) ON DELETE SET NULL,
  evaluator_name text,
  evaluator_id uuid,
  conflict_declared boolean NOT NULL DEFAULT false,
  conflict_notes text,
  technical numeric DEFAULT 0,
  financial numeric DEFAULT 0,
  compliance numeric DEFAULT 0,
  experience numeric DEFAULT 0,
  capacity numeric DEFAULT 0,
  hse numeric DEFAULT 0,
  quality numeric DEFAULT 0,
  esg numeric DEFAULT 0,
  delivery numeric DEFAULT 0,
  weighted_score numeric DEFAULT 0,
  technical_pass boolean,
  comments text,
  submitted boolean NOT NULL DEFAULT false,
  submitted_at timestamptz,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- PURCHASE ORDERS
CREATE TABLE public.purchase_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  po_number text NOT NULL DEFAULT ('PO-' || to_char(now(),'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,6))),
  supplier_id uuid NOT NULL REFERENCES public.suppliers(id) ON DELETE RESTRICT,
  rfq_id uuid REFERENCES public.rfqs(id) ON DELETE SET NULL,
  tender_id uuid REFERENCES public.tenders(id) ON DELETE SET NULL,
  quotation_id uuid REFERENCES public.quotations(id) ON DELETE SET NULL,
  procurement_contract_id uuid,
  title text NOT NULL,
  cost_code text,
  currency text DEFAULT 'USD',
  subtotal numeric DEFAULT 0,
  tax_amount numeric DEFAULT 0,
  discount_amount numeric DEFAULT 0,
  total_amount numeric DEFAULT 0,
  delivery_location text,
  required_date date,
  payment_terms text,
  conditions text,
  status public.po_status NOT NULL DEFAULT 'draft',
  approval_level integer DEFAULT 0,
  approved_at timestamptz,
  approved_by uuid,
  acknowledged_at timestamptz,
  supplier_commitment_date date,
  received_pct numeric DEFAULT 0,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.purchase_order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  po_id uuid NOT NULL REFERENCES public.purchase_orders(id) ON DELETE CASCADE,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  description text NOT NULL,
  specification text,
  quantity numeric NOT NULL DEFAULT 1,
  unit text DEFAULT 'ea',
  unit_price numeric NOT NULL DEFAULT 0,
  tax_pct numeric DEFAULT 0,
  line_total numeric DEFAULT 0,
  received_qty numeric DEFAULT 0,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- MATERIAL TRACKING
CREATE TABLE public.material_deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  po_id uuid REFERENCES public.purchase_orders(id) ON DELETE SET NULL,
  po_item_id uuid REFERENCES public.purchase_order_items(id) ON DELETE SET NULL,
  supplier_id uuid REFERENCES public.suppliers(id) ON DELETE SET NULL,
  material_code text,
  description text NOT NULL,
  batch_no text,
  specification text,
  origin text,
  quantity_ordered numeric DEFAULT 0,
  quantity_delivered numeric DEFAULT 0,
  quantity_accepted numeric DEFAULT 0,
  quantity_rejected numeric DEFAULT 0,
  quantity_damaged numeric DEFAULT 0,
  unit text DEFAULT 'ea',
  dispatch_date date,
  expected_date date,
  actual_date date,
  delivery_location text,
  inspection_status text DEFAULT 'pending',
  inspection_notes text,
  received_by text,
  qr_code text,
  status public.delivery_status NOT NULL DEFAULT 'planned',
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- LOGISTICS
CREATE TABLE public.shipments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  delivery_id uuid REFERENCES public.material_deliveries(id) ON DELETE SET NULL,
  po_id uuid REFERENCES public.purchase_orders(id) ON DELETE SET NULL,
  supplier_id uuid REFERENCES public.suppliers(id) ON DELETE SET NULL,
  shipment_ref text,
  carrier text,
  vehicle_no text,
  driver_name text,
  driver_phone text,
  material text,
  quantity numeric,
  unit text,
  origin text,
  destination text,
  dispatch_time timestamptz,
  eta timestamptz,
  actual_arrival timestamptz,
  current_lat numeric,
  current_lng numeric,
  route_progress numeric DEFAULT 0,
  status public.delivery_status NOT NULL DEFAULT 'planned',
  delay_reason text,
  proof_of_delivery text,
  documents text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- INVENTORY
CREATE TABLE public.inventory_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  item_code text NOT NULL,
  name text NOT NULL,
  category text,
  unit text DEFAULT 'ea',
  warehouse text,
  location text,
  batch_no text,
  condition text DEFAULT 'good',
  qty_available numeric DEFAULT 0,
  qty_reserved numeric DEFAULT 0,
  qty_issued numeric DEFAULT 0,
  qty_damaged numeric DEFAULT 0,
  qty_rejected numeric DEFAULT 0,
  min_stock numeric DEFAULT 0,
  max_stock numeric,
  reorder_level numeric DEFAULT 0,
  unit_cost numeric DEFAULT 0,
  qr_code text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, item_code, warehouse)
);

CREATE TABLE public.inventory_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES public.inventory_items(id) ON DELETE CASCADE,
  txn_type public.inventory_txn_type NOT NULL,
  quantity numeric NOT NULL DEFAULT 0,
  unit_cost numeric,
  from_location text,
  to_location text,
  reference text,
  po_id uuid REFERENCES public.purchase_orders(id) ON DELETE SET NULL,
  delivery_id uuid REFERENCES public.material_deliveries(id) ON DELETE SET NULL,
  performed_by text,
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- PROCUREMENT CONTRACTS
CREATE TABLE public.procurement_contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  contract_number text NOT NULL DEFAULT ('PC-' || to_char(now(),'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,6))),
  title text NOT NULL,
  supplier_id uuid NOT NULL REFERENCES public.suppliers(id) ON DELETE RESTRICT,
  rfq_id uuid REFERENCES public.rfqs(id) ON DELETE SET NULL,
  tender_id uuid REFERENCES public.tenders(id) ON DELETE SET NULL,
  contract_id uuid REFERENCES public.contracts(id) ON DELETE SET NULL,
  scope text,
  currency text DEFAULT 'USD',
  value numeric DEFAULT 0,
  committed numeric DEFAULT 0,
  paid numeric DEFAULT 0,
  start_date date,
  end_date date,
  payment_terms text,
  retention_pct numeric DEFAULT 0,
  warranty_end date,
  bond_expiry date,
  insurance_expiry date,
  deliverables text,
  milestones text,
  status text NOT NULL DEFAULT 'draft',
  closeout_notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.purchase_orders
  ADD CONSTRAINT purchase_orders_procurement_contract_fk
  FOREIGN KEY (procurement_contract_id) REFERENCES public.procurement_contracts(id) ON DELETE SET NULL;

ALTER TABLE public.quotations
  ADD CONSTRAINT quotations_tender_fk
  FOREIGN KEY (tender_id) REFERENCES public.tenders(id) ON DELETE CASCADE;

-- GRANTS
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.suppliers, public.supplier_contacts, public.supplier_documents, public.supplier_kpis,
  public.supplier_scores, public.supplier_performance_records,
  public.rfqs, public.rfq_items, public.rfq_invitations, public.quotations, public.quotation_items,
  public.tenders, public.tender_bids, public.tender_clarifications, public.vendor_evaluations,
  public.purchase_orders, public.purchase_order_items, public.material_deliveries, public.shipments,
  public.inventory_items, public.inventory_transactions, public.procurement_contracts
TO authenticated;
GRANT ALL ON
  public.suppliers, public.supplier_contacts, public.supplier_documents, public.supplier_kpis,
  public.supplier_scores, public.supplier_performance_records,
  public.rfqs, public.rfq_items, public.rfq_invitations, public.quotations, public.quotation_items,
  public.tenders, public.tender_bids, public.tender_clarifications, public.vendor_evaluations,
  public.purchase_orders, public.purchase_order_items, public.material_deliveries, public.shipments,
  public.inventory_items, public.inventory_transactions, public.procurement_contracts
TO service_role;

-- RLS
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplier_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplier_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplier_kpis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplier_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplier_performance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rfqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rfq_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rfq_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tender_bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tender_clarifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchase_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.material_deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.procurement_contracts ENABLE ROW LEVEL SECURITY;

-- Org-wide tables: all signed-in users read; procurement staff/admins write
CREATE POLICY "suppliers read" ON public.suppliers FOR SELECT TO authenticated USING (true);
CREATE POLICY "suppliers write" ON public.suppliers FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'super_admin') OR public.has_role(auth.uid(),'government_agency') OR public.has_role(auth.uid(),'contractor') OR public.has_role(auth.uid(),'consultant') OR created_by = auth.uid())
  WITH CHECK (public.has_role(auth.uid(),'super_admin') OR public.has_role(auth.uid(),'government_agency') OR public.has_role(auth.uid(),'contractor') OR public.has_role(auth.uid(),'consultant') OR created_by = auth.uid());

CREATE POLICY "supplier_contacts all" ON public.supplier_contacts FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "supplier_documents all" ON public.supplier_documents FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "supplier_kpis read" ON public.supplier_kpis FOR SELECT TO authenticated USING (true);
CREATE POLICY "supplier_kpis admin" ON public.supplier_kpis FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'super_admin')) WITH CHECK (public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "supplier_scores all" ON public.supplier_scores FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "supplier_perf all" ON public.supplier_performance_records FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Project-scoped tables
CREATE POLICY "rfqs member" ON public.rfqs FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE POLICY "rfq_items member" ON public.rfq_items FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE POLICY "rfq_invitations member" ON public.rfq_invitations FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE POLICY "quotations member" ON public.quotations FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE POLICY "quotation_items member" ON public.quotation_items FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE POLICY "tenders member" ON public.tenders FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE POLICY "tender_bids member" ON public.tender_bids FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE POLICY "tender_clar member" ON public.tender_clarifications FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE POLICY "vendor_eval member" ON public.vendor_evaluations FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE POLICY "po member" ON public.purchase_orders FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE POLICY "po_items member" ON public.purchase_order_items FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE POLICY "deliveries member" ON public.material_deliveries FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE POLICY "shipments member" ON public.shipments FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE POLICY "inventory member" ON public.inventory_items FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE POLICY "inv_txn member" ON public.inventory_transactions FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));
CREATE POLICY "proc_contracts member" ON public.procurement_contracts FOR ALL TO authenticated USING (public.is_project_member(auth.uid(), project_id)) WITH CHECK (public.is_project_member(auth.uid(), project_id));

-- updated_at triggers
CREATE TRIGGER trg_suppliers_touch BEFORE UPDATE ON public.suppliers FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_supplier_contacts_touch BEFORE UPDATE ON public.supplier_contacts FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_supplier_documents_touch BEFORE UPDATE ON public.supplier_documents FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_supplier_kpis_touch BEFORE UPDATE ON public.supplier_kpis FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_supplier_scores_touch BEFORE UPDATE ON public.supplier_scores FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_supplier_perf_touch BEFORE UPDATE ON public.supplier_performance_records FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_rfqs_touch BEFORE UPDATE ON public.rfqs FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_rfq_items_touch BEFORE UPDATE ON public.rfq_items FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_rfq_inv_touch BEFORE UPDATE ON public.rfq_invitations FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_quotations_touch BEFORE UPDATE ON public.quotations FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_quotation_items_touch BEFORE UPDATE ON public.quotation_items FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_tenders_touch BEFORE UPDATE ON public.tenders FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_tender_bids_touch BEFORE UPDATE ON public.tender_bids FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_tender_clar_touch BEFORE UPDATE ON public.tender_clarifications FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_vendor_eval_touch BEFORE UPDATE ON public.vendor_evaluations FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_po_touch BEFORE UPDATE ON public.purchase_orders FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_po_items_touch BEFORE UPDATE ON public.purchase_order_items FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_deliveries_touch BEFORE UPDATE ON public.material_deliveries FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_shipments_touch BEFORE UPDATE ON public.shipments FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_inventory_touch BEFORE UPDATE ON public.inventory_items FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_inv_txn_touch BEFORE UPDATE ON public.inventory_transactions FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_proc_contracts_touch BEFORE UPDATE ON public.procurement_contracts FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Summary function
CREATE OR REPLACE FUNCTION public.procurement_project_summary(_project_id uuid)
RETURNS TABLE(
  suppliers_total integer, suppliers_approved integer, suppliers_pending integer,
  docs_expiring integer, rfqs_open integer, quotations_received integer,
  tenders_open integer, bids_received integer, evaluations_pending integer,
  pos_total integer, pos_pending_approval integer, po_value numeric,
  deliveries_late integer, shipments_in_transit integer,
  inventory_items_count integer, inventory_value numeric, low_stock integer,
  contracts_active integer, contracts_expiring integer, avg_supplier_score numeric
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT
    (SELECT COUNT(*)::int FROM suppliers),
    (SELECT COUNT(*)::int FROM suppliers WHERE status='approved'),
    (SELECT COUNT(*)::int FROM suppliers WHERE status IN ('draft','pending_review')),
    (SELECT COUNT(*)::int FROM supplier_documents WHERE expiry_date IS NOT NULL AND expiry_date < CURRENT_DATE + 30),
    (SELECT COUNT(*)::int FROM rfqs WHERE project_id=_project_id AND status IN ('issued','clarification','in_review','draft')),
    (SELECT COUNT(*)::int FROM quotations WHERE project_id=_project_id),
    (SELECT COUNT(*)::int FROM tenders WHERE project_id=_project_id AND stage NOT IN ('awarded','cancelled')),
    (SELECT COUNT(*)::int FROM tender_bids WHERE project_id=_project_id),
    (SELECT COUNT(*)::int FROM vendor_evaluations WHERE project_id=_project_id AND submitted=false),
    (SELECT COUNT(*)::int FROM purchase_orders WHERE project_id=_project_id),
    (SELECT COUNT(*)::int FROM purchase_orders WHERE project_id=_project_id AND status IN ('draft','pending_approval')),
    (SELECT COALESCE(SUM(total_amount),0) FROM purchase_orders WHERE project_id=_project_id AND status NOT IN ('cancelled')),
    (SELECT COUNT(*)::int FROM material_deliveries WHERE project_id=_project_id AND status NOT IN ('delivered','returned') AND expected_date < CURRENT_DATE),
    (SELECT COUNT(*)::int FROM shipments WHERE project_id=_project_id AND status IN ('dispatched','in_transit','delayed')),
    (SELECT COUNT(*)::int FROM inventory_items WHERE project_id=_project_id),
    (SELECT COALESCE(SUM(qty_available*unit_cost),0) FROM inventory_items WHERE project_id=_project_id),
    (SELECT COUNT(*)::int FROM inventory_items WHERE project_id=_project_id AND qty_available <= GREATEST(reorder_level, min_stock)),
    (SELECT COUNT(*)::int FROM procurement_contracts WHERE project_id=_project_id AND status IN ('active','executed')),
    (SELECT COUNT(*)::int FROM procurement_contracts WHERE project_id=_project_id AND end_date IS NOT NULL AND end_date < CURRENT_DATE + 60 AND status NOT IN ('closed','cancelled')),
    (SELECT COALESCE(ROUND(AVG(performance_score),1),0) FROM suppliers);
$$;

REVOKE EXECUTE ON FUNCTION public.procurement_project_summary(uuid) FROM anon;

INSERT INTO public.supplier_kpis (kpi_key, label, weight, target, threshold) VALUES
  ('quality','Quality performance',20,95,70),
  ('delivery','Delivery reliability',20,95,70),
  ('cost','Cost competitiveness',15,90,60),
  ('responsiveness','Responsiveness',10,90,60),
  ('safety','Safety performance',10,95,70),
  ('compliance','Compliance',10,100,80),
  ('documentation','Documentation accuracy',5,95,70),
  ('defects','Defect rate (inverted)',5,95,70),
  ('claims','Claims & variations',5,95,70)
ON CONFLICT (kpi_key) DO NOTHING;

import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import {
  getProcurementSummary, listProcRecords, upsertProcRecord, deleteProcRecord, procAction, getProcurementAlerts,
  type ProcTable,
} from "@/lib/procurement.functions";
import { DashboardShell } from "@/components/DashboardShell";
import { ProjectPicker } from "@/components/projects/ProjectPicker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ArrowLeft, Plus, Pencil, Trash2, Loader2, Download, ShoppingCart, AlertTriangle, ChevronRight, Search } from "lucide-react";
import { toast } from "sonner";
import { AttachmentsDialog, type AttachEntity } from "@/components/procurement/AttachmentsDialog";
import { Paperclip } from "lucide-react";
const ATTACH: string[] = ["suppliers", "rfqs", "tenders", "tender_bids", "quotations", "vendor_evaluations"];

export const Route = createFileRoute("/_authenticated/apps/procurement")({
  head: () => ({
    meta: [
      { title: "ETCONX Procurement — Supplier to Inventory" },
      { name: "description", content: "Supplier onboarding, RFQs, tenders, evaluations, purchase orders, logistics, inventory and supplier performance in one procurement platform." },
      { property: "og:title", content: "ETCONX Procurement — Supplier to Inventory" },
      { property: "og:description", content: "End-to-end construction procurement with workflows, approvals and audit trails." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProcurementPage,
});

type Row = Record<string, string | number | boolean | null>;
type F = { key: string; label: string; type?: "text" | "textarea" | "number" | "date" | "datetime" | "select" | "bool" | "supplier" | "tags" | "ref"; options?: string[]; ref?: ProcTable; refLabel?: string; required?: boolean };

const DELIVERY = ["planned", "dispatched", "in_transit", "delayed", "delivered", "partially_delivered", "rejected", "returned"];
const CUR = ["USD", "EUR", "GBP", "KES", "NGN", "ZAR", "GHS", "TZS", "UGX", "RWF", "ETB", "EGP", "MAD", "XOF", "XAF", "AED"];

const FIELDS: Partial<Record<ProcTable, F[]>> = {
  suppliers: [
    { key: "name", label: "Trading name", required: true }, { key: "legal_name", label: "Legal name" },
    { key: "supplier_type", label: "Type", type: "select", options: ["manufacturer", "distributor", "subcontractor", "consultant", "service", "logistics"] },
    { key: "categories", label: "Categories (comma separated)", type: "tags" },
    { key: "registration_number", label: "Registration no." }, { key: "tax_id", label: "Tax ID" }, { key: "vat_number", label: "VAT no." },
    { key: "license_number", label: "Licence no." }, { key: "license_expiry", label: "Licence expiry", type: "date" },
    { key: "country", label: "Country" }, { key: "city", label: "City" }, { key: "address", label: "Address" },
    { key: "email", label: "Email" }, { key: "phone", label: "Phone" }, { key: "website", label: "Website" },
    { key: "currency", label: "Currency", type: "select", options: CUR },
    { key: "bank_name", label: "Bank" }, { key: "bank_account", label: "Account no." }, { key: "bank_swift", label: "SWIFT" },
    { key: "employees", label: "Employees", type: "number" }, { key: "annual_turnover", label: "Annual turnover", type: "number" },
    { key: "capabilities", label: "Capabilities", type: "textarea" }, { key: "certifications", label: "Certifications", type: "textarea" },
    { key: "experience", label: "Project experience", type: "textarea" }, { key: "qualification_score", label: "Qualification score (0-100)", type: "number" },
  ],
  supplier_documents: [
    { key: "supplier_id", label: "Supplier", type: "supplier", required: true }, { key: "title", label: "Title", required: true },
    { key: "doc_type", label: "Type", type: "select", options: ["registration", "tax_clearance", "licence", "insurance", "iso_certificate", "hse_policy", "bank_letter", "other"], required: true },
    { key: "reference", label: "Reference" }, { key: "issue_date", label: "Issued", type: "date" }, { key: "expiry_date", label: "Expires", type: "date" },
    { key: "verified", label: "Verified", type: "bool" }, { key: "notes", label: "Notes", type: "textarea" },
  ],
  rfqs: [
    { key: "title", label: "Title", required: true }, { key: "category", label: "Procurement category" }, { key: "cost_code", label: "Cost code" },
    { key: "budget_amount", label: "Budget", type: "number" }, { key: "currency", label: "Currency", type: "select", options: CUR },
    { key: "due_date", label: "Submission deadline", type: "date" }, { key: "delivery_location", label: "Delivery location" },
    { key: "description", label: "Description", type: "textarea" }, { key: "technical_requirements", label: "Technical requirements", type: "textarea" },
    { key: "commercial_requirements", label: "Commercial requirements", type: "textarea" },
  ],
  rfq_items: [
    { key: "rfq_id", label: "RFQ", type: "ref", ref: "rfqs", refLabel: "rfq_number", required: true },
    { key: "line_no", label: "Line", type: "number" }, { key: "description", label: "Description", required: true },
    { key: "specification", label: "Specification" }, { key: "quantity", label: "Qty", type: "number", required: true }, { key: "unit", label: "Unit" },
    { key: "estimated_unit_price", label: "Est. unit price", type: "number" }, { key: "required_date", label: "Required by", type: "date" },
  ],
  rfq_invitations: [
    { key: "rfq_id", label: "RFQ", type: "ref", ref: "rfqs", refLabel: "rfq_number", required: true },
    { key: "supplier_id", label: "Supplier", type: "supplier", required: true },
    { key: "status", label: "Status", type: "select", options: ["invited", "acknowledged", "declined", "submitted"] }, { key: "notes", label: "Notes" },
  ],
  quotations: [
    { key: "rfq_id", label: "RFQ", type: "ref", ref: "rfqs", refLabel: "rfq_number" }, { key: "supplier_id", label: "Supplier", type: "supplier", required: true },
    { key: "quote_number", label: "Quote no." }, { key: "total_amount", label: "Total amount", type: "number" },
    { key: "currency", label: "Currency", type: "select", options: CUR }, { key: "delivery_days", label: "Delivery days", type: "number" },
    { key: "validity_days", label: "Validity days", type: "number" }, { key: "payment_terms", label: "Payment terms" },
    { key: "technical_score", label: "Technical score", type: "number" }, { key: "submitted_at", label: "Submitted", type: "datetime" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  tenders: [
    { key: "title", label: "Title", required: true }, { key: "method", label: "Method", type: "select", options: ["open", "restricted", "invited", "prequalified"] },
    { key: "category", label: "Category" }, { key: "estimated_value", label: "Estimated value", type: "number" }, { key: "currency", label: "Currency", type: "select", options: CUR },
    { key: "publish_date", label: "Publish", type: "date" }, { key: "clarification_deadline", label: "Clarification deadline", type: "datetime" },
    { key: "submission_deadline", label: "Submission deadline", type: "datetime" }, { key: "opening_date", label: "Opening", type: "datetime" },
    { key: "scope", label: "Scope of work / BoQ", type: "textarea" }, { key: "eligibility_criteria", label: "Eligibility", type: "textarea" },
    { key: "evaluation_criteria", label: "Evaluation criteria", type: "textarea" }, { key: "submission_requirements", label: "Submission requirements", type: "textarea" },
    { key: "contract_conditions", label: "Contract conditions", type: "textarea" },
  ],
  tender_bids: [
    { key: "tender_id", label: "Tender", type: "ref", ref: "tenders", refLabel: "tender_number", required: true },
    { key: "supplier_id", label: "Bidder", type: "supplier", required: true }, { key: "bid_reference", label: "Bid ref" },
    { key: "bid_amount", label: "Bid amount", type: "number" }, { key: "currency", label: "Currency", type: "select", options: CUR },
    { key: "technical_score", label: "Technical score (pass ≥ 60)", type: "number" }, { key: "submitted_at", label: "Submitted", type: "datetime" },
    { key: "late_submission", label: "Authorised late submission", type: "bool" }, { key: "notes", label: "Notes", type: "textarea" },
  ],
  vendor_evaluations: [
    { key: "supplier_id", label: "Supplier", type: "supplier", required: true },
    { key: "tender_id", label: "Tender", type: "ref", ref: "tenders", refLabel: "tender_number" }, { key: "rfq_id", label: "RFQ", type: "ref", ref: "rfqs", refLabel: "rfq_number" },
    { key: "evaluator_name", label: "Evaluator" },
    ...["technical", "financial", "compliance", "experience", "capacity", "hse", "quality", "esg", "delivery"].map((k) => ({ key: k, label: `${k.toUpperCase()} (0-100)`, type: "number" as const })),
    { key: "conflict_declared", label: "I declare no conflict of interest", type: "bool" }, { key: "conflict_notes", label: "Conflict notes" },
    { key: "comments", label: "Comments", type: "textarea" }, { key: "submitted", label: "Submit (locks evaluation)", type: "bool" },
  ],
  supplier_performance_records: [
    { key: "supplier_id", label: "Supplier", type: "supplier", required: true }, { key: "period", label: "Period (e.g. 2026-Q1)" },
    { key: "on_time_delivery", label: "On-time delivery %", type: "number" }, { key: "quality_acceptance", label: "Quality acceptance %", type: "number" },
    { key: "defect_rate", label: "Defect rate %", type: "number" }, { key: "response_time_hours", label: "Response time (h)", type: "number" },
    { key: "compliance_score", label: "Compliance", type: "number" }, { key: "safety_score", label: "Safety", type: "number" }, { key: "cost_performance", label: "Cost performance", type: "number" },
    { key: "action_type", label: "Action", type: "select", options: ["none", "recognition", "performance_notice", "corrective_action", "improvement_plan", "warning", "suspension_recommendation"] },
    { key: "action_notes", label: "Action notes", type: "textarea" },
  ],
  purchase_orders: [
    { key: "title", label: "Title", required: true }, { key: "supplier_id", label: "Supplier", type: "supplier", required: true },
    { key: "procurement_contract_id", label: "Contract", type: "ref", ref: "procurement_contracts", refLabel: "contract_number" },
    { key: "cost_code", label: "Cost code" }, { key: "currency", label: "Currency", type: "select", options: CUR },
    { key: "required_date", label: "Required date", type: "date" }, { key: "delivery_location", label: "Delivery location" },
    { key: "payment_terms", label: "Payment terms" }, { key: "discount_amount", label: "Discount", type: "number" }, { key: "conditions", label: "Conditions", type: "textarea" },
  ],
  purchase_order_items: [
    { key: "po_id", label: "PO", type: "ref", ref: "purchase_orders", refLabel: "po_number", required: true },
    { key: "description", label: "Description", required: true }, { key: "specification", label: "Specification" },
    { key: "quantity", label: "Qty", type: "number", required: true }, { key: "unit", label: "Unit" },
    { key: "unit_price", label: "Unit price", type: "number", required: true }, { key: "tax_pct", label: "Tax %", type: "number" }, { key: "received_qty", label: "Received qty", type: "number" },
  ],
  material_deliveries: [
    { key: "description", label: "Material", required: true }, { key: "material_code", label: "Material code / QR" },
    { key: "po_id", label: "PO", type: "ref", ref: "purchase_orders", refLabel: "po_number" }, { key: "supplier_id", label: "Supplier", type: "supplier" },
    { key: "batch_no", label: "Batch/Lot" }, { key: "origin", label: "Origin" }, { key: "unit", label: "Unit" },
    { key: "quantity_ordered", label: "Ordered", type: "number" }, { key: "quantity_delivered", label: "Delivered", type: "number" },
    { key: "quantity_accepted", label: "Accepted (posts to inventory)", type: "number" }, { key: "quantity_rejected", label: "Rejected", type: "number" }, { key: "quantity_damaged", label: "Damaged", type: "number" },
    { key: "dispatch_date", label: "Dispatched", type: "date" }, { key: "expected_date", label: "Expected", type: "date" }, { key: "actual_date", label: "Actual", type: "date" },
    { key: "delivery_location", label: "Location" }, { key: "status", label: "Status", type: "select", options: DELIVERY },
    { key: "inspection_status", label: "QA/QC inspection", type: "select", options: ["pending", "passed", "failed", "conditional"] }, { key: "inspection_notes", label: "Inspection notes", type: "textarea" },
  ],
  shipments: [
    { key: "shipment_ref", label: "Shipment ref" }, { key: "po_id", label: "PO", type: "ref", ref: "purchase_orders", refLabel: "po_number" },
    { key: "supplier_id", label: "Supplier", type: "supplier" }, { key: "material", label: "Material" }, { key: "quantity", label: "Qty", type: "number" }, { key: "unit", label: "Unit" },
    { key: "carrier", label: "Carrier" }, { key: "vehicle_no", label: "Vehicle" }, { key: "driver_name", label: "Driver" }, { key: "driver_phone", label: "Driver phone" },
    { key: "origin", label: "Origin" }, { key: "destination", label: "Destination" }, { key: "eta", label: "ETA", type: "datetime" },
    { key: "current_lat", label: "GPS lat", type: "number" }, { key: "current_lng", label: "GPS lng", type: "number" }, { key: "route_progress", label: "Route progress %", type: "number" },
    { key: "status", label: "Status", type: "select", options: DELIVERY }, { key: "delay_reason", label: "Delay reason" },
    { key: "documents", label: "Delivery notes / transport docs" }, { key: "proof_of_delivery", label: "Proof of delivery" },
  ],
  inventory_items: [
    { key: "item_code", label: "Item code / QR", required: true }, { key: "name", label: "Name", required: true }, { key: "category", label: "Category" },
    { key: "warehouse", label: "Warehouse" }, { key: "location", label: "Bin / location" }, { key: "unit", label: "Unit" }, { key: "unit_cost", label: "Unit cost", type: "number" },
    { key: "min_stock", label: "Min stock", type: "number" }, { key: "max_stock", label: "Max stock", type: "number" }, { key: "reorder_level", label: "Reorder level", type: "number" },
    { key: "batch_no", label: "Batch" }, { key: "condition", label: "Condition", type: "select", options: ["new", "good", "damaged", "quarantine"] },
  ],
  inventory_transactions: [
    { key: "item_id", label: "Item", type: "ref", ref: "inventory_items", refLabel: "name", required: true },
    { key: "txn_type", label: "Transaction", type: "select", options: ["receive", "inspect", "accept", "store", "transfer", "issue", "return", "adjust", "reserve", "dispose"], required: true },
    { key: "quantity", label: "Quantity", type: "number", required: true }, { key: "from_location", label: "From" }, { key: "to_location", label: "To" },
    { key: "reference", label: "Reference" }, { key: "notes", label: "Notes" },
  ],
  procurement_contracts: [
    { key: "title", label: "Title", required: true }, { key: "supplier_id", label: "Supplier", type: "supplier", required: true },
    { key: "value", label: "Value", type: "number" }, { key: "currency", label: "Currency", type: "select", options: CUR },
    { key: "start_date", label: "Start", type: "date" }, { key: "end_date", label: "End", type: "date" },
    { key: "payment_terms", label: "Payment terms" }, { key: "retention_pct", label: "Retention %", type: "number" },
    { key: "committed", label: "Committed", type: "number" }, { key: "paid", label: "Paid", type: "number" },
    { key: "warranty_end", label: "Warranty end", type: "date" }, { key: "bond_expiry", label: "Bond expiry", type: "date" }, { key: "insurance_expiry", label: "Insurance expiry", type: "date" },
    { key: "scope", label: "Scope", type: "textarea" }, { key: "deliverables", label: "Deliverables", type: "textarea" }, { key: "milestones", label: "Milestones", type: "textarea" },
  ],
};

const COLS: Partial<Record<ProcTable, string[]>> = {
  suppliers: ["supplier_code", "name", "country", "status", "qualification_score", "performance_score", "risk_level"],
  supplier_documents: ["supplier_id", "title", "doc_type", "expiry_date", "verified"],
  rfqs: ["rfq_number", "title", "category", "due_date", "budget_amount", "status"],
  rfq_items: ["rfq_id", "line_no", "description", "quantity", "unit", "estimated_unit_price"],
  rfq_invitations: ["rfq_id", "supplier_id", "status"],
  quotations: ["rfq_id", "supplier_id", "total_amount", "technical_score", "financial_score", "total_score", "rank", "status"],
  tenders: ["tender_number", "title", "method", "stage", "submission_deadline", "estimated_value", "financial_unlocked"],
  tender_bids: ["tender_id", "supplier_id", "bid_amount", "technical_score", "technical_pass", "combined_score", "rank", "late_submission"],
  vendor_evaluations: ["supplier_id", "evaluator_name", "weighted_score", "technical_pass", "conflict_declared", "submitted"],
  supplier_performance_records: ["supplier_id", "period", "on_time_delivery", "quality_acceptance", "overall_score", "rating", "action_type"],
  purchase_orders: ["po_number", "title", "supplier_id", "total_amount", "approval_level", "received_pct", "status"],
  purchase_order_items: ["po_id", "description", "quantity", "unit_price", "tax_pct", "line_total", "received_qty"],
  material_deliveries: ["description", "po_id", "quantity_ordered", "quantity_delivered", "quantity_accepted", "expected_date", "inspection_status", "status"],
  shipments: ["shipment_ref", "material", "carrier", "destination", "eta", "route_progress", "status"],
  inventory_items: ["item_code", "name", "warehouse", "qty_available", "qty_reserved", "qty_issued", "reorder_level", "unit_cost"],
  inventory_transactions: ["created_at", "item_id", "txn_type", "quantity", "reference"],
  procurement_contracts: ["contract_number", "title", "supplier_id", "value", "end_date", "bond_expiry", "status"],
};

type Act = { label: string; action: Parameters<typeof procAction>[0]["data"]["action"]; show?: (r: Row) => boolean; prompt?: string; extra?: (r: Row, input: string) => Record<string, unknown> };
const ACTIONS: Partial<Record<ProcTable, Act[]>> = {
  suppliers: [
    { label: "Submit", action: "supplier_submit", show: (r) => r.status === "draft" },
    { label: "Approve", action: "supplier_approve", show: (r) => r.status === "pending_review" || r.status === "draft" },
    { label: "Reject", action: "supplier_reject", show: (r) => r.status === "pending_review", prompt: "Rejection reason", extra: (_r, i) => ({ reason: i }) },
    { label: "Suspend", action: "supplier_suspend", show: (r) => r.status === "approved" },
    { label: "Reactivate", action: "supplier_reactivate", show: (r) => r.status === "suspended" || r.status === "rejected" },
  ],
  rfqs: [
    { label: "Approve", action: "rfq_approve", show: (r) => r.status === "draft" || r.status === "in_review" },
    { label: "Invite category", action: "rfq_invite_category", show: (r) => !["closed", "cancelled", "awarded"].includes(String(r.status)) },
    { label: "Issue", action: "rfq_issue", show: (r) => r.status === "approved" },
    { label: "Rank quotes", action: "rank_quotations", show: (r) => ["issued", "clarification", "closed"].includes(String(r.status)) },
    { label: "Close", action: "rfq_close", show: (r) => r.status === "issued" || r.status === "clarification" },
    { label: "Award", action: "rfq_award", show: (r) => r.status === "closed", prompt: "Supplier ID to award (from quotations)", extra: (_r, i) => ({ supplier_id: i }) },
    { label: "→ Contract", action: "contract_from_award", show: (r) => r.status === "awarded", extra: () => ({ kind: "rfq" }) },
    { label: "Cancel", action: "rfq_cancel", show: (r) => !["cancelled", "awarded"].includes(String(r.status)) },
  ],
  quotations: [{ label: "→ PO", action: "po_from_quotation" }],
  tenders: [
    { label: "Next stage", action: "tender_advance", show: (r) => !["award_recommended", "awarded", "cancelled"].includes(String(r.stage)) },
    { label: "Unlock financial", action: "tender_unlock_financial", show: (r) => r.stage === "technical_evaluation" },
    { label: "Rank bids", action: "tender_rank", show: (r) => Boolean(r.financial_unlocked) },
    { label: "Award", action: "tender_award", show: (r) => ["financial_evaluation", "negotiation", "award_recommended"].includes(String(r.stage)) },
    { label: "→ Contract", action: "contract_from_award", show: (r) => r.stage === "awarded", extra: () => ({ kind: "tender" }) },
  ],
  purchase_orders: [
    { label: "Submit", action: "po_submit", show: (r) => r.status === "draft" },
    { label: "Approve", action: "po_approve", show: (r) => r.status === "pending_approval" },
    { label: "Issue", action: "po_issue", show: (r) => r.status === "approved" },
    { label: "Acknowledge", action: "po_acknowledge", show: (r) => r.status === "issued", prompt: "Supplier commitment date (YYYY-MM-DD)", extra: (_r, i) => ({ date: i || null }) },
    { label: "Complete", action: "po_complete", show: (r) => ["acknowledged", "partially_received"].includes(String(r.status)) },
    { label: "Cancel", action: "po_cancel", show: (r) => !["completed", "cancelled", "closed"].includes(String(r.status)) },
  ],
  shipments: [
    { label: "Dispatch", action: "shipment_status", show: (r) => r.status === "planned", extra: () => ({ status: "dispatched" }) },
    { label: "In transit", action: "shipment_status", show: (r) => r.status === "dispatched", extra: () => ({ status: "in_transit" }) },
    { label: "Delayed", action: "shipment_status", show: (r) => ["dispatched", "in_transit"].includes(String(r.status)), extra: () => ({ status: "delayed" }) },
    { label: "Delivered", action: "shipment_status", show: (r) => ["dispatched", "in_transit", "delayed"].includes(String(r.status)), extra: () => ({ status: "delivered" }) },
  ],
  procurement_contracts: [
    { label: "Activate", action: "contract_activate", show: (r) => r.status === "draft" },
    { label: "Close out", action: "contract_close", show: (r) => r.status === "active", prompt: "Close-out notes", extra: (_r, i) => ({ notes: i }) },
  ],
};

const MODULES: { id: string; label: string; tables: { t: ProcTable; title: string }[] }[] = [
  { id: "suppliers", label: "Supplier Registration", tables: [{ t: "suppliers", title: "Suppliers" }, { t: "supplier_documents", title: "Compliance documents" }] },
  { id: "rfq", label: "RFQ", tables: [{ t: "rfqs", title: "RFQs" }, { t: "rfq_items", title: "Line items" }, { t: "rfq_invitations", title: "Invitations" }, { t: "quotations", title: "Quotations" }] },
  { id: "tenders", label: "Tenders", tables: [{ t: "tenders", title: "Tenders" }, { t: "tender_bids", title: "Bids & opening record" }] },
  { id: "evaluation", label: "Vendor Evaluation", tables: [{ t: "vendor_evaluations", title: "Evaluator scoresheets" }] },
  { id: "scoring", label: "Supplier Scoring", tables: [] },
  { id: "po", label: "Purchase Orders", tables: [{ t: "purchase_orders", title: "Purchase orders" }, { t: "purchase_order_items", title: "PO lines" }] },
  { id: "materials", label: "Material Tracking", tables: [{ t: "material_deliveries", title: "Deliveries & receipts" }] },
  { id: "logistics", label: "Logistics", tables: [{ t: "shipments", title: "Shipments" }] },
  { id: "inventory", label: "Inventory", tables: [{ t: "inventory_items", title: "Stock items" }, { t: "inventory_transactions", title: "Transaction ledger" }] },
  { id: "contracts", label: "Contract Procurement", tables: [{ t: "procurement_contracts", title: "Procurement contracts" }] },
  { id: "performance", label: "Supplier Performance", tables: [{ t: "supplier_performance_records", title: "Performance records & actions" }] },
];

function ProcurementPage() {
  const [projectId, setProjectId] = useState<string>();
  return (
    <DashboardShell title="ETCONX Procurement" subtitle="Supplier → RFQ/Tender → Evaluation → Award → Contract → PO → Logistics → Materials → Inventory → Performance">
      <Link to="/apps" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> All super apps
      </Link>
      <ProjectPicker projectId={projectId} onChange={setProjectId} title="Procurement project" icon={<ShoppingCart className="h-5 w-5" />} />
      {projectId ? <Workspace projectId={projectId} /> : <p className="mt-6 text-sm text-muted-foreground">Select a project to manage its procurement. Supplier records are shared across all projects.</p>}
    </DashboardShell>
  );
}

function Workspace({ projectId }: { projectId: string }) {
  const sumFn = useServerFn(getProcurementSummary);
  const alertFn = useServerFn(getProcurementAlerts);
  const { data: s } = useQuery({ queryKey: ["proc", "summary", projectId], queryFn: () => sumFn({ data: { projectId } }) });
  const { data: alerts = [] } = useQuery({ queryKey: ["proc", "alerts", projectId], queryFn: () => alertFn({ data: { projectId } }) });
  const k = (x: string) => (s?.[x] ?? 0).toLocaleString();
  const tiles: [string, string][] = [
    ["Approved suppliers", `${k("suppliers_approved")}/${k("suppliers_total")}`], ["Pending review", k("suppliers_pending")],
    ["Open RFQs", k("rfqs_open")], ["Open tenders", k("tenders_open")], ["Bids received", k("bids_received")],
    ["POs awaiting approval", k("pos_pending_approval")], ["PO value", k("po_value")], ["Late deliveries", k("deliveries_late")],
    ["In transit", k("shipments_in_transit")], ["Stock value", k("inventory_value")], ["Low stock", k("low_stock")], ["Avg supplier score", k("avg_supplier_score")],
  ];
  return (
    <div className="mt-6 space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
        {tiles.map(([l, v]) => (
          <Card key={l}><CardContent className="p-4"><div className="text-xs text-muted-foreground">{l}</div><div className="mt-1 text-xl font-semibold">{v}</div></CardContent></Card>
        ))}
      </div>
      {alerts.length > 0 && (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-base"><AlertTriangle className="h-4 w-4" /> Alerts ({alerts.length})</CardTitle></CardHeader>
          <CardContent className="max-h-48 space-y-1 overflow-auto text-sm">
            {alerts.map((a, i) => (
              <div key={i} className="flex items-center gap-2">
                <Badge variant={a.level === "critical" ? "destructive" : a.level === "warning" ? "default" : "secondary"}>{a.module}</Badge>
                <span>{a.text}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
      <Tabs defaultValue="suppliers">
        <TabsList className="h-auto flex-wrap justify-start">
          {MODULES.map((m) => <TabsTrigger key={m.id} value={m.id}>{m.label}</TabsTrigger>)}
        </TabsList>
        {MODULES.map((m) => (
          <TabsContent key={m.id} value={m.id} className="space-y-6">
            {m.id === "scoring" ? <Scoring projectId={projectId} /> : m.tables.map((t) => <Table key={t.t} table={t.t} title={t.title} projectId={projectId} />)}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function useRefs(projectId: string) {
  const listFn = useServerFn(listProcRecords);
  const sup = useQuery({ queryKey: ["proc", "suppliers", projectId], queryFn: () => listFn({ data: { table: "suppliers" } }) });
  return { suppliers: sup.data ?? [], listFn };
}

function Table({ table, title, projectId }: { table: ProcTable; title: string; projectId: string }) {
  const qc = useQueryClient();
  const listFn = useServerFn(listProcRecords);
  const upFn = useServerFn(upsertProcRecord);
  const delFn = useServerFn(deleteProcRecord);
  const actFn = useServerFn(procAction);
  const { suppliers } = useRefs(projectId);
  const supName = useMemo(() => Object.fromEntries(suppliers.map((r) => [String(r.id), String(r.name)])), [suppliers]);
  const fields = FIELDS[table] ?? [];
  const refTables = Array.from(new Set(fields.filter((f) => f.type === "ref").map((f) => f.ref!)));
  const refQs = useQuery({
    queryKey: ["proc", "refs", table, projectId],
    queryFn: async () => Object.fromEntries(await Promise.all(refTables.map(async (rt) => [rt, await listFn({ data: { table: rt, projectId } })] as const))),
    enabled: refTables.length > 0,
  });
  const refs = (refQs.data ?? {}) as Record<string, Row[]>;
  const { data: rows = [], isLoading } = useQuery({ queryKey: ["proc", table, projectId], queryFn: () => listFn({ data: { table, projectId } }) });
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Row | null>(null);
  const [files, setFiles] = useState<Row | null>(null);
  const invalidate = () => qc.invalidateQueries({ queryKey: ["proc"] });

  const save = useMutation({
    mutationFn: (p: { id?: string; payload: Record<string, unknown> }) => upFn({ data: { table, projectId, ...p } }),
    onSuccess: () => { toast.success("Saved"); setEdit(null); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });
  const del = useMutation({ mutationFn: (id: string) => delFn({ data: { table, id } }), onSuccess: () => { toast.success("Deleted"); invalidate(); }, onError: (e: Error) => toast.error(e.message) });
  const act = useMutation({
    mutationFn: (v: { action: Act["action"]; id: string; extra?: Record<string, unknown> }) => actFn({ data: { ...v, projectId } }),
    onSuccess: (r) => { toast.success(r.message); invalidate(); },
    onError: (e: Error) => toast.error(e.message),
  });

  const cols = COLS[table] ?? fields.slice(0, 6).map((f) => f.key);
  const display = (c: string, v: unknown) => {
    if (v == null || v === "") return "—";
    if (c === "supplier_id" || c === "awarded_supplier_id") return supName[String(v)] ?? String(v).slice(0, 8);
    const f = fields.find((x) => x.key === c);
    if (f?.type === "ref") { const r = refs[f.ref!]?.find((x) => x.id === v); return r ? String(r[f.refLabel!]) : String(v).slice(0, 8); }
    if (typeof v === "boolean") return v ? "Yes" : "No";
    if (typeof v === "number") return v.toLocaleString();
    if (c === "status" || c === "stage" || c === "rating" || c === "risk_level") return <Badge variant="outline">{String(v).replace(/_/g, " ")}</Badge>;
    return String(v).length > 40 ? String(v).slice(0, 40) + "…" : String(v);
  };
  const filtered = rows.filter((r) => !q || JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
  const exportCsv = () => {
    const csv = [cols.join(","), ...filtered.map((r) => cols.map((c) => `"${String(r[c] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `${table}.csv`; a.click();
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0">
        <CardTitle className="text-base">{title} <span className="text-muted-foreground">({rows.length})</span></CardTitle>
        <div className="flex items-center gap-2">
          <div className="relative"><Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" /><Input className="h-9 w-48 pl-8" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <Button size="sm" variant="outline" onClick={exportCsv}><Download className="h-4 w-4" /></Button>
          <Button size="sm" onClick={() => setEdit({})}><Plus className="mr-1 h-4 w-4" />New</Button>
        </div>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : filtered.length === 0 ? <p className="text-sm text-muted-foreground">No records yet.</p> : (
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-xs text-muted-foreground">{cols.map((c) => <th key={c} className="px-2 py-2 font-medium">{c.replace(/_/g, " ")}</th>)}<th /></tr></thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={String(r.id)} className="border-b last:border-0">
                  {cols.map((c) => <td key={c} className="px-2 py-2">{display(c, r[c])}</td>)}
                  <td className="whitespace-nowrap px-2 py-2 text-right">
                    {(ACTIONS[table] ?? []).filter((a) => !a.show || a.show(r)).map((a) => (
                      <Button key={a.label} size="sm" variant="ghost" className="h-7 px-2 text-xs" disabled={act.isPending}
                        onClick={() => {
                          let input = "";
                          if (a.prompt) { const v = window.prompt(a.prompt); if (v === null) return; input = v; }
                          act.mutate({ action: a.action, id: String(r.id), extra: a.extra?.(r, input) });
                        }}>
                        {a.label}<ChevronRight className="h-3 w-3" />
                      </Button>
                    ))}
                    {ATTACH.includes(table) && <Button size="icon" variant="ghost" className="h-7 w-7" title="Documents" onClick={() => setFiles(r)}><Paperclip className="h-3.5 w-3.5" /></Button>}
                    {table !== "inventory_transactions" && <>
                      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEdit(r)}><Pencil className="h-3.5 w-3.5" /></Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => confirm("Delete this record?") && del.mutate(String(r.id))}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </CardContent>
      {files && <AttachmentsDialog entity={table as AttachEntity} entityId={String(files.id)} projectId={projectId} onClose={() => setFiles(null)}
        label={String(files.name ?? files.rfq_number ?? files.tender_number ?? files.bid_reference ?? files.quote_number ?? files.evaluator_name ?? title)} />}
      {edit && <EditDialog fields={fields} row={edit} suppliers={suppliers} refs={refs} pending={save.isPending} onClose={() => setEdit(null)}
        onSave={(payload) => save.mutate({ id: edit.id ? String(edit.id) : undefined, payload })} title={`${edit.id ? "Edit" : "New"} — ${title}`} />}
    </Card>
  );
}

function EditDialog({ fields, row, suppliers, refs, onSave, onClose, pending, title }: {
  fields: F[]; row: Row; suppliers: Row[]; refs: Record<string, Row[]>; onSave: (p: Record<string, unknown>) => void; onClose: () => void; pending: boolean; title: string;
}) {
  const [v, setV] = useState<Record<string, unknown>>(() => {
    const o: Record<string, unknown> = {};
    for (const f of fields) { const x = (row as Record<string, unknown>)[f.key]; o[f.key] = f.type === "tags" && Array.isArray(x) ? x.join(", ") : f.type === "datetime" && x ? String(x).slice(0, 16) : x ?? (f.type === "bool" ? false : ""); }
    return o;
  });
  const submit = () => {
    for (const f of fields) if (f.required && (v[f.key] === "" || v[f.key] == null)) return toast.error(`${f.label} is required`);
    const out: Record<string, unknown> = {};
    for (const f of fields) {
      const x = v[f.key];
      if (f.type === "number") out[f.key] = x === "" || x == null ? null : Number(x);
      else if (f.type === "tags") out[f.key] = String(x ?? "").split(",").map((s) => s.trim()).filter(Boolean);
      else if (f.type === "datetime") out[f.key] = x ? new Date(String(x)).toISOString() : null;
      else if (f.type === "bool") out[f.key] = Boolean(x);
      else out[f.key] = typeof x === "string" ? x.trim().slice(0, 5000) : x;
    }
    onSave(out);
  };
  const selCls = "h-9 w-full rounded-md border border-input bg-background px-2 text-sm";
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.key} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
              <Label className="text-xs">{f.label}{f.required && " *"}</Label>
              {f.type === "textarea" ? <Textarea value={String(v[f.key] ?? "")} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />
                : f.type === "bool" ? <div className="pt-2"><input type="checkbox" checked={Boolean(v[f.key])} onChange={(e) => setV({ ...v, [f.key]: e.target.checked })} /></div>
                : f.type === "select" ? <select className={selCls} value={String(v[f.key] ?? "")} onChange={(e) => setV({ ...v, [f.key]: e.target.value })}><option value="">—</option>{f.options!.map((o) => <option key={o} value={o}>{o.replace(/_/g, " ")}</option>)}</select>
                : f.type === "supplier" ? <select className={selCls} value={String(v[f.key] ?? "")} onChange={(e) => setV({ ...v, [f.key]: e.target.value })}><option value="">—</option>{suppliers.map((s) => <option key={String(s.id)} value={String(s.id)}>{String(s.name)} ({String(s.status)})</option>)}</select>
                : f.type === "ref" ? <select className={selCls} value={String(v[f.key] ?? "")} onChange={(e) => setV({ ...v, [f.key]: e.target.value })}><option value="">—</option>{(refs[f.ref!] ?? []).map((r) => <option key={String(r.id)} value={String(r.id)}>{String(r[f.refLabel!])}{r.title ? ` · ${r.title}` : ""}</option>)}</select>
                : <Input type={f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "datetime" ? "datetime-local" : "text"} value={String(v[f.key] ?? "")} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />}
            </div>
          ))}
        </div>
        <DialogFooter><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={submit} disabled={pending}>{pending && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}Save</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Scoring({ projectId }: { projectId: string }) {
  const { suppliers, listFn } = useRefs(projectId);
  const { data: evals = [] } = useQuery({ queryKey: ["proc", "vendor_evaluations", projectId], queryFn: () => listFn({ data: { table: "vendor_evaluations", projectId } }) });
  const ranked = suppliers.map((s) => {
    const ev = evals.filter((e) => e.supplier_id === s.id && e.submitted);
    const evalAvg = ev.length ? ev.reduce((a, e) => a + Number(e.weighted_score ?? 0), 0) / ev.length : null;
    const perf = Number(s.performance_score ?? 0) || null;
    const qual = Number(s.qualification_score ?? 0) || null;
    const parts = [[perf, 0.5], [evalAvg, 0.3], [qual, 0.2]].filter(([x]) => x != null) as [number, number][];
    const w = parts.reduce((a, [, b]) => a + b, 0);
    const score = w ? parts.reduce((a, [x, b]) => a + x * b, 0) / w : 0;
    return { s, evalAvg, perf, qual, score: Math.round(score * 10) / 10 };
  }).sort((a, b) => b.score - a.score);
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Supplier scorecard ranking</CardTitle><p className="text-xs text-muted-foreground">Composite = 50% delivered performance · 30% submitted evaluations · 20% prequalification. Below 55 is flagged high-risk and triggers corrective-action alerts.</p></CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="p-2">#</th><th className="p-2">Supplier</th><th className="p-2">Status</th><th className="p-2">Performance</th><th className="p-2">Evaluation</th><th className="p-2">Qualification</th><th className="p-2">Composite</th><th className="p-2">Risk</th></tr></thead>
          <tbody>{ranked.map((r, i) => (
            <tr key={String(r.s.id)} className="border-b last:border-0">
              <td className="p-2">{i + 1}</td><td className="p-2 font-medium">{String(r.s.name)}</td><td className="p-2"><Badge variant="outline">{String(r.s.status)}</Badge></td>
              <td className="p-2">{r.perf ?? "—"}</td><td className="p-2">{r.evalAvg?.toFixed(1) ?? "—"}</td><td className="p-2">{r.qual ?? "—"}</td>
              <td className="p-2"><div className="flex items-center gap-2"><div className="h-2 w-24 rounded bg-muted"><div className="h-2 rounded bg-primary" style={{ width: `${Math.min(100, r.score)}%` }} /></div>{r.score}</div></td>
              <td className="p-2">{r.score === 0 ? "—" : <Badge variant={r.score < 55 ? "destructive" : r.score < 70 ? "default" : "secondary"}>{r.score < 55 ? "high" : r.score < 70 ? "medium" : "low"}</Badge>}</td>
            </tr>
          ))}</tbody>
        </table>
      </CardContent>
    </Card>
  );
}

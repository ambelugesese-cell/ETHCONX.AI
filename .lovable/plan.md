## ETCONX Projects — Functional Build Plan

This brings the **ETCONX Projects** super app from shell to fully functional. All 18 modules share one data model so actions in one module update others in real time (e.g. an RFI with cost impact updates the Cost Control forecast; a Change Order updates the Schedule; an Issue links to a Risk).

Given the scope, I'll deliver in **3 phases within this single build** so you get a working system end-to-end, not 18 half-built shells.

---

### Phase 1 — Data Foundation (one migration)

New `public` tables (all with RLS, GRANTs, `updated_at` triggers, multi-currency + multi-country fields):

- `portfolios` — strategic groupings, ESG score, capital allocation
- `programs` — groups of related projects, benefits tracking
- `projects` — core entity: country, currency, delivery method (DBB/DB/EPC/PPP/IPD), contract type, dates, budget, status, health
- `project_members` — RBAC per project (PM, Engineer, Client, Contractor, Viewer)
- `schedule_tasks` — WBS, predecessors, dates, % complete, critical path flag, float
- `resources` + `resource_assignments` — labor/equipment/material allocation
- `cost_items` — budget, committed, actual, forecast, EVM fields (PV/EV/AC)
- `risks` — register with probability, impact, score, mitigation, owner
- `issues` — tracking with priority, status, root cause, linked task/risk
- `rfis` — questions, responses, cost/schedule impact, status workflow
- `change_orders` — pricing, schedule delta, approval workflow
- `daily_logs` — workforce, weather, equipment, narrative
- `meetings` + `meeting_actions` — agenda, minutes, action items
- `documents` — metadata, version, ISO 19650 codes, approval state
- `quality_inspections` + `ncrs` — checklists, defects, punch list
- `safety_incidents` + `safety_observations` — incident type, severity, corrective action
- `audit_log_projects` — full change history for executive reporting

Helper SQL functions:
- `calculate_project_health(project_id)` — composite score from schedule/cost/risk/safety
- `calculate_evm(project_id)` — returns CPI, SPI, EAC, ETC
- `recalc_critical_path(project_id)` — flags critical tasks via longest-path

### Phase 2 — Server Functions (typed RPC layer)

`src/lib/projects.functions.ts` and siblings — one file per domain — all using `requireSupabaseAuth`:
- Portfolio/Program/Project CRUD + list with filters (country, currency, status)
- Schedule CRUD + critical path recalc + Gantt data shape
- Cost rollups + EVM endpoint
- Risk/Issue/RFI/Change Order workflow transitions
- Daily Log creation with photo metadata
- Project dashboard aggregator (one call returns all KPIs)
- AI copilot (`askProjectsAi`) — gets live project context, answers questions via Lovable AI (`google/gemini-3-flash-preview`)

### Phase 3 — UI (under `/apps/projects` workspace)

Replace the current shell at `src/routes/_authenticated/apps.$slug.tsx` (Projects slug) with a real workspace having sub-routes:

```
/apps/projects                    → Portfolio overview (all projects, health heatmap, $ by country)
/apps/projects/portfolios         → Portfolio CRUD + ESG scoring
/apps/projects/programs           → Program list + benefits tracking
/apps/projects/projects           → Project list with filters + create new
/apps/projects/projects/$id       → Project detail with tabs:
                                     Overview · Schedule · Cost/EVM · Risks · Issues
                                     RFIs · Changes · Daily Logs · Meetings · Docs
                                     Quality · Safety · Dashboard · AI Copilot
```

Reusable components:
- `ProjectHealthCard`, `EVMChart`, `RiskHeatmap`, `GanttLite`, `KpiTile`, `StatusBadge`, `CurrencyDisplay` (multi-currency aware), `WorkflowStepper`
- Each module tab = a self-contained CRUD panel (list + create dialog + edit drawer + delete)
- Mobile-first responsive; loading skeletons; toast notifications; zod validation on every form

### Cross-module sync (the "intelligence layer")

- Change Order approval → inserts cost_item + updates schedule_task end_date
- RFI with cost impact → creates pending cost_item
- Issue marked "risk" → creates risk record
- Daily Log → updates schedule % complete
- All writes append to `audit_log_projects` for Executive Reporting

### What's **out of scope** for this turn (to keep it shippable)

- BIM 4D viewer, Primavera/MSP file import, Monte Carlo sim engine, drone/satellite ingestion, IoT streams, digital twin 3D — these need dedicated turns. Stubs/placeholders will be in place.
- Other 9 super apps stay as shells; only Projects becomes functional now.

---

### Deliverable

After approval I'll execute Phase 1 (migration → wait for approval), then Phases 2 & 3 in one batch of file writes. End result: a working multi-tenant, multi-currency project delivery platform you can demo end-to-end.

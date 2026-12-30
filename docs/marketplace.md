# ETCONX Marketplace — functional foundation

## Architecture
The existing React / TanStack Start application, ETCONX sign-in and Lovable Cloud are preserved. No parallel Next.js/NestJS application or duplicate account service was introduced. Authenticated server functions implement application APIs; PostgreSQL policies enforce company permissions even for direct Data API calls.

One listing model covers products, materials, rental equipment and professional/worker/service profiles. Separate transactional entities cover orders, immutable order lines, reservations/engagements, tenders and sealed bids, supplier evidence reviews, pending-provider payment agreements, shipments, messages and notifications. Organization owners manage membership; roles are stored separately from profiles.

## Delivered workflows
- Listing drafts → publication → pause/archive; details, comparison, supplier links and private documents.
- Cart and wishlist → atomic single-supplier/single-currency checkout → stock reservation → seller acceptance → dispatch → delivery → buyer completion. Cancelling a placed order restores stock exactly once.
- Equipment/professional request → provider acceptance → active engagement → requester completion. Inclusive daily rental pricing is calculated from the listing; overlapping requested/accepted/active equipment bookings are rejected.
- Tender draft → open submission → evaluation after deadline → scored bid award → tender award. Issuers cannot read sealed bids before evaluation; only the bidder or authorized issuer can read them afterwards. Bid file changes close at the deadline.
- Supplier evidence submission → platform-admin manual review → approve/reject/expire. This is not a government, bank or third-party identity check.
- Accepted order → shipment booking → pickup → in transit → delivered with recorded proof of delivery. Tracking is manually reported; no live GPS feed is claimed.
- Orders/engagements → partial or full payment agreements → pending provider / dispute / cancellation. Overcommitted payment amounts are rejected. Funded, released, refunded and reconciled states are intentionally unavailable.
- Private organization messaging, audit records, in-app notifications, marking notifications read, paginated record tables and CSV exports of the displayed page.
- Existing ETCONX Projects can be linked to orders, tenders and engagements, subject to project membership. Existing Procurement supplier records are reused for listings and reviews.
- ETCONX AI uses company aggregates and a limited sample of published listings. It is advisory, never executes transactions and does not substitute for human financial, legal, employment or compliance review.

## Application APIs
`marketplaceContext`, `marketSummary`, `listMarketRows`, `saveMarketRow`, `marketAction`, `marketCart`, `changeMarketCart`, `checkoutMarket`, `markMarketRead`, `createMarketOrganization`, `removeMarketplaceMember` and `askMarketplaceAi` are authenticated application server functions. They are not a public integration REST API.

Stock changes and order creation are one database transaction. Commercial values and participants are immutable after creation. Company membership is controlled by organization owners, not user-editable profile information. Document storage is private, read access follows the parent record, and downloads use expiring signed URLs. Notification edits are limited to the read timestamp. Cross-site protection is registered for server functions.

## Tests and sample records
`bunx vitest run src/test/marketplace.test.ts --maxWorkers=2` runs the isolated business-rule tests. The integration suite runs only when explicit test-company IDs and an authorized test-session token are supplied as environment variables: `MARKETPLACE_TEST_ACCESS_TOKEN`, `MARKETPLACE_TEST_SELLER_ORG_ID`, `MARKETPLACE_TEST_BUYER_ORG_ID`, plus the project's configured `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Never commit an access token.

Integration checks write clearly named **TEST DATA** listings, reservations, tenders and payment agreements in designated test companies. No sample record represents a real transaction or verified supplier. Signed-in browser checks exercised company creation, listing publication, document upload/deletion, catalog browsing, cart checkout, seller fulfillment, shipment booking, buyer completion, payment dispute, module navigation and narrow-screen layout.

## Not yet the full enterprise brief
This is a functional integrated foundation, not certification of the complete global superapp. Remaining broader brief items include separate job-posting/interview/offer/employment workflows; contract generation and digital signing; detailed RFQ/BOQ quotation comparison and procurement-to-budget synchronization; automated inventory/warehouse/maintenance integrations; review scoring; wholesale/retail price tiers; Amharic marketplace translation; configurable country-tax rules; public partner REST/OpenAPI endpoints; MFA enrollment screens; email/push notifications; high-volume search indexing; asynchronous delivery integrations; deployment-specific Docker/CI/backups and load tests. These are not represented as successful integrations or finished features.

## External dependencies and launch gates
- ConPay needs a licensed financial/escrow partner's documentation, credentials and regulatory scope before payment initiation, settlement, release, refunds or webhook verification can be added. No provider has been chosen or connected.
- Live GPS, route optimization and automatic bank/business checks require authorized provider connections.
- Three existing project/weather/supplier-contact access warnings remain unchanged because the user skipped the visibility decision. They need an explicit go-ahead before restricting existing users' access. Do not call the whole project security-clean or production-ready.
- Use the normal Lovable publish workflow for this application. Publishing does not provide regulatory approval or replace integration, load, recovery and security testing.

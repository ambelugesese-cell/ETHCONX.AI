import { describe, it, expect } from 'vitest';
import { createSchemas, listingSchema, rentalTotal, validateTransition, csv } from '../lib/marketplace';
const id='11111111-1111-4111-8111-111111111111';
describe('Marketplace commercial safeguards',()=>{
 it('rents inclusively by daily rate',()=>expect(rentalTotal(100,2,'2026-12-20','2026-12-22')).toBe(600));
 it('rejects reversed rental dates',()=>expect(()=>rentalTotal(100,1,'2026-12-22','2026-12-20')).toThrow());
 it('rejects negative listing prices',()=>expect(()=>listingSchema.parse({organization_id:id,kind:'material',title:'Steel',category:'Rebar',price:-10})).toThrow());
 it('does not allow orders to skip delivery approval',()=>expect(()=>validateTransition('orders','placed','completed')).toThrow());
 it('allows seller acceptance before dispatch',()=>expect(()=>validateTransition('orders','placed','accepted')).not.toThrow());
 it('cannot mark unconnected payment funded or released',()=>{expect(()=>validateTransition('payments','pending_provider','funded')).toThrow();expect(()=>validateTransition('payments','pending_provider','released')).toThrow();});
 it('allows a payment dispute without claiming settlement',()=>expect(()=>validateTransition('payments','pending_provider','disputed')).not.toThrow());
 it('requires exactly one financial source',()=>expect(()=>createSchemas.payments.parse({buyer_org_id:id,seller_org_id:id,order_id:id,engagement_id:id,amount:100,currency:'ETB',milestone:'Steel delivery'})).toThrow());
 it('requires a technical proposal for sealed bidding',()=>expect(()=>createSchemas.bids.parse({organization_id:id,tender_id:id,amount:100,technical_proposal:''})).toThrow());
 it('requires rental dates in chronological order',()=>expect(()=>createSchemas.engagements.parse({listing_id:id,requester_org_id:id,provider_org_id:id,kind:'rental',start_date:'2026-12-22',end_date:'2026-12-20'})).toThrow());
 it('does not allow verification to skip human review',()=>expect(()=>validateTransition('verifications','submitted','approved')).toThrow());
 it('requires shipment pickup before transit',()=>expect(()=>validateTransition('shipments','booked','in_transit')).toThrow());
 it('protects CSV exports from formula injection',()=>expect(csv([{title:'=1+1'}])).toContain("'=1+1"));
});

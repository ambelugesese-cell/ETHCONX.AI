import { describe,it,expect } from 'vitest';
import { createClient } from '@supabase/supabase-js';
const enabled=!!process.env.MARKETPLACE_TEST_ACCESS_TOKEN;
describe.skipIf(!enabled)('Marketplace live database safeguards (explicit test organizations only)',()=>{
 const sb=createClient(process.env.VITE_SUPABASE_URL!,process.env.VITE_SUPABASE_PUBLISHABLE_KEY!,{global:{headers:{Authorization:`Bearer ${process.env.MARKETPLACE_TEST_ACCESS_TOKEN}`}},auth:{persistSession:false,autoRefreshToken:false}});
 const seller=process.env.MARKETPLACE_TEST_SELLER_ORG_ID!;
 const buyer=process.env.MARKETPLACE_TEST_BUYER_ORG_ID!;
 let listing='';let engagement='';let tender='';let bid='';
 it('creates a daily rental listing for the test seller',async()=>{
  const r=await sb.from('marketplace_listings').insert({organization_id:seller,kind:'equipment',title:'TEST DATA — Rental safeguard QA',category:'Excavators',price:100,unit:'day',status:'published'}).select().single();
  expect(r.error).toBeNull();expect(r.data).not.toBeNull();listing=r.data!.id;console.log('Test listing:',listing);
 });
 it('calculates inclusive rental amount from the listing, not client amount',async()=>{
  const r=await sb.from('marketplace_engagements').insert({listing_id:listing,requester_org_id:buyer,provider_org_id:seller,kind:'rental',start_date:'2027-02-01',end_date:'2027-02-03',quantity:2,amount:1,currency:'ETB',notes:'TEST DATA — database safeguard check'}).select().single();
  expect(r.error).toBeNull();expect(Number(r.data.amount)).toBe(600);engagement=r.data.id;console.log('Test engagement:',engagement);
 });
 it('rejects overlapping equipment reservations',async()=>{
  const r=await sb.from('marketplace_engagements').insert({listing_id:listing,requester_org_id:buyer,provider_org_id:seller,kind:'rental',start_date:'2027-02-02',end_date:'2027-02-04',currency:'ETB'});
  expect(r.error?.message).toContain('already reserved');
 });
 it('rejects changes to agreed commercial amounts',async()=>{
  const r=await sb.from('marketplace_engagements').update({amount:1}).eq('id',engagement);
  expect(r.error?.message).toContain('immutable');
 });
 it('rejects skipping provider acceptance and execution',async()=>{
  const r=await sb.from('marketplace_engagements').update({status:'completed'}).eq('id',engagement);
  expect(r.error?.message).toContain('Invalid engagement transition');
 });
 it('permits provider acceptance, execution and requester completion',async()=>{
  for(const status of ['accepted','active','completed']){const r=await sb.from('marketplace_engagements').update({status}).eq('id',engagement).select('status').single();expect(r.error).toBeNull();expect(r.data?.status).toBe(status);}
 });
 it('opens a test tender with a future deadline',async()=>{
  const r=await sb.from('marketplace_tenders').insert({organization_id:buyer,title:'TEST DATA — Sealed bid safeguard QA',criteria:'Technical compliance 60%, financial 40%',deadline:new Date(Date.now()+86400000).toISOString(),budget:1000}).select().single();expect(r.error).toBeNull();tender=r.data.id;console.log('Test tender:',tender);
  const open=await sb.from('marketplace_tenders').update({status:'open'}).eq('id',tender);expect(open.error).toBeNull();
 });
 it('accepts a sealed bid from a different company',async()=>{
  const r=await sb.from('marketplace_bids').insert({organization_id:seller,tender_id:tender,technical_proposal:'TEST DATA — compliant delivery specification',amount:500}).select().single();expect(r.error).toBeNull();bid=r.data.id;console.log('Test bid:',bid);
 });
 it('rejects evaluation before the submission deadline',async()=>{
  const r=await sb.from('marketplace_tenders').update({status:'evaluation'}).eq('id',tender);expect(r.error?.message).toContain('deadline');
 });
 it('does not let a bidder inject an evaluation score',async()=>{
  const r=await sb.from('marketplace_bids').update({score:100,status:'awarded',evaluation_notes:'spoofed'}).eq('id',bid).select();expect(r.data??[]).toHaveLength(0);
 });
 it('blocks funded escrow and fabricated provider references',async()=>{
  const r=await sb.from('marketplace_payments').insert({engagement_id:engagement,buyer_org_id:buyer,seller_org_id:seller,amount:100,currency:'ETB',provider_reference:'TEST-FAKE-REFERENCE'});expect(r.error).not.toBeNull();
  const funded=await sb.from('marketplace_payments').insert({engagement_id:engagement,buyer_org_id:buyer,seller_org_id:seller,amount:100,currency:'ETB',status:'funded'});expect(funded.error).not.toBeNull();
 });
 it('allows a pending-provider agreement but rejects overcommitment',async()=>{
  const r=await sb.from('marketplace_payments').insert({engagement_id:engagement,buyer_org_id:buyer,seller_org_id:seller,amount:600,currency:'ETB',milestone:'TEST DATA — rental settlement'}).select().single();expect(r.error).toBeNull();expect(r.data.status).toBe('pending_provider');console.log('Test payment:',r.data.id);
  const excess=await sb.from('marketplace_payments').insert({engagement_id:engagement,buyer_org_id:buyer,seller_org_id:seller,amount:1,currency:'ETB'});expect(excess.error?.message).toContain('outstanding engagement');
 });
 it('checkout reserves stock atomically and cancellation restores it once',async()=>{
  const product=await sb.from('marketplace_listings').insert({organization_id:seller,kind:'material',title:'TEST DATA — Stock safeguard QA',category:'Steel',price:100,stock:5,minimum_quantity:2,status:'published'}).select().single();expect(product.error).toBeNull();const productId=product.data.id;
  const cart=await sb.from('marketplace_cart').insert({listing_id:productId,quantity:1});expect(cart.error).toBeNull();
  const invalid=await sb.rpc('marketplace_checkout',{_buyer:buyer,_address:'TEST DATA — stock test address'});expect(invalid.error?.message).toContain('minimum quantity');
  const fix=await sb.from('marketplace_cart').update({quantity:2}).eq('listing_id',productId);expect(fix.error).toBeNull();
  const checkout=await sb.rpc('marketplace_checkout',{_buyer:buyer,_address:'TEST DATA — stock test address'});expect(checkout.error).toBeNull();const orderId=checkout.data;
  const lines=await sb.from('marketplace_order_items').select('line_total').eq('order_id',orderId);expect(lines.data?.map(x=>Number(x.line_total))).toEqual([200]);
  const reserved=await sb.from('marketplace_listings').select('stock').eq('id',productId).single();expect(Number(reserved.data?.stock)).toBe(3);
  const cancelled=await sb.from('marketplace_orders').update({status:'cancelled'}).eq('id',orderId);expect(cancelled.error).toBeNull();
  const restored=await sb.from('marketplace_listings').select('stock').eq('id',productId).single();expect(Number(restored.data?.stock)).toBe(5);
  const again=await sb.from('marketplace_orders').update({status:'cancelled'}).eq('id',orderId);expect(again.error).toBeNull();
  const final=await sb.from('marketplace_listings').select('stock').eq('id',productId).single();expect(Number(final.data?.stock)).toBe(5);console.log('Test cancelled order:',orderId);
 });
 it('does not expose private orders to signed-out users',async()=>{
  const anon=createClient(process.env.VITE_SUPABASE_URL!,process.env.VITE_SUPABASE_PUBLISHABLE_KEY!,{auth:{persistSession:false}});const r=await anon.from('marketplace_orders').select('id');expect(r.error!==null||(r.data??[]).length===0).toBe(true);
 });
});

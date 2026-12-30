import { z } from 'zod';
export const KINDS = ['product','equipment','material','contractor','consultant','worker','service'] as const;
export const TABLES = ['listings','orders','order_items','engagements','tenders','bids','verifications','payments','shipments','messages','notifications','audit','members'] as const;
export type MarketTable = typeof TABLES[number];
export type MarketValue = string | number | boolean | null | MarketValue[] | { [key: string]: MarketValue };
export type MarketRow = Record<string, MarketValue>;
const text = z.string().trim().max(10000);
const required = text.min(1);
const uuid = z.string().uuid();
const number = z.coerce.number().finite().nonnegative();
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const project = uuid.nullable().optional();
export const listingSchema = z.object({ organization_id:uuid, supplier_id:uuid.nullable().optional(), kind:z.enum(KINDS), title:required.max(180), category:required.max(120), description:text.default(''), specifications:text.default(''), brand:text.default(''), country:required.default('Ethiopia'), city:text.default(''), currency:z.string().regex(/^[A-Z]{3}$/).default('ETB'), price:number, unit:required.default('unit'), stock:number.default(0), minimum_quantity:z.coerce.number().positive().default(1), status:z.enum(['draft','published','paused','archived']).default('draft') });
export const createSchemas = {
 listings: listingSchema,
 engagements:z.object({listing_id:uuid,requester_org_id:uuid,provider_org_id:uuid,project_id:project,kind:z.enum(['rental','contractor','consultation','application','service']),start_date:date,end_date:date,quantity:z.coerce.number().positive().default(1),amount:number.default(0),currency:required.default('ETB'),notes:text.default('')}).refine(x=>x.end_date>=x.start_date,'End date must follow start date'),
 tenders:z.object({organization_id:uuid,project_id:project,title:required,description:text.default(''),criteria:required,country:required.default('Ethiopia'),currency:z.string().regex(/^[A-Z]{3}$/).default('ETB'),budget:number.default(0),deadline:z.string().datetime({offset:true})}),
 bids:z.object({tender_id:uuid,organization_id:uuid,technical_proposal:required,amount:z.coerce.number().positive()}),
 verifications:z.object({organization_id:uuid,supplier_id:uuid,license_number:required,tax_id:required,expiry_date:date,notes:text.default('')}),
 payments:z.object({order_id:uuid.nullable().optional(),engagement_id:uuid.nullable().optional(),buyer_org_id:uuid,seller_org_id:uuid,amount:z.coerce.number().positive(),currency:required,milestone:required,notes:text.default('')}).refine(x=>!!x.order_id!==!!x.engagement_id,'Choose one order or engagement'),
 shipments:z.object({order_id:uuid,carrier_org_id:uuid.nullable().optional(),carrier_name:required,vehicle:text.default(''),origin:required,destination:required,scheduled_date:date}),
 messages:z.object({sender_org_id:uuid,recipient_org_id:uuid,body:required.max(4000)}),
 members:z.object({organization_id:uuid,user_id:uuid,role:z.enum(['admin','buyer','seller','finance','compliance','logistics','viewer'])}),
};
export type CreateTable = keyof typeof createSchemas;
export const ACTIONS: Partial<Record<MarketTable, Record<string,string[]>>> = {
 listings:{draft:['published'],published:['paused','archived'],paused:['published','archived']},
 orders:{placed:['accepted','cancelled'],accepted:['dispatched'],dispatched:['delivered'],delivered:['completed']},
 engagements:{requested:['accepted','rejected','cancelled'],accepted:['active'],active:['completed']},
 tenders:{draft:['open','cancelled'],open:['evaluation','cancelled'],evaluation:['awarded']},
 bids:{submitted:['shortlisted','rejected','awarded'],shortlisted:['awarded','rejected']},
 verifications:{submitted:['under_review'],under_review:['approved','rejected'],approved:['expired']},
 payments:{pending_provider:['disputed','cancelled']},
 shipments:{booked:['picked_up'],picked_up:['in_transit'],in_transit:['delivered','exception'],exception:['in_transit']},
};
export function validateTransition(table:MarketTable,from:string,to:string) {
 if (!ACTIONS[table]?.[from]?.includes(to)) throw new Error('This workflow transition is not allowed');
}
export function rentalTotal(price:number,quantity:number,start:string,end:string) {
 const days=(Date.parse(end+'T00:00:00Z')-Date.parse(start+'T00:00:00Z'))/86400000+1;
 if(!Number.isFinite(days)||days<1||quantity<=0||price<0) throw new Error('Invalid rental dates or quantity');
 return Math.round(price*quantity*days*100)/100;
}
export function csv(rows:MarketRow[]) {
 const keys=[...new Set(rows.flatMap(Object.keys))];
 const esc=(v:unknown)=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';
 return [keys.map(esc).join(','),...rows.map(r=>keys.map(k=>esc(typeof r[k]==='object'?JSON.stringify(r[k]):r[k])).join(','))].join('\n');
}

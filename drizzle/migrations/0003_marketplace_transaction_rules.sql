REVOKE INSERT ON public.marketplace_orders FROM authenticated;
CREATE FUNCTION public.marketplace_guard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE l marketplace_listings; t marketplace_tenders; o marketplace_orders; e marketplace_engagements; allowed boolean:=false;
BEGIN
IF TG_OP='UPDATE' THEN
 NEW.updated_at=now();
 IF (to_jsonb(NEW)-ARRAY['status','updated_at','score','evaluation_notes','review_notes','reviewed_by','notes','proof_of_delivery']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['status','updated_at','score','evaluation_notes','review_notes','reviewed_by','notes','proof_of_delivery']) THEN RAISE EXCEPTION 'Commercial terms and transaction identity are immutable'; END IF;
END IF;
IF TG_TABLE_NAME='marketplace_engagements' THEN
 SELECT * INTO l FROM marketplace_listings WHERE id=NEW.listing_id FOR UPDATE;
 IF NOT FOUND OR l.organization_id<>NEW.provider_org_id OR (TG_OP='INSERT' AND l.status<>'published') THEN RAISE EXCEPTION 'Published provider listing required'; END IF;
 IF NEW.kind<>(CASE l.kind WHEN 'equipment' THEN 'rental' WHEN 'contractor' THEN 'contractor' WHEN 'consultant' THEN 'consultation' WHEN 'worker' THEN 'application' WHEN 'service' THEN 'service' ELSE 'invalid' END) THEN RAISE EXCEPTION 'Engagement does not match listing'; END IF;
 IF NEW.kind='rental' AND NEW.status IN('requested','accepted','active') AND EXISTS(SELECT 1 FROM marketplace_engagements x WHERE x.listing_id=NEW.listing_id AND x.id<>NEW.id AND x.status IN('requested','accepted','active') AND x.start_date<=NEW.end_date AND x.end_date>=NEW.start_date) THEN RAISE EXCEPTION 'Equipment already reserved on these dates'; END IF;
 IF TG_OP='INSERT' THEN NEW.amount=l.price*NEW.quantity*(CASE WHEN NEW.kind='rental' THEN NEW.end_date-NEW.start_date+1 ELSE 1 END); NEW.currency=l.currency; END IF;
 IF TG_OP='UPDATE' AND NEW.status<>OLD.status THEN
 allowed=(OLD.status='requested' AND NEW.status IN('accepted','rejected') AND public.marketplace_access(NEW.provider_org_id,ARRAY['admin','seller'])) OR (OLD.status='requested' AND NEW.status='cancelled' AND public.marketplace_access(NEW.requester_org_id,ARRAY['admin','buyer'])) OR (OLD.status='accepted' AND NEW.status='active' AND public.marketplace_access(NEW.provider_org_id,ARRAY['admin','seller'])) OR (OLD.status='active' AND NEW.status='completed' AND public.marketplace_access(NEW.requester_org_id,ARRAY['admin','buyer']));
 IF NOT allowed THEN RAISE EXCEPTION 'Invalid engagement transition or permission'; END IF;
 END IF;
ELSIF TG_TABLE_NAME='marketplace_orders' AND TG_OP='UPDATE' THEN
 IF NEW.status<>OLD.status THEN
 allowed=(OLD.status='placed' AND NEW.status='accepted' AND public.marketplace_access(NEW.seller_org_id,ARRAY['admin','seller'])) OR (OLD.status='placed' AND NEW.status='cancelled' AND public.marketplace_access(NEW.buyer_org_id,ARRAY['admin','buyer'])) OR (OLD.status='accepted' AND NEW.status='dispatched' AND public.marketplace_access(NEW.seller_org_id,ARRAY['admin','seller','logistics'])) OR (OLD.status='dispatched' AND NEW.status='delivered' AND public.marketplace_access(NEW.seller_org_id,ARRAY['admin','seller','logistics'])) OR (OLD.status='delivered' AND NEW.status='completed' AND public.marketplace_access(NEW.buyer_org_id,ARRAY['admin','buyer']));
 IF NOT allowed THEN RAISE EXCEPTION 'Invalid order transition or permission'; END IF;
 END IF;
ELSIF TG_TABLE_NAME='marketplace_tenders' THEN
 IF TG_OP='UPDATE' AND NEW.status<>OLD.status THEN
 allowed=(OLD.status='draft' AND NEW.status='open' AND NEW.deadline>now()) OR (OLD.status='open' AND NEW.status='evaluation' AND NEW.deadline<=now()) OR (OLD.status='evaluation' AND NEW.status='awarded' AND EXISTS(SELECT 1 FROM marketplace_bids WHERE tender_id=NEW.id AND status='awarded')) OR (OLD.status IN('draft','open') AND NEW.status='cancelled');
 IF NOT allowed THEN RAISE EXCEPTION 'Invalid tender transition, deadline or missing award'; END IF;
 END IF;
ELSIF TG_TABLE_NAME='marketplace_bids' THEN
 SELECT * INTO t FROM marketplace_tenders WHERE id=NEW.tender_id FOR UPDATE;
 IF TG_OP='INSERT' AND (NOT FOUND OR t.status<>'open' OR t.deadline<=now() OR t.organization_id=NEW.organization_id OR NEW.score IS NOT NULL OR NEW.status<>'submitted' OR length(NEW.evaluation_notes)>0) THEN RAISE EXCEPTION 'Bid submission unavailable'; END IF;
 IF TG_OP='UPDATE' AND (t.status<>'evaluation' OR NOT public.marketplace_access(t.organization_id,ARRAY['admin','buyer'])) THEN RAISE EXCEPTION 'Tender evaluation is not open'; END IF;
 IF TG_OP='UPDATE' AND OLD.status IN('awarded','rejected') THEN RAISE EXCEPTION 'Final bid is immutable'; END IF;
 IF NEW.status='awarded' AND (NEW.score IS NULL OR length(trim(NEW.evaluation_notes))=0) THEN RAISE EXCEPTION 'Score and evaluation notes required'; END IF;
ELSIF TG_TABLE_NAME='marketplace_payments' THEN
 IF TG_OP='INSERT' THEN
 IF NEW.order_id IS NOT NULL THEN
 SELECT * INTO o FROM marketplace_orders WHERE id=NEW.order_id FOR UPDATE;
 IF NOT FOUND OR o.buyer_org_id<>NEW.buyer_org_id OR o.seller_org_id<>NEW.seller_org_id OR o.currency<>NEW.currency OR o.status='cancelled' OR NEW.amount+COALESCE((SELECT sum(amount) FROM marketplace_payments WHERE order_id=NEW.order_id AND status<>'cancelled'),0)>o.subtotal THEN RAISE EXCEPTION 'Payment does not match outstanding order'; END IF;
 ELSE
 SELECT * INTO e FROM marketplace_engagements WHERE id=NEW.engagement_id FOR UPDATE;
 IF NOT FOUND OR e.requester_org_id<>NEW.buyer_org_id OR e.provider_org_id<>NEW.seller_org_id OR e.currency<>NEW.currency OR e.status IN('cancelled','rejected') OR NEW.amount+COALESCE((SELECT sum(amount) FROM marketplace_payments WHERE engagement_id=NEW.engagement_id AND status<>'cancelled'),0)>e.amount THEN RAISE EXCEPTION 'Payment does not match outstanding engagement'; END IF;
 END IF;
 END IF;
 IF NEW.provider_reference IS NOT NULL THEN RAISE EXCEPTION 'Financial provider not connected'; END IF;
 IF TG_OP='UPDATE' AND NEW.status<>OLD.status AND NOT(OLD.status='pending_provider' AND NEW.status IN('disputed','cancelled')) THEN RAISE EXCEPTION 'Provider confirmation required'; END IF;
ELSIF TG_TABLE_NAME='marketplace_verifications' THEN
 IF TG_OP='INSERT' AND NEW.expiry_date<=current_date THEN RAISE EXCEPTION 'Unexpired documents required'; END IF;
 IF TG_OP='UPDATE' THEN
 IF NEW.status<>OLD.status AND NOT((OLD.status='submitted' AND NEW.status='under_review') OR (OLD.status='under_review' AND NEW.status IN('approved','rejected')) OR (OLD.status='approved' AND NEW.status='expired')) THEN RAISE EXCEPTION 'Invalid verification transition'; END IF;
 IF NEW.status IN('approved','rejected') AND length(trim(NEW.review_notes))=0 THEN RAISE EXCEPTION 'Review notes required'; END IF;
 IF NEW.status='approved' AND NEW.expiry_date<=current_date THEN RAISE EXCEPTION 'Expired documents cannot be approved'; END IF; NEW.reviewed_by=auth.uid();
 END IF;
ELSIF TG_TABLE_NAME='marketplace_shipments' THEN
 IF TG_OP='INSERT' AND NEW.status<>'booked' THEN RAISE EXCEPTION 'Shipments begin booked'; END IF;
 IF TG_OP='UPDATE' AND NEW.status<>OLD.status AND NOT((OLD.status='booked' AND NEW.status='picked_up') OR (OLD.status='picked_up' AND NEW.status='in_transit') OR (OLD.status='in_transit' AND NEW.status IN('delivered','exception')) OR (OLD.status='exception' AND NEW.status='in_transit')) THEN RAISE EXCEPTION 'Invalid shipment transition'; END IF;
 IF NEW.status='delivered' AND length(trim(NEW.proof_of_delivery))=0 THEN RAISE EXCEPTION 'Proof of delivery required'; END IF;
END IF;
RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.marketplace_guard() FROM PUBLIC,anon,authenticated;
CREATE FUNCTION public.marketplace_record_event() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r jsonb:=to_jsonb(NEW); org uuid; other uuid; i record;
BEGIN
org=coalesce((r->>'organization_id')::uuid,(r->>'buyer_org_id')::uuid,(r->>'requester_org_id')::uuid,(r->>'sender_org_id')::uuid); other=coalesce((r->>'seller_org_id')::uuid,(r->>'provider_org_id')::uuid,(r->>'recipient_org_id')::uuid);
IF TG_TABLE_NAME='marketplace_shipments' THEN SELECT seller_org_id,buyer_org_id INTO org,other FROM marketplace_orders WHERE id=NEW.order_id; END IF;
IF org IS NOT NULL THEN
INSERT INTO marketplace_audit(organization_id,actor_id,entity,entity_id,action,details) VALUES(org,auth.uid(),TG_TABLE_NAME,NEW.id,lower(TG_OP),jsonb_build_object('status',r->>'status'));
INSERT INTO marketplace_notifications(organization_id,title,entity_id) VALUES(org,replace(TG_TABLE_NAME,'marketplace_','')||' · '||coalesce(r->>'status','new'),NEW.id);
END IF;
IF other IS NOT NULL AND other IS DISTINCT FROM org THEN INSERT INTO marketplace_audit(organization_id,actor_id,entity,entity_id,action,details) VALUES(other,auth.uid(),TG_TABLE_NAME,NEW.id,lower(TG_OP),jsonb_build_object('status',r->>'status')); INSERT INTO marketplace_notifications(organization_id,title,entity_id) VALUES(other,replace(TG_TABLE_NAME,'marketplace_','')||' · '||coalesce(r->>'status','new'),NEW.id); END IF;
IF TG_TABLE_NAME='marketplace_orders' AND TG_OP='UPDATE' THEN
IF NEW.status='cancelled' AND OLD.status='placed' THEN FOR i IN SELECT * FROM marketplace_order_items WHERE order_id=NEW.id ORDER BY listing_id LOOP UPDATE marketplace_listings SET stock=stock+i.quantity WHERE id=i.listing_id; END LOOP; UPDATE marketplace_payments SET status='cancelled' WHERE order_id=NEW.id AND status='pending_provider'; END IF;
END IF;
RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.marketplace_record_event() FROM PUBLIC,anon,authenticated;
DO $$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['marketplace_orders','marketplace_engagements','marketplace_tenders','marketplace_bids','marketplace_verifications','marketplace_payments','marketplace_shipments'] LOOP EXECUTE format('CREATE TRIGGER marketplace_guard BEFORE INSERT OR UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.marketplace_guard()',t); EXECUTE format('CREATE TRIGGER marketplace_event AFTER INSERT OR UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.marketplace_record_event()',t); END LOOP; END $$;
CREATE TRIGGER marketplace_listing_event AFTER INSERT OR UPDATE ON public.marketplace_listings FOR EACH ROW EXECUTE FUNCTION public.marketplace_record_event(); CREATE TRIGGER marketplace_message_event AFTER INSERT ON public.marketplace_messages FOR EACH ROW EXECUTE FUNCTION public.marketplace_record_event();
CREATE FUNCTION public.marketplace_checkout(_buyer uuid,_address text,_project uuid DEFAULT NULL) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c record; l marketplace_listings; seller uuid; cur text; total numeric:=0; oid uuid;
BEGIN
IF auth.uid() IS NULL OR NOT public.marketplace_access(_buyer,ARRAY['admin','buyer']) THEN RAISE EXCEPTION 'Buyer access required'; END IF;
IF length(trim(_address))=0 THEN RAISE EXCEPTION 'Delivery address required'; END IF;
IF _project IS NOT NULL AND NOT public.is_project_member(auth.uid(),_project) THEN RAISE EXCEPTION 'Project access required'; END IF;
PERFORM 1 FROM marketplace_cart WHERE user_id=auth.uid() AND saved=false ORDER BY listing_id FOR UPDATE;
FOR c IN SELECT * FROM marketplace_cart WHERE user_id=auth.uid() AND saved=false ORDER BY listing_id LOOP
SELECT * INTO l FROM marketplace_listings WHERE id=c.listing_id FOR UPDATE;
IF l.status<>'published' OR l.kind NOT IN('product','material') OR l.stock<c.quantity OR c.quantity<l.minimum_quantity OR l.organization_id=_buyer THEN RAISE EXCEPTION 'Listing unavailable, insufficient stock or minimum quantity not met'; END IF;
IF seller IS NULL THEN seller=l.organization_id; cur=l.currency; END IF;
IF seller<>l.organization_id OR cur<>l.currency THEN RAISE EXCEPTION 'Check out one supplier and currency at a time'; END IF;
total=total+l.price*c.quantity;
END LOOP;
IF seller IS NULL THEN RAISE EXCEPTION 'Cart is empty'; END IF;
INSERT INTO marketplace_orders(buyer_org_id,seller_org_id,project_id,currency,subtotal,delivery_address) VALUES(_buyer,seller,_project,cur,total,_address) RETURNING id INTO oid;
FOR c IN SELECT * FROM marketplace_cart WHERE user_id=auth.uid() AND saved=false LOOP
SELECT * INTO l FROM marketplace_listings WHERE id=c.listing_id;
INSERT INTO marketplace_order_items(order_id,listing_id,title,quantity,unit_price) VALUES(oid,l.id,l.title,c.quantity,l.price);
UPDATE marketplace_listings SET stock=stock-c.quantity WHERE id=l.id;
END LOOP;
DELETE FROM marketplace_cart WHERE user_id=auth.uid() AND saved=false;
RETURN oid;
END $$;
REVOKE EXECUTE ON FUNCTION public.marketplace_checkout(uuid,text,uuid) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.marketplace_checkout(uuid,text,uuid) TO authenticated,service_role;
CREATE FUNCTION public.marketplace_summary(_org uuid) RETURNS jsonb LANGUAGE sql STABLE SET search_path=public AS $$ SELECT jsonb_build_object('published',(SELECT count(*) FROM marketplace_listings WHERE status='published'),'companies',(SELECT count(DISTINCT organization_id) FROM marketplace_listings WHERE status='published'),'equipment',(SELECT count(*) FROM marketplace_listings WHERE kind='equipment' AND status='published'),'orders',(SELECT count(*) FROM marketplace_orders WHERE buyer_org_id=_org OR seller_org_id=_org),'open_tenders',(SELECT count(*) FROM marketplace_tenders WHERE status='open'),'verified',(SELECT count(*) FROM marketplace_verifications WHERE organization_id=_org AND status='approved' AND expiry_date>=current_date),'payments_pending',(SELECT count(*) FROM marketplace_payments WHERE buyer_org_id=_org AND status='pending_provider'),'shipments_active',(SELECT count(*) FROM marketplace_shipments WHERE status NOT IN('delivered','exception')),'order_totals',(SELECT coalesce(jsonb_agg(x),'[]') FROM (SELECT currency,sum(subtotal) amount FROM marketplace_orders WHERE (buyer_org_id=_org OR seller_org_id=_org) AND status<>'cancelled' GROUP BY currency) x)) $$;
REVOKE EXECUTE ON FUNCTION public.marketplace_summary(uuid) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.marketplace_summary(uuid) TO authenticated,service_role;
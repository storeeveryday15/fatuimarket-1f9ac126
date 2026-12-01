ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS supplier_service_id uuid REFERENCES public.supplier_services(id), ADD COLUMN IF NOT EXISTS supplier_inputs jsonb NOT NULL DEFAULT '{}'::jsonb;
CREATE OR REPLACE FUNCTION public.read_supplier_storefront() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
SELECT coalesce(jsonb_agg(jsonb_build_object('id',p.id,'slug',coalesce(p.slug,p.product_code),'name',coalesce(nullif(p.display_name,''),p.name),'product_code',p.product_code,'product_type',p.product_type,'region',p.region,'category',p.category,'icon_url',p.icon_url,'featured',p.featured,'validation_code',p.validation_code,'raw',jsonb_build_object('fields',p.raw->'fields','server',p.raw->'server','check_id_status',p.raw->'check_id_status'),'packages',(select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'service_code',s.service_code,'service_name',s.service_name,'price',s.customer_price_inr,'approved',s.customer_price_approved_at IS NOT NULL,'min_quantity',s.min_quantity,'max_quantity',s.max_quantity,'available',s.available,'validation_code',s.validation_code,'input_fields',s.input_fields,'raw',jsonb_build_object('product_code',s.raw->'product_code')) ORDER BY s.sort_order,s.id),'[]'::jsonb) from public.supplier_services s where s.supplier_product_id=p.id AND s.active)) ORDER BY p.featured DESC,p.name),'[]'::jsonb)
FROM public.supplier_products p WHERE p.supplier_key='flashtopup' AND p.active AND p.enabled AND NOT p.hidden;
$$;
REVOKE ALL ON FUNCTION public.read_supplier_storefront() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.read_supplier_storefront() TO anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.create_supplier_checkout(_user_id uuid,_email text,_service_id uuid,_inputs jsonb,_quantity integer,_key text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE s public.supplier_services; p public.supplier_products; code text;
BEGIN
SELECT order_code INTO code FROM public.orders WHERE user_id=_user_id AND idempotency_key=_key;
IF code IS NOT NULL THEN RETURN code; END IF;
SELECT * INTO s FROM public.supplier_services WHERE id=_service_id FOR SHARE;
SELECT * INTO p FROM public.supplier_products WHERE id=s.supplier_product_id FOR SHARE;
IF s.id IS NULL OR NOT s.active OR NOT s.available OR s.customer_price_inr IS NULL OR s.customer_price_inr<=0 OR s.customer_price_approved_at IS NULL OR NOT p.active OR NOT p.enabled OR p.hidden OR p.supplier_key<>'flashtopup' THEN RAISE EXCEPTION 'This package is unavailable or awaiting price approval'; END IF;
IF _quantity<s.min_quantity OR _quantity>s.max_quantity OR _quantity>100 THEN RAISE EXCEPTION 'Invalid quantity'; END IF;
code := 'FM-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12));
INSERT INTO public.orders(order_code,user_id,customer_email,product_slug,product_name,tier_label,amount_inr,currency,region,payment_method,status,quantity,supplier_service_id,supplier_inputs,game_id,server_id,idempotency_key,expires_at)
VALUES(code,_user_id,_email,coalesce(p.slug,p.product_code),p.name,s.service_name,s.customer_price_inr*_quantity,'INR','IN','upi','pending_payment',_quantity,s.id,_inputs,_inputs->>'user_id',_inputs->>'server_id',_key,now()+interval '11 minutes');
RETURN code;
EXCEPTION WHEN unique_violation THEN SELECT order_code INTO code FROM public.orders WHERE user_id=_user_id AND idempotency_key=_key; IF code IS NULL THEN RAISE; END IF; RETURN code;
END;
$$;
REVOKE ALL ON FUNCTION public.create_supplier_checkout(uuid,text,uuid,jsonb,integer,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.create_supplier_checkout(uuid,text,uuid,jsonb,integer,text) TO service_role;
COMMENT ON COLUMN public.orders.supplier_service_id IS 'Exact supplier package for new storefront orders; legacy catalog_product_id retained for order history';
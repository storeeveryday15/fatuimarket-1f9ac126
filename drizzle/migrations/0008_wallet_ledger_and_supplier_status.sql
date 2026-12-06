ALTER TABLE public.wallet_transactions
  ADD COLUMN IF NOT EXISTS amount_paise bigint,
  ADD COLUMN IF NOT EXISTS idempotency_key text;
UPDATE public.wallet_transactions
SET amount_paise = round(amount_inr * 100)::bigint
WHERE amount_paise IS NULL;
ALTER TABLE public.wallet_transactions
  ALTER COLUMN amount_paise SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS wallet_transactions_idempotency_key_uidx
  ON public.wallet_transactions (idempotency_key)
  WHERE idempotency_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS wallet_transactions_user_created_idx
  ON public.wallet_transactions (user_id, created_at DESC);

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS wallet_balance_paise bigint NOT NULL DEFAULT 0;
UPDATE public.profiles p
SET wallet_balance_paise = COALESCE((
  SELECT sum(w.amount_paise)::bigint
  FROM public.wallet_transactions w
  WHERE w.user_id = p.id
), 0),
wallet_balance = COALESCE((
  SELECT sum(w.amount_paise)::numeric / 100
  FROM public.wallet_transactions w
  WHERE w.user_id = p.id
), 0);
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_wallet_balance_paise_nonnegative
  CHECK (wallet_balance_paise >= 0) NOT VALID;
ALTER TABLE public.profiles
  VALIDATE CONSTRAINT profiles_wallet_balance_paise_nonnegative;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS total_amount_paise bigint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS wallet_used_paise bigint NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS wallet_checkout_applied boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS refund_status text NOT NULL DEFAULT 'none';
UPDATE public.orders
SET total_amount_paise = CASE
      WHEN currency = 'INR' THEN greatest(0, round((COALESCE(amount_inr, 0) + greatest(COALESCE(wallet_used_inr, 0), 0)) * 100)::bigint)
      ELSE 0
    END,
    wallet_used_paise = CASE
      WHEN currency = 'INR' THEN least(
        greatest(0, round((COALESCE(amount_inr, 0) + greatest(COALESCE(wallet_used_inr, 0), 0)) * 100)::bigint),
        greatest(0, round(greatest(COALESCE(wallet_used_inr, 0), 0) * 100)::bigint)
      )
      ELSE 0
    END,
    payment_status = CASE
      WHEN verified_at IS NOT NULL THEN 'verified'
      WHEN status IN ('pending_verification', 'awaiting_verification') THEN 'verification_pending'
      WHEN status = 'pending_payment' THEN 'pending'
      WHEN status = 'expired' THEN 'expired'
      WHEN status = 'duplicate_rrn' THEN 'duplicate_rrn'
      WHEN status = 'rejected' THEN 'rejected'
      ELSE 'unknown'
    END,
    refund_status = CASE
      WHEN status = 'refunded' THEN 'refunded'
      WHEN status = 'refund_pending' THEN 'pending'
      ELSE 'none'
    END;
ALTER TABLE public.orders
  ADD CONSTRAINT orders_total_amount_paise_nonnegative
  CHECK (total_amount_paise >= 0) NOT VALID,
  ADD CONSTRAINT orders_wallet_used_paise_valid
  CHECK (wallet_used_paise >= 0 AND wallet_used_paise <= total_amount_paise) NOT VALID,
  ADD CONSTRAINT orders_payment_status_valid
  CHECK (payment_status IN ('unknown','pending','verification_pending','verified','rejected','duplicate_rrn','expired')) NOT VALID,
  ADD CONSTRAINT orders_refund_status_valid
  CHECK (refund_status IN ('none','partial','pending','refunded')) NOT VALID;
ALTER TABLE public.orders VALIDATE CONSTRAINT orders_total_amount_paise_nonnegative;
ALTER TABLE public.orders VALIDATE CONSTRAINT orders_wallet_used_paise_valid;
ALTER TABLE public.orders VALIDATE CONSTRAINT orders_payment_status_valid;
ALTER TABLE public.orders VALIDATE CONSTRAINT orders_refund_status_valid;

CREATE TABLE public.wallet_refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id),
  customer_id uuid NOT NULL,
  admin_id uuid NOT NULL,
  amount_paise bigint NOT NULL CHECK (amount_paise > 0),
  reason text NOT NULL CHECK (char_length(btrim(reason)) BETWEEN 5 AND 500),
  transaction_id uuid NOT NULL UNIQUE REFERENCES public.wallet_transactions(id),
  request_key uuid NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.wallet_refunds TO authenticated;
GRANT ALL ON public.wallet_refunds TO service_role;
ALTER TABLE public.wallet_refunds ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read wallet refund records"
  ON public.wallet_refunds FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX wallet_refunds_order_created_idx
  ON public.wallet_refunds (order_id, created_at DESC);
CREATE INDEX wallet_refunds_customer_created_idx
  ON public.wallet_refunds (customer_id, created_at DESC);

COMMENT ON COLUMN public.wallet_transactions.amount_paise IS 'Authoritative signed integer-paise ledger amount; amount_inr remains for compatibility and display.';
COMMENT ON COLUMN public.profiles.wallet_balance_paise IS 'Cached display value only; wallet_transactions.amount_paise is the balance source of truth.';
COMMENT ON COLUMN public.orders.total_amount_paise IS 'Full order amount in integer paise before wallet contribution.';
COMMENT ON COLUMN public.orders.wallet_used_paise IS 'Wallet contribution in integer paise; amount_inr remains the outstanding UPI amount for new wallet checkouts.';

CREATE OR REPLACE FUNCTION public.get_my_wallet_balance_paise()
RETURNS bigint
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
  SELECT COALESCE(sum(w.amount_paise), 0)::bigint
  FROM public.wallet_transactions w
  WHERE w.user_id = (select auth.uid())
$function$;
REVOKE ALL ON FUNCTION public.get_my_wallet_balance_paise() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_wallet_balance_paise() TO authenticated;

CREATE OR REPLACE FUNCTION public.apply_wallet_to_supplier_order(_order_code text, _use_wallet boolean)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  o public.orders%ROWTYPE;
  v_balance bigint;
  v_spend bigint;
  v_due bigint;
  v_tx_id uuid;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  SELECT * INTO o
  FROM public.orders
  WHERE order_code = btrim(_order_code) AND user_id = v_user_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = v_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Wallet not found'; END IF;
  SELECT COALESCE(sum(w.amount_paise), 0)::bigint INTO v_balance
  FROM public.wallet_transactions w WHERE w.user_id = v_user_id;
  IF v_balance < 0 THEN RAISE EXCEPTION 'Wallet ledger requires review'; END IF;

  IF o.wallet_checkout_applied THEN
    RETURN jsonb_build_object(
      'result', 'already_applied',
      'wallet_used_paise', o.wallet_used_paise,
      'amount_due_paise', greatest(0, o.total_amount_paise - o.wallet_used_paise),
      'wallet_balance_paise', v_balance,
      'wallet_only', o.payment_method = 'wallet'
    );
  END IF;
  IF o.supplier_service_id IS NULL OR o.status <> 'pending_payment' OR o.payment_status <> 'pending'
     OR o.utr IS NOT NULL OR o.expires_at <= now() THEN
    RAISE EXCEPTION 'This order is not available for wallet checkout';
  END IF;

  v_spend := CASE WHEN COALESCE(_use_wallet, false) THEN least(v_balance, o.total_amount_paise) ELSE 0 END;
  v_due := o.total_amount_paise - v_spend;
  IF v_spend > 0 THEN
    INSERT INTO public.wallet_transactions(user_id, order_id, type, amount_inr, amount_paise, description, idempotency_key)
    VALUES(v_user_id, o.id, 'spend', -(v_spend::numeric / 100), -v_spend,
           'Wallet checkout for ' || o.order_code, 'order:' || o.id::text || ':wallet-spend')
    ON CONFLICT (idempotency_key) WHERE idempotency_key IS NOT NULL DO NOTHING
    RETURNING id INTO v_tx_id;
    IF v_tx_id IS NULL THEN RAISE EXCEPTION 'Wallet checkout was already applied'; END IF;
  END IF;

  PERFORM set_config('app.internal_wallet', 'on', true);
  UPDATE public.profiles
  SET wallet_balance_paise = v_balance - v_spend,
      wallet_balance = (v_balance - v_spend)::numeric / 100
  WHERE id = v_user_id;
  PERFORM set_config('app.internal_wallet', 'off', true);

  UPDATE public.orders
  SET amount_inr = v_due::numeric / 100,
      wallet_used_inr = v_spend::numeric / 100,
      wallet_used_paise = v_spend,
      wallet_checkout_applied = true,
      payment_method = CASE WHEN v_spend = 0 THEN 'upi' WHEN v_due = 0 THEN 'wallet' ELSE 'wallet+upi' END,
      payment_status = CASE WHEN v_due = 0 THEN 'verified' ELSE 'pending' END,
      status = CASE WHEN v_due = 0 THEN 'paid' ELSE 'pending_payment' END,
      verified_at = CASE WHEN v_due = 0 THEN COALESCE(verified_at, now()) ELSE NULL END,
      updated_at = now()
  WHERE id = o.id;

  RETURN jsonb_build_object(
    'result', 'applied',
    'wallet_used_paise', v_spend,
    'amount_due_paise', v_due,
    'wallet_balance_paise', v_balance - v_spend,
    'wallet_only', v_due = 0
  );
END;
$function$;
REVOKE ALL ON FUNCTION public.apply_wallet_to_supplier_order(text, boolean) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.apply_wallet_to_supplier_order(text, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_refund_order_to_wallet(
  _order_code text,
  _amount_paise bigint,
  _reason text,
  _request_key uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_admin_id uuid := auth.uid();
  o public.orders%ROWTYPE;
  prior public.wallet_refunds%ROWTYPE;
  v_paid bigint;
  v_refunded bigint;
  v_remaining bigint;
  v_balance bigint;
  v_tx_id uuid;
  v_refund_id uuid;
BEGIN
  IF v_admin_id IS NULL OR NOT public.has_role(v_admin_id, 'admin') THEN RAISE EXCEPTION 'Admin only'; END IF;
  IF _amount_paise IS NULL OR _amount_paise <= 0 OR _request_key IS NULL
     OR _reason IS NULL OR char_length(btrim(_reason)) NOT BETWEEN 5 AND 500 THEN
    RAISE EXCEPTION 'Invalid refund request';
  END IF;
  SELECT * INTO o FROM public.orders WHERE order_code = btrim(_order_code) FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;
  SELECT * INTO prior FROM public.wallet_refunds WHERE request_key = _request_key;
  IF FOUND THEN
    IF prior.order_id <> o.id OR prior.customer_id <> o.user_id OR prior.amount_paise <> _amount_paise THEN
      RAISE EXCEPTION 'Refund request key was already used for a different request';
    END IF;
    SELECT COALESCE(sum(w.amount_paise), 0)::bigint INTO v_balance
    FROM public.wallet_transactions w WHERE w.user_id = prior.customer_id;
    RETURN jsonb_build_object('result','already_refunded','refund_id',prior.id,'transaction_id',prior.transaction_id,
      'customer_id',prior.customer_id,'amount_paise',prior.amount_paise,'wallet_balance_paise',v_balance);
  END IF;
  IF o.user_id IS NULL THEN RAISE EXCEPTION 'This order has no customer wallet'; END IF;
  IF o.payment_status <> 'verified' OR o.verified_at IS NULL THEN RAISE EXCEPTION 'Payment is not verified'; END IF;
  v_paid := o.total_amount_paise;
  IF v_paid <= 0 THEN RAISE EXCEPTION 'No verified INR amount is available to refund'; END IF;
  PERFORM 1 FROM public.profiles WHERE id = o.user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Customer wallet not found'; END IF;
  SELECT COALESCE(sum(r.amount_paise), 0)::bigint INTO v_refunded
  FROM public.wallet_refunds r WHERE r.order_id = o.id;
  v_remaining := v_paid - v_refunded;
  IF o.refund_status = 'refunded' THEN v_remaining := 0; END IF;
  IF _amount_paise > v_remaining THEN RAISE EXCEPTION 'Refund exceeds the remaining amount paid'; END IF;
  SELECT COALESCE(sum(w.amount_paise), 0)::bigint INTO v_balance
  FROM public.wallet_transactions w WHERE w.user_id = o.user_id;
  IF v_balance < 0 THEN RAISE EXCEPTION 'Wallet ledger requires review'; END IF;

  INSERT INTO public.wallet_transactions(user_id, order_id, type, amount_inr, amount_paise, description, idempotency_key)
  VALUES(o.user_id, o.id, 'refund', _amount_paise::numeric / 100, _amount_paise,
         'Refund for ' || o.order_code || ': ' || btrim(_reason), 'refund:' || _request_key::text)
  RETURNING id INTO v_tx_id;
  v_balance := v_balance + _amount_paise;
  PERFORM set_config('app.internal_wallet', 'on', true);
  UPDATE public.profiles
  SET wallet_balance_paise = v_balance, wallet_balance = v_balance::numeric / 100
  WHERE id = o.user_id;
  PERFORM set_config('app.internal_wallet', 'off', true);

  INSERT INTO public.wallet_refunds(order_id, customer_id, admin_id, amount_paise, reason, transaction_id, request_key)
  VALUES(o.id, o.user_id, v_admin_id, _amount_paise, btrim(_reason), v_tx_id, _request_key)
  RETURNING id INTO v_refund_id;
  v_refunded := v_refunded + _amount_paise;
  v_remaining := v_paid - v_refunded;
  UPDATE public.orders
  SET refund_status = CASE WHEN v_remaining = 0 THEN 'refunded' ELSE 'partial' END,
      updated_at = now()
  WHERE id = o.id;

  RETURN jsonb_build_object('result','credited','refund_id',v_refund_id,'transaction_id',v_tx_id,
    'customer_id',o.user_id,'amount_paise',_amount_paise,'amount_refunded_paise',v_refunded,
    'remaining_refundable_paise',v_remaining,'wallet_balance_paise',v_balance);
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_refund_order_to_wallet(text, bigint, text, uuid) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.admin_refund_order_to_wallet(text, bigint, text, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.sync_supplier_order_status(
  p_supplier_order_row_id uuid,
  p_supplier_key text,
  p_supplier_status text,
  p_external_order_id text,
  p_raw_response jsonb,
  p_delivered_payload jsonb,
  p_delivery_details text,
  p_error_message text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  s public.supplier_orders%ROWTYPE;
  o public.orders%ROWTYPE;
  v_status text := p_supplier_status;
  v_order_status text;
BEGIN
  IF p_supplier_status NOT IN ('pending','processing','completed','failed') THEN RAISE EXCEPTION 'Invalid supplier status'; END IF;
  SELECT * INTO s FROM public.supplier_orders
  WHERE id = p_supplier_order_row_id AND supplier_key = p_supplier_key
  FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('result','unmatched'); END IF;
  SELECT * INTO o FROM public.orders WHERE id = s.order_id FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('result','order_not_found'); END IF;
  IF o.payment_status <> 'verified' AND o.verified_at IS NULL THEN
    RETURN jsonb_build_object('result','payment_not_verified');
  END IF;
  IF s.status = 'completed' OR o.status = 'completed' THEN
    IF p_supplier_status <> 'completed' THEN v_status := 'completed'; END IF;
  ELSIF s.status = 'failed' AND p_supplier_status IN ('pending','processing') THEN
    v_status := 'failed';
  END IF;

  UPDATE public.supplier_orders
  SET status = v_status,
      supplier_order_id = COALESCE(NULLIF(p_external_order_id, ''), supplier_order_id),
      last_response = COALESCE(p_raw_response, '{}'::jsonb),
      delivered_payload = CASE WHEN v_status = 'completed' AND p_delivered_payload IS NOT NULL THEN p_delivered_payload ELSE delivered_payload END,
      error_message = CASE WHEN v_status = 'failed' THEN COALESCE(NULLIF(p_error_message, ''), 'Supplier reported a delivery failure') ELSE NULL END,
      updated_at = now()
  WHERE id = s.id;

  v_order_status := CASE v_status
    WHEN 'completed' THEN 'completed'
    WHEN 'failed' THEN 'delivery_failed'
    ELSE 'processing'
  END;
  IF o.status IN ('refund_pending','refunded') THEN v_order_status := o.status; END IF;
  IF o.status = 'completed' THEN v_order_status := 'completed'; END IF;
  IF o.status = 'delivery_failed' AND v_status <> 'completed' THEN v_order_status := 'delivery_failed'; END IF;

  UPDATE public.orders
  SET supplier_status = v_status,
      supplier_order_id = COALESCE(NULLIF(p_external_order_id, ''), supplier_order_id),
      status = v_order_status,
      completed_at = CASE WHEN v_status = 'completed' THEN COALESCE(completed_at, now()) ELSE completed_at END,
      delivery_details = CASE WHEN v_status = 'completed' AND p_delivery_details IS NOT NULL THEN p_delivery_details ELSE delivery_details END,
      updated_at = now()
  WHERE id = o.id;
  RETURN jsonb_build_object('result','updated','supplier_status',v_status,'order_status',v_order_status);
END;
$function$;
REVOKE ALL ON FUNCTION public.sync_supplier_order_status(uuid, text, text, text, jsonb, jsonb, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sync_supplier_order_status(uuid, text, text, text, jsonb, jsonb, text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.create_supplier_checkout(_user_id uuid, _email text, _service_id uuid, _inputs jsonb, _quantity integer, _key text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  s public.supplier_services;
  p public.supplier_products;
  code text;
  v_unit_paise bigint;
  v_total_paise bigint;
BEGIN
  SELECT order_code INTO code FROM public.orders WHERE user_id = _user_id AND idempotency_key = _key;
  IF code IS NOT NULL THEN RETURN code; END IF;
  SELECT * INTO s FROM public.supplier_services WHERE id = _service_id FOR SHARE;
  SELECT * INTO p FROM public.supplier_products WHERE id = s.supplier_product_id FOR SHARE;
  IF s.id IS NULL OR NOT s.active OR NOT s.available OR s.customer_price_inr IS NULL OR s.customer_price_inr <= 0
     OR s.customer_price_approved_at IS NULL OR NOT p.active OR NOT p.enabled OR p.hidden OR p.supplier_key <> 'flashtopup' THEN
    RAISE EXCEPTION 'This package is unavailable or awaiting price approval';
  END IF;
  IF _quantity < s.min_quantity OR _quantity > s.max_quantity OR _quantity > 100 THEN RAISE EXCEPTION 'Invalid quantity'; END IF;
  v_unit_paise := round(s.customer_price_inr * 100)::bigint;
  IF v_unit_paise <= 0 THEN RAISE EXCEPTION 'Invalid package price'; END IF;
  v_total_paise := v_unit_paise * _quantity;
  code := 'FM-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
  INSERT INTO public.orders(order_code,user_id,customer_email,product_slug,product_name,tier_label,amount_inr,currency,region,payment_method,status,quantity,supplier_service_id,supplier_inputs,game_id,server_id,idempotency_key,expires_at,total_amount_paise,wallet_used_paise,wallet_checkout_applied,payment_status,refund_status)
  VALUES(code,_user_id,_email,coalesce(p.slug,p.product_code),p.name,s.service_name,v_total_paise::numeric/100,'INR','IN','upi','pending_payment',_quantity,s.id,_inputs,_inputs->>'user_id',_inputs->>'server_id',_key,now()+interval '11 minutes',v_total_paise,0,false,'pending','none');
  RETURN code;
EXCEPTION WHEN unique_violation THEN
  SELECT order_code INTO code FROM public.orders WHERE user_id = _user_id AND idempotency_key = _key;
  IF code IS NULL THEN RAISE; END IF;
  RETURN code;
END;
$function$;
REVOKE ALL ON FUNCTION public.create_supplier_checkout(uuid, text, uuid, jsonb, integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_supplier_checkout(uuid, text, uuid, jsonb, integer, text) TO service_role;

CREATE OR REPLACE FUNCTION public.sync_order_payment_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
BEGIN
  IF NEW.verified_at IS NOT NULL THEN
    NEW.payment_status := 'verified';
  ELSIF NEW.payment_status = 'verified' THEN
    NEW.payment_status := 'verified';
  ELSIF NEW.status IN ('pending_verification','awaiting_verification') THEN
    NEW.payment_status := 'verification_pending';
  ELSIF NEW.status = 'pending_payment' AND NEW.payment_status NOT IN ('unknown','pending') THEN
    NEW.payment_status := 'pending';
  ELSIF NEW.status = 'expired' AND NEW.payment_status NOT IN ('verified','duplicate_rrn') THEN
    NEW.payment_status := 'expired';
  ELSIF NEW.status = 'duplicate_rrn' THEN
    NEW.payment_status := 'duplicate_rrn';
  ELSIF NEW.status = 'rejected' THEN
    NEW.payment_status := 'rejected';
  END IF;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER trg_orders_payment_status
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.sync_order_payment_status();

CREATE OR REPLACE FUNCTION public.orders_guard_customer_updates()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE is_admin boolean;
BEGIN
  is_admin := public.has_role(auth.uid(), 'admin');
  IF is_admin OR auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.order_code IS DISTINCT FROM OLD.order_code
     OR NEW.product_slug IS DISTINCT FROM OLD.product_slug
     OR NEW.product_name IS DISTINCT FROM OLD.product_name
     OR NEW.tier_label IS DISTINCT FROM OLD.tier_label
     OR NEW.amount_inr IS DISTINCT FROM OLD.amount_inr
     OR NEW.amount_usd IS DISTINCT FROM OLD.amount_usd
     OR NEW.currency IS DISTINCT FROM OLD.currency
     OR NEW.discount_inr IS DISTINCT FROM OLD.discount_inr
     OR NEW.wallet_used_inr IS DISTINCT FROM OLD.wallet_used_inr
     OR NEW.wallet_used_paise IS DISTINCT FROM OLD.wallet_used_paise
     OR NEW.total_amount_paise IS DISTINCT FROM OLD.total_amount_paise
     OR NEW.wallet_checkout_applied IS DISTINCT FROM OLD.wallet_checkout_applied
     OR NEW.payment_status IS DISTINCT FROM OLD.payment_status
     OR NEW.refund_status IS DISTINCT FROM OLD.refund_status
     OR NEW.cashback_inr IS DISTINCT FROM OLD.cashback_inr
     OR NEW.cashback_credited IS DISTINCT FROM OLD.cashback_credited
     OR NEW.admin_notes IS DISTINCT FROM OLD.admin_notes
     OR NEW.reason IS DISTINCT FROM OLD.reason
     OR NEW.completed_at IS DISTINCT FROM OLD.completed_at
     OR NEW.rejected_at IS DISTINCT FROM OLD.rejected_at
     OR NEW.processing_at IS DISTINCT FROM OLD.processing_at
     OR NEW.failed_at IS DISTINCT FROM OLD.failed_at
     OR NEW.expired_at IS DISTINCT FROM OLD.expired_at
     OR NEW.expires_at IS DISTINCT FROM OLD.expires_at
     OR NEW.verified_at IS DISTINCT FROM OLD.verified_at
     OR NEW.needs_review IS DISTINCT FROM OLD.needs_review
     OR NEW.idempotency_key IS DISTINCT FROM OLD.idempotency_key
     OR NEW.coupon_code IS DISTINCT FROM OLD.coupon_code
     OR NEW.server_region IS DISTINCT FROM OLD.server_region
     OR NEW.quantity IS DISTINCT FROM OLD.quantity
     OR NEW.catalog_product_id IS DISTINCT FROM OLD.catalog_product_id
     OR NEW.supplier_status IS DISTINCT FROM OLD.supplier_status
     OR NEW.supplier_order_id IS DISTINCT FROM OLD.supplier_order_id
     OR NEW.delivery_details IS DISTINCT FROM OLD.delivery_details
     OR NEW.payment_method IS DISTINCT FROM OLD.payment_method
     OR NEW.utr IS DISTINCT FROM OLD.utr
     OR NEW.utr_submitted_at IS DISTINCT FROM OLD.utr_submitted_at
     OR NEW.screenshot_url IS DISTINCT FROM OLD.screenshot_url
     OR NEW.stock_deducted IS DISTINCT FROM OLD.stock_deducted
  THEN RAISE EXCEPTION 'Not allowed to modify protected order fields'; END IF;
  IF NEW.status IS DISTINCT FROM OLD.status THEN RAISE EXCEPTION 'Order status is controlled by payment verification'; END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.profiles_guard_customer_updates()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN RETURN NEW; END IF;
  IF coalesce(current_setting('app.internal_wallet', true), '') = 'on' THEN
    IF NEW.id IS DISTINCT FROM OLD.id OR NEW.email IS DISTINCT FROM OLD.email THEN
      RAISE EXCEPTION 'Not allowed to modify protected profile fields';
    END IF;
    RETURN NEW;
  END IF;
  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.email IS DISTINCT FROM OLD.email
     OR NEW.wallet_balance IS DISTINCT FROM OLD.wallet_balance
     OR NEW.wallet_balance_paise IS DISTINCT FROM OLD.wallet_balance_paise
     OR NEW.has_used_welcome_offer IS DISTINCT FROM OLD.has_used_welcome_offer
  THEN RAISE EXCEPTION 'Not allowed to modify protected profile fields'; END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.orders_on_complete()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  cb numeric;
  cb_paise bigint;
  v_balance bigint;
  v_tx_id uuid;
BEGIN
  IF NEW.status IN ('completed','delivered')
     AND (OLD.status IS DISTINCT FROM NEW.status)
     AND NOT COALESCE(NEW.cashback_credited, false)
     AND NEW.user_id IS NOT NULL
     AND NEW.currency = 'INR' THEN
    cb := public.compute_cashback_inr(COALESCE(NEW.amount_inr, 0));
    cb_paise := greatest(0, round(cb * 100)::bigint);
    NEW.cashback_inr := cb_paise::numeric / 100;
    NEW.cashback_credited := true;
    IF NEW.completed_at IS NULL THEN NEW.completed_at := now(); END IF;
    PERFORM 1 FROM public.profiles WHERE id = NEW.user_id FOR UPDATE;
    IF NOT EXISTS (SELECT 1 FROM public.wallet_transactions w WHERE w.order_id = NEW.id AND w.type = 'cashback') AND cb_paise > 0 THEN
      INSERT INTO public.wallet_transactions(user_id,order_id,type,amount_inr,amount_paise,description,idempotency_key)
      VALUES(NEW.user_id,NEW.id,'cashback',cb_paise::numeric/100,cb_paise,'Cashback for '||NEW.order_code,'order:'||NEW.id::text||':cashback')
      ON CONFLICT (idempotency_key) WHERE idempotency_key IS NOT NULL DO NOTHING
      RETURNING id INTO v_tx_id;
    END IF;
    SELECT COALESCE(sum(w.amount_paise),0)::bigint INTO v_balance
    FROM public.wallet_transactions w WHERE w.user_id = NEW.user_id;
    PERFORM set_config('app.internal_wallet','on',true);
    UPDATE public.profiles
    SET wallet_balance_paise = v_balance,
        wallet_balance = v_balance::numeric/100,
        has_used_welcome_offer = true
    WHERE id = NEW.user_id;
    PERFORM set_config('app.internal_wallet','off',true);
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.orders_refund_wallet()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_balance bigint;
  v_tx_id uuid;
BEGIN
  IF NEW.user_id IS NULL OR COALESCE(NEW.wallet_used_paise,0) <= 0 THEN RETURN NEW; END IF;
  IF NEW.status = 'expired' AND OLD.status IS DISTINCT FROM NEW.status
     AND COALESCE(NEW.payment_status,'unknown') <> 'verified' AND NEW.utr IS NULL THEN
    PERFORM 1 FROM public.profiles WHERE id = NEW.user_id FOR UPDATE;
    INSERT INTO public.wallet_transactions(user_id,order_id,type,amount_inr,amount_paise,description,idempotency_key)
    VALUES(NEW.user_id,NEW.id,'release',NEW.wallet_used_paise::numeric/100,NEW.wallet_used_paise,
      'Wallet returned for expired order '||NEW.order_code,'order:'||NEW.id::text||':wallet-release')
    ON CONFLICT (idempotency_key) WHERE idempotency_key IS NOT NULL DO NOTHING
    RETURNING id INTO v_tx_id;
    IF v_tx_id IS NOT NULL THEN
      SELECT COALESCE(sum(w.amount_paise),0)::bigint INTO v_balance
      FROM public.wallet_transactions w WHERE w.user_id = NEW.user_id;
      PERFORM set_config('app.internal_wallet','on',true);
      UPDATE public.profiles SET wallet_balance_paise=v_balance,wallet_balance=v_balance::numeric/100 WHERE id=NEW.user_id;
      PERFORM set_config('app.internal_wallet','off',true);
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.credit_wallet_topup(_user_id uuid, _amount numeric, _ref text)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  inserted integer := 0;
  bal numeric;
  amount_paise bigint;
  balance_paise bigint;
BEGIN
  amount_paise := round(COALESCE(_amount,0) * 100)::bigint;
  IF _user_id IS NULL OR amount_paise <= 0 OR amount_paise > 10000000 OR _ref IS NULL THEN
    RAISE EXCEPTION 'Invalid top-up';
  END IF;
  PERFORM 1 FROM public.profiles WHERE id = _user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Wallet not found'; END IF;
  INSERT INTO public.wallet_transactions(user_id,type,amount_inr,amount_paise,description,idempotency_key)
  VALUES(_user_id,'topup',amount_paise::numeric/100,amount_paise,_ref,'legacy-topup:'||md5(_ref))
  ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS inserted = ROW_COUNT;
  IF inserted > 0 THEN
    SELECT COALESCE(sum(w.amount_paise),0)::bigint INTO balance_paise
    FROM public.wallet_transactions w WHERE w.user_id = _user_id;
    PERFORM set_config('app.internal_wallet','on',true);
    UPDATE public.profiles SET wallet_balance_paise=balance_paise,wallet_balance=balance_paise::numeric/100 WHERE id=_user_id;
    PERFORM set_config('app.internal_wallet','off',true);
  END IF;
  SELECT COALESCE(wallet_balance,0) INTO bal FROM public.profiles WHERE id=_user_id;
  RETURN COALESCE(bal,0);
END;
$function$;

CREATE OR REPLACE FUNCTION public.finalize_fatui_wallet_topup(_topup_code text, _rrn text, _amount numeric, _event_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  t public.wallet_topups%ROWTYPE;
  normalized text := lower(btrim(coalesce(_rrn,'')));
  new_balance numeric;
  balance_paise bigint;
  amount_paise bigint;
  tx_id uuid;
BEGIN
  IF normalized = '' OR _event_id IS NULL OR btrim(_event_id) = '' THEN RAISE EXCEPTION 'Missing payment reference'; END IF;
  SELECT * INTO t FROM public.wallet_topups WHERE topup_code = _topup_code FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('result','not_found'); END IF;
  IF t.status = 'paid' THEN RETURN jsonb_build_object('result','already_paid','target_id',t.id); END IF;
  IF t.status NOT IN ('pending_payment','pending_verification') THEN RETURN jsonb_build_object('result','closed','target_id',t.id); END IF;
  IF t.utr IS NULL OR lower(btrim(t.utr)) <> normalized THEN
    UPDATE public.wallet_topups SET status='rejected', needs_review=true, reason='Bank reference does not match the submitted UTR' WHERE id=t.id;
    RETURN jsonb_build_object('result','rrn_mismatch','target_id',t.id);
  END IF;
  amount_paise := round(t.amount_inr * 100)::bigint;
  IF _amount IS NULL OR round(_amount * 100)::bigint <> amount_paise THEN
    UPDATE public.wallet_topups SET status='rejected', needs_review=true, reason='Paid amount does not match the wallet top-up amount' WHERE id=t.id;
    RETURN jsonb_build_object('result','amount_mismatch','target_id',t.id);
  END IF;
  BEGIN
    INSERT INTO public.consumed_payment_rrns(rrn_normalized,payment_target,target_id,amount_inr,event_id)
    VALUES(normalized,'wallet_topup',t.id,t.amount_inr,_event_id);
  EXCEPTION WHEN unique_violation THEN
    UPDATE public.wallet_topups SET status='duplicate_rrn', needs_review=true, reason='This payment reference was already used' WHERE id=t.id;
    RETURN jsonb_build_object('result','duplicate_rrn','target_id',t.id);
  END;
  PERFORM 1 FROM public.profiles WHERE id=t.user_id FOR UPDATE;
  INSERT INTO public.wallet_transactions(user_id,type,amount_inr,amount_paise,description,idempotency_key)
  VALUES(t.user_id,'topup',amount_paise::numeric/100,amount_paise,'Fatui Pay '||normalized,'wallet-topup:'||t.id::text)
  ON CONFLICT DO NOTHING
  RETURNING id INTO tx_id;
  IF tx_id IS NULL THEN RETURN jsonb_build_object('result','already_paid','target_id',t.id); END IF;
  SELECT COALESCE(sum(w.amount_paise),0)::bigint INTO balance_paise
  FROM public.wallet_transactions w WHERE w.user_id=t.user_id;
  PERFORM set_config('app.internal_wallet','on',true);
  UPDATE public.profiles SET wallet_balance_paise=balance_paise,wallet_balance=balance_paise::numeric/100 WHERE id=t.user_id RETURNING wallet_balance INTO new_balance;
  PERFORM set_config('app.internal_wallet','off',true);
  UPDATE public.wallet_topups SET status='paid',verified_at=now(),credited_at=now(),needs_review=false,reason=NULL WHERE id=t.id;
  RETURN jsonb_build_object('result','credited','target_id',t.id,'balance',COALESCE(new_balance,0));
END;
$function$;

DROP TRIGGER IF EXISTS trg_orders_verified_completion ON public.orders;
CREATE OR REPLACE FUNCTION public.guard_supplier_confirmed_completion()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
BEGIN
  IF NEW.status = 'completed' AND OLD.status IS DISTINCT FROM NEW.status
     AND (NEW.supplier_status <> 'completed' OR (NEW.payment_status <> 'verified' AND NEW.verified_at IS NULL)) THEN
    RAISE EXCEPTION 'Order completion requires verified payment and supplier confirmation';
  END IF;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER trg_orders_verified_completion
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.guard_supplier_confirmed_completion();
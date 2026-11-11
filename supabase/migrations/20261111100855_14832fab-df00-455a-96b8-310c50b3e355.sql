ALTER TABLE public.customer_orders DROP CONSTRAINT customer_orders_payment_method_check;
ALTER TABLE public.customer_orders ADD CONSTRAINT customer_orders_payment_method_check CHECK (payment_method IN ('cash_on_delivery', 'bank_transfer_on_delivery'));
ALTER TABLE public.customer_subscriptions DROP CONSTRAINT customer_subscriptions_payment_method_check;
ALTER TABLE public.customer_subscriptions ADD CONSTRAINT customer_subscriptions_payment_method_check CHECK (payment_method IN ('cash_on_delivery', 'bank_transfer_on_delivery'));

CREATE OR REPLACE FUNCTION public.create_customer_order_with_payment(
  p_delivery_name text,
  p_delivery_phone text,
  p_delivery_location text,
  p_items jsonb,
  p_payment_method text
) RETURNS uuid
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_order_id uuid;
  v_item jsonb;
  v_product text;
  v_quantity integer;
  v_price_min integer;
  v_price_max integer;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in is required.'; END IF;
  IF p_payment_method NOT IN ('cash_on_delivery', 'bank_transfer_on_delivery') THEN RAISE EXCEPTION 'Choose a valid payment method.'; END IF;
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN RAISE EXCEPTION 'Add at least one item.'; END IF;
  IF char_length(trim(coalesce(p_delivery_name, ''))) NOT BETWEEN 1 AND 160 THEN RAISE EXCEPTION 'Enter a valid delivery name.'; END IF;
  IF coalesce(p_delivery_phone, '') !~ '^\+?[0-9]{7,15}$' THEN RAISE EXCEPTION 'Enter a valid phone number.'; END IF;
  IF char_length(trim(coalesce(p_delivery_location, ''))) NOT BETWEEN 5 AND 500 THEN RAISE EXCEPTION 'Enter a delivery location.'; END IF;

  INSERT INTO public.customer_orders (user_id, delivery_name, delivery_phone, delivery_location, payment_method)
  VALUES (auth.uid(), trim(p_delivery_name), p_delivery_phone, trim(p_delivery_location), p_payment_method)
  RETURNING id INTO v_order_id;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items) AS value LOOP
    v_product := v_item ->> 'product_id';
    v_quantity := (v_item ->> 'quantity')::integer;
    IF v_quantity IS NULL OR v_quantity < 1 THEN RAISE EXCEPTION 'Item quantities must be positive.'; END IF;
    CASE v_product
      WHEN 'pea_shake' THEN v_price_min := 500; v_price_max := 500;
      WHEN 'pea_creatine_shake' THEN v_price_min := 570; v_price_max := 570;
      WHEN 'shaker_bottle' THEN v_price_min := 600; v_price_max := 800;
      ELSE RAISE EXCEPTION 'Unknown product.';
    END CASE;
    INSERT INTO public.customer_order_items (order_id, product_id, quantity, unit_price_min, unit_price_max)
    VALUES (v_order_id, v_product, v_quantity, v_price_min, v_price_max);
  END LOOP;
  RETURN v_order_id;
END;
$$;
REVOKE ALL ON FUNCTION public.create_customer_order_with_payment(text, text, text, jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_customer_order_with_payment(text, text, text, jsonb, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.request_customer_subscription_with_payment(
  p_plan_type text,
  p_bottles_per_month integer,
  p_delivery_name text,
  p_delivery_phone text,
  p_delivery_location text,
  p_payment_method text
) RETURNS uuid
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_subscription_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in is required.'; END IF;
  IF p_payment_method NOT IN ('cash_on_delivery', 'bank_transfer_on_delivery') THEN RAISE EXCEPTION 'Choose a valid payment method.'; END IF;
  IF p_plan_type NOT IN ('three_per_week', 'five_per_week', 'custom') THEN RAISE EXCEPTION 'Choose a valid monthly plan.'; END IF;
  IF (p_plan_type = 'three_per_week' AND p_bottles_per_month <> 12) OR (p_plan_type = 'five_per_week' AND p_bottles_per_month <> 20) OR (p_plan_type = 'custom' AND p_bottles_per_month < 1) THEN RAISE EXCEPTION 'The quantity does not match the selected plan.'; END IF;
  IF char_length(trim(coalesce(p_delivery_name, ''))) NOT BETWEEN 1 AND 160 THEN RAISE EXCEPTION 'Enter a valid delivery name.'; END IF;
  IF coalesce(p_delivery_phone, '') !~ '^\+?[0-9]{7,15}$' THEN RAISE EXCEPTION 'Enter a valid phone number.'; END IF;
  IF char_length(trim(coalesce(p_delivery_location, ''))) NOT BETWEEN 5 AND 500 THEN RAISE EXCEPTION 'Enter a delivery location.'; END IF;

  INSERT INTO public.customer_subscriptions (user_id, plan_type, bottles_per_month, unit_price, delivery_name, delivery_phone, delivery_location, payment_method)
  VALUES (auth.uid(), p_plan_type, p_bottles_per_month, 450, trim(p_delivery_name), p_delivery_phone, trim(p_delivery_location), p_payment_method)
  RETURNING id INTO v_subscription_id;
  RETURN v_subscription_id;
END;
$$;
REVOKE ALL ON FUNCTION public.request_customer_subscription_with_payment(text, integer, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.request_customer_subscription_with_payment(text, integer, text, text, text, text) TO authenticated;
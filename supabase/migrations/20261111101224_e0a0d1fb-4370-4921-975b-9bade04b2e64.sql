ALTER TABLE public.customer_subscriptions
  ADD COLUMN product_id text NOT NULL DEFAULT 'pea_shake';
ALTER TABLE public.customer_subscriptions
  ADD CONSTRAINT customer_subscriptions_product_id_check CHECK (product_id IN ('pea_shake', 'pea_creatine_shake'));

CREATE OR REPLACE FUNCTION public.request_customer_subscription_with_payment(
  p_plan_type text,
  p_bottles_per_month integer,
  p_delivery_name text,
  p_delivery_phone text,
  p_delivery_location text,
  p_payment_method text,
  p_product_id text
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
  IF p_product_id NOT IN ('pea_shake', 'pea_creatine_shake') THEN RAISE EXCEPTION 'Choose a valid shake.'; END IF;
  IF p_plan_type NOT IN ('three_per_week', 'five_per_week', 'custom') THEN RAISE EXCEPTION 'Choose a valid monthly plan.'; END IF;
  IF (p_plan_type = 'three_per_week' AND p_bottles_per_month <> 12) OR (p_plan_type = 'five_per_week' AND p_bottles_per_month <> 20) OR (p_plan_type = 'custom' AND p_bottles_per_month < 1) THEN RAISE EXCEPTION 'The quantity does not match the selected plan.'; END IF;
  IF char_length(trim(coalesce(p_delivery_name, ''))) NOT BETWEEN 1 AND 160 THEN RAISE EXCEPTION 'Enter a valid delivery name.'; END IF;
  IF coalesce(p_delivery_phone, '') !~ '^\+?[0-9]{7,15}$' THEN RAISE EXCEPTION 'Enter a valid phone number.'; END IF;
  IF char_length(trim(coalesce(p_delivery_location, ''))) NOT BETWEEN 5 AND 500 THEN RAISE EXCEPTION 'Enter a delivery location.'; END IF;

  INSERT INTO public.customer_subscriptions (user_id, plan_type, bottles_per_month, unit_price, delivery_name, delivery_phone, delivery_location, payment_method, product_id)
  VALUES (auth.uid(), p_plan_type, p_bottles_per_month, 450, trim(p_delivery_name), p_delivery_phone, trim(p_delivery_location), p_payment_method, p_product_id)
  RETURNING id INTO v_subscription_id;
  RETURN v_subscription_id;
END;
$$;
REVOKE ALL ON FUNCTION public.request_customer_subscription_with_payment(text, integer, text, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.request_customer_subscription_with_payment(text, integer, text, text, text, text, text) TO authenticated;
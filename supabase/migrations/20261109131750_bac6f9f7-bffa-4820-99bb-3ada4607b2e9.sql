CREATE TABLE public.customer_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT customer_profiles_name_length CHECK (char_length(full_name) <= 160),
  CONSTRAINT customer_profiles_phone_length CHECK (char_length(phone) <= 32)
);
GRANT SELECT, UPDATE ON public.customer_profiles TO authenticated;
GRANT ALL ON public.customer_profiles TO service_role;
ALTER TABLE public.customer_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers can view their own profile" ON public.customer_profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "Customers can update their own profile" ON public.customer_profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE TABLE public.customer_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.customer_profiles(id) ON DELETE CASCADE,
  delivery_name text NOT NULL,
  delivery_phone text NOT NULL,
  delivery_location text NOT NULL,
  payment_method text NOT NULL DEFAULT 'cash_on_delivery' CHECK (payment_method = 'cash_on_delivery'),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT customer_orders_name_length CHECK (char_length(trim(delivery_name)) BETWEEN 1 AND 160),
  CONSTRAINT customer_orders_phone_format CHECK (delivery_phone ~ '^\+?[0-9]{7,15}$'),
  CONSTRAINT customer_orders_location_length CHECK (char_length(trim(delivery_location)) BETWEEN 5 AND 500)
);
GRANT SELECT, INSERT ON public.customer_orders TO authenticated;
GRANT ALL ON public.customer_orders TO service_role;
ALTER TABLE public.customer_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers can view their own orders" ON public.customer_orders FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Customers can create their own orders" ON public.customer_orders FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE TABLE public.customer_order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.customer_orders(id) ON DELETE CASCADE,
  product_id text NOT NULL CHECK (product_id IN ('pea_shake', 'pea_creatine_shake', 'shaker_bottle')),
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price_min integer NOT NULL,
  unit_price_max integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT customer_order_items_price_range CHECK (
    (product_id = 'pea_shake' AND unit_price_min = 500 AND unit_price_max = 500) OR
    (product_id = 'pea_creatine_shake' AND unit_price_min = 570 AND unit_price_max = 570) OR
    (product_id = 'shaker_bottle' AND unit_price_min = 600 AND unit_price_max = 800)
  )
);
GRANT SELECT, INSERT ON public.customer_order_items TO authenticated;
GRANT ALL ON public.customer_order_items TO service_role;
ALTER TABLE public.customer_order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers can view items from their own orders" ON public.customer_order_items FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.customer_orders o WHERE o.id = order_id AND o.user_id = auth.uid()));
CREATE POLICY "Customers can add items to their own orders" ON public.customer_order_items FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.customer_orders o WHERE o.id = order_id AND o.user_id = auth.uid()));

CREATE TABLE public.customer_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.customer_profiles(id) ON DELETE CASCADE,
  plan_type text NOT NULL CHECK (plan_type IN ('three_per_week', 'five_per_week', 'custom')),
  bottles_per_month integer NOT NULL CHECK (bottles_per_month > 0),
  unit_price integer NOT NULL DEFAULT 450 CHECK (unit_price = 450),
  delivery_name text NOT NULL,
  delivery_phone text NOT NULL,
  delivery_location text NOT NULL,
  payment_method text NOT NULL DEFAULT 'cash_on_delivery' CHECK (payment_method = 'cash_on_delivery'),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'paused', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT customer_subscriptions_plan_quantity CHECK (
    (plan_type = 'three_per_week' AND bottles_per_month = 12) OR
    (plan_type = 'five_per_week' AND bottles_per_month = 20) OR
    plan_type = 'custom'
  ),
  CONSTRAINT customer_subscriptions_name_length CHECK (char_length(trim(delivery_name)) BETWEEN 1 AND 160),
  CONSTRAINT customer_subscriptions_phone_format CHECK (delivery_phone ~ '^\+?[0-9]{7,15}$'),
  CONSTRAINT customer_subscriptions_location_length CHECK (char_length(trim(delivery_location)) BETWEEN 5 AND 500)
);
GRANT SELECT, INSERT ON public.customer_subscriptions TO authenticated;
GRANT ALL ON public.customer_subscriptions TO service_role;
ALTER TABLE public.customer_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers can view their own subscriptions" ON public.customer_subscriptions FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Customers can request their own subscriptions" ON public.customer_subscriptions FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.create_customer_order(
  p_delivery_name text,
  p_delivery_phone text,
  p_delivery_location text,
  p_items jsonb
) RETURNS uuid
LANGUAGE plpgsql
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
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN RAISE EXCEPTION 'Add at least one item.'; END IF;
  IF char_length(trim(coalesce(p_delivery_name, ''))) NOT BETWEEN 1 AND 160 THEN RAISE EXCEPTION 'Enter a valid delivery name.'; END IF;
  IF coalesce(p_delivery_phone, '') !~ '^\+?[0-9]{7,15}$' THEN RAISE EXCEPTION 'Enter a valid phone number.'; END IF;
  IF char_length(trim(coalesce(p_delivery_location, ''))) NOT BETWEEN 5 AND 500 THEN RAISE EXCEPTION 'Enter a delivery location.'; END IF;

  INSERT INTO public.customer_orders (user_id, delivery_name, delivery_phone, delivery_location, payment_method)
  VALUES (auth.uid(), trim(p_delivery_name), p_delivery_phone, trim(p_delivery_location), 'cash_on_delivery')
  RETURNING id INTO v_order_id;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_items) AS value LOOP
    v_product := v_item ->> 'product_id';
    v_quantity := (v_item ->> 'quantity')::integer;
    IF v_quantity < 1 THEN RAISE EXCEPTION 'Item quantities must be positive.'; END IF;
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
REVOKE ALL ON FUNCTION public.create_customer_order(text, text, text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_customer_order(text, text, text, jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.request_customer_subscription(
  p_plan_type text,
  p_bottles_per_month integer,
  p_delivery_name text,
  p_delivery_phone text,
  p_delivery_location text
) RETURNS uuid
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_subscription_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in is required.'; END IF;
  IF p_plan_type NOT IN ('three_per_week', 'five_per_week', 'custom') THEN RAISE EXCEPTION 'Choose a valid monthly plan.'; END IF;
  IF (p_plan_type = 'three_per_week' AND p_bottles_per_month <> 12) OR (p_plan_type = 'five_per_week' AND p_bottles_per_month <> 20) OR (p_plan_type = 'custom' AND p_bottles_per_month < 1) THEN RAISE EXCEPTION 'The quantity does not match the selected plan.'; END IF;
  IF char_length(trim(coalesce(p_delivery_name, ''))) NOT BETWEEN 1 AND 160 THEN RAISE EXCEPTION 'Enter a valid delivery name.'; END IF;
  IF coalesce(p_delivery_phone, '') !~ '^\+?[0-9]{7,15}$' THEN RAISE EXCEPTION 'Enter a valid phone number.'; END IF;
  IF char_length(trim(coalesce(p_delivery_location, ''))) NOT BETWEEN 5 AND 500 THEN RAISE EXCEPTION 'Enter a delivery location.'; END IF;
  INSERT INTO public.customer_subscriptions (user_id, plan_type, bottles_per_month, unit_price, delivery_name, delivery_phone, delivery_location, payment_method)
  VALUES (auth.uid(), p_plan_type, p_bottles_per_month, 450, trim(p_delivery_name), p_delivery_phone, trim(p_delivery_location), 'cash_on_delivery')
  RETURNING id INTO v_subscription_id;
  RETURN v_subscription_id;
END;
$$;
REVOKE ALL ON FUNCTION public.request_customer_subscription(text, integer, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.request_customer_subscription(text, integer, text, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.set_customer_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER update_customer_profiles BEFORE UPDATE ON public.customer_profiles FOR EACH ROW EXECUTE FUNCTION public.set_customer_updated_at();
CREATE TRIGGER update_customer_orders BEFORE UPDATE ON public.customer_orders FOR EACH ROW EXECUTE FUNCTION public.set_customer_updated_at();
CREATE TRIGGER update_customer_subscriptions BEFORE UPDATE ON public.customer_subscriptions FOR EACH ROW EXECUTE FUNCTION public.set_customer_updated_at();

CREATE OR REPLACE FUNCTION public.create_customer_profile_on_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.customer_profiles (id, full_name, phone)
  VALUES (
    NEW.id,
    coalesce(nullif(trim(NEW.raw_user_meta_data ->> 'full_name'), ''), ''),
    coalesce(nullif(trim(NEW.raw_user_meta_data ->> 'phone'), ''), '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE TRIGGER create_customer_profile_after_signup AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_customer_profile_on_signup();
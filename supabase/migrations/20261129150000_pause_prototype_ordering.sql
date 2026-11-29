-- Keep existing records and account reads while the pitch prototype is public.
REVOKE INSERT ON public.customer_orders, public.customer_order_items, public.customer_subscriptions
FROM PUBLIC, anon, authenticated;

REVOKE EXECUTE ON FUNCTION
  public.create_customer_order(text, text, text, jsonb),
  public.create_customer_order_with_payment(text, text, text, jsonb, text),
  public.request_customer_subscription(text, integer, text, text, text),
  public.request_customer_subscription_with_payment(text, integer, text, text, text, text),
  public.request_customer_subscription_with_payment(text, integer, text, text, text, text, text)
FROM PUBLIC, anon, authenticated;

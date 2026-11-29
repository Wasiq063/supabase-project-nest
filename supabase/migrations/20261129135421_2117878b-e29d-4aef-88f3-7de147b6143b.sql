INSERT INTO public.customer_profiles (id, full_name, phone)
SELECT
  id,
  coalesce(nullif(trim(raw_user_meta_data ->> 'full_name'), ''), ''),
  coalesce(nullif(trim(raw_user_meta_data ->> 'phone'), ''), '')
FROM auth.users
ON CONFLICT (id) DO NOTHING;
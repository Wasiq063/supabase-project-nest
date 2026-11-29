import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import { orderSchema, subscriptionSchema } from './store';

const profileSchema = z.object({ fullName: z.string().trim().min(1).max(160), phone: z.string().trim().regex(/^\+?[0-9]{7,15}$/) });

async function getAuthenticatedUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new Error('Sign in is required.');
  return user;
}

export async function getCustomerAccount() {
  const user = await getAuthenticatedUser();
  const { data: profile, error: profileError } = await supabase
    .from('customer_profiles')
    .select('id, full_name, phone')
    .eq('id', user.id)
    .maybeSingle();
  if (profileError) throw new Error('Could not load your account details.');

  const [{ data: orders, error: ordersError }, { data: subscriptions, error: subscriptionsError }] =
    await Promise.all([
      supabase
        .from('customer_orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('customer_subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
    ]);
  if (ordersError || subscriptionsError) throw new Error('Could not load your order history.');

  const orderIds = (orders ?? []).map((order) => order.id);
  const { data: orderItems, error: itemsError } = orderIds.length
    ? await supabase.from('customer_order_items').select('*').in('order_id', orderIds)
    : { data: [], error: null };
  if (itemsError) throw new Error('Could not load your order items.');

  return {
    profile,
    orders: (orders ?? []).map((order) => ({
      ...order,
      items: (orderItems ?? []).filter((item) => item.order_id === order.id),
    })),
    subscriptions: subscriptions ?? [],
  };
}

export async function saveCustomerProfile(input: unknown) {
  const data = profileSchema.parse(input);
  const user = await getAuthenticatedUser();
  const { error } = await supabase
    .from('customer_profiles')
    .update({ full_name: data.fullName, phone: data.phone })
    .eq('id', user.id);
  if (error) throw new Error('Could not save your profile.');
  return { saved: true };
}

export async function createCustomerOrder(input: unknown) {
  const data = orderSchema.parse(input);
  await getAuthenticatedUser();
  const { data: orderId, error } = await supabase.rpc('create_customer_order_with_payment', {
    p_delivery_name: data.deliveryName,
    p_delivery_phone: data.deliveryPhone,
    p_delivery_location: data.deliveryLocation,
    p_payment_method: data.paymentMethod,
    p_items: data.items.map((item) => ({ product_id: item.productId, quantity: item.quantity })) as Json,
  });
  if (error || !orderId) throw new Error('Could not place your order. Please check your details and try again.');
  return { orderId };
}

export async function requestCustomerSubscription(input: unknown) {
  const data = subscriptionSchema.parse(input);
  await getAuthenticatedUser();
  const { data: subscriptionId, error } = await supabase.rpc('request_customer_subscription_with_payment', {
    p_plan_type: data.planType,
    p_bottles_per_month: data.bottlesPerMonth,
    p_delivery_name: data.deliveryName,
    p_delivery_phone: data.deliveryPhone,
    p_delivery_location: data.deliveryLocation,
    p_payment_method: data.paymentMethod,
    p_product_id: data.productId,
  });
  if (error || !subscriptionId) throw new Error('Could not save your monthly plan request. Please try again.');
  return { subscriptionId };
}
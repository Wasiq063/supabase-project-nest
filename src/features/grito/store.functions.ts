import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Json } from '@/integrations/supabase/types';
import { orderSchema, subscriptionSchema } from './store';

const profileSchema = z.object({ fullName: z.string().trim().min(1).max(160), phone: z.string().trim().regex(/^\+?[0-9]{7,15}$/) });

export const getCustomerAccount = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: profile, error: profileError } = await context.supabase
      .from('customer_profiles').select('id, full_name, phone').eq('id', context.userId).maybeSingle();
    if (profileError) throw new Error('Could not load your account details.');
    const [{ data: orders, error: ordersError }, { data: subscriptions, error: subscriptionsError }] = await Promise.all([
      context.supabase.from('customer_orders').select('*').eq('user_id', context.userId).order('created_at', { ascending: false }),
      context.supabase.from('customer_subscriptions').select('*').eq('user_id', context.userId).order('created_at', { ascending: false }),
    ]);
    if (ordersError || subscriptionsError) throw new Error('Could not load your order history.');
    const orderIds = (orders ?? []).map((order) => order.id);
    const { data: orderItems, error: itemsError } = orderIds.length
      ? await context.supabase.from('customer_order_items').select('*').in('order_id', orderIds)
      : { data: [], error: null };
    if (itemsError) throw new Error('Could not load your order items.');
    return { profile, orders: (orders ?? []).map((order) => ({ ...order, items: (orderItems ?? []).filter((item) => item.order_id === order.id) })), subscriptions: subscriptions ?? [] };
  });

export const saveCustomerProfile = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => profileSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from('customer_profiles').update({ full_name: data.fullName, phone: data.phone }).eq('id', context.userId);
    if (error) throw new Error('Could not save your profile.');
    return { saved: true };
  });

export const createCustomerOrder = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => orderSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: orderId, error } = await context.supabase.rpc('create_customer_order_with_payment', {
      p_delivery_name: data.deliveryName,
      p_delivery_phone: data.deliveryPhone,
      p_delivery_location: data.deliveryLocation,
      p_payment_method: data.paymentMethod,
      p_items: data.items.map((item) => ({ product_id: item.productId, quantity: item.quantity })) as Json,
    });
    if (error || !orderId) throw new Error('Could not place your order. Please check your details and try again.');
    return { orderId };
  });

export const requestCustomerSubscription = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => subscriptionSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: subscriptionId, error } = await context.supabase.rpc('request_customer_subscription_with_payment', {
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
  });
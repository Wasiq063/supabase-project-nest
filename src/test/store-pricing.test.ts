import { describe, expect, it } from 'vitest';
import { cartTotals, monthlyPlanPrice, products, subscriptionPlans, subscriptionSchema, deliverySchema } from '@/features/grito/store';

describe('Grito ordering rules', () => {
  it('keeps each shake at the stated one-time price', () => {
    expect(products.find((product) => product.id === 'pea_shake')?.price).toBe(500);
    expect(products.find((product) => product.id === 'pea_creatine_shake')?.price).toBe(570);
  });

  it('shows the unresolved shaker price as the stated range', () => {
    const shaker = products.find((product) => product.id === 'shaker_bottle');
    expect(shaker && 'priceMin' in shaker ? [shaker.priceMin, shaker.priceMax] : null).toEqual([600, 800]);
    expect(cartTotals([{ productId: 'shaker_bottle', quantity: 2 }])).toEqual({ min: 1200, max: 1600 });
  });

  it('uses four weeks for the standard monthly quantities', () => {
    expect(subscriptionPlans.find((plan) => plan.id === 'three_per_week')?.bottles).toBe(12);
    expect(subscriptionPlans.find((plan) => plan.id === 'five_per_week')?.bottles).toBe(20);
  });

  it('charges PKR 450 per bottle on a monthly plan', () => {
    expect(monthlyPlanPrice(12)).toBe(5400);
    expect(monthlyPlanPrice(20)).toBe(9000);
  });

  it('requires valid delivery contact and location details', () => {
    const valid = { deliveryName: 'Ayesha Khan', deliveryPhone: '+923001234567', deliveryLocation: 'Block 5, Karachi', paymentMethod: 'cash_on_delivery' };
    expect(deliverySchema.safeParse(valid).success).toBe(true);
    expect(deliverySchema.safeParse({ ...valid, deliveryPhone: '123' }).success).toBe(false);
    expect(deliverySchema.safeParse({ ...valid, deliveryLocation: 'abc' }).success).toBe(false);
  });

  it('keeps the standard plan quantities and allows delivery payment methods only', () => {
    const plan = { planType: 'three_per_week', bottlesPerMonth: 12, productId: 'pea_shake', deliveryName: 'Ayesha Khan', deliveryPhone: '+923001234567', deliveryLocation: 'Block 5, Karachi', paymentMethod: 'bank_transfer_on_delivery' };
    expect(subscriptionSchema.safeParse(plan).success).toBe(true);
    expect(subscriptionSchema.safeParse({ ...plan, bottlesPerMonth: 13 }).success).toBe(false);
    expect(subscriptionSchema.safeParse({ ...plan, paymentMethod: 'card' }).success).toBe(false);
  });
});
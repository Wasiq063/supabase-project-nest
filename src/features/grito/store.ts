import { z } from 'zod';
import chocolateImage from '@/assets/grito-pea-chocolate.jpg';
import vanillaImage from '@/assets/grito-pea-vanilla.jpg';
import shakerImage from '@/assets/grito-shaker.jpg';

export const products = [
  {
    id: 'pea_shake',
    name: 'Pea Protein Shake',
    flavor: 'Chocolate',
    price: 500,
    image: chocolateImage,
    description: 'A single-serving chocolate shake made with pea protein.',
  },
  {
    id: 'pea_creatine_shake',
    name: 'Pea Protein + Creatine',
    flavor: 'Chocolate',
    price: 570,
    image: vanillaImage,
    description: 'A single-serving pea-protein shake with creatine.',
  },
  {
    id: 'shaker_bottle',
    name: 'Reusable Shaker Bottle',
    flavor: 'Equipment',
    priceMin: 600,
    priceMax: 800,
    image: shakerImage,
    description: 'A reusable bottle for your daily routine.',
  },
] as const;

export type ProductId = (typeof products)[number]['id'];
export type CartItem = { productId: ProductId; quantity: number };
export type PaymentMethod = 'cash_on_delivery' | 'bank_transfer_on_delivery';

export const subscriptionPlans = [
  { id: 'three_per_week', name: '3 per week', bottles: 12, detail: '12 bottles / month' },
  { id: 'five_per_week', name: '5 per week', bottles: 20, detail: '20 bottles / month' },
  { id: 'custom', name: 'Custom monthly plan', bottles: null, detail: 'Choose your monthly quantity' },
] as const;

export function cartTotals(items: CartItem[]) {
  return items.reduce(
    (total, item) => {
      const product = products.find((entry) => entry.id === item.productId);
      if (!product) return total;
      const low = 'price' in product ? product.price : product.priceMin;
      const high = 'price' in product ? product.price : product.priceMax;
      return { min: total.min + low * item.quantity, max: total.max + high * item.quantity };
    },
    { min: 0, max: 0 },
  );
}

export function monthlyPlanPrice(bottles: number) {
  return bottles * 450;
}

export const deliverySchema = z.object({
  deliveryName: z.string().trim().min(1).max(160),
  deliveryPhone: z.string().trim().regex(/^\+?[0-9]{7,15}$/),
  deliveryLocation: z.string().trim().min(5).max(500),
  paymentMethod: z.enum(['cash_on_delivery', 'bank_transfer_on_delivery']),
});

export const orderSchema = deliverySchema.extend({
  items: z.array(z.object({ productId: z.enum(['pea_shake', 'pea_creatine_shake', 'shaker_bottle']), quantity: z.number().int().min(1).max(30) })).min(1),
});

export const subscriptionSchema = deliverySchema.extend({
  planType: z.enum(['three_per_week', 'five_per_week', 'custom']),
  bottlesPerMonth: z.number().int().min(1).max(180),
  productId: z.enum(['pea_shake', 'pea_creatine_shake']),
}).superRefine((value, ctx) => {
  if (value.planType === 'three_per_week' && value.bottlesPerMonth !== 12) {
    ctx.addIssue({ code: 'custom', path: ['bottlesPerMonth'], message: 'This plan is 12 bottles per month.' });
  }
  if (value.planType === 'five_per_week' && value.bottlesPerMonth !== 20) {
    ctx.addIssue({ code: 'custom', path: ['bottlesPerMonth'], message: 'This plan is 20 bottles per month.' });
  }
});
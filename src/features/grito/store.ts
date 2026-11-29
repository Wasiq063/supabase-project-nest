export const product = {
  name: "Brown rice protein shake",
  supplier: "Jacked Nutrition",
  preparation: "Mixed with cold drinking water in a shaker bottle",
  portion: "30 g of powder per shake, pending label verification",
  price: "PKR 300",
  priceContext: "proposed pilot price",
};

export const plans = {
  "one-time": {
    name: "One-time shake",
    price: `${product.price} — ${product.priceContext}`,
    shaker: "Return the shaker after use.",
    pending:
      "Shaker fee or deposit, return deadline, cleaning, and loss or damage terms are still to be decided.",
  },
  weekly: {
    name: "Weekly plan",
    price: "Pricing and schedule to be confirmed",
    shaker: "May take a shaker home.",
    pending:
      "Serving count, any discount, deposit, replacement, and returns after cancellation are still to be decided.",
  },
} as const;

export type PlanId = keyof typeof plans;

export function parsePlanSearch(search: Record<string, unknown>): {
  plan?: PlanId | undefined;
} {
  const plan = search["plan"];
  return { plan: plan === "one-time" || plan === "weekly" ? plan : undefined };
}

export const product = {
  name: "Brown rice protein shake",
  supplier: "Jacked Nutrition",
  preparation: "Mixed with cold water in a shaker bottle",
  portion: "30 g of powder, pending label verification",
  price: "PKR 500",
};

export const plans = {
  "one-time": {
    name: "One-time shake",
    price: `${product.price} proposed per shake`,
    shaker: "Return the shaker after use.",
    pending:
      "Any deposit or fee, the return deadline, and the cleaning procedure are still to be decided.",
  },
  weekly: {
    name: "Weekly subscription",
    price: "Weekly price and number of shakes to be decided",
    shaker: "Take the shaker home.",
    pending: "Deposit, replacement, and bottle-return terms are still to be decided.",
  },
} as const;

export function parsePlanSearch(search: Record<string, unknown>): {
  plan?: keyof typeof plans | undefined;
} {
  const plan = search["plan"];
  return { plan: plan === "one-time" || plan === "weekly" ? plan : undefined };
}

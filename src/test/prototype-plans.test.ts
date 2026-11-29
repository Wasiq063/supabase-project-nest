import { describe, expect, it } from "vitest";
import { parsePlanSearch, plans, product } from "@/features/grito/store";

describe("Grito prototype plans", () => {
  it("quotes only the proposed one-time price and leaves weekly terms open", () => {
    expect(product.price).toBe("PKR 500");
    expect(plans["one-time"].price).toBe("PKR 500 proposed per shake");
    expect(plans.weekly.price).toMatch(/price and number of shakes to be decided/i);
  });

  it("applies the two distinct shaker policies", () => {
    expect(plans["one-time"].shaker).toBe("Return the shaker after use.");
    expect(plans["one-time"].pending).toMatch(
      /fee, the return deadline, and the cleaning procedure/,
    );
    expect(plans.weekly.shaker).toBe("Take the shaker home.");
    expect(plans.weekly.pending).toMatch(/Deposit, replacement, and bottle-return terms/);
  });

  it.each(["one-time", "weekly"])("preserves a valid %s plan", (plan) => {
    expect(parsePlanSearch({ plan })).toEqual({ plan });
  });

  it.each([undefined, "monthly", ["weekly"], 1])("discards an invalid plan value", (plan) => {
    expect(parsePlanSearch({ plan })).toEqual({ plan: undefined });
  });
});

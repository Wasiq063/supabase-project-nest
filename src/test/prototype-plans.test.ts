import { describe, expect, it } from "vitest";
import { parsePlanSearch, plans, product } from "@/features/grito/store";

describe("protogo prototype plans", () => {
  it("describes the proposed brown rice formulation and unverified powder portion", () => {
    expect(product.name).toBe("Brown rice protein shake");
    expect(product.supplier).toBe("Jacked Nutrition");
    expect(product.preparation).toBe("Mixed with cold drinking water in a shaker bottle");
    expect(product.portion).toBe("30 g of powder per shake, pending label verification");
  });

  it("quotes only the proposed one-time price and leaves weekly terms open", () => {
    expect(product.price).toBe("PKR 300");
    expect(plans["one-time"].price).toBe("PKR 300 — proposed pilot price");
    expect(plans.weekly.price).toBe("Pricing and schedule to be confirmed");
    expect(plans.weekly.pending).toMatch(/serving count, any discount, deposit, replacement/i);
  });

  it("applies the two distinct shaker policies", () => {
    expect(plans["one-time"].shaker).toBe("Return the shaker after use.");
    expect(plans["one-time"].pending).toMatch(
      /fee or deposit, return deadline, cleaning, and loss or damage/,
    );
    expect(plans.weekly.shaker).toBe("May take a shaker home.");
    expect(plans.weekly.pending).toMatch(/returns after cancellation/);
  });

  it.each(["one-time", "weekly"])("preserves a valid %s plan", (plan) => {
    expect(parsePlanSearch({ plan })).toEqual({ plan });
  });

  it.each([undefined, "monthly", ["weekly"], 1])("discards an invalid plan value", (plan) => {
    expect(parsePlanSearch({ plan })).toEqual({ plan: undefined });
  });
});

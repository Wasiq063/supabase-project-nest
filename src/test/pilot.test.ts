import { describe, expect, it } from "vitest";
import { nextStatuses, parseOrderSearch, priceLabel, type Catalog } from "@/features/grito/pilot";

const pausedCatalog: Catalog = {
  id: true,
  accepting_orders: false,
  shake_price: 320,
  weekly_price: null,
  weekly_terms: null,
};

describe("Pilot catalog", () => {
  it("preserves a valid shake selection only for a one-time order", () => {
    const shake = "00000000-0000-4000-8000-000000000001";
    expect(parseOrderSearch({ plan: "one-time", shake })).toEqual({ plan: "one-time", shake });
    expect(parseOrderSearch({ plan: "weekly", shake }).shake).toBeUndefined();
    expect(parseOrderSearch({ plan: "one-time", shake: "invalid" }).shake).toBeUndefined();
  });

  it("shows a proposed price while paused and the configured price when open", () => {
    expect(priceLabel(pausedCatalog, "one-time")).toBe("PKR 320 — proposed pilot price");
    expect(priceLabel({ ...pausedCatalog, accepting_orders: true }, "one-time")).toBe("PKR 320");
  });

  it("does not invent a weekly price", () => {
    expect(priceLabel(pausedCatalog, "weekly")).toBe("Pricing and schedule to be confirmed");
  });

  it("exposes only applicable status actions", () => {
    expect(nextStatuses.placed).toEqual(["confirmed", "cancelled"]);
    expect(nextStatuses.confirmed).toEqual(["completed", "cancelled"]);
    expect(nextStatuses.completed).toEqual([]);
    expect(nextStatuses.cancelled).toEqual([]);
  });
});

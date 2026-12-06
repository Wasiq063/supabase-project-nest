import { describe, expect, it } from "vitest";
import { nextStatuses, priceLabel, type Catalog } from "@/features/grito/pilot";

const pausedCatalog: Catalog = {
  id: true,
  accepting_orders: false,
  shake_price: 320,
  weekly_price: null,
  weekly_terms: null,
};

describe("Pilot catalog", () => {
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

import { useQuery } from "@tanstack/react-query";
import { customerAuthConfigured } from "./auth-context";
import { plans, type PlanId } from "./store";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Catalog = Tables<"pilot_catalog">;
export type OrderStatus = Tables<"pilot_orders">["status"];

export const statusLabels: Record<OrderStatus, string> = {
  placed: "Placed",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const nextStatuses: Record<OrderStatus, OrderStatus[]> = {
  placed: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export const catalogKey = ["pilot-catalog"] as const;

export function useCatalog() {
  return useQuery({
    queryKey: catalogKey,
    enabled: customerAuthConfigured && typeof window !== "undefined",
    queryFn: async () => {
      const { data, error } = await supabase.from("pilot_catalog").select("*").single();
      if (error) throw error;
      return data;
    },
  });
}

export function offerPrice(catalog: Catalog | undefined, plan: PlanId) {
  return plan === "one-time" ? catalog?.shake_price : catalog?.weekly_price;
}

export function priceLabel(catalog: Catalog | undefined, plan: PlanId) {
  const price = offerPrice(catalog, plan);
  if (price == null) return plans[plan].price;
  return `PKR ${price}${catalog?.accepting_orders ? "" : " — proposed pilot price"}`;
}

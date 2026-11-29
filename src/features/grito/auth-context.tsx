import { createContext, useContext } from "react";
import type { User } from "@supabase/supabase-js";

export const CustomerAuthContext = createContext<User | null>(null);

export const customerAuthConfigured = Boolean(
  import.meta.env["VITE_SUPABASE_URL"]?.trim() &&
  import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]?.trim(),
);

export function useCustomerAuth() {
  return useContext(CustomerAuthContext);
}

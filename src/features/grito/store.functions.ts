import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const profileSchema = z.object({
  fullName: z.string().trim().min(1).max(160),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9]{7,15}$/),
});

export const getCustomerAccount = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("customer_profiles")
      .select("id, full_name, phone")
      .eq("id", context.userId)
      .maybeSingle();
    if (error) throw new Error("Could not load your account details.");
    return data;
  });

export const saveCustomerProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator(profileSchema)
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("customer_profiles")
      .update({ full_name: data.fullName, phone: data.phone })
      .eq("id", context.userId)
      .select("id")
      .single();
    if (error) throw new Error("Could not save your profile.");
    return { saved: true };
  });

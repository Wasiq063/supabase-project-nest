import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

const profileSchema = z.object({
  fullName: z.string().trim().min(1).max(160),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9]{7,15}$/),
});

async function getAuthenticatedUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new Error("Sign in is required.");
  return user;
}

export async function getCustomerAccount() {
  const user = await getAuthenticatedUser();
  const { data, error } = await supabase
    .from("customer_profiles")
    .select("id, full_name, phone")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw new Error("Could not load your account details.");
  return data;
}

export async function saveCustomerProfile(input: unknown) {
  const data = profileSchema.parse(input);
  const user = await getAuthenticatedUser();
  const { error } = await supabase
    .from("customer_profiles")
    .update({ full_name: data.fullName, phone: data.phone })
    .eq("id", user.id)
    .select("id")
    .single();
  if (error) throw new Error("Could not save your profile.");
  return { saved: true };
}

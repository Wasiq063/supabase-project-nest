import { supabase } from "@/integrations/supabase/client";

const completionKey = "grito-one-time-demo-completed-at";

export function completeOneTimeDemo(): boolean {
  try {
    sessionStorage.setItem(completionKey, new Date().toISOString());
    return true;
  } catch {
    return false;
  }
}

export function readOneTimeDemo(): string | null {
  try {
    const timestamp = sessionStorage.getItem(completionKey);
    return timestamp && Number.isFinite(Date.parse(timestamp)) ? timestamp : null;
  } catch {
    return null;
  }
}

export async function canViewAdminDemo(userId: string) {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) throw new Error("Could not check admin access.");
  return data === true;
}

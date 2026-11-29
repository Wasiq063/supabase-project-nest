import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { customerAuthConfigured } from "@/features/grito/auth-context";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    if (customerAuthConfigured) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) return { customer: user };
    }
    throw redirect({ to: "/auth" });
  },
  component: () => <Outlet />,
});

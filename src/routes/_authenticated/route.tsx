import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';

export const Route = createFileRoute('/_authenticated')({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      const next = location.pathname === '/checkout' ? 'checkout' : location.pathname === '/subscribe' ? 'subscribe' : 'account';
      throw redirect({ to: '/auth', search: { next } });
    }
  },
  component: () => <Outlet />,
});
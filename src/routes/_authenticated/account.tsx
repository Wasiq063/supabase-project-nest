import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { LoaderCircle, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PrototypeLayout } from "@/features/grito/PrototypeLayout";
import { PilotOrders } from "@/features/grito/PilotOrders";
import { canViewAdminDemo } from "@/features/grito/demo-completion";
import { getCustomerAccount, saveCustomerProfile } from "@/features/grito/store.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({ meta: [{ title: "My account | protogo" }] }),
  component: AccountPage,
});

function AccountPage() {
  const { customer } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = Route.useNavigate();
  const admin = useQuery({
    queryKey: ["grito-admin-demo", customer.id],
    queryFn: () => canViewAdminDemo(customer.id),
  });
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void getCustomerAccount()
      .then((profile) => {
        if (!active) return;
        if (!profile) {
          setNotice("There are no saved contact details for this account.");
          return;
        }
        setFullName(profile.full_name);
        setPhone(profile.phone);
        setLoaded(true);
      })
      .catch(() => {
        if (active)
          setError("Your account details could not be loaded. Refresh the page to try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await saveCustomerProfile({ fullName, phone });
      setNotice("Your details are saved.");
    } catch {
      setError("Could not save your details. Check your name and phone number and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function signOut() {
    setSigningOut(true);
    setError("");
    setNotice("");
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;
      await queryClient.cancelQueries();
      queryClient.clear();
      await navigate({ to: "/", replace: true });
    } catch {
      setError("Could not sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <PrototypeLayout>
      <div className="store-flow">
        <header className="store-flow-heading">
          <h1>My account</h1>
          <p>Track your pickup orders and manage your account.</p>
        </header>
        <PilotOrders key={customer.id} userId={customer.id} />
        {loading && (
          <p role="status">
            <LoaderCircle aria-hidden="true" className="inline animate-spin" /> Loading your
            details…
          </p>
        )}
        {loaded && (
          <form className="account-form" onSubmit={save}>
            <div>
              <Label htmlFor="profile-name">Full name</Label>
              <Input
                id="profile-name"
                autoComplete="name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                required
                maxLength={160}
              />
            </div>
            <div>
              <Label htmlFor="profile-phone">Phone number</Label>
              <Input
                id="profile-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                required
                pattern={"[+]?\\d{7,15}"}
                maxLength={16}
                aria-describedby="profile-phone-hint"
              />
              <p className="account-hint" id="profile-phone-hint">
                Use 7–15 digits. An initial + is optional.
              </p>
            </div>
            <Button type="submit" disabled={saving || signingOut}>
              {saving ? "Saving…" : "Save details"}
            </Button>
          </form>
        )}
        {error && (
          <p role="alert" className="store-form-error">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="store-flow-note">
            {notice}
          </p>
        )}
        <div className="store-flow-actions">
          {admin.data && (
            <Button asChild>
              <Link to="/admin/orders">Pilot admin</Link>
            </Button>
          )}
          <Button variant="outline" disabled={signingOut || saving} onClick={signOut}>
            <LogOut aria-hidden="true" size={16} /> {signingOut ? "Signing out…" : "Sign out"}
          </Button>
        </div>
      </div>
    </PrototypeLayout>
  );
}

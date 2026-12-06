import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { customerAuthConfigured, useCustomerAuth } from "@/features/grito/auth-context";
import { PrototypeLayout } from "@/features/grito/PrototypeLayout";
import { parseOrderSearch } from "@/features/grito/pilot";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  validateSearch: parseOrderSearch,
  head: () => ({ meta: [{ title: "Sign in | protogo" }] }),
  component: AuthPage,
});

function AuthPage() {
  const user = useCustomerAuth();
  const navigate = Route.useNavigate();
  const { plan, shake } = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (plan) void navigate({ to: "/checkout", search: { plan, shake }, replace: true });
    else void navigate({ to: "/account", replace: true });
  }, [navigate, plan, shake, user]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError("Sign-in failed. Check your email and password and try again.");
      }
    } catch {
      setError("Sign-in is temporarily unavailable. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <PrototypeLayout>
      <div className="store-flow">
        <Link to="/" className="store-back">
          <ArrowLeft aria-hidden="true" size={16} /> Back to the prototype
        </Link>
        <header className="store-flow-heading">
          <h1>Sign in to protogo</h1>
          <p>Use your pilot account to place orders and see their status.</p>
        </header>
        {user ? (
          <p role="status">Opening your account…</p>
        ) : customerAuthConfigured ? (
          <form className="account-form" onSubmit={submit}>
            <div>
              <Label htmlFor="account-email">Email address</Label>
              <Input
                id="account-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                maxLength={254}
              />
            </div>
            <div>
              <Label htmlFor="account-password">Password</Label>
              <Input
                id="account-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
            {error && (
              <p role="alert" className="store-form-error">
                {error}
              </p>
            )}
            <Button type="submit" disabled={busy}>
              {busy && <LoaderCircle aria-hidden="true" className="animate-spin" />}
              {busy ? "Signing in…" : "Sign in"} <ArrowRight aria-hidden="true" size={17} />
            </Button>
          </form>
        ) : (
          <p className="store-flow-note">Account access is unavailable in this preview.</p>
        )}
      </div>
    </PrototypeLayout>
  );
}

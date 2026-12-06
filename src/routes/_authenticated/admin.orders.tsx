import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PrototypeLayout } from "@/features/grito/PrototypeLayout";
import { PilotOrders } from "@/features/grito/PilotOrders";
import { ShakeOptionsAdmin } from "@/features/grito/ShakeOptionsAdmin";
import { catalogKey, useCatalog, type Catalog } from "@/features/grito/pilot";
import { canViewAdminDemo, readOneTimeDemo } from "@/features/grito/demo-completion";
import { product } from "@/features/grito/store";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/orders")({
  beforeLoad: async ({ context }) => {
    if (!(await canViewAdminDemo(context.customer.id))) {
      throw redirect({ to: "/account" });
    }
  },
  head: () => ({ meta: [{ title: "Pilot admin | protogo" }] }),
  component: PilotAdmin,
});

function PilotAdmin() {
  const { customer } = Route.useRouteContext();
  const catalog = useCatalog();

  return (
    <PrototypeLayout>
      <div className="store-flow">
        <Link to="/account" className="store-back">
          <ArrowLeft aria-hidden="true" size={16} /> Back to account
        </Link>
        <header className="store-flow-heading">
          <h1>Pilot admin</h1>
          <p>Set prices, manage availability, and update pickup orders.</p>
        </header>
        {catalog.isPending && <p role="status">Loading prices…</p>}
        {catalog.isError && (
          <div>
            <p role="alert">Could not load the catalog.</p>
            <Button variant="outline" onClick={() => void catalog.refetch()}>
              Retry
            </Button>
          </div>
        )}
        {catalog.data && <CatalogForm catalog={catalog.data} />}
        <ShakeOptionsAdmin />
        <PilotOrders userId={customer.id} admin />
        <details>
          <summary>Demo activity in this tab</summary>
          <p>
            {readOneTimeDemo()
              ? "A one-time demo was completed in this tab."
              : "No demo completed in this tab."}
          </p>
        </details>
      </div>
    </PrototypeLayout>
  );
}

function CatalogForm({ catalog }: { catalog: Catalog }) {
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: async (form: FormData) => {
      const weeklyPrice = String(form.get("weekly-price")).trim();
      const weeklyTerms = String(form.get("weekly-terms")).trim();
      if (Boolean(weeklyPrice) !== Boolean(weeklyTerms)) {
        throw new Error("Provide both a weekly price and plan details, or leave both blank.");
      }
      const { error } = await supabase.rpc("save_pilot_catalog", {
        single_price: Number(form.get("shake-price")),
        plan_price: weeklyPrice ? Number(weeklyPrice) : null,
        plan_terms: weeklyTerms || null,
        is_open: form.has("ordering"),
      });
      if (error) throw new Error("Could not save the catalog. Check the prices and try again.");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: catalogKey }),
  });

  return (
    <form
      className="account-form"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate(new FormData(event.currentTarget));
      }}
    >
      <h2 className="text-xl font-semibold">Prices and availability</h2>
      <fieldset disabled={save.isPending} className="grid gap-4">
        <div>
          <Label htmlFor="shake-price">{product.name} price (PKR)</Label>
          <Input
            id="shake-price"
            name="shake-price"
            type="number"
            min={1}
            max={999999}
            required
            defaultValue={catalog.shake_price}
          />
        </div>
        <div>
          <Label htmlFor="weekly-price">Weekly plan price (PKR)</Label>
          <Input
            id="weekly-price"
            name="weekly-price"
            type="number"
            min={1}
            max={999999}
            defaultValue={catalog.weekly_price ?? ""}
          />
        </div>
        <div>
          <Label htmlFor="weekly-terms">Weekly plan details</Label>
          <Textarea
            id="weekly-terms"
            name="weekly-terms"
            maxLength={300}
            defaultValue={catalog.weekly_terms ?? ""}
            aria-describedby="weekly-terms-help"
          />
          <p id="weekly-terms-help" className="account-hint">
            Include the serving count and pickup schedule. Leave price and details blank to keep
            weekly orders closed.
          </p>
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="ordering" defaultChecked={catalog.accepting_orders} />
          Accept pilot orders
        </label>
        <Button type="submit">{save.isPending ? "Saving…" : "Save catalog"}</Button>
      </fieldset>
      {save.isSuccess && <p role="status">Catalog saved.</p>}
      {save.isError && (
        <p className="store-form-error" role="alert">
          {save.error.message}
        </p>
      )}
    </form>
  );
}

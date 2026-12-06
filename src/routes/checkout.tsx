import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useCustomerAuth } from "@/features/grito/auth-context";
import { PrototypeLayout } from "@/features/grito/PrototypeLayout";
import { completeOneTimeDemo } from "@/features/grito/demo-completion";
import { catalogKey, offerPrice, priceLabel, useCatalog } from "@/features/grito/pilot";
import { parsePlanSearch, plans, product, type PlanId } from "@/features/grito/store";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/checkout")({
  validateSearch: parsePlanSearch,
  head: () => ({ meta: [{ title: "Review selection | protogo" }] }),
  component: CheckoutPreview,
});

function CheckoutPreview() {
  const { plan } = Route.useSearch();
  const catalog = useCatalog();
  const user = useCustomerAuth();
  const selected = plan ? plans[plan] : null;
  const price = plan ? offerPrice(catalog.data, plan) : null;
  const terms = plan === "weekly" ? (catalog.data?.weekly_terms ?? null) : null;
  const isOrderable = catalog.isSuccess && catalog.data.accepting_orders && price != null;

  return (
    <PrototypeLayout>
      <div className="store-flow">
        <Link to="/subscribe" search={{ plan }} className="store-back">
          <ArrowLeft aria-hidden="true" size={16} /> Back to plans
        </Link>
        <header className="store-flow-heading">
          <h1>{isOrderable ? "Review your order" : "Demo selection review"}</h1>
          <p>
            {isOrderable
              ? "Review your selection for campus pickup. No online payment is collected."
              : "Review the plan and shaker terms. No live payment or order has been placed."}
          </p>
        </header>

        {selected && plan ? (
          <>
            <section className="store-flow-note" aria-labelledby="review-plan">
              <h2 id="review-plan">{selected.name}</h2>
              <p>{product.name}</p>
              <dl className="store-review-facts">
                <div>
                  <dt>Price</dt>
                  <dd>{priceLabel(catalog.data, plan)}</dd>
                </div>
                <div>
                  <dt>Shaker access</dt>
                  <dd>
                    <strong>{selected.shaker}</strong>{" "}
                    {terms
                      ? "Deposit, replacement, and returns after cancellation are still to be decided."
                      : selected.pending}
                  </dd>
                </div>
              </dl>
              {terms && <p>{terms}</p>}
            </section>
            {isOrderable && price != null ? (
              user ? (
                <PlaceOrder key={`${user.id}:${plan}`} plan={plan} price={price} terms={terms} />
              ) : (
                <Button asChild>
                  <Link to="/auth" search={{ plan }}>
                    Sign in to place order
                  </Link>
                </Button>
              )
            ) : (
              <ReviewActions key={plan} plan={plan} />
            )}
          </>
        ) : (
          <>
            <p className="store-flow-note">
              Choose a plan to see its proposed pricing and shaker terms here.
            </p>
            <Button asChild className="store-flow-cta">
              <Link to="/subscribe">
                Choose a plan <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </Button>
          </>
        )}
      </div>
    </PrototypeLayout>
  );
}

function PlaceOrder({ plan, price, terms }: { plan: PlanId; price: number; terms: string | null }) {
  const queryClient = useQueryClient();
  const [requestId] = useState(() => crypto.randomUUID());
  const order = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("place_pilot_order", {
        selected_plan: plan,
        shown_price: price,
        shown_terms: terms,
        client_request_id: requestId,
      });
      if (error) throw error;
      return data;
    },
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: catalogKey });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["pilot-orders"] });
    },
  });

  if (order.isSuccess) {
    return (
      <section className="store-flow-note" role="status">
        <h2>Order placed</h2>
        <p>The team can confirm your order. Check My orders for updates.</p>
        <p className="break-all">Order reference: {order.data}</p>
        <Button asChild variant="outline">
          <Link to="/account" hash="pilot-orders">
            View my orders
          </Link>
        </Button>
      </section>
    );
  }

  return (
    <div>
      {order.isError && (
        <p className="store-form-error" role="alert">
          Could not confirm the submission. Review the current offer and retry, or check My orders.
        </p>
      )}
      <Button disabled={order.isPending} onClick={() => order.mutate()}>
        {order.isPending ? "Placing order…" : "Place order"}
      </Button>
    </div>
  );
}

function ReviewActions({ plan }: { plan: PlanId }) {
  const [recorded, setRecorded] = useState<boolean | null>(null);

  return (
    <>
      <div aria-live="polite">
        {recorded !== null && (
          <section className="store-flow-note">
            <h2>Demo complete</h2>
            <p>
              {recorded
                ? "The admin demo can display this simulated selection in the same browser tab."
                : "This browser could not retain the simulated selection for the admin demo."}
            </p>
          </section>
        )}
      </div>
      {plan === "weekly" && (
        <p className="store-flow-note">The weekly plan is available to preview only.</p>
      )}
      <div className="store-flow-actions">
        {plan === "one-time" && recorded === null && (
          <Button onClick={() => setRecorded(completeOneTimeDemo())}>
            Complete demo <ArrowRight aria-hidden="true" size={16} />
          </Button>
        )}
        <Button asChild variant="outline">
          <Link to="/subscribe" search={{ plan }}>
            Change selection
          </Link>
        </Button>
      </div>
    </>
  );
}

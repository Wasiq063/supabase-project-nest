import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useCustomerAuth } from "@/features/grito/auth-context";
import { PrototypeLayout } from "@/features/grito/PrototypeLayout";
import { completeOneTimeDemo } from "@/features/grito/demo-completion";
import {
  catalogKey,
  offerPrice,
  parseOrderSearch,
  priceLabel,
  shakeOptionsKey,
  useCatalog,
  useShakeOptions,
  type ShakeOption,
} from "@/features/grito/pilot";
import { plans, product, type PlanId } from "@/features/grito/store";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/checkout")({
  validateSearch: parseOrderSearch,
  head: () => ({ meta: [{ title: "Review selection | protogo" }] }),
  component: CheckoutPreview,
});

function CheckoutPreview() {
  const { plan, shake } = Route.useSearch();
  const navigate = Route.useNavigate();
  const catalog = useCatalog();
  const options = useShakeOptions();
  const user = useCustomerAuth();
  const selected = plan ? plans[plan] : null;
  const option = options.data?.find(({ id }) => id === shake);
  const price = shake ? option?.price : plan ? offerPrice(catalog.data, plan) : null;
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
              {plan === "one-time" && (shake || options.data?.length) ? (
                <div className="grid gap-1">
                  <label htmlFor="shake-option">Shake</label>
                  <select
                    id="shake-option"
                    className="w-full rounded-md border border-input bg-background p-2"
                    value={shake ?? ""}
                    onChange={(event) =>
                      void navigate({
                        search: { plan, shake: event.target.value || undefined },
                        resetScroll: false,
                      })
                    }
                  >
                    <option value="">{product.name}</option>
                    {shake && !option && (
                      <option value={shake}>
                        {options.isPending ? "Loading selection…" : "Unavailable option"}
                      </option>
                    )}
                    {options.data?.map(({ id, name, price }) => (
                      <option value={id} key={id}>
                        {name} · PKR {price}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <p>{product.name}</p>
              )}
              <dl className="store-review-facts">
                <div>
                  <dt>Price</dt>
                  <dd>
                    {shake
                      ? option
                        ? `PKR ${option.price}`
                        : "Unavailable"
                      : priceLabel(catalog.data, plan)}
                  </dd>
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
                <PlaceOrder
                  key={`${user.id}:${plan}:${shake ?? ""}`}
                  plan={plan}
                  price={price}
                  terms={terms}
                  option={option}
                />
              ) : (
                <Button asChild>
                  <Link to="/auth" search={{ plan, shake }}>
                    Sign in to place order
                  </Link>
                </Button>
              )
            ) : shake && !option ? (
              <p role="status">Select an available shake to continue.</p>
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

function PlaceOrder({
  plan,
  price,
  terms,
  option,
}: {
  plan: PlanId;
  price: number;
  terms: string | null;
  option: ShakeOption | undefined;
}) {
  const queryClient = useQueryClient();
  const [requestId] = useState(() => crypto.randomUUID());
  const order = useMutation({
    mutationFn: async () => {
      const { data, error } = option
        ? await supabase.rpc("place_pilot_shake_order", {
            option_id: option.id,
            shown_name: option.name,
            shown_price: price,
            client_request_id: requestId,
          })
        : await supabase.rpc("place_pilot_order", {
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
      void queryClient.invalidateQueries({ queryKey: shakeOptionsKey });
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

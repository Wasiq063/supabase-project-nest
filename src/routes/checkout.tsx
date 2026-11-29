import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PrototypeLayout } from "@/features/grito/PrototypeLayout";
import { completeOneTimeDemo } from "@/features/grito/demo-completion";
import { parsePlanSearch, plans, product, type PlanId } from "@/features/grito/store";

export const Route = createFileRoute("/checkout")({
  validateSearch: parsePlanSearch,
  head: () => ({ meta: [{ title: "Demo selection review | Grito for Gym" }] }),
  component: CheckoutPreview,
});

function CheckoutPreview() {
  const { plan } = Route.useSearch();
  const selected = plan ? plans[plan] : null;

  return (
    <PrototypeLayout>
      <div className="store-flow">
        <Link to="/subscribe" search={{ plan }} className="store-back">
          <ArrowLeft aria-hidden="true" size={16} /> Back to plans
        </Link>
        <header className="store-flow-heading">
          <h1>Demo selection review</h1>
          <p>
            Review the proposed plan and shaker terms. No live payment or order has been placed.
          </p>
        </header>

        {selected ? (
          <>
            <section className="store-flow-note" aria-labelledby="review-plan">
              <h2 id="review-plan">{selected.name}</h2>
              <p>{product.name}</p>
              <dl className="store-review-facts">
                <div>
                  <dt>Proposed pricing</dt>
                  <dd>{selected.price}</dd>
                </div>
                <div>
                  <dt>Shaker access</dt>
                  <dd>
                    <strong>{selected.shaker}</strong> {selected.pending}
                  </dd>
                </div>
              </dl>
            </section>
            {plan && <ReviewActions key={plan} plan={plan} />}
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

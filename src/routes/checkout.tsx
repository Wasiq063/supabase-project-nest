import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PrototypeLayout } from "@/features/grito/PrototypeLayout";
import { parsePlanSearch, plans, product } from "@/features/grito/store";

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
            This is the last step of the prototype. Live checkout, payment, and pickup reservations
            are unavailable.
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
            <Button asChild variant="outline" className="store-flow-cta">
              <Link to="/subscribe" search={{ plan }}>
                Change selection <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </Button>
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

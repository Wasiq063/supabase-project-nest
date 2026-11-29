import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PrototypeLayout } from "@/features/grito/PrototypeLayout";
import { parsePlanSearch, plans, product } from "@/features/grito/store";

export const Route = createFileRoute("/subscribe")({
  validateSearch: parsePlanSearch,
  head: () => ({ meta: [{ title: "Compare shake plans | Grito for Gym" }] }),
  component: SubscribePage,
});

function SubscribePage() {
  const { plan } = Route.useSearch();
  const navigate = Route.useNavigate();
  const selected = plan ? plans[plan] : null;

  return (
    <PrototypeLayout>
      <div className="store-flow">
        <Link to="/" hash="product" className="store-back">
          <ArrowLeft aria-hidden="true" size={16} /> Back to the shake
        </Link>
        <header className="store-flow-heading">
          <h1>Compare shake plans</h1>
          <p>
            Both options use the proposed {product.name.toLowerCase()}. Live ordering is unavailable
            in this concept prototype.
          </p>
        </header>

        <fieldset className="store-plan-choices">
          <legend>Choose an option to preview</legend>
          <div className="plan-choice-grid">
            {(["one-time", "weekly"] as const).map((id) => {
              const option = plans[id];
              return (
                <label className="plan-choice" key={id}>
                  <input
                    type="radio"
                    name="plan"
                    checked={plan === id}
                    aria-labelledby={`${id}-name`}
                    aria-describedby={`${id}-price ${id}-shaker`}
                    onChange={() => void navigate({ search: { plan: id }, resetScroll: false })}
                  />
                  <span>
                    <strong id={`${id}-name`}>{option.name}</strong>
                    <span id={`${id}-price`}>{option.price}</span>
                    <span id={`${id}-shaker`}>{option.shaker}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="store-flow-note" aria-live="polite" aria-atomic="true">
          {selected ? (
            <>
              <h2>{selected.name} selected</h2>
              <p>{selected.pending}</p>
            </>
          ) : (
            <p>
              Select either option to see what hasn’t been decided and continue to the demo review.
            </p>
          )}
        </div>

        {plan && (
          <Button asChild className="store-flow-cta">
            <Link to="/checkout" search={{ plan }}>
              Review demo selection <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </Button>
        )}
      </div>
    </PrototypeLayout>
  );
}

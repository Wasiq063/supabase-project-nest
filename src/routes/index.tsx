import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import shakerImage from "@/assets/grito-shaker.jpg";
import { Button } from "@/components/ui/button";
import { PrototypeLayout } from "@/features/grito/PrototypeLayout";
import { product } from "@/features/grito/store";
import { priceLabel, useCatalog } from "@/features/grito/pilot";

export const Route = createFileRoute("/")({
  component: Storefront,
});

function Storefront() {
  const catalog = useCatalog();
  const orderingOpen = catalog.isSuccess && catalog.data.accepting_orders;
  return (
    <PrototypeLayout>
      <section className="store-intro">
        <div className="store-intro-copy">
          <h1>
            Protein, minus
            <br className="store-hero-break" /> the prep<span className="brand-dot">.</span>
          </h1>
          <p>
            A proposed brown rice protein shake for Habib University students, with pickup near the
            campus gym in Karachi. One serving without the upfront cost of a full protein tub.
          </p>
          <p className="store-prototype-note">
            {orderingOpen ? (
              <strong>Pilot orders are open for campus pickup.</strong>
            ) : catalog.isError ? (
              <strong>Online ordering is temporarily unavailable.</strong>
            ) : catalog.isLoading ? (
              <>Checking pickup availability…</>
            ) : (
              <>
                <strong>Concept prototype.</strong> Live ordering is currently paused.
              </>
            )}
          </p>
          <Button asChild className="store-primary-cta">
            {orderingOpen ? (
              <Link to="/checkout" search={{ plan: "one-time" }}>
                Order a shake <ArrowRight aria-hidden="true" size={17} />
              </Link>
            ) : (
              <Link to="/subscribe">
                Compare plans <ArrowRight aria-hidden="true" size={17} />
              </Link>
            )}
          </Button>
        </div>
        <figure className="store-intro-figure">
          <div className="store-intro-image">
            <img
              src={shakerImage}
              alt="Dark green shaker bottle"
              width={1024}
              height={1024}
              fetchPriority="high"
            />
          </div>
          <figcaption>Illustrative shaker</figcaption>
        </figure>
      </section>

      <section className="store-range" id="product" aria-labelledby="product-title">
        <div className="store-section-heading">
          <h2 id="product-title">{product.name}</h2>
          {!catalog.data?.accepting_orders && (
            <p>
              The proposed one-tub pilot will test the first 20–30 paid shakes after university
              approval.
            </p>
          )}
        </div>
        <dl className="store-product-facts">
          <div>
            <dt>Protein powder</dt>
            <dd>Brown rice protein from {product.supplier}</dd>
          </div>
          <div>
            <dt>Preparation</dt>
            <dd>{product.preparation}</dd>
          </div>
          <div>
            <dt>Proposed portion</dt>
            <dd>{product.portion}</dd>
          </div>
        </dl>
        <div className="store-product-actions">
          <p>
            <strong>{priceLabel(catalog.data, "one-time")}</strong>
          </p>
          <Button asChild variant="outline">
            <Link to="/subscribe" search={{ plan: "one-time" }}>
              Explore one-time option <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </Button>
        </div>
      </section>

      <section className="store-plan-band">
        <div>
          <h2>Weekly subscribers may take a shaker home.</h2>
          <p>{priceLabel(catalog.data, "weekly")}.</p>
        </div>
        <Button asChild variant="outline" className="store-plan-link">
          {orderingOpen && catalog.data.weekly_price != null ? (
            <Link to="/checkout" search={{ plan: "weekly" }}>
              Order weekly plan <ArrowRight aria-hidden="true" size={17} />
            </Link>
          ) : (
            <Link to="/subscribe" search={{ plan: "weekly" }}>
              Explore weekly option <ArrowRight aria-hidden="true" size={17} />
            </Link>
          )}
        </Button>
      </section>
    </PrototypeLayout>
  );
}

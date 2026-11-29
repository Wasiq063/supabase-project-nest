import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import shakerImage from "@/assets/grito-shaker.jpg";
import { Button } from "@/components/ui/button";
import { PrototypeLayout } from "@/features/grito/PrototypeLayout";
import { plans, product } from "@/features/grito/store";

export const Route = createFileRoute("/")({
  component: Storefront,
});

function Storefront() {
  return (
    <PrototypeLayout>
      <section className="store-intro">
        <div className="store-intro-copy">
          <h1>
            Protein, minus
            <br className="store-hero-break" /> the prep<span className="brand-dot">.</span>
          </h1>
          <p>
            A proposed brown rice protein shake pickup service for students at Habib University,
            Karachi.
          </p>
          <p className="store-prototype-note">
            <strong>Concept prototype.</strong> Live ordering is unavailable. University
            authorization is pending.
          </p>
          <Button asChild className="store-primary-cta">
            <Link to="/subscribe">
              Compare plans <ArrowRight aria-hidden="true" size={17} />
            </Link>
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
          <p>
            The team has yet to prepare, taste, or sell this shake. There are no confirmed paying
            customers.
          </p>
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
            <strong>{product.price}</strong> proposed per single shake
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
          <h2>Take the shaker home with a weekly plan.</h2>
          <p>{plans.weekly.price}.</p>
        </div>
        <Button asChild variant="outline" className="store-plan-link">
          <Link to="/subscribe" search={{ plan: "weekly" }}>
            Explore weekly option <ArrowRight aria-hidden="true" size={17} />
          </Link>
        </Button>
      </section>
    </PrototypeLayout>
  );
}

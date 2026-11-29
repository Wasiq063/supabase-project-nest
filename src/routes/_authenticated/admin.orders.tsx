import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PrototypeLayout } from "@/features/grito/PrototypeLayout";
import { canViewAdminDemo, readOneTimeDemo } from "@/features/grito/demo-completion";
import { plans } from "@/features/grito/store";

export const Route = createFileRoute("/_authenticated/admin/orders")({
  beforeLoad: async ({ context }) => {
    if (!(await canViewAdminDemo(context.customer.id))) {
      throw redirect({ to: "/account" });
    }
  },
  loader: () => readOneTimeDemo(),
  head: () => ({ meta: [{ title: "Admin demo | Grito for Gym" }] }),
  component: AdminDemo,
});

function AdminDemo() {
  const completedAt = Route.useLoaderData();

  return (
    <PrototypeLayout>
      <div className="store-flow">
        <Link to="/account" className="store-back">
          <ArrowLeft aria-hidden="true" size={16} /> Back to account
        </Link>
        <header className="store-flow-heading">
          <h1>Admin demo</h1>
          <p>Preview the latest simulated one-time selection in this browser tab.</p>
        </header>
        {completedAt ? (
          <section className="store-flow-note">
            <h2>{plans["one-time"].name} · Simulation complete</h2>
            <p>
              <time dateTime={completedAt}>{new Date(completedAt).toLocaleString()}</time>
            </p>
            <p>No live payment or order has been placed.</p>
          </section>
        ) : (
          <p className="store-flow-note">Complete a one-time demo in this tab to see it here.</p>
        )}
      </div>
    </PrototypeLayout>
  );
}

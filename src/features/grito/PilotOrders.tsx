import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { nextStatuses, statusLabels, type OrderStatus } from "./pilot";
import { plans } from "./store";

const pageSize = 25;

export function PilotOrders({ userId, admin = false }: { userId: string; admin?: boolean }) {
  const [page, setPage] = useState(0);
  const queryClient = useQueryClient();
  const orders = useQuery({
    queryKey: ["pilot-orders", userId, admin, page],
    queryFn: async () => {
      let query = supabase.from("pilot_orders").select("*");
      if (!admin) query = query.eq("customer_id", userId);
      const { data, error } = await query
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .range(page * pageSize, (page + 1) * pageSize);
      if (error) throw error;
      return data;
    },
  });
  const update = useMutation({
    mutationFn: async ({
      id,
      previous,
      status,
    }: {
      id: string;
      previous: OrderStatus;
      status: OrderStatus;
    }) => {
      const { error } = await supabase.rpc("update_pilot_order_status", {
        order_id: id,
        old_status: previous,
        new_status: status,
      });
      if (error) throw error;
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["pilot-orders"] }),
  });

  return (
    <section className="grid gap-3" aria-labelledby="pilot-orders">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="pilot-orders" className="text-xl font-semibold">
          {admin ? "All pilot orders" : "My orders"}
        </h2>
        <Button
          variant="outline"
          onClick={() => void orders.refetch()}
          disabled={orders.isFetching}
        >
          Refresh orders
        </Button>
      </div>
      {orders.isPending && <p role="status">Loading orders…</p>}
      {orders.isError && <p role="alert">Could not load orders. Try refreshing.</p>}
      {update.isError && (
        <p role="alert">Could not update the order. Review its current status and try again.</p>
      )}
      {update.isSuccess && <p role="status">Order status updated.</p>}
      {orders.isSuccess && orders.data.length === 0 && <p>No orders on this page.</p>}
      {orders.data && orders.data.length > 0 && (
        <ul className="grid gap-3">
          {orders.data.slice(0, pageSize).map((order) => (
            <li className="store-flow-note" key={order.id}>
              <h3 className="font-semibold">
                {order.shake_name ?? plans[order.plan].name} · PKR {order.price}
              </h3>
              <p>
                Status: <strong>{statusLabels[order.status]}</strong>
              </p>
              <p>
                <time dateTime={order.created_at}>
                  {new Date(order.created_at).toLocaleString()}
                </time>
              </p>
              <p className="break-all">Order reference: {order.id}</p>
              {order.weekly_terms && <p>{order.weekly_terms}</p>}
              {admin && nextStatuses[order.status].length > 0 && (
                <div className="store-flow-actions">
                  {nextStatuses[order.status].map((status) => (
                    <Button
                      key={status}
                      variant="outline"
                      disabled={update.isPending}
                      onClick={() =>
                        update.mutate({ id: order.id, previous: order.status, status })
                      }
                    >
                      {status === "cancelled"
                        ? "Cancel order"
                        : status === "confirmed"
                          ? "Confirm order"
                          : "Mark completed"}
                    </Button>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {(page > 0 || (orders.data?.length ?? 0) > pageSize) && (
        <div className="store-flow-actions">
          <Button
            variant="outline"
            disabled={page === 0 || update.isPending}
            onClick={() => setPage(page - 1)}
          >
            Previous page
          </Button>
          <Button
            variant="outline"
            disabled={(orders.data?.length ?? 0) <= pageSize || update.isPending}
            onClick={() => setPage(page + 1)}
          >
            Next page
          </Button>
        </div>
      )}
    </section>
  );
}

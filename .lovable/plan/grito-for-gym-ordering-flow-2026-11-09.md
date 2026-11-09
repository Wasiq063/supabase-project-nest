# Grito for Gym ordering flow

## What will change
- Replace the research-only landing page and survey with a customer storefront for pea-protein shakes and shaker bottles.
- Add account signup and sign-in. Save a customer profile with name and phone; keep delivery location in the order checkout.
- Build a cart and checkout for one-time purchases, with cash on delivery and a saved order history.
- Offer monthly subscriptions at Rs 450 per bottle with 3-per-week, 5-per-week, and custom serving quantities. Keep the plan as a request/order schedule rather than automatic payment, since payment is cash on delivery.
- Display the shaker as Rs 600–800 until its exact price is finalized; do not invent a precise price, nutrition claim, delivery fee, or delivery promise.
- Store profiles, orders, order items, and subscription choices in the connected Supabase project with account-scoped access.

## Implementation outline
1. Add a `profiles` table linked to Supabase Auth, create each profile on signup, and add user-owned orders, order items, and subscriptions with RLS and explicit grants.
2. Implement email/password signup and sign-in, profile editing for name and phone, and protected account/order pages.
3. Replace the research content with product browsing, one-time and subscription choices, cart management, delivery details, and cash-on-delivery order submission.
4. Add tests for the stated prices, subscription quantities/rate, required checkout details, and RLS ownership behavior where testable; verify the public storefront and phone layout.

## Assumptions and limitations
- Signup uses email and password plus name and phone; Supabase may require email confirmation before ordering.
- Standard monthly options use four weeks for the displayed planning quantity (12 or 20 bottles); custom plans use a customer-selected monthly quantity. All are charged at Rs 450 per bottle, with COD collection rather than automatic recurring billing.
- No online payment, automatic billing, delivery fee, fixed shaker price, live inventory, or delivery-service promise is introduced.

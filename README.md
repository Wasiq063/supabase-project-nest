# protogo

protogo proposes brown rice protein shake pickup near the Habib University
gym in Karachi at **PKR 300 per shake**, an experimental pilot price.
The founders plan to test one 5 lb tub and learn from the first 20–30 paid
shakes once university authorization, preparation testing, and operating
arrangements are in place. The product has yet to be prepared, tasted, or sold.

This project was built with [Lovable](https://lovable.dev).

**Deployed prototype**: https://wasiq063.github.io/supabase-project-nest/

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/117881ba-2b74-484c-86ad-c4a2024c129b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Install dependencies from the committed Bun lockfile and start the local server.

```sh
bun install --frozen-lockfile
npm run dev
```

Guests can compare shaker policies at `/subscribe` and review either choice at
`/checkout`. While pilot ordering is paused, the one-time flow offers a
simulation that keeps only its latest completion time in the current browser tab.

## Pilot orders

1. Apply the repository migrations to the target Supabase project. The pilot
   migration starts at PKR 300 with ordering paused and weekly pricing unset.
2. Use Supabase Authentication to provision pilot accounts. Assign the existing
   `admin` role in `public.user_roles` to the staff account using its Auth user ID.
3. Sign in and open **My account → Pilot admin**. Set the shake price and, when
   ready, enter the weekly price, serving count, and pickup schedule. Enable
   pilot ordering after campus authorization and pickup preparations.
4. Customers sign in to place orders and see updates under **My orders**.
   Staff see all new pilot orders and can confirm, complete, or cancel them.

In **Pilot admin → Shake options**, add or edit named one-time choices and
their prices. Customers select a shake at checkout. Saved orders keep the
name and price shown when the customer placed the order.

Order prices and weekly details are saved with each order. A weekly order is
a request for the displayed weekly plan. The app collects no online payment
and creates no recurring billing. Legacy orders are separate from this pilot.
Keep service-role keys out of client variables and version control.

Run `npm run test`, `npm run lint`, and `npm run build` to verify changes.

## Deploy to GitHub Pages

GitHub Pages serves static files only. This app builds in TanStack Start SPA mode and sends data requests directly to Supabase using the public publishable key. Existing customer profiles remain protected by Supabase authentication and row-level security.

1. In GitHub, open **Settings → Secrets and variables → Actions → Variables** and add:
   - `VITE_SUPABASE_URL`: your Supabase project URL.
   - `VITE_SUPABASE_PUBLISHABLE_KEY`: your Supabase publishable (or legacy anon) key. Never use a service-role key here.
2. In **Settings → Pages**, set the source to **GitHub Actions**.
3. Push to `main` or run **Deploy to GitHub Pages** from the repository’s **Actions** tab. The workflow builds the app and deploys it automatically.
4. In Supabase, open **Authentication → URL Configuration** and allow the deployed Pages URL for redirects. For this repository, add `https://wasiq063.github.io/supabase-project-nest/` to the redirect URLs and use it as the site URL if this is the primary deployment.

The workflow configures the repository subpath and a fallback page so direct links and browser refreshes work on GitHub Pages. If using a custom domain, add a repository Actions variable named `VITE_BASE_PATH` with the value `/`.

The local `.env` file is not uploaded to GitHub Pages. Add the public Supabase values as the Actions variables above; do not commit `.env` or expose any service-role key.

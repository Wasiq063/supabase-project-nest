# Grito for Gym

Grito for Gym is a student concept for brown rice protein shake pickup at Habib
University, Karachi. The public prototype compares the proposed one-time and
weekly options and ends at a demo review. It accepts no orders, payments,
reservations, or expressions of interest.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://supabase-project-nest.lovable.app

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

The pitch path runs without Supabase credentials. Start at `/`, compare both
shaker policies at `/subscribe`, and open the demo review at `/checkout`.
For optional access to existing accounts, copy `.env.example` to `.env` and
configure the project URLs and publishable key. Keep service-role keys out of
client variables and version control.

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

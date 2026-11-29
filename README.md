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

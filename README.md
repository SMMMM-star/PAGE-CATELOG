# Threads & Petals — storefront

Frontend-only Next.js storefront for a handmade handloom brand. No database,
no auth, no API routes — all data comes from sample data in `lib/mock-data.ts`
behind a small query layer in `lib/queries.ts`, ready to be swapped for
Supabase later.

## TODO(Claude Code) — where the backend plugs in

- `lib/queries.ts` — TODO(Claude Code): replace mock with Supabase (all read
  queries: settings, categories, products, featured, by-slug, related).
  The Supabase tables already exist and are seeded (see Database below).
- `lib/orders.ts` — TODO(Claude Code): supabase.rpc('place_order')
  (order placement is currently a mocked 800ms call; the `orders` and
  `order_items` tables are ready to receive inserts)

## Database

A Supabase database is provisioned and seeded, mirroring the frontend data
layer exactly: `categories`, `products`, `store_settings` (public read-only),
and `orders` / `order_items` (insert-only for the storefront; only the
service role can read or update orders — for the future admin panel).

Everything else (pages, cart, checkout form) imports only from those two
modules, so replacing them is enough.

## Scripts

- `npm run dev` — start the dev server
- `npm run build` — production build
- `npm run typecheck` — TypeScript check

## Setup

Copy `.env.example` to `.env` and fill in the Supabase values when the backend
is added.

# Project memory

## Product intent & audience

- E-commerce storefront for "Threads And Petals," a handmade Indian brand (likely apparel/textiles + floral/craft goods).
- Mobile-first shoppers; storefront is a Next.js frontend with mock data (no backend yet).
- Core flows: product catalog browsing, cart (Zustand), full checkout ending in WhatsApp order integration (common for Indian small businesses).

## Brand personality & voice

- Handcrafted, artisanal, warm; Indian heritage aesthetic implied by brand name and WhatsApp checkout.

## Visual design & UX direction

- Mobile-first layout is a primary constraint; desktop should be an enhancement, not afterthought.
- Full-page flows expected: catalog, product detail, cart, checkout, order confirmation.

## Decisions, constraints & rationale

- Stack: Next.js (App Router), Tailwind CSS, shadcn/ui, lucide-react, Zustand for cart state (per template and project setup; see `.bolt/prompt` for global authoring rules).
- Mock data drives the catalog; no real backend/database in play yet.
- Checkout culminates in a WhatsApp message (order details handed off to WhatsApp rather than a payment gateway).
- Next.js version was upgraded at some point; a stale `.next` cache once caused "Could not find module ... app-router.js ... React Client Manifest" errors. Fix: clear build cache and rebuild. If similar RSC manifest errors reappear, suspect cache staleness first, not code.
- "use client" directives required on hook-using components treated as Server Components ( recurring error class to watch).

## Open questions & assumptions

- Assumed: single-currency (INR) pricing; shipping/payment handled outside the app via WhatsApp.
- Unknown: whether mock data will later be replaced by a real backend/CMS; product taxonomy and catalog size.
- Unknown: exact brand colors/typography — not yet established in memory.
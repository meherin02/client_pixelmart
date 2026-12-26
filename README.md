# PixelMart Client

Next.js 15 (App Router) + TypeScript frontend for PixelMart, a multi-vendor digital product marketplace.

## Setup

```bash
cp .env.example .env.local
npm install
npm run dev
npm run typecheck
npm run build
```

Default URL: `http://localhost:3000`.

## Environment variables

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Browser | Express API base URL (`http://localhost:4000/api`) |
| `NEXT_PUBLIC_AUTH_URL` | Browser | Better Auth base URL (same origin as client) |
| `NEXT_PUBLIC_GOOGLE_ENABLED` | Browser | `true` to show the Google sign-in button when OAuth is configured |
| `BETTER_AUTH_URL` | Server | Auth issuer/audience and base URL |
| `BETTER_AUTH_SECRET` | Server | 32+ character secret shared with the API's JWKS verification |
| `MONGODB_URI` | Server | MongoDB replica-set connection string for the Better Auth adapter |
| `MONGODB_DATABASE` | Server | Database name |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Server | Optional Google social login (new users receive Buyer role) |

Never place MongoDB, auth, payment, AI, or storage secrets in `NEXT_PUBLIC_*` variables.

## Key npm packages

`next`, `react`, `react-dom`, `better-auth`, `@better-auth/mongo-adapter`, `mongodb`, `framer-motion`, `lucide-react`, `sonner`, `recharts`, `react-is`, `tailwindcss`, `@tailwindcss/postcss`, `daisyui`, `typescript`.

## Structure

- `src/app/(public)/` — public shell and Home, Explore, Product Details, Become a Seller, About, Contact, Login, Register, Checkout, Payment status, Privacy, Terms, Unauthorized, Wishlist, Compare, Creator profiles.
- `src/app/(dashboard)/` — role-aware dashboard shell and Buyer/Seller/Admin pages.
- `src/components/` — shared header, footer, cards, forms, motion primitives, cart/compare/wishlist context.
- `src/features/` — purchase panel, review panel, dashboard hooks, charts and profile form.
- `src/lib/` — Better Auth config, JWT token helper, typed API clients, shared types.
- `scripts/generate-assets.mjs` — regenerates the original editorial SVG covers and avatars in `public/assets/`.

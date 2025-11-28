# Jai Mata Di Enterprises — Medical Wholesale (Next.js + TypeScript)

A production-ready Next.js website for Jai Mata Di Enterprises, a medical wholesaler in Katihar, Bihar. Built with the App Router, Tailwind v4, Framer Motion, server-side paginated product API, admin area with mock CRUD, strong SEO/A11y, and deployment-ready config.

## Tech Stack
- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- Framer Motion
- Server Components with Route Handlers (API)
- Mock in-memory repositories (Mongo-ready design)

## Quick Start
1) Install dependencies
```bash
npm install
```
2) Run dev server
```bash
npm run dev
# http://localhost:3000
```
3) Build and run
```bash
npm run build && npm start
```

## Environment Variables
Create a `.env.local` (or use the provided `.env.example`) with any of the below:

```env
# Analytics (optional)
NEXT_PUBLIC_PLAUSIBLE_DOMAIN=yourdomain.com
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX

# Google Search Console (optional)
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=your_verification_token
```

Notes:
- If `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` is set, Plausible is injected.
- If `NEXT_PUBLIC_GA_ID` is set, Google Analytics (gtag) is injected.
- If `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` is set, the meta verification tag is added.

## Scripts
- `npm run dev` — Start Next.js dev
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run lint` — Run ESLint

## Project Structure (high-level)
```
app/
  api/                 # Route handlers (server APIs)
  (pages)              # App router pages
components/            # UI components
lib/                   # Domain types and repositories
public/                # Static assets (logo, images)
```

Key files:
- `app/layout.tsx`: SEO metadata, fonts, Header/Footer, analytics, ToastProvider
- `app/page.tsx`: Home (hero, banner, cards, stats, testimonials, contact snippet)
- `app/shop/page.tsx`: Shop listing with server-side pagination, filters, sorting
- `app/product/[id]/page.tsx`: Product detail
- `app/contact/page.tsx`: Contact form + map
- `app/about/page.tsx`: About copy + process + journey
- `app/admin/*`: Admin area (guarded by cookie) with mock listings
- `lib/repo/*`: Mock in-memory repositories (products, shops, orders)
- `app/api/*`: APIs for products, orders, admin endpoints

## API Overview

Public:
- `GET /api/products?page=1&pageSize=12&search=&category=&sort=relevance|price_asc|price_desc|newest`
  - Response: `{ items[], totalCount, page, pageSize, totalPages }`
- `GET /api/products/:id` — product detail
- `POST /api/orders` — create an order (mock)
- `POST /api/contact` — contact form submission (mock)

Admin (cookie guard: `role=admin`):
- `GET /api/admin/products` — list products with pagination/filter
- `GET /api/admin/shops` — list shops
- `POST /api/admin/shops` — create shop
- `DELETE /api/admin/shops/:id` — delete shop
- `GET /api/admin/orders` — list orders
- `PUT /api/admin/orders/:id` — update order status

Auth (mock):
- `POST /api/auth/mock-login` — sets `role` cookie to `admin` when using demo credentials
- `POST /api/auth/logout` — clears `role` cookie

Demo admin credentials:
- Email: `admin@demo.com`
- Password: `demo123`

## Admin Access (demo)
1) Go to `/account`
2) Login with demo credentials above
3) Navigate to `/admin` to manage mock products/shops/orders

## Design System & A11y
- Palette inspired by the provided logo (saffron/gold/maroon)
- Buttons and cards with gradients and soft shadows
- Framer Motion micro-animations (hero, cards, pagination, toasts)
- Accessibility:
  - Skip link, labelled nav/regions
  - Descriptive image alts and `aria-live` for toasts
  - Tables with captions and `scope` attributes

## Testing Plan
Unit (Jest)
- Utilities (pagination window builder in `components/Pagination.tsx`)
- Repository functions (`lib/repo/products.ts`, query/filter/sort behavior)

E2E (Playwright)
- Happy path browse:
  - Visit `/`, navigate to `/shop`, apply a filter, open a product, return
- Account & Admin:
  - Login with demo credentials at `/account`, reach `/admin`, see lists
- Contact:
  - Submit contact form and expect 200 response (mock)

Suggested scripts (add if needed):
```json
{
  "scripts": {
    "test": "jest",
    "test:e2e": "playwright test"
  }
}
```

## Deployment (Vercel)
- Push repository to GitHub
- Import into Vercel and set env variables as required
- Ensure `NEXT_PUBLIC_*` analytics and Search Console vars are configured
- Optionally add:
  - `app/icon.png` for app icon
  - `app/sitemap.ts` and `app/robots.ts` for SEO

## Notes
- Data is mock/in-memory. For MongoDB:
  - Replace repos in `lib/repo/*` with MongoDB models
  - Update API handlers to call DB instead of memory
- All styling aligns with the brand’s logo colors and maintains accessible contrast. 

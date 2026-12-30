# Carolinas Lax

Directory of youth lacrosse clubs, rec leagues, tryouts, and registration deadlines across South Carolina and North Carolina.

The site includes:

- 66 verified SC/NC clubs and rec leagues
- 44 Instagram handles
- 54 dated 2026–2027 events
- 13 regional SEO landing pages under `/regions/[slug]`
- 66 individual club SEO pages under `/clubs/[slug]`
- `/tryouts` calendar of upcoming dated tryouts and registration deadlines
- `/about` page covering directory scope and listing methodology
- Generated Open Graph images for the home page, club pages, and region pages
- `/sitemap.xml`, `/robots.txt`, and `/llms.txt`
- JSON-LD schema for the site, clubs, events, FAQs, and breadcrumbs
- Newsletter capture in the top-left header and on the second club/event card click
- A Sponsorship section at the bottom of the home and region pages

## Local setup

Requirements: Node.js 20+ and npm.

```bash
npm install
cp .env.example .env.local   # optional; see Environment variables
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Production build:

```bash
npm run build
npm start
```

`npm run build` runs `check:schema` first. That script inspects every generated `SportsEvent` across all 66 clubs and fails if a `startDate` is in the past while a later event date exists, or if a date is not valid ISO-8601.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_STRIPE_SPONSOR_URL` | No | Stripe Payment Link (or other checkout URL) for the **Become a sponsor** button. If this is unset, the Sponsorship section shows an inquiry form instead. |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical site URL used by metadata, sitemap, robots, and JSON-LD. On Vercel this falls back to `VERCEL_PROJECT_PRODUCTION_URL`, then `https://www.carolinaslax.com`. |

Example `.env.local`:

```bash
NEXT_PUBLIC_STRIPE_SPONSOR_URL=https://buy.stripe.com/your-payment-link
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

`NEXT_PUBLIC_*` values are inlined at build time. After changing them on Vercel, redeploy.

## Deploy to Vercel

1. Push this repository to GitHub (`gnasleguf/carolinas-youth-lax`).
2. Open [https://vercel.com/new](https://vercel.com/new) and import the repo.
3. Framework preset: **Next.js**. Leave the default build command (`npm run build`) and output settings.
4. Add environment variables:
   - `NEXT_PUBLIC_STRIPE_SPONSOR_URL` — your Stripe sponsor checkout URL
   - `NEXT_PUBLIC_SITE_URL` — optional; set this to the production domain after it is assigned
5. Deploy.

Newsletter signups and listing/sponsorship inquiries are accepted by `/api/subscribe` and `/api/submit`. On Vercel they are written to runtime logs (and best-effort `/tmp` files, which are ephemeral on serverless).

## Project layout

- `app/` — App Router pages, generated Open Graph images, `sitemap.ts`, `robots.ts`, `llms.txt`, and API routes
- `components/` — directory UI, newsletter capture, second-click modal, sponsorship
- `data/clubs.json` — club, Instagram, and 2026–2027 event records
- `lib/` — data helpers, date parsing, FAQ copy, and JSON-LD builders
- `scripts/check-sports-events.ts` — build-time guard for stale or invalid `SportsEvent` dates

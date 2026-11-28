---
type: architecture
slug: storefront-foundation
status: agreed
version: 2
date: 2026-11-27
author: juanjonegris
sources: [.agents/epics/storefront-foundation/prd.md]
mode: brownfield
areas: [api, web, types, infra]
---

# Architecture — Storefront foundation

PRD: [prd.md](prd.md) · Spanish reading copy: [architecture.es.md](architecture.es.md). This English file is the
source for `plan-slice-epic`.

Changes in version 2 (2026-11-27): findability (PRD version 2). A dedicated open-source search engine behind the
existing search port serves search, suggestions and the faceted product list; its spike replaces the earlier
"translations and search" spike.

## Problem and goals

The public site must become a store that looks and works like a real one: a realistic clothing-and-accessories demo
catalog, findability (category menu, breadcrumbs, faceted filters, and a search that tolerates typos, ignores
accents, knows synonyms and suggests while typing, answering suggestions in under 100 ms and results in under
300 ms), a product page with size and color variants, a cart that is
not lost, and checkout as a guest or with an account, ending in a test-mode payment with a provider that operates
with merchants in Uruguay. It must be mobile-first, in `es` and `en`, priced in UYU, and score 90+ on mobile
Lighthouse. Nothing specific to the demo brand or to clothing may enter the core (PRD hypothesis: a buyer completes
a purchase on a phone in under 3 minutes, finds a named product in under 30 seconds, and 3 of 5 prospective
sellers would use it).

## Approaches considered

| Option                                                                                                              | Pros                                                                                       | Cons                                                              | Chosen? |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- | ------- |
| A. Evolve the existing schema and API; the storefront consumes the API through Server Components and Server Actions | Reuses cart, orders, payments, search, auth and the email queue; keeps the repo's layering | Needs migrations on existing tables (products, order items)       | Yes     |
| B. Storefront first on mocked data, API afterwards                                                                  | Visible design progress early                                                              | Double work; the hard parts (variants, payment) are left for last | No      |
| C. Adopt a headless commerce engine (e.g. Medusa)                                                                   | Variants and checkout already solved                                                       | Throws away the current backend and contradicts the chosen stack  | No      |

Search engine (the second main decision):

| Option                                                                                       | Pros                                                                                                                                                 | Cons                                                                                             | Chosen?             |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------- |
| a. PostgreSQL boosted (accent and trigram extensions for typos, facets in SQL)               | No new infrastructure                                                                                                                                | Synonyms, relevance tuning and facet counts are built by hand; hard to feel instant while typing | Fallback            |
| b. Dedicated open-source search engine (Meilisearch, MIT licence, one more Docker container) | Typo tolerance, synonyms, facet counts, per-locale indexes and millisecond answers out of the box; fits the existing search port as one more adapter | One more service to run; the index must be kept in sync with the catalog                         | Yes (pending spike) |
| c. Hosted search service (e.g. Algolia)                                                      | Most powerful, nothing to run                                                                                                                        | Limited free tier and a closed vendor, the lock-in the PRD wants to avoid                        | No                  |

## Recommended approach

Option A. The catalog gains a generic options-and-variants model and per-locale product translations; stock moves
from the product to the variant. The storefront is rebuilt as Server Components on top of the existing catalog,
category and search endpoints, with small client islands for the variant picker, the search box and the cart.
Search, suggestions and the faceted product list all go through the existing search port, now backed by a dedicated
search engine with one index per locale; a background job keeps the index in sync when the catalog changes, and the
PostgreSQL provider stays as the fallback. The cart moves from
browser-only storage to the existing Redis-backed cart API, keyed by a guest session cookie and merged into the
user's cart on login. Checkout creates an order that keeps a snapshot of the buyer's email, shipping address and
shipping cost, then hands off to the payment provider through a generalized payment port that returns the buyer's
next action (a redirect in the MVP). The provider's webhook confirms the payment, which decrements stock and
enqueues the confirmation email through the existing queue. The demo brand lives in the two fork points and a demo
dataset that the seed loads apart from the core seed.

## Key decisions

- **Stack and libraries:** the existing stack. Additions:
  - a dedicated search engine (Meilisearch, open source, MIT) as one more Docker service, and its client library,
    pending the search spike;
  - the payment provider's SDK, if the payment spike shows one is needed (it must be open source or free to use).
- **Data model:**
  - Product → product options (e.g. "Size" with values S, M, L) → product variants (one per combination, each with
    its SKU, stock and an optional price override). Option names and values are data; the core knows no category.
  - Product translations: one row per product and locale for the customer-facing text (name, description). The
    default locale is `es`.
  - Cart lines and order items reference a variant, not a product.
  - Orders keep a snapshot of the buyer's email, shipping address and shipping cost, so guest orders are complete
    and the confirmation email reaches guests.
  - Prices stay as decimal amounts; the currency is one per store, from config (UYU).
  - Search index: one document per product and locale, holding its translated text, category path, the option
    values of its variants (for facets), price range and stock state. The index is derived data: PostgreSQL stays
    the source of truth, and the index can be rebuilt from it at any time.
  - Synonyms: a list per locale, shipped with the demo dataset and pushed to the search engine on reindex.
  - Storage: PostgreSQL via Prisma for all of the above; Redis for carts (already the case); MinIO for product
    images (already the case); the search engine's own storage for the index.
- **Boundaries:**
  - Buyer accounts reuse the existing auth (session cookie holding the JWT, `CUSTOMER` role). The storefront gets
    its own login and registration pages; the admin login stays as it is, and redirects depend on the role.
  - Guests are identified by a session id in a cookie, which the cart API already supports.
  - Payment card data never touches the platform: the provider's hosted page collects it.
  - Webhooks are verified once, in the API; the web app only forwards the raw body.
- **Provider ports:**
  - The payment port is generalized: starting a payment returns the buyer's next action (redirect to a URL, or
    confirm with a client token) instead of a Stripe-shaped client secret.
  - Several adapters can be registered; config says which ones are active. The MVP activates one.
  - The first real adapter is chosen by the payment spike. The stub adapter stays the default with empty keys.
  - The search port grows: search takes filters and a sort and returns facet counts; an empty query means "browse",
    so the product list and search share one path; suggestions return products and categories. A new search-engine
    adapter joins the PostgreSQL and stub adapters. With no search-engine host configured, the PostgreSQL adapter
    answers (without synonyms), so the API boots and CI passes.
- **Other:**
  - Stock is not reserved during checkout: it is checked when the order is created and decremented when the payment
    is confirmed (today's behavior). Accepted risk: under peak demand two buyers can pay for the last unit.
  - Rendering: Server Components with the existing tag-based cache for catalog reads; the cart and variant picker
    are client islands; images go through `next/image`.
  - Findability: filters live in the URL (shareable and indexable); the category menu and breadcrumbs come from the
    category tree; the no-results page uses the engine's suggestions and the top categories.
  - Index sync: catalog writes (product, variant, translation, stock, category) enqueue a reindex job for the
    affected products on a BullMQ queue owned by the search module; a full reindex stays available to admins.
    Search results may lag a catalog write by a few seconds; the product page always reads PostgreSQL, so stock
    and price shown before buying are exact.
  - Flat-rate shipping and the free-shipping threshold are store config, not code.
  - The demo catalog is a dataset (data plus photos) loaded by the seed, separate from the core seed, so a fork can
    replace or drop it.

## Areas touched

- `apps/api`:
  - `products`: options, variants and translations; stock per variant.
  - `cart`: lines reference a variant.
  - `orders`: variant-based items; buyer email, address and shipping snapshot; shipping cost from config.
  - `payments`: generalized port, provider registry, the first local-provider adapter.
  - `search`: richer port (filters, sort, facets, category suggestions), a search-engine adapter with per-locale
    indexes and synonyms, and an index-sync queue fed by catalog writes.
  - `auth`: no new module; storefront registration uses the existing endpoint.
  - `categories`: read as they are (tree and by slug).
  - Config: store currency, shipping rates, active payment providers.
- `apps/web`: every storefront route under `src/app/[locale]/` except `admin/` (home, categories, product list,
  product page, search, cart, checkout, confirmation, login, registration, informational pages); Server Actions for
  cart, checkout and auth; the payment-return and webhook routes; `es` and `en` messages.
- `packages/types`: product (options, variants, translations), cart, order (checkout request, buyer snapshot),
  payment (next action) contracts.
- Admin: only what the new catalog model forces (the admin product form must keep working with variants). A full
  variant editor belongs to the admin epic.
- `packages/types` also: search request (filters, sort) and response (facet counts), suggestions with categories.
- infra: a search-engine service in `docker-compose.yml` (and in production); new env keys for the payment provider,
  the search engine and store config; the demo dataset with its photos and synonym lists.

## Data and storage

| Data point                          | Stored in                                             | Read through                                                | Written by                              |
| ----------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------- | --------------------------------------- |
| Product options and variants        | PostgreSQL (new entities)                             | products repository → product list and detail endpoints     | demo seed; admin product form (minimal) |
| Stock per variant                   | PostgreSQL, on the variant (moves from `Product`)     | products repository; orders when confirming payment         | demo seed; admin; payment confirmation  |
| Product translations (`es`, `en`)   | PostgreSQL (new entity)                               | products and search, by request locale                      | demo seed; admin product form (minimal) |
| Categories                          | PostgreSQL `Category` (existing)                      | categories repository → tree and by-slug endpoints          | demo seed; admin                        |
| Cart                                | Redis `cart:guest:<id>` / `cart:user:<id>` (existing) | cart repository → cart endpoints                            | storefront cart actions; merge on login |
| Buyer email, address, shipping cost | PostgreSQL, snapshot on `Order` (new fields)          | orders repository                                           | checkout                                |
| Payments and webhook events         | PostgreSQL `Payment`, `WebhookEvent` (existing)       | payments repository                                         | payments service; provider webhook      |
| Product images                      | MinIO objects + `ProductImage` (existing)             | product endpoints → `next/image`                            | demo seed; admin upload                 |
| Store currency, shipping rates      | API config (env)                                      | config service                                              | deployment                              |
| Search index (per locale)           | Search engine (new service)                           | search service → search, suggest and product-list endpoints | index-sync job; admin full reindex      |
| Synonyms (per locale)               | Demo dataset → search engine settings                 | search engine                                               | demo seed; reindex                      |

- Queues: the existing email queue for the order confirmation; a new index-sync queue in the search module.
- Schema change: yes (variants, options, translations, order snapshot, order items and cart lines per variant),
  through the `schema-migration` skill. Moving stock and price from the product to the variant needs a data
  migration for existing rows (one default variant per existing product). The PostgreSQL fallback's GENERATED search
  column must follow the text into the translations; the search spike says how, and `schema-migration` handles the
  known `migrate dev` drift.

## Provider ports and config

- Changed port: `payments/providers/payment-provider.interface.ts`. Starting a payment returns a next action; the
  webhook verification stays. Adapters are registered by provider name and enabled by config.
- New adapter: the provider chosen by the payment spike (Mercado Pago is the leading candidate). With empty keys the
  stub adapter answers instead and simulates a successful redirect and webhook, so the API boots and CI passes.
- Env keys (all defaulting to `''` or a safe value): the provider's access token and webhook secret, the list of
  active providers, the store currency (replacing `STRIPE_CURRENCY`), the flat shipping rate and the free-shipping
  threshold, the search-engine host and API key (`SEARCH_PROVIDER` gains the new engine as a value). Each one goes
  into the zod schema in `apps/api/src/config/configuration.ts` and `.env.example`.
- Changed port: `search/providers/search-provider.interface.ts` (filters, sort, facets, category suggestions, a real
  reindex). The new adapter pushes the synonym lists on reindex; the PostgreSQL adapter implements facets in SQL so
  the fallback keeps the same contract.

## Fork impact

- White-label core: every client gets it. The demo store is the core's own starting point.
- Fork points: `brand.ts` (name, contact, locales) and `globals.css` (visual tokens) are filled for the demo brand;
  no brand or category value lives anywhere else. The demo dataset is separate so a fork replaces it.
- Merging upstream into existing forks: several migrations (including the stock-and-price data migration), new env
  keys, a new Docker service (the search engine) and its first full reindex, and new `es`/`en` messages. There are
  no client forks yet, so the cost today is zero. Each fork brings its own synonym lists with its catalog.

## Fixed rules to respect

- `apps/api` layers: Controller → Service → Repository; services never inject `PrismaService` (the FTS provider is
  the existing exception).
- Every DTO field has a `class-validator` decorator and `@ApiProperty`.
- Shared shapes only from `@repo/types`; no imports across apps; no decorators in `packages/types`.
- `apps/web`: Server Components by default; mutations are Server Actions validated with Zod; `Link` from
  `i18n/navigation`; the session cookie name comes from `lib/auth.ts`.
- Every mutation (cart, order, payment, registration) is logged with a dot-namespaced event and `requestId`; no
  card data, tokens or secrets in logs.
- No `any`, and no escape hatches for type errors.
- Every external service sits behind a port with a stub adapter.

## Testing approach

- Unit tests for the changed services (products, cart, orders, payments, search) built on `apps/api/test/factories/`,
  with new factories for variants and translations.
- Playwright: extend `checkout.spec.ts` into the full journey (home → category → product with a chosen variant →
  cart → guest checkout → stub payment → confirmation), plus a logged-in checkout. Mobile viewport. `data-testid`
  selectors only. A findability spec: a search with a typo and with an accent-less word finds the product, a facet
  filter narrows the list and survives a reload (filters in the URL).
- Unit tests for the index-sync job and for both search adapters against the same contract (facets, sort, empty
  query as browse).
- Search speed (PRD metric): server timings for suggest and search over the demo catalog, checked at the 95th
  percentile, outside the CI gates.
- Lighthouse on mobile for the main pages as a measured check (PRD metric), outside the CI gates.
- The gates are the ones `/validate` runs: format, lint, typecheck, test, build.

## Languages and audiences

- Every interface string has `es` and `en` messages; `es` is the default locale. Product text comes from the
  translations per locale.
- Audiences: store customers (guest or logged in) on the whole site; the store owner only through the demo seed
  and the minimal admin change.

## Missing pieces

- Variants, options and translations in the catalog model.
- A buyer snapshot (email, address, shipping) on orders.
- A generalized payment port and a local-provider adapter.
- Storefront login and registration pages (today the only login is the admin one).
- Store config for currency and shipping.
- A search-engine adapter, the index-sync queue, facets and sorting in the search contract, category suggestions.
- A header search box with suggestions, a category menu (drawer on phones), breadcrumbs, a faceted product list and
  a no-results page.
- Synonym lists for the demo catalog in `es` and `en`.
- A demo dataset with licensed photos.
- Header, footer and navigation; a design system of storefront components on the existing shadcn base.
- Order confirmation copy for guests in `es` and `en`.
- Non-code work from the PRD: visual direction, wireframes, catalog content and copy, the demo brand's name and tone,
  and the script for showing the store to sellers.

## Spikes and experiments

```
Question:      Which payment provider operating with Uruguayan merchants goes first, and what does its test-mode
               redirect + webhook flow look like? Does Stripe really not accept merchants in Uruguay?
Spike:         Compare Mercado Pago, dLocal and Plexo (merchant onboarding in Uruguay, fees, UYU support, test
               mode, redirect checkout, webhook signing, SDK licence), then run one test payment with the leading
               candidate's sandbox. Timebox 2 days.
Decision rule: choose Mercado Pago if its sandbox completes a UYU redirect payment with a signed webhook; choose
               the next candidate that does if it doesn't; keep redirect over embedded unless no candidate offers it.
Deliverable:   A comparison note (table plus recommendation) and the exact next-action and webhook shapes the
               generalized port must carry.
```

```
Question:      Does a dedicated search engine meet the findability targets clearly better than a boosted PostgreSQL,
               with per-locale product text, and at what operating cost?
Spike:         Load the demo catalog (or a 50-product sample) with `es`/`en` text into Meilisearch and into PostgreSQL
               with the accent and trigram extensions. Run the same query set on both: typos ("remra"), missing
               accents ("pantalon"), synonyms ("buzo" / "sudadera"), facet counts by size, color and price, and
               prefix suggestions. Measure 95th-percentile latency for suggest and search, and the memory used by the
               engine container. Note how the PostgreSQL fallback's search column follows the translations.
               Timebox 2 days.
Decision rule: choose Meilisearch if it passes the query set and meets 100 ms / 300 ms while PostgreSQL misses
               typos or synonyms; choose boosted PostgreSQL (no new service) if both pass the query set and meet the
               targets; if the engine needs more memory than the target VPS can spare, choose PostgreSQL and record
               what is lost.
Deliverable:   A short note with the query-set results table, latencies, memory use, the chosen provider, the index
               document shape per locale, and the migration notes for the PostgreSQL fallback.
```

## Open questions

- [ ] Stock reservation during checkout and what "peak demand" means in numbers. Settled by: a load target from the
      business, then a load test; until then no reservation (accepted risk).
- [ ] Several payment providers visible to the buyer at once (choice at checkout). Settled by: the payment spike and
      a business need; the port already allows it.
- [ ] Long-term white-label strategy (fork per client or configuration with per-client extensions). Settled by: an
      evaluation once the base is finished (PRD open question).
- [ ] Source and licence of the demo product photos. Settled by: the design and content work (PRD open question).
- [ ] Demo shipping rate and free-shipping threshold. Settled by: a business decision; they are config, so any value
      works for the build.
- [ ] Same confirmation email for guests and account holders, or different copy. Settled by: a business decision
      (PRD open question).
- [ ] Acceptable share of searches with no results. Settled by: search logs once there is traffic (PRD open
      question).
- [ ] Synonym editing by the store owner. Settled by: the admin epic; until then synonyms ship with the dataset.
- [ ] The production VPS size, which bounds the search engine's memory. Settled by: the search spike and the
      deployment plan.
- [ ] How much of the admin product form must change for variants and translations in this epic. Settled by:
      `plan-slice-epic`, keeping it to the minimum the storefront needs.

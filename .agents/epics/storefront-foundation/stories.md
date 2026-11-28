---
type: stories
slug: storefront-foundation
status: agreed
version: 1
date: 2026-11-27
author: juanjonegris
sources:
  - .agents/epics/storefront-foundation/prd.md
  - .agents/epics/storefront-foundation/architecture.md
mode: brownfield
areas: [api, web, types, infra, design, content, marketing]
---

# Stories — Storefront foundation

Spanish reading copy: [stories.es.md](stories.es.md). This English file is the source for the GitHub issues.

## Epic issue

- **Title**: Epic: Storefront foundation
- **Body**: Turn the public site into a store that looks and works like a real one, so a seller can picture their
  own products in it: a realistic clothing-and-accessories demo catalog, easy navigation and a fast search that
  tolerates typos, a product page with variants, a cart that is not lost, and checkout as a guest or with an account
  ending in a test-mode payment with a provider that operates in Uruguay. Mobile-first, in `es` and `en`, priced in
  UYU, Lighthouse 90+ on mobile. It includes design, content and marketing work as well as code. Replaces the
  planning issue #3. PRD: `.agents/epics/storefront-foundation/prd.md` · Architecture: `architecture.md` · Stories:
  `stories.md`.
- **Labels**: enhancement · **GitHub**: #4

## Conventions every story inherits

- **Code stories** (areas `Storefront`, `API`, `Platform`): story workflow `/story-spec GH-<n>` → `/story-plan` →
  `/story-implement` → `/story-validate` → `/story-review` → `/story-fix` → `/story-retro`, with artifacts in
  `.agents/stories/GH-<n>-<slug>/`. Branches `GH-<n>-<slug>` (`.claude/shared/story/story-identifiers.md`); never
  work on `main`. New services get unit tests on `apps/api/test/factories/`; user-facing flows get or update a
  Playwright spec with `data-testid` selectors. The last acceptance bullet is "`/story-validate GH-<n>` passes"
  (format, lint, typecheck, test, build). Rules: `CLAUDE.md` hard constraints and the `.claude/rules/**` file for
  each area.
- **Non-code stories** (areas `Design`, `Content`, `Marketing`): worked with Claude Chat or Design, outside the
  `/story-*` code workflow. The deliverable is a document or set of files committed under
  `docs/storefront-foundation/` on a `GH-<n>-<slug>` branch. The last acceptance bullet is "Reviewed and approved by
  the developer".
- **Spikes** (`[SPIKE]`): time-boxed; the deliverable is a note in the story folder that answers the question with
  the decision rule from `architecture.md`. No production code is merged from a spike.
- **Always:** `es` and `en` for every user-facing text; nothing specific to the demo brand or the clothing category
  in the core; UYU only.

## Stories

### S1 — [SPIKE] API / Choose the first payment provider for Uruguay

**Issue**

- **Title**: [SPIKE] API / Choose the first payment provider for Uruguay
- **Labels**: enhancement, spike
- **Body**:

  ### User story

  As a platform developer, when I build checkout, I want to know which payment provider operating with Uruguayan
  merchants to integrate first, and the exact shape of its test-mode flow, so that the payment port is generalized
  once and correctly.

  ### Context

  Stripe likely does not accept merchants in Uruguay, so the platform needs a local provider. The architecture
  generalizes the payment port to return the buyer's next action and prefers a redirect to the provider's hosted
  page. Decision rule: choose Mercado Pago if its sandbox completes a UYU redirect payment with a signed webhook;
  otherwise the next candidate that does; keep redirect over embedded unless no candidate offers it. Timebox: 2
  days. PRD: `.agents/epics/storefront-foundation/prd.md` · Architecture: `architecture.md` (Spikes).

  ### Acceptance criteria
  - Mercado Pago, dLocal and Plexo are compared on merchant onboarding in Uruguay, fees, UYU support, test mode,
    redirect checkout, webhook signing and SDK licence.
  - Whether Stripe accepts merchants in Uruguay is confirmed or refuted, with the source.
  - One test payment in UYU is completed in the leading candidate's sandbox, and its webhook is received and
    verified.
  - The decision is recorded with the decision rule applied.

  ### SPIKE deliverable

  A note in the story folder: the comparison table, the recommendation, and the exact next-action and webhook
  shapes the generalized payment port must carry (fields, signature header, idempotency key).

  ### Deployment notes

  none (sandbox credentials stay local and are never committed)

  Blocked by: none

**Planning only** — GitHub: GH-5 · Covers: AC8 · Areas: api (read only), research · Data: none · Wave 1 · Blocked by:
none

### S2 — [SPIKE] API / Compare search engines for findability

**Issue**

- **Title**: [SPIKE] API / Compare search engines for findability
- **Labels**: enhancement, spike
- **Body**:

  ### User story

  As a platform developer, when I build search, I want evidence on whether a dedicated search engine beats a
  boosted PostgreSQL on typos, accents, synonyms, facets and speed, so that the search provider is chosen once.

  ### Context

  The architecture chooses Meilisearch (MIT, one more Docker service) behind the existing search port, with
  PostgreSQL as the fallback, pending this spike. Decision rule: choose Meilisearch if it passes the query set and
  meets 100 ms (suggest) / 300 ms (search) at p95 while PostgreSQL misses typos or synonyms; choose boosted
  PostgreSQL if both pass and meet the targets; if the engine needs more memory than the target VPS can spare,
  choose PostgreSQL and record what is lost. Timebox: 2 days. Architecture: `architecture.md` (Spikes).

  ### Acceptance criteria
  - A sample of about 50 clothing products with `es` and `en` text is loaded into Meilisearch and into PostgreSQL
    with the accent and trigram extensions.
  - The same query set runs on both: typos ("remra"), missing accents ("pantalon"), synonyms ("buzo" / "sudadera"),
    facet counts by size, color and price, and prefix suggestions.
  - p95 latency for suggest and search, and the engine container's memory, are measured.
  - How the PostgreSQL fallback's GENERATED search column follows per-locale translations is written down.
  - The decision is recorded with the decision rule applied.

  ### SPIKE deliverable

  A note in the story folder: the query-set results table, latencies, memory use, the chosen provider, the index
  document shape per locale, and migration notes for the PostgreSQL fallback (for `schema-migration`).

  ### Deployment notes

  none

  Blocked by: none

**Planning only** — GitHub: GH-6 · Covers: AC3 · Areas: api (read only) · Data: Product (sample) · Wave 1 · Blocked by:
none

### S3 — Design / Visual direction, component inventory and mobile wireframes

**Issue**

- **Title**: Design / Visual direction, component inventory and mobile wireframes
- **Labels**: enhancement, design
- **Body**:

  ### User story

  As a seller looking at the demo, when I open the store on my phone, I want it to look like a real, trustworthy
  store and not a template, so that I can picture my products in it.

  ### Context

  The base is a neutral template (option C): no strong brand, but it must not read as "demo" (PRD WRONG signal). The
  visual tokens become the white-label fork point `apps/web/src/app/globals.css`, so the direction must be
  expressible as tokens (colors, type, radius, spacing) on the existing shadcn base. Out of scope: the admin's look.
  PRD: `prd.md` (MVP › Design) · Architecture: `architecture.md`.

  ### Acceptance criteria
  - A visual direction: color palette (light theme, with contrast that passes WCAG AA), type scale, radius and
    spacing, written as values that map to the `globals.css` tokens.
  - A demo logo (SVG) that is neutral and replaceable.
  - An inventory of storefront components (header, category drawer, breadcrumbs, product card, facet filters, search
    box with suggestions, variant picker, gallery, cart line, checkout steps, empty and error states), each marked as
    an existing shadcn component or a new one.
  - Mobile wireframes of the purchase journey: home → category list with filters → search with suggestions →
    product page → cart → checkout (guest and logged in) → confirmation, plus the no-results page.
  - Desktop notes for the same screens where the layout changes.
  - Reviewed and approved by the developer.

  ### Dev Notes

  Inputs: PRD, the reference stores in `docs/E-commerce marca blanca referencias y checklist de características.md`
  (UX references), the current shadcn components in `apps/web/src/components/ui/`. Work in Claude Design or Chat.
  Deliverable in `docs/storefront-foundation/design/` (tokens table, logo, component inventory, wireframe images or
  links).

  ### Deployment notes

  none

  Blocked by: none

**Planning only** — GitHub: GH-7 · Covers: AC13, AC11 · Areas: design · Data: none · Wave 1 · Blocked by: none

### S4 — Marketing / Demo brand, tone of voice, seller script and informational copy

**Issue**

- **Title**: Marketing / Demo brand, tone of voice, seller script and informational copy
- **Labels**: enhancement, marketing
- **Body**:

  ### User story

  As the developer showing the platform to a prospective seller, when I present the demo, I want a credible brand
  name, a consistent tone and a short script, so that the seller sees a real store and I can measure whether they
  would use it.

  ### Context

  The PRD measures success with 5 seller interviews (3 of 5 would use it; 0 of 5 call it "a demo"). The script is
  the measuring tool. The brand name and contact details become `apps/web/src/config/brand.ts` values (fork point
  #1); they must be neutral enough to swap. PRD: `prd.md` (MVP › Marketing, Success metrics).

  ### Acceptance criteria
  - A demo brand name, a one-line tagline and a tone-of-voice guide (3–5 rules, with examples) in `es` and `en`.
  - A seller demo script (about 10 minutes): what to show, the timed tasks (buy on a phone in under 3 minutes; find
    a named product in under 30 seconds) and the interview questions that measure the PRD metrics.
  - Copy for the informational pages in `es` and `en`: about, FAQ, contact, shipping and returns, privacy, terms
    (legal pages as clearly marked templates, not legal advice).
  - Copy for the home hero and the order confirmation (page and email).
  - Reviewed and approved by the developer.

  ### Dev Notes

  Work in Claude Chat. Deliverable in `docs/storefront-foundation/marketing/` (brand, tone guide, script, copy files
  ready to move into `apps/web/src/i18n/messages/`). No personal data in examples.

  ### Deployment notes

  none

  Blocked by: none

**Planning only** — GitHub: GH-8 · Covers: AC14, AC9, AC10 · Areas: marketing · Data: none · Wave 1 · Blocked by: none

### S5 — Content / Demo catalog: products, photos, copy and synonyms

**Issue**

- **Title**: Content / Demo catalog: products, photos, copy and synonyms
- **Labels**: enhancement, content
- **Body**:

  ### User story

  As a seller looking at the demo, when I browse the catalog, I want realistic products with sizes, colors,
  sold-out items and discounts, so that I believe the store can handle my own catalog.

  ### Context

  Option C: a realistic clothing-and-accessories catalog exercises the model (variants, per-variant stock,
  collections). It is data, not core code: the demo dataset is loaded apart from the core seed so a fork replaces it
  (architecture). The visual style of the photos follows S3; names and tone follow S4. The photo licence must allow
  redistribution in a public repo. PRD: `prd.md` (MVP › Content) · Architecture: `architecture.md`.

  ### Acceptance criteria
  - 30–50 products across a category tree of 2 levels (for example, women / men / accessories with subcategories).
  - Each product has options and variants (size and/or color) with per-variant stock; at least 3 products are sold
    out, at least 5 have a sold-out variant, and at least 5 have a discounted price.
  - Name and description for every product in `es` and `en`; prices in UYU.
  - 1–4 photos per product, each with its source and licence recorded.
  - A synonym list per locale (at least 20 groups, e.g. "buzo / sudadera / hoodie").
  - Everything in a machine-readable format the seed can load (the format is agreed with S8).
  - Reviewed and approved by the developer.

  ### Dev Notes

  Work in Claude Chat (copy, synonyms) and a free-licence image source or generated images. Deliverable in
  `docs/storefront-foundation/content/` until S8 moves it into the demo dataset location.

  ### Deployment notes

  none

  Blocked by: S3, S4

**Planning only** — GitHub: GH-9 · Covers: AC12, AC10 · Areas: content · Data: none · Wave 2 · Blocked by: S3, S4

### S6 — API / Catalog variants, options and translations

**Issue**

- **Title**: API / Catalog variants, options and translations
- **Labels**: enhancement
- **Body**:

  ### User story

  As a store customer, when I look at a product, I want to see its sizes and colors with their own stock and its
  text in my language, so that I can choose the right item.

  ### Context

  Architecture decisions: product → options → variants (each with SKU, stock and an optional price override);
  option names and values are data, the core knows no category. Product text moves to per-locale translations
  (default `es`). Stock moves from the product to the variant. This story is API + types + the minimal admin change
  only, because it is the shared catalog contract that S8, S9, S10, S11 and S16 all build on; it would be too large
  with a storefront page. Out of scope: a full variant editor in the admin (admin epic).

  ### Acceptance criteria
  - Products have options and variants; each variant has a SKU, stock and an optional price; existing products get
    one default variant through a data migration, with no loss of stock or price.
  - Product text (name, description) comes from translations; `GET /products` and `GET /products/:slug` return
    the text for the request locale (`Accept-Language`, falling back to `es`), the options, the variants and their
    stock.
  - Order creation and payment confirmation check and decrement stock per variant.
  - The admin product form keeps working: creating and editing a product edits its default variant and its `es`
    text, with no new admin screens.
  - The PostgreSQL search keeps working on the translated text (shape from S2's note).
  - Unit tests for the products and orders services on `test/factories/` (new variant and translation factories).
  - `/story-validate GH-<n>` passes.

  ### Dev Notes

  `apps/api/src/modules/products/` (canonical module): repository maps rows to entities, multi-writes use
  `$transaction`. Orders: `orders.service.ts` stock check and `confirmAndDecrementStock`. Contracts in
  `packages/types/src/product.types.ts`. Admin: `apps/web/src/app/[locale]/admin/products/product-form.tsx` and
  `app/actions/admin/products.ts`. Log `products.variant.*` events with `requestId`.

  ### Deployment notes

  Migration (via `schema-migration`, never `migrate dev`): options, variants, translations, order items per variant,
  the data migration to default variants, and the search column change. No new env keys. Core seed updated to the
  new model.

  Blocked by: S2

**Planning only** — GitHub: GH-10 · Covers: AC4, AC10, AC15 · Areas: api, types, web (admin form) · Data: Product,
ProductOption, ProductVariant, ProductTranslation, OrderItem · Wave 2 · Blocked by: S2

### S7 — Storefront / Site shell: header, footer, category menu, breadcrumbs and theme

**Issue**

- **Title**: Storefront / Site shell: header, footer, category menu, breadcrumbs and theme
- **Labels**: enhancement
- **Body**:

  ### User story

  As a store customer on my phone, when I land on any page, I want a clear header, a category menu and breadcrumbs,
  so that I always know where I am and how to get elsewhere.

  ### Context

  Applies S3's visual direction to the fork points: tokens in `globals.css`, brand values in `brand.ts` (S4's name).
  The category menu and breadcrumbs come from the existing category tree endpoint. Fixes the current pages that use
  `next/link` with a hand-built locale prefix and hard-coded English copy. The header leaves a slot for the search
  box (S13) and the cart count (S11). Web-only on purpose: the category endpoints already exist and need no change.
  Out of scope: search, cart and account behavior.

  ### Acceptance criteria
  - A storefront layout with header (logo, category menu, slots for search, cart and account), footer (links to the
    informational pages, contact from `brand.ts`) and a skip-to-content link.
  - The category menu is hierarchical and opens as a drawer on phones; breadcrumbs render on category and product
    routes.
  - Theme tokens and brand values come from S3 and S4, only in `globals.css` and `brand.ts`.
  - Every existing storefront page uses `Link` from `i18n/navigation` and has its copy in `es.json` and `en.json`.
  - A Playwright spec on a mobile viewport opens the drawer, navigates to a category and checks the breadcrumbs,
    with `data-testid` selectors.
  - `/story-validate GH-<n>` passes.

  ### Dev Notes

  `apps/web/src/app/[locale]/layout.tsx` (shell), new components in `src/components/` (storefront, not `admin/`).
  Read helper for the category tree in `src/lib/api.ts` (`apiFetch` with tags). shadcn `sheet` for the drawer
  (already installed). `GET /categories/tree` in `categories/`.

  ### Deployment notes

  none

  Blocked by: S3

**Planning only** — GitHub: GH-11 · Covers: AC1, AC10, AC13 · Areas: web · Data: Category (read) · Wave 2 · Blocked by:
S3

### S8 — Platform / Demo dataset and seed

**Issue**

- **Title**: Platform / Demo dataset and seed
- **Labels**: enhancement
- **Body**:

  ### User story

  As a platform developer forking for a client, when I set up a store, I want the demo catalog to load with one
  command and to be replaceable without touching the core, so that every environment shows the same realistic store.

  ### Context

  Architecture: the demo catalog is a dataset (data plus photos) loaded by the seed, separate from the core seed, so
  a fork replaces or drops it. Photos go to MinIO through the existing image model. This story is platform-only
  (data and seed), because it has no screen of its own; S9 and S10 show its result.

  ### Acceptance criteria
  - S5's content lives in a demo dataset location outside the core seed, in the format S5 used.
  - One command loads the demo dataset (categories, products, options, variants, translations, photos to MinIO,
    synonyms) and is idempotent.
  - The core seed still works without the demo dataset (an empty store with an admin user).
  - The README explains how a fork replaces or removes the dataset.
  - `/story-validate GH-<n>` passes.

  ### Dev Notes

  `apps/api/prisma/seed.ts` (keep idempotent), the uploads/storage port for MinIO, `ProductImage` with
  `READY` status. Synonyms are stored for S10 to push to the engine.

  ### Deployment notes

  Seed data change (demo dataset). The MinIO bucket must exist (`S3_*` keys already in `.env.example`).

  Blocked by: S5, S6

**Planning only** — GitHub: GH-12 · Covers: AC12 · Areas: api (seed), infra · Data: all catalog entities, MinIO objects ·
Wave 3 · Blocked by: S5, S6

### S9 — Storefront / Product page with variants, gallery and stock

**Issue**

- **Title**: Storefront / Product page with variants, gallery and stock
- **Labels**: enhancement
- **Body**:

  ### User story

  As a store customer, when I open a product, I want to see its photos, pick my size and color and know if it is in
  stock, so that I add the right item to my cart.

  ### Context

  Uses S6's product contract. The product page always reads PostgreSQL through the API, so price and stock are
  exact (architecture). The variant picker is a small client island; the rest is a Server Component. Sold-out
  variants stay visible but cannot be chosen. Web-only on purpose: S6 delivers the API side of the same behavior.
  Out of scope: the cart itself (S11 wires the button to the server
  cart; until then the existing add-to-cart button stays).

  ### Acceptance criteria
  - The product page shows the translated name and description, the price in UYU (with the original price when
    discounted), a gallery with `next/image`, and the option pickers.
  - Choosing a combination shows that variant's stock state (in stock, low, sold out); sold-out combinations are
    disabled.
  - The selected variant is kept in the URL, so a shared link opens the same variant.
  - A Playwright spec picks a variant and checks the stock state on a mobile viewport, with `data-testid`.
  - `/story-validate GH-<n>` passes.

  ### Dev Notes

  `apps/web/src/app/[locale]/products/[slug]/page.tsx`, `getProduct` in `src/lib/api.ts` (tags `products` and
  `product:<slug>`), `e2e/pages/product.page.ts`. Price formatting with `Intl.NumberFormat` and the store currency.

  ### Deployment notes

  none

  Blocked by: S6, S7

**Planning only** — GitHub: GH-13 · Covers: AC4, AC10 · Areas: web · Data: Product, ProductVariant (read) · Wave 3 ·
Blocked by: S6, S7

### S10 — Storefront / Search engine and faceted product list

**Issue**

- **Title**: Storefront / Search engine and faceted product list
- **Labels**: enhancement
- **Body**:

  ### User story

  As a store customer, when I browse a category, I want to filter by size, color, price and stock with counts, and
  sort the results, so that I narrow down to what I want in a few taps.

  ### Context

  Architecture: search and the product list share one path through the search port (an empty query means "browse").
  The port grows filters, sort and facet counts. The provider is the one S2 chose (Meilisearch expected), with one
  index per locale; a BullMQ queue in the search module reindexes products on catalog writes; the PostgreSQL adapter
  implements the same contract as the fallback (no synonyms). Out of scope: the header search box and the
  no-results page (S13).

  ### Acceptance criteria
  - The product list and category pages show facet filters with counts (category, size, color, price range, in
    stock only), sorting (relevance, price, newest) and pagination.
  - Filters, sort and page live in the URL; a reload or a shared link shows the same results.
  - Catalog writes (product, variant, translation, stock, category) update the index within a few seconds; an admin
    full reindex stays available.
  - The API boots and CI passes with no search-engine host configured (PostgreSQL adapter answers).
  - Unit tests for the search service, the index-sync job, and both adapters against the same contract, on
    `test/factories/`.
  - A Playwright spec applies a facet filter, checks the count and the URL, and reloads, with `data-testid`.
  - `/story-validate GH-<n>` passes.

  ### Dev Notes

  `apps/api/src/modules/search/` (port `providers/search-provider.interface.ts`, existing `postgres-fts` and `stub`
  adapters; the FTS provider is the allowed `PrismaService` exception). Queue pattern from `newsletter/`. Contracts in
  `packages/types/src/search.types.ts`. Web: `src/app/[locale]/products/page.tsx` and category routes, reads in
  `src/lib/api.ts`. Log `search.index.*` events.

  ### Deployment notes

  New search-engine service in `docker-compose.yml` (and production); env keys for its host and API key (default
  `''`), `SEARCH_PROVIDER` gains the new value, all in `configuration.ts` and `.env.example`. A full reindex after
  deploy.

  Blocked by: S2, S6, S7

**Planning only** — GitHub: GH-14 · Covers: AC2, AC3 · Areas: api, types, web, infra · Data: search index, Product
(read) · Wave 3 · Blocked by: S2, S6, S7

### S11 — Storefront / Persistent cart on the server

**Issue**

- **Title**: Storefront / Persistent cart on the server
- **Labels**: enhancement
- **Body**:

  ### User story

  As a store customer, when I come back to the store later or from another tab, I want my cart to still be there,
  so that I don't have to search for my items again.

  ### Context

  Architecture: the cart moves from browser-only storage (Zustand + localStorage) to the existing Redis-backed cart
  API, keyed by a guest session cookie. Cart lines reference a variant (S6). The merge into the user's cart on login
  is S14. Out of scope: checkout.

  ### Acceptance criteria
  - Add to cart on the product page adds the selected variant through a Server Action; the header shows the item
    count.
  - The cart page lists lines (photo, name, variant, unit price, quantity, line total), lets the buyer change the
    quantity and remove lines, and shows the subtotal in UYU.
  - The cart survives a reload and a new tab; a guest keeps it through the session cookie until it expires.
  - Quantity cannot exceed the variant's stock; a clear message in `es`/`en` says why.
  - Unit tests for the cart service changes on `test/factories/`.
  - `checkout.spec.ts` is updated: add a variant, reload, the line is still there, with `data-testid`.
  - `/story-validate GH-<n>` passes.

  ### Dev Notes

  `apps/api/src/modules/cart/` (Redis repository, `cart:guest:<id>` keys, session header handling in the
  controller). `apps/web/src/app/actions/cart.ts` (today a stub that reads the literal `'session'` cookie: use
  `SESSION_COOKIE` and the guest cookie), `src/stores/cart.store.ts` (retire it), `components/add-to-cart-button.tsx`.
  Log `cart.*` events.

  ### Deployment notes

  none

  Blocked by: S6, S7

**Planning only** — GitHub: GH-15 · Covers: AC5 · Areas: api, types, web · Data: Redis cart · Wave 3 · Blocked by: S6,
S7

### S12 — Storefront / Informational pages

**Issue**

- **Title**: Storefront / Informational pages
- **Labels**: enhancement
- **Body**:

  ### User story

  As a store customer, when I wonder about shipping, returns or who runs the store, I want clear pages in my
  language, so that I trust the store enough to buy.

  ### Context

  Uses S4's copy. The pages exist today as placeholders under `(info)/`. They are static Server Components with copy
  from the message files. The contact form with email to the admin is out of scope here (it is not in this epic's
  MVP; contact shows the brand email). Single-layer (web) because the pages need no API.

  ### Acceptance criteria
  - About, FAQ, contact, shipping and returns, privacy and terms render S4's copy in `es` and `en`, linked from the
    footer.
  - Each page has its own title and meta description.
  - A Playwright spec opens each page from the footer, with `data-testid`.
  - `/story-validate GH-<n>` passes.

  ### Dev Notes

  `apps/web/src/app/[locale]/(info)/*`, copy in `src/i18n/messages/`. Metadata API per page.

  ### Deployment notes

  none

  Blocked by: S4, S7

**Planning only** — GitHub: GH-16 · Covers: AC9, AC10 · Areas: web · Data: none · Wave 3 · Blocked by: S4, S7

### S13 — Storefront / Header search with suggestions and a no-results page

**Issue**

- **Title**: Storefront / Header search with suggestions and a no-results page
- **Labels**: enhancement
- **Body**:

  ### User story

  As a store customer, when I know what I want, I want to type it in the header and see suggestions as I type, even
  with a typo or without accents, so that I reach the product in seconds.

  ### Context

  Builds on S10's search port and engine. Suggestions return products and categories; synonyms come from S5's lists
  through S8 and are pushed to the engine on reindex. The no-results page offers "did you mean…?" and the top
  categories. Targets: suggestions under 100 ms, results under 300 ms (p95, server side).

  ### Acceptance criteria
  - The header search box shows product and category suggestions while typing; choosing one opens it.
  - Submitting shows the results page, which reuses S10's facets and sorting.
  - "remra" finds "remera", "pantalon" finds "pantalón", and a synonym from the list finds its group, in `es` and
    `en`.
  - The no-results page suggests a correction and the top categories.
  - Server timings for suggest and search are logged; p95 over the demo catalog meets 100 ms / 300 ms.
  - A Playwright spec types a query with a typo, picks a suggestion, and checks the no-results page, with
    `data-testid`.
  - `/story-validate GH-<n>` passes.

  ### Dev Notes

  `GET /search` and `GET /search/suggest` in `search/`; the suggest result gains categories. Client island for the
  search box (debounced), results page under `src/app/[locale]/search/`. Log `search.query.*` with timings (no
  personal data).

  ### Deployment notes

  A reindex after deploy to push the synonyms.

  Blocked by: S10

**Planning only** — GitHub: GH-17 · Covers: AC3 · Areas: api, types, web · Data: search index, synonyms · Wave 4 ·
Blocked by: S10

### S14 — Storefront / Buyer registration, login and cart merge

**Issue**

- **Title**: Storefront / Buyer registration, login and cart merge
- **Labels**: enhancement
- **Body**:

  ### User story

  As a returning store customer, when I want to buy faster next time, I want to create an account and log in from
  the store, keeping what I had in my cart, so that checkout is quicker.

  ### Context

  Architecture: buyer accounts reuse the existing auth (session cookie holding the JWT, `CUSTOMER` role). The
  storefront gets its own login and registration pages; the admin login stays as it is, and redirects depend on the
  role (today the login always sends to `/admin`). On login, the guest cart merges into the user's cart
  (`POST /cart/merge`). Out of scope: order history, profile editing and password reset (PRD non-goals).

  ### Acceptance criteria
  - Registration and login pages in the storefront, with forms validated with Zod and errors in `es`/`en`.
  - After login, a customer returns to where they were (or the home page); an admin goes to the admin.
  - A guest cart merges into the user's cart on login and on registration.
  - The header shows the account state and a logout action.
  - Unit tests for any auth or cart service change on `test/factories/`.
  - A Playwright spec registers, adds to cart as a guest, logs in and finds the line, with `data-testid`.
  - `/story-validate GH-<n>` passes.

  ### Dev Notes

  `apps/api/src/modules/auth/` (`POST /auth/register`, `POST /auth/login`), `cart/` merge. Web:
  `src/app/actions/auth.ts` (`loginAction`, add `registerAction`), `src/lib/auth.ts` (`SESSION_COOKIE`,
  `getCurrentUser`), `src/app/[locale]/login/` (today uses `admin.login` copy). Log `auth.*` events; never log
  passwords or tokens.

  ### Deployment notes

  none

  Blocked by: S11

**Planning only** — GitHub: GH-18 · Covers: AC6, AC5 · Areas: api, web · Data: User, Redis cart · Wave 4 · Blocked by:
S11

### S15 — Storefront / Home page with hero and featured products

**Issue**

- **Title**: Storefront / Home page with hero and featured products
- **Labels**: enhancement
- **Body**:

  ### User story

  As a store customer, when I open the store, I want a home page that shows what it sells and its best products, so
  that I start browsing right away.

  ### Context

  Uses S4's hero copy, S9's product card and S10's list (featured = a sort or a flag on the demo data; no admin
  editing in this epic). The home page is the first Lighthouse page, so it must stay light (Server Component,
  optimized images). Web-only on purpose: it reads endpoints that S6 and S10 already deliver.

  ### Acceptance criteria
  - A hero with S4's copy and a call to action, featured products, and links to the top categories.
  - Copy in `es` and `en`; images through `next/image`.
  - A Playwright spec checks the hero and opens a featured product, with `data-testid`.
  - `/story-validate GH-<n>` passes.

  ### Dev Notes

  `apps/web/src/app/[locale]/page.tsx` (today a placeholder). Reads in `src/lib/api.ts` with cache tags.

  ### Deployment notes

  none

  Blocked by: S9, S10

**Planning only** — GitHub: GH-19 · Covers: AC9, AC11 · Areas: web · Data: Product (read) · Wave 4 · Blocked by: S9,
S10

### S16 — Storefront / Checkout with shipping, order snapshot and stub payment

**Issue**

- **Title**: Storefront / Checkout with shipping, order snapshot and stub payment
- **Labels**: enhancement
- **Body**:

  ### User story

  As a store customer, when my cart is ready, I want to enter my email and address, see the shipping cost and pay,
  as a guest or with my account, so that I complete the purchase quickly from my phone.

  ### Context

  Architecture: the order keeps a snapshot of the buyer's email, shipping address and shipping cost; shipping is a
  flat rate with a free-shipping threshold from config; the store currency is config (UYU, replacing
  `STRIPE_CURRENCY`). The payment port is generalized here to return the buyer's next action, and the stub adapter
  simulates the redirect and the webhook, so the whole journey works before the real provider (S17). Stock is not
  reserved (accepted risk). Out of scope: discount codes, several providers at once.

  ### Acceptance criteria
  - A checkout page for guests (email, address) and for logged-in customers (email prefilled), with errors in
    `es`/`en`.
  - Shipping shows the flat rate, or free above the threshold; the total is in UYU.
  - Placing the order stores the buyer snapshot and returns the next action; with the stub, the buyer lands on a
    confirmation page showing the paid order.
  - The confirmation email is enqueued to the snapshot email, so guests receive it.
  - The API boots and CI passes with all provider keys empty.
  - Unit tests for the orders and payments service changes on `test/factories/`.
  - `checkout.spec.ts` covers the full journey as a guest and as a logged-in customer on a mobile viewport, with
    `data-testid`.
  - `/story-validate GH-<n>` passes.

  ### Dev Notes

  `apps/api/src/modules/orders/` (`create-order.dto.ts` already accepts an unpersisted `shippingAddress`),
  `payments/` (`providers/payment-provider.interface.ts`, `stub.provider.ts`; `payments/` is the reference provider
  port), `src/queues/emails/`. Config in `src/config/configuration.ts`. Web: `src/app/[locale]/checkout/`, a Server
  Action in `src/app/actions/`. Log `orders.order.created` and `payments.*` with `requestId`; no addresses in logs.

  ### Deployment notes

  Migration (via `schema-migration`): buyer snapshot fields on `Order`. Env keys: store currency, flat shipping rate,
  free-shipping threshold, active payment providers (safe defaults), in `configuration.ts` and `.env.example`.

  Blocked by: S11, S14

**Planning only** — GitHub: GH-20 · Covers: AC7, AC8 · Areas: api, types, web · Data: Order, OrderItem, Payment · Wave 5
· Blocked by: S11, S14

### S17 — API / Local payment provider in test mode

**Issue**

- **Title**: API / Local payment provider in test mode
- **Labels**: enhancement
- **Body**:

  ### User story

  As a store customer, when I pay, I want to be taken to a well-known local payment page and come back to my
  confirmation, so that I pay safely with the methods I use in Uruguay.

  ### Context

  Implements the provider S1 chose (Mercado Pago expected) as an adapter of the port S16 generalized: start a
  payment returns a redirect; the provider's webhook is verified once in the API; the web app only forwards the raw
  body. Card data never touches the platform. The buyer-facing return pages (success, failure) belong here too.
  Out of scope: refunds, several providers visible at once.

  ### Acceptance criteria
  - With the provider's test keys set, a guest and a logged-in customer complete a UYU payment in its sandbox and
    return to the confirmation page; the order is paid and stock is decremented.
  - The webhook is verified and idempotent (a repeated event changes nothing); failed or cancelled payments show a
    clear page in `es`/`en` and keep the cart.
  - With the keys empty, the stub adapter answers and CI passes.
  - Unit tests for the adapter (signature check, status mapping) and the payments service on `test/factories/`.
  - The Playwright journey still passes with the stub.
  - `/story-validate GH-<n>` passes.

  ### Dev Notes

  `apps/api/src/modules/payments/providers/` (new adapter next to `stripe.provider.ts` and `stub.provider.ts`),
  `webhook-events.repository.ts` for idempotency, `PaymentProvider` enum already has `MERCADO_PAGO`. Web: the
  webhook forwarder in `src/app/api/webhooks/` (generalize or add a route, per S1) and the payment-return pages. Log
  `payments.webhook.*`; never log tokens.

  ### Deployment notes

  Env keys for the provider's access token and webhook secret (default `''`) in `configuration.ts` and
  `.env.example`; the webhook URL registered in the provider's sandbox.

  Blocked by: S1, S16

**Planning only** — GitHub: GH-21 · Covers: AC8 · Areas: api, web · Data: Payment, WebhookEvent, Order · Wave 6 · Blocked
by: S1, S16

### S18 — Storefront / SEO, performance and the full mobile journey

**Issue**

- **Title**: Storefront / SEO, performance and the full mobile journey
- **Labels**: enhancement
- **Body**:

  ### User story

  As a seller evaluating the platform, when I or my customers open the store on a phone, I want it to load fast and
  be found on Google, so that it can actually sell.

  ### Context

  Closes the epic against the PRD metrics: Lighthouse 90+ on mobile in every category for home, product list,
  product page, cart and checkout; basic SEO (meta tags, sitemap, structured product data); and an end-to-end run of
  the whole journey. It fixes what the measurements reveal; it does not add features, which is why it is mostly
  web-only (an API fix is in scope if a measurement points to one).

  ### Acceptance criteria
  - Every storefront page has a title, meta description and Open Graph tags per locale; product pages include
    schema.org `Product` structured data; a sitemap lists the public pages per locale.
  - Lighthouse on mobile scores 90+ in every category on home, product list, product page, cart and checkout, and
    the reports are saved in the story folder.
  - A Playwright run of the whole journey on a mobile viewport (home → category with a filter → search with a typo →
    product variant → cart → guest checkout → stub payment → confirmation) passes.
  - The timed runs from S4's script (buy in under 3 minutes, find in under 30 seconds) are done with at least 2
    people and the results are recorded.
  - `/story-validate GH-<n>` passes.

  ### Dev Notes

  Next.js Metadata API (check `apps/web/node_modules/next/dist/docs/` first, Next 16), a sitemap route, JSON-LD in
  the product page. `e2e/tests/checkout.spec.ts` and page objects in `e2e/pages/`.

  ### Deployment notes

  none

  Blocked by: S8, S12, S13, S15, S17

**Planning only** — GitHub: GH-22 · Covers: AC11, AC10 · Areas: web · Data: none · Wave 7 · Blocked by: S8, S12, S13,
S15, S17

## Parked

- Stock reservation during checkout and the meaning of "peak demand" in numbers (accepted risk until a load target
  exists).
- Several payment providers visible to the buyer at once (the port allows it; no business need yet).
- Synonym editing and a full variant editor in the admin (admin epic).
- Contact form with an email to the admin (platform PRD; not in this epic's MVP).
- Order history, profile editing and password reset (later customer-account epic).
- The long-term white-label strategy, fork or configuration (evaluate when the base is finished).

## Dependency graph

```mermaid
graph LR
  S1 --> S17
  S2 --> S6
  S2 --> S10
  S3 --> S5
  S3 --> S7
  S4 --> S5
  S4 --> S12
  S5 --> S8
  S6 --> S8
  S6 --> S9
  S6 --> S10
  S6 --> S11
  S7 --> S9
  S7 --> S10
  S7 --> S11
  S7 --> S12
  S9 --> S15
  S10 --> S13
  S10 --> S15
  S11 --> S14
  S11 --> S16
  S14 --> S16
  S16 --> S17
  S8 --> S18
  S12 --> S18
  S13 --> S18
  S15 --> S18
  S17 --> S18
```

## Execution order

- **Wave 1 (parallel):** S1, S2, S3, S4
- **Wave 2 (parallel):** S5 (after S3, S4) · S6 (after S2) · S7 (after S3)
- **Wave 3 (parallel):** S8 (after S5, S6) · S9 (after S6, S7) · S10 (after S2, S6, S7) · S11 (after S6, S7) · S12
  (after S4, S7)
- **Wave 4 (parallel):** S13 (after S10) · S14 (after S11) · S15 (after S9, S10)
- **Wave 5:** S16 (after S11, S14)
- **Wave 6:** S17 (after S1, S16)
- **Wave 7:** S18 (after S8, S12, S13, S15, S17)

Within a wave, S9, S10 and S11 all touch `apps/web` but different routes; S10 and S11 both touch `packages/types`
in different files. If two stories end up editing the same file, merge one before starting the other.

## AC coverage

| Epic AC                                                                       | Stories                      |
| ----------------------------------------------------------------------------- | ---------------------------- |
| AC1 navigation: category menu (drawer on phones), breadcrumbs, header, footer | S7                           |
| AC2 faceted product list with sort, pagination and filters in the URL         | S10                          |
| AC3 header search: suggestions, typos, accents, synonyms, no-results, speed   | S2, S10, S13                 |
| AC4 product page with variants, gallery and per-variant stock                 | S6, S9                       |
| AC5 cart that persists between visits and merges on login                     | S11, S14                     |
| AC6 buyer registration and login in the storefront                            | S14                          |
| AC7 checkout as guest and with account, flat and free shipping, UYU           | S16                          |
| AC8 test-mode payment with a Uruguayan provider; confirmation page and email  | S1, S16, S17                 |
| AC9 home page and informational pages                                         | S4, S12, S15                 |
| AC10 all text in `es` and `en`, products included                             | S4, S5, S6, S7, S9, S12, S18 |
| AC11 mobile-first, basic SEO, Lighthouse 90+ on mobile                        | S3, S15, S18                 |
| AC12 demo catalog of 30–50 products, loaded apart from the core               | S5, S8                       |
| AC13 design: visual direction, components, wireframes, fork points filled     | S3, S7                       |
| AC14 marketing: demo brand, tone and seller script                            | S4                           |
| AC15 the admin keeps working with the new catalog model                       | S6                           |

## Open questions

- [ ] Photo source and licence for the demo catalog (S5; PRD open question).
- [ ] Demo shipping rate and free-shipping threshold (S16; any value works, they are config).
- [ ] Same confirmation email for guests and account holders, or different copy (S4, S16).
- [ ] The production VPS size, which bounds the search engine's memory (S2).
- [ ] Acceptable share of searches with no results, once there is traffic (after the epic).

---
type: prd
slug: storefront-foundation
status: agreed
version: 2
date: 2026-11-27
author: juanjonegris
sources:
  - .agents/PRD.md
  - docs/E-commerce marca blanca referencias y checklist de características.md
  - https://github.com/juanjonegris/ecommerce/issues/3
mode: brownfield
areas: [web, api, TBD]
---

# PRD — Storefront foundation

Spanish reading copy: [`prd.es.md`](prd.es.md). This English file is the source for `plan-architecture`.

Changes in version 2 (2026-11-27): findability added to the scope. Navigation and a powerful, fast search join the
MVP, with three new success metrics and the matching non-goals and open questions.

## 1. Problem statement

A seller who wants to start selling online has two paths today: a closed platform that charges a monthly fee and
locks the store in, or a custom build. Without a store that looks and works like a real one, the seller cannot find
out whether their products sell online.

This platform's public site cannot fill that role yet. A visitor sees a one-button home page, a product list with
no navigation, and placeholders where checkout and the customer account should be. It cannot be shown to a seller
as "your store", and no buyer can complete a purchase on it. Until that changes, the platform cannot be used to
sell anything, starting with its own developer's products.

## 2. Evidence

The venture is starting, so there is no customer or seller data yet. Every item below is either an observation of
the current product or an assumption to validate.

- Observation — the storefront today has a placeholder home page, a product list (first page only, no filters or
  navigation), a product page without variants or images, a cart stored only in the browser, and placeholder
  checkout and account pages. Most copy is hard-coded in English. (source: code review of `apps/web`, 2026-11-25)
- Observation — the API already exposes customer endpoints the site does not use yet (categories, search, cart,
  orders, payments, registration). (source: code review of `apps/api`, 2026-11-25)
- Observation — today's search finds exact words only: it does not tolerate typos, ignore accents or know synonyms,
  and it returns no filter counts (facets). (source: code review of `apps/api` search, 2026-11-27)
- Assumption — a buyer on a phone who does not find a product within a few seconds leaves, so findability weighs as
  much as checkout in whether a purchase happens. Validate by: the timed find-a-product runs in section 7.
- Decision already taken — the base is a neutral template with a realistic demo catalog of clothing and
  accessories (option C), because that category exercises variants, per-variant stock, sold-out items and
  discounted prices. (source: reference doc, section "Decisión de enfoque")
- Assumption — sellers starting out avoid closed platforms because of fees and lock-in. Validate by: asking the
  sellers shown the demo (see section 7).
- Assumption — most buyers in the target market shop from a phone. Validate by: analytics once real traffic
  exists.
- Assumption — Stripe does not accept merchants based in Uruguay, so it cannot be the first real payment
  provider. Validate by: the payment-provider research task in the MVP.
- Assumption — a realistic catalog makes a seller say "I can picture my products here", while a fantasy catalog
  reads as "demo". Validate by: the seller interviews in section 7.

## 3. Why build it

- **Why this:** a store a buyer can actually use, end to end, is the foundation everything else in the platform
  stands on. The admin, marketing and client-specific work all need a public site worth showing.
- **Why now:** the developer wants to start the venture, and the platform cannot sell anything without it. There
  is no external deadline.
- **Why better than today's options:** compared with a closed platform, the seller owns the store and pays no
  platform fee. Compared with the current storefront, a buyer can find a product and pay for it.

## 4. Hypothesis

We believe a mobile-first storefront with a realistic clothing-and-accessories catalog and a complete test-mode
checkout will cause sellers who see it to picture their own products in it, resulting in a credible base to start
selling from.

We are RIGHT if, within 4 weeks of finishing the epic:

- a buyer completes a purchase on a phone, from the home page to a paid test order, in under 3 minutes and without
  help;
- a buyer finds a product they are asked for, on a phone, in under 30 seconds;
- the main storefront pages score 90 or more in every Lighthouse category on mobile;
- at least 3 of 5 prospective sellers who are shown the store say they would use it for their products.

We are WRONG if the sellers shown the store describe it as "a demo" or "a template", or if a buyer cannot finish a
purchase on a phone without an explanation.

## 5. Target users and job to be done

- **Primary user (who benefits):** a seller who wants to start selling online. First the developer with their own
  products, later any small or medium business that adopts the platform.
  - Job: "As a seller, when I want to start selling online, I want a store that looks and works like a real one
    with my products so that I can find out whether they sell, without depending on a closed platform."
- **Primary user (who uses the site):** a store customer browsing on a phone.
  - Job: "As a store customer, when I am looking for a product, I want to find it, choose the right size and
    color, and pay quickly from my phone so that I get what I want without friction."
- **Vision:** a credible store that any seller can have running with their own products, without depending on a
  closed platform. Secure and reliable, able to handle peaks in demand, and fast to browse.
- **Not for:** large, established companies with an existing reputation and platform; marketplaces or multi-vendor
  stores.
- **Constraints:**
  - Mobile-first.
  - All copy in `es` and `en`.
  - Prices in Uruguayan pesos (UYU) only in this epic.
  - Payment must work in test mode with a provider that operates with merchants in Uruguay.
- **Fork scope:** platform core, for every client. The demo store is the core's own starting point, and its brand
  and catalog live in configuration and data. Nothing specific to the demo brand or to the clothing category goes
  into the core.

## 6. MVP

The epic includes design, content, research and marketing work, done jointly by the developer and Claude (Code,
Chat or Design), as well as software.

| Area              | In the MVP                                                                                                                                                                                                                                                                                                                                      |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design            | A neutral visual direction (type, colors, demo logo), an inventory of the storefront's components, mobile wireframes of the purchase journey                                                                                                                                                                                                    |
| Content           | A demo catalog of clothing and accessories (about 30–50 products, with sizes, colors, sold-out items and discounted prices), product photos, product and page copy in `es` and `en`, copy for the informational pages (about, FAQ, contact, shipping and returns, privacy, terms), a starter synonym list for the demo catalog in `es` and `en` |
| Research          | A comparison of payment providers that operate with merchants in Uruguay (candidates include Mercado Pago, dLocal and Plexo), ending in a recommendation for the first one                                                                                                                                                                      |
| Discovery         | A home page with a hero and featured products; a hierarchical category menu (a drawer on phones); breadcrumbs on the product list and product page; a product list with facet filters and counts (category, size, color, price, in stock only), sorting (relevance, price, newest) and pagination; filters kept in shareable, indexable URLs    |
| Search            | A search box always visible in the header, with suggestions while typing (products and categories); results that tolerate typos, ignore accents and understand synonyms, per language; a useful no-results page ("did you mean…?", popular categories)                                                                                          |
| Product           | A product page with variant selection (size, color), an image gallery and a stock indicator                                                                                                                                                                                                                                                     |
| Cart and checkout | A cart that is not lost between visits, checkout as a guest and with an account (registration and login), flat-rate shipping with a free-shipping threshold, payment in test mode, an order confirmation page and email                                                                                                                         |
| Quality           | Mobile-first layout, complete `es` and `en` copy, basic SEO (meta tags, sitemap, structured product data), Lighthouse 90+ on mobile                                                                                                                                                                                                             |
| Marketing         | A name and tone of voice for the demo brand, and a short script for showing the store to prospective sellers                                                                                                                                                                                                                                    |

Admin changes are in scope only when the storefront needs them (for example, to load the demo catalog).

## 7. Success metrics

| Metric                                                                                    | Target                                                           | How measured                                            |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------- |
| Time to buy on a phone, home page to paid test order                                      | Under 3 minutes, without help                                    | Timed runs by people who have not seen the store before |
| Lighthouse score on mobile, main pages (home, product list, product page, cart, checkout) | 90+ in every category                                            | Lighthouse report per page                              |
| Prospective sellers who would use it                                                      | At least 3 of 5, within 4 weeks of finishing                     | Short interviews using the demo script                  |
| Sellers who describe it as "a demo" or "a template"                                       | 0 of 5                                                           | Same interviews                                         |
| Time to find a named product on a phone                                                   | Under 30 seconds                                                 | Timed runs by people who have not seen the store before |
| Search speed, measured on the server (95th percentile)                                    | Suggestions under 100 ms; results under 300 ms                   | Server timing logs over the demo catalog                |
| Searches with no results                                                                  | TBD — needs validation (below a share set once there is traffic) | Search logs                                             |
| Behavior under peak demand                                                                | TBD — needs validation                                           | TBD — needs validation                                  |

## 8. Non-goals

- Prices in US dollars, or any multi-currency support.
- Discount codes, wishlist, product reviews, blog.
- Analytics and advertising pixels.
- Personalized recommendations, visual or voice search, and a search-analytics dashboard.
- Synonym editing in the admin (the demo ships a starter list; editing belongs to the admin epic).
- Abandoned-cart emails.
- Customer order history, profile editing and password reset (left for a later customer-account epic).
- Electronic invoicing (DGI) and region-specific taxes.
- Admin work beyond what the storefront needs (the admin has its own epic).
- Anything specific to the demo brand or the clothing category inside the core.
- A decision on the long-term white-label strategy (fork or configuration).

## 9. Open questions

- [ ] Which payment provider goes first, and does Stripe really not work for merchants in Uruguay? (research task in the MVP; business)
- [ ] Expensive to undo: whether several payment providers can coexist in one store, and how the buyer chooses between them. → plan-architecture
- [ ] Expensive to undo: how products, variants (size, color) and per-variant stock are modeled. → plan-architecture
- [ ] Expensive to undo: how a guest cart is kept between visits, and what happens to it when the buyer logs in or registers. → plan-architecture
- [ ] Expensive to undo: how prices and currency are stored, given UYU now and possibly USD later. → plan-architecture
- [ ] Expensive to undo: how the demo brand and catalog are kept out of the core (configuration and data). → plan-architecture
- [ ] Expensive to undo: how search reaches typo tolerance, synonyms, facets and its speed targets. → plan-architecture
- [ ] The acceptable share of searches with no results, once there is traffic. (business)
- [ ] What "peak demand" means in numbers (concurrent buyers, orders per minute). (business)
- [ ] Long-term white-label strategy: stay with fork-per-client, or move to configuration and per-client extensions. The reference doc leans to configuration while the platform PRD says fork. To evaluate when the base is finished. (business, architecture)
- [ ] Where the demo product photos come from, and under what license. (design, legal)
- [ ] Which shipping rates and free-shipping threshold the demo uses. (business)
- [ ] Do guest buyers and account holders get the same confirmation email? (business)

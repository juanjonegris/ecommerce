# SPEC — [SPIKE] API / Choose the first payment provider for Uruguay

> **Source:** [GH-5](https://github.com/juanjonegris/ecommerce/issues/5) — [SPIKE] API / Choose the first payment provider for Uruguay

## Description

A time-boxed spike that picks the first payment provider for Uruguayan merchants and records the exact test-mode flow the generalized payment port must support.

## Problem

Stripe likely does not accept merchants in Uruguay, so the platform needs a local provider. Before building checkout, the platform developer needs to know which provider to integrate first and the exact shape of its test-mode flow, so that the payment port is generalized once and correctly. The architecture generalizes the payment port to return the buyer's next action and prefers a redirect to the provider's hosted page.

## Use case

1. The developer researches Mercado Pago, dLocal and Plexo against the comparison criteria, and confirms or refutes whether Stripe accepts Uruguayan merchants.
2. The developer creates a sandbox account with Mercado Pago and keeps its credentials local.
3. The developer creates a UYU payment that redirects to Mercado Pago's hosted checkout and completes it with a test card.
4. Mercado Pago sends a webhook; the developer receives it locally and verifies its signature.
5. If that succeeds, Mercado Pago is chosen. If not, the developer repeats steps 2–4 with the next candidate. Redirect is kept over embedded unless no candidate offers it.
6. The developer writes the note in the story folder: the comparison table, the recommendation with the decision rule applied, and the next-action and webhook shapes (fields, signature header, idempotency key).

End result: a recorded provider decision and a concrete contract for the generalized payment port.

## Acceptance criteria

- Mercado Pago, dLocal and Plexo are compared on merchant onboarding in Uruguay, fees, UYU support, test mode, redirect checkout, webhook signing and SDK licence.
- Whether Stripe accepts merchants in Uruguay is confirmed or refuted, with the source.
- One test payment in UYU is completed in the leading candidate's sandbox, and its webhook is received and verified.
- The decision is recorded with the decision rule applied.
- The note in the story folder states the exact next-action and webhook shapes the generalized payment port must carry: fields, signature header and idempotency key.

## References

- `.agents/epics/storefront-foundation/prd.md` — the epic's PRD
- `.agents/epics/storefront-foundation/architecture.md` — the epic's architecture, Spikes section

## Out of scope

- Implementing the generalized payment port or any provider adapter in `apps/api` (this spike only defines their shapes)
- Building any checkout UI or flow
- Production or live merchant onboarding and credentials
- Embedded checkout, unless no candidate offers redirect
- Committing sandbox credentials anywhere

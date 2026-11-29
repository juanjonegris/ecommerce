# PLAN — [SPIKE] API / Choose the first payment provider for Uruguay

## Overview

This spike decides which payment provider goes first. Nothing changes in `apps/` or `packages/` (SPEC.md:39–40). All deliverables go in the story folder, `.agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/` (written `<story>/` below).

There are four stages, two of them done by the user:

1. **User, before `/story-implement`:** writes `<story>/refs/provider-research.md`. It holds one fact per criterion per provider, for Mercado Pago, dLocal, Plexo and Stripe, each with its source URL (LOGS.md #3).
2. **Implementer, first `/story-implement` pass:**
   - writes `<story>/refs/spike/` (a runbook, `.env.example`, `create-preference.mjs`, `receiver.mjs`)
   - writes the note skeleton `<story>/refs/provider-decision.md` and fills its comparison table and Stripe verdict from the research file
   - then returns `needs-input` so the user can run the runbook (LOGS.md #4). This pause is planned, not a failure.
3. **User:** runs the runbook against the Mercado Pago sandbox. The scripts write `<story>/refs/spike/webhook-capture.json`, `return-capture.json` and `preference-response.json`, all redacted.
4. **Implementer, resumed `/story-implement`:**
   - applies the decision rule (`.agents/epics/storefront-foundation/architecture.md`, Spikes section)
   - fills the next-action and webhook shapes only from what the captures recorded (LOGS.md #4)
   - finishes the note

## Architecture

- **No runtime layer is touched.** The scripts are standalone. They talk to Mercado Pago's public REST API directly and never import from `apps/api` or `packages/types`, so CLAUDE.md hard constraints 2, 4 and 7 don't apply to them. They aren't project code: the deliverable rule puts files someone runs by hand in `refs/`.
- **The note's output is input for the later port story.** Its "Port implications" section compares the findings with the current port, without changing it:
  - `apps/api/src/modules/payments/providers/payment-provider.interface.ts:15-19`: `CreateIntentResult` is `{ providerPaymentId, clientSecret }`, which is Stripe-shaped.
  - `payment-provider.interface.ts:43-46`: `verifyWebhook(rawBody: Buffer, signatureHeader: string)` receives only the body and one header.
  - `apps/api/src/modules/payments/payments.service.ts:146-150`: idempotency goes through `webhookEvents.recordEvent(provider, verified.eventId, type)`, backed by `@@unique([provider, eventId])` at `apps/api/prisma/schema.prisma:189`.
  - `payments.service.ts:160-163`: the payment is found with `findByProviderPaymentId(provider, verified.providerPaymentId)`, backed by `@@unique([provider, providerPaymentId])` at `schema.prisma:176`.
  - `apps/web/src/app/api/webhooks/stripe/route.ts:21-40`: the web route forwards only the `stripe-signature` header and the raw body. It drops the query string and every other header.
  - `packages/types/src/payment.types.ts:13`: `PaymentProviderSchema` already includes `'MERCADO_PAGO'`.
  - `payment.types.ts:3-10`: the internal `PaymentStatus` values that the provider statuses must map onto.
- **Reused methods or endpoints with a side effect:** none. The spike calls no existing project code. The only state it changes is in the external sandbox: creating one MP preference and one test payment.

## Data model

There is no schema change. The note records which existing columns each MP value would fill, and where they don't fit:
- `Payment.providerPaymentId`
- `Payment.clientSecret`, which is nullable and unused by a redirect
- `WebhookEvent.eventId`

## API / interfaces

These are the only interfaces the spike builds. The MP endpoint and field details below are from the architect's knowledge of MP's public API and could not be checked here (unverified). The runbook says what to record when they turn out wrong.

- **`create-preference.mjs`**
  - Run as `node --env-file=<story>/refs/spike/.env <story>/refs/spike/create-preference.mjs [--amount 100]`. `--env-file` needs Node 20.6 or later; the local Node is v22.22.0, and the root `package.json:23-24` only requires `>=18`.
  - Sends `POST https://api.mercadopago.com/checkout/preferences` with `Authorization: Bearer $MP_ACCESS_TOKEN` and this body:
    - `items: [{ title: 'GH-5 spike item', quantity: 1, unit_price: <amount>, currency_id: 'UYU' }]`
    - `external_reference: 'spike-order-<timestamp>'`, which stands in for the orderId
    - `back_urls: { success, failure, pending }` set to `$PUBLIC_BASE_URL/return?result=<kind>`
    - no `notification_url`. The webhook is configured in the MP panel instead, so each event is delivered once. `--with-notification-url` adds `$PUBLIC_BASE_URL/webhook` as an alternative.
  - Prints `id`, `init_point` and `sandbox_init_point`.
  - Writes the full response to `<story>/refs/spike/preference-response.json`, redacted (see Logic).
- **`receiver.mjs`**
  - Run as `node --env-file=<story>/refs/spike/.env <story>/refs/spike/receiver.mjs [--fail-first]`.
  - Starts a `node:http` server on `$SPIKE_PORT`, default `4001`, which avoids the API on 3001 and web on 3000.
  - `POST /webhook`:
    - Reads the raw body, the query string (`data.id`, `type`) and the `x-signature` and `x-request-id` headers.
    - Parses `x-signature` as `ts=<ts>,v1=<hex>`.
    - Builds the manifest `id:<data.id>;request-id:<x-request-id>;ts:<ts>;`. A part is left out when its value is absent, and `data.id` is lowercased when it is alphanumeric.
    - Computes HMAC-SHA256 of the manifest with `$MP_WEBHOOK_SECRET` and compares it to `v1` with `crypto.timingSafeEqual`.
    - If `type`/`topic` is `payment`, it calls `GET https://api.mercadopago.com/v1/payments/<data.id>` and records `id`, `status`, `status_detail`, `external_reference`, `currency_id`, `transaction_amount` and `preference_id`, if present.
    - Appends one entry per delivery to `webhook-capture.json`: `{ receivedAt, method, path, query, headers (all), body (parsed), signature: { ts, v1Prefix (first 8 hex), manifest, verified }, paymentLookup }`.
    - Responds `200` when the signature verifies and `401` when it doesn't. With `--fail-first` it responds `500` to the first verified delivery so MP retries; the capture then shows whether the event identifiers stay the same across retries.
  - `GET /return`: appends `{ receivedAt, query }` to `return-capture.json`, which records the params MP adds to the return URL, and responds with a short HTML "captured" page.
  - Every log line uses a dot-namespaced event name (`spike.receiver.webhook_received`, `spike.receiver.signature_verified`, `spike.receiver.signature_failed`, `spike.receiver.return_received`), following `.claude/rules/backend/logging.md`. Secrets are never logged.

## File structure

All new files, all under `<story>/`:

| File | Purpose | Convention |
| --- | --- | --- |
| `refs/provider-research.md` | Written by the user (LOGS.md #3) | Same as the existing markdown refs in `.agents/stories/GH-1-*/refs/` |
| `refs/provider-decision.md` | **The note** that SPEC.md:20 and :30 ask for | Markdown, English (CLAUDE.md:11 covers code; the note follows the English source-doc pattern of `.agents/epics/storefront-foundation/architecture.md`) |
| `refs/spike/RUNBOOK.md` | Step-by-step for the user, plus a `## Result` section the user fills in | Markdown |
| `refs/spike/.env.example` | `MP_ACCESS_TOKEN=`, `MP_WEBHOOK_SECRET=`, `PUBLIC_BASE_URL=`, `SPIKE_PORT=4001`, each with a one-line comment | Mirrors the root `.env.example:24-28` style: a comment, then empty keys |
| `refs/spike/create-preference.mjs` | Creates the UYU preference | ESM, Node built-ins only (global `fetch`, `node:fs`), Prettier style from `.prettierrc` (single quotes, semicolons, width 100), although `.prettierignore` excludes `.agents/stories/` |
| `refs/spike/receiver.mjs` | Webhook and return receiver | Same as above (`node:http`, `node:crypto`, `node:fs`) |
| `refs/spike/webhook-capture.json`, `return-capture.json`, `preference-response.json` | Written by the scripts during the user's run, redacted, committed | Generated |

`refs/spike/.env` is created by the user, never by the implementer. `.gitignore:9` (`.env`) already ignores it; `git check-ignore -v` on that path returns `.gitignore:9:.env`.

## Logic & business rules

**Runbook steps (`RUNBOOK.md`).** These are written for the user, and every MP-specific step is marked "(unverified — record what you actually saw)".
1. Create or log into an MP developer account and create an application for Checkout Pro.
2. Create two test users with country Uruguay, a seller and a buyer, so UYU is the account currency.
3. Run `cp .env.example .env` in `refs/spike/` and paste in the test seller's access token. Run `git check-ignore -v refs/spike/.env` and stop if it prints nothing.
4. Start a public HTTPS tunnel with `cloudflared tunnel --url http://localhost:4001` (quick tunnel, no account; LOGS.md #6) and set `PUBLIC_BASE_URL` to the URL it prints. The URL changes on every run, so reset `PUBLIC_BASE_URL` and the panel webhook URL each time.
5. In the MP panel, under Webhooks, set the URL to `$PUBLIC_BASE_URL/webhook`, subscribe to the payments topic, and copy the signing secret into `MP_WEBHOOK_SECRET`.
6. Start `receiver.mjs` with `--fail-first`, so MP retries the first verified delivery and the capture shows which identifier stays stable (LOGS.md #7).
7. Run `create-preference.mjs` and open `sandbox_init_point` in a private window, logged in as the test buyer.
8. Pay with MP's Uruguay test card, using the cardholder name that forces approval (`APRO` per MP's test-card docs, unverified).
9. Wait for the deliveries, including the retry forced by `--fail-first`.
10. Tamper test: replay one captured delivery with `curl`, using a changed `v1`, and confirm the receiver answers `401` and records `verified: false`.
11. Stop the tunnel and the receiver.
12. Fill in `## Result`: each step with ok or failed, the exact error text of any failure, and anything that differed from the runbook.
13. Re-run `/story-implement GH-5`.

**Redaction, in both scripts, before any write.**
- Recursively replace with `"[redacted]"` the value of any key matching `/token|secret|password|authorization|email|identification|phone|address|first_six|last_four|cardholder/i`.
- Never write the `.env` values.
- Keep `x-signature`'s `v1` only as its first 8 hex characters.
- The aim is that nothing in the captures is a credential or personal data (`.claude/shared/story/rules.md:106`, SPEC.md:43).

**Script failure handling.**
- Missing env vars → exit 1 with the missing key's name.
- A non-2xx MP response → print the status and body (redacted) and exit 1.
- An invalid `x-signature` format → record it with `verified: false` and respond `401`.

**First implementer pass**
- Comparison table:
  - Rows: Mercado Pago, dLocal, Plexo.
  - Columns, from SPEC.md:26: merchant onboarding in Uruguay, fees, UYU support, test mode, redirect checkout, webhook signing, SDK licence.
  - Each cell is the fact from `refs/provider-research.md`, with its source as a link. A criterion the research file leaves empty is written `unknown — not in research`, never filled from memory.
- Stripe section, from the research file: accepts Uruguayan merchants yes or no, with the source URL (SPEC.md:27). If the research file has no source for it, the pass returns `needs-input` instead of guessing.
- The candidate order for the decision rule: Mercado Pago first, then the research file's best remaining candidate that offers redirect.
- Leave the sandbox sections as `pending sandbox run`.
- Return `needs-input` with a `[decision]` question asking the user to run `refs/spike/RUNBOOK.md` and fill in its `## Result` (LOGS.md #4).

**Resumed implementer pass.** All facts come from the captures, never from the user's "done" (LOGS.md #4).
- **Sandbox evidence:** the preference id, the payment id, `currency_id: UYU`, `status: approved`, `verified: true` and the tamper result, each quoted from the capture file and entry.
- **Decision:** apply the rule and state the outcome as "rule: … → observed: … → chosen: …". If MP failed a condition, record which condition and why (from `## Result`), then return `needs-input` `[decision]` to run the same flow with the next candidate. That run needs new scripts for that provider, written in the same shape (SPEC.md:19).
- **Next-action shape:** what starting a payment must return. From `preference-response.json` and `return-capture.json`:
  - the redirect URL field (`init_point` vs `sandbox_init_point`, and which one applies in test mode)
  - the reference the port would persist at creation (the preference id)
  - the params MP appends to the return URL
  - proposed as a TypeScript sketch, e.g. `{ type: 'redirect'; url: string; providerReference: string }`. It stays a sketch in the note, not code.
- **Webhook shape:**
  - the transport (query `data.id`, `type`, the headers `x-signature` and `x-request-id`, the body fields)
  - the signature algorithm and manifest exactly as verified
  - where the secret comes from
  - that the status arrives only through the follow-up `GET /v1/payments/<id>`, if the capture confirms it
  - a table mapping MP `status` values to `PaymentStatus` (`packages/types/src/payment.types.ts:3-10`)
- **Idempotency key:** which value stays stable across the `--fail-first` retry (body `id`, `data.id` plus `action`, or `x-request-id`) and so belongs in `WebhookEvent.eventId` (`schema.prisma:189`). Also MP's `X-Idempotency-Key` request header for outgoing create calls, if the research file documents it.
- **Port implications** (no code), each tied to the line in Architecture:
  - `verifyWebhook` needs the query string and more headers, not just the body and one header.
  - The web forwarder must pass the query string and the `x-*` headers through.
  - The MP payment id exists only after the buyer pays. Creation can therefore only persist the preference id, and webhook lookup would go by `external_reference`/preference id rather than `providerPaymentId`.
  - `clientSecret` stays null for redirect.

**Timebox:** 2 days (architecture.md, Spikes section). If the sandbox run is still blocked when the time is up, the implementer records the decision as "not met within timebox" with the failing step, and does not extend the spike.

## Dependencies

- No packages: the scripts use Node built-ins only, and CLAUDE.md:9 has nothing to check.
- External services, all local to the user and none committed:
  - an MP developer account with test users (free sandbox, unverified)
  - `cloudflared` (open source client) for a quick tunnel that gives the public webhook URL (LOGS.md #6)

## Open questions

none

## Concerns

- The MP details in the scripts and runbook come from the architect's knowledge and couldn't be checked here: preference endpoint and fields, `sandbox_init_point`, the `x-signature` manifest format, test users by country, the `APRO` test card, panel-only signing. The implementer has no web access either, so the first run may fail on a detail and need another implement pass; the runbook's `## Result` exists to catch this. — `<story>/refs/spike/RUNBOOK.md` (new) — Spec: `SPEC.md:28`, `SPEC.md:30`
- The capture and response files are committed. The redaction key list must catch every credential and personal field MP returns. The implementer should re-read the captures after the run before finishing, and redact anything the regex missed. — `.claude/shared/story/rules.md:106` — Spec: `SPEC.md:43`
- `refs/spike/.env` is safe only because `.gitignore:9` ignores `.env` at any depth. The runbook's `git check-ignore` step guards this. — `.gitignore:9` — Spec: `SPEC.md:43`
- The tunnel makes the receiver public while it runs. The runbook stops it straight after the run, and the receiver only writes redacted files in the story folder. — `<story>/refs/spike/receiver.mjs` (new) — Spec: none

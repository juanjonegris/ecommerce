# IMPLEMENTATION SUMMARY — [SPIKE] API / Choose the first payment provider for Uruguay

## Summary
This spike picks Mercado Pago (Checkout Pro redirect) as the first payment provider for Uruguay, and no project code changed. The first pass wrote a runbook and throwaway Node scripts (built-ins only) in `refs/spike/`, plus the note skeleton with the comparison table and the Stripe verdict (no) taken from `refs/provider-research.md`. The user then ran the sandbox flow. This resumed pass finished `refs/provider-decision.md` using only the captures and the runbook `## Result`:
- **Decision:** the rule from `.agents/epics/storefront-foundation/architecture.md:245-246`, applied as rule, then what was observed, then what was chosen. Payment 191108590229 was UYU 100 and approved. Its WebHook v1.0 delivery verified, the retry forced by `--fail-first` verified, and a forged signature got 401.
- **Next-action shape:** `init_point` plus the preference id, with a `NextAction` TypeScript sketch.
- **Webhook shape:** query `data.id`/`type`, the `x-signature` and `x-request-id` headers, and the HMAC-SHA256 manifest `id:<data.id>;request-id:<x-request-id>;ts:<ts>;`. The status only comes from `GET /v1/payments/<id>`. Legacy Feed v2.0 deliveries are to be ignored.
- **Status mapping:** from MP statuses to `PaymentStatus`.
- **Idempotency key:** a table of which values stayed stable across the retry.
- **Port implications:** nine points, each tied to a line in the current port, the service, the schema and the web forwarder.

## Files created
- `.agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/provider-decision.md` — the decision note (comparison, Stripe verdict, decision rule applied, sandbox evidence, next-action shape, webhook shape, idempotency key, port implications)
- `.agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/spike/RUNBOOK.md` — the user's sandbox steps; the user filled its `## Result`
- `.agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/spike/.env.example` — empty keys for the local `.env`, which `.gitignore:9` ignores (checked with `git check-ignore -v`)
- `.agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/spike/redact.mjs` — shared redaction and dot-namespaced logging for the scripts
- `.agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/spike/create-preference.mjs` — creates the UYU Checkout Pro preference (`--with-notification-url` optional)
- `.agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/spike/receiver.mjs` — local webhook and return receiver: verifies the signature, looks up the payment, writes redacted captures
- `.agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/spike/preference-response.json` — redacted preference response, written by the script during the user's run
- `.agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/spike/webhook-capture.json` — redacted webhook deliveries, written by the receiver during the user's run
- `.agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/spike/return-capture.json` — the buyer-return query params, written by the receiver during the user's run

## Files modified
None. Nothing outside the story folder changed. `git status` shows only the untracked story folder.

## Deviations from plan
- The decision rule is cited from `.agents/epics/storefront-foundation/architecture.md:245-246`, with the timebox from `:244`, instead of the SPEC.md fallback the first pass used. Approved in LOGS.md #10.
- The webhook URL set in the MP panel delivered nothing, so deliveries came through `notification_url` on the preference (`create-preference.mjs --with-notification-url`). The hosted page was opened from `init_point` with a logged-in buyer test user, not from `sandbox_init_point`. Recorded in LOGS.md #14 and reflected in the note's Sandbox evidence, Next-action shape and Port implications (point 9).
- Runbook steps 1 and 2 (app and test users) were done through the Mercado Pago MCP instead of the panel. Recorded in LOGS.md #12 and #13.

## Known issues
- **Status mapping:** only `approved` -> `SUCCEEDED` is observed. The `pending`/`in_process`/`authorized`, `rejected`, `cancelled` and `refunded`/`charged_back` rows are marked (unverified) because they are not in the captures or the research file. The port story must confirm them.
- **Idempotency key:** the proposed `WebhookEvent.eventId` `<data.id>:<action>:<date_created>` is inferred from one `payment.created` event and its retry. `data.id` alone would collapse later status changes for the same payment. Check it against a `payment.updated` delivery.
- **Return capture:** `return-capture.json` holds the return of an earlier payment (191107904607, from the run without `notification_url`), not of 191108590229. The note says so and does not use it as proof of payment.
- **Feed v2.0 deliveries:** the receiver answered 401 to the legacy Feed v2.0 deliveries. The capture can't show whether the repeated `merchant_order` deliveries were retries caused by those 401s or separate events.
- **`live_mode`:** the verified deliveries show `live_mode: true` although both parties are test users.
- **Captures re-checked for secrets:** the payer fields are redacted. There are no `APP_USR`/`TEST-` tokens and no emails. What remains is test-account ids, MP server IPs and the expired tunnel hostname.

## Changes after implementation
None

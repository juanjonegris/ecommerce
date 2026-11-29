# Provider decision - GH-5: first payment provider for Uruguay

Status: final. Research sections come from `refs/provider-research.md`; sandbox sections come only from the captures in `refs/spike/` (`preference-response.json`, `webhook-capture.json`, `return-capture.json`) and the user's `refs/spike/RUNBOOK.md` `## Result`. Capture entries are cited by their 0-based index in the JSON array.

## Comparison

Each cell is the fact from `refs/provider-research.md`. Where the research left a cell without a fact, it says `unknown - not in research`.

| Criterion | Mercado Pago | dLocal | Plexo |
| --- | --- | --- | --- |
| Merchant onboarding in Uruguay | Seller account, then an application in "Tus integraciones"; SSL certificate required ([source](https://www.mercadopago.com.uy/developers/es/docs/checkout-pro/overview)) | Contact dLocal Sales, then dashboard access, API credentials, sandbox, live mode; KYC not described; dLocal Uruguay S.A. is listed by the BCU ([source](https://docs.dlocal.com/docs/get-started.md), [BCU](https://www.bcu.gub.uy/Sistema-de-Pagos/Paginas/Registro-de-Instituciones.aspx)) | Request `clientId` and `api-key` from soporte@plexo.com.uy (dashboard also offers self-service keys); Red Visual S.A. is registered with the BCU ([source](https://plexo.gitbook.io/rest-api)) |
| Fees | 5.99% + IVA (money instantly) or 4.99% + IVA (21 days), no fixed costs; one third-party guide says 3.99% + IVA at 14 days, confirm in the seller panel ([source](https://www.mercadopago.com.uy/link-de-pago-plugins-y-plataformas-checkout)) | not found, quoted by sales ([source](https://docs.dlocal.com/llms.txt)) | not found ([source](https://plexo.gitbook.io/rest-api/llms.txt)) |
| UYU support | No explicit statement of supported currencies; "UYU" appears in the Uruguay create-payment sample, Checkout Pro listed for UY ([source](https://www.mercadopago.com.uy/developers/es/reference/payments/_payments/post)) | Yes: UY / UYU, 2 decimals, CI or RUT required, minimum 15 UYU ([source](https://docs.dlocal.com/docs/uruguay)) | Checkout session examples use UYU; USD not mentioned, not confirmed ([source](https://plexo.gitbook.io/rest-api/sessions/checkout-session.md)) |
| Test mode | Yes: test accounts per country, webhook simulator ([source](https://www.mercadopago.com.uy/developers/es/docs/checkout-pro/integration-test/test-accounts)) | Yes: `sandbox.dlocal.com`; docs examples use Brazil, not Uruguay ([source](https://docs.dlocal.com/docs/make-a-test-payment.md)) | Yes: `api.testing.plexo.com.uy`, separate credentials, `mock_v2` processor ([source](https://plexo.gitbook.io/rest-api/getting-started/environments)) |
| Redirect checkout | Yes: Checkout Pro hosted page, redirects back to the merchant ([source](https://www.mercadopago.com.uy/developers/es/docs/checkout-pro/overview)) | Yes: `payment_method_flow: REDIRECT` returns a single-use `redirect_url`; UY/UYU not confirmed on that page ([source](https://docs.dlocal.com/docs/integrate-checkout.md)) | Yes: `POST /v1/sessions` type `checkout` returns a `REDIRECT` action ([source](https://plexo.gitbook.io/rest-api/sessions/checkout-session.md)) |
| Webhook signing | `x-signature` header (`ts=...,v1=...`), secret from "Tus integraciones"; algorithm and signed string not stated in research ([source](https://www.mercadopago.com.uy/developers/es/docs/checkout-pro/payment-notifications)) | HMAC-SHA256 in the `Authorization` header from `X-Login`, `secretKey`, `X-Date` and body; exact string not retrieved ([source](https://docs.dlocal.com/docs/receive-notifications.md)) | Not documented; confirm state with `GET /v1/payments/{paymentId}` ([source](https://plexo.gitbook.io/rest-api/operations/callbacks.md)) |
| SDK licence | MIT (official Node.js SDK) ([source](https://github.com/mercadopago/sdk-nodejs)) | MIT for mobile and data-collector SDKs; no server-side SDK found ([source](https://github.com/dlocal)) | AGPL-3.0-only for the PHP SDK; `Plexo.Net` licence not found ([source](https://packagist.org/packages/plexouy/plexo-sdk)) |

Also in the research file, not compared here because they are outside the story's three candidates: Fiserv, Paddle and Polar.sh. Paddle and Polar are merchants of record that do not support physical goods, and Fiserv is an acquirer with no hosted checkout of its own (`refs/provider-research.md`).

## Stripe

Does Stripe accept merchants in Uruguay? **No.** Source: https://stripe.com/global (the Latin American supported countries listed are only Brazil and Mexico). Per `refs/provider-research.md`.

## Candidate order for the decision rule

1. Mercado Pago (first, per the rule).
2. dLocal: the best remaining candidate that offers redirect. It confirms UYU and documents HMAC-SHA256 webhook signing; Plexo documents no webhook signature and uses an AGPL-licensed SDK. dLocal fees are not published and the redirect page does not confirm UY, so this is a fallback to check, not a verdict.

## Decision rule

Source: `.agents/epics/storefront-foundation/architecture.md:245-246` (Spikes and experiments): "choose Mercado Pago if its sandbox completes a UYU redirect payment with a signed webhook; choose the next candidate that does if it doesn't; keep redirect over embedded unless no candidate offers it." Timebox: 2 days (`architecture.md:244`).

- **Rule:** Mercado Pago is chosen if its sandbox completes a UYU payment through a redirect (hosted) checkout and a signed webhook for it is received and verified.
- **Observed:** payment `191108590229`, UYU 100, `status: approved`, `status_detail: accredited`, paid on the Checkout Pro hosted page opened from `init_point`. Its "WebHook v1.0" delivery verified with HMAC-SHA256 (`verified: true`), the forced retry verified too, and a forged signature was rejected with 401 (see Sandbox evidence).
- **Chosen:** **Mercado Pago**, with the Checkout Pro redirect. dLocal, the fallback in the candidate order above, was not run because the first candidate met the rule. Embedded checkout is not needed.

The sandbox run happened on 2026-11-28, inside the 2-day timebox.

## Sandbox evidence

All values are quoted from the capture files; nothing here comes from memory.

| Fact | Value | Where |
| --- | --- | --- |
| Preference id | `3887137830-13b73653-aedb-432b-b14a-4b4b153737fa` | `spike/preference-response.json` `response.id` (HTTP `status: 201`) |
| Preference currency | `items[0].currency_id: "UYU"`, `unit_price: 100`, `site_id: "MLU"` | `spike/preference-response.json` `response` |
| Order reference sent | `external_reference: "spike-order-1795902167623"` | `spike/preference-response.json` `request` |
| Payment id | `191108590229` | `spike/webhook-capture.json` entry 5 `query["data.id"]` and `paymentLookup.id` |
| Payment currency and amount | `currency_id: "UYU"`, `transaction_amount: 100` | `spike/webhook-capture.json` entry 5 `paymentLookup` |
| Payment status | `status: "approved"`, `status_detail: "accredited"` | `spike/webhook-capture.json` entry 5 `paymentLookup` |
| Payment ties back to the order | `external_reference: "spike-order-1795902167623"`, the same as the preference | `spike/webhook-capture.json` entry 5 `paymentLookup` |
| Signature verified | `verified: true`, manifest `id:191108590229;request-id:4ea91a73-8321-4a10-b90f-52415db03e70;ts:1795902211;` | `spike/webhook-capture.json` entry 5 `signature` |
| Retry verified | `verified: true`, manifest `id:191108590229;request-id:421f51de-e245-4165-bb52-22a6013cd7d1;ts:1795902212;` | `spike/webhook-capture.json` entry 7 `signature` |
| Tamper test | forged `v1` (prefix `00000000`) over the entry 7 manifest: `verified: false`, receiver answered 401 | `spike/webhook-capture.json` entry 8; the 401 per `spike/RUNBOOK.md` `## Result` step 10 |
| Buyer return | `payment_id`, `status: approved`, `external_reference`, `preference_id` and more on the return URL | `spike/return-capture.json` entry 0, from an earlier payment, `191107904607` (see below) |

What differed from the plan (LOGS.md #14, `spike/RUNBOOK.md` `## Result`):

- The webhook URL configured in the MP panel delivered nothing for payments made with the seller test app's credentials. Deliveries only arrived once the preference carried `notification_url` (`spike/create-preference.mjs:35`, `--with-notification-url`). The signing secret from the panel still verified those deliveries.
- The hosted page was opened from `init_point`, not `sandbox_init_point`, logged in as the buyer test user. Guest checkout failed with a generic error. The access token was the `APP_USR-` token of the seller's test app.
- The verified deliveries carry `live_mode: true` (`spike/webhook-capture.json` entries 5 and 7 `body.live_mode`), even though both parties are test users.
- `spike/return-capture.json` holds the return of payment `191107904607` (preference `3887137830-0b492724-550d-4ded-874a-aa8c792ccacb`, the run without `notification_url`), not of `191108590229`. The return-URL shape is the same either way, and it is not used as proof of payment.

## Next-action shape

What starting a Mercado Pago payment returns, from `spike/preference-response.json`:

- **Redirect URL:** `response.init_point` (`https://www.mercadopago.com.uy/checkout/v1/redirect?pref_id=<preference id>`). The response also has `sandbox_init_point` (`https://sandbox.mercadopago.com.uy/...`), but the run used `init_point` with test users (`spike/RUNBOOK.md` `## Result` step 7), so `init_point` is the field to carry.
- **Reference persisted at creation:** the preference id `response.id`, a string shaped `<collector_id>-<uuid>`. The MP payment id does not exist yet: it is created only when the buyer pays.
- **Order link:** `external_reference` is echoed on the preference, on the payment lookup and on the return URL, so it carries the orderId end to end.
- **Request fields the adapter sends:** `items[].currency_id` in uppercase (`"UYU"`), `items[].unit_price` in major units (`100` was charged as `transaction_amount: 100`), `external_reference`, `back_urls.{success,failure,pending}`, and `notification_url`, which the run showed is required in practice (see above). The create call succeeded with no `X-Idempotency-Key` header (`spike/preference-response.json` `status: 201`); the research file documents that header as required on `POST /v1/payments` (`refs/provider-research.md`, Mercado Pago extras), which Checkout Pro does not call.
- **Return URL params** that MP appends to `back_urls` (`spike/return-capture.json` entry 0 `query`, besides our own `result`): `collection_id`, `collection_status`, `payment_id`, `status`, `external_reference`, `payment_type`, `merchant_order_id`, `preference_id`, `site_id`, `processing_mode`, `merchant_account_id`. They are not signed, so the return page may show them but must not change payment state; the state comes from the verified webhook plus the payment lookup.

Proposed shape for the generalized port (a sketch, not code):

```ts
type NextAction =
  | { type: 'redirect'; url: string; providerReference: string } // MP: url = init_point, providerReference = preference id
  | { type: 'client_secret'; clientSecret: string; providerReference: string }; // the current Stripe flow

interface StartPaymentResult {
  nextAction: NextAction;
}
```

## Webhook shape

Only the "WebHook v1.0" deliveries verify. From `spike/webhook-capture.json` entries 5 and 7:

- **Transport:** `POST <notification_url>?data.id=<payment id>&type=payment`, `user-agent: MercadoPago WebHook v1.0 payment`, `content-type: application/json`.
- **Headers used:** `x-signature: ts=<unix seconds>,v1=<hex>` and `x-request-id: <uuid>`.
- **Body:** `{ action: "payment.created", api_version: "v1", data: { id: "<payment id>" }, date_created, id: <number>, live_mode, type: "payment", user_id: "<seller id>" }`. The body has no payment status.
- **Signature:** HMAC-SHA256, hex, over the manifest `id:<data.id>;request-id:<x-request-id>;ts:<ts>;`, compared with `v1`. `data.id` comes from the query string (lowercased when alphanumeric) and `ts` from `x-signature`. This is exactly what `spike/receiver.mjs` computed and what verified.
- **Secret:** the webhook signing secret from the MP panel (application, Webhooks). The same secret verified the deliveries sent to the preference's `notification_url` (`spike/RUNBOOK.md` `## Result` steps 5 and 9).
- **Status:** it arrives only through the follow-up `GET https://api.mercadopago.com/v1/payments/<data.id>` with the seller access token, which returned `status`, `status_detail`, `external_reference`, `currency_id` and `transaction_amount` (entry 5 `paymentLookup`). It did not return `preference_id`: the field is absent from `paymentLookup`, although the receiver asked for it.

**Legacy "Feed v2.0" deliveries** also arrive when `notification_url` is set (`spike/webhook-capture.json` entries 0, 1, 2, 3, 4 and 6): `?id=<id>&topic=payment|merchant_order`, `user-agent: MercadoPago Feed v2.0 ...`, body `{ resource, topic }`. They carry an `x-signature` header but no `data.id`, and none verified with the manifest the receiver could build (`verified: false`). The adapter must recognize them by the missing `data.id`/`type` query params and ignore them: acknowledge, no state change. The capture does not show whether the 401s the receiver gave them caused the repeated `merchant_order` deliveries (entries 0, 2, 3, 6) or whether those are separate events.

Status mapping onto `PaymentStatus` (`packages/types/src/payment.types.ts:3-10`):

| MP `status` | `PaymentStatus` | Evidence |
| --- | --- | --- |
| `approved` | `SUCCEEDED` | observed (`spike/webhook-capture.json` entry 5 `paymentLookup.status`) |
| `pending`, `in_process`, `authorized` | `PROCESSING` | (unverified) - not in the captures or the research file |
| `rejected` | `FAILED` | (unverified) - not in the captures or the research file |
| `cancelled` | `CANCELLED` | (unverified) - not in the captures or the research file |
| `refunded`, `charged_back` | `REFUNDED` | (unverified) - not in the captures or the research file |

The port story must confirm the unverified rows against MP's docs or a sandbox run before relying on them.

## Idempotency key

Compared across the first delivery (entry 5, answered 500 by `--fail-first`) and its retry about 0.5 s later (entry 7):

| Value | Entry 5 | Entry 7 | Stable |
| --- | --- | --- | --- |
| query `data.id` / body `data.id` | `191108590229` | `191108590229` | yes |
| body `action` | `payment.created` | `payment.created` | yes |
| body `date_created` | `2026-11-28T21:43:30Z` | `2026-11-28T21:43:30Z` | yes |
| body `id` | `48111370360589480` | `48111371904118250` | no |
| `x-request-id` | `4ea91a73-...` | `421f51de-...` | no |
| `x-signature` `ts` | `1795902211` | `1795902212` | no |

- Body `id`, `x-request-id` and `ts` change on every delivery, so none of them can dedupe retries. Body `id` is also larger than `Number.MAX_SAFE_INTEGER`, so `JSON.parse` may already round it.
- `data.id`, the payment id, is stable across the retry, but on its own it would also collapse later, different events for the same payment, such as a status change. The capture only holds `payment.created`.
- **Proposed `WebhookEvent.eventId`** (`apps/api/prisma/schema.prisma:189`): `<data.id>:<action>:<date_created>`, built only from the values that stayed stable. This is an inference from one event type; the port story should check it against a `payment.updated` delivery. Because the status always comes from the payment lookup, re-applying a duplicate is harmless as long as the status update itself is idempotent.
- **Outgoing calls:** `X-Idempotency-Key` is documented as required on `POST /v1/payments` (`refs/provider-research.md`, Mercado Pago extras). Checkout Pro only creates preferences, which succeeded without it.

## Port implications

This spike changes no code. Each point is input for the later port story.

1. **`CreateIntentResult` is Stripe-shaped** (`apps/api/src/modules/payments/providers/payment-provider.interface.ts:15-19`): `{ providerPaymentId, clientSecret }`. MP returns a redirect URL and a preference id, so the result must become the `NextAction` union sketched above. `Payment.clientSecret` (`apps/api/prisma/schema.prisma:169`, nullable) stays null for redirect.
2. **Currency and amount** (`payment-provider.interface.ts:6-9`): the port passes lowercase ISO 4217 and says providers convert to minor units. MP takes uppercase `UYU` and major units (`unit_price: 100` charged `transaction_amount: 100`), so the MP adapter uppercases and does not convert.
3. **`verifyWebhook(rawBody, signatureHeader)` is too narrow** (`payment-provider.interface.ts:43-46`). The MP manifest needs the query `data.id`, `x-signature` and `x-request-id`, so the input must be request-shaped, for example `{ rawBody, query, headers }`.
4. **`verifyWebhook` must also do the payment lookup.** `VerifiedWebhook.status` (`payment-provider.interface.ts:26-33`) is required, but the MP body has no status, so the adapter calls `GET /v1/payments/<data.id>` with the access token before it can return a `VerifiedWebhook`. Feed v2.0 deliveries map to `null`, the "authentic but not interesting" case at `payment-provider.interface.ts:21-25`.
5. **The web forwarder drops what MP needs** (`apps/web/src/app/api/webhooks/stripe/route.ts:21-40`): it forwards only `stripe-signature` and the raw body. An MP route must pass the query string and the `x-signature` and `x-request-id` headers through to the API.
6. **Finding the payment** (`apps/api/src/modules/payments/payments.service.ts:160-163`, `findByProviderPaymentId`, unique at `schema.prisma:176`): at creation only the preference id exists, and the payment lookup does not return `preference_id`. The webhook gives the MP payment id and the lookup gives `external_reference`. So either the payment is found by `external_reference` (the orderId) and `providerPaymentId` then moves from the preference id to the MP payment id, or creation stores the preference id in a separate column. Either way, `Payment.providerPaymentId` (`schema.prisma:165`, non-null) cannot hold the MP payment id at creation time.
7. **Idempotency** (`payments.service.ts:146-150`, `recordEvent(provider, verified.eventId, type)`, unique at `schema.prisma:189`): the MP adapter builds `eventId` from stable values, as proposed above, never from body `id` or `x-request-id`.
8. **Provider enum:** `PaymentProviderSchema` already includes `'MERCADO_PAGO'` (`packages/types/src/payment.types.ts:13`), so no new enum value is needed.
9. **`notification_url` on every preference:** panel-only webhook configuration delivered nothing in the run, so the adapter sets `notification_url` on each preference from config, and the deployment must expose that URL over HTTPS. This was observed only with test users; production behaviour is (unverified).


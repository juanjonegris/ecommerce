# Provider research — GH-5

> Fill in one fact per line, each with its source URL. If you can't find something, write `not found`. Don't guess: the implementer copies these facts into the comparison table as written.
> Never put credentials or personal data in this file.

## Mercado Pago

- Merchant onboarding in Uruguay: a Mercado Pago seller account is required, then create an application in "Tus integraciones"; an SSL certificate is also required — https://www.mercadopago.com.uy/developers/es/docs/checkout-pro/overview
- Fees: 5.99% + IVA with money available instantly, 4.99% + IVA with money in 21 days, no fixed costs (IVA is 22%); the official page text could not be fetched directly and these figures come from the official checkout page snippet plus third-party guides; one third-party guide lists 3.99% + IVA at 14 days, so confirm in the seller panel — https://www.mercadopago.com.uy/link-de-pago-plugins-y-plataformas-checkout (also https://firox.uy/blog/como-cobrar-con-mercadopago-en-tu-tienda-online and https://tiendli.com/blog/mercadopago-uruguay-guia)
- UYU support: no explicit statement of supported currencies found; "UYU" appears as the currency in the Uruguay create-payment sample response, and Checkout Pro is listed as available for UY — https://www.mercadopago.com.uy/developers/es/reference/payments/_payments/post
- Test mode (sandbox): yes; each app gets an automatically created buyer test account, and seller/buyer test accounts can be created per country; the webhook simulator in "Tus integraciones" sends test notifications — https://www.mercadopago.com.uy/developers/es/docs/checkout-pro/integration-test/test-accounts and https://www.mercadopago.com.uy/developers/es/docs/checkout-pro/payment-notifications
- Redirect checkout (hosted page): yes, Checkout Pro sends the buyer to a Mercado Pago payment form (account or guest) and redirects back to the merchant site or a configured destination — https://www.mercadopago.com.uy/developers/es/docs/checkout-pro/overview
- Webhook signing: signature is sent in the `x-signature` header (format `ts=...,v1=...`), the secret key is generated in "Tus integraciones" (Webhooks > Configurar notificaciones), and official SDKs validate it with HMAC; the page does not state the exact algorithm or signed string — https://www.mercadopago.com.uy/developers/es/docs/checkout-pro/payment-notifications
- SDK licence: MIT (official Node.js SDK, "Copyright (c) 2024 - Mercado Pago / Mercado Libre"); other language SDKs not checked — https://github.com/mercadopago/sdk-nodejs

## dLocal

- Merchant onboarding in Uruguay: new merchants contact the dLocal Sales team to create an account, then get Merchant Dashboard access, API credentials, test in sandbox, configure initial settings (server IPs, endpoint URLs) and enable live mode; KYC requirements are not described; dLocal Uruguay S.A. is listed by the BCU as a payment service and collection provider — https://docs.dlocal.com/docs/get-started.md and https://www.bcu.gub.uy/Sistema-de-Pagos/Paginas/Registro-de-Instituciones.aspx
- Fees: not found (no pricing page in dLocal docs; pricing is quoted by sales) — https://docs.dlocal.com/llms.txt
- UYU support: yes, country UY with currency UYU, 2 decimals, document CI or RUT required, minimum amount 15 UYU, refunds supported; debit cards can also be charged in USD via `currency_to_charge` — https://docs.dlocal.com/docs/uruguay
- Test mode (sandbox): yes, base URL `https://sandbox.dlocal.com/` with sandbox credentials (X-Login, X-Trans-Key) in the Dashboard Settings; card result is controlled with the `description` field ("200" PAID, "300" REJECTED); the docs examples use Brazil, not Uruguay — https://docs.dlocal.com/docs/make-a-test-payment.md
- Redirect checkout (hosted page): yes, POST `/payments` with `payment_method_flow: REDIRECT` returns a single-use `redirect_url` to a dLocal-hosted page (no PCI certification needed, no official iframe/WebView embedding); the page does not explicitly confirm UY/UYU, its examples use BR/BRL — https://docs.dlocal.com/docs/integrate-checkout.md
- Webhook signing: each notification is signed with HMAC-SHA256 and the signature is sent in the `Authorization` header, recomputed from `X-Login`, `secretKey`, the `X-Date` header and the request body; the exact string format is in a separate Security section not retrieved — https://docs.dlocal.com/docs/receive-notifications.md
- SDK licence: MIT for dLocal's mobile and data-collector SDKs on GitHub; no server-side SDK found and no licence found for dlocal.js — https://github.com/dlocal

## Plexo

- Merchant onboarding in Uruguay: request `clientId` and `api-key` from soporte@plexo.com.uy (the dashboard also offers self-service API key generation); Plexo (Red Visual S.A.) is registered with the BCU as an electronic payment acquirer and payment service provider — https://plexo.gitbook.io/rest-api and https://www.bcu.gub.uy/Sistema-de-Pagos/Paginas/Registro-de-Instituciones.aspx
- Fees: not found (no pricing page in Plexo docs) — https://plexo.gitbook.io/rest-api/llms.txt
- UYU support: the checkout session examples use UYU; USD is not mentioned, so not confirmed — https://plexo.gitbook.io/rest-api/sessions/checkout-session.md
- Test mode (sandbox): yes, testing base URL `https://api.testing.plexo.com.uy` (dashboard `https://dashboard.testing.plexo.com.uy`) with separate credentials, test cards and the `mock_v2` processor — https://plexo.gitbook.io/rest-api and https://plexo.gitbook.io/rest-api/getting-started/environments
- Redirect checkout (hosted page): yes, POST `/v1/sessions` with `"type": "checkout"` returns an action with `"method": "REDIRECT"` and an `href` to a hosted page; success/cancel go to `settings.redirects.defaultUrl`/`cancelUrl`, and the outcome should be reconciled via `settings.callbacks.paymentCallbackUrl` — https://plexo.gitbook.io/rest-api/sessions/checkout-session.md
- Webhook signing: not documented; the guide says not to expect a public signature header unless Plexo provides one for your integration, and recommends idempotent handlers and confirming state with `GET /v1/payments/{paymentId}` — https://plexo.gitbook.io/rest-api/operations/callbacks.md
- SDK licence: AGPL-3.0-only for the PHP SDK `plexouy/plexo-sdk`; licence of `Plexo.Net` not found — https://packagist.org/packages/plexouy/plexo-sdk

## Stripe

- Accepts merchants in Uruguay: no — https://stripe.com/global (Latin American supported countries listed are only Brazil and Mexico)

## Fiserv

- Merchant onboarding in Uruguay: Fiserv Uruguay is an acquirer, not a gateway; e-commerce requires connecting the store to a PSP operating in Uruguay, having your own website and a Fiserv (FD) merchant number enabled for e-commerce; how to obtain that number is not described (contact 0800-1244) — https://www.fiserv.com.uy/
- Fees: not found — https://www.fiserv.com.uy/
- UYU support: not found — https://www.fiserv.com.uy/
- Test mode (sandbox): not found for Uruguay e-commerce; the Fiserv LATAM developer portal covers Uruguay acquiring and testing requires credentials from an account manager — https://docs.apis-fiserv.com/latam/docs/help-eng
- Redirect checkout (hosted page): not found (hosted checkout is provided by the PSP integrated with Fiserv in Uruguay) — https://www.fiserv.com.uy/
- Webhook signing: not found — https://www.fiserv.com.uy/
- SDK licence: not found — https://www.fiserv.com.uy/

## Paddle

- Merchant onboarding in Uruguay: not found (Uruguay is a supported buyer country; seller verification requirements and payout countries not found); Paddle is a merchant of record and its partner docs say only digital goods and services sellers are supported, physical products are not — https://developer.paddle.com/concepts/sell/supported-countries-locales and https://developer.paddle.com/partners/embed-billing/get-started/supported-sellers
- Fees: 5% + 50¢ per checkout transaction, no monthly fees; transactions under $10 need bespoke pricing — https://www.paddle.com/pricing
- UYU support: not found; balance can be held in USD, EUR, GBP, AUD or CAD, and Uruguay is a supported buyer country — https://developer.paddle.com/concepts/sell/supported-currencies
- Test mode (sandbox): yes per the docs index (sandbox setup is covered in "Get started"), plus a webhook simulator — https://developer.paddle.com/llms.txt and https://developer.paddle.com/llms/webhooks.txt
- Redirect checkout (hosted page): not found (checkout is client-side via Paddle.js) — https://developer.paddle.com/llms.txt
- Webhook signing: signature arrives in the `Paddle-Signature` header, hashed with SHA256, and SDKs include helper methods; the exact verification steps are on a separate page not retrieved — https://developer.paddle.com/llms.txt
- SDK licence: Apache-2.0 (official Node.js SDK); other SDKs not checked — https://github.com/PaddleHQ/paddle-node-sdk

## Polar.sh

- Merchant onboarding in Uruguay: Uruguay is on the Stripe Connect Express payout list so sellers there can be paid out; individuals are supported only where Stripe Connect Express allows them; accounts go through a review before and after launch; Polar is merchant of record and physical goods are not supported — https://polar.sh/docs/merchant-of-record/supported-countries.md and https://polar.sh/docs/merchant-of-record/account-reviews.md and https://polar.sh/docs/merchant-of-record/acceptable-use/introduction.md
- Fees: Starter 5% + 50¢, Pro ($20/mo) 3.8% + 40¢, Growth ($100/mo) 3.6% + 35¢, Scale ($400/mo) 3.4% + 30¢ per transaction; +1.5% for cards issued outside the US; $15 per dispute; Stripe payout fees passed through — https://polar.sh/docs/merchant-of-record/fees.md
- UYU support: not found (supported checkout currencies and payout currency for Uruguay are not stated) — https://polar.sh/docs/merchant-of-record/supported-countries.md
- Test mode (sandbox): yes, a separate sandbox environment with its own signup, test cards and API/SDK/CLI settings — https://polar.sh/docs/integrate/sandbox.md
- Redirect checkout (hosted page): yes, hosted Checkout Links (reusable checkout URLs) and Checkout Sessions, plus an embedded overlay option; no dedicated redirect page found — https://polar.sh/docs/features/checkout/links.md and https://polar.sh/docs/features/checkout/embed.md
- Webhook signing: Standard Webhooks scheme with headers `webhook-id`, `webhook-timestamp` and `webhook-signature`; TypeScript and Python SDKs provide `validate_event` helpers — https://polar.sh/docs/quickstart/webhooks.md
- SDK licence: not found (the polar-js GitHub page does not state it) — https://github.com/polarsource/polar-js

## Mercado Pago extras (optional, used for the idempotency key in the note)

- `X-Idempotency-Key` request header for create calls: required ("REQUERIDO") on the create payment call; error 4292 is returned when it is missing — https://www.mercadopago.com.uy/developers/es/reference/payments/_payments/post

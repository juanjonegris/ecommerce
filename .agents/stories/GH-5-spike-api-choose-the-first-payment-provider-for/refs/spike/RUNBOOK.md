# GH-5 sandbox runbook (Mercado Pago, UYU)

Paths below are relative to this folder (`refs/spike/`). Run the `node` commands from the repo root and prefix paths with `.agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/spike/`.

Every Mercado Pago (MP) specific step is marked "(unverified - record what you actually saw)": the endpoint and field names come from memory, not from a check. If a step differs, write what you saw in `## Result`.

Never commit `.env`. Never paste a token or secret in this file.

## Steps

1. Create or log into an MP developer account and create an application for Checkout Pro. (unverified - record what you actually saw)
2. Create two test users with country Uruguay, a seller and a buyer, so UYU is the account currency. (unverified - record what you actually saw)
3. Run `cp .env.example .env` here, then paste the test seller's access token into `MP_ACCESS_TOKEN`. Run `git check-ignore -v refs/spike/.env` from the story folder: if it prints nothing, STOP.
4. Start a public HTTPS tunnel: `cloudflared tunnel --url http://localhost:4001`. Set `PUBLIC_BASE_URL` in `.env` to the URL it prints. The URL changes every run, so reset `PUBLIC_BASE_URL` and the panel webhook URL each time.
5. In the MP panel, under Webhooks, set the URL to `$PUBLIC_BASE_URL/webhook`, subscribe to the payments topic, and copy the signing secret into `MP_WEBHOOK_SECRET`. (unverified - record what you actually saw)
6. Start the receiver with `--fail-first`, so MP retries the first verified delivery and the capture shows which identifier stays stable:
   `node --env-file=<spike>/.env <spike>/receiver.mjs --fail-first`
7. Run `node --env-file=<spike>/.env <spike>/create-preference.mjs` and open `sandbox_init_point` in a private window, logged in as the test buyer. (unverified - record what you actually saw)
8. Pay with MP's Uruguay test card, using the cardholder name that forces approval (`APRO` per MP's test-card docs). (unverified - record what you actually saw)
9. Wait for the deliveries, including the retry forced by `--fail-first`. Complete the return to the merchant URL so `return-capture.json` is filled.
10. Tamper test: replay one captured delivery with `curl` to `http://localhost:4001/webhook?...` using a changed `v1` in `x-signature`. The receiver must answer `401` and record `verified: false`.
11. Stop the tunnel and the receiver (Ctrl+C in both).
12. Fill in `## Result` below.
13. Re-run `/story-implement GH-5`.

Files written by the scripts (redacted): `preference-response.json`, `webhook-capture.json`, `return-capture.json`. Skim them for credentials or personal data before re-running.

Timebox: 2 days. If still blocked, write the failing step in `## Result`.

## Result

Fill in one line per step: `ok` or `failed`, the exact error text of any failure, and anything that differed from the runbook.

- Step 1: ok. The app was created through the Mercado Pago MCP: EcommerceWhiteLabel, Checkout Pro, site MLU. Its test-user automation created a separate test app for the seller test user.
- Step 2: ok. A seller test user and a buyer test user were created for Uruguay (MLU) through the MCP.
- Step 3: ok. `MP_ACCESS_TOKEN` is the `APP_USR-` production token of the seller's test app, not a `TEST-` token. `.env` is ignored by `.gitignore:9`.
- Step 4: ok. A cloudflared quick tunnel was used.
- Step 5: differed. The webhook was configured in the panel, but Mercado Pago sent nothing for payments made with the seller test app's credentials, and the app's notification history was empty. Deliveries only arrived after the preference set `notification_url` (`create-preference.mjs --with-notification-url`).
- Step 6: ok.
- Step 7: differed. `init_point` was used, not `sandbox_init_point`. Paying as a guest ("Sin cuenta") failed with a generic error. Payment works only after logging in as the buyer test user. The verification code is the last 6 digits of the buyer's user id.
- Step 8: ok. Visa 4509 9535 6623 3704, cardholder APRO, UYU 100, approved/accredited. Payment 191107904607 had no webhook; payment 191108590229 had `notification_url` set.
- Step 9: ok. For payment 191108590229:
  - The "WebHook v1.0" delivery (`?data.id=…&type=payment`, body `action: payment.created`, `live_mode: true`) was verified with the manifest `id:<data.id>;request-id:<x-request-id>;ts:<ts>;`.
  - The receiver answered 500 (`--fail-first`). The retry came about 0.5 s later and was verified again with the same `data.id`, but `x-request-id`, `ts` and the body `id` all changed.
  - With `notification_url` set, Mercado Pago also sent legacy "Feed v2.0" deliveries (`?id=…&topic=payment|merchant_order`). Their `x-signature` did not verify with the `data.id` manifest, because those deliveries have no `data.id`.
  - `return-capture.json` (payment 191107904607) has `payment_id`, `status=approved`, `external_reference`, `merchant_order_id`, `preference_id`, `processing_mode=aggregator`.
- Step 10: ok. A replay of the verified delivery with a forged `v1` got 401, and the capture records `verified: false`.
- Notes:
  - The payment lookup (`GET /v1/payments/{id}`) returned `currency_id: UYU`, `status: approved`, and the `external_reference`.
  - A stable idempotency key is `data.id` (the payment id). The notification `id`, `x-request-id` and `ts` all change between retries.
  - Feed v2.0 deliveries should be ignored or confirmed only via the payments API.

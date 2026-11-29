# REVIEW — [SPIKE] API / Choose the first payment provider for Uruguay

## Summary
The spike is solid. The comparison, the Stripe verdict, the decision rule and the next-action, webhook and idempotency shapes all come from the research file and the captures, and every line reference to the current port (`payment-provider.interface.ts`, `payments.service.ts`, `schema.prisma`, the Stripe web forwarder, `payment.types.ts`, `architecture.md:244-246`) checks out. The main concern is that the decision note was finished before the capture was. `webhook-capture.json` holds 13 entries, not 9. Entries 9-12 (22:01-22:36Z, file mtime 19:36 local) arrived about 10-45 minutes after `/story-implement completed` (LOGS.md #15, 18:50 local). They contradict the note's "the capture does not show" statement about Feed v2.0 retries, and they show the tunnel and receiver stayed public well after runbook step 11 said to stop them. Changed files come from `git status` against `origin/main` (b6bc334): everything is untracked under the story folder and matches `IMPLEMENTATION-SUMMARY.md`, plus the user-written `refs/provider-research.md` and the workflow artifacts. `refs/spike/.env` exists locally and is ignored (`git check-ignore -v` → `.gitignore:9:.env`). The gates exclude `.agents/stories/`: the fingerprint and `.prettierignore` skip it, and lint does not cover it. So the three `.mjs` scripts were reviewed by hand only.

## Validation
passed — VALIDATION.md 2026-11-28 23:57:53, LOGS.md #18, fingerprint matched

## Findings

**M1 — MAJOR: Decision note ignores the Feed v2.0 redeliveries in the committed capture**
`.agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/provider-decision.md:98` — The note lists Feed v2.0 deliveries as "entries 0, 1, 2, 3, 4 and 6". It then says "The capture does not show whether the 401s the receiver gave them caused the repeated `merchant_order` deliveries". But the committed `refs/spike/webhook-capture.json` also has these later deliveries:
- entries 9 and 12: Feed v2.0 `payment` 191108590229, at 22:01:24Z and 22:36:48Z
- entries 10 and 11: Feed v2.0 `merchant_order` 46511849355, at 22:01:24Z and 22:36:15Z

That is about 18 and 53 minutes after the first 401s. The WebHook v1.0 delivery that got a 200 (entry 7) was never redelivered. This is direct evidence that MP keeps retrying deliveries that get a non-2xx answer. The port story needs that fact: answering 401 to Feed v2.0 brings repeated redeliveries, so the handler must answer 200. The note's runtime claim is false against its own evidence, and it breaks the plan's rule that sandbox facts come only from the captures (PLAN.md:121). The same stale statement is in IMPLEMENTATION-SUMMARY.md, whose "re-checked for secrets" claim also predates entries 9-12. I checked those entries myself: they have the same shape as the others and are redacted by the receiver.
Defect: a sandbox finding written before the capture it cites was complete, and contradicted by entries appended later
Also at: .agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/IMPLEMENTATION-SUMMARY.md:35, .agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/IMPLEMENTATION-SUMMARY.md:37
Fix:
- In `provider-decision.md:98`, change the entry list to "entries 0, 1, 2, 3, 4, 6, 9, 10, 11 and 12".
- Replace the "The capture does not show whether…" sentence with: "Every Feed v2.0 delivery the receiver answered with 401 was redelivered about 18 and 53 minutes later (entries 9-12), while the WebHook v1.0 delivery answered 200 (entry 7) was not redelivered: MP retries non-2xx answers, so the adapter must answer 200 to Feed v2.0 deliveries."
- Add the same "answer 200, or MP retries" point to Port implications point 4.
- In `IMPLEMENTATION-SUMMARY.md:35`, replace the Feed v2.0 known issue with that observation.
- In `IMPLEMENTATION-SUMMARY.md:37`, state that the secrets check covers entries 0-12.
- Under its `## Changes after implementation`, record both files as `(fix M1)`.

**N1 — minor: Note hedges about a body `id` rounding that already happened**
`.agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/provider-decision.md:125` — The note says body `id` "is also larger than `Number.MAX_SAFE_INTEGER`, so `JSON.parse` may already round it". `receiver.mjs:91` parsed the raw body with `JSON.parse` before writing it. The captured values `48111370360589480` and `48111371904118250` (also in the table at :121) are therefore already rounded and are not MP's real ids. The comparison still holds, because they differ, but the hedge leaves the port story unsure whether the recorded values are exact.
Defect: a numeric id beyond 2^53 captured after lossy JSON parsing, and presented as a possibility
Also at: .agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/provider-decision.md:121
Fix: Change the sentence at :125 to "Body `id` is larger than `Number.MAX_SAFE_INTEGER`; the values above were already rounded by `JSON.parse` in `spike/receiver.mjs:91`, so they are not exact, and the adapter must never read body `id` as a JS number." Add "(rounded, see below)" after the two values at :121.

**S1 — suggestion: Feed v2.0 signature was only tried without an id**
`refs/spike/receiver.mjs:96` builds the manifest only from `data.id`, so Feed v2.0 deliveries were checked against `request-id:…;ts:…;` alone. Whether they would verify with `id:<query id>` was never tested. The recommendation to ignore them doesn't depend on this. Still, the note could say "not tested with the query `id`" rather than imply they are unverifiable.

**S2 — suggestion: Test-buyer login hint committed alongside the buyer id**
`refs/spike/RUNBOOK.md:40` says the checkout verification code is "the last 6 digits of the buyer's user id", and LOGS.md #12 records that id (3887167784). Together they give the test buyer's login code in a committed folder (`.claude/shared/story/rules.md:106`). It is a test account and the behaviour is MP's own, but you could drop the sentence or the id to keep the story folder free of anything login-like.

## Acceptance criteria check
- [x] Mercado Pago, dLocal and Plexo are compared on merchant onboarding in Uruguay, fees, UYU support, test mode, redirect checkout, webhook signing and SDK licence — met (`provider-decision.md:9-17`, every cell sourced from `provider-research.md`)
- [x] Whether Stripe accepts merchants in Uruguay is confirmed or refuted, with the source — met (No, https://stripe.com/global, `provider-decision.md:23`)
- [x] One test payment in UYU is completed in the leading candidate's sandbox, and its webhook is received and verified — met (payment 191108590229, UYU 100, approved; `webhook-capture.json` entries 5 and 7 `verified: true`; tamper entry 8 `verified: false`)
- [x] The decision is recorded with the decision rule applied — met (`provider-decision.md:30-38`, rule → observed → chosen, cited from `architecture.md:245-246`)
- [x] The note states the exact next-action and webhook shapes the generalized payment port must carry: fields, signature header and idempotency key — met (`provider-decision.md:65-128`); the Feed v2.0 retry behaviour is covered in M1

## What's working well
- The note keeps strictly to evidence: unverified status-mapping rows are marked, the stale `return-capture.json` (earlier payment 191107904607) is called out and not used as proof, and `preference_id` missing from the payment lookup is reported rather than assumed.
- The idempotency analysis compares retry against original field by field. It correctly rejects body `id`, `x-request-id` and `ts`, and explains why `data.id` alone would collapse later status events.
- The Port implications are concrete and tied to accurate lines: narrow `verifyWebhook`, required `VerifiedWebhook.status` that forces a lookup, the forwarder dropping query and headers, and non-null `providerPaymentId` at creation.
- The scripts are small and correct for their job:
  - constant-time comparison with a length guard (`receiver.mjs:60-62`)
  - recursive key-based redaction applied before every write and log line (`redact.mjs`)
  - `v1` truncated to 8 hex characters
  - env and amount validation that exits 1
  - dot-namespaced log events
- The captures contain no tokens, secrets or emails, and `.env` is ignored.

## Verdict
`fix-needed` — 0 blockers, 1 major issue

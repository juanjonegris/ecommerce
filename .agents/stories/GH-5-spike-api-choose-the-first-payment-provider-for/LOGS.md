## #1 — 2026-11-28 09:20:42 — /story-spec completed

- Feature: [SPIKE] API / Choose the first payment provider for Uruguay
- Source: GH-5
- Key decisions: Mercado Pago is evaluated first per the decision rule, redirect checkout is preferred over embedded, sandbox credentials stay local, the port and adapters are not implemented in this spike
- Next step: /story-plan GH-5

## #2 — 2026-11-28 09:29:55 — /story-plan paused

- Blocked on: who does the spike's web research and the human-only sandbox steps, since the story implementer can neither browse nor complete a hosted checkout
- Progress: none
- Files touched: none
- Next step: answer the open questions, then re-run /story-plan GH-5

## #3 — 2026-11-28 09:35:39 — change

- Trigger: user-request
- Type: decision
- What: the user researches Mercado Pago, dLocal, Plexo and Stripe by hand before /story-implement and writes refs/provider-research.md, one fact per criterion per provider with its source URL, and the implementer turns it into the comparison table and recommendation
- Why: the implementer has no web tools, sources stay first-hand, and the harness is not changed
- Impact: PLAN.md (research is a manual step before /story-implement), refs/provider-research.md

## #4 — 2026-11-28 09:36:10 — change

- Trigger: user-request
- Type: decision
- What: the implementer writes a runbook and throwaway scripts in refs/spike/ (UYU preference creation, a local receiver that verifies the signature and writes a redacted refs/spike/webhook-capture.json) plus the note skeleton, then returns needs-input so the user runs the runbook, and on resume it fills the next-action and webhook shapes from the capture
- Why: the recorded shapes and the verified claim must come from what the tool produced, not from the user's "done"
- Impact: PLAN.md (planned pause in /story-implement), refs/spike/

## #5 — 2026-11-28 09:39:45 — /story-plan completed

- Approach: no project code changes; the implementer writes a runbook, two throwaway Node scripts (create a UYU Checkout Pro preference, and a local receiver that checks the webhook signature and saves a redacted capture) and the decision-note skeleton in refs/, pauses so the user can run the sandbox flow, then fills the note from refs/provider-research.md and the captures
- Key decisions: the scripts use only Node 22 built-ins, so nothing is added to any package.json; credentials stay in refs/spike/.env, which .gitignore:9 already ignores; the note also maps the Mercado Pago (MP) findings onto the current port, which signs and looks up payments differently from MP
- Open questions: 2
- Concerns: 4
- Manual steps: write refs/provider-research.md with one fact per criterion per provider (Mercado Pago, dLocal, Plexo, Stripe) and its source URL, per LOGS.md #3
- Next step: /story-implement GH-5

## #6 — 2026-11-28 09:45:14 — change

- Trigger: user-request
- Type: decision
- What: the sandbox run exposes the local receiver with a cloudflared quick tunnel (cloudflared tunnel --url http://localhost:4001)
- Why: no account needed and it gives an HTTPS URL; the URL changes each run, so PUBLIC_BASE_URL and the panel webhook URL are reset each time
- Impact: PLAN.md (Logic & business rules runbook step 4, Dependencies, Open questions)

## #7 — 2026-11-28 09:45:48 — change

- Trigger: user-request
- Type: decision
- What: the sandbox run starts receiver.mjs with --fail-first so MP retries the first verified delivery
- Why: it is the only way the capture shows which identifier stays stable across retries, which is the idempotency key SPEC.md asks for
- Impact: PLAN.md (Logic & business rules runbook steps 6 and 9, Open questions now none)

## #8 — 2026-11-28 15:50:01 — /story-implement paused

- Blocked on: the user must run refs/spike/RUNBOOK.md against the Mercado Pago sandbox and fill its ## Result section (planned pause per LOGS.md #4)
- Progress: first pass done: runbook, .env.example, redact.mjs, create-preference.mjs, receiver.mjs (all three scripts pass node --check) and provider-decision.md skeleton with the comparison table, Stripe verdict (no) and candidate order (Mercado Pago, then dLocal) filled from provider-research.md; sandbox sections say pending sandbox run
- Files touched: .agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/provider-decision.md, .agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/spike/RUNBOOK.md, .agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/spike/.env.example, .agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/spike/redact.mjs, .agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/spike/create-preference.mjs, .agents/stories/GH-5-spike-api-choose-the-first-payment-provider-for/refs/spike/receiver.mjs
- Next step: answer the open questions, then re-run /story-implement GH-5

## #9 — 2026-11-28 15:57:18 — change

- Trigger: user-request
- Type: decision
- What: the SPEC.md version of the decision rule is not accepted yet; first restore .agents/epics/storefront-foundation/ by merging branch GH-4-storefront-foundation-epic into main, then merge main into this branch, and only then resume /story-implement GH-5
- Why: the architecture.md cited by PLAN.md and provider-decision.md exists only on the local branch GH-4-storefront-foundation-epic, which is not pushed, so it is missing from this branch's working tree
- Impact: none yet; PLAN.md and refs/provider-decision.md keep citing .agents/epics/storefront-foundation/architecture.md until it is back

## #10 — 2026-11-28 16:44:01 — change

- Trigger: user-request
- Type: deviation
- What: .agents/epics/storefront-foundation/architecture.md is back on branch GH-5-spike-api-choose-the-first-payment-provider-for (from main, PR #24); its Spikes section (lines 245-246) states the same decision rule and 2-day timebox as SPEC.md, so the implementer cites architecture.md as the rule's source in refs/provider-decision.md instead of the SPEC.md fallback
- Why: answers the implementer's question about the missing architecture file; no rule change is needed
- Impact: refs/provider-decision.md (Decision rule section, updated on the resumed /story-implement pass)

## #11 — 2026-11-28 16:44:08 — change

- Trigger: user-request
- Type: decision
- What: not-answered-yet: the user has not run refs/spike/RUNBOOK.md against the Mercado Pago sandbox nor filled its ## Result section yet
- Why: the sandbox run needs the user's MP developer account, a cloudflared tunnel and a test-card payment in a browser, outside the story workflow
- Impact: /story-implement GH-5 stays paused until the runbook is run and its captures exist

## #12 — 2026-11-28 17:06:25 — change

- Trigger: user-request
- Type: decision
- What: runbook step 2 was done through the Mercado Pago MCP instead of the panel: one MLU seller test user (id 3887137830) and one MLU buyer test user (id 3887167784, requested initial balance 5000) were created; their passwords are only shown in the MP developer panel
- Why: the user authorized the MP MCP and asked to create the test users from the session
- Impact: refs/spike/RUNBOOK.md ## Result step 2 (the user records it), no credentials stored in the story folder

## #13 — 2026-11-28 17:11:15 — change

- Trigger: user-request
- Type: decision
- What: runbook step 1 was done through the Mercado Pago MCP: Checkout Pro application EcommerceWhiteLabel (app id 3313321201253153, site MLU, self_developed) was created, with test user automation linking seller 3887137830 (test app 6557594342785569) and buyer 3887167784; MP_ACCESS_TOKEN for refs/spike/.env is the production access token of that seller test app, copied by the user from the panel
- Why: the user asked for a dedicated app for this project instead of reusing the existing TeLlevo app
- Impact: refs/spike/RUNBOOK.md ## Result step 1 and step 3 (the token source), no credentials stored in the story folder

## #14 — 2026-11-28 18:47:11 — change

- Trigger: user-request
- Type: deviation
- What: the sandbox run is done and refs/spike/RUNBOOK.md ## Result is filled from the captures: payment 191108590229 (UYU 100, approved) delivered a WebHook v1.0 notification verified with manifest id:<data.id>;request-id:<x-request-id>;ts:<ts>;, the forced retry was verified with the same data.id, and the forged-signature replay got 401; the webhook URL set in the panel sent nothing, so deliveries needed notification_url on the preference (create-preference.mjs --with-notification-url), and init_point with a logged-in buyer test user was used instead of sandbox_init_point
- Why: runbook steps 5 and 7 differed from the plan in the Mercado Pago sandbox
- Impact: refs/spike/RUNBOOK.md ## Result, refs/spike/webhook-capture.json, refs/spike/return-capture.json, refs/spike/preference-response.json, refs/provider-decision.md (finished on the resumed /story-implement pass)

## #15 — 2026-11-28 18:50:44 — /story-implement completed

- Summary: decision note finished from the sandbox captures, Mercado Pago Checkout Pro redirect chosen for Uruguay with verified signed webhook, retry and forged-signature 401
- Files created: 9
- Files modified: 0
- Deviations from plan: yes — see change entries above
- Known issues: yes — only approved to SUCCEEDED is observed in the status mapping, the eventId <data.id>:<action>:<date_created> needs checking against payment.updated, return-capture.json is from the earlier payment 191107904607
- Next step: /story-validate GH-5

## #16 — 2026-11-28 23:49:01 — /story-validate completed

- Validation: failed
- Gates passed: 1 of 6
- Failed gate: Format check
- Next step: /story-review GH-5

## #17 — 2026-11-28 23:58:02 — change

- Trigger: user-request
- Type: decision
- What: the Format check failure of #16 came from the local checkout, not from the story: core.autocrlf=true wrote 26 tracked files as CRLF while the index and CI are LF; fixed outside this story on branch fix/line-endings-lf (commit 2b5a8be adds .gitattributes with * text=auto eol=lf) and the working-tree files were rewritten as LF
- Why: the user asked to fix the line endings before closing the spike; the fix is repository-wide, so it lands in its own branch, not in GH-5
- Impact: none in the story folder; this branch's working tree is LF now, and .gitattributes reaches this branch once fix/line-endings-lf is merged into main

## #18 — 2026-11-28 23:58:02 — /story-validate completed

- Validation: passed
- Gates passed: 6 of 6
- Failed gate: none
- Next step: /story-review GH-5

## #19 — 2026-11-29 00:08:10 — /story-review completed

- Blockers: 0
- Major: 1
- Minor: 1
- Suggestions: 2
- Acceptance criteria: 5 of 5 met
- Verdict: fix-needed
- Next step: /story-fix GH-5

## #20 — 2026-11-29 00:11:16 — change

- Trigger: user-request
- Type: decision
- What: the spike closes without /story-fix; review findings M1 (Feed v2.0 deliveries answered 401 were redelivered about 18 and 53 minutes later, so the adapter must answer 200 to them), N1 (captured body ids are already rounded by JSON.parse, never read body id as a JS number), S1 and S2 are deferred to the payment port implementation story
- Why: the user decided the spike's goal is met (5 of 5 acceptance criteria) and the findings belong to the real adapter work
- Impact: REVIEW.md stays fix-needed; the port story must read REVIEW.md M1 and N1 alongside refs/provider-decision.md

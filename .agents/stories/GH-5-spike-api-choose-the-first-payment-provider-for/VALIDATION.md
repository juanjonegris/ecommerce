# VALIDATION — [SPIKE] API / Choose the first payment provider for Uruguay

## Run

- Date: 2026-11-28 23:57:53
- Commit: b6bc334
- Fingerprint: 8e4a7c03c849e2aa144187f758f4cfb9aab36f46
- Result: passed

## Gates

| #   | Gate         | Command                          | Result | Time |
| --- | ------------ | -------------------------------- | ------ | ---- |
| 1   | Install      | `pnpm install --frozen-lockfile` | `pass` | 2s   |
| 2   | Format check | `pnpm format:check`              | `pass` | 4s   |
| 3   | Lint         | `pnpm lint`                      | `pass` | 90s  |
| 4   | Typecheck    | `pnpm typecheck`                 | `pass` | 6s   |
| 5   | Test         | `pnpm test`                      | `pass` | 40s  |
| 6   | Build        | `pnpm build`                     | `pass` | 104s |

## Not run here

- Rules drift check — runs in `/story-retro`
- E2E and the Docker production build — run on demand

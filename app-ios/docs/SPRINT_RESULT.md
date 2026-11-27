# Sprint result display · sprint-v1

Web result layout for a mastery Sprint run (tiers 1–5), excluding challenges. The display computes locally before opening ResultScreen; saving the run stays in the background. The start-ticket request only reads the precomputed server field cache.

`server/sprintField.ts` refreshes personal bests per owner/tier/mastery version outside the ticket request, every 10 minutes. Finished runs with positive duration qualify. Accounts whose identity has `research_flags.is_test=1` are excluded. Guest token hashes cannot be joined directly to visitor flags; test guests may remain. Claiming guest runs already transfers their owner, and the next field refresh deduplicates by account.

Client preference: ticket → memory/AsyncStorage cache for the same version/tier → bundled snapshot → first-player fallback. Position is fixed for that result screen. Ties are not faster; percentage wording starts at 20 owners and caps at 99. Owners are account/guest identities, not verified unique people.

## Refresh before a release build

Use the private read-only connection documented in [ANALYTICS_ACCESS.md](ANALYTICS_ACCESS.md). Never include its config or the raw SQLite in Git.

```sh
python3 scripts/sprint-field-snapshot.py --config /path/to/private-config.json --database /private/tmp/nham-sprint-analytics/latest.sqlite
```

The default command first runs `scripts/pull-analytics.py`, then reads the new SQLite with `mode=ro` and validates its manifest/schema. The JSON contains tiers 1–5, the snapshot timestamp, total owners, and 201 quantiles for tiers with ≥20 owners. Smaller tiers contain anonymous best times rounded to 1 second. It must stay below 20 KB and contain no owner IDs. The script prints Vietnam-time snapshot/last-received times, totals and current test-flag count. Record these in the release notes. `--from-snapshot` is only for an explicitly fresh snapshot already pulled in that same workflow; it performs no network call.

## Display telemetry

`APP_VERSION=2026-10-31-sprint-result`; historical app labels remain accepted. `result_view` adds the following only when the Sprint insight exists:

- `resultLayout=sprint-v1`, `positionKind`; percentages or faster/fieldTotal counts as appropriate.
- `fieldSource=ticket|cache|bundle|none`, `fieldAgeMs` when a field exists.
- `roastId`, `goalNear=class|tier`, boolean `shareUp`/`titleUp`.
- `insightMs`: local elapsed time around the field/history/title read and insight calculation.

The ingestion allowlist bounds values and accepts only known display IDs, never names, answers or input strings. Result buttons emit `result_action` with `share_up`, `share_detail`, `practice`, or `review`. Shares at all Sprint tiers include “Nước Rút · Bậc N” (EN: “Sprint · Tier N”). The challenge URL schema is unchanged and carries no tier unlock.

## Checks

```sh
npx tsc --noEmit
npx tsc --noEmit -p server/tsconfig.json
cd server
node --import tsx sprintresulttest.ts
node sprintresultclienttest.cjs
node --import tsx engagementtest.ts
node i18ntest.cjs
node localizationuitest.cjs
cd ..
python3 scripts/test-sprint-field-snapshot.py
python3 scripts/test-all.py
```

Measure last key → result DOM on desktop 1280 and mobile 375. Test ticket failure before starting a run, no stored field, EN first/worse/fastest/Grade N, and tier 2–5 title/goal/promotion/share-card display. Browser emulation does not constitute physical-device QA. Production deployment requires Huy's separate approval.

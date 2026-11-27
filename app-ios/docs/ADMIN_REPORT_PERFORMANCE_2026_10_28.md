# Admin report performance — local fix, 28 October 2026

Status: implemented locally; not pushed or deployed. Base: main `89cd7a4e3ef9089b54037fdb1bd1844e12077a34`.

The research report repeatedly times out at its existing 45-second worker deadline. This change reduces report computation without changing ingestion, database schemas, retention, report fields, filters or cohort definitions:

- Drive both test-exclusion joins from flags, then look up matching visitor/user events.
- Read verified guest event ownership once per A/B report, lazily, instead of issuing a SQL lookup per guest event. Ignore events after the study's effective upper bound; those events were already discarded downstream. Keep account identity and alias resolution unchanged.
- Merge non-null engagement fields directly in the same event/key order, preserving zero/false values and legacy Object.assign prototype setter behavior.

All production edits are in four report modules. There is no migration, INSERT, UPDATE or DELETE added to a production path. The existing read-only report worker, heap limit, timeout and one-job concurrency limit remain unchanged. Guest ownership maps are scoped to the current call; memory still grows with history. This is a bounded hotfix in scope, not a claim that full-history report work is constant-cost.

## Validation

`npm run test:report-optimization` checks linked test-account exclusion, disabled flags, authoritative library receipts, date/cohort behavior, merge order, one bulk owner scan, no per-event owner probes, no writes, and consistency of a read transaction while another WAL connection appends late telemetry, updates a test flag and changes an alias. After the read transaction ends, a fresh report must see the changes.

`scripts/compare-admin-reports.mjs` compares complete report JSON hashes and lengths on the same database, opened read-only by both versions. It also checks total_changes and the database file hash before/after. Run with an unmodified baseline checkout, the candidate checkout, a private database and a private JSON case list:

```sh
node scripts/compare-admin-reports.mjs --before /absolute/baseline --after /absolute/candidate --database /private/indexed.sqlite --cases /private/cases.json --output /private/parity.json
```

The comparison output contains hashes, case labels, durations and changed-section names, not raw rows or report bodies. Keep databases, credentials, report bodies and player-identifying filters out of Git. Do not use the limited analytics export as a full disaster-recovery backup.

The hub handoff `outputs/admin-report-fix-2026-10-28/README.md` owns the final test counts and measurements. A baseline-equal report preserves existing formulas; it does not independently certify every historical metric definition.

## Release boundary

Do not deploy as part of this task. Before a separately authorized release: create and verify a full SQLite backup, retain a secure off-volume copy, restore-test it separately, and check free space/runtime behavior. A code rollback keeps the current database; restoring an old backup would discard newer writes and is not the rollback for this report-only change.

## Draft: keeping reports fresh

Recommended follow-up: cache completed reports by a stable read snapshot and full filter key; refresh on demand while the dashboard is open, initially with a proposed 3–5 minute cadence. Show snapshot time and last server-received event time. Deduplicate refresh jobs and publish completed output atomically. Keep a previous successful report on ordinary refresh failure, clearly marked as stale.

Test-flag changes, account/guest alias changes and deletion requests need explicit cache invalidation/revision checks, including preventing an older in-flight job from publishing after invalidation. All sections must refer to the same snapshot. Preserve pre-window history needed by first-ever/cohort and retention calculations.

The current analytics snapshot endpoint already offers independent read-only access on demand, without admin credentials. Repeatedly exporting the entire ~1.4 GB uncompressed snapshot every few minutes is not the proposed dashboard refresh mechanism. For larger scale, add a rebuildable reporting read model with explicit handling of late events, updates and deletions; do not replace the authoritative history with lossy counters.

This follow-up is Draft, not implemented or scheduled. Client events that have not reached the server cannot appear in any server-side snapshot.

# Admin report: bounded payload decoding · 30/10/2026

Production `77c7ed7` exhausted the report child's configured 2048 MiB V8 heap (`research-cache`, SIGABRT after 74.311s). A fresh read-only analytics snapshot at 22:18:37 VN contained 1,224,406 research-event rows and 1,108,130,475 bytes of event-data JSON. The previous reader decoded and retained every payload for the complete report, then allocated report-specific indexes/aggregates on top.

`reportEvents.ts` retains chronological metadata and retrieves complete JSON by SQLite rowid on the same connection/read transaction. Job-local LRU caches have both conservative byte accounting and entry caps: general events 32 MiB / 8,192 rows, start/finish/quit 640 MiB / 131,072 rows. Source objects and metadata strings use bounded interning tables. These are accounting budgets, not exact V8 memory limits. Evicted/oversized JSON reloads intact; no payload keys or historical rows are projected away. LRU links make eviction constant time.

The engagement option sets are collected in one payload pass. Survey counters check event type/date before decoding data; only seen/open/skip enter those counters. This avoids repeatedly decoding unrelated full-history gameplay events.

The report process, deadlines, production heap setting, cache refresh policy, filters, formulas, auth, and database schema/ingestion are unchanged. Event metadata and report aggregates still scale with history, and cold reports still require a full calculation. This is not an incremental/materialized analytics system.

Validation includes complete serialized-output parity on a fresh private snapshot, synthetic cross-filter parity, read-only and WAL-snapshot checks, HTTP/cache/worker regression, server TypeScript, 231,000-event/28,000-play load tests under 384 MiB, and a 192 MB payload traversal under 128 MiB. The new `test:report-events` is included in `scripts/test-all.py` with the 128 MiB cap. Local timings and memory are not Railway estimates; live deployment and warm-job evidence are tracked separately in the project hub.

Rollback the code while retaining the latest production database. Never restore an older analytics snapshot or backup over player progress.

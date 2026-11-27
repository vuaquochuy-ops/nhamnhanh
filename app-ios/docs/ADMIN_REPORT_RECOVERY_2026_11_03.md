# Admin report recovery · 2026-11-03

A new account previously changed the global report revision. This could discard a full-history report that had just completed, then force another computation while the admin page remained pending. Registration now leaves the revision unchanged. A connection-local set of observed account IDs detects removals, including removal plus insertion with the same total count. Its epoch shares the lifetime of the process-local cache; there is no persistent report reuse across restarts. Account deletion also keeps its explicit invalidation. Flags, aliases, source metadata and study controls retain their prior invalidation behavior.

The payload reader uses SQLite array results when available, with an object-result fallback for older runtimes and statement wrappers. It preserves the complete JSON, rowid/read snapshot, LRU entry and byte bounds. No reporting formulas or cohort/filter definitions change.

As temporary headroom for the growing cold calculation, detached report jobs have a bounded 600-second deadline and the admin poll loop allows 720 seconds. Legacy synchronous reports remain bounded to 45 seconds; heap configuration is unchanged. This does not implement incremental analytics or promise instant cold reports.

Health exposes only discarded-job count/timestamp in addition to prior operational status. A discarded job logs its generic reason and duration. Job failures update the operational failure timestamp even if a control mutation already revoked that job; stale errors still cannot overwrite another scope's result. IDs, filters, payloads and secrets are not logged.

Validation: continuous synthetic registrations during a job publish successfully; account removal/replacement, flags, aliases and source changes revoke stale results. Read-only output parity, WAL snapshots, bounded payload stress, HTTP auth/poll/cache, client behavior, deletion and backup hardening are checked separately. Release status and fresh-snapshot evidence belong in the hub output report, not this source description.

Rollback keeps the current database. No schema migration or player-data write is part of this change.

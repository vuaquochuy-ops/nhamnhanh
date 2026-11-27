# Practice connection recovery — 27 October 2026

Huy authorized repairing automatic retry and the player remaining locked after a progress reload. The implementation retains the approved course/player UX, scoring and server authority; it does not enable offline Master or change account authentication.

## Recovery contract

`src/training/library/connection.js` owns one mounted account/guest lifetime. Each GET or command makes at most three attempts, with 400 ms and 1,200 ms backoff and an 8-second deadline per attempt. Retry only transport errors, deadline/invalid response errors, and HTTP 500/502/503/504. Abort, validation, auth, rate limits and revision conflicts do not enter this retry loop. The existing TIMEOUT/409 clock-alignment loop remains separate.

Every retry of a command, including manual “Thử lại”, reuses its exact requestId, payload, revision, epoch and BATCH. The server persists its original response atomically with state; losing a successful response cannot count an answer, advance a revision or award a completion twice. A new intentional action still receives a new id.

Hub loads deduplicate. Leaving a course or changing account/unmount cancels transport/backoff; late acknowledgements or failures cannot change the next course's queue. A late GET cannot replace completion data that a newer command already confirmed. On online/return-to-visible, an exhausted transient failure gets one deduplicated bounded recovery round, with a five-second wake cooldown; successful state does not poll. Offline and retry exhaustion retain the manual buttons.

“Thử lại” replays the uncertain command. “Tải lại tiến độ” discards the local uncertain queue, reads the hub, and OPENs server state. An explicit recovery version allows the player to reset broken/locked state even when the authoritative revision and epoch are unchanged. If an initial guided OPEN failed, reload retains the selected source/mode and the server revalidates that goal. Server state wins; client-only queued work is never promoted to Master. Existing persisted progress is retained.

## Smaller hub and diagnostics

The new library requests GET `/api/training?hub=1&view=library-v2`. Production returns environment, libraryV2 completion metadata and libraryHome directions, with no legacy catalogs or duplicated old selectors. The legacy endpoint and staging fixture contract remain compatible. Course commands keep their existing small authoritative response.

The account API helper and server include training in bounded connection diagnostics/correlation headers. Server-Timing separates auth/body/history/state/selection/command/serialize; operational logs contain random request ids, status, outcome and durations, not owner ids, cookies, input, exercises or personal payloads. This makes future upstream/handler failures distinguishable without asserting the cause of the earlier screenshots.

## Validation

`test:training-connection-client` executes the real retry/connection module and player hooks with controlled faults: bounded retries, cancellation, owner/course changes, lost replies, same-revision reload, guided origin, stale GET and manual recovery. `test:training-connection-net` runs the actual API/retry against a disposable production-mode HTTP server, injecting 502 before commit and 503 after committed OPEN/BATCH; one answer is stored once, legacy/compact goals agree, correlation/timing is present and no Master is inferred. The normal production HTTP journey and existing library/BATCH/context/policy/history, account, native and packaging checks remain required.

This fixes recovery from transient failures. It does not claim that all upstream outages disappear or that Safari/iPhone network behavior was reproduced on a physical device. No hosting region/domain/credentials, staging/native release, database reset or game rules are changed.

# Practice: instant grading and authoritative progress — 27 October 2026

Huy approved implementing local grading, background journal synchronization and server-confirmed progress. Keep the current UX, including 250/450 ms exam transitions, 800 ms practice transitions, automatic answers and countdown. The content bank, assessment thresholds, question selection and visual components are unchanged.

## Implementation

- `useServerPlayer` immediately reduces eligible actions with the shared engine. Pending events carry the server-issued journal identity, consecutive sequence and monotonic offset. One ordered request at a time sends up to 24 events.
- OPEN/START opt in to journal version 1. The server anchors the whole journal to its receive time and validates identity, revision, epoch, token, sequence, monotonic time and the overall future-time bound. Question time comes from BEGIN's journal offset, even when BEGIN and SUBMIT/TIMEOUT arrive in the same transaction. A paused question retains its elapsed time and interruption status. Older clients keep the previous protocol.
- Each receipt replaces the complete confirmed state; outstanding actions replay on top, preserving keyboard edits on the same step. Row answers, grades and elapsed times are reconciled, not just row counts. Official completion always comes from the receipt.
- A transport error retains the unacknowledged events. Existing retries use the same request ID/body; recovery acknowledges only that group and continues the remaining queue. Explicit reload opens authoritative progress and a new journal, preserving the prior interruption policy.
- The final exam transition waits for the current assessment receipt before displaying its result/pass celebration and playing win audio. Only a complete, qualifying, non-early, non-simulated assessment can celebrate; a previous Master never certifies the current attempt. Very slow network can extend this existing final transition. Question input/feedback remains immediate.

## Verification

Run from `server/`:

```sh
node --import tsx traininglibraryjournaltest.ts
node --import tsx trainingjournalclienttest.cjs
node trainingconnectionnettest.cjs
```

The new regression cases cover all 83 courses, queued exams, 2.3 second answers, BEGIN/TIMEOUT within one batch, atomic rollback of invalid journals, pause/resume, reload clock identity, full receipt reconciliation, an old Master with a new 17/20 result, >24 pending events and lost responses after commit. Client cases bundle the actual hook and LibraryConnection against the production handler and a temporary SQLite database. The network test also exercises actual production-mode HTTP with a disposable database; it does not call the production game.

Run the existing training suites, app/server TypeScript checks, server package/runtime checks and the production web export. Browser and real-device acceptance are separate; these headless tests do not claim those passes.

## Release/integration boundary

This change is based on production main `9755d0c`. Do not publish a native binary or deploy the native fixture backend as part of this fix. Native's separate source currently needs this shared fix integrated and tested before TestFlight. Pending events live in the current player lifetime: closing/reloading the page recovers confirmed progress and marks an active question interrupted; this does not introduce offline persistence.

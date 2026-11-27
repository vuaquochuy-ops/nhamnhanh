# Account display and connection diagnostics · 20 October 2026

Returning players should see their last saved display information at launch, while the server independently validates their session. A timeout does not establish that the device is offline or that the session has expired.

## Display snapshot versus authority

`AccountProvider.displayProfile` is presentation-only. `user`, queue ownership, practice history ownership, language writes and account mutation permissions still come from a verified server profile. Never replace `user` with the cached display user.

`account:display:v1` stores only the last account's public display name/internal owner key, current record summaries and NQ value. It excludes username, contact information, recovery information, cookies, credentials and full profile payloads. Snapshots are versioned, validated, capped at 4 KB and expire after 30 days. Web reads the snapshot synchronously for the first render; native restores it asynchronously without blocking the session request. Storage failures are nonfatal. A successful request seeds/replaces the snapshot; this release cannot reconstruct a missing snapshot before the first successful profile response.

The snapshot remains visible during initial checking and timeouts. Expiry confirmed by the server clears it. Successful logout/deletion clears it; a different account replaces it. Native writes are serialized and late restores are revision-guarded. Cross-tab storage changes invalidate the old verified identity and recheck the real cookie; cached identity never grants access. Existing auth-epoch guards reject obsolete responses after account transitions/unmount.

Home shows saved name and records. Account shows a minimal saved summary while checking, with one connection status, retry and Back to game. It does not show recovery/contact fields or mutation controls until verification. After a failed check an explicit Sign in again escape hatch is available; timeout itself does not auto-sign-out. The account status replaces duplicate refresh errors. Connection details reveals only a diagnostic ID.

Sprint Home may show the owner-scoped saved tier immediately. Server mastery lookup starts only after account resolution, so startup no longer writes an authenticated response into a provisional guest cache. The cached display tier does not authorize ranked play. Game tickets/engine/mastery rules remain server-controlled.

## Finding the actual timeout

`/api/me` requests carry a random correlation ID. The client retains at most 12 connection timing rows for 24 hours (bounded local storage on web; memory otherwise): timestamp, elapsed time, phase (waiting for headers / reading body / complete), outcome, HTTP status and sanitized Server-Timing. No account IDs, IPs, cookies, user-agent, URLs, profile data or request bodies are included.

On the next `/me` request, only the immediately preceding failure's small allowlisted timing summary is attached in a header. There is no new polling loop or telemetry request. Successful recovery stops sending that failure. The server validates the summary and logs `account_client_failure`, linked by requestId to `account_request`. Server records session lookup, preferences/contact lookup, record aggregation and NQ timing, plus handler duration and finished/closed. CORS exposes the timing headers; account responses remain no-store.

Read only these structured operational log events when diagnosing. Do not download player analytics to debug transport. A missing backend log alone is not proof that the client did not send a request: log coverage/retention must also be established. Fast handler timing with a slow client request narrows the issue to the remaining path (including proxy/network and work before the handler), not necessarily Vercel itself. Guest probes do not measure authenticated profile queries. These changes provide evidence for the next real failure; they do not claim the reporter's iPhone timeout has already been reproduced or eliminated.

## Verification

- Actual provider with controlled storage/network: initial saved display, slow/failing restore, recovery, expiry, account replacement, logout, obsolete requests, cross-tab transitions, queue receipt preservation.
- Actual API wrapper: ignored transport abort and stalled JSON body still respect deadline; diagnostics identify phase and only send sanitized failure fields.
- Actual Account/Menu component renders in EN/VI: cached name/records/NQ during checking/failure, no sensitive controls, one timeout message.
- Real HTTP account API against an isolated temporary database: guest and authenticated timings, request ID/CORS/no-store, diagnostic input validation and no personal data in logs.
- Full regression runner, TypeScript app/server and web export before release. Host tests do not substitute for authenticated Safari device QA.

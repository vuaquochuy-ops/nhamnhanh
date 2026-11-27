# Temporary account locks and private appeals

This is a manual, reversible account lock for specific reviewed accounts. No score threshold, automatic detection, deletion, NQ reset, leaderboard removal, or device ban is introduced.

The operator applies `POST /api/admin/fairplay/lock` using the existing admin bearer and a body containing `account` (exact user ID or username), `reason` (10–1000 characters), and `confirmation: "KHOA TAM"`. Repeating this operation for an already locked account returns the same case. Never put real player IDs or admin credentials in repository files.

The account still authenticates normally. `/api/me` and `/api/fairplay` return the owner's notice and lock state. The web client shows a persistent lock notice with **Khiếu nại** and **Đăng xuất**. An HTTP 423 / `FAIRPLAY_LOCKED` from an already open game triggers a profile refresh so the notice appears. Pending local runs are retained without repeated submission during a lock.

Gameplay POST endpoints are denied before and after reading their body. Existing authenticated 1v1 and group socket identities are denied further gameplay messages, including a claimed guest identity resolving to the locked account. Leaving a room, logout, support, viewing the account and submitting an appeal remain available. Playing as a fresh guest or a separate account is outside this account-level lock.

`POST /api/fairplay/appeal` accepts `{id,message}` from the authenticated owner only (10–3000 characters), with one idempotent submission per case. The message is stored in the existing private support inbox. The admin safety/support panel includes these cases and a choice to keep the lock or unlock, with a written reply. `POST /api/admin/fairplay/resolve` accepts `{id,action:"uphold"|"unlock",reply}`. Unlock restores access immediately; the scores and progression never left the database.

The case is tied to `users` with ON DELETE CASCADE. It is not exported through the analytics allowlist. The ordinary account deletion endpoint remains a separate user action. Existing safety/name moderation is not automatically changed.

Validation: `test:fairplay`, `test:fairplay-client`, account/session and localization checks; full-suite coverage and browser screenshots are recorded in the hub at `outputs/fairplay-temporary-lock-2026-11-17/`. A web source change does not update an already released iOS binary; native device behavior requires a new native release and device QA.

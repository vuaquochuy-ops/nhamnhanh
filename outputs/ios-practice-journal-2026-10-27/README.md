# App: ghép bản sửa nhật ký luyện — 27/10/2026

Tiếp tục theo Huy sau khi bản web/backend `eb1989d` đã phát hành. Source app làm việc ở checkout riêng `work/ios-practice-journal-20261027`, nhánh `codex/ios-practice-journal-20261027`, nền `9fb7630`; **commit `ec5476fd410faea925cb8ab4e3c946545a4460f8` sạch, chưa push/phát hành binary**. Checkout `game-ios` gốc được giữ nguyên.

- Ghép journal/reconciliation/server-confirmed result từ web eb1989d vào hook native, connection và backend fixture luyện. Giữ prefixServerLibrary/native bridge/localization; callback PREP→game chỉ sau receipt/reconcile và idempotent retry. New server recovery copy có tiếng Anh.
-6nhóm server/83dạng và9ca hook thật+Connection/SQLite tạm qua. Bao gồm nhập tức thì, BATCH2.3s/TIMEOUT,17/20 không ăn mừng dù Master cũ, mấtresponse, queue>24, giữ chữ gõ, reload, native return/retry/callback cũ. Gateway HTTP qua native còn kiểm tra journal/replay/cross-session invalidation.
- TS app/server qua. [Export iOS/Hermes và documentDOM local](packaging.json) qua; chưa ký/compile native/buildEAS/upload/máy thật. [Bảo toàn103file](preservation.json):44librarygiữ nguyên,13Pencil/46WAV khớpbyte với native17. Bank/rule/assessment/CSS/components/nhịp250/450/800 giữ.
- **116/116 nhóm hồi quy PASS** trên loopback/SQLite tạm; [danh sách](regression.json), [log](full-regression.log). TS app/server, export và preservation đều qua. Source vẫn cần nghiệm thu browser/máy thật theo matrix cũ.

Không deploy backend fixture app đè main (multiplayer app vẫn là nền cũ). Production web/backend đã eb1989d; không redeploy, đổi staging, quotaEAS hoặc AppReview trong đợt ghép source này.

Hoàn tất source local lúc 2026-10-27T14:44:10.832610+07:00. Tiếp tục app từ `ec5476f` ở checkout trên; bản gốc `game-ios` vẫn sạch `9fb7630`. Handoff kỹ thuật: [IOS_PRACTICE_JOURNAL_2026_10_27.md](../../work/ios-practice-journal-20261027/docs/IOS_PRACTICE_JOURNAL_2026_10_27.md).

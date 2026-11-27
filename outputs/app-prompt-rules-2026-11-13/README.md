# Lời mời tải app iOS — 13/11/2026

**Cập nhật 14/11 02:25 VN:** bản này đã được port lên production `4c97068` theo xác nhận phạm vi của Huy, kèm tương thích path mời 1v1 mới. [Release/QA/giới hạn](../app-prompt-production-2026-11-14/README.md). Phần staging và phạm vi ban đầu dưới đây là bằng chứng lịch sử.

Phạm vi được Huy duyệt: code, kiểm thử, staging. Không production/native/TestFlight/App Review.

## Source

- Nền origin/main xác minh bằng fetch: `771986b989a69d93d165622021e7409914a7fae4`.
- Nhánh nguồn `codex/app-prompt-rules-20261113`: `5daf7fe`, `3922045`.
- Staging nền `e61650f`, cherry-pick `da0d0e1`, `27c6c5d`; `050dc9a` bổ sung kiểu reservation mà staging chưa có.
- Không merge các nhánh khác. Giữ cấu hình Railway/DB/volume riêng của staging.

## Điều tra trước code

**Cache:** `public/homescreen-sw.js` chỉ phục vụ installability, không CacheStorage, fetch interception, offline copy, skipWaiting hoặc clients.claim. Header live HTML và bundle hash `de7efa...` ngày 13/11 đều `public, max-age=0, must-revalidate`. Không có bằng chứng service worker ghim bundle cũ. Tab vẫn giữ JavaScript trong RAM cho đến khi tải lại; không có hạn thời gian cố định cho tab sống lâu. `APP_VERSION` là nhãn tính năng (main dùng `2026-11-06-handoff-timeout-v1`), không phải SHA cho từng release; staging còn dùng nhãn 04/11. Vì vậy nhãn app không xác định chính xác commit. Bản mới gắn nhãn riêng `2026-11-13-app-prompt-v3`. Không tự reload người đang chơi; đề xuất cho đợt sau kiểm manifest khi tab trở lại Home và nhắc cập nhật khi rảnh, bảo toàn phòng/tiến độ.

**26% không có result_view:** solo phát `result_view` trong effect `App.tsx`, sau khi screen chuyển sang result; không phát trong ResultScreen. `useGame.finish` ghi finish trước callback async `App.finish`; callback còn chờ local history/record/rating/insight trước setScreen. Đóng tab, rời trang hoặc storage không kết thúc trong khoảng đó có thể tạo finish mà không result_view. `trackResultView` còn bỏ qua khi thiếu terminal play hoặc play đã ghi. Nhóm/1v1 có đường phát riêng.

Quan trọng: script `analyze_app_prompt_why.py` tính Safari eligible bằng **số ván trước ngày + số ván ngày đó >=2**. Một ngày chỉ quay lại nhưng chưa hoàn thành ván vẫn có thể vào mẫu số, và nhánh `no_solo_result_screen_logged` thực tế kiểm không có result_view nào trong ngày (không ghép finish/play với result_view). Vì vậy con số 26% không chứng minh 26% finish bị mất sự kiện. Không tái gán lý do cho người thật hoặc phát result_view giả khi chưa thấy kết quả. Không tìm được thiếu event có thể sửa chắc chắn từ code; tracking mới ghi lý do ở từng điểm đánh giá.

**Đường cũ:** appDownloadContext ở engine/appDownload.ts; in-app đếm completeEscapeRound trong account/browserEscape.ts và BrowserEscapeResult; Safari dùng installState.completed/account/homescreenState.ts qua HomescreenInstall. Khóa Later cũ từng nằm trong AppDownload.tsx; đã bỏ đọc/ghi, không migrate. resultPromptBudget giữ ngân sách theo trackingSession; surveyOverlay giữ owner symbol. Hai bộ đếm cũ vẫn tồn tại cho chức năng cũ, bộ đếm app mới nằm trong appPromptState và tăng tại terminal finish của track.ts.

## Chi tiết và giới hạn

- Chữ EN là bản dịch nháp, cần Huy duyệt.
- Leo Tháp: PB backend là **điểm**, không phải tầng. Chỉ hiển thị chênh lệch tầng khi ghost PB local khớp điểm record.previous và có số câu để xác định tầng; nếu thiếu chứng cứ thì hiển thị chênh lệch điểm, tránh biến điểm thành tầng giả.
- ReturnSurvey hiện chỉ nghe result, chưa có đường tự mở ở Home. Ưu tiên mới chặn acquire survey và ghi app_download_priority ở những đường hiện có; không tạo đường khảo sát Home mới để test giả.
- Không tự nhận đã kiểm iPhone/iPad thật. Chrome giả UA không tái hiện đầy đủ Safari, in-app, App Store native, storage purge hoặc chế độ riêng tư.

## Kiểm thử

- Unit policy A1–C4, VN midnight trên UTC/US/VN, ranh giới 2/3 ngày, legacy keys, storage hỏng/bị chặn, chống đếm trùng, loại luyện tập, UA và campaign qua.
- Lifecycle dùng controlled hooks: Home readiness, ván đầu, Later khác swipe, save pending, overlay busy, sẵn sàng/vòng mới, môi trường loại trừ qua.
- TypeScript app/server qua trên nguồn main; staging cũng qua sau port.
- Full suite nguồn: lượt cuối chỉ lỗi mock i18n thiếu export mới; đã bổ sung và 1.256 render EN/VI qua. Test training-net và training-library-v2-net qua với server/DB tạm; không gọi chúng là lỗi cũ ở lượt này.
- Local browser: Nước Rút đủ 20 câu A1, Later/ván tiếp/reload, Home C1, backoff ngày 4/5/6, App Store ct=web_entry, cooldown, Chrome, Android/desktop/standalone qua. Hai browser chơi đủ 1v1 và Đua nhóm (30 câu), popup hai phía qua.
- Mechanical design detector không có finding; đã nhìn ảnh Home 390px. Giữ geometry/icon/lề đáy panel.

## Staging cuối và bằng chứng

- URL: https://staging.nhamnhanh.com
- Commit live `e237801650fe0f0821eeeb41f425f1518c563047`; deployment Railway `446f0e81-e94a-4ef5-a3a8-3518442e44bd` SUCCESS. Commit này chỉ mở rộng log tổng hợp đọc lại DB staging; trước đó là `050dc9a`.
- Bundle `index-a73186772fe5f9f0f84595c0a06cffde.js` khớp byte export local: SHA256 `aad341633ba3d27b7cf96a69c30e8a26789a36c50d70c4ef702c611465affa32`.
- Full suite staging **173/173 PASS**, không lỗi/timeout. Bao gồm training-net và training-library-v2-net với server/DB tạm.
- Bước 1–8, 12–13: ma trận browser PASS; ảnh và JSON trong thư mục bằng chứng kèm báo cáo. Bước 9: sẵn sàng trước popup không hiện; mô phỏng click sẵn sàng đua với popup đang mở khiến vòng mới bắt đầu và popup đóng, DB ghi `closeReason=round_start`. Đây là sự kiện race được harness tạo, không phải thao tác người dùng xuyên qua modal.
- Bước 10: lượt chạy cuối trên `e237801` qua cả 1v1 và Đua nhóm. Hai trình duyệt cùng thấy popup sau kết quả, kết quả thắng/thua khớp và vẫn có lối rời phòng. Đua nhóm hoàn tất 30 câu và chỉ ghi điểm buổi một lần.
- Bước 11 không thể tái hiện đúng tiền đề: ReturnSurvey hiện không tự mở ở Home. Guard ưu tiên đã kiểm bằng lifecycle/result-budget tests; không tuyên bố có ảnh live cho tình huống không tồn tại.
- Bước 14: đã đọc lại DB qua log `channel_tracking_staging_db` (SELECT các event trong batch sau COMMIT), thấy A1/A2, nhóm A4, session_cap/daily_cap/new_user_home/in_round, và round_start. Bản log đã lưu chứa 43 mục tổng hợp app prompt/App Store, có cả `result_versus` A1/A4. Cửa sổ log chỉ bao phủ một phần kiểm thử, chưa đối chiếu từng ca 1–14. Connector Railway không còn khả dụng khi chốt báo cáo. JSON phía browser không được coi là bằng chứng DB.
- Chưa thử iPhone/iPad thật, Safari purge storage hoặc private mode. Khi browser xóa storage thì lịch sử cap/cooldown cũng mất. EN vẫn là bản nháp cần Huy duyệt.

Rollback staging: revert lần lượt `e237801`, `050dc9a`, `27c6c5d`, `da0d0e1`, chạy kiểm thử rồi push staging. Không revert các thay đổi staging trước đó. Nhánh nguồn đã push để review; chưa merge main, chưa production.

## File thay đổi trên nhánh nguồn

- `server/appdownloadtest.cjs`
- `server/apppromptlifecycletest.cjs`
- `server/apppromptpolicytest.ts`
- `server/channeltrackingtest.ts`
- `server/groupconnectionclienttest.cjs`
- `server/localizationuitest.cjs`
- `server/package.json`
- `server/research.ts`
- `server/versusinviteclienttest.cjs`
- `src/account/activationSession.ts`
- `src/account/track.ts`
- `src/components/AppDownload.tsx`
- `src/components/AppPrompt.tsx`
- `src/components/BrowserEscapeResult.tsx`
- `src/components/HomescreenInstall.tsx`
- `src/components/ResearchCard.tsx`
- `src/components/appPromptState.ts`
- `src/components/resultPromptBudget.ts`
- `src/components/surveyOverlay.ts`
- `src/engine/appDownload.ts`
- `src/engine/appPromptPolicy.ts`
- `src/engine/channelTracking.ts`
- `src/engine/engagement.ts`
- `src/engine/escapeFlow.ts`
- `src/engine/homescreen.ts`
- `src/i18n/en.json`
- `src/screens/GroupScreen.tsx`
- `src/screens/MenuScreen.tsx`
- `src/screens/ResultScreen.tsx`
- `src/screens/versus/VersusFlow.tsx`

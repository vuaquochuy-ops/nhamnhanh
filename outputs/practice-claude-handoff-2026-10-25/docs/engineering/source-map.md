# Bản đồ mã nguồn

1v1 tiếp tục từ game/, branch codex/versus-entry-recovery, HEAD ed17e7f trên a500a2f qua6f6e67f. Đã pushmain và phát hành production hai phía24/10;80/80final+19journeys/bundle/live/browserreload qua. [Release](../../outputs/versus-entry-fix-2026-10-24/RELEASE.md). Không ghép staging/native.

Điều tra độtrễ24/10 trênproductiona500a2f: xácđịnh awaitvé safety qua Vercel trướcidentify là criticalpath; đãđo và tái hiện thêmcaidentitytimeout/health7,55s nhưngchưa rootcause tail. [Báocáo](../../outputs/group-latency-investigation-2026-10-24/INVESTIGATION.md). Khôngsửasource/push/deploy; đềxuấtpreloadvé+timingphasechưaimplement.

Đua nhóm đã phát hànhproduction24/10 từ `game/`, branch `codex/group-entry-retry`, HEAD `a500a2f` (rebase51ea209 lên mainbf9a797), đãpushmain; Vercel/RailwaySUCCESS, bundle3ac07712 xácminh. [Release vàgiớihạnQA](../../outputs/group-production-2026-10-24/RELEASE.md). Khôngghépstaging/native.

Sửa vào phòng Đua nhóm24/10: tái sử dụng checkout `game/` sạch trên maina681f7c, chuyển sang nhánh local `codex/group-entry-retry`, commit `51ea209`. Pendingjoin/retry lầnđầu/clear lỗi/Hủy, không đổi server/game-ios/staging. TypeScript/export/hook+screen20journeys và7suite mạng/nhóm/safety qua; browserlocal thử lỗi→tựretry→tựvào. **Chưa push/deploy**. [Báo cáo](../../outputs/group-entry-fix-2026-10-24/README.md).

Checkout phát hành Leo Tháp24/10: `work/tower-practice-staging`, branch `codex/tower-practice-staging`, HEADc34b286 sạch; cloneđộc lập từb67b2fe của `work/practice-operation-v1`. ĐãpushFFstaging codex/practice-staging-20261022 vàRailwaySUCCESS13:52:25 VN/HTTPS13:53:20 VN. Checkoutcũ khôngsửa/merge/reset; tiếp tục staging từc34b286 hoặcdescendant. [Release](../../outputs/tower-staging-2026-10-24/release.md).

Cập nhật24/10: work/practice-operation-v1, nhánh codex/practice-operation-v1, HEAD1972111 đã được push/deploy staging SUCCESS và HTTPS xác minh; push FF từ489b0a8 lên đúng nhánh codex/practice-staging-20261022. Không ghép main/native hoặc sửa checkout game-staging của chat khác. Toàn bộ implementation trong chat là nguồn path/bài/phân phối; selector cũ giữ. [Release](../../outputs/practice-staging-2026-10-24/release.md).

Kiểm tra trực tiếp khi gom ngày 22/10/2026.

Remote: https://github.com/vuaquochuy-ops/nham-nhanh-giai-doan-1.git

Clone tập trung tại game/ có working tree sạch, nhánh main, HEAD a681f7c97c2290ed25bbb4d4088795c1c527087a. Không cài dependencies hoặc chạy app trong migration.

| Nguồn | Ref/commit đã xác minh | Vai trò |
| --- | --- | --- |
| game/ | main a681f7c | Bản nền GitHub hiện tại lúc clone |
| Remote ref trong game/.git | origin/codex/practice-staging-20261022 — 393ff8b1607e3dc56268517b97907cb76bfeb3c0 | Luyện mới, backend/persistence, cấu hình staging |
| Remote ref trong game/.git | origin/codex/native-parity — 64610c8d49580ff8ea42f8141814f14154df307d | Nhánh native; commit ghi signed parity build/submission |
| Checkout staging cũ | /Users/danghuy/Documents/Codex/2026-10-22/ng-g-i-l-staging-b/work/nham-staging | Chat staging vẫn tiếp tục tại đây; sạch lúc kiểm tra |
| Checkout practice trước | /Users/danghuy/Documents/Codex/2026-10-20/nham-practice-prototype/work/nham-practice-web | Practice-v7, policy trước thiết kế mới |
| Checkout analytics/engine trước | /Users/danghuy/Documents/Codex/2026-10-16/ti-p-t-c-d-n/work/nham-nhanh | Có credential đọc riêng; không dùng làm default code mới |
| Checkout web feedback | /Users/danghuy/Documents/Codex/2026-10-19/en/work/nham-feedback-release | HEAD a681f7c lúc kiểm tra; giữ để truy vết công việc trước |

Clone tập trung không hợp nhất các nhánh, không sửa checkout cũ và không đổi quy trình auto-deploy. Các thay đổi chưa push ở checkout khác không tự nằm trong clone mới; tra inventory/chat phụ trách trước vòng tích hợp.

### Checkout app ngày 23/10

game-ios/ là clone local riêng từ /Users/danghuy/Documents/Codex/2026-10-19/en/work/nham-native-complete (2916751), trên nhánh codex/app-store-web-parity-20261023; source tích hợp 31cd18d. Dùng checkout này để tiếp tục app trước luyện theo quyết định Huy mới. Repo app và hub tách nhau; game-ios/ được bỏ qua trong Git hub. Remote origin là GitHub game hiện có; source mới hiện commit local, chưa push. Bản web game/main và checkout native cũ vẫn giữ nguyên. Xem releases.md cho lỗi hạn mức build; không đồng nhất source đã commit với binary đã phát hành.

## Kiến trúc đầu mối

- Expo 57 / React Native / React Native Web / TypeScript; web và iOS dùng nền code chung.
- App.tsx và src/screens/ điều phối màn; src/components/ giữ bảng câu hỏi/numpad/hiệu ứng.
- src/engine/ chứa luật, sinh câu, seed/replay và score; src/practice/ là policy luyện cũ trên main.
- Nhánh staging có src/training/ và backend training theo runbook.
- src/account/, src/net/ quản lý account, HTTP/WebSocket; server/ chấm lại ván, auth, report và SQLite.
- Vercel frontend/proxy; Railway backend + volume SQLite. /health là endpoint vận hành.
- Native có module/Pencil/audio/feedback riêng; cần giữ khi tích hợp web mới.

Đọc game/CLAUDE.md và docs chuyên đề trong code trước việc triển khai; file dài có nhiều lịch sử. AGENTS.md gốc hub hướng dẫn cách phân biệt trạng thái mới.

## Lệnh phát triển từ repo

Tại game/: npm ci; npm run web. Server: cd server, npm ci, npm start. Kiểm tra TypeScript hai phía và python3 scripts/test-all.py; chọn suite phù hợp thay đổi và dùng DB tạm. Chưa chạy các lệnh cài/test trong migration này.

Đọc branch mà không đổi working tree:

```sh
git -C game show origin/codex/practice-staging-20261022:docs/PRACTICE_STAGING.md
git -C game log -1 origin/codex/native-parity
```

Khi nhận công việc code mới, chọn đúng nhánh/checkout và kiểm tra trạng thái hiện tại trước khi sửa.

## Checkout staging trong hub — 23/10/2026

`game-staging/` là clone local riêng từ checkout staging cũ, branch `codex/practice-staging-20261022`, origin GitHub. Commit `96182e2` sửa responsive màn hình thấp, `ec76afb` sửa landscape, dựa trên `393ff8b`. Checkout cũ được giữ nguyên. Project Railway riêng `nham-practice-staging`, environment `staging`, service `nham-practice-web` theo nhánh này. Bằng chứng deploy/QA ở `outputs/staging-2026-10-23/deployment.md`; không suy trạng thái online chỉ từ việc push.

### Staging private replay — 23/10

`game-staging/` trên nhánh `codex/practice-staging-20261022`, commit `3fd482e` đã push/deploy. Có API/panel fixture riêng cho tài khoản test, cùng bộ đối chiếu độc lập `scripts/training/fixture-oracle.py`; chỉ bật APP_ENV=staging. Dữ liệu và thông tin đăng nhập ở `work/staging-fixtures/` private, không trong repo game/Docker. Deployment sau import/tắt khóa `8c57fabc` SUCCESS; 12/12 HTTPS khớp và tồn tại qua redeploy. Xem outputs/staging-fixtures-2026-10-23/release.md.

Bổ sung23/10: HEAD staging `9042d9b` đã deploy `56736bac` SUCCESS. `server/training.ts` tạo chi tiết từ cùng tập bằng chứng, wrapper `trainingFixtures.ts` chỉ cung cấp cho tài khoản bộ test; `SuggestionEvidence.tsx` dùng chung trên thẻ/panel/lịch sử. Không migration hoặc nạp lại dữ liệu.

Cập nhật cuối23/10: `game-staging/` sạch tại `557e1f141fd8886a43daead17e706e32a44a3987`, cùng nhánh staging đã push/deploy SUCCESS `02901f9e`14:11:48 VN. Có policy8/7 từ3032d65/ab28c4c, đường học/hướng dẫn29 dạng48 chặng, helper điều hướng chặng tiếp theo `src/training/pathFlow.ts`. Không merge main/native, không đổi database/volume hoặc nạp lại10 hồ sơ. Xem outputs/staging-paths-2026-10-23/release.md;27 cấu hình tốc độ còn thiếu, căn bậc hai có7 đề đích là một vướng phạm vi thật.

Cập nhật staging23/10: code49a56f7 + follow-upa0d2db2 trên nhánh staging triển khai flowVersion2, PracticePath.tsx và stage_ready. Thẻ gợi ý vào guided trực tiếp; tự luyện một session liên tục từ bước chọn. Reset fixture riêng có backup/generation, cleanup khi xóa account. Bộ29 blueprint/27 dạng/78 scope từcc001f6 vẫn giữ. Không merge sang main/native. Release/QA mới ở outputs/staging-flow-2026-10-23/release.md; các đoạn “27 cấu hình còn thiếu” phía trên là mốc lịch sử trướccc001f6.

Cập nhật local sau lệnh triển khai Cháy Não23/10: cùng game-staging/nền a0d2db2 có thay đổi chưa commit ở trainingBlitz.ts, speedGoals.ts, engine/types/UI/timing và Docker COPY. Giữ thay đổi UI song song của chat khác, chưa push nhánh auto-deploy. Code nối28 dạng có speed goal; không đổi nội dung36 mã thiếu. QA/source hashes ở outputs/blitz-speed-goals-2026-10-23/README.md. Không coi working tree local là bản online/native mới.

Lượt hoàn thiện thư viện tiếp theo23/10: cùng working tree local thêm `server/trainingExtended.ts`, `server/trainingArithmetic.ts`, `src/training/extendedLibrary.ts`, `server/traininglibrarytest.ts`; đủ65 dạng/119 chặng/270 kiểu,65 speed goal Cháy Não. Hai Dockerfile có metadata mới;27 benchmark Nước Rút giữ nguyên. Preview cùng cổng59863/DB thử hiện có. Hash/code/QA ở outputs/blitz-complete-library-2026-10-23/README.md; vẫn chưa commit/push/deploy phần này, không nhầm với release UI riêngbc4405d đang online.

Release UI23/10 theo yêu cầu Huy: `bc4405d` đã push từ clone riêng `/private/tmp/nham-ui-staging-release-20261023`, basea0d2db2; không commit/reset các sửa Blitz đang đồng thời trong game-staging/. Clone release có đúng UI + branch metadata; game-staging/ vẫn đang ở baseline với thay đổi local nhiều luồng. Khi tiếp tục cần đối chiếu refremote mới, không blanket-add dirty files. Trạng thái deploy xem outputs/staging-ui-2026-10-23/release.md.


## Checkout luyện theo thao tác v1 —23/10

`work/practice-operation-v1/`, branch `codex/practice-operation-v1`, tích hợp từ UI489b0a8 và snapshot các thay đổi thư viện65 dạng/Blitz trong game-staging nền a0d2db2. Đây là checkout do chat triển khai mới sở hữu; hai nguồn giữ nguyên. Git đã repack độc lập khỏi clone tạm; origin cùng GitHub game, chưa push. Dependencies local đang symlink từ game-staging; có thể npm ci riêng để tách runtime. Commit `b3d7613`, tests, coverage và preview65335/DB riêng tại [báo cáo](../../outputs/practice-operation-implementation-2026-10-23/README.md). Không dùng main/game-ios để tiếp tục phần này; không đồng nhất local với staging đã phát hành.


### Contentv2 cùng checkout — xử lý kho

Tiếp tục trong `work/practice-operation-v1`, nhánh không đổi, trên nền localb3d7613, commit sửa kho `306ffed`. Manifest `server/trainingOperationBlueprints.ts` sở hữu nhóm và các bài giữ/bỏ theo biên soạn; không sửa `src/engine/skills.ts`.65 dạng nguồn→60 mục,74 phương pháp/226 bước; nhóm và source aliases tách rõ. Commit/QA ở [báo cáo sửa kho](../../outputs/practice-operation-pool-fix-2026-10-23/README.md). Phiênv1 giữ contract đã khóa; không replan bằngv2. Preview65335/DB riêng giữ, không push/deploy.

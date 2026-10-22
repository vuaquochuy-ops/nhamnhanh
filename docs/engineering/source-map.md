# Bản đồ mã nguồn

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

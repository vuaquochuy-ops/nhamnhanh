# Nối code thật và staging — đầu mối, ranh giới, nghiệm thu

## 1. Hiện trạng đã đọc, chưa phải audit toàn repo

Checkout có practice: `/Users/danghuy/Documents/Codex/2026-10-20/nham-practice-prototype/work/nham-practice-web`.
Nhánh/HEAD tại lúc gom: `codex/practice-v7` / `e5b0981f3eb37c8e9b0ba918ec1041fc40aa32b8`. Chưa fetch remote. Không reset/delete các file untracked hoặc thay đổi người khác.

Có sẵn các lớp:
- `src/screens/PracticeScreen.tsx`.
- `src/practice/{assessment,model,generator,session,methods,cards,storage,history,historyCache,usePracticePreload,telemetry}.ts`.
- `src/practice/{PracticePlay,PracticeWelcome}.tsx`, `src/components/PracticeEntry.tsx`.
- `src/net/practiceHistory.ts`, `src/engine/practiceMeasure.ts`.
- `server/{practiceHistory,practiceReport}.ts` và tests practice.
- `docs/PRACTICE.md`, `PRACTICE_TRACKING.md`, `ACCOUNT_CONNECTION.md`, `OPERATIONS.md`.

Docs cũ cho biết practice dùng component game thật, generator seed riêng, local owner storage, history API có phân quyền, preload/cache và telemetry. Những phần này có thể tái dùng sau kiểm tra.

**Policy cũ không phải spec mới:** code/docs ngày 20/10 còn 9/10, nhiều ngày, focus 6 câu, mixed 8 câu, sai retry cùng câu, soft target 1,5×, xác nhận lịch sử 6 câu… phải đối chiếu thay theo rule mới, không giữ vì nó đang có code.

Không khẳng định backend ready toàn bộ, cũng không viết lại tất cả từ đầu mà bỏ qua hạ tầng này.

## 2. Những điểm tích hợp cần hoàn thiện

- Config source free/guided tách biệt; không gắn assessment vào free mode.
- Thư viện 29 mã: lấy miền/kiểu/pool/probe từ spec, đối chiếu bộ sinh thật. Fixture UI 29 dạng/48 chặng là minh họa, không phải generator production.
- Hỗ trợ one-correct-per-type, fixed_batch accuracy và fixed_batch speed. Tách progress của kiểu và vị trí bộ.
- Tạo benchmark config có provenance/version/scope/timing/blueprint; B thô và T thực thi khác vai trò. Không dùng số ví dụ từ UI làm dữ liệu live.
- Lưu session bất biến về blueprint/target, lưu attempt thật, hỗ trợ pause/resume/idempotency và guard input đến muộn.
- Help theo câu hiện tại, giữ kết quả trung gian, feedback đúng/sai và 5 giây có dừng.
- Phân biệt loading/empty/network failure/no benchmark/empty pool/saving failed, không đổi lỗi mạng thành người chơi chưa chơi hoặc đã lưu thành công.
- Không làm thay đổi score/ranked/NQ/ticket/mastery bởi lượt luyện. Trở về game thật xin ticket bình thường theo engine.
- Quyền đọc history phải theo session/ownership server; không nhận userId/visitor tùy ý làm quyền đọc.
- Tách dữ liệu game có hỗ trợ/đã lộ và timing không đáng tin khỏi benchmark/bằng chứng độc lập.

UI contract TypeScript đóng gói là **adapter đề xuất**, không API backend đã hiện hữu. Nó còn cần outcome mixed-pass/mixed-fail, incomplete/abandoned và các trạng thái phù hợp. Điều chỉnh contract theo engine khi nối, không ép API giữ một thiếu sót của fixture.

## 3. Thiết kế hiện hành

`ui/nham-free-practice-shared-flow.html` + thư mục renders được đóng gói cùng nhau. Có 74 trạng thái được trang review tham chiếu; kiểm tra số thực tế ở VERIFY.md. HTML này chỉ có ảnh/native hit areas để review, không phải runtime game.

`ui/nham-free-practice-refined-handoff.fig` là full editable file mới hơn đợt 50 màn đầu. Native-state trong ZIP giúp tìm frame. Figma cloud đồng bộ chưa được chứng minh.

Giữ design system/component đã duyệt: SF Pro đúng font, navy/vàng, ô ly nhạt, tỷ lệ bảng câu hỏi và numpad thật. Không hardcode viewport 1440×900/390×844; cần responsive thật ở kích thước giữa, chiều cao thấp, touch/keyboard/safe area.

Các tab Leo Tháp/Cháy Não/Tổng hợp không tự có rule hoàn chỉnh vì xuất hiện trong design. Chỉ triển khai hành vi có nguồn chốt, không tự bịa chọn mục tiêu hoặc áp benchmark Nước Rút sang mode khác.

## 4. Staging phải thật sự tách production

Yêu cầu của người dùng: đưa lên môi trường riêng để thử trước, không push trực tiếp lên site đang có người chơi.

Đầu mối lịch sử từ docs/UI handoff, chưa kiểm tra hosting live trong lượt gom:
- Frontend production: `https://nham-nhanh.vercel.app/`.
- Backend production: `https://nham-nhanh-giai-doan-1-production.up.railway.app`.
- Remote lịch sử: `https://github.com/vuaquochuy-ops/nham-nhanh-giai-doan-1.git`.
- Frontend cấu hình Expo web/Vercel; backend Railway, Dockerfile `server/Dockerfile`, health `/health`.

**Điểm đã xác minh trực tiếp:** `vercel.json` rewrite `/api/:path*`, `/admin`, `/r/:code` sang backend production. Chỉ đổi biến `EXPO_PUBLIC_SERVER_URL` chưa đủ loại mọi đường gọi production nếu giữ rewrite này.

Khi dựng staging:
1. Xác định checkout/nhánh phù hợp, instructions và cấu hình hiện hành. Kiểm tra auto-deploy branch trước push.
2. Chuẩn bị môi trường/frontend URL riêng, backend riêng, database/volume riêng và biến môi trường đúng scope. Không ghi credential vào Git/gói input.
3. Rà HTTP API, auth proxy/cookie, WebSocket, share/link redirects, admin và analytics đích đến. Kiểm tra request trong browser trên URL staging.
4. Dùng tài khoản/fixture test. Không mặc định copy database production hoặc đưa telemetry thử vào benchmark/thống kê thật.
5. Build/test cục bộ trước, deploy staging, kiểm tra HTTPS/mobile/reload/resume/lưu trạng thái ở URL thật.
6. Bàn giao URL, cách đăng nhập test, rule đã chạy, giới hạn, cách update và rollback staging.

Không merge/release production, đổi DNS production hoặc sửa dữ liệu production như một bước ngầm của staging. Nếu thiếu quyền hạ tầng, làm xong code/build cần thiết rồi nêu đúng quyền/đầu vào còn thiếu; không dừng ở câu hỏi chung ngay từ đầu.

## 5. Lệnh/công cụ đầu mối từ repo — cần kiểm tra lại trước chạy

Package hiện có Expo React Native/Web + TypeScript; server chạy TypeScript với tsx, có các script:
- `test:practice`, `test:practice-client`, `test:practice-screen`.
- `test:practice-history`, `test:practice-cache`, `test:practice-performance`.
- `test:practice-tracking`, `test:practice-tracking-client`.
- `test:sprint-entry-client`, `test:questions` và các suite game khác.

Vercel build hiện tại: `npx expo export --platform web --clear`, output `dist`.
Docs repo ghi checks TypeScript app/server và `python3 scripts/test-all.py` với server/database tạm. Chọn các kiểm thử cần cho thay đổi rồi regression hợp lý; không chạy load/test tài khoản lên production.

Không coi tests policy cũ pass là nghiệm thu policy mới. Không coi host simulation là browser/mobile thật.

## 6. Nghiệm thu nghiệp vụ tối thiểu

### Free practice
- Không history API/assessment để tự chọn đường; mọi chặng mở.
- Chọn chặng không cấp completion; hai đúng cùng typeId chỉ điền một kiểu.
- Đúng mới không hỗ trợ mới được credit; sai/hỗ trợ giữ kiểu và chuyển đề mới cùng kiểu.
- Đủ kiểu qua ngay, không thi thêm; lịch sử chỉ hoàn thành chặng thực sự đạt.
- P2 mixed đủ 12, 11 pass/10 fail; không thêm câu sửa để cứu bộ cũ.
- P2 speed 12/11, C8 8/7; ngưỡng đúng và mean phải đạt trong một bộ hợp lệ.
- Mean tính mọi câu đúng, không bỏ câu chậm; câu vượt T không timeout.
- Boundary dùng mean chính xác so với T thực thi đã khóa, không dùng mean đã làm tròn.
- Thiếu benchmark/checkpoint không giả chuẩn; timing invalid không toán sai.

### Guided Sprint
- Hai hướng tối đa, benchmark/nguồn hợp lệ, lợi thế dạng nhanh được giữ, không đẩy thêm dạng thứ ba/ép nhanh hơn B để vừa ngân sách.
- Correct-but-slow vào tốc độ thẳng; M đã có từ tập log chọn mục tiêu.
- Khóa mốc M→T; C8 fixture 4,97→4,54/4,11/3,67; 7/8 mean4,05 ghi hai mốc; không reset do lượt sau chậm.
- Path log/probe chỉ dùng trong guided. Hai probe fail→nền; ≥1 đúng→đường cấu hình; sai sau đó không tự kéo lùi.

### UX, lưu trữ và hạ tầng
- Guide 25%=67 giữ sang ×3; trợ giúp đúng câu/đúng context, assisted không mất khi đóng mở.
- Đúng tự chuyển, sai 5 giây có pause/continue, input đến muộn không trả lời nhầm câu mới.
- Reload/resume, đổi tài khoản, retry/lưu trùng, lỗi lưu/mạng không mất/nhân progress hoặc rò dữ liệu người khác.
- Web desktop và mobile thật: nhập số/phím tắt, câu dài/tìm ẩn, bàn phím, chiều cao thấp/safe area, tab hide/resume.
- Practice không ghi ranked/NQ/unlock bậc. Request/database/telemetry của bản thử đúng môi trường staging.
- Kết quả bàn giao gồm URL staging hoạt động; nếu bị chặn, nêu cụ thể phần đã xong và quyền/đầu vào cần để deploy, không tuyên bố đã online.

## 7. Đây là checklist thực thi, không thêm luật sản phẩm

Những đề xuất kỹ thuật như cơ chế revision/idempotency, biến môi trường, database staging hay cách cấu trúc adapter được quyết định theo repo. Không tự biến chúng thành màn hoặc điều kiện người chơi phải vượt qua. Các ngưỡng pass/benchmark có nguồn ở spec và quyết định mới; giữ nguyên trừ khi người dùng yêu cầu thay.

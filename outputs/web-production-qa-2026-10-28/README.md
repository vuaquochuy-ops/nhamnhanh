# QA web production · 28/10/2026

**Có 2 lỗi tái hiện được và 1 điểm UX nên cải thiện. Chưa thấy sự cố kết nối trong mẫu kiểm tra; không gọi toàn bộ production “không có lỗi”.**

Quan sát Safari production khoảng 15:38–15:53 VN; chốt 15:58 VN. [Website](https://nham-nhanh.vercel.app/). Source đối chiếu `77c7ed75b703d3e175f0c703ea704af46e89cdd0`, nhánh `codex/admin-distribute-inline-save-20261028`, checkout giữ sạch. Không sửa code, commit, push hoặc deploy trong vòng QA này.

## Phát hiện và đề xuất

### F1 · P2 · Chọn English nhưng luyện tập vẫn tiếng Việt

**Tái hiện:** phiên khách riêng → chọn English → Home và tiêu đề trang chuyển English → Practice hub → danh mục → Nhân 11 → ví dụ. Toàn bộ phần luyện vẫn có “Luyện tập đê”, “Tất cả dạng”, “Cùng làm một câu”, “Tiếp tục ví dụ”… bằng tiếng Việt. Reload vẫn giữ Home English, nên đây không phải thao tác chưa lưu ngôn ngữ. Các aria-label luyện quan sát được cũng vẫn tiếng Việt.

**Ảnh:**02/03/04/05 đối chiếu06. **Ảnh hưởng:** người dùng English không đọc được hướng dẫn và phản hồi trong phần luyện; không phải mất tiến độ.

**Nguyên nhân trong source:** [App.jsx](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/admin-report-performance-20261028/src/training/library/App.jsx:3) dùng JSX React trực tiếp; [nội dung Home luyện](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/admin-report-performance-20261028/src/training/library/App.jsx:56) và catalog/feedback là chuỗi Việt, chưa đi qua lớp i18n chung. Native candidate 091a4f3 có phần chuyển ngữ riêng; không suy bản native đã sửa thì web cũng đã deploy.

**Đề xuất:** port có chọn lọc lớp chuyển ngữ luyện/catalog từ native sang đúng nhánh web, thêm kiểm tra English cho Home/catalog/ví dụ/kết quả/aria và giữ toán học/courseID/progress. Không merge toàn bộ nhánh app vào production để sửa ngôn ngữ.

### F2 · P3 · Khách mới thấy thông báo đã giữ thành tích cũ

**Tái hiện:** cửa sổ Safari Private mới, trước khi vào chơi hay luyện, Home đã hiện “Hành trình trước đây: Tập sự · Cấp 1. Thành tích đã được giữ lại.” English cũng hiện “Previous journey… Your result has been saved.” Ảnh01/06; form tài khoản sau đó vẫn báo 0 ván khách đã lưu.

**Nguyên nhân:** [loadJourney](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/admin-report-performance-20261028/src/engine/journey.ts:25) trả một object mặc định ngay cả khi storage trống. [DesktopMenu](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/admin-report-performance-20261028/src/screens/DesktopMenu.tsx:130) và MenuScreen chỉ kiểm tra object truthy rồi hiện thông báo giữ lịch sử. [Harness với storage trống](legacy-reproducer.json) chạy code thực xác nhận level 1/xp 0/totalCorrect 0/bosses 0 nhưng render guard vẫn true.

**Ảnh hưởng:** thông báo sai cho người mới, gây cảm giác đang có lịch sử được khôi phục. Chưa có bằng chứng dữ liệu tài khoản khác bị lộ.

**Đề xuất:** phân biệt thật sự có record legacy đã lưu với object mặc định; chỉ hiện thông báo khi có nguồn lịch sử. Giữ nguyên dữ liệu legacy đang tồn tại, không dựa riêng vào điều kiện level>1 vì người cũ cũng có thể ở cấp1.

### F3 · P3 · UX đăng nhập mobile bị khối cài bàn phím đẩy xuống

**Quan sát:**390 × 844, bấm Sign in từ Home; màn đầu chủ yếu là chọn bố cục bàn phím, ngôn ngữ và chặn người chơi. Trường email/mật khẩu/nút đăng nhập nằm dưới khung đầu. Cuộn xuống vẫn tới được form và các nút. Ảnh11→12.

[AccountScreen](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/admin-report-performance-20261028/src/screens/AccountScreen.tsx:61) luôn render KeyboardSettings trước phần auth. **Đây là điểm UX, chưa phải lỗi đăng nhập thất bại.** Chưa nhập hoặc gửi bất kỳ thông tin đăng nhập nào.

**Đề xuất:** với khách chưa đăng nhập, ưu tiên form đăng nhập/đăng ký trước, thu gọn hoặc đưa các cài đặt xuống sau; giữ các nhóm cài đặt cho người đã đăng nhập. Cần duyệt thứ tự UX trước khi triển khai.

## Các bước đã kiểm tra

| Bước | Luồng thực tế | Trạng thái / giới hạn | Ảnh |
| --- | --- | --- | --- |
| 1 | Home khách mới, Việt→English | Tải được; phát hiện F2; lựa chọn English được giữ sau reload |01,06|
| 2 | Practice hub, đủ 83 mục; tìm Nhân 11 | Tải/tìm bằng tên Việt được; F1 chuyển ngữ chưa đúng |02,03|
| 3 | Mở ví dụ Nhân 11, nhập 34×10=340 | Tự chấm/chuyển sang bước 34×1; không hoàn thành bài hoặc tạo Master |03,05|
| 4 | Thoát ví dụ→Tiếp tục ví dụ | Bước 340 còn nguyên sau receipt và khi resume |04,05|
| 5 | Reload tab | Home giữ English; reload quay về Home dù URL còn #M4. Không kết luận đã resume đúng bài sau full reload |06|
| 6 | Vào 1v1, mở luật chơi | Connecting biến mất, form/luật hiện; không tạo/join phòng, không chơi trận |07|
| 7 | Vào Đua nhóm, desktop và390 × 844 | Connecting biến mất, form hiển thị; kiểm tra trạng thái trống, chưa tạo/join phòng |08,09|
| 8 | Home và đăng nhập390 × 844 | Form/cuộn hoạt động; phát hiện F3. Chưa login/register/reset/delete |10,11,12|
| 9 | Static assets, hỗ trợ/privacyVi–En/AASA, me, luyện,4APIboard, health |28 GET bổ sung:27 × 200 +1 × 404 fixture đúng kỳ vọng; không bất thường trong mẫu |JSON dưới đây|

## Kết nối và bản đang quan sát

[28 kiểm tra tổng hợp](summary.json), [26 HTTP đầu](http-probes.json), [2 HTTP cuối 15:53 VN](health-final.json). Các yêu cầu script tuần tự cách nhau tối thiểu 0,7 giây; timeout 12 giây. Đây không phải load test.

- 3 mẫu luyện qua Vercel:555/677/620 ms; 3 mẫu trực tiếp:267/126/224 ms. Server-Timing toàn handler 1,20–26,61 ms trong các mẫu khách mới này. Không suy các mốc này sang tài khoản có nhiều lịch sử hay toàn bộ traffic.
- Health cuối 200/211 ms, DB ready + writable/error null; me qua web 200/727 ms. Không restart/redeploy hoặc tải admin report để kiểm tra.
- 4 APIleaderboard trảJSON/rows hợp lệ. Chỉ lưu số lượng/schema, không lưu tên/tài khoản/record người chơi.
- Web JS live `index-267f1c3afa888a07d403b9eb9d1ee604.js`, SHA256 `ec29c3fc6eaccb7d0df584e3eed070ea507b118e2500fddb19678cfc759929c1` khớp release frontend đã lưu. So sánh 51577a9→77c7ed7 không có thay đổi App/src/assets/public/config frontend. Remote main hiện 77c7ed7; không đọc dashboard deployment mới trong vòng này, nên không tự khẳng định SHA backend chỉ từ health.

## Cách hạn chế ảnh hưởng và phần chưa QA

Dùng một cửa sổ Safari Private mới, không dùng phiên/tài khoản người chơi. HTTP script dùng một guest token ngẫu nhiên riêng trong memory, không đọc cookie browser. GET luyện có thể khởi tạo một training owner biệt lập. Browser chỉ làm một bước ví dụ; không có solo run hoàn tất, Master, public matchmaking, tạo/join phòng, thao tác tài khoản thật, admin report nặng, sửa flag/schema/config, reset hoặc xóa dữ liệu production.

**Private browsing tách cookie, không tự loại analytics.** Duyệt web và một bước ví dụ vẫn có thể tạo telemetry thường của phiên QA; chưa gắn cờ test và chưa xóa/sửa các dòng đó. Không gọi lượt này là “không có bất kỳ ghi dữ liệu nào”. Không có thành tích xếp hạng được tạo. Các bước chỉ là thao tác bình thường tần suất thấp; không chứng nhận tuyệt đối không ảnh hưởng dịch vụ ngoài cửa sổ đã quan sát.

DOM browser automation bị tắt trong Work settings, nên dùng native Safari qua CUA. Khi Safari đổi sang cửa sổ người dùng đang thao tác, đã dừng điều khiển; không gửi thao tác tiếp vào cửa sổ đó. Cửa sổ Private QA có thể còn ở nền; chưa xác nhận đóng, chưa gắn flag riêng, không dùng token admin để truy tìm người dùng.

Chưa QA: một trận 1v1/nhóm hoàn chỉnh, kết quả/reconnect trong trận, login/claim/đổi tài khoản/xóa tài khoản thật, trạng thái cũ nhiều lịch sử, mobile touch/bàn phím thật/Pencil/audio/VoiceOver. Responsive preview không phải iPhone thật. Không thấy console/network trace của browser vì DOM automation không có; không kết luận 0 JavaScript errors. Full reload trở lại đúng ví dụ dang dở chưa kiểm tra xong. Các bằng chứng này không thay thế 119 suite local hoặc nghiệm thu native riêng.

## Ảnh thực tế theo thứ tự chụp

### 01 · Home khách mới trước khi chơi

![Home khách mới trước khi chơi](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/web-production-qa-2026-10-28/01-home-private.png)

### 02 · Practice sau khi chọn English

![Practice sau khi chọn English](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/web-production-qa-2026-10-28/02-practice-english-mixed.png)

### 03 · Ví dụ Nhân 11 trước khi nhập

![Ví dụ Nhân 11 trước khi nhập](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/web-production-qa-2026-10-28/03-guided-lesson.png)

### 04 · Màn chuẩn bị sau khi lưu bước

![Màn chuẩn bị sau khi lưu bước](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/web-production-qa-2026-10-28/04-saved-prep.png)

### 05 · Tiếp tục:340 được giữ

![Tiếp tục:340 được giữ](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/web-production-qa-2026-10-28/05-resumed-step.png)

### 06 · Home sau reload vẫn English

![Home sau reload vẫn English](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/web-production-qa-2026-10-28/06-english-home-after-reload.png)

### 07 · Vào 1v1, hướng dẫn/không có trận

![Vào 1v1, hướng dẫn/không có trận](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/web-production-qa-2026-10-28/07-duel-entry-connected.png)

### 08 · Vào Đua nhóm desktop

![Vào Đua nhóm desktop](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/web-production-qa-2026-10-28/08-group-entry.png)

### 09 · Đua nhóm390 × 844

![Đua nhóm390 × 844](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/web-production-qa-2026-10-28/09-group-390x844.png)

### 10 · Home390 × 844

![Home390 × 844](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/web-production-qa-2026-10-28/10-home-390x844.png)

### 11 · Đăng nhập390 × 844: khối cài đặt ở đầu

![Đăng nhập390 × 844: khối cài đặt ở đầu](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/web-production-qa-2026-10-28/11-sign-in-390x844.png)

### 12 · Cuộn xuống: form đăng nhập truy cập được

![Cuộn xuống: form đăng nhập truy cập được](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/web-production-qa-2026-10-28/12-sign-in-after-scroll-390x844.png)


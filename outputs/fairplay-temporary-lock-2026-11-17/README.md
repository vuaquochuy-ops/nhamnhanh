# Khoá tạm và khiếu nại · 17/11/2026

## Đối chiếu sau khi Huy deploy · 21:01 VN 17/11

Huy báo đã deploy nhánh `claude/web-qa39-prod-20261117`. Ref `origin/main` hiện có `575ad7f` + `1fd0184` (khoá/ẩn BXH). Backend production `/health` HTTP 200, environment production, DB ready/writable; `/api/fairplay` HTTP 401 yêu cầu đăng nhập, phù hợp endpoint tính năng đã hiện diện. Chưa đối chiếu deployment SHA/artifact hoặc đọc hồ sơ khoá quản trị live.

GET BXH production công khai, đối chiếu đúng 3 ID private: cả 3 vẫn trong top50 Cháy Não (hạng 1, 2, 5) và NQ; 2 trong top50 Leo Tháp (hạng 1, 34). Kế hoạch private vẫn `applied:false`. Code chỉ tạo bảng hồ sơ, không chứa danh sách tài khoản thật và không tự kích hoạt khoá khi deploy. Bước kích hoạt từng tài khoản còn thiếu theo hồ sơ bàn giao; chưa đọc quản trị live để loại trừ thao tác từ phiên khác. [Bằng chứng tổng hợp, không chứa ID/name](qa/production-activation-diagnosis.json).

Lượt này chỉ chẩn đoán, không kích hoạt khoá, không sửa điểm/dữ liệu hoặc deploy. Pull analytics đã thử nhưng lỗi mạng trong sandbox; không dùng snapshot cũ. `fairplay_cases` không thuộc analytics allowlist nên snapshot không thay được kiểm tra quản trị. Các trạng thái “chưa push/deploy” bên dưới là mốc bàn giao trước khi Huy báo deploy.

**Trạng thái: đã làm và thử local; chưa push/deploy hoặc khoá/ẩn tài khoản thật. Huy yêu cầu giữ chờ gom release, chỉ đẩy production khi có lệnh riêng.** Dùng khoá tạm cho đúng3tài khoản trong danh sách private, ẩn thành tích trên BXH trong thời gian khoá/chờ xét khiếu nại, giữ dữ liệu để đối chiếu; ứng viên còn thiếu bằng chứng không bị xử lý.

Source: `work/web-production-20261116`, nhánh `codex/fairplay-appeals-20261117`, nền production `3174e79`, hai commit local **`9fa5801`** (khoá/notice/khiếu nại) và **`3ae7e3d`** (ẩn BXH), working tree sạch. Lúc gom release lấy cả hai commit theo thứ tự; không merge staging để đồng bộ context. Hướng dẫn endpoint/giới hạn nằm trong `docs/FAIRPLAY_TEMPORARY_LOCK.md` của checkout. [Quyết định của Huy](../../docs/decisions/2026-11-17-temporary-fairplay-lock.md).

## Đã làm

- Đăng nhập vẫn được để đọc thông báo tạm khoá vì **nghi ngờ** và gửi khiếu nại; màn thông báo chặn vào game trong thời gian khoá.
- Server chặn POST chơi/lưu ván, cả trước và sau đọc body; chặn credential/socket 1v1/Đua nhóm cũ. Trang đã mở gặp lỗi khoá sẽ cập nhật hồ sơ để hiện thông báo.
- Khiếu nại gắn đúng tài khoản/hồ sơ, gửi riêng và chống bấm trùng; người vận hành trả lời/giữ khoá/mở khoá trong hộp thư quản trị hiện có.
- Giữ nguyên điểm, NQ, tiến trình, log và hàng đợi local; ẩn BXH dựa trên hồ sơ khoá/chờ xét khiếu nại, mở khoá thì hiện lại theo điều kiện bảng thông thường. Không cấm thiết bị hoặc phát hiện/xử phạt tự động.
- Lọc trước tính hạng/số người/top50 trên BXH chơi đơn (gồm luật cũ), NQ, Nước Rút 5bậc/tổng và Đấu hạng. Vị trí của tôi, hàng gần tôi, mục tiêu vượt hạng và standing NQ dùng cùng tập đủ điều kiện. Bật/giữ/mở khoá xoá cache BXH Nước Rút ngay; gửi khiếu nại chưa tự hiện lại.

## Kiểm thử

[Chi tiết](qa/verification.json). Full suite lần đầu181/186; năm ca còn lại đã chạy riêng PASS sau sửa mock/import UI mở thông báo, tăng thời gian chờ readiness4,5–5s→30s cho hai test và cung cấp web export cho hai test HTTP có sẵn. Thêm một bộ client mới PASS, tổng187 bộ đã bao phủ qua full run + rerun, không gọi đây là một full run187/187 liền mạch. TypeScript app/server, copy2581key không thiếu, build web và kiểm tra thiết kế máy PASS.

Browser cục bộ dùng tài khoản giả: đăng nhập hiện notice, gửi khiếu nại hiện đã nhận, tải lại bản cuối vẫn bị chặn và giữ trạng thái đã gửi. [Ảnh ban đầu](qa/notice-mobile.jpg) · [ảnh bản cuối sau reload](qa/notice-final-appeal-received.jpg). Chưa thử máy iOS thật hoặc build/upload binary mới; web/main source không tự cập nhật app đã phát hành.

Lượt bổ sung ẩn BXH `3ae7e3d`: 8 bộ liên quan PASS (`fairplay-leaderboards`, `fairplay`, `sprint-leaderboard`, `rating`, `ranked`, `accounts`, `guest`, `server-package`); TS app/server PASS. Bộ mới dùng56tài khoản giả/3ca khoá, kiểm top50 điền đủ/tie/rank/count/next/near, các bảng/luật, giữ nguyên dữ liệu, appeal/uphold vẫn ẩn, mở khoá hiện lại và cache ấm cập nhật ngay. HTTP thật trên localhost kiểm khách/chủ tài khoản/tài khoản khác đều không thấy thành tích bị khoá, sau mở khoá hiện lại. Chưa chạy lại toàn bộ suite trên commit bổ sung; không gọi mốc187bộ cũ là fullrun trên `3ae7e3d`.

## Giữ chờ lệnh production

Huy yêu cầu gom tất cả phần rồi production một thể; **không push/deploy/kích hoạt khoá hoặc ẩn thật cho đến khi Huy ra lệnh đẩy**. Bước Safari/Railway trước đó đã bị duyệt tự động từ chối do truy cập phiên đăng nhập riêng tư; chưa thử lại hoặc truy cập quản trị. Hiện tiếp tục giữ local theo lệnh mới nhất, không xin phép triển khai lại trong giai đoạn chờ.

Danh sách thao tác đã chuẩn bị ở `work/analytics/cheat-review-20261117/temporary-lock-plan.json` (private, `applied:false`). Chỉ kích hoạt sau khi backend + web notice/appeal thực sự chạy; kiểm tra user_id đúng danh sách, không đoán theo tên hiển thị. Không dùng kết nối analytics chỉ đọc để ghi database.

# Rà tracking toàn bộ (15/11/2026)

**Trạng thái:** rà code chỉ đọc. Chưa sửa code, chưa deploy. [PROMPT cho Codex](PROMPT.md) đang ở dạng Draft: Huy yêu cầu viết, chưa giao Codex.

**Nguồn đọc:**
- Web và server: production `4c97068`, checkout `work/app-prompt-production-20261114`.
- App iOS 1.0.1 trên App Store: source `e242378`, checkout `work/app-1.0.1-20261104`.
- Các plan Growth ngày 13/11 (giữ chân, phân phối, doanh thu).

Không kéo dữ liệu người chơi.

## Đã đo đủ
- **Lượt vào và màn hình:** `visit`, `session_end`, `screen_view`.
- **Một ván chơi:** `mode_select`, `start`, `first_input`, `finish`, `quit`, `page_exit`.
- **Màn kết quả:** `result_view`, `result_action`.
- **Luyện tập:** `practice_flow`, `library_flow`.
- **Mời 1v1 theo từng bước:** `versus_invite`, gồm `failDetail`, chuyển chỗ, chủ phòng vắng.
- **Mời Nhóm theo từng bước:** `group_flow`, gồm invite, landing, join_attempt, joined, result.
- **Lời mời tải app (chỉ web):** `homescreen_flow` app_prompt_*, `app_store_open`, tách vị trí bằng `ct`.
- **Đăng ký/đăng nhập:** `auth_flow`.
- **Link `/r/<mã>`:** bảng `research_links` và `research_arrivals`.
- **Lọc máy test:** `research_flags`.
- **Admin:** D1/D7 theo ngày VN.
- **Quyền riêng tư:** đã có theo quyết định 30/10 (lợi ích hợp pháp, không hỏi đồng ý trong app).

## Còn thiếu, xếp theo mức nặng

**1. Link mời 1v1 `/vs/<mã>` không mở app iOS.** Đã kiểm tra trực tiếp trong code:
- File AASA (`public/.well-known/apple-app-site-association`) chỉ khai báo `/?vs=`, `/?group=`, `/?c=`, `/?mode=sprint` và `/r/*`.
- `parseAppLink` của app 1.0.1 trả về `null` với mọi đường dẫn khác `/` hoặc `/r/`.
- Link `/r/` có điểm đến Cháy Não sẽ dẫn tới `?mode=blitz`, và app 1.0.1 cũng không mở được dạng này.
- Nếu chỉ thêm `/vs/*` vào AASA lúc này, người đang dùng 1.0.1 sẽ được mở app nhưng app không làm gì. Tệ hơn để họ ở web.

**2. Không nối được web với lượt cài app.**
- `ct` chỉ cho số tổng hợp trong App Store Connect.
- App không có sự kiện "lần mở đầu tiên" kèm link đã mở app.

**3. Nguồn đến không lưu theo người.**
- `source` bị xóa sau 30 phút không hoạt động (`track.ts` `refreshSession`).
- Báo cáo lấy nguồn từ lượt `visit` đầu trong cửa sổ đo.
- Link chia sẻ kết quả `/?c=` không gắn utm/ref.
- Sự kiện `share` không ghi kết quả chia sẻ hay cách chia sẻ.

**4. Chưa có mã người mời.** Đã nằm trong [PROMPT phân phối](../growth-distribution-2026-11-13/PROMPT.md), phần A.

**5. Chưa có cách chia nhóm A/B chung theo người.** Hiện chỉ có A/B 1v1 cũ, chia theo cặp. Việc 3 của retention (A/B link Threads) cần phần này.

**6. Chưa có tracking quảng cáo/doanh thu.** Đã nằm trong [plan doanh thu](../growth-revenue-2026-11-13/README.md).

**Thiếu nhỏ hơn:**
- App iOS không bắt lỗi JS. Web chỉ có `client_error`.
- Bảng `users` không có giờ tạo tài khoản.
- Admin không có DAU/WAU.
- App 1.0.1 gửi `fontScale` và metadata cập nhật, nhưng server production bỏ các trường này.

## Giới hạn
- Bảng sự kiện do một agent đọc code lập ra. Em chỉ kiểm tra lại trực tiếp mục 1 và mục 3.
- Chưa đối chiếu với dữ liệu thật.
- Chưa kiểm tra server production đang chạy thật có đúng commit `4c97068` không. Các bản ghi release nói là có.

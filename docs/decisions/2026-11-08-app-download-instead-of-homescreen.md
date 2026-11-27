# 08/11 — Mời tải app thay hướng dẫn thêm icon (iPhone)

Trạng thái: **Huy chốt trong chat 08/11; staging `a2ec3f3` Huy QA máy thật "ổn"; **production `47448bb` 08/11 19:30 VN** (cùng đổi domain giai đoạn an toàn).** Bản cuối thay một số điểm bên dưới: Safari dùng thẻ ở Home (dáng thẻ "Góc luyện tập") thay dải Apple (dải Apple nằm cả trong ván, làm phép tính nhỏ lại); Threads cũng có thẻ; nút Tài khoản và thẻ mở thẳng App Store; popup kết quả 1,5s/+3s; "Chào lại!" hiện email. Đề xuất/prototype: [README](../../outputs/app-download-2026-11-08/README.md), https://claude.ai/artifact/HRhCPET8yU2rSJVqCzwCrL. Bằng chứng staging: [STAGING](../../outputs/app-download-2026-11-08/STAGING.md).

## Lý do
Huy: app iOS "đã khá ngon", muốn bỏ hướng người dùng thêm icon màn hình chính, thay bằng tải app. Bước chuyển Threads → Safari (bấm ⋯) khó và từng lỗi ~30% lượt tạo link; đích cuối như nhau là app.

## Quyết định
1. **iPhone/iPad tải app thẳng**, không dẫn qua Safari nữa (Threads/in-app). Android/máy tính giữ luồng Chrome/icon vì app Android chưa lên Google Play.
2. **Kỷ lục khách: cách 2** — chỉ báo trước, không bắt lưu tài khoản. Khách thấy "Kỷ lục trên web không theo sang app. Tạo tài khoản để giữ." ("Tạo tài khoản" là link, Huy yêu cầu thêm). Huy loại: bắt lưu tài khoản trước; giữ luồng icon ở Safari.
3. **Copy popup bản 3:** "Bớt lướt, thêm nhẩm" / "Tải app, để ngay cạnh TikTok." / nút "Tải app miễn phí". Huy thấy bản dài trước "lằng nhằng".
4. **Safari:** dải tải app của Apple thay thẻ C4; popup sau ván 2 và nút Tài khoản đổi sang tải app.
5. **Người đã có icon:** dải tự vẽ "Lên đời bản app cho “víp”" (chữ Huy chốt) + "Giao diện xịn hơn, mượt hơn web", sau thẻ Chào lại, ✕ ẩn luôn, bấm mở popup.
6. Không làm hỏng icon/mã cũ; giữ luật 1 popup mỗi lần chơi và các mốc hiện cũ.
7. Huy yêu cầu Claude triển khai trực tiếp (không qua Codex) và đưa lên staging để tự test trước.

## Còn mở
- Thử máy thật: link App Store bấm trong Threads/Facebook/Zalo và từ chế độ icon có mở App Store không; dải Apple có hiện trên Safari thật không.
- Provider token `pt` cho link campaign (App Analytics) để đếm lượt tải từ web.
- Đợt 2 (cần app 1.0.2): mang kỷ lục khách sang app.

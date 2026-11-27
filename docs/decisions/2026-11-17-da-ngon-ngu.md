# 17/11/2026 — Đa ngôn ngữ: "mỗi câu một mã, mỗi ngôn ngữ một bộ chữ"

**Trạng thái:** Huy duyệt hướng tổng thể 17/11 (QA staging đợt 2, mục 3) và cho làm bước 1 ngay. Bước 2–4 chưa làm.

**Nguồn:** [phương án](../../outputs/staging-qa-2026-11-16/da-ngon-ngu-phuong-an.html) · [nhật ký QA](../../outputs/staging-qa-2026-11-16/FEEDBACK.md).

## Quyết định
- Câu hiển thị có mã cố định; mỗi ngôn ngữ một bộ chữ, web và app dùng chung. Tiếng Việt chỉ là một bộ.
- Câu đầy đủ có chỗ trống, không ghép mảnh; số ít/số nhiều theo luật từng ngôn ngữ (ICU) ở bước 2.
- Nội dung game (màn, bậc, giấy khen, bài học) dịch theo mã dữ liệu; server gửi mã, máy người chơi hiển thị chữ.
- Kiểm tra tự động: ngôn ngữ đang bật thiếu câu là lỗi; có ngôn ngữ giả để bắt tràn chữ; ngôn ngữ chỉ hiện khi đủ 100%.
- Thêm ngôn ngữ = thêm bộ chữ + đăng ký, không sửa code từng màn.

## Bước 1 (đã làm, staging)
Học Hành tiếng Anh đầy đủ: `src/i18n/content/hoc-hanh.en.json` (khoá theo mã nấc, số màn, mã loại màn/cấp học, số lớp; Xem cách làm khoá theo câu gốc), `src/hocHanh/i18n`, test `test:hoc-hanh-i18n`. Bảng duyệt: [hoc-hanh-viet-anh.html](../../outputs/staging-qa-2026-11-16/hoc-hanh-viet-anh.html). Commit staging xem FEEDBACK.md.

## Còn lại
- Bước 2: đổi bảng hai cột Việt/Anh (`imported.json`) thành bộ chữ theo ngôn ngữ + ICU + ngôn ngữ giả; thống nhất cách viết chữ staging/production/app.
- Bước 3: chuyển dần các màn khác sang mã câu.
- Bước 4: thêm ngôn ngữ thứ ba khi Huy chọn thị trường.

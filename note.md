# Bàn giao: kiểm trùng lặp tracking sau chuyển domain (09/11/2026)

## Việc đang làm
Huy yêu cầu: "Kiểm tra lại phần tracking xem có bị trùng lặp gì không" (sau khi bật chuyển nhà `nham-nhanh.vercel.app` → `nhamnhanh.com`).

## Đã có
- Snapshot dữ liệu mới vừa kéo xong (skill `nham-nhanh-data`, `work/analytics/latest.sqlite`). Kiểm lại `snapshotAtVN` trước khi báo.
- Script kiểm trùng đã viết, **chưa chạy**: `outputs/domain-migration-2026-11-06/go-live/check_duplicates.py`
  - So 2 cửa sổ cùng độ dài: trước bật (cùng giờ hôm trước) và sau bật (mốc bật 09/11 00:34:03 = 1794159243000).
  - Kiểm: trùng mã sự kiện; trùng nội dung (cùng thiết bị+loại+ván+thời điểm, khác mã); ván có >1 start/first_input/finish; ván có sự kiện ở cả 2 domain; trang có >1 visit; `redeemed` lặp <60s; "người mới tới" mà đã có lịch sử.
  - **Cần sửa trước khi chạy:** bảng `runs` không có cột `ticket` (cột: id user_id mode value score correct duration floor created rules ranked sprint_tier mastery_version) → đổi kiểm 6 thành trùng `id` hoặc bỏ.
- Loại máy thử: `work/analytics/qa-test-identities.txt` + `research_flags.is_test`.

## Bối cảnh cần biết
- Đã biết: 0 mã sự kiện trùng từ lúc bật (khóa chính + INSERT OR IGNORE). Hàng đợi tracking được chép sang domain mới cùng mã → server bỏ trùng.
- Bẫy đọc số: có vé đổi xong trên server nhưng thiếu sự kiện `redeemed` (người dùng đóng tab ngay) → bảng `domain_moves` là nguồn sự thật. Mỗi lượt chuyển có dữ liệu tạo thêm 1 `session` (activationSession giữ nguyên). Lượt quay lại = `moveKind=repeat`, không tính người mới.
- Kết quả phân tích chuyển nhà trước đó: `go-live/analyze_moves.py`, `go-live/README.md`, `docs/analytics/README.md`.

## Trạng thái production (không đổi trong việc này)
- Main/production `9cef9f3`. Quy tắc mới: đẩy production **gom 1 lần/ngày**, cần Huy duyệt (`docs/decisions/2026-11-09-production-once-a-day.md`).
- Chờ đợt hôm nay: nhánh `claude/move-huge-20261109` `68a2638` (máy dữ liệu >1,3 triệu ký tự chuyển được; staging `207ffd8`, suite 171 PASS).

## Bước tiếp
1. Sửa kiểm 6 trong script, chạy `python3 outputs/domain-migration-2026-11-06/go-live/check_duplicates.py`.
2. So trước/sau bật; nếu có trùng nội dung thì truy loại sự kiện/nguồn.
3. Báo Huy ngắn gọn bằng tiếng Việt, ghi 1 dòng vào `docs/analytics/README.md` kèm mốc snapshot.

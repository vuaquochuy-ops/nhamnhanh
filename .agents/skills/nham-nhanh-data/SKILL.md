---
name: nham-nhanh-data
description: Phân tích dữ liệu Nhẩm Nhanh trên snapshot có sẵn; chỉ kéo snapshot mới (chỉ đọc từ Railway) khi Huy cho phép rõ ràng. Phân tích người chơi, tracking, funnel, retention, phân phối, khảo sát, A/B. Dùng khi Huy nói "kéo dữ liệu", "lấy số mới", "pull data", hoặc hỏi bất kỳ câu nào về số liệu người chơi thật của Nhẩm Nhanh.
---

# Kéo và đọc dữ liệu Nhẩm Nhanh

## Quy tắc bắt buộc (Huy chốt 26/11/2026)

**Không tự kéo dữ liệu mới.** Việc kéo snapshot làm server production nặng (lượt xuất ~15 GB). Chỉ chạy `pull.sh` khi Huy cho phép rõ ràng trong lượt đó (ví dụ "kéo dữ liệu đi", "cho phép kéo"). Một câu hỏi về số liệu **không** phải là lời cho phép. Mặc định phân tích trên `work/analytics/latest.sqlite` có sẵn, báo mốc `snapshotAtVN` của nó; nếu cần số mới hơn thì hỏi Huy trước.

## Kéo dữ liệu (chỉ khi Huy cho phép)

Chạy từ thư mục hub:

```sh
sh .agents/skills/nham-nhanh-data/pull.sh
```

- Tải snapshot mới toàn bộ các bảng được phép xuất, kiểm tra toàn vẹn + số dòng rồi mới thay `work/analytics/latest.sqlite` (thư mục `work/` bị Git bỏ qua).
- Bản sửa kéo dữ liệu 17/11: script trong skill giống nguyên vẹn `scripts/pull-analytics.py` ở `work/versus-production-20261114`, nhánh `codex/analytics-jobs-production-20261117` (client hiện tại `373989a`, server đã production `d8b4e78`, giữ trong main descendant `57cddf6`). Giới hạn 8 GiB nén / 24 GiB giải nén. Server mới: tạo lượt xuất nền, hỏi trạng thái mỗi 10 giây, tải tiếp theo cùng mã lượt và kiểm SHA-256. Client tự thử lại có giới hạn khi đọc trạng thái job hiện có gặp gateway 502/503/504 hoặc lỗi mạng, không tạo thêm export. Server cũ không có jobs thì tự dùng API cũ, vẫn có thể gặp giới hạn 120 giây.
- Wrapper cần tối thiểu 1 GB trống ban đầu (đổi bằng `NHAM_NHANH_MIN_FREE_GB`); script kiểm tra tiếp chỗ trống theo file nén còn tải + kích thước giải nén + 128 MiB dự phòng. Thiếu thì dừng, báo Huy chọn phần cần dọn; không tự xóa.
- Mạng ngắt: giữ file tải dở private ở `work/analytics/.latest.sqlite.pull/`. Chạy lại cùng lệnh để tiếp tục. Không đưa thư mục này vào Git/chia sẻ. Lượt đã thành công được dọn; lần yêu cầu sau tạo snapshot mới.
- Nếu không đủ chỗ giải nén nhưng còn đủ chỗ cho gzip: dùng `sh .agents/skills/nham-nhanh-data/pull.sh --download-only`. Kiểm SHA-256 + toàn bộ gzip/CRC, lưu `latest.sqlite.gz` và metadata private; **không thay `latest.sqlite`, không gọi là SQLite mới đã sẵn sàng phân tích**. Sau khi có đủ chỗ, `--materialize-local` tạo SQLite và kiểm counts hoàn toàn offline, không cần xuất production lại. Cần báo đúng mốc của bản gzip và tình trạng `localSQLiteUpdated`.
- `--progress` ghi tiến độ lên stderr; kết quả JSON cuối trên stdout. Hai lượt cùng ghi một file local được khóa để tránh ghi đè nhau. Khóa dùng cơ chế Unix (máy macOS/Linux).
- Thêm `--keep` nếu Huy muốn giữ bản có mốc giờ (`work/analytics/archive/`). Mặc định không giữ vì ổ đĩa gần đầy; báo `diskFree` trước khi giữ.
- Kết quả in `snapshotAtVN`, `lastReceivedAtVN`, `counts` từng bảng, `missing`. Luôn báo hai mốc giờ VN này khi trả lời.
- Lỗi thì bản cũ giữ nguyên: nói rõ đang dùng dữ liệu cũ, không gọi là số mới. Gặp 429/503 thì không thử lại liên tục (giới hạn 6 lần/10 phút).

## Bảo mật (bắt buộc)

- Kết nối chỉ đọc nằm ở `/Users/danghuy/Documents/Codex/2026-10-16/ti-p-t-c-d-n/work/nham-nhanh/.analytics.local.json` (hạn 365 ngày). **Không** đọc/in/copy/commit nội dung file này; không đưa token vào đối số lệnh. Có thể đổi đường dẫn bằng biến `NHAM_NHANH_ANALYTICS_CONFIG`.
- Không xin ADMIN_TOKEN. Hết hạn/bị thu hồi → Huy vào admin, mở **Kết nối dữ liệu cho Codex · chỉ đọc**, bấm **Tạo kết nối Codex · tải cấu hình**, rồi chạy:
  `python3 game/scripts/pull-analytics.py --import-config ~/Downloads/nham-nhanh-analytics.json --config <đường dẫn config>` (không paste file vào chat).
- Dữ liệu có ID ổn định và chữ tự do → không ẩn danh. Raw SQLite, ID, free text chỉ ở máy; tài liệu chung/Git chỉ ghi số tổng hợp. Không upload snapshot lên dịch vụ khác.

## Đọc dữ liệu

- Mở SQLite **read-only**: `sqlite3.connect(Path(p).as_uri() + '?mode=ro', uri=True)` hoặc `sqlite3 'file:work/analytics/latest.sqlite?mode=ro'`.
- Xem `analytics_manifest` và cột bảng liên quan trước khi query.
- Quy tắc đọc số: `docs/analytics/README.md` (bảng định nghĩa) và `game/docs/ANALYTICS_ACCESS.md` (phạm vi export, cảnh báo ticket dùng lại). Theo dõi chuyên đề: `game/docs/PRACTICE_TRACKING.md`, `SPRINT_MASTERY.md`, `TOWER.md`, `VERSUS_AB.md`.
- Tóm tắt các bẫy hay gặp: áp `research_flags` (không có cờ ≠ chắc chắn người thật); thiết bị ≠ tài khoản ≠ người; giữ lịch sử trước cửa sổ khi xác định người mới; thiếu finish ≠ bỏ game; thiếu telemetry trước schema không điền 0; D1/D7 theo ngày VN và phải đủ cửa sổ; một ticket server có thể gắn nhiều play.
- Kết quả phân tích lưu ở `outputs/<chủ-đề>-<ngày>/` (chỉ aggregate + mã tái tính), cập nhật `docs/analytics/README.md` một dòng có mốc snapshot.

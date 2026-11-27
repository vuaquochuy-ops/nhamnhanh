# Đã kéo snapshot production mới và đóng gói cho Claude

Hoàn tất13/11/2026 ~14:55 VN. Không sửa code/deploy hoặc bản ghi người chơi production. API analytics120s vẫn chưa được sửa; đường thành công là Railway Console chạy hàm exportAnalytics hiện có trong tiến trình riêng, xuất vào /tmp rồi tải bằng trình duyệt file của Console.

- Snapshot: **13/11/2026 14:40:51.319 VN**; sự kiện nhận cuối **14:40:49.417 VN**.
- **36 bảng,6.848.793 dòng,missing rỗng**. Đây là tổng dòng nhiều loại bảng, không phải số người/lượt chơi.
- SQLite nguồn5.874.712.576 byte: quick_check OK, COUNT từng bảng khớp manifest; đã thay work/analytics/latest.sqlite sau khi tất cả kiểm tra qua.
- Gói Claude: **769,970,033 byte (~770 MB)**,166 phần NDJSON gzip,manifest/schema/counts/checksums,README,prompt và script dựng lại SQLite. Từng phần đã kiểm SHA-256,gzip,số dòng; ZIP đã kiểm CRC.
- SHA-256 ZIP: `5ff16d4b5f9c9b46220dd38f499c26e4caf52a4b83e25e9730fd1e47502582ea`.

[Gói ZIP private](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/analytics/nham-nhanh-analytics-2026-11-13-144051.zip) · [README dùng với Claude](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/analytics/claude-20261113/README.md) · [Cách kéo lại qua Console](CONSOLE-RUNBOOK.md).

## Phạm vi và quyền riêng tư

Giữ đúng allowlist analytics của release771986b; không có bảng users/auth sessions/password hashes/contact/recovery/analytics credentials/live room state. guest_results chỉ gồm vé khách có kết quả hoàn thành. Dữ liệu dẫn xuất đặt null cho lời nhắn tự do,note,message,headline,rationale,post_url; lọc tên/contact/auth/seed trong JSON và các mẫu email/URL/số điện thoại. ID analytics ổn định vẫn giữ để nối,không gọi là ẩn danh. Redaction tự động không chứng minh không còn khả năng tái định danh. Gói không tự upload sang Claude hay dịch vụ ngoài.

Raw analytics SQLite và gzip vẫn riêng tư trên máy (0600); dữ liệu và gói ZIP nằm trong work/ bị Git bỏ qua. Không có full production backup trong gói. Full backup qua admin đã thử theo ủy quyền Huy nhưng không công bố bản mới; sau đó Console không còn worker/staging của tác vụ đó. Chưa xác định nguyên nhân lỗi backup. Không tải backup cũ thay bản mới.

## Giới hạn

Tracking client chưa gửi/gửi trễ không có trong snapshot. lastReceived là max received của research_events trong transaction. Thiếu finish không đồng nghĩa bỏ game; visitor/tài khoản/người/play/ticket/cặp khác nhau. Áp research_flags (3 dòng trong snapshot) và giữ cảnh báo unflagged QA/TestFlight; không khẳng định đã loại mọi test. D1/D7 dùng ngày VN và cohort đủ cửa sổ. Ticket hoàn thành có thể bị nhiều play tham chiếu. Lời nhắn tự do đã bỏ nên không dùng gói để đọc nguyên văn góp ý. Bảng ngoài allowlist không tự được xuất. Chi tiết trong README và manifest của gói.

## Kiểm thử và trạng thái

- Privacy fixture và thử end-to-end dữ liệu giả qua allowlist/loại vé live/redaction/resume/checksum/khôi phục SQLite đều qua.
- Kiểm nguồn thật quick_check +36 counts qua; kiểm từng chunk + toàn ZIP qua. Không chạy app test vì không sửa app.
- Health production14:55:26 VN: ok=true,DB ready,error=null. Backup status vẫn bản cũ.
- Hub main962ba19 và game codex/versus-entry-recovery/ed17e7f giữ thay đổi của các luồng khác. Code dùng để xuất là release771986b đang chạy tại deployment2286d9bd.
- File analytics nén825.510.310 byte đã tải về; SHA nguồn khớp server/local `360f7dffc8b55bde819fd056ab05df0e7b76629fbd26f5e25b7352b8bac016fc`. File tạm /tmp/nham-claude-20261113/analytics.sqlite.gz còn trên container; plain SQLite tạm đã được script xóa sau nén. Không chỉnh file code hoặc cấu hình production.
- Điểm tiếp tục: Huy giải nén gói và cho Claude phân tích cục bộ theo README. API timeout vẫn cần xử lý trong đợt phát hành riêng nếu muốn kéo tự động qua skill.

## Số dòng nguồn và gói sau lọc

| Bảng | Số dòng |
| --- | ---: |
| escape_redemptions | 599 |
| domain_moves | 453 |
| training_library_events | 99,443 |
| tower_receipts | 7,206 |
| tower_rollouts | 1 |
| research_events | 3,205,805 |
| events | 335,991 |
| research_links | 26 |
| research_arrivals | 47,385 |
| research_surveys | 10,425 |
| research_survey_manual | 856 |
| research_return_surveys | 2,891 |
| research_feedback | 2 |
| research_flags | 3 |
| runs | 25,205 |
| sprint_mastery_attempts | 65,413 |
| sprint_mastery_state | 9,991 |
| sprint_mastery_completions | 26 |
| sprint_mastery_meta | 6 |
| ratings | 967 |
| rating_history | 19,907 |
| skill_stats | 1,055,422 |
| versus_aliases | 858 |
| versus_matches | 3,352 |
| versus_observations | 3,627 |
| versus_study_plans | 1 |
| versus_study_devices | 3,149 |
| versus_study_exposures | 104 |
| versus_study_assignments | 149 |
| versus_study_encounters | 225 |
| versus_study_matches | 628 |
| versus_study_event_owners | 1,899,089 |
| versus_study_meta | 3 |
| group_bouts | 1,066 |
| group_rounds | 1,812 |
| guest_results | 46,707 |

# 03/11 — Phát hành production tracking chuyển kênh và link mời 1v1

Trạng thái: **Huy đã duyệt; production `4da3098`, QA đã thực hiện trong phạm vi được ghi.**

Nguồn: yêu cầu mới nhất của Huy trong chat triển khai `01a19ac2-04fc-7723-b907-36154da38cf3`: chuyển sang chat mới và triển khai production lượt A/B đã staging, QA lại sau deploy. Lệnh phát hành này thay giới hạn staging ban đầu của CODEX_BATCH. Prototype/copy/spec A/B và bốn câu EN đã được duyệt trước đó.

Lý do/phạm vi: phát hành tracking Safari/Chrome/màn hình chính P0/P1 cùng link mời1v1, lịch sử trước trận, sáu mã lỗi và chống join kép Android. Main mới fetch `cf375ab` + feature `afe393c` → merge `4da3098`. Giữ cấu hình production/dashboard hiện hành. Không ghép guide-v2, performance, prompt-budget, native, domain hoặc mail config.

Vercel/Railway đúng commitSUCCESS; APIready23:02:54VN sau startup/backup. TypeScript/export146/150suitePASS, bốn baseline; API/socket20câu/history và AndroidChrome UI đã kiểm. Không gọi là nghiệm thu iPhone/Android vật lý. Cờtest hiện0; QA marker/owner/match giữ private để loại chính xác khi phân tích, không coi dashboard tự loại.

[Release/rollback, bằng chứng, baseline và giới hạn](../../outputs/codex-batch-production-2026-11-03/README.md). Rollbackcode vềcf375ab, giữDBhiện hành; không restore/xóa dữ liệu người chơi.

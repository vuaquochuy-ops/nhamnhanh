# Spec và PROMPT cho Codex: kéo snapshot bị hủy sau 120 giây (Draft, chưa code/deploy)

## Chẩn đoán (12/11/2026)
- Mọi lần kéo snapshot từ 12/11 đều thất bại với "Máy chủ đang bận xuất dữ liệu". Một lần đo thời gian: **121 giây** rồi 503. Khớp với `setTimeout(...,120000)` trong `game/server/analyticsSnapshot.ts`: tiến trình xuất bị kill khi quá 120 giây. Không phải thiếu chỗ trống (kiểm chỗ trống sẽ lỗi ngay lập tức); volume đã tăng lên 30 GB, `/health` báo ~14,5 GB trống, vẫn lỗi.
- Database/snapshot đã lớn hơn lần kéo thành công gần nhất (11/11 14:16, 5,6 GB đã lọc), nên xuất mất quá 120 giây.
- Script `game/scripts/pull-analytics.py` (và bản sao trong `.claude/skills/nham-nhanh-data/`) gộp mọi 503 thành "máy chủ bận", che mất nguyên nhân thật.

## Việc cần làm (đề xuất)
1. `analyticsSnapshot.ts`: nâng timeout xuất từ 120 giây lên mức đủ cho dữ liệu hiện tại (đề xuất 600 giây; cần kiểm giới hạn thời gian của proxy Railway và route `accounts.ts:215`). Tách mã lỗi: bận (đang có lượt xuất), thiếu chỗ, hết thời gian, worker lỗi; trả thông điệp riêng.
2. `pull-analytics.py`: nâng `timeout=180` tương ứng, in đúng thông điệp lỗi của server. Đồng bộ bản sao trong skill (giữ 3 chỗ khác biệt cũ về giới hạn 8/24 GiB).
3. Cân nhắc đo thời gian xuất và ghi vào manifest/log để theo dõi khi database lớn thêm.
4. Test: `npm run test:analytics` trong server, thêm ca hết thời gian và lỗi bận.

## Ràng buộc
- Chỉ code local, không push/deploy production. Production chỉ đẩy gom một lần mỗi ngày khi Huy duyệt.
- Không đọc/in credential `.analytics.local.json`.

## PROMPT
Đọc `outputs/analytics-export-timeout-2026-11-12/PROMPT.md`, `game/server/analyticsSnapshot.ts`, `game/scripts/pull-analytics.py`. Thực hiện mục "Việc cần làm", chạy `npm run test:analytics`, báo commit/nhánh và kết quả test. Không deploy.

# Phát hành luyện tập production web — 26/10/2026

Trạng thái: đã được Huy yêu cầu, đã push và deploy thành công.

Nguồn quyết định: yêu cầu hiện tại “Ok hoàn thiện rồi push lên production, trực tiếp lên web đi”. Quyền này bao gồm tích hợp và phát hành web/backend cần thiết; không bao gồm native/TestFlight/App Review. Các yêu cầu chỉ audit/chưa sửa hoặc chỉ staging trước đó là lịch sử.

## Phạm vi

Tích hợp policy `83bdd5e` và các sửa audit từ staging mới `7bc8850` lên nền production main `ed17e7f`, giữ các sửa riêng 1v1/group. Commit merge `c5c8bb5`, bản cuối `ca88ebc1035ae36e274b7eb63d3b7d7b62afff0a`; main và nhánh `codex/practice-production-20261026` cùng bản. Checkout `work/practice-production-20261026` sạch.

Bật thư viện và thu evidence web bằng cờ production riêng, giữ APP_ENV production. Backend lên trước frontend; giữ service/volume/domain, backup trước migration additive; không reset hoặc chép dữ liệu staging. Fixture/reset/import vẫn đóng, native không bật thư viện. Assessment miền nhỏ chỉ áp dụng phiên mới, không hồi tố pending cũ; không backfill evidence cá nhân chưa từng thu.

## Bằng chứng

Vercel SUCCESS 23:30:44 VN, Railway SUCCESS 23:31:20 VN, đúng ca88ebc; Railway source trở về main, không staged changes. Bundle live khớp SHA256 build sạch 23:31:58. QA cuối 36 API requests qua domain web PASS 23:33:26: 7/7 Master lưu, owner isolation/idempotency, fixture/reset/import404, D6 nhận tổng và kết thúc không hỏi dư0. Không đọc dữ liệu người chơi thật; dùng guest tổng hợp, không ván ranked.

[Release, kiểm thử, deployment IDs và rollback](../../outputs/practice-production-release-2026-10-26/RELEASE.md). Browser Use bị tắt trong Work settings nên chưa có nghiệm thu browser/máy thật mới. English copy còn 442 lỗi baseline; không coi toàn bộ kiểm tra copy là đã qua.

Rollback dùng deployment trước, giữ additive DB và hoạt động mới; không phục hồi raw DB cũ đè lên dữ liệu mới. Không tự merge ngược production vào staging/native hoặc chỉnh checkout các chat khác.

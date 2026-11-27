# Staging: bộ8 và benchmark theo bậc — 23/10/2026

Trạng thái: **Đã deploy staging — Railway SUCCESS14:44:37 VN23/10/2026**. HTTPS14:49:05 xác nhận bundle mới, catalog29 dạng và27/27 bộ tốc độ hoàn thành đủ8 câu, chấm/lưu đúng; bộ trộn căn đủ8 đề có√169 cũng qua.

- Repo: game-staging, nhánh codex/practice-staging-20261022.
- Commit: cc001f664f5cc8bb97be4f11750cd99094c2a02f; checkout sạch sau push.
- Staging: https://nham-practice-web-staging.up.railway.app/
- Railway project f073a444-de24-4a9f-94c2-767a78998a37, environment21495f15-dac7-418e-b4cf-dd67181500ce, service d5fd6add-332e-4b14-820c-c730121a0581.
- Deployment 1e490106-a6fa-42b1-b852-68c62a8f818d; GitHub context nham-practice-staging - nham-practice-web báo success07:44:37Z (14:44:37 VN).

Thay đổi:29 blueprint8 câu,27 dạng bật tốc độ với78 scope theo dạng/bậc;41 scope đủ mẫu và37 tạm thời. Chọn benchmark đúng bậc cho gợi ý, công bố bậc và cỡ mẫu cho tự luyện, khóa recipe/benchmark khi bắt đầu. Không đổi production. Căn bậc hai mở thêm√169 theo Huy, có bộ trộn8/7; không dùng benchmark miền cũ xác nhận tốc độ miền mới. X1 chưa đủ mẫu.

Dữ liệu nguồn: snapshot14:20:15 VN23/10, last-received14:20:08;445 ván đạt đủ điều kiện. Loại test đã biết và10 hồ sơ source của replay. Public artifacts chỉ chứa aggregate/hash/provenance, không raw SQLite/IDs. Phương pháp, mốc và giới hạn ở [coverage.md](coverage.md).

Kiểm thử local đã qua:

-27 nhóm acceptance:29 miền/146 kiểu/94442 câu canonical,27 dạng×12 seed đủ8 câu không lặp,8/7/mean/timing,78 scope đúng bậc/luật, wiring gợi ý thực qua DB, resume giữ cấu hình; căn bậc hai cần đợi24h nếu học trước đã lộ đề và không giả đủ8.
-2 unit calibration: trọng số bằng nhau giữa hồ sơ, hai ngưỡng mẫu, ceil10ms. Aggregate khớp phép tính riêng từng dạng/bậc.
- TypeScript app/server; HTTP training, private-fixture import/replay và explanation provenance.
- Expo web export: index-2b2e6d4ce019545acd941d70a7d584bb.js.
- Dockerfile.staging package:96 runtime dependencies; minimal image-shaped filesystem boot thành công.

Kiểm tra HTTPS14:49:05 VN đã qua, chi tiết [http.json](http.json):

- Root và bundle mới200, catalog khớp source cc001f6;29 dạng,78 scope.
-27/27 bộ tốc độ bắt đầu với8 câu/≥7 đúng,8 prompt khác nhau, trả lời đủ8, result speed_pass và được lưu đúng.
- Một bộ trộn căn có đủ√36…√169:8/8, mixed_pass; không benchmark cũ/đích tốc độ giả.
- Hai dạng X1/S2 từ chối start speed vì thiếu mốc đúng phạm vi.
- Chỉ tạo guest tổng hợp riêng, không chọn/chuyển/sửa tài khoản test chung của Huy. API dùng số đo100ms mô phỏng để kiểm thử chấm điểm, không phải bằng chứng tốc độ người hoặc hiệu quả học. Không ghi game ranked, không chạm production.

Các lần thử trước khi release báo bundle cũ và dừng trước khi tạo guest/ghi kết quả. Deployment success/provenance ở [deployment.json](deployment.json).

Không có visual QA desktop/mobile mới. Kết quả HTTP không xác nhận pixel, bàn phím, safe area hoặc trải nghiệm trên máy thật.

# Staging: path liên tục và trải nghiệm người chơi — 23/10/2026

Bản cuối **a0d2db2** trên nhánh codex/practice-staging-20261022 đã deploy staging. Railway deployment **aa4286a3-320a-4c26-a92f-39323d8acde7 SUCCESS15:18:22 VN23/10**. Bundle cuối index-afb73c533a76679b3f2145a58c33b14f.js; HTTPS **15:20:07 VN** xác minh bundle cuối, bốn đường đi hoàn thành và12 hồ sơ đọc được; chi tiết http.json.

Thay đổi flow chính ở49a56f7a3e4a7980e189c7ade84a0549219e752b (Railway1e2a91f3 SUCCESS15:14:16, HTTPS15:15:33 bốn đường đi đầy đủ). Follow-upa0d2db2 chỉ đặt flowVersion vào thao tác mới thay vì sửa payload khi retry, để pending legacy giữ nguyên body/requestId và không xung đột idempotency. App TypeScript và Expo export follow-up qua; không đổi engine/rule/schema so với49a56f7.

## Hành vi

- Panel hồ sơ mặc định thu gọn, Đổi hồ sơ; phần expected/oracle/reset chuyển vào Công cụ kiểm thử. Chi tiết lý do/câu sai vẫn mở trong từng thẻ/lịch sử.
- Thẻ gợi ý bắt đầu guided path trực tiếp, bỏ màn chọn mục đích/chặng tự do. Công bố path, vị trí và điều kiện trước bước; xem path khi đang chơi. Hai câu thử chỉ khi thiếu bằng chứng, vẫn thuộc luyện. Người chỉ chậm vào tốc độ trực tiếp.
- Tự luyện dùng path chung, mọi bước mở cho chọn điểm đầu. Một session tiếp tục qua các bước sau; chưa đạt thì ở bước đó, không log/M/probe hoặc tín chỉ cho bước trước.
- Chuẩn bị bước tiếp, pause/resume giữ câu/mốc/entry; retry checkpoint không reset phần học đã đạt. Bộ/benchmark/độ đúng đã khóa giữ nguyên, kể cả lượt12 câu cũ.
- Bắt đầu lại riêng hồ sơ hiện tại: giữ lịch sử frozen/các hồ sơ khác, lưu backup riêng trong DB, generation chặn thao tác cũ. Không tự reset Huy khi deploy hoặc QA.

## Kiểm thử

-27 acceptance groups cũ qua, giữ rule8/7/mốc giây/probes/feedback/exposure và tiến độ.
-49 điểm vào,88 chuyển bước trên29 dạng; free không probe/cấp bước trước; sai giữ bước; resume sau khi đổi bước giữ entry và session; retry mixed giữ phần học; guided fallback đúng sau cặp thử;27 speed goal vào trực tiếp không ép accuracy.
- HTTP authentication/reset/preserve evidence/stale generation/idempotency/account deletion, network ownership/CSRF/revision và explanations qua.
- Bản sao private local của12 hồ sơ frozen chạy17 guided paths đến kết quả, [replay.json](replay.json). Đây không là phân tích player mới hoặc chứng minh hiệu quả học.
- App/server TypeScript, Expo web export và Dockerfile.staging package96 dependencies qua.
- Live15:20:07 VN bản cuối [http.json](http.json): P2 bắt đầuS4 điS5→S6→mixed trong cùng session, không completion S1–S3; C8 A→B giữ session qua pause/leave/resume; P2 speed8/7 trực tiếp; S2 mixed có√169. Đã lưu kết quả chính bộ. Synthetic guest riêng; số đo1000ms là mô phỏng chấm điểm, không kết quả tốc độ người.
- Tài khoản fixture có12 hồ sơ và generation, đăng nhập/GET chỉ đọc; không chọn/reset/start bài của account dùng chung. Chỉ reset trong HTTP local và bản sao riêng.

## Nguồn và giới hạn

Review quyết định/ảnh chuẩn ở [review.md](review.md). Runtime contract ở game-staging/docs/TRAINING_PATH_EXPERIENCE.md. Không thay selector Nước Rút, quota, benchmarks,8/7, không nhập Draft Cháy Não, không thay câu hỏi/numpad hay tỷ lệ component.

Computer use trả về “Local browser use is disabled in Work settings”. Không vượt qua chặn bằng browser khác/CDP/shell automation. Chưa có visual desktop/mobile hoặc thao tác bằng phím/touch trên máy thật cho bản này; HTTP/API/bundle không được gọi là visual QA. Screenshot của user là bằng chứng lỗi trước sửa, không phải ảnh nghiệm thu sau sửa.

Không deploy/ghi production, không merge main/native. Tất cả file database/cookie/credential/replay nguồn ở work/ riêng, không đưa vào Git hoặc báo cáo chung. Public report chỉ giữ thông tin path/form/count và trạng thái kiểm thử cần thiết.

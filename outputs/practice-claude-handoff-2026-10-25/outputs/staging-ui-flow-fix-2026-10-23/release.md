# Sửa UI/path và chuyển bước luyện tập — 23/10/2026

Theo yêu cầu Huy sửa UI và userflow trước, tiếp tục staging hiện có. Đây là bản preview để review; chưa xác nhận nghiệm thu trực quan.

- Commit `489b0a80c4da9d3d201c89f8f9c67a8a5c8927ea`, base `bc4405d`.
- Nhánh đích: `codex/practice-staging-20261022`.
- Checkout phát hành riêng: `/private/tmp/nham-ui-flow-fix-20261023`, nhánh local `codex/practice-ui-flow-20261023`.
- URL: https://nham-practice-web-staging.up.railway.app/
- Bundle dự kiến: `/_expo/static/js/web/index-01bce148bde0841184574f837a4a6e2f.js`.
- Railway deployment: `827d2a84-d11b-494c-9ffa-88f84707433d`, service `d5fd6add-332e-4b14-820c-c730121a0581`, environment staging `21495f15-dac7-418e-b4cf-dd67181500ce`.
- Railway **SUCCESS lúc 17:04:39 VN 23/10**, HTTPS xác minh lúc 17:05:40 VN; xem deployment.json và http.json.

## Các thay đổi

1. Timeline hiện từng chặng cùng tên năng lực và ví dụ, không gom A/B vào một hàng theo branch. Desktop xem cạnh thẻ; mobile có nút mở toàn bộ để giữ hành động chuẩn bị gần nội dung.
2. Progress có nút Xem lộ trình riêng và vị trí bước. Màn kết quả liệt kê các bước đã đạt/bỏ theo bằng chứng, không công nhận các bước trước entry tự chọn.
3. Chuẩn bị ưu tiên bắt đầu tự làm. Hướng dẫn/worksheet là lựa chọn, ví dụ có lời giải chỉ tải khi mở xem. Hiển thị rõ các kiểu đã có kết quả và phần còn lại.
4. `finish_lesson` ghi câu hướng dẫn assisted và chuyển sang câu mới cùng kiểu còn thiếu, không cấp credit. Cặp thử, foundation, mixed/speed không gọi được action này. `close_help` vẫn giữ câu cũ nếu chủ động quay lại; modal có nút câu mới riêng khi phù hợp.
5. Preview trùng câu đã reserve trong phiên hiện tại/saved được đánh assisted; begin accuracy thay câu đó để không chấm độc lập đề vừa lộ lời giải.
6. Guided mới có đủ cả mục tiêu đúng và nhanh khóa benchmark/mốc của selector vào session. Đạt phần học/checkpoint → cùng phiên sang chuẩn bị speed; fail checkpoint không đi tiếp. Không tự đặt speed cho accuracy-only, không mượn T public khác bậc. Phiên cũ giữ nguyên goal đã khóa, không reset/recompute.
7. Speed trực tiếp không vẽ các bước học như tiên quyết. Free speed đánh tự chọn; guided chỉ vẽ đích thực sự đã khóa. Các bước skipped vẫn giữ sau chuyển speed. Mốc đã đạt tiếp tục hiện sau retry chậm hơn.
8. Hub desktop nhận mastery thật, không mặc định mọi tài khoản đang bậc1; bậc5 có nhãn chinh phục phù hợp.

Không đổi số kiểu/chặng đã biên soạn, miền đề,8/7,benchmark hay selector. Không ghép thay đổi Cháy Não/36 dạng ở checkout chung. Không thay file trong `game-staging/` đang có công việc đồng thời.

## Kiểm thử trên đúng source release

- TypeScript app/server và Expo staging export qua.
-27 nhóm acceptance;49 điểm vào/88 chuyển bước;27 speed direct giữ hành vi.
- `trainingjourneytest.ts`:29 dạng kết thúc hướng dẫn ra câu mới đúng kiểu/không credit; preview không chứng nhận đề đã lộ;27 goal kết hợp học→speed giữ session/path/mốc và save/resume; retry bộ trộn fail không bỏ gate; mốc cũ giữ sau lượt chậm; không bypass probe/foundation; accuracy-only không bịa speed.
- HTTP mới: full A/B DTO, finish_lesson idempotency, câu mới/không credit, lưu và resume đúng câu.
- HTTP nền: cookie/owner/CSRF/revision/persist/partial logs/no ranked writes.
- Fixture HTTP và explanation tests qua trên DB tạm riêng; không reset/import/select hồ sơ live.
- Input guard qua. Docker96 runtime dependencies/minimal filesystem qua. Git diff check sạch.

## Giới hạn còn lại

- Browser CUA vẫn trả `Local browser use is disabled in Work settings`, dù Huy đã xác nhận On trước đó. Không có ảnh final desktop/mobile mới hoặc same-state comparison; `design-qa.md` vẫn `final result: blocked`.
- C1/S1 có thể thiếu8 đề mới cho speed sau học; S2 có thể thiếu8 đề mới cho mixed. Giữ cửa sổ24h/tiến độ và giải thích thay vì lặp giả/đổi quota.
- Các phiên đang có từ bản trước không tự thêm mục tiêu tốc độ mới hoặc bị reset; kết nối accuracy→speed mới áp dụng cho phiên mới có đầy đủ đích đã chọn.
- Dữ liệu10 hồ sơ frozen vẫn không cập nhật gợi ý theo các ván chơi thêm. Không đánh giá hiệu quả học bằng việc test API pass.

## Kết quả live

Đã xác nhận đúng bundle mới qua HTTPS, health staging và các guest test riêng:

- Nhân 11 đi A→B cùng session; kết thúc hướng dẫn ra câu mới cùng kiểu, không credit; retry request giống hệt trả response cũ; leave/resume đúng câu.
- Phần trăm từ S4→S5→S6→mixed cùng session, mixed_pass;S1–S3 trước điểm chọn giữ not_selected.
- Cộng qua trăm speed trực tiếp 8 câu, speed_pass.
- Căn mixed trực tiếp 8 câu, mixed_pass (không tuyên bố giải quyết tuyếnA→mixed thiếu kho).
- Preview Cộng trong 20 trùng câu reserved được đánh assisted rồi thay đề mới trước luyện; không credit.

Không đăng nhập/select/reset/start hồ sơ dùng chung để kiểm tra; tất cả test live dùng guest mới. `http.json` ghi mốc10:05:40.797Z = 17:05:40.797VN 23/10. Checkout release sạch ở commit 489b0a8. HTTP checks là bằng chứng chức năng, không phải nghiệm thu giao diện/máy thật. Source/nhánh main/production/native và cấu hình volume hiện có không bị đổi bởi release này.

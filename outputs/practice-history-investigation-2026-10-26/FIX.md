# Sửa lịch sử luyện tập cũ và Tower production — 27/10/2026

Trạng thái: **đã hoàn thành, push và deploy production SUCCESS** `d267fb45df9f165730f89bad2fe01ab1632ca9c3` trên `6fcc715`, nền production `ca88ebc`. [Website](https://nham-nhanh.vercel.app). Railway SUCCESS **00:08:52 VN**, Vercel SUCCESS **00:09:02 VN** ngày27/10/2026. Bundle live khớp **00:10:17 VN**; API production PASS **00:10:31 VN**. Checkout `work/practice-production-20261026`, nhánh `codex/practice-production-20261026`, sạch. Quyền từ Huy: “Ok triển khai sửa đi”, tiếp tục việc sửa trực tiếp web production ở cùng phiên làm việc.

## Thay đổi

- `recordTowerEvidence` dùng cùng cờ trainingEnabled với API production. Chunk/finish ghi bằng chứng đã server replay; giữ loại trừ ván local, kiểm tra chủ sở hữu và idempotency. Cờ fixture vẫn chỉ staging.
- Hub lazily phục hồi guest results đã chấm và Tower chunks đúng chủ tài khoản, gồm kết quả đã claim. Giữ ticket id/thời điểm gốc, không ghi đè evidence mới; `training_history_sources` ghi provenance/start riêng do server kiểm soát. Chạy lại không nhân đôi, cache30s/invalidate khi claim. Sau khi ticket bị dọn, Tower dùng owned run/receipt để xác định thời điểm/ranked, không nhập ván local/unranked.
- Nối telemetry questions cũ ở server: chỉ tài khoản xác thực hoặc alias/association do server ghi; không nối tùy tiện bằng visitor. Dedup event/play/question. Không tạo log phép tính giả; accuracy-only khi source xác định duy nhất một course. Unknown timing không tạo speed need/credits/Master. Tổng runs/skill_stats thiếu phiên bản/domain không được đoán thành mục tiêu.
- Chọn chung năm ván tương thích gần nhất giữa full logs và telemetry trước selector/routing. Full log thay telemetry có khoảng chơi chồng nhau (dung sai5s cho countdown/transport lịch sử). Không để năm full logs cũ lấn năm telemetry mới hơn. Trong cửa sổ đã chọn, verified evidence ưu tiên cho skill để tránh cộng chồng các biểu thức không còn nhận dạng được.
- Sprint giữ tier/version hiện hành, cửa sổ7ngày và yêu cầu lỗi lặp lại; Blitz dùng chung Wilson90/.05 đã duyệt. Toàn bộ rule/timing/83course/UX/scoring game giữ. Không cấp Master từ lịch sử, không reset/backfill thành tích học; cutoff đúng mode/course tiếp tục đóng nhu cầu cũ sau fresh pass.
- Không đổi UI/native binary/staging ref; chức năng tự luyện vẫn không lấy log cá nhân để chọn đường. Hai commit chỉ server, type metadata và tài liệu; bundle web giữ byte/hash như bản trước.

## Kiểm thử

- [22 nhóm lịch sử](traininghistorytest.log): mở tài khoản cũ không chơi thêm, duplicate batches, rules/tier/window, ownership/guest claims, unknown timing/ambiguous course, cutoff/noMaster, timestamp/provenance, source priority, Tower production/pruned tickets/unranked, recency giữa nguồn, Tower dài không chiếm ngân sách đọc Blitz.
- [107 request HTTP production-mode](production-http.log) trên DBtạm: account session thật trong môi trường test → legacy goal → guided đúng course → fresh pass → cutoff; guest khác không thấy; Tower chunk/finish production; backup trước migration, sentinel giữ, CORS/fixtureclosed/replay/version/policy/owner/idempotency và miềnnhỏ7/7.
- [12 suite](regression.json): library evidence/target/context/policy/v2/logic, Blitz/Tower/coretraining/operationgoals/operations; test lịch sử nằm trong nhóm này. Sau bổ sung cuối đã chạy lại lịch sử22case và serverTS.
- [ServerTS](server-ts.log),[AppTS](app-ts.log),[native contract](native.log),[web export](export.log),[production Docker121deps/minimalboot](package.log),[Tower stagingHTTP](tower-http.log),gitdiffcheck qua.
- [Build web](build.json): bundle83f11bd, SHA256eca2acfa…6016d8, bằng bản trước. Runtime client không đổi; nguồn selector backend đổi.

## Bằng chứng phát hành

[GitHub bản cuối](github-final.json) SUCCESS đúng d267fb4 ở cả hai nền tảng. Railway deployment `c361901d-69f3-4b5a-8848-e71edda9b5e8`; Vercel deployment `EyZyLeJ6P5sM4MYnyXXbp8yfRJXQ`. [Bản đầu6fcc715](github-first.json) cũng đã SUCCESS trước followup chốt recency.

[Live Tower QA](live-tower.json):9requests qua domain web, synthetic guest mới riêng; chunk tạo hướng ngay, server chấm lại đúng/sai thay cờ giả client, retry không nhân đôi, guest khác không thấy, không suy Master, fixture/reset404 và health ready. Không gửi ranked result và không seed lịch sử production. [Live bundle](live-web-bundle.json) đúng83f11bd/SHA256eca2acfa…6016d8, bằng byte bản build và bản web trước; UI giữ nguyên.

Main/release/HEAD đều d267fb4, checkout sạch. Huy có thể tải lại web, mở Góc luyện tập để hệ thống xét lịch sử hợp lệ; chưa đăng nhập hoặc đối chiếu riêng tài khoản Huy trong QA.

## Giới hạn

Không giả đăng nhập Huy hoặc đọc cookie/tài khoản của Huy. Đã xác minh trường hợp tài khoản cũ bằng synthetic account trong DBtạm; QA production chỉ dùng guest mới riêng, không seed lịch sử người chơi. Chưa browser/máy thật vì Browser Use đang tắt. Lịch sử thiếu đề/rule/timing không thể khôi phục nguyên trạng; chỉ dữ liệu đủ phân loại course mới tạo mục tiêu. Read budget là500events/mode tài khoản, tối đa1000events tổng, full guest30records/Tower5streams trong30ngày; không tuyên bố đọc toàn bộ archive. English copy giữ hạn chế baseline của release trước.

Rollback về deployment ca88ebc giữ các bảng additive và dữ liệu player mới; không restore DB cũ đè hoạt động mới. Backend source main và volume production giữ nguyên; không đổi biến môi trường hay service interview.

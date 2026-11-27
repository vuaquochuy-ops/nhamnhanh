# Điều tra lịch sử cũ không tạo hướng luyện — 26/10/2026

**Cập nhật sau khi Huy duyệt sửa:** code đã hoàn thành/push main d267fb4, xem [bản sửa/kiểm thử/phát hành](FIX.md). Các dòng “chưa sửa” bên dưới là trạng thái lúc điều tra trước triển khai.

Trạng thái: đã xác nhận hai thiếu sót ở code production `ca88ebc`; chưa sửa app, commit/push/deploy hoặc ghi dữ liệu production trong lượt điều tra. Checkout `work/practice-production-20261026` sạch, nhánh `codex/practice-production-20261026`.

Nguồn: Huy dùng tài khoản cũ nhưng Góc luyện tập trống trước khi chơi ván Cháy Não mới, ảnh 23:38 có hai hướng. Đây là điều tra luồng dữ liệu, không audit lại thiết kế UI.

## 1. Lịch sử cũ chưa được nối vào selector mới — xác nhận

- Main trước phát hành `ed17e7f` chưa có `server/training.ts`; production chưa thu vào `training_game_evidence`.
- `server/training.ts:37–45` chỉ tạo bảng, không migrate/backfill các kết quả cũ. `recordTrainingGame:47–61` ghi những lần gọi mới.
- Cả ba selector đọc `training_game_evidence`; riêng Blitz tại `server/trainingBlitz.ts:64–69` lấy tối đa năm ván b8 mới nhất từ chính bảng này. Sprint còn lọc cửa sổ 7 ngày/tier/version; Tower lọc t4/scope hợp lệ.
- Luồng lịch sử cũ vẫn tồn tại ở `server/practiceHistory.ts:16` và `/api/practice/history`, đọc research_events/guest_tickets/skill_stats/runs. Màn TrainingScreen mới không dùng nó để tạo libraryHome; `App.tsx:150` tắt preload cũ khi bật thư viện. Chỉ bật lại preload không đủ, vì selector server vẫn đọc nguồn khác.
- Bản phát hành trước đã chủ động để dữ liệu mới bắt đầu từ activation, nhưng điều đó thiếu yêu cầu nối lịch sử của người đã chơi. Cần sửa ở lớp tích hợp dữ liệu, không coi việc đăng nhập cùng tài khoản là đã tự nối mọi bảng. Không có bằng chứng từ điều tra này cho thấy DB cũ bị xóa.

**Tái hiện bằng SQLite memory trên code hiện hành:** có runs/skill_stats/research_events cũ thuộc cùng synthetic account → 0 hướng; thêm một bằng chứng Blitz mới → 1 hướng. [Script](reproduce.mts), [kết quả](reproduction.json). Không sửa selector để làm phép thử.

## 2. Đường thu bằng chứng Tower còn gate staging — xác nhận độc lập

`server/runStorage.ts:117–121` có điều kiện `if(process.env.APP_ENV!=='staging'||...)return`. Cả appendTowerChunk và finishTowerRun gọi hàm này, nên đường gửi chunk bình thường trên production lưu tower_chunks nhưng không ghi training_game_evidence. Cờ production mới chưa được áp dụng vào hàm này.

Tái hiện cùng script bằng API hàm storage thật, server replay hai câu: production lưu 1 chunk/0 evidence; staging lưu 1 chunk/1 evidence. Đây không chỉ là thiếu lịch sử cũ: ván Tower mới đi qua đường chunk cũng bị ảnh hưởng. Không khẳng định mọi đường Tower đều mất — endpoint partial abandon là một đường riêng có thể ghi.

Kiểm thử release trước tập trung guest mới/Blitz partial/assessment và test Tower staging; chưa bao phủ migration tài khoản đã có lịch sử hoặc Tower chunk ở production. Do đó đã bỏ lọt hai vấn đề này.

## Dữ liệu production đã kiểm tra — chỉ đọc

Skill nham-nhanh-data; snapshot mới **23:40:10.424 VN 26/10/2026**, sự kiện server nhận mới nhất **23:40:00.858 VN**. [Tóm tắt không định danh](snapshot-summary.json). Raw SQLite ở thư mục riêng /private/tmp, không đưa vào Git hoặc tài liệu chung.

Trong bảy ngày đến 23:20 VN (trước release), bảng kết quả tài khoản có 1.457 bản ghi Blitz b8, 1.094 Sprint s7 và 655 Tower t4. Đơn vị là bản ghi ván gắn tài khoản, không phải số người, không dùng làm chỉ số engagement. research_flags hiện không có dòng; không suy ra mọi bản ghi là người chơi thật. Đây là bằng chứng tồn tại lịch sử tương thích trên toàn hệ thống, không là đối chiếu riêng danh tính tài khoản Huy.

Phạm vi export không có training_game_evidence/training_owners/tower_chunks hoặc thông tin đăng nhập; vì vậy không tuyên bố đã truy vấn trực tiếp bảng evidence của tài khoản Huy. Root cause được xác minh từ code production và tái hiện có kiểm soát. Không giả đăng nhập hoặc dùng credential admin.

## Phục hồi được đến đâu

| Nguồn | Có gì | Cách dùng an toàn |
|---|---|---|
| Guest result đã server chấm, gồm phần đã claim | Full log/đề, outcome, timestamp/rules | Import đúng chủ sở hữu, giữ thời điểm gốc và provenance; lọc luật/cửa sổ hiện hành, không tự xác nhận timing còn thiếu |
| Tower t4 chunks đã server replay | Log chính xác/scope; metadata thời gian tùy phiên bản | Backfill có giới hạn sau khi kiểm tra ownership/ticket/receipt; chỉ dùng speed nếu đủ metadata hợp lệ |
| Telemetry questions cũ | n, skill, outcome, ms, level, d; Tower có thêm metadata | Dùng tín hiệu đúng/sai theo mức chi tiết thật; dedup theo play/question, kiểm tra rules/tier/cutoff. Không giả phép tính hoặc chọn sai miền từ source skill rộng |
| skill_stats và runs | Tổng theo kỹ năng hoặc tổng cả ván | skill_stats chỉ fallback không cộng trùng; runs tổng đơn thuần không đủ suy ra dạng cần luyện |
| Practice local trên thiết bị | Có thể còn attempts/matches của tài khoản | Chỉ xem như nguồn bổ sung có nguồn gốc client; không tự cấp chứng nhận Master hoặc timing trusted |

Log tài khoản trực tiếp Sprint/Blitz trước release không được giữ full trong runs (`server/runStorage.ts:35–40` chỉ INSERT tổng). Telemetry Sprint/Blitz đã quan sát không có prompt hoặc interruption flags. Không thể cam kết khôi phục nguyên trạng mọi phép tính/thời gian từ dữ liệu tổng. Với source chia nhiều course như P2/S6, thiếu prompt không được đoán miền rồi đóng mục tiêu sai.

## Hướng sửa đề xuất — chưa triển khai

1. Đổi gate của recordTowerEvidence sang cùng cờ production trainingEnabled; kiểm thử cả chunk/finish và partial, guest/account, flag off/on.
2. Thêm bộ đọc/chuẩn hóa lịch sử phía server theo owner: ưu tiên full verified logs; bổ sung legacy observations ở mức chi tiết đủ dùng; dedup, không cộng chồng research_events với skill_stats/full log. Giữ timestamp gốc, rules/tier, source/provenance, giới hạn đọc và chạy lại không nhân đôi.
3. Cho selector và routing cùng dùng tập bằng chứng đã chuẩn hóa. Chỉ suy ra course/method khi có đủ thông tin; correctness vẫn dùng được khi timing unknown, còn speed phải đủ metadata. Không đổi scoring game, ngưỡng policy hoặc giả số liệu để lấp sáu thẻ.
4. Lịch sử chơi dùng để tạo nhu cầu, không tự cấp Master. Giữ completion/cutoff hiện tại; backfill không biến ván cũ thành ván mới sau cutoff. Tự luyện vẫn không chọn đường bằng log cá nhân.
5. Test quyết định phát hành phải có tài khoản cũ mở hub ngay không chơi ván mới; cùng nguồn ở selector/routing; logout/claim/cross-owner; duplicate/import lặp; old rules/unknown timing; course nhiều miền; Tower production chunk và finish. Kiểm tra người cũ lẫn người mới.

Kỳ vọng đúng là dùng lịch sử cũ còn đủ hợp lệ để có mục tiêu ngay; không đồng nghĩa mọi tài khoản nhất thiết có mục tiêu (có thể không có nhu cầu vượt ngưỡng hoặc lịch sử không còn phù hợp).

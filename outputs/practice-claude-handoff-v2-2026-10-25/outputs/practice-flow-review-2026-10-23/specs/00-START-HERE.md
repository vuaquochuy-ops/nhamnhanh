# Nhẩm Nhanh — input triển khai staging

Cập nhật theo quyết định trong chat cơ chế đến 22/10/2026, Asia/Ho_Chi_Minh. Đây là gói bàn giao tài liệu và thiết kế, không phải app đã triển khai hoặc staging đã deploy.

## Mục tiêu của chat nhận bàn giao

Triển khai chế độ luyện tập vào code thật và dựng một môi trường staging riêng để người dùng thử desktop/mobile. Tận dụng component game và backend hiện có; không deploy gallery ảnh như thể đó là ứng dụng. Không mở một vòng redesign hoặc yêu cầu chốt lại những ngưỡng đã chốt.

Trong lượt chuẩn bị gói này chỉ đọc repo và gom tài liệu. Không sửa code game, thay hạ tầng hoặc deploy.

## Đọc theo thứ tự này

1. `01-LATEST-DECISIONS.md`: quyết định mới ưu tiên hơn phần cũ mâu thuẫn, đặc biệt luyện tự do, M, C8 và cách làm tròn.
2. `02-FREE-PRACTICE.md`: đặc tả đầy đủ luồng luyện tự do đã chốt.
3. `03-IMPLEMENTATION-AND-STAGING.md`: repo hiện có, phần cần thay, đầu mối staging, nghiệm thu và giới hạn.
4. `specs/sprint-practice-direction-spec-2026-10-21.md`: chọn tối đa hai hướng và benchmark Nước Rút.
5. `specs/sprint-practice-learning-path-proposal-2026-10-21.md`: tạo và điều phối path v1.1.
6. `specs/sprint-practice-question-generation-spec-2026-10-21.md`: nội dung/sinh/chọn câu 29 mã.
7. `specs/percentage-practice-path-spec-2026-10-21.md`: P2 v4.0 hiện hành.
8. `ui/nham-free-practice-shared-flow.html`: thiết kế hiện hành desktop/mobile, có tab Ghép backend. Đây là ảnh native có điều hướng trạng thái, chưa có engine.
9. `ui/nham-free-practice-refined-handoff.fig`: bản native editable mới hơn bộ Figma 50 màn đầu. Bản đầy đủ này còn chứa các màn cũ; dùng chỉ dẫn và native-state để chọn màn hiện hành.
10. `ui/nham-practice-staging-handoff.md`, contract TS và fixture JSON: bổ sung bàn giao từ chat UI; áp quyết định ở mục 1 nếu có xung đột.
11. `benchmarks/speed-benchmark-snapshots.json`: trích xuất B/T, cỡ mẫu và provenance hai snapshot P2/C8, không phải config chung mọi chế độ.

Các source trong gói là snapshot, giữ nguyên để truy vết. Không hiểu tên “spec” là tất cả quyết định trong từng draft vẫn còn hiệu lực. Một số liên kết lịch sử trong spec trỏ tới báo cáo cũ không đóng gói; chỉ đọc nếu cần truy vết.

## Hai luồng phải tách

| | Luyện được gợi ý | Luyện tự do |
|---|---|---|
| Chọn dạng | Hệ thống chọn tối đa hai hướng từ bằng chứng | Người chơi tự chọn |
| Chọn mục đích | Theo vấn đề đủ bằng chứng | Tự chọn luyện đúng/luyện nhanh |
| Chọn điểm vào | Log, thiếu thì cặp thử theo cấu hình | Tự chọn chặng, mọi chặng mở |
| M cá nhân | Có, khi tạo các mốc tăng tốc | Không |
| Benchmark tổng hợp | Có | Có |
| Rule nội dung và chấm | Dùng engine chung | Dùng engine chung |
| Công nhận thành tích | Cần bằng chứng đúng rule | Cần bằng chứng đúng rule; chọn chặng không cấp thành tích |

Không gộp việc dùng benchmark tổng hợp với việc phân tích log cá nhân. Luyện tự do bỏ cá nhân hóa nhưng vẫn cần đích tốc độ có căn cứ.

## Phạm vi đã có căn cứ để triển khai

- Bộ chọn hai hướng luyện Nước Rút.
- Điều phối path chung, nội dung/sinh/chọn câu của 29 mã trong phạm vi đã review.
- Luyện tự do: chọn dạng, chọn luyện đúng/nhanh, tự chọn chặng; không xếp trình độ.
- P2: các mốc nội dung, bài trộn 12 câu ≥11 đúng, tốc độ cùng blueprint.
- C8: A/B bốn kiểu; bộ tốc độ 8 câu ≥7 đúng; blueprint 1–2–1–4 như bổ sung trong chat cơ chế.
- Web responsive, hướng dẫn, feedback, lưu/tiếp tục và trạng thái kết quả cần triển khai theo rule.

## Phần không được tự suy là đã hoàn thiện

- Cơ chế chọn mục tiêu riêng cho Leo Tháp/Cháy Não/Tổng hợp chưa được chốt trong nguồn của gói này. Việc tab có trên UI không chứng minh engine các tab đã sẵn sàng.
- Bộ xác nhận tốc độ/benchmark cho 27 mã còn lại chưa có cấu hình đầy đủ trong gói. Kiểm tra nguồn thật; không tự copy 8/7 hoặc 12/11 cho mọi mã.
- Benchmark P2/C8 là snapshot tạm thời từ Nước Rút tương ứng, chưa hiệu chỉnh hoàn hảo cho mọi thiết bị/chế độ/blueprint.
- Hạ tầng staging, URL và quyền triển khai chưa được xác minh trong lượt này.
- UI và fixture không phải câu hỏi production đầy đủ, không thay thế question generator/engine.

Triển khai phần đã chốt; phần chưa đủ rule phải thể hiện giới hạn đúng hoặc giữ ngoài phạm vi, không bịa cơ chế để tab có vẻ hoàn chỉnh. Nếu có nguồn mới hơn do người dùng đưa, đối chiếu và cập nhật rõ.

## Nguồn code đã xác minh tồn tại

Ưu tiên kiểm tra checkout có code luyện tập:
`/Users/danghuy/Documents/Codex/2026-10-20/nham-practice-prototype/work/nham-practice-web`

Snapshot lúc gom: nhánh `codex/practice-v7`, HEAD `e5b0981f3eb37c8e9b0ba918ec1041fc40aa32b8`. Working tree có `ios-export/`, `node_modules`, `server/node_modules` chưa được track. Không xóa/reset những phần này. Chưa fetch nên không khẳng định đây là HEAD remote mới nhất.

Checkout cũ dùng đối chiếu bộ sinh:
`/Users/danghuy/Documents/Codex/2026-10-16/ti-p-t-c-d-n/work/nham-nhanh`

Snapshot nhánh `codex/versus-combat`, HEAD `45466075bd8f36b2b68af10c3208230cfd5262b2`. Không lấy checkout này thay repo có practice một cách mặc định.

Không đóng gói source code, node_modules, dữ liệu production, cookie hoặc khóa triển khai. Code và quyền hạ tầng cần được kiểm tra trong môi trường chat nhận bàn giao.

## Cảnh báo triển khai cụ thể từ cấu hình hiện có

`vercel.json` của checkout practice đang rewrite `/api/*`, `/admin`, `/r/*` sang backend **production**. Dựng preview frontend mà giữ nguyên các rewrite này vẫn dùng backend thật. Phải cấu hình đúng backend staging và kiểm tra request thực tế trước khi test ghi dữ liệu.

## Tình trạng thiết kế

- Thiết kế hiện hành từ `/Users/danghuy/Documents/Codex/2026-10-22/em/outputs`, snapshot được copy vào `ui/`.
- Một flow dùng chung + nội dung theo config; không code 29 bộ màn độc lập.
- SF Pro đúng font, navy, vàng ấm, nền ô ly nhạt, viền/bóng tiết chế. Giữ component và tỷ lệ chơi web đã duyệt.
- Figma từng báo chưa đồng bộ. File .fig cục bộ là bản an toàn; không khẳng định cloud mới nhất.
- Không chạy plugin UI cũ ghi đè entry hiện hành.

## Câu lệnh bàn giao để gửi chat mới

> Hãy đọc 00-START-HERE.md trong bộ staging-input-2026-10-22, tiếp đó 01-LATEST-DECISIONS.md, 02-FREE-PRACTICE.md, 03-IMPLEMENTATION-AND-STAGING.md và các spec/UI được chỉ dẫn. Tôi muốn triển khai chế độ luyện tập đã chốt vào code thật và deploy lên staging riêng để test desktop/mobile. Dùng lại component game và code practice hiện có, không redesign và không áp các rule cũ đã bị thay. Không deploy/merge production; kiểm tra cả frontend, API proxy, WebSocket và database đều đúng môi trường staging. Hoàn thiện phần đã có rule, báo rõ giới hạn còn lại và bàn giao URL staging cùng kết quả kiểm thử.

## Kiểm tra tính toàn vẹn gói

`MANIFEST.json` liệt kê file snapshot, nguồn gốc và SHA-256. `VERIFY.md` ghi kiểm tra đã thực hiện với gói. Đây là xác minh tài liệu/tài sản, không phải kiểm thử ứng dụng.

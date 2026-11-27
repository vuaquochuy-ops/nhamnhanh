# Chuẩn bị triển khai: màn kết quả Nước Rút (web)

31/10/2026 VN. **Spec chuẩn bị, Draft.** Chưa có code, branch hay deploy. Prototype và lựa chọn của Huy: [README.md](README.md). Nguồn đã đọc: web `c2e6ebf` (checkout `work/admin-report-memory-20261030`, sạch).

## A. Quyết định của Huy (31/10, user-confirmed)
1. **Chỉ web trước.** Native để sau.
2. **Mở cho cả Bậc 1–5:** danh hiệu, câu khịa, vị trí, hai ô đích. Hiện danh hiệu bị ẩn khi bậc >1, cần bỏ chặn này.
3. **Không bao giờ ẩn vị trí.** Mọi trường hợp (ít người, chưa có ai, offline, mất mạng) đều phải có rule hiển thị.
4. **“Nhiều ván không cải thiện” = 5 ván liền** không có kỷ lục, không lên lớp.
5. **Bật cho tất cả**, so trước/sau (không A/B).
6. **Có tiếng Anh** cho câu khịa và nhãn mới.
7. **Không được làm màn kết quả chậm đi**, kể cả 1–2 giây.

## A2. Thiết kế kỹ thuật để không phải đợi
Hiện tại màn kết quả mở ngay bằng dữ liệu trên máy; việc lưu lên server chạy nền (`App.tsx`, hàm `finish`). Giữ nguyên nguyên tắc này:
- **Vị trí tính trên máy, ngay lúc kết thúc ván.** Màn kết quả không gọi server.
- Dữ liệu so sánh lấy **trước khi chơi**: lúc cấp ticket Nước Rút (request này đã có sẵn trước mỗi ván), server gửi kèm **phân phối kỷ lục** của bậc/version đó. Nếu ≤200 người thì gửi đủ danh sách kỷ lục đã sắp xếp; nếu nhiều hơn thì gửi 201 mốc phân vị kèm tổng số người (~2 KB).
- **Server không tính phân phối trong request:** giữ sẵn bản đã tính trong bộ nhớ, làm mới nền khoảng 10 phút một lần bằng một truy vấn `MIN(duration)` theo owner trên `sprint_mastery_attempts` (status `finished`). Ticket chỉ đính kèm bản có sẵn, nên không làm chậm lúc bắt đầu ván.
- Thứ tự dự phòng khi ticket không có phân phối: bản đã lưu trên máy từ lần trước (cùng bậc/version) → bản snapshot đóng gói trong bản build (kéo read-only lúc build) → luật “chưa có ai”.
- Chữ không nhảy sau khi lưu xong: con số trên màn giữ nguyên, không cập nhật lại từ server.

## A3. Rule vị trí cho mọi trường hợp (đề xuất, chờ Huy duyệt chữ)
| Trường hợp | Câu |
| --- | --- |
| ≥20 người, kém hơn >50% | “Bạn kém hơn 85% người chơi Bậc 1.” |
| ≥20 người, còn lại | “Bạn hơn 91% người chơi Bậc 1.” (tối đa 99%) |
| Nhanh hơn tất cả | “Chưa ai ở Bậc 1 nhanh hơn bạn.” |
| 1–19 người | Đếm người: “Bạn hơn 3/12 người chơi Bậc 5.” |
| Chưa có ai khác | “Bạn là người đầu tiên tới Bậc 5.” |

Thanh ghim hiện ở mọi trường hợp. Ở ca “đầu tiên” hoặc “nhanh nhất”, ghim nằm sát đầu “nhanh nhất”.

## B. Server: vị trí so với người chơi
- Nguồn: bảng `sprint_mastery_attempts` (owner `u:`/`g:`, `tier`, `version`, `duration`, `status`). Đã xác minh: server đang lấy kỷ lục bậc từ `status='finished'` + `duration`. Còn cần xác minh `duration` có gồm thời gian phạt không (client gửi `durationMs` đã cộng phạt).
- Gửi phân phối kèm ticket (mục A2), không tính vị trí trong request lưu ván.
- Định nghĩa: “kém hơn X%” = số người có kỷ lục **nhanh hơn hẳn** / tổng số người; ai bằng thời gian thì không tính là hơn. Làm tròn xuống cho “hơn”, làm tròn lên cho “kém hơn”, để không khen quá.
- So **ván vừa chơi** với kỷ lục của người khác. Phân phối gửi về có thể gồm cả kỷ lục cũ của chính người chơi; chấp nhận sai số này khi có ≥20 người. Ở trường hợp ít người, server loại owner hiện tại khỏi danh sách.
- Trùng người: khách đăng nhập sau có thể bị đếm hai lần (`g:` và `u:`); cần gộp theo `claimed_user`.
- Loại tài khoản test và cờ research. Làm mới nền, không quét cả bảng trong request (lưu ý sự cố bộ nhớ trang số liệu ngày 30/10).
- Mất mạng hoặc khách offline: dùng phân phối đã lưu hoặc bản đóng gói (mục A2), không ẩn.

## C. Client: `ResultScreen.tsx`
- Sắp lại theo prototype: dòng mode → thời gian + 1 con dấu kỷ lục (phạt ghi ở nhãn) → danh hiệu + câu khịa (thay dòng mô tả dưới danh hiệu) → câu vị trí + thanh ghim “Bạn”, hai đầu “Never Give Up nhất” / “nhanh nhất” → Chi tiết ván.
- Footer: hai ô mục tiêu (Lên lớp | Lên Bậc kế), ô gần hơn tô vàng, rồi nút Chơi lại.
- `SprintMasteryCard` chỉ hiện khi lên bậc hoặc chinh phục; bỏ dòng đỏ “Còn … giây để đạt chuẩn”.
- NQ: một dòng trong bảng chỉ số, không ghi Top%. Nút Khoe lên mặt chính khi vừa lên lớp hoặc hơn ≥90% người chơi.
- Lỗi lưu ván hoặc đang đồng bộ vẫn hiện trên mặt chính. Prototype chưa dựng ca này, cần thiết kế thêm một chút.
- Các hàm tính tách riêng, có unit test:
  - `roastFor(ctx)`: đầu vào gồm số ván Nước Rút đã chơi, danh hiệu, ván trước, kỷ lục, có lên lớp không, số ván liền không cải thiện. Luật đã chốt: kết quả thấp ở ván đầu → “Khởi đầu khiêm tốn. Rất khiêm tốn.”; từ 2 ván → Never Give Up; câu theo diễn biến ưu tiên hơn câu theo mức lớp.
  - `secondsToNextTitle(r)`: dùng công thức trong `rank.ts`, giữ nguyên trọng số và độ đúng: thời gian cần = thời gian ván này × chỉ số hiện tại / ngưỡng lớp kế. Hiện kèm dấu “~” và “nếu không sai thêm”.
  - `positionLine(dist, time)`: theo bảng ở mục A3.
- Lịch sử cho câu khịa: cần lưu trên máy số ván, thời gian ván trước và chuỗi ván không cải thiện (hiện `records.ts` chỉ lưu kỷ lục và danh hiệu tốt nhất). Người chơi đăng nhập trên máy mới sẽ không có lịch sử này, nên mặc định coi như mới chơi ít ván.
- Analytics: ghi lại người chơi thấy câu khịa nào, câu vị trí thuộc trường hợp nào, ô mục tiêu nào được tô, và có bấm Chơi lại không. Dùng `track` hiện có, không thêm dữ liệu cá nhân mới.

## C2. Phần việc thêm do các quyết định ở mục A
- Bỏ đoạn ẩn danh hiệu khi bậc >1 (`tier>1 ? null`). Ô mục tiêu bậc: Bậc 2–4 ghi “Lên Bậc n+1”; Bậc 5 ghi “Chinh phục Bậc 5”; đã chinh phục thì ghi “Kỷ lục Bậc 5”. Nút Khoe ở bậc >1 cần quyết định riêng (hiện chỉ có ở Bậc 1).
- Tiếng Anh: thêm khóa vào `en.json` cho mọi câu khịa và nhãn mới; Claude soạn nháp, Huy duyệt.
- Việc lưu lịch sử trên máy cho câu khịa phải nhanh và không chặn việc mở màn kết quả.
- Đo trước/sau: ghi rõ mốc giờ bật vào CURRENT.md; snapshot ngay trước khi bật làm baseline.
- Hiệu năng: đo thời gian từ lúc trả lời câu cuối đến lúc màn kết quả hiện, trước và sau thay đổi, trên web desktop và mobile.

## D. Kiểm thử và phát hành
- Tạo branch mới từ `main` mới nhất; không đụng các checkout hay nhánh của chat khác.
- Unit test cho các hàm tính và truy vấn phân phối (người bằng thời gian, ít người, khách, version cũ); chạy các bộ test hiện có.
- Staging (database và backend riêng) với dữ liệu giả có phân phối; QA trên trình duyệt ở desktop 1280 và mobile 375. Các ca: ván đầu, ván kém hơn, có kỷ lục, lên lớp, lên bậc, Bậc 5, mất mạng, khách.
- Huy xem staging, sau đó duyệt riêng lệnh deploy production. Không tự deploy.

## E. Đo sau phát hành
- Mốc so sánh (snapshot 31/10): 51,0% thiết bị bắt đầu ván đầu ở Bậc 1 có ≥2 ván nhập trong 24h; 67,3% có hoàn thành ván.
- Chỉ số chính: % người hoàn thành ván đầu bắt đầu ván 2 trong 30 phút và trong 24h. Chỉ số phụ: số ván mỗi ngày, tỷ lệ đạt 45s, D1. Theo dõi riêng nhóm “kém hơn” nhiều để xem câu khịa có làm họ bỏ chơi không.
- So trước/sau không chứng minh nhân quả; ghi rõ những thay đổi khác phát hành cùng thời gian.
- Theo AGENTS: kéo snapshot mới, đọc read-only, ghi rõ đơn vị (thiết bị/tài khoản/ván) và giờ VN.

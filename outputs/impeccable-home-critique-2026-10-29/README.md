Method: design review only (detector not applicable, native platform)

# Home Nhẩm Nhanh — Impeccable critique

Ngày 29/10/2026, giờ Việt Nam. Chỉ đánh giá; chưa sửa code hoặc duyệt thay đổi thiết kế.

Đã cài Impeccable 4.8.0 vào `/Users/danghuy/.codex/skills/impeccable`, engine 0.1.18 đã chạy được. Cài bằng skill-installer từ `pbakaus/impeccable`, đường dẫn `.agents/skills/impeccable`. Không bật design hook. Skill sẵn sàng cho lượt tiếp theo; lượt này đọc trực tiếp SKILL.md và playbook `critique`.

## Phạm vi và nguồn

- Target: `src/native/NativeHomeScreen.tsx` tại checkout `work/app-practice-key-fix-20261029`, nhánh `codex/testflight-20261029`, HEAD `c3655ba31608e6eaa12aec21335c6f19bcc860b2`. Runtime TestFlight 19 được hub ghi là `ec40b74`; HEAD sau đó có docs. Không dùng Home web để thay Home app.
- Home B đã được Huy chốt ngày 27/10. Đọc quyết định Home, docs/design và source hiện hành. Giữ nền giấy ô ly, mực navy, vàng, font và cấu trúc đã duyệt.
- Render đúng component qua fixture development có sẵn `dev/HomeFixtures.tsx`, React Native Web. In-app browser 390×844 và 320×568. API giả localhost riêng; không chơi ván hoặc gửi góp ý thật.
- Đây là nhận xét thiết kế sơ bộ từ source và bản render fixture. Không phải screenshot iOS hoặc nghiệm thu TestFlight. Fixture thiếu thanh tab native và safe area thật; dãy nút nhỏ sát đáy là điều khiển thử nghiệm, không tính vào vấn đề sản phẩm.
- Simulator không được khởi chạy/build trong lượt này. Kiểm tra danh sách thấy một thiết bị iOS 27.1 đang tắt; các runtime iOS 27.0 cũ không khả dụng. Không lấy ảnh browser làm bằng chứng iOS.

## Nhận định

Home có bản sắc rõ: nền giấy, viền mực, bóng lệch và nút vàng nhất quán với trò nhẩm. Thẻ chính giúp người chơi lại nhận ra việc cần làm; hai chế độ còn lại và Góc luyện tập có nhóm riêng. Cơ hội cải thiện lớn nhất là làm rõ hành động phụ và giữ ưu tiên cho việc chơi.

## Hai vấn đề ưu tiên

1. **[P2] Lối mở hướng dẫn Nước Rút khó nhận ra.** Ở ảnh 01 và 03, dòng “20 câu · Sai +2s, bỏ +3s” trông như chú thích, trong khi chạm vào mới mở hướng dẫn (ảnh 04). Ở màn thấp, câu giải thích “2 trong 3 lượt” và các dấu lượt gần nhất còn bị ẩn, để lại “1/2 lượt đạt”. Người mới phải đoán nơi tìm luật. Đề xuất: giữ tóm tắt luật nhưng thêm nhãn rõ “Cách chơi ›”; bản gọn vẫn giữ câu “Đạt 2/3 lượt để lên bậc”. Không đổi điều kiện đạt hoặc luồng Home B. Lệnh phù hợp sau khi Huy duyệt: `$impeccable clarify`.
2. **[P2] Thẻ Góp ý cạnh tranh thị giác với nút Chơi.** Ở ảnh 01, 02 và 07, Góp ý là một dải vàng rộng, viền đậm, bóng lệch; cùng ngôn ngữ nhấn mạnh với hành động Chơi. Điều này làm hành động phụ nổi hơn hai thẻ chế độ. Đề xuất: giữ lời mời và nội dung, thử nền giấy/trắng hoặc giảm nhấn để nút Chơi tiếp tục là điểm vàng chính. Đây là đề xuất thiết kế chưa được duyệt. Lệnh phù hợp: `$impeccable quieter`.

Không thấy P0/P1 trong các tương tác đã xem; không suy ra toàn app không có lỗi.

## Điểm Nielsen, 0–4

| Tiêu chí | Điểm | Căn cứ/giới hạn |
|---|---:|---|
| 1. Trạng thái hệ thống | 3 | Có Đang chọn, đang tải, bậc và tiến trình |
| 2. Ngôn ngữ quen thuộc | 3 | Tên chế độ rõ; `0:51.20` và `≤49s` dùng hai cách ghi |
| 3. Quyền kiểm soát | 3 | Đổi chế độ và đóng hướng dẫn được |
| 4. Nhất quán | 3 | Vật liệu thống nhất; Góp ý trùng mức nhấn với Chơi |
| 5. Ngăn lỗi | n/a | Không thử callback bắt đầu ván thật |
| 6. Nhận biết thay vì ghi nhớ | 3 | Chế độ hiện sẵn; lối mở luật Nước Rút chưa rõ |
| 7. Hiệu quả thao tác | 3 | Thẻ chính có CTA riêng; đổi chế độ cần chọn rồi Chơi |
| 8. Thẩm mỹ và tiết chế | 3 | Bản sắc rõ, cần giảm nhấn hành động phụ |
| 9. Phục hồi lỗi | n/a | Chưa kiểm tra lỗi phiên/mạng trong app thật |
| 10. Trợ giúp | 2 | Nội dung tại chỗ đầy đủ, khả năng tìm thấy còn yếu |
| **Tổng** | **23/32** | **Tốt trong phạm vi đã đánh giá** |

Đây là đánh giá chuyên gia theo khung Impeccable, không phải điểm tự động hoặc thử nghiệm người dùng. Không chạy detector trên TSX native: playbook loại trừ native để tránh kết quả HTML rỗng bị hiểu là sạch.

## Tải nhận thức và nhóm người dùng

- Tải nhận thức nhìn chung thấp: lựa chọn chơi được nhóm thành thẻ chính, hai thẻ phụ và luyện tập. Điểm yếu chính trong checklist là phân cấp giữa hành động chính và lời mời phụ; không coi toàn bộ control trong màn là một lựa chọn ngang hàng.
- Người mới: có nguy cơ không biết dòng phạt điểm là nút mở hướng dẫn, đặc biệt ở bản compact không còn câu giải thích lên bậc.
- Người chơi lại: thẻ Chơi tiếp và CTA theo bậc giúp vào nhanh; cần giảm sự cạnh tranh của dải Góp ý. Không coi callback noop của fixture là lỗi app.
- Người đọc chữ lớn: các nhãn 11–13pt và dòng chào cần thử Dynamic Type/VoiceOver trên iOS trước khi kết luận; chưa ghi nhận lỗi native ở các hạng mục đó.

Quan sát nhỏ: có thể thống nhất cách ghi thời gian giữa kỷ lục và mốc để so nhanh hơn; đây là gợi ý polish, chưa là vấn đề ưu tiên thứ ba. Các cảnh báo React Native Web về shadow/accessible không được nâng thành lỗi iOS.

## Các bước đã xem

| Bước | Trạng thái | Kết quả trong fixture | Ảnh |
|---|---|---|---|
| 1 | Home Nước Rút 390×844 | CTA và tiến trình rõ; có hai vấn đề P2 trên | [01](01-home-sprint-390.png) |
| 2 | Chọn Cháy Não | Thẻ chính/CTA đổi đúng | [02](02-home-blitz-390.png) |
| 3 | Home Nước Rút 320×568 | Bố cục co lại; ẩn giải thích lên bậc | [03](03-home-sprint-320.png) |
| 4 | Mở/đóng hướng dẫn | Nội dung rõ, nút Xong đóng được | [04](04-sprint-help-320.png) |
| 5 | Đang tải | Có chỉ báo và chữ; chưa thử hành động bắt đầu thật | [05](05-home-loading-390.png) |
| 6 | Đã chinh phục 5 bậc | Nhãn hoàn tất và CTA bậc 5 rõ | [06](06-home-completed-390.png) |
| 7 | Chọn Leo Tháp | Thẻ chính/CTA đổi đúng | [07](07-home-tower-390.png) |

![Home Nước Rút, fixture React Native Web 390×844](01-home-sprint-390.png)

![Home compact, fixture React Native Web 320×568](03-home-sprint-320.png)

## Bằng chứng và giới hạn

Các ảnh được chụp, lưu và xem trong lượt này. Nút Cài đặt, Chơi và Góc luyện tập trong fixture dùng callback noop; không đánh giá đích điều hướng đó. Chưa thử iPad, thanh tab native, notch/home indicator, Dynamic Type, VoiceOver, Dark Mode, âm thanh, rung, hiệu năng hoặc mạng thật. Chưa xác minh app hiện đang mở trên iPhone. Không dùng ảnh này để công bố native QA PASS.

Source Home SHA256: `a544d6bbb2e4a3e2567d57893c45f216a15fe9be09d4d6de82de0d9719a3a0b6`.
Fixture SHA256: `23e152247e0a87bd8b5ca9bd0b1ec3a1509f74572b602fa55ef2e382428a1cb0`.
Skill SKILL.md SHA256: `fab04b31f946573b00a8559db1fc070f8ea5825254d491c2b13156e5661a86d7`.

Questions skipped: 2 Priority Issues; user requested assessment only, no code edits.

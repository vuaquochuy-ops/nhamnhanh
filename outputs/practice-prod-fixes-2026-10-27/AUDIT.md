# Audit trải nghiệm luyện tập (mobile và web) — 27/10/2026 (Claude)

Huy yêu cầu audit toàn bộ và báo trước. **Chưa sửa gì.**

## Cách kiểm
- **Code:** đúng code production `ed6351d`, chạy local trên server DB tạm, khách đã có dữ liệu thử. Mỗi request training thêm 450 ms để giống độ trễ thật (production đo được 460–850 ms).
- **Khung:** 390×844, 375×667, 320×568, 844×390 ngang, 768×1024, 1440×900.
- **Luồng đã đi:**
  - Màn vào, danh sách dạng, màn chuẩn bị.
  - Ví dụ, tập và tự làm của C3, M3, M4a, C2, S1; kết quả và xem lại.
  - Kết thúc sớm, mất mạng, ẩn app, nút Back, tải lại trang.
- **Giới hạn:**
  - Chưa có iPhone thật.
  - Chưa xem màn vào với gợi ý thật, vì khách local không có ván chơi.

## Mức 1 — ảnh hưởng trực tiếp khi chơi
1. **"Lên mức! Bớt hỗ trợ" lệch nửa ra ngoài màn trên điện thoại.** Đây chính là lỗi trong ảnh iPhone của Huy.
   - Đo ở 390 px: thẻ nằm từ x=194 đến 437, mất khoảng 47 px chữ.
   - Nguyên nhân: animation của `.is-level` thiếu `translateX(-50%)` nên thẻ không được căn giữa.
2. **Bài tự làm vẫn chạy tiếp khi đã không thể đạt.**
   - Ví dụ C3 cần 18/20: sau 3 câu hỏng, người chơi vẫn phải làm 17 câu còn lại mà không được báo là không thể đạt nữa.
   - Đề xuất: khi số câu hỏng vượt mức cho phép, báo "Không còn đủ câu để đạt" và mời làm lại (vẫn giữ nút làm tiếp nếu muốn).
3. **Mạng chập chờn khi tự làm.**
   - Một request lỗi là banner hiện ngay và bài dừng hẳn. Màn hiện "Sẵn sàng? Bắt đầu câu 2" nhưng nút không bấm được.
   - Bấm "Thử lại" thì bài quay về câu trước và mất câu vừa trả lời.
   - Đề xuất: tự thử lại 2–3 lần trong nền trước khi báo lỗi, và gửi lại cả hàng chờ để không mất câu đã làm.
4. **Màn nhỏ 320×568 (iPhone SE đời 1 hoặc màn chia đôi):** thẻ "Đang tạm dừng" bị bàn phím che, nút "Tiếp tục" chỉ lộ khoảng 17/49 px. Ở 375×667 thì vẫn vừa.
5. **Màn ăn mừng bị mất một lần.** Lần đạt đầu tiên của M3 trên desktop không có con dấu ĐẠT!/pháo hoa (thiếu `is-fresh`), dù 20/20 và đã master.
   - Không tái hiện được ở C2, M4a hay lần thứ hai của M3.
   - Có thể còn một nhánh trạng thái server ghi đè `freshPass`; cần đo thêm, chưa khẳng định nguyên nhân.

## Mức 2 — nên sửa
6. **Vuốt Back hoặc nút Back của trình duyệt** thoát bài tự làm mà không hỏi. Câu đang làm bị tính gián đoạn, và lúc quay lại thấy "Đang tạm dừng · không tính đạt".
7. **Tải lại trang khi đang luyện** đưa về Home game, dù URL còn `#C3`; phải bấm lại "Góc luyện tập" thì mới tiếp tục được. Việc tiếp tục thì vẫn đúng.
8. **Đang có phiên dở thì bấm vào dạng sẽ nhảy thẳng vào câu**, bỏ qua màn chuẩn bị. Thẻ ở danh sách dạng cũng không ghi "đang dở".
9. **Đã kết thúc sớm hoặc gián đoạn ở câu 1** thì quay lại vẫn hiện nút "Sẵn sàng? Bắt đầu câu 1" cũ, không có đếm ngược 3-2-1.
10. **Desktop hẹp 768–1000 px:** bố cục 3 cột làm cột giữa chỉ còn khoảng 150 px; thẻ tạm dừng và chú thích phím bị gập 3 dòng. Nên chuyển về 1 cột hoặc 2 cột dưới khoảng 1000 px.
11. **Mốc giây hiện 3 chữ số thập phân** ("mốc dưới 2,808 giây"). Nên làm tròn 1 chữ số (2,8 giây), giống thông tin ở kết quả.
12. **Màn vào có 3 nút cùng dẫn tới danh sách dạng:** "Tất cả dạng", "Tự chọn dạng luyện" và "Luyện dạng khác →".
13. **Danh sách dạng dài khoảng 23.000 px** (83 thẻ, mỗi thẻ 240–290 px). Header cuộn mất nên không có đường về trừ khi cuộn ngược lên.
14. **Màn "Xong phần tập làm" dùng chữ dễ nhầm:**
    - Huy hiệu "Thần đồng · 10/10 câu tự làm sạch" dùng từ "tự làm" và "Thần đồng" của bài tính giờ cho phần tập.
    - "Về lộ trình" là chữ trơn, trùng với header.
15. **Trượt bài vẫn mời sang dạng khác** ("Dạng chưa master tiếp theo: Cộng một chữ số →") ngay dưới nút "Thử lại", làm loãng hành động chính.

## Còn mở từ review mobile 26/10
- Mục 3–5: bước chọn tích, ô bội ở dạng chia, thanh thông tin trên cùng.
- Mục 11: Trợ giúp.
- Mục 13–14: danh sách dạng và thẻ "Đang luyện dở" ở màn vào.
- Mục 15: bài tự làm có ba tầng phía trên chiếm khoảng 150 px.
- Mục 16: chuyển cảnh khi đúng.
- Khoảng trống giữa header và "Đang giải" ở dạng nhiều chặng (ảnh C3 của Huy) vẫn là đánh đổi để phép tính không nhảy.

## Đã chạy ổn
- **Phản hồi:** sau khi gõ khoảng 5 ms ở mọi luồng; tự làm 20 câu không có lỗi 409 hay banner.
- **Luồng hoàn chỉnh:** ví dụ → tập → tự làm của C3, M3, M4a, C2 qua đủ; đạt/trượt/kết thúc sớm đúng.
- **Ẩn app:** chuyển sang PAUSE và đánh dấu gián đoạn đúng luật; tải lại thì tiếp tục đúng câu.
- **Đếm ngược và nút:** đếm ngược 3-2-1 và nút "Kết thúc" hai chạm đúng; "← Thoát" hiện ở mobile, ngang và desktop.
- **Thanh thời gian:** vẽ mỗi frame.
- **Âm và hiệu ứng đạt:** kèn → con dấu ĐẠT! → pháo hoa có chuông, ở cả 390 và 1440.

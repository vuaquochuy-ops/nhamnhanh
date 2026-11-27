# Đề xuất: giới hạn lời mời và khảo sát quanh màn kết quả · 03/11/2026

Trạng thái: **Huy duyệt G1–G4 ngày 04/11; chưa implement.** **Huy chốt G4 = phương án A ngày 04/11:** dòng nhỏ cuối khung chân cố định, dưới "Về màn hình chính". Prototype: https://claude.ai/artifact/CqAmNhnXjeE8xQ8P6FNRJa (màn 2 Safari, màn 3 Threads từ ván 2). Đối chiếu code production `cf375ab`; kiểm lại `4da3098` ngày 04/11: rule popup/khảo sát không đổi, chỉ thêm tracking.

## Vì sao làm

Huy chơi thật ngày 03/11 lúc 16:39. Ván trong Threads xong, màn kết quả có cùng lúc nút vàng "Chơi trên Safari" và thẻ to "Cho tôi sin góp ý!". Thẻ góp ý nằm chen giữa kết quả và nút Chơi lại. Sau đó có popup chuyển Safari. Sang Safari chơi tiếp thì lại có popup "khảo sát quay lại".

## Rule hiện tại (code cf375ab)

**Thẻ góp ý A** (`SurveyA`, `ResultScreen.tsx:544`): thẻ nằm trong trang, đặt trên nút Chơi lại, hiện sau 4,5 giây. Server (`server/survey.ts`) cho hiện khi đủ tất cả:
- Thiết bị đã xong ít nhất 1 ván.
- Chưa gửi khảo sát.
- Tổng lượt đã thấy < 2.
- Hôm nay và phiên này chưa thấy.

Thẻ chỉ bị ẩn khi đang có lời mời tài khoản. Thẻ **không** tránh popup chuyển Safari hay popup C3.

**Khảo sát quay lại** (`ReturnSurvey`, `server/returnSurvey.ts`): popup hiện sau 3,8 giây ở màn kết quả, khi đủ tất cả:
- Ván vừa xong có thao tác.
- Thiết bị có ván chơi **trước 0 giờ hôm nay**.
- Phiên này chưa được mời, chưa gửi lần nào.

Popup này không biết lần mở hiện tại là do **chuyển từ Threads sang Safari**.

**Bộ điều phối** `surveyOverlay`: chỉ chặn hai popup **mở cùng lúc**. Nó không giới hạn số popup trong một lần chơi.

**Visitor đổi khi chuyển trình duyệt:** Safari có visitor id khác trong app (server chỉ ghi lại cặp nguồn–đích trong `escape_redemptions`). Vì vậy luật "hôm nay đã thấy" của thẻ góp ý không nối được sang Safari. Người chơi mới có thể thấy thẻ góp ý hai lần trong cùng một ngày.

## Đề xuất

**G1 · Mỗi lần chơi tối đa 1 popup tự bật.**
- Áp cho popup chuyển Safari/Chrome, popup lưu màn hình chính (C3) và khảo sát quay lại.
- "Lần chơi" là một phiên tracking. Lần mở Safari nhờ link chuyển từ app **tính là cùng lần chơi** với phiên trong app.
- Bảng hướng dẫn và form người chơi tự bấm mở không bị giới hạn.
- **Thứ tự ưu tiên** (Huy hỏi 03/11): **① Chuyển Safari/Chrome > ② Lưu màn hình chính (C3) > ③ Khảo sát quay lại.**
  - Việc giúp người chơi giữ kỷ lục đứng trước việc nghiên cứu.
  - ① có cơ hội ngắn nhất: chỉ ván 1 mỗi lần mở trong app, và người chơi có thể rời app bất cứ lúc nào.
  - ② và ③ chờ được: C3 thử lại ở ván sau, khảo sát quay lại tự hỏi lại ở lần vào sau (luật server hiện có).
- **Chọn theo ưu tiên, không theo ai đến trước.** Hiện ba popup chạy hẹn giờ khác nhau (0,9/2,4/3,8 giây, hoặc 3,9 giây khi có hiệu ứng), nên thứ tự đang phụ thuộc may rủi. Ở mỗi màn kết quả:
  - Popup ưu tiên cao hơn mà đủ điều kiện thì giữ chỗ ngay khi màn mở, giống cách popup chuyển Safari đang giữ chỗ.
  - Popup thấp hơn chỉ được hỏi server hoặc hiện khi mọi popup cao hơn đã chắc chắn không hiện ở màn này.
- **Chỉ tính lượt khi popup thật sự hiện.** Popup cao hơn đủ điều kiện nhưng không hiện được (ví dụ chưa tạo được link chuyển) thì màn đó không có popup nào. Popup thấp hơn không được chen vào, để thứ tự luôn nhất quán.
- Đã có một popup trong lần chơi thì các popup còn lại đợi lần chơi sau. Riêng khảo sát quay lại chỉ hỏi lần sau nếu lần đó là một lần quay lại thật (G2).
- Thực tế ① chỉ có trong app, còn ② chỉ có ở Safari/Chrome mở thẳng, nên hai popup này không tranh nhau. Va chạm hay gặp là ① với ③ trong app, và ② với ③ ở Safari/Chrome.

**G2 · Khảo sát quay lại chỉ hỏi lần quay lại thật.**
- Không mời ở lần mở do chuyển từ app sang, cũng không mời ở lần đầu mở bằng icon màn hình chính. Đây là đổi kênh, không phải quay lại.
- Không mời nếu phiên đã có popup khác (G1).
- Không đổi câu hỏi hay lý do.

**G3 · Thẻ góp ý A không chen vào màn có lời mời khác.**
- Không hiện trên màn kết quả có popup chuyển Safari hoặc C3, hoặc màn sắp hiện popup đó (ván 1 của mỗi lần mở trong app). Thẻ dời sang ván sau.
- Người chuyển từ app sang: nếu ở app đã thấy thẻ hôm nay thì Safari không hiện lại trong ngày. Server nối visitor nguồn qua `escape_redemptions`.
- Giữ giới hạn hiện có: thấy tối đa 2 lần, mỗi ngày 1 lần.

**G4 · Thu gọn thẻ góp ý và chuyển xuống dưới nút.**
- Thay thẻ vàng to bằng **một dòng** đặt **dưới** "Chơi lại" / "Về màn hình chính".
- Dòng gồm: cá heo nhỏ, chữ "Góp ý 4 câu cho cá heo", dấu ›, nút ✕.
- Bấm vào mở bảng khảo sát như hiện tại.
- Nút góp ý chủ động ở Home (Feedback) giữ nguyên.

## Luồng của Huy, trước và sau

| Lúc | Hiện tại | Sau đề xuất |
|---|---|---|
| Ván 1 trong Threads | Nút vàng Safari + thẻ góp ý to + popup chuyển Safari | Nút vàng Safari + popup chuyển Safari |
| Vừa sang Safari | Thẻ "Đã chuyển kỷ lục" | Giữ nguyên |
| Ván trong Safari | Popup khảo sát quay lại (+ có thể thẻ góp ý lần 2) | Không popup. Dòng góp ý nhỏ dưới nút nếu hôm nay chưa thấy |
| Hôm sau quay lại | Có thể có khảo sát quay lại | Khảo sát quay lại như cũ |

## Đánh đổi

- **Khảo sát quay lại** mất các lượt hỏi sau khi chuyển kênh. Số lượt giảm, nhưng dữ liệu sạch hơn, vì những lượt đó không phải lần quay lại thật.
- **Thẻ góp ý A** trong app dời sang ván 2 trở đi. Mẫu trả lời sẽ nghiêng về người chơi từ 2 ván. Kết quả trước và sau thay đổi cần so tách theo mốc phát hành (`APP_VERSION`).
- Dòng góp ý nhỏ có thể ít người bấm hơn thẻ to. Cần đo lượt thấy và lượt mở trước/sau.

## Đo

- Event khảo sát hiện có thêm `promptSuppressed` khi bị chặn, kèm `suppressReason`: budget, escape_arrival, standalone_first, invite_same_screen, seen_today_source.
- Trang số liệu tách số liệu khảo sát A và khảo sát quay lại theo trước/sau mốc phát hành.

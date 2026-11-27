# Prototype câu khịa ở kết quả web — Draft

## Cập nhật mới nhất: câu ngắn + vị trí rõ (version3)

Huy yêu cầu update theo bộ câu ngắn vừa propose, thêm đúng dòng “Còn85% người chơi ở phía trước”, và vẫn muốn biết top bao nhiêu. Đã cập nhật prototype cùng đường dẫn; phần mô tả hai giọng/Top15 đùa bên dưới là lịch sử bản đầu, không phải nội dung mới nhất.

- Giữ hướng Never Give Up, bỏ giọng Ở lại lớp; có Copy hiện tại để đối chiếu.
- Ván đầu: “Hệ Never Give Up. Nhanh thì chưa. Lì thì có.” → “Còn85% người chơi ở phía trước.” → “Ván này · Top85% · Bậc1”. Dòng top tách khỏi danh hiệu vui, đặt trong khối danh hiệu hiện tại, giữ thành phần và thứ tự màn web.
- Bảy ván mẫu: lớp6, lên lớp7, kém hơn lớp5, khá lớp12, Thủ khoa, Thần đồng, Máy tính người; dùng các câu ngắn vừa đề xuất. Chơi lại đổi ván mẫu. Kết quả45s/30s được đánh dấu đạt chuẩn1lượt đúng với rule45s, chưa tự lên bậc.
- Đối chiếu với1000 điểm tốt nhất của1000 người **giả lập**, một điểm/người. Vị trí là so ván này với nhóm đó trong cùng bậc/version; không phải xếp hạng tài khoản tích lũy hay đánh giá trí thông minh. Số top hiển thị làm tròn lên1% (dưới1% ghi<1%). Không bịa hay query population thật.
- Kiểm tra engine thật: lớp6 ahead85/top85/gap3,8s; lớp7 ahead74/top74; lớp5 ahead87,6/top88; lớp12 ahead23,1/top24; Thủ khoa ahead15,6/top16; Thần đồng ahead4,3/top5; Máy tính người ahead0,3/top<1. Dòng “Còn…%” làm tròn cùng cách để không mâu thuẫn nhãnTop.
- Build/syntax/engine fixture check/SHAnguồn giữ nguyên/checkout sạch PASS; detector static `[]`; fragment741.479bytes. Widget state version3 để bỏ state copy cũ.
- **Chưa xem lại bản version3 trên browser**: CUA inventory vẫn báo Local browser use is disabled in Work settings. Không xác nhận visual/replay bản mới hay máy thật. Không sửa game/commit/push/deploy.

Các câu ngắn và hiển thị vị trí được Huy yêu cầu thử trong prototype; chưa phải duyệt mapping/ngưỡng/đơn vị production. Mong muốn tạo cảm nhận “thông minh/dốt” được ghi nhận như động lực Huy muốn thử; thang hiện tại chỉ đo nhẩm trong game, không có bằng chứng đo trí thông minh tổng quát.

## Yêu cầu và phạm vi

Huy nói câu “Ván này vượt 15% thành tích ở Bậc 1” khó hiểu và muốn fun/khịa khiến người chơi muốn gỡ lại; ví dụ Huy nêu là “Top 15% Never Give Up nhất”. Huy yêu cầu propose lại prototype. Giữ ràng buộc từ lượt trước: align màn kết quả web hiện tại, không thay bố cục.

Bundle component thật ResultScreen, DesktopShell, SprintMasteryCard, NqCard từ checkout web `work/admin-report-memory-20261030`, branch `codex/admin-report-memory-20261030`, HEAD `c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c`. Checkout sạch sau build. Chỉ transform nguồn trong bộ nhớ, giữ styles/thứ tự/nút Chơi lại; bản transform trong `ResultScreen.preview.tsx`, hashes trong `source-manifest.json`.

## Hai giọng đề xuất

- **Hệ Never Give Up**: “Ờm… bạn lọt Top 15% hệ Never Give Up. Tốc độ chưa nổi bật. Tinh thần thì có thừa.” / “Định ở lại lớp thật à?”
- **Ở lại lớp**: “Lớp 6. Bạn định cư ở đây luôn à? Bảng cửu chương bắt đầu thấy sốt ruột rồi.”
- Có lựa chọn Copy hiện tại để đối chiếu trên cùng component.
- Lên lớp có lời thừa nhận tiến bộ; ván kém hơn rủ gỡ; Thủ khoa cho gáy. Câu khịa là nội dung viết cho từng kịch bản, chưa là policy tự chọn giọng trong production.
- Chơi lại đổi ván mẫu; không chạy gameplay. Khung review 940px, dùng ScrollView/footer thật.

Inline source: `/Users/danghuy/.codex/visualizations/2026/10/31/01a190ce-9864-76e1-82e2-79ed07a2684f/nham-nhanh-web-result-roast.html`, 741.383 bytes.

## Ý nghĩa số liệu và giới hạn

Tất cả kết quả là fixture. **“Top 15% hệ Never Give Up” là danh hiệu đùa giả lập để review copy, không phải percentile tốc độ hoặc sự kiên trì đã đo.** Không đổi nghĩa percentile15 ở prototype cũ thành top15 thật. Số giây tới lớp tiếp theo tính từ engine rank khi giữ nguyên độ đúng/trọng số bộ câu, không bảo đảm cho mọi ván mới.

Tracking/account/persistence/audio/share/survey được mock; không query hoặc ghi player data. Chưa chốt cách đo/định nghĩa top, mapping câu khịa, mở danh hiệu bậc 2+ hoặc triển khai. Không commit/push/deploy.

## Kiểm tra đã làm và phần chưa xác nhận

- Build esbuild và kiểm tra cú pháp bundle PASS; dưới 1MB. Build xác nhận SHA nguồn game không đổi.
- Đã xem bản đầu tại IAB1024: giữ bố cục/component hiện hành, câu khịa nằm dưới danh hiệu, chữ đọc được; console0 ở trạng thái ván đầu.
- Khi thử chuyển ván phát hiện React Native Web gọi `global` lúc dừng hoạt ảnh. Đã thêm esbuild define `global: globalThis`, rebuild PASS.
- Detector static fragment/preview `[]` trước lần sửa alias runtime; alias không đổi UI.
- **Chưa xác nhận chuyển ván của bản cuối trên browser.** Lần khởi động preview trước bị hết quota duyệt tự động; sau Huy nói tiếp tục, localhost đã khởi động được nhưng CUA báo `Local browser use is disabled in Work settings`. Không dùng đường browser khác để vượt hạn chế. Chưa máy thật, chưa chứng minh hiệu quả động lực/retention.
- Giới hạn mobile của component gốc từ bản aligned vẫn còn: ở320 trong host, số thời gian72px có thể xuống dòng. Không coi lượt này đã nghiệm thu responsive production.

Điểm tiếp tục: Huy xem hai giọng trong prototype, chọn mức độ khịa; khi browser được bật lại, kiểm tra lượt chơi lại liên tiếp và đổi copy trước khi port production.

# Home app theo phương án B

Trạng thái: Đã chốt thiết kế bởi Huy 27/10/2026; mới có prototype HTML, chưa sửa code app/build/máy thật.

Nguồn: Chat refine UI app 27/10/2026. Huy xem bốn phương án home (A hiện tại, B chơi tiếp một chạm, C ba thẻ chế độ, D luyện tập thành tab), chọn thử B, xác nhận "Thẻ chính theo chế độ chơi gần nhất như prototype", rồi "Chốt phương án này". [Prototype và thay đổi](../../outputs/home-option-b-2026-10-27/README.md).

Home native gồm: lời chào một dòng; thẻ chính là chế độ chơi gần nhất (`lastMode`) với kỷ lục, mốc, tiến trình bậc Nước Rút và nút ghi rõ việc ("Chơi bậc N"); hai chế độ còn lại là thẻ nhỏ có kỷ lục, chạm để đưa lên thẻ chính; thẻ Góc luyện tập đậm có gợi ý; âm thanh/bàn phím/góp ý ở chân trang. Bỏ hàng tab chọn chế độ và dòng "Có bạn, vui hơn" vì đã có tab Cùng bạn. Giữ palette, nút, thanh tab, sheet hành trình và logic màn thấp đã duyệt.

Mặc định khi triển khai (Huy chưa nói khác): gợi ý trên thẻ luyện tập dùng chung selector gợi ý của Góc luyện tập, rỗng thì nói rõ, không tự chọn bài ([quyết định 24/10](2026-10-24-practice-home-suggestions.md)); dòng Apple Pencil trên iPad giữ ngay dưới nút chơi như bản hiện tại.

Lý do: giảm một chạm cho người chơi lại, thấy kỷ lục cả ba chế độ, đưa luyện tập lên rõ hơn mà không đổi điều hướng toàn app.

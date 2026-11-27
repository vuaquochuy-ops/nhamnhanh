# Refine UI màn kết quả sau ván — đề xuất (Draft)

28/10 — Phần 5 của đợt refine UI app (home B, luyện tập P1, Cùng bạn B, Ngôi đền 4 sửa đã chốt). Chưa sửa code, chưa prototype.

Nền: `src/screens/ResultScreen.tsx` ở checkout `work/ios-local-device-20261027` (HEAD `d797257`). Native Nước Rút có khuôn riêng (`nativeSprint`); Cháy Não và Leo Tháp dùng khuôn web cũ. Phải giữ RecordStage, danh hiệu, ăn mừng, âm, share, khảo sát, tracking (CLAUDE.md).

## Điểm chưa ổn
- Hai khuôn khác nhau: Nước Rút có câu tiêu đề, số giữa, chi tiết gập; Cháy Não/Leo Tháp số lệch trái, thống kê luôn mở.
- Tới ba nút mạnh cùng lúc: "Khoe & thách bạn bè", "Luyện các dạng vừa vướng" (vàng) và "Chơi lại"/"Nhẩm thêm ván nữa" ở đáy.
- Nhiều thẻ xếp chồng: trạng thái lưu (link đỏ), NQ, tốc độ, thống kê; "Kỷ lục của bạn" lặp với dấu kỷ lục.
- Lối vào luyện tập nằm sâu dưới thống kê, không nói vướng dạng nào.

## Phương án
- A hiện tại (A1 Nước Rút, A2 Cháy Não).
- B một khuôn cho 3 chế độ (đề xuất): câu tiêu đề theo kết quả, số chính giữa + dấu kỷ lục, một dòng chi tiết; một khối tiến trình (bậc Nước Rút hoặc danh hiệu Cháy Não/Leo Tháp); thẻ "Vướng ở … · Luyện dạng này" khi có câu vấp; Khoe và Ngôi đền thành hai nút trắng; trạng thái lưu thành một dòng; tốc độ/NQ/thống kê gập trong Chi tiết ván; đáy chỉ một nút vàng "Chơi lại <chế độ>"/"Chơi bậc N".
- C như B nhưng khi ván vấp nhiều câu cùng dạng, nút vàng ở đáy đổi thành "Luyện <dạng> · 3 phút", Chơi lại xuống thành chữ. Đổi hành vi mặc định sau ván, ảnh hưởng chơi tiếp ≤30 giây đang đo.
- Cần kiểm: thẻ "Vướng ở …" cần biết dạng vấp ngay trên màn kết quả; hiện nút chỉ mở Góc luyện tập theo selector, chưa xác nhận có dữ liệu dạng ngay tại đây.

## Prototype B (28/10)
Huy chọn B. [prototype.html](prototype.html) — HTML tương tác độc lập, chưa sửa code app.
- Một khuôn cho 3 chế độ: chấm màu chế độ, câu tiêu đề theo kết quả, số chạy lên 900ms, dấu kỷ lục (câu "Vãi! Kỷ lục mới — cũ là …" / "Chậm hơn kỷ lục …" / "Kém kỷ lục … điểm" lấy từ code), một dòng tóm tắt; Nước Rút giữ "Còn x giây để đạt chuẩn".
- Khối tiến trình: Nước Rút bậc + 2/3 lượt; Cháy Não danh hiệu đúng thang TITLES (lớp 1–12, Thủ khoa, Thần đồng, Máy tính người) đập xuống + thanh lên danh hiệu kế; Leo Tháp tầng + kỷ lục điểm.
- Thẻ "Vướng ở N câu": câu sai (viền liền) và chậm mức NGU (viền đứt) lấy được từ `r.log` (q, correct, ms, skill); tên dạng luyện cần ánh xạ skill → khóa học (chưa có sẵn trên màn kết quả).
- Khoe & Ngôi đền hai nút trắng; trạng thái lưu một dòng (câu thật: "Đã lưu vào tài khoản và ngôi đền", "Đã giữ ván khách…", "Đang chờ đồng bộ. Nhật ký đã giữ trên máy…" + Thử đồng bộ lại); Chi tiết ván gập tốc độ 4 mức, thống kê, NQ; giữ nút góp ý cá heo.
- Hiệu ứng giữ: VÃI! KỶ LỤC MỚI đập xuống + rung; LÊN BẬC 3! dải chữ + pháo giấy. Đáy một nút vàng: "Nhẩm thêm ván nữa" / "Chơi bậc 3" / "Chơi lại Cháy Não|Leo Tháp".
- Câu tiêu đề mới cho Cháy Não/Leo Tháp và "Sát nút kỷ lục" là Draft, cần Huy duyệt chữ.
- Kiểm tra browser pane (1000×920): đủ 3 chế độ × 4 kết quả × 3 trạng thái lưu; 852pt cuộn ~100pt, 667pt cuộn ~180pt, thẻ vấp vẫn trong màn đầu; không tràn ngang sau khi hiệu ứng xong.

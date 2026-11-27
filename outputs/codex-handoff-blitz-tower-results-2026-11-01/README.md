# Màn kết quả Cháy Não & Leo Tháp — prototype (Draft)

31/10/2026 VN. Huy muốn redesign màn kết quả cho cả Cháy Não và Leo Tháp, không chỉ Nước Rút. Claude áp cùng nguyên tắc đã duyệt cho Nước Rút; **Huy đã chốt hướng 31/10–1/11, chưa code**. Số liệu giả lập.

Mở `index.html`: chọn Cháy Não/Leo Tháp, ván mẫu, So sánh/Đề xuất/Hiện tại, Máy tính/Điện thoại. Ghi chú chi tiết và bảng câu khịa Leo Tháp nằm dưới trang.

## Nguyên tắc chung (giống Nước Rút)
Mặt chính trả lời 3 câu: ván này thế nào (số lớn + 1 con dấu kỷ lục, phạt ghi ở nhãn) → mình ở đâu (danh hiệu/tầng + câu khịa thay mô tả + “Bạn kém hơn/hơn X% người chơi <chế độ>” với thanh ghim) → gỡ thế nào (2 ô mục tiêu sát Chơi lại, ô cần ít câu hơn tô vàng). NQ/tốc độ/chỉ số/lưu/luyện/xem lại xuống Chi tiết ván; Khoe lên mặt chính khi lên lớp/kỷ lục mới (Leo Tháp) hoặc hơn ≥90%.

## Cháy Não
- Số lớn: Điểm (“đã trừ 120 (3 sai)” ở nhãn). Danh hiệu lớp giữ, câu khịa dùng chung ngân hàng Nước Rút đã duyệt; “kém ván trước” đổi thành “Ủa, cháy ngược à?”.
- Vị trí: theo kỷ lục điểm mỗi người, luật hiện hành; đầu thanh “điểm cao nhất”.
- Mục tiêu: Lên lớp “đúng thêm ~k câu” (60 s cố định nên nói bằng câu, không bằng giây) | Phá kỷ lục “thêm N điểm (~k câu)”.

## Leo Tháp
- **Huy chốt giữ Điểm làm số lớn (31/10)**, nhãn “Điểm · hạ N trùm”, con dấu kỷ lục theo điểm, thêm dòng “Hết 3 tim vì 2 sai + 1 lần NGU”. Ô danh hiệu đổi nhãn thành **“Leo tới”**: **Tầng N** (từ tầng 10 là con dấu đỏ) + tên tầng nhỏ bên cạnh.
- Không có danh hiệu lớp → câu khịa riêng theo tầng/diễn biến (nháp, bảng dưới trang prototype).
- Vị trí theo kỷ lục điểm mỗi người, luật t4; đầu thanh “lên nóc”.
- Mục tiêu: Lên tầng kế “còn k câu, câu cuối là trùm 👑” | Phá kỷ lục “thêm N điểm”.

## Câu khịa (Huy duyệt 31/10)
- **Cháy Não:** dùng nguyên bộ Nước Rút đã duyệt và cùng thứ tự ưu tiên; riêng “kém ván trước” = “Ủa, cháy ngược à?”.
- **Leo Tháp:** tầng 1 ván đầu “Mới ra khỏi lớp học đã hết hơi.”; tầng 2 ván đầu “Mới tới thư viện đã hết hơi.”; tầng 1–2 từ ván 2 “Hệ Never Give Up. Ngã nhiều, vẫn leo.”; tầng 3–4 “Leo được nửa cầu thang. Thở đi rồi leo tiếp.”; tầng 5–6 “Cao rồi đấy. Đừng nhìn xuống.”; tầng 7–9 “Gió trên này mạnh. Giữ tim cho chắc.”; tầng 10+ “Tháp này nhỏ quá rồi.”; kỷ lục mới (<10) “Leo cao hơn rồi. Nóc vẫn còn xa.”; kém ván trước “Ủa, tháp thấp đi à?”; mất tim chủ yếu vì NGU, 0 sai “Không sai câu nào. Chỉ đứng hình đến chết.”; 5 ván không cải thiện “Quen tầng này quá không nỡ leo à?”. Ưu tiên: tầng 10+ luôn câu riêng → (từ ván 2) NGU → kỷ lục mới → kém ván trước → 5 ván không cải thiện → câu theo tầng.

## Mục tiêu Cháy Não (Huy chốt 1/11)
Nói bằng **số câu**: “Lên lớp: đúng thêm ~k câu → lớp N” | “Phá kỷ lục: thêm N điểm (~k câu)”.

**Đã chốt đủ hướng; sẵn sàng gom spec cho Codex khi Huy yêu cầu.**

Kỹ thuật cần tính khi triển khai: phân phối kỷ lục điểm theo chế độ/luật (gồm khách như Nước Rút hay chỉ tài khoản), ước tính “~k câu” từ điểm/câu trung bình của chính ván. QA: browser 1340 và 390, không tràn ngang, console sạch; chưa máy thật.

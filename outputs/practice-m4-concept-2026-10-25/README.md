# M4 — giữ concept “10 lần + 1 lần nữa”

25/10/2026 · Prototype local · [Mở M4](http://127.0.0.1:65436/library.html#M4).

Nguồn: yêu cầu Huy kèm ảnh20:59 và route `three-part.html?course=M4&session=try&model=bar&review=ladder`. Đối chiếu component MathScene và styles của pilot; ảnh gửi là bản thư viện trước thay đổi.

M4 trong thư viện dùng hai thẻ “10 lần” và “1 lần nữa”, dấu cộng giữa hai thẻ như pilot. Phép nhân và kết quả ở ngay trong thẻ; thẻ hiện tại vàng. Bỏ phép tách hai dòng/chips và danh sách phép nhân lặp. Khi có đủ hai phần mới hiện phép cộng ghép; đúng cả câu mới thêm đáp án. Ví dụ minh họa đầy đủ cùng bố cục. Câu đích, ô nhập chính và bàn phím giữ bố cục hiện có.

Giữ kho42 câu M4/engine/nhịp giảm hỗ trợ/phiên/ghi chú; ×1 cho sẵn ở mức1 ghi rõ, nhẩm cả câu không bịa kết quả từng phần. Chỉ M4 đổi visual-m4-ten-plus-one-v3 để cần review lại, không xóa góp ý/approval cũ. Route pilot và M4a không đổi.

46 kiểm tra qua: ba kiểm tra M4 trên toàn42 câu, M3, models/batch2, feedback và progressive toàn83 dạng/2.932 câu. Kiểm tra nhập sai/đang gõ/restore không ghi thêm kết quả, cho sẵn/rút hỗ trợ/tính thẳng. Build qua; HTTP library.html và module ElevenModel.jsx trả200. Không có công cụ browser điều khiển trong lượt này, chưa screenshot/visual QA mới hoặc thử máy thật. Hub main962ba19, chưa commit/push/deploy.

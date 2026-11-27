# Chia từng phần: dẫn tới bội tròn gần tổng

25/10/2026. Huy chỉ ra trong ảnh22:54:19 rằng1054÷17 nên hướng17×60=1020. Trạng thái: đã sửa prototype local; chưa nghiệm thu toàn bộ recipe, chưa game/staging/production.

Lý do: bội510 hợp lệ nhưng phần còn lại544÷17 vẫn nặng. Ba mốc10/20/30 cố định từpilot không phù hợp mọi miền thương. Runtime hiện chọn mốc tròn gần tổng theo scale nguồn, ba phép thử quanh mốc ấy; ví dụ50/60/70. Đây là phương án triển khai để review, không biến mọi bội nhỏ thành sai hoặc áp rule D3 vào chia từng phần.

Thay phạm vi mốc cố định trong quyết định [ba lựa chọn trước](2026-10-25-division-multiple-choices.md). Giữ bấm option→trừ/chia/ghép, bội nhỏ vẫn hợp lệ, không đổi kho/d/pass/lịch hỗ trợ. Ví dụ/gợi ý dùng cùng mốc mới; phiên cóchunk đúng giữ, trial cũ không bị xóa hoặc tự suy thành kết quả mới. Năm bàiD4/D4a/D5/D6/D7 dùng `visual-division-near-anchor-v4`.

[Báo cáo và bằng chứng](../../outputs/practice-division-near-anchor-2026-10-25/README.md):136 kiểm tra/build qua; browser fixture riêng390/320px, không ghi dữ liệu review người dùng. Chưa máy thật/nghiệm thu/deploy; hubmain962ba19.

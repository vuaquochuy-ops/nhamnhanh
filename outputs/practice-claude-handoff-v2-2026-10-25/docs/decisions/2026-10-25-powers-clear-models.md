# Bình phương dùng M1; gấp đôi và lập phương gọn theo ý nghĩa

25/10/2026. Nguồn: ba ảnh Huy gửi lúc 23:01:26, 23:02:24 và 23:04:16. Huy yêu cầu bài bình phương giống M1; hai bài sau bớt nhiều thông tin và giải thích rõ cách ra 64. Mã code tương ứng S1/S3/S5, không phải ba mã liên tiếp.

Trạng thái: hướng sửa do Huy yêu cầu; implementation local đã xong, chờ review. Chưa áp dụng game/staging, deploy hoặc thử máy thật.

S1 dùng chung MultiplicationArray, ô nhỏ, ngoặc hai chiều và tổng cạnh hình. Một control cạnh thay đổi cả hai chiều để luôn vuông; runtime/reset 1×1. S3 có hai mốc gắn số mũ và dải kết quả gọn bốn cột thay mười hàng dọc; chương trình gấp đôi giữ nguyên. S5 mới chỉ hỏi 4×4=16 cho một tầng rồi 16×4=64 cho bốn tầng, bỏ việc bắt tách xuống cửu chương/hàng. Chi tiết tính vẫn mở khi cần trợ giúp.

Phiên S5 cũ đã có node con `n1__` giữ nốt câu đang làm; chưa làm node con thì dùng hai bước. Giữ accepted values/notes/completion. Kho/d/benchmark/pass/lịch rút hỗ trợ/N nhỏ pending không đổi. Review versions mới chỉ ba ID: S1 `visual-square-array-v3`, S3 `visual-doubling-trail-v3`, S5 `visual-cube-two-steps-v3`.

[Báo cáo, ảnh và kiểm thử](../../outputs/practice-powers-layout-2026-10-25/README.md): 132 kiểm tra/build qua, đủ 23 fact và 19 snapshot cũ S5, hồi quy 2.932 câu/166 route; browser 390/320px bằng fixture persist=false. Hub main 962ba19, chưa commit/push/deploy. Cách xếp thẻ mốc và tầng là lựa chọn triển khai local, chưa gọi là Huy đã nghiệm thu.

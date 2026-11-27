# Triển khai mục tiêu tốc độ riêng theo chế độ

**Cập nhật26/10:** T/max(A,T) đã được Huy duyệt bổ sung làm policy V1; triển khai v2/policy mới không đổi pass thường20/18; [quyết định mới](2026-10-26-practice-policy-v1.md). Code local83bdd5e, chưa push/deploy. Phần dưới giữ lịch sử/phạm vi tại thời điểm quyết định cũ.

Ngày23/10/2026. **Huy đã yêu cầu triển khai sau khi xác nhận hai màn hình dùng chung và ghi rõ tốc độ Cháy Não/Nước Rút. Code local đã làm; chưa push/deploy/nghiệm thu trực quan.**

Nguồn trực tiếp: sau giải thích timeline/kết quả theo mục tiêu mode, Huy nói “ok vậy còn phải làm gì nữa bạn triển khai đi”. Yêu cầu mới cho phép viết code, thay giới hạn chỉ đối chiếu/spec trước đó; không tự là lệnh phát hành production hoặc ứng dụng.

Áp dụng phần nối trên thư viện hiện có: dùng chung đường học, tái dùng bằng chứng đúng tương thích cho điểm vào; khóa đích tốc độ theo chế độ; Nước Rút giữ mean/benchmark, Cháy Não thực thi đề xuất bộ7/8 câu vừa đúng vừa dưới60% đã được trình bày ngay trước yêu cầu triển khai. Kết quả và hành động trở lại game ghi đúng mode. Không tự ép người chỉ luyện Cháy Não phải đạt thêm mốc Nước Rút.

Selector nhu cầu Cháy Não đã được nối local từ phương án chạy thử Wilson90%/T/max/ngưỡng0,05 để có flow end-to-end. Trạng thái này là thực thi local theo yêu cầu triển khai, không tự chứng minh công thức tối ưu/hiệu quả hoặc duyệt policy production. Không đổi selector/pass Nước Rút.

Độ phủ28 dạng có tốc độ Cháy Não; S2 chặn do miền bộ8 khác game,36 mã chưa có path báo thiếu. Các phần thiếu không được hiểu là đã triển khai trong lượt này. [Chi tiết code/QA/giới hạn](../../outputs/blitz-speed-goals-2026-10-23/README.md), [spec nối hệ thống](../product/blitz-shared-path-integration.md).

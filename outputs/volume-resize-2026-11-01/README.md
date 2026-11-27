# Tăng volume production từ 5 GB lên 10 GB

Trạng thái: **Đã áp dụng trên Railway production, 01/11/2026 khoảng 16:40 VN.**

Huy báo đã nâng Pro, sau đề xuất tăng volume lên 10 GB đã yêu cầu “Tăng lên đi”, rồi “tiếp tục”. Thực hiện Live Resize trên dashboard; không deploy code hoặc đổi cách lưu dữ liệu.

## Đúng tài nguyên

- Project `remarkable-quietude`: `5421b64d-f4b2-4d31-b03a-1f8ddf87ea05`.
- Environment `production`: `0d13a721-4d3d-4474-be69-abc11739f754`.
- Service `nham-nhanh-giai-doan-1`: `8ed91cc7-20d5-47a5-9285-aea52533b4b6`.
- Volume `nham-nhanh-giai-doan-1-volume`: `6f9b72df-1e38-4524-ab6c-ae8a80cbdc64`, mount `/data`.
- [Dashboard volume](https://railway.com/project/5421b64d-f4b2-4d31-b03a-1f8ddf87ea05/volume/6f9b72df-1e38-4524-ab6c-ae8a80cbdc64/settings?environmentId=0d13a721-4d3d-4474-be69-abc11739f754).

## Bằng chứng và kiểm tra

Dashboard trước thao tác hiển thị `5.00 GB`. Live Resize cho biết sẽ thử tăng mà không restart; đã chọn `10 GB`, thấy thông báo `Resizing volume to 10000 MB`, sau đó Size thành **`10.00 GB`**, service **Online**, cảnh báo cạnh volume biến mất.

Health trước khi filesystem nhận phần tăng: DB ready/writable, error null, freeBytes **440.692.736** (~441 MB). Health sau tăng, probe **16:40:10.215 VN**, freeBytes **5.148.770.304** (~5,15 GB khả dụng), `ok`, `storageReady`, DB `ready`, `writable` đều true và `error:null`. [Health sau tăng](health-after.json) là dữ liệu vận hành công khai, không có raw player records.

Backup gần nhất vẫn được health xác nhận: `nham-backup-20261101T091031858Z.sqlite.gz`, **466.525.462 byte**, lastSuccessAt không đổi so với trước resize. Không tạo yêu cầu restart/redeploy, không xóa/chuyển backup, không nén hay chỉnh record/schema. Mốc source production đã xác minh trước thao tác là main `fa013a9`, deployment `4050a299`; không sửa checkout của chat khác.

Giới hạn: xác minh dashboard và health vận hành; không chạy so sánh từng record hoặc QA lại một ván người chơi. Các probe quan sát đều thành công, nhưng không phải giám sát liên tục để kết luận tuyệt đối không có gián đoạn. Dung lượng lớn hơn xử lý khoảng trống lưu trữ; không sửa nguyên nhân startup backup chậm đã ghi ở báo cáo chẩn đoán.

Tiếp tục vận hành với volume 10 GB và các cảnh báo sử dụng có sẵn. Quyết định không triển khai nén log vẫn giữ nguyên; chuyển backup/tách analytics cần phạm vi riêng.

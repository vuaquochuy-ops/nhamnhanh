# Chẩn đoán server không lên — 01/11/2026

Kiểm tra chỉ đọc khoảng 15:13–15:15 VN theo yêu cầu Huy nghi Railway hết capacity. Không deploy/restart, đổi cấu hình, tăng gói hoặc xóa dữ liệu trong lượt này.

## Kết luận và bằng chứng

- Production service `nham-nhanh-giai-doan-1`, project `5421b64d-f4b2-4d31-b03a-1f8ddf87ea05`, environment `production`. Railway environment-status: Online, 1/1 replica chạy, không recent failure hoặc pending change.
- Deployment hiện hành `39606c7e-0584-4bf4-972f-19a4837ca2e2`, source main `8647a26ff0ade8978c9b8b9c6ecfa1dcb3552096`, tạo 15:10:53 VN, trạng thái SUCCESS 15:11:22. Đây là trạng thái quan sát được từ Railway, không phải deployment do chat này thực hiện; mốc CURRENT trước đó chỉ ghi release staging.
- Runtime log: dừng container 15:11:18, bắt đầu container mới 15:11:19, ứng dụng báo nghe cổng 3001 lúc 15:12:57. Chậm khởi động khoảng 98 giây.
- HTTP log trả về 101 dòng trong cửa sổ yêu cầu 15:08–15:15: 76 dòng 502 với `connection refused`, từ 15:11:36 đến 15:12:56; 200 đầu tiên trong mẫu lúc 15:12:57. Không coi đây là toàn bộ số request: API có giới hạn và filter không loại được status khác trong kết quả.
- Kiểm tra HTTPS trực tiếp sau đó: website `/` HTTP 200 (~0,28 s), backend `/health` HTTP 200 (~0,25 s), `ok:true`, storageReady, database ready+writable, error null. `/api/health` không phải endpoint health của ứng dụng (404).
- Source checkout `work/sprint-result-20261031`, branch `codex/blitz-tower-results-20261101`, HEAD `8647a26`, sạch lúc kiểm tra. `server/boot.ts` đợi backup production trước import server; health xác nhận backup mới thành công lúc 15:12:49, gzip 465.776.855 byte. Backup/khởi tạo trước mở cổng giải thích cửa sổ 502; chưa có tracing để chia thời gian từng công đoạn.
- Không tìm thấy log khớp ENOSPC/SQLITE_FULL/OOM/out of memory/capacity trong truy vấn deploy từ 07:00 VN đến lúc kiểm tra. Kết quả âm tính này không bảo đảm mọi sự cố lịch sử đều được loại trừ.

## Dung lượng cần theo dõi riêng

Railway metrics cửa sổ 3 giờ: CPU max ~0,77 / limit 8 vCPU; memory max và mẫu cuối ~6,88 / limit 8 GB. Mẫu cuối metrics có thể chậm so với container vừa lên; không dùng nó thay heap tức thời. Health sau phục hồi báo heap ~89 MB.

DISK_USAGE_GB mẫu cuối ~4,96 GB, volume cấu hình `sizeMB:5000`; health filesystem còn 455.491.584 byte (~455 MB, ~434 MiB). Không tính phần trăm từ hai đơn vị cấu hình/metrics chưa xác nhận tương đương. Disk còn ít nhưng DB vẫn ghi được và backup vừa thành công; chưa có bằng chứng nó gây lần gián đoạn này.

Điểm tiếp tục: kiểm kê dung lượng volume/backup chỉ đọc và chọn tăng dung lượng hoặc điều chỉnh lưu trữ phù hợp; tối ưu thời gian startup và kiểm tra healthcheck readiness trước phát hành riêng. Không tự bỏ backup bảo vệ migration hoặc xóa dữ liệu.

Nguồn: Railway connector environment-status, list-deployments, describe-service, get-service-metrics, get-logs; HTTPS health; source đúng HEAD. Trang công khai https://status.railway.com/ lúc đọc vẫn có thông báo recovery sau sự cố 21/10, bản cập nhật gần nhất hiển thị 29/10; không có bằng chứng từ trang đó rằng capacity gây lỗi của service này.

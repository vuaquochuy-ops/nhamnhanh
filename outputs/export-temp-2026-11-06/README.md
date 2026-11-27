# Dọn snapshot phân tích trung gian · 06/11/2026

**Production `bb13658` và staging `e67b08f` đã SUCCESS, kiểm tra runtime qua.** Giữ toàn bộ patch `9fc984b` và main `6876e0b`. Bản này không thay report/gameplay hoặc backup hint.

Sau khi gzip pipeline kết thúc thành công, worker xóa plain `analytics.sqlite` trong scratch riêng trước khi gửi manifest hoàn tất. HTTP chỉ phục vụ `.gz`, nên giữ plain copy nhiềuGB trong suốt một lượt download chậm/đồng thời là dư thừa. Parent vẫn dọn gzip+folder khi stream đóng/abort. Cleanup plain thất bại vẫn để parent dọn, không phá gzip hợp lệ.

Giữ gzip setting, tên file tải, schema, allowlist privacy, quyền analytics:read, cutoff/manifest/counts và cách CLI thay snapshot nguyên tử. Không lấy mẫu, cắt lịch sử, đổi raw log hoặc xóa source DB. Đây là giải phóng file tạm; không mặc định toàn bộ kích thước file là RAM resident hoặc tiền đã tiết kiệm.

## Kiểm chứng

- Lifecycle: plain file không còn **trước download**, gzip/CRC/SQLite integrity/manifest128 dòng và từng JSON/Unicode khớp; sentinel private column/users không xuất; source file hash giữ nguyên; parent cleanup cuối vẫn xóa folder.
- Real HTTP→gzip→SQLite CLI trên fixture: read key riêng, permission/expiry/revoke/rate boundaries, cập nhật/xóa dòng thấy được trong snapshot mới, lỗi không ghi đè snapshot cũ, một worker, không log token. Hardening/backup/report/socket qua.
- TypeScript server qua. Source trước đó9fc984b đã158/158full suite; với thay đổi worker này chạy các suite lifecycle/analytics/hardening liên quan, không gọi đó là159full suite.
- [Linux/Node22 CI](https://github.com/vuaquochuy-ops/nham-nhanh-giai-doan-1/actions/runs/42245784884) SUCCESS, bao gồm lifecycle mới và backup/hardening. [Checks](qa/checks.json).
- StagingRailwayf438ca3c SUCCESS; DB/backup/cache khỏe22:50:38. Không kéo snapshot người chơi production chỉ để test lifecycle; kiểm bằng fixture + source/deployment identity.

[Staging health](qa/staging-verified.json). Production Railway `f2b23697-98ec-4d05-8029-028c4a1eb3cb`, main đúng commit `bb136585be34130cb806e58ff51152ad1b9a6019`; [runtime khỏe 22:56:57 VN](qa/production-verified.json): ready+writable/error=null, backup mới thành công và cache advice không lỗi. [Health cuối](qa/production-final-health.json) vẫn khỏe, frontend HTTP 200. Có 502 từ 22:52:59 tới trước mẫu khỏe 22:56:24 khi khởi động. [Safety CI đúng main commit](https://github.com/vuaquochuy-ops/nham-nhanh-giai-doan-1/actions/runs/42247081212) qua; CI Expo Doctor cũ còn lỗi patch baseline.

Giới hạn: chưa đo riêng byte page-cache giảm khi download dữ liệu thật; không hứa giảm đủ 4,6 GB RAM cho mỗi lượt. RAM phải theo dõi trên Railway và bill theo usage thực.

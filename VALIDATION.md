# Kiểm tra bộ context

Hoàn tất kiểm tra lúc 00:04 ngày 23/10/2026, giờ Việt Nam. Nội dung nguồn được tổng hợp tới 22/10/2026.

- 113 file snapshot khớp toàn bộ SHA-256 trong sources/MANIFEST.json, gồm ảnh CTA effect bổ sung từ Downloads.
- Các link nội bộ trong tài liệu mới soạn đều có đích tồn tại.
- Tất cả JSON trong hub parse được.
- 74 trạng thái trong flow UI đều có ảnh được tham chiếu.
- Không phát hiện các mẫu khóa riêng/token cụ thể trong file text đã gom. Đây là kiểm tra mẫu, không phải chứng nhận quét bí mật toàn diện.
- Clone game main a681f7c có working tree sạch; refs staging 393ff8b và native 64610c8 có sẵn.
- Inventory có 34 chat và 1.276 file pointer; không tương đương đã đọc toàn bộ nội dung.

Chạy lại từ thư mục Project:

```sh
node scripts/verify-context.mjs
```

Không chạy lại test ứng dụng hoặc kiểm tra dashboard live trong lượt migration. Kết quả test code/deploy trong tài liệu là bằng chứng được dẫn từ chat nguồn. Không thay code, runtime, credentials hay dữ liệu production.

Hub có Git repository local riêng; game/ là clone riêng và được .gitignore ở hub. Chưa đặt remote/push hub lên dịch vụ nào.

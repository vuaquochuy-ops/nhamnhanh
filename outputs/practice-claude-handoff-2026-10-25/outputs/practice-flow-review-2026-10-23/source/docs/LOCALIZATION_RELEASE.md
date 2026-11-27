# Phát hành song ngữ · 19/10/2026

Chủ game đã yêu cầu phát hành web và build app mới lên TestFlight tại chat tiếng Anh (`01a15353-9362-79e2-93a8-162068245d64`). Lượt này chat đó là đầu mối duy nhất; quyết định này thay chỉ định chat Viết ipad phụ trách build8 trước đây. Không build/submit thêm chỉ vì chưa thấy bản mới trong TestFlight.

- Web: https://nham-nhanh.vercel.app, payload `b0a9425b568b330107b13e6f866c09f780fcad3c`, Vercel deployment `7171971962` success. Đã đọc bundle công khai có catalog Anh, preference và các trang hỗ trợ/quyền riêng tư mới.
- Backend: API preference/email Anh lên trước tại `ea5a3f0`; deployment payload đầy đủ `7171967260` success. `/api/me` trả200 và `/api/account-language` không đăng nhập trả401 qua proxy production, không tạo dữ liệu người chơi.
- App: **1.0.0 (9)**, EAS build `3c17df08-00e3-40b8-989e-4d598bf6926a` FINISHED, signed source `d24c0cda88484159f630bec7d0a8e7d83624ca12`.
- **Một submission được tạo**, ID `12739e32-c6f3-494c-97d5-dac73fd0d1b9`, FINISHED/upload Apple lúc11:03:37UTC19/10. **Đã đọc trực tiếp Apple lúc11:06:25UTC19/10: `processingState=VALID`, `internalState=IN_BETA_TESTING`, chưa expired; sẵn sàng cài qua TestFlight nội bộ.**
- EAS từ chối tùy chọn `--what-to-test` vì Enterprise-only trước khi tạo submission; đã đọc danh sách xác nhận không có build9 rồi bỏ tùy chọn này. Lần bị từ chối không upload binary. Không dùng lỗi tính năng đó làm lý do gửi lại submission đã có.

## Hành vi và kiểm chứng

Mặc định tiếng Việt bất kể thiết bị/trình duyệt. Vào Tài khoản → Ngôn ngữ → English; lựa chọn khách lưu trên thiết bị và tài khoản đồng bộ giữa web/app. Chọn Tiếng Việt để đổi lại. Không có Theo thiết bị. NGU→DUMMY, VÃI→WOW; hiệu ứng/âm giữ, chỉ co chữ dài cho vừa vùng tác động. Apple Pencil hiện có giữ nguyên; prototype UI đang thảo luận trong chat Viết ipad chưa được ghép.

Source app65 suite qua; source web61 suite qua, TypeScript app/server và web export qua. Web kiểm kê1.178 khóa/không thiếu bản Anh và128 lượt dựng màn; native kiểm kê1.322 khóa/168 lượt dựng màn, không đánh đồng host fixture với máy thật. Bản web chỉ ghép localization vào source web hiện hành: không có diff engine/net/audio, không đưa nguyên nhánh native lên main. Native build9 giữ refine/bút từ build8.

Khi cài, thử đổi Anh/Việt, mở lại và đăng nhập trên web/app, các mode/luật/đề dài, NGU/VÃI/combo/nhạc/rung, bàn phím nhanh và Pencil trên iPad thật. Chưa gửi App Review, chưa phát hành App Store hoặc sửa metadata tiếng Anh của App Store. Build9 đã sẵn sàng thử nội bộ; không mở thêm submission cho binary này. GitHub CI payload b0a9425 đã success.

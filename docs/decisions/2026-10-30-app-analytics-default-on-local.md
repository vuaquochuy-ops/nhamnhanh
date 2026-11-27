# Bỏ câu hỏi analytics, legitimate interests trong policy — local

Cập nhật 04/11/2026: **Huy chốt giữ analytics bật sẵn (`c6351d9`) trong bản app 1.0.1** ("Giữ bật sẵn"), sau khi được nhắc lại rủi ro pháp lý chưa đóng và việc phải sửa App Privacy. Đây là quyết định sản phẩm; đánh giá pháp lý bên dưới không đổi. Việc kèm theo khi phát hành 1.0.1:
- Sửa App Privacy trên App Store Connect cho khớp hành vi mới (Huy tự bấm Publish).
- Đưa đoạn policy VI/EN trong `public/privacy*.html` của `c6351d9` lên web production, vì app dẫn tới policy trên web. Cần lệnh production riêng. Huy chốt 04/11: web **không** thêm công tắc. Câu hướng dẫn tắt trong policy sửa thành "Trong ứng dụng Nhẩm Nhanh trên iPhone, iPad và Android, bạn có thể tắt tại…" (chi tiết ở kế hoạch 1.0.1 mục 7).
- Giữ công tắc tắt trong Tài khoản và tôn trọng các lựa chọn tắt đã lưu.


30/10/2026. **Quyết định sản phẩm của Huy: đã chốt triển khai local, chưa phát hành.**

Nguồn: sau khi đọc/trao đổi đánh giá khả năng mặc định bật, Huy yêu cầu “thêm vào legitimate interest trên policy, bỏ toàn bộ phần hỏi tracking”, rồi yêu cầu tiếp tục. Đây là lựa chọn mới nhất, thay phần thẻ consent/opt-in trước đó trong phạm vi app candidate. Không có ủy quyền TestFlight/production mới.

Đã bỏ thẻ và hai nút xin phép, cập nhật policyVI/EN có phạm vi luật áp dụng; analytics client mặc định bật sau khi đọc preference. Giữ switch Tài khoản để tắt và giữ các opt-out đã lưu. Không ghi trạng thái chưa chọn thành consent. Giữ filter tên hẹp đã thống nhất trước đó.

[Implementation/source/QA/preview/giới hạn](../../outputs/app-analytics-default-on-2026-10-30/README.md): nền dc1fa43/codex/app-store-consent-20261030 +9filepending, chưacommit;10suite/TS/browser qua. Chưa máy thật, port main/backend, build/upload/deploy.

**Tách lựa chọn sản phẩm và xác nhận pháp lý:** [đánh giá căn cứ](../../outputs/app-data-consent-audit-2026-10-30/default-on-assessment.md) vẫn chưa thiết lập ngoại lệ đủ để khẳng định toàn bộ raw analytics default-on hợp lệ tạiVN. Thêm chữ legitimate interests không đóng khoảng trống đó. Policy ghi điều kiện áp dụng, không phải chứng nhận Apple/pháp luật đã chấp thuận. Server/MLKit/retention chưa được giải quyết ở vòng bỏUI.

# Analytics tự chọn và giữ tự do đặt tên

> Thay thế phần analytics/UI lúc19:28VN bởi [quyết định default-on/no prompt mới nhất của Huy](2026-10-30-app-analytics-default-on-local.md). Phần filter tên hẹp giữ; các mô tả opt-in/thẻ phía dưới là lịch sử, chưa từng phát hành.

> Cập nhật 30/10 19:07 VN: Huy xác nhận giữ thẻ Home hiện tại, thu nhỏ/bỏ chữ thừa; đã làm local. [Bản compact/QA](../../outputs/app-consent-inline-2026-10-30/README.md). Không chuyển sang popup một nút/checkbox; đề xuất đó trong chat chưa được chọn. Chưa TestFlight.

> Cập nhật 30/10 19:03 VN: Huy đồng ý triển khai local **thẻ Home không modal** theo phương án chat. [Source/preview/QA](../../outputs/app-consent-inline-2026-10-30/README.md). UI local đã thay modal, gate client giữ; chưa giải quyết đầy đủ server/SDK và chưa phát hành. Phần mô tả modal cũ dưới đây là lịch sử.

> Cập nhật audit 30/10 18:52 VN: [ma trận dữ liệu và bằng chứng](../../outputs/app-data-consent-audit-2026-10-30/README.md). Phạm vi triển khai/UI tiếp tục là Draft; gate client local chưa bao phủ toàn bộ server/SDK. Chưa build/upload TestFlight.

**Cập nhật 30/10 18:44 VN — Đang xem xét lại phần analytics/UI consent.** Huy yêu cầu chưa push/upload TestFlight và làm rõ minimum Apple, nhấn mạnh giá trị dữ liệu và không chia sẻ với bên thứ ba. Hộp hỏi opt-in bên dưới là source local đã làm, không còn là lựa chọn release đã chốt. Chưa thay/revert source hoặc ngừng analytics production. ATT không tự áp dụng cho first-party analytics; consent/căn cứ hợp lệ theo5.1.1(ii) là vấn đề riêng. Không suy no-sharing hoặc nhãn privacy đã Publish là đủ để miễn consent. Phương án không popup/default-on chỉ là Draft có điều kiện cần xác lập căn cứ luật phù hợp; chưa được triển khai. MLKit metrics theo Google là giới hạn thực tế riêng của lời khẳng định “không có bất kỳ dữ liệu nào ra bên thứ ba”.

Trạng thái hiện tại: **Phần tên/filter hẹp giữ theo yêu cầu Huy; phạm vi analytics/UI đang xem xét lại. Implementation local chưa phát hành.** Các mục phía dưới ghi lại phương án đã implement trước khi Huy yêu cầu audit lại, không tự là chốt release mới.

Nguồn: trong chat rà cuối App Store, Huy muốn người dùng tự do đặt tên, chỉ sửa tối thiểu theo yêu cầu Apple; đồng ý phương án analytics tự chọn và hỏi liệu còn theo dõi được action. Quyết định mới ưu tiên cho phạm vi này hơn policy race-only và analytics always-on trước đó.

## Phương án đã implement local trước yêu cầu xem xét lại

- Giữ tên tự do/tiếng lóng/từ tục thông thường; không dùng bộ lọc ngữ nghĩa rộng hoặc phạt tự động theo số report. Bổ sung một số mẫu từ/cụm từ rõ ràng thuộc thù ghét, tình dục lạm dụng và đe dọa trực tiếp, cùng report/block/operator moderation hiện có. Apple1.2 không công bố một minimum blacklist; danh sách nhỏ là lựa chọn implementation thận trọng, không phải Apple đã duyệt phạm vi hoặc bảo đảm bắt mọi vi phạm.
- Analytics hành vi của Nhẩm Nhanh mặc định tắt đến khi người dùng Cho phép. Không cho phép vẫn chơi/lưu/chấm/xác minh/đồng bộ bình thường. Trong Tài khoản → Quyền riêng tư có thể đổi lựa chọn, kể cả chơi khách. Lựa chọn theo thiết bị và giữ khi đăng nhập/đăng xuất.
- Chỉ action từ thời điểm đồng ý được đo: màn đã mở, thao tác, ván chơi, thời gian, thống kê kỹ năng và lời mời khảo sát tự động. Không lưu trước rồi gửi bù sau khi được phép. Khi rút đồng ý: ngừng gửi, bỏ hàng đợi chưa gửi, hủy request analytics/khảo sát tự động đang chờ và bỏ identity/checkpoint analytics local liên quan. Request server đã nhận không thể thu hồi bằng hủy transport.
- Dữ liệu gameplay/account thực sự cần cho chức năng tiếp tục hoạt động; không thêm đường gửi action khác để lách lựa chọn. Góp ý chủ động vẫn dùng được, khi analytics tắt dùng mã RAM thay vì tạo persistent visitor mới. Dữ liệu lịch sử server giữ nguyên; xóa theo luồng account/support hiện có khi người dùng yêu cầu.
- Báo cáo analytics chỉ đại diện nhóm đồng ý; không suy thiếu sự kiện thành 0 hoặc coi họ là toàn bộ người chơi. Số ván/kết quả authoritative và play/action analytics là hai nguồn có phạm vi khác nhau.

## Giới hạn chưa đóng

Google ML Kit diagnostics là đường riêng, không được công tắc first-party này chứng nhận tắt. Đã kiểm tra disclosure/terms chính thức nhưng chưa xác lập API opt-out được hỗ trợ; không sửa Pencil SDK/recognition trong phạm vi này. Cần đánh giá riêng trước khi kết luận privacy compliance toàn bộ app. Quyết định này không duyệt creative, giấy phép Việt Nam, vùng phát hành, upload, push, deploy hoặc App Review.

Source local `dc1fa438811fa8b9617079c7095e1867a2f86681`, nhánh `codex/app-store-consent-20261030`, checkout `work/app-practice-key-fix-20261029`, trên source TestFlight21 `ea49fae`. [Bàn giao và kiểm thử](../../outputs/app-store-consent-2026-10-30/README.md). Build TestFlight21 và production vẫn chưa có sửa này. Phải port delta backend/public policy vào nhánh release hiện hành, không deploy cả backend cũ trong native checkout.

Nguồn Apple: [1.2](https://developer.apple.com/app-store/review/guidelines/#user-generated-content), [5.1.1(ii)](https://developer.apple.com/app-store/review/guidelines/#data-collection-and-storage). SDK: [Google ML Kit disclosure](https://developers.google.com/ml-kit/ios-data-disclosure).

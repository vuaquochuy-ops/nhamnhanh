# Research cho guide reviewer v2 — 30/10/2026

## Kết luận thiết kế

Guide phải là kịch bản dùng app đầy đủ: đường vào → hành động cụ thể → điều kiện truy cập → kết quả quan sát. V1 dành riêng một trang cho luyện, trong khi ba mode solo chỉ được tóm tắt; thiếu vòng đầu–cuối của từng mode, thiếu bước Ready/cumulative session của nhóm, thiếu Temple/share. V2 sửa cấu trúc, không chỉ thêm ảnh trang trí.

## Nguồn Apple (quy định/hướng dẫn chính thức)

1. [Provide information for a complete review](https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review): concept/business/audience, model+OS máy đã thử, dịch vụ, hardware, khác biệt vùng, demo đang hoạt động và tài liệu pháp lý thích hợp. Áp dụng: quick map, yêu cầu từng luồng, không bịa máy/OS đã thử.
2. [Tips for preventing common review issues — App Review team](https://developer.apple.com/videos/play/tech-talks/10885/), đặc biệt khoảng 3:30–9:30: giải thích rõ giá trị/tính năng và cho quyền truy cập toàn app, cả có/không tài khoản; demo có dữ liệu liên quan có ích nếu phù hợp; reviewer dùng thiết bị thật. Câu chuyện Turtlr/R-bit trong video là minh họa của Apple, không gọi là hai case khách hàng thật. Áp dụng: mode riêng, guest/demo, mô tả fresh-account/provisional states, second-device readiness. Không suy thành mọi app cần data1năm.
3. [Guidelines](https://developer.apple.com/app-store/review/guidelines/), 2.1/2.3.1: binary/metadata hoàn chỉnh, backend live, tính năng mô tả cụ thể và truy cập được. PDF là tài liệu hỗ trợ, không thay khả năng dùng bản gửi hoặc tự bảo đảm phê duyệt.

## Kinh nghiệm người đã tự báo được duyệt

Đây là lời kể ngôi thứ nhất, không có quyền truy cập hồ sơ Apple riêng để xác minh nguyên nhân được duyệt; không dùng như thống kê hoặc bảo đảm kết quả.

| Nguồn | Điều người viết kể | Điều áp dụng cho Nhẩm Nhanh |
| --- | --- | --- |
| [Mindbrake: approved on first submission](https://www.reddit.com/r/appledevelopers/comments/1tisu0l/apple_approved_my_app_on_the_first_submission_no/) | Notes là full test script; chỉ rõ từng bước tới core loop và cách review khi từ chối quyền Screen Time. Người viết dẫn App Store id6766659926; web tool không fetch được listing ở lượt này, không dùng để khẳng định độc lập trạng thái listing. | Viết bước và expected result cho từng mode; nói rõ guest/Pencil optional và nhu cầu thiết bị thứ hai. Không thêm mock/demo bypass vì app này không dùng FamilyControls. |
| [TwoShot: three rejections before approval](https://www.reddit.com/r/appledevelopers/comments/1sp6ln3/3_rejections_before_my_first_iap_app_got_approved/) | Reviewer không tìm được luồng mua bị giấu; tác giả bổ sung step-by-step review instructions rồi báo được duyệt. | Mọi tính năng đều có đường vào cụ thể. Không sao chép yêu cầu paywall/IAP vì Nhẩm Nhanh không có IAP. |
| [Approved on first try, after previous cycles](https://www.reddit.com/r/iosdev/comments/1vb0zqx/finally_got_my_ios_app_approved_on_first_try/) | Nhấn mạnh notes chi tiết, quyền truy cập và đủ assets. Một số khẳng định EULA trong thảo luận gắn với subscriptions. | Giải thích input/hardware/network. Không nâng quy tắc subscription/EULA thành yêu cầu chung cho game miễn phí. |

## Những thay đổi cụ thể của v2

- 10 trang có mục lục liên kết/bookmarks: bản đồ review; Sprint; Brain Burn; Tower Climb; Practice;1v1;Group Race;Temple/records/share;account/language/safety;Pencil/audio.
- Ba mode solo có entry, cơ chế thao tác, điều kiện kết thúc và expected results riêng. Có ảnh gameplay/results khi nguồn thật có.
- 1v1 tách nhóm; chỉ rõ cả hai bên phải Ready. Nhóm2–8 người,30câu/3tim/tối đa3phút; điểm từng ván/cả buổi và chốt buổi có đồng thuận.
- Temple/NQ giải thích bậc1 so với journey, provisional trước60câu hợp lệ, NQ không phải IQ; kết quả có share sheet.
- Guide không cần tài khoản có sẵn1năm; mô tả kết quả có thể quan sát từ một ván và trạng thái tài khoản mới. Không tự nạp dữ liệu hay chơi trên production.
- Dùng capture nguồn/khung hình video của Huy; sơ đồ nhóm/account được thể hiện rõ là sơ đồ thao tác, không giả screenshot. Không dùng web UI cũ thay native hiện hành.

## Đối chiếu app

Source build21: `work/app-practice-key-fix-20261029`/`ea49fae2344c761cd8f820980b1995fdd6b5cd32`; docs/product/gameplay.md và source modes/run/tower/group, NativeHome/Friends/Temple, GroupScreen, RoomView/ResultScreen, AccountScreen/PlayerSafety. Runtime server vs6 ưu tiên bằng chứng27/10, không mô tả combat-B cũ theo hằng vs7 của client.

Không đổi source/policy, không chạy thêm ván, không upload/gửi Apple. Các rủi ro UGC/license/vùng/QA máy thật đã ghi vẫn độc lập với chất lượng guide.

# File trực quan cho App Review — v2, 30/10/2026

**Đã dựng lại theo yêu cầu Huy: đầy đủ mọi chế độ, có nghiên cứu Apple và kinh nghiệm người tự báo được duyệt. Huy báo đã tự đính kèm PDF (user-confirmed; chưa kiểm tra độc lập persistence).** PDF hiện hành: [Nham-Nhanh-App-Review-Guide.pdf](../../output/pdf/Nham-Nhanh-App-Review-Guide.pdf), 10 trang, 4.969.376 bytes (~4,97 MB). Bản 5 trang cũ lưu ở [history/v1](history/Nham-Nhanh-App-Review-Guide-v1.pdf).

## Nội dung

| Trang | Luồng review |
| --- | --- |
| 1 | Bản đồ các tính năng, mục lục có liên kết, guest/demo và yêu cầu thiết bị |
| 2 | Nước Rút / Sprint: vào game, 20 câu đúng, phạt, kết quả, chơi lại và bậc |
| 3 | Cháy Não / Brain Burn: 60 giây, điểm/combo/phạt, kết quả và chơi lại |
| 4 | Leo Tháp / Tower Climb: tim, tầng/boss, điều kiện kết thúc và chơi lại |
| 5 | Góc luyện tập: thư viện, ví dụ Nhân 11, các bước hướng dẫn/kiểm tra và mở lại |
| 6 | Đấu 1v1: hai thiết bị, mã phòng, cả hai Ready, kết quả, thống kê và tái đấu |
| 7 | Đua nhóm: tạo/tham gia, Ready, ván đua, bảng điểm ván/cả buổi, chốt buổi |
| 8 | Ngôi đền: các bảng xếp hạng, hành trình cá nhân, NQ tài khoản mới và chia sẻ |
| 9 | Demo/sync, tạo/khôi phục/xóa account, report/block/unblock, ngôn ngữ và hỗ trợ |
| 10 | Pencil tùy chọn: chuẩn bị model, viết đáp án, chuyển phím; kiểm tra âm thanh |

Mỗi luồng có đường vào, hành động cụ thể, điều kiện và kết quả cần thấy. Multiplayer dùng guest hoặc account khác trên máy thứ hai; sync dùng cùng account. Luồng xóa hướng dẫn dùng account tạm riêng để giữ demo hoạt động.

## Nghiên cứu và đối chiếu

[Research đầy đủ](reviewer-guide-research.md) ghi nguồn, điều áp dụng và giới hạn. Ưu tiên [Apple Complete review](https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review), [Tech Talk của App Review](https://developer.apple.com/videos/play/tech-talks/10885/) và Guidelines 2.1/2.3.1. Kinh nghiệm Mindbrake/TwoShot được ghi rõ là lời kể ngôi thứ nhất; không coi là bằng chứng bảo đảm được duyệt hoặc sao chép quy tắc IAP/Screen Time sang game này.

Áp dụng: giúp reviewer tiếp cận toàn app, có hướng dẫn từng bước thay vì chỉ mô tả ý tưởng, demo hoạt động và giải thích trạng thái phụ thuộc điều kiện. Không tự bỏ backend, thêm lịch sử giả một năm, đổi vùng EU/trader hoặc thêm social login theo bài Threads.

## Nguồn và giới hạn

- Đối chiếu source build21 ea49fae2344c761cd8f820980b1995fdd6b5cd32 tại checkout work/app-practice-key-fix-20261029 và tài liệu gameplay hiện hành. Runtime multiplayer đối chiếu bằng chứng server vs6, không mô tả combat-B cũ.
- Ảnh UI từ capture đã có trong gói creative; các khung hình gameplay/result/Pencil từ video gốc của Huy. Không dùng nét viết marketing dựng lại. Group/account dùng sơ đồ thao tác, không giả screenshot.
- PDF không chứa credential demo, contact riêng hay mã phòng đang hoạt động. Public nicknames minh họa trận 1v1 là capture đã dùng cho creative; tên người chơi trên Temple được làm mờ. Tiến trình trong ảnh không phải dữ liệu sẵn có của account demo mới.
- Đây là hướng dẫn điều hướng, không phải chứng nhận QA mọi thiết bị/OS. Không phát sinh ván chơi production, thêm sample data, sửa app/policy hoặc build mới.
- PDF hỗ trợ reviewer; không thay Notes/credential, giấy phép Việt Nam hoặc việc đáp ứng yêu cầu UGC.

## QA và tái tạo

Đã render và xem đủ 10 trang bằng Poppler; các trang sửa cuối 6/7/9/10 được xem lại. Không thấy cắt/tràn/chồng chữ; font Unicode và text bounds qua kiểm tra. Có 10 bookmarks, 9 liên kết mục lục và liên kết trở lại bản đồ. Không thử trên mọi PDF reader hoặc in giấy.

- [QA và SHA256](guide-qa.json)
- [Provenance v2](guide-provenance-v2.json)
- [Script tái tạo v2](build-review-guide-v2.py); script v1 giữ riêng để truy vết, không dùng để ghi đè bản hiện hành.

## Huy tự gắn vào hồ sơ

1. iOS App Version 1.0 → App Review Information → Attachment → Choose File, chọn PDF đã soát.
2. Lưu nếu nút Save bật. Trong Notes có thể ghi: Please see the attached Nham-Nhanh-App-Review-Guide.pdf for a step-by-step walkthrough of all solo modes, practice, 1v1, Group Race, records, account controls and optional Pencil input.
3. Credential vẫn ở Username/Password. Bổ sung model/OS đã thử thật vào Notes; không ghi password vào PDF.

Huy xác nhận đã tự đính kèm PDF. Codex chưa upload/Save/Add for Review/Submit for Review thay Huy; chưa commit/push/deploy. Notes mới khớp PDF nằm trong review-notes-en.txt; chưa xác nhận Huy đã dán/lưu Notes mới.

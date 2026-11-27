# App Review 1.0.1 (36)

Đã hoàn tất theo yêu cầu Huy. Kiểm lại 15:14 VN ngày 06/11/2026: **WAITING_FOR_REVIEW**, chưa Apple duyệt. Bản App Store đang phân phối vẫn **1.0 (21)**, xác minh trực tiếp qua Apple tại [baseline](distributed-baseline.json).

Source `e242378a9f8db6ded647ee79d58162e9b24e5027`, nhánh `codex/app-font-fit-20261106`, checkout `work/app-1.0.1-20261104`, tree sạch. Chưa push Git/merge main hoặc deploy backend/web/OTA production trong lượt phát hành này.

## Binary và gửi duyệt

- EAS `ec566ae3-6c90-4fb2-8fe5-4064c946d58e` FINISHED 14:33:12 VN, profile production/store, channel production, runtime `9752af772aff178859440b543148ea1991d140f7`.
- IPA37.953.128byte, SHA256 `64a9cf34466c6deb4dc9b118eca606d09483c1f12f5ff1ff7c4e7daac1461cf7`. Native signing, embedded bundle/sourceHash và27 WebView assets khớp reference sạch; Apple validate/upload qua, processing VALID.
- Apple build `4d9c25ff-b329-483d-ac98-cc28b5ed90b1`; version `cee6c131-c48e-4864-9ef8-34146cef76c6`; submission cuối `67847867-a3c7-4629-9e16-42f60c1c4364`.
- Giữ AFTER_APPROVAL: Apple duyệt thì tự phát hành. Giữ screenshots, description, Promotional Text, demo account/contact; không ghi credential vào evidence.

## Notes và PDF đã tải lên

[Notes](Review-Notes-1.0.1-36.txt)3.566 ký tự; [PDF 5 trang](../../../output/pdf/Nham-Nhanh-1.0.1-36-Update-Review.pdf)754.565 byte; [QA/hash](pdf-qa.json). Hai tài liệu mô tả đầy đủ thay đổi từ **App Store 1.0 (21) đến 1.0.1 (36)**, không dùng bản35 làm mốc hoặc gọi replacement.

Bao phủ: kết quả/kỷ lục/BXHtheobậc; 1v1 links/history và nhóm/lobby; luyện tậpVI/EN/progress/iPad/Pencil; typography/fit/Home rules;67; account/recovery/privacy/analytics; keyboard/forms/audio/lifecycle; prompt limits/feedback và ExpoUpdates. [Đối chiếu phạm vi](review-coverage.json). PDF có đường thử và kết quả cần thấy, ghi rõ ảnh QA cũ/fixture/schematic, không giả tiến trình tài khoản reviewer.

Attachment `32e60c95-4d6e-41ba-ad29-64b1a910135e` COMPLETE, MD5 `7a8c45e81c4f420a99e0192728a19f22` khớp PDF cuối. Đã render/kiểm5trang, kiểm Notes<=4.000ký tự và đọc lại nội dung Apple chính xác.

## QA, giới hạn và truy vết

Huy đã test local36/source8337140 trên iPhone13ProMax và báo kiểm thử qua. Sau phản hồi ảnh, e242378 bỏ tên tầng phụ khỏi kết quả native; suite solo-result-client và TypeScript qua, source mới đóng vào IPA36. Chưa cài thử riêng IPAAppStore36 trên máy thật. Các giới hạn Android/Pencil/OTA device tải thật vẫn theo [STATUS](../STATUS.md); không nâng thành PASS.

Bản35 đã được rút khỏi hàng chờ. Lượt gửi36 đầu tiên lúc14:52:58VN được rút sau khi Huy yêu cầu so toàn bộ thay đổi với bản đang distribute; cùng binary36, chỉ sửa Notes/PDF rồi gửi lại. Apple chỉ cho một PDF, nên phải gỡ attachment cũ trước khi tải bản mới. Chỉ submission cuối nêu trên đang chờ duyệt.

[Kiểm cuối](final-verification.json) · [Gửi cuối](submitted.json) · [Chọnbuild/tàiliệu](prepared-verification.json) · [IPA](ipa-verification.json) · [Upload](apple-upload-exit.json). Key tạm được xóa sau validate/upload. Reference Metro ban đầu dùng cache cũ; đã xuất lại từ archivee242378/cacheđộclập và đối chiếu khớp trước khi upload, xem [reference-check](reference-check.json).

Điểm tiếp tục: theo dõi kết quả Apple cho submission cuối; chưa có yêu cầu sửa source hoặc phát OTAproduction. Khi sửa tiếp, dùng e242378 hoặc descendant của nhánh này và giữ phạm vi main/staging/native riêng.

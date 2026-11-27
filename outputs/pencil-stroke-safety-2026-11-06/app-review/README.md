# App Review - Nhẩm Nhanh1.0.1 (35)

**ĐÃ GỬI APP REVIEW, WAITING_FOR_REVIEW**, Apple nhận06/11/2026 02:51:49VN.

Huy nói bản35 đã ổn (“Ok ngon rồi”) và yêu cầu đưa lên review, đồng thời sửa attachment để chỉ nêu những phần cập nhật. Yêu cầu mới này cho phép App Review, thay phạm vi chưa gửi review của lượt TestFlight trước. Không build/source mới.

## File đã nộp

- [PDF mới2trang](../../../output/pdf/Nham-Nhanh-1.0.1-35-Update-Review.pdf):733.069byte, MD5 `64ffe86cb1b2076198df19d3789e8a24`, SHA256 `8c1bcb352616324f885faff00e8a0315cdb6dbdcbe201cb9c6c075d6adf333cd`. Rút từ9trang/full tour thành2trang chỉ các thay đổi1.0.1, với đường kiểm tương ứng. Attachment của draft1.0.1 ban đầu trống; bản10trang chỉ còn trong release1.0 cũ. Không xoá attachment lịch sử.
- [Notes mới](Review-Notes-1.0.1-35.txt):1.650ký tự, cùng phạm vi update, một đoạn ngắn về demo/language để vào đúng đường thử. Không đưa credential vào Notes/PDF.
- [Có gì mới VI/EN](whats-new.json): trước đó cả hai trường trống; đã điền mô tả cập nhật kết quả/bảng xếp hạng, link mời/lobby, iPad/Pencil, keyboard/audio/account.

PDF mới chỉ nói các cập nhật kết quả/records/Sprint tiers; invitations/lobby; luyện tập iPad/xoay/CTA English; Pencil clear/retry/hint; các cải thiện form/audio/account/privacy control được nêu gọn. Không kể lại luật3mode, toàn bộ thư viện, safety/deletion hay hướng dẫn app tổng quát. Nút eraser/hint minh hoạ bằng sơ đồ có nhãn SCHEMATIC, không giả là screenshot mới. Ba ảnh từ QA các layout được giữ trongbuild35, có caption/provenance; không gọi đó là ảnh capture build35. [Nguồn](pdf-provenance.json) · [PDF QA](pdf-qa.json). Đã render hai trang, kiểm trực quan, sửa một panel vẽ sai toạ độ rồi render/kiểm lại; bản cuối không chồng/tràn/cắt/glyph lỗi.

## Submission

- App6823474910, version1.0.1ID `cee6c131-c48e-4864-9ef8-34146cef76c6`.
- Build35ID `86d3af6e-bf91-4688-a754-46662f25d16c`, source `8aeb330`, đã TestFlightVALID/IN_BETA_TESTING và Huy chấp nhận để review.
- Submission `c75b0da9-ac1e-4b24-a3d0-4f50c7f934b8`, đúng một item chứa version1.0.1/build35. Apple submittedDate `2026-11-05T19:51:49.44Z`, stateWAITING_FOR_REVIEW; phiên bản cũngWAITING_FOR_REVIEW. [Kết quả gửi](submitted.json) · [Kiểm cuối](final-verification.json).
- PDF attachmentID `051ec508-4464-4449-bec7-23ef3898afe9`, upload/commit và xác nhậnCOMPLETE trước gửi. API upload response ban đầuUPLOAD_COMPLETE, đã chờ/đọc lạiCOMPLETE. Không dùng URL ký tạm/JWT/credential trong báo cáo.
- Giữ nguyên demo username/password và contact đã có trên AppStoreConnect (chỉ kiểm booleans, không in/chuyển credential vào tài liệu). Không login/ghi dữ liệu bằng tài khoản demo trong lượt này.
- Giữ bộ ảnh AppStore, mô tả/storefront metadata khác, AppPrivacy và cấu hình phát hành hiện có `AFTER_APPROVAL` (tự phát hành khi Apple duyệt). Không chỉnh Privacy hoặc thêm tuyên bố thu thập dữ liệu trong lượt này.
- Lần tạo review item API không trả relationship như GET, guard dừng ởREADY_FOR_REVIEW trước khi submit. GET xác nhận đúng một item/version, sau đó gửi cùng submission; không tạo submission trùng.

## Tiếp tục

Chờ Apple review; WAITING_FOR_REVIEW không phải đã duyệt/phát hành. Xem [App Store Connect](https://appstoreconnect.apple.com/apps/6823474910/distribution/ios/version/cee6c131-c48e-4864-9ef8-34146cef76c6) để nhận phản hồi. Cấu hình AFTER_APPROVAL được giữ từ draft trước. Không sửa source/push/merge/web/backend/Android, không tạo binary mới. Tool riêng ignoredwork/app-review-10135 chỉ dùng API key ASC hiện có trong memory để kýJWT, không ghi key ra đĩa.

Quy trình Apple đối chiếu: [Review submissions](https://developer.apple.com/documentation/appstoreconnectapi/review-submissions), [Review attachments](https://developer.apple.com/documentation/appstoreconnectapi/app-store-review-attachments). Submission/attachment thực tế được kiểm bằng API như bằng chứng trên.

## Giữ Promotional Text từ bản1.0 — 02:55VN

Huy hỏi ô Promotional Text trống ở bản1.0.1 có làm mất nội dung bản1.0 hay không. API đối chiếu xác nhận1.0 có VI/EN, 1.0.1 null cả hai; lần chuẩn bị review trước đã thiếu bước đối chiếu trường này. Đã chép nguyên văn Promotional Text từ1.0 sang1.0.1 choVI/en-US, đọc lại khớp từng chuỗi; không đổi WhatsNew hoặc rút/hủy submission. Version/submission vẫnWAITING_FOR_REVIEW. [Trước](promotional-text-check.json) · [Khôi phục/kiểm lại](promotional-text-restored.json).

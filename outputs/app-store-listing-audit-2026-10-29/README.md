# Hồ sơ App Store 1.0 · audit 29/10/2026

Kiểm tra read-only App Store Connect API lúc 15:48–15:50 VN; app `6823474910`, bundle `com.nhamnhanh.app`. Huy báo đã tự thử các luồng và thấy ổn; đây là kết quả QA do Huy báo, chưa phải kiểm thử độc lập của Codex trên máy thật.

## Đã có

- TestFlight 1.0.0 (20) đã `VALID`, external `IN_BETA_TESTING`; [release](../testflight-background-20-2026-10-29/README.md). Bản công khai 1.0 vẫn `PREPARE_FOR_SUBMISSION`, chưa gửi App Review.
- Tên app `Nhẩm Nhanh`, bundle ID và Support URL đã có. URL hỗ trợ/riêng tư tiếng Việt và Anh đều trả HTTP 200 lúc kiểm tra.
- App Info en-US đã lưu Privacy Policy URL. Câu trả lời Age Rating có dữ liệu: contests/profanity `FREQUENT_OR_INTENSE`, user generated content bật, chat/gambling tắt. App Privacy đã được Huy xác nhận Publish trước đây; API hiện tại không chứng minh được nút Publish nên chỉ ghi là user-confirmed.
- [Bản nháp listing Việt/Anh](../../work/app-practice-key-fix-20261029/docs/APP_STORE_LISTING_DRAFT.md) đã chuẩn bị cho thư viện 83 mục, iPad Pencil và multiplayer; chưa ghi vào Apple.

## Còn thiếu hoặc cần xác nhận

1. **Trang sản phẩm:** version 1.0 hiện chỉ có en-US; description, subtitle, keywords, promotional text trống, 0 screenshot. Copyright trống; primary category chưa có; chưa chọn build 20. Cần nhập nội dung Việt/Anh phù hợp bản 20 và ảnh thật từ app. App hỗ trợ iPhone+iPad nên cần bộ ảnh iPhone và iPad 13 inch theo chuẩn Apple.
2. **App Review Information:** appStoreReviewDetail cho bản công khai chưa có. Cần contact name/phone/email, demo account hoạt động nếu reviewer cần kiểm tra tính năng tài khoản, và notes hướng dẫn vào luyện tập, 1v1/nhóm, iPad Pencil. Thông tin beta review trước đây không tự trở thành App Store review detail.
3. **Giá và vùng:** App Price Schedule có base territory USA nhưng API manualPrices trả 404; App Availability V2 trả 404 `NOT_FOUND`. Không kết luận giá là 0 hoặc đã mở Việt Nam. Cần kiểm tra trực tiếp Pricing and Availability, chọn mức giá và vùng phân phối.
4. **Khai báo:** `contentRightsDeclaration` còn null. Cần chọn câu trả lời đúng về quyền đối với nội dung; đối chiếu App Privacy đã Publish và các khai báo Apple hiện hành theo vùng chọn. Age Rating đã có nên rà lại, không khai lại mặc định.
5. **Phát hành:** trạng thái `releaseType=AFTER_APPROVAL` nghĩa là bản công khai được cấu hình phát hành tự động sau khi được duyệt. Khi hồ sơ đủ và quyết định sẵn sàng ra mắt, chọn đúng build 20, Add for Review rồi Submit for Review. Chưa thực hiện bước này.

## Thứ tự nhanh nhất

Chụp ảnh build 20 trên iPhone/iPad → điền listing Việt/Anh từ draft và chọn category/copyright/content rights → hoàn thiện review contact/demo/notes → xác nhận giá/vùng/privacy → gắn build 20 và xem trước trang sản phẩm → gửi App Review. Ghi rõ là bản TestFlight đã được duyệt beta nhưng App Store công khai chưa được duyệt.

Nguồn quy định Apple: [quy trình phát hành](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/overview-of-publishing-your-app-on-the-app-store), [trường cần khai](https://developer.apple.com/help/app-store-connect/reference/app-information/required-localizable-and-editable-properties), [ảnh](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/), [thông tin review](https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review), [privacy](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy).

# Candidate iOS 1.0.0 (19) — 27/10/2026

Đã tiếp tục phần app từ source native8f9db85 (nhật ký luyện ec5476f + màn kết quả Chấm bài). Không sửa gameplay, rule, Pencil hoặc âm thanh; không ghép/deploy backend fixture của app.

## Kết quả đã làm

- Checkout `work/ios-local-device-20261027`, nhánh `codex/ios-store-candidate-20261027`, archive source **64927eb**; các commit sau chỉ cập nhật tài liệu. Nhánh cũ được giữ nguyên, working tree sạch khi kết thúc.
- Xcode Release generic-iOS **ARCHIVE SUCCEEDED**, sau đó local distribution **EXPORT SUCCEEDED**. Không dùng quota EAS, không upload TestFlight/App Store hoặc gửi App Review.
- Candidate **1.0.0 (19)**: App Store audit mới20:58VN trong `apple-audit.json` cho biết latest Apple17 VALID; EAS remote giữ18. Build19 mới là local, chưa đồng bộ counter EAS. Phải kiểm tra lại trước upload hoặc tạo EAS build khác; app.json không thay remote version source.
- Archive: `work/ios-local-device-20261027/work/AppStore/1.0.0-19/NhamNhanh.xcarchive`. Bản archive ký Development để có thể cài thử; IPA export ký Apple Distribution. Không đánh đồng hai loại ký.
- IPA: `work/ios-local-device-20261027/work/AppStore/1.0.0-19/export/NhmNhanh.ipa` (**24.849.301bytes**), SHA256`cf05ad0b15e9a467574f13743bde5d5985605bff03dc7203640ab6be809a0dac`. Verify code signature PASS, correct App Store profile, `get-task-allow=false`, không ProvisionedDevices, đúng bundle/team/build19; main.jsbundle khớp archive byte-for-byte. [Xác minh IPA](ipa-verification.json), [xác minh archive](archive-verification.json).
- Binary có endpoint production, thư viện luyện đóng gói (`www.bundle`), không chứa development ResultFixtures; hỗ trợ iPhone+iPad. Hai bản source Pencil/modules/assets giữ nguyên so với8f9db85.
- Bản nháp listing Việt/Anh đã có83mục luyện, ví dụ/tập/tự kiểm tra, lưu tiếp tục và kết quả multiplayer; cả hai ngôn ngữ qua kiểm tra giới hạn tên/subtitle/promo/description/keywords. [JSON để rà/nhập metadata](listing-draft.json), source `docs/APP_STORE_LISTING_DRAFT.md`. **Chưa ghi lên Apple.**
- Công cụ `scripts/audit-app-store.cjs` đã sửa đường dẫn npm cache bị mất: dùng module cài local hoặc `NHAM_EAS_CLI_ROOT`, chỉ GET Apple; in thêm thời điểm/build status an toàn. `scripts/archive-ios-local.sh` tái tạo archive từ configproduction, từ chối ghi đè candidate có sẵn.
- Kiểm thử syntax Node/Bash/diff qua. Swift Pencil selection24+1000số, timing13ca và feedback20.000stress operations đều PASS. Không chạy lại toàn bộ regression gameplay vì lượt này không đổi gameplay.

## Phần còn cần nghiệm thu

- iPhone13ProMax được ghép đôi, có lúc mất kết nối; kiểm tra cuối thấy tunnel local-network connected nên đã thử cài archive development19. Lệnh cài qua Wi-Fi timeout30giây; **chưa xác nhận build19 đã cài/mở**. Cần nối cáp và mở khóa để cài/QA tiếp. [Trạng thái](device-install-status.json).
- Xcode27.1 và simulator runtimes27.0/27.1 đã có, nhưng runtime chỉarm64 trong khi SDK ink/MLKit hiện loạiarm64Simulator. Build genericx86 đã dừng sau khi xác minh mismatch; không có Simulator visualQA PASS. Chưa sửa/thay SDK Pencil để né giới hạn này.
- Chưa nghiệm thu iPad/Pencil thật, cookies/lưu-resume/đổi tài khoản, game→luyện→quay lại, background/retry, audio, VoiceOver và motion kết quả trên candidate19. Chưa có ảnh App Store chụp từ candidate19.
- Apple version1.0 vẫn PREPARE_FOR_SUBMISSION, chưa chọn build, chỉen-US/description trống/0screenshots/review detailnull; content-rights chưa khai. Pricing/territory trả404 ở các API đã dùng, không kết luận giá/vùng. App Privacy đã được Huy xác nhận publish trước đây, không yêu cầu duyệt lại.

Điểm tiếp tục: nghiệm thu thiết bị trên candidate19 và hoàn tất ảnh/hồ sơ Apple, sau đó mới xác nhận upload/processing TestFlight và App Review theo phạm vi được phép. Chưa có bằng chứng candidate19 đã lên Apple. [Nguồn chi tiết](../../work/ios-local-device-20261027/docs/IOS_STORE_CANDIDATE_2026_10_27.md).

# Cài local iPhone 13 Pro Max — 1.0.1 (36)

Đã build Release và cài trực tiếp lúc 14:01 VN ngày 06/11/2026. Source `83371402f78c7cf39ee2fd04976591519eaac7bd`, nhánh `codex/app-font-fit-20261106`, checkout nguồn sạch. Build dùng bản sao source trong `work/app-1.0.1-20261104/work/font-fit-iphone36/source`.

Xcode `BUILD SUCCEEDED`. Apple Development signing/provisioning đúng iPhone, bundle `com.nhamnhanh.app`, version 1.0.1/build 36, 27 tài nguyên WebView đã kiểm. Đọc lại danh sách app từ iPhone đúng số 36. Launch thành công PID 10849, tiến trình vẫn chạy ở lần đọc kiểm tiếp.

Chọn OTA channel `preview` cho bản cài thử. Runtime `9752af772aff178859440b543148ea1991d140f7` khớp bảng fingerprint của source, launch wait 0 ms. Backend/site lấy từ profile production đã dùng cho các bản local trước. Preview đang có chỉ thị về bundle nhúng từ lượt diễn tập trước.

Ổ có trên 8 GiB trước khi chạy. Mức thấp nhất khi Pods khoảng 23,64 GiB, khi build khoảng 21,72 GiB, sau cài còn khoảng 22 GiB. CocoaPods và dependencies khôi phục trong thư mục QA riêng do bản cài cũ đã được dọn. Bản nguồn giữ nguyên.

App đã mở trên iPhone để Huy thử tăng cỡ chữ hệ thống, chơi câu dài, mở luật cả ba chế độ và Luyện tập. Việc chơi/đọc font trên máy thật và nhận OTA sau khi đóng mở còn cần Huy nghiệm thu. Lượt này không upload TestFlight, App Review hoặc publish OTA mới.

[Kiểm binary](app-verification.json) · [Cài đặt](iphone-install.json) · [Đọc lại bản](iphone-version.json) · [Mở app](iphone-launch.json) · [Tiến trình](running-app.json)

Binary local nằm tại `work/app-1.0.1-20261104/work/font-fit-iphone36/DerivedData/Build/Products/Release-iphoneos/NhmNhanh.app`. Log đầy đủ ở `work/app-1.0.1-20261104/work/font-fit-iphone36/xcodebuild.log`.

# Tiếp tục cài bản 1.0.1 local

Dùng worktree `work/app-1.0.1-20261104` trên `codex/app-1.0.1-20261104`, HEAD `12d5269` (module iOS phục hồi hiệu ứng), JS/runtime phòng chờ `f8a0a7c`. Kiểm `git status --short` và `df -h .` trước lượt chạy. Bắt đầu khi có đủ chỗ cho cả tệp tạm và output. Dừng khi dung lượng xuống dưới 8 GiB. Chạy hai hệ tuần tự.

## Hiện có bản cài

- iOS `work/DerivedData/Build/Products/Release-iphoneos/NhmNhanh.app` · 1.0.1 (26) · Apple Development. Dùng luôn sản phẩm đã build và xác minh. Build 26 đã cài/mở trên iPadOS 18.7.8. iPhone vẫn 24. Profile development gồm cả hai máy. Build 25 là bản chẩn đoán tạm đã được thay bằng 26, không chứa trong source cuối.
- Android `android/app/build/outputs/apk/release/app-release.apk` · 1.0.1 (5) · ký debug local. Đã cài và mở Home trên Pixel_8. Khi Android thật kết nối, lấy đúng serial từ `adb devices -l` rồi dùng `adb -s <serial> install -r <apk>`. Xác minh version và mở app. Chỉ chạy lại build khi nguồn hoặc binary cần đổi.

## Kiểm kê trước mỗi lượt build

Dùng `eas build:list --limit 10 --json --non-interactive` và truy vấn chỉ đọc `node work/audit-submissions.cjs`. Ghi lại thời điểm, build/version và trạng thái, bỏ URL log có chữ ký. iOS kiểm App Store Connect qua `scripts/audit-app-store.cjs` với `NHAM_EAS_CLI_ROOT` trỏ bản EAS CLI đã cài. Nếu danh sách đổi, đối chiếu trước khi chọn số local. Mốc đã thấy là iOS 1.0/21 và Android 1.0.0/2. Dự kiến binary mới tiếp theo ít nhất iOS 27 / Android 6 nếu danh sách vẫn không đổi. Local iOS 26/Android 5 chưa được đồng bộ lên EAS remote. EAS remote vẫn quản số phát hành.

## Xcode

1. Dùng Xcode `/Applications/Xcode.app/Contents/Developer`. Project `ios/` đã prebuild 1.0.1. CocoaPods 1.16.2 đã xác minh trên Ruby 4.0.9 tại `/opt/homebrew/Library/Homebrew/vendor/portable-ruby/4.0.9/bin`. Đặt `GEM_HOME` và `GEM_PATH` tới đường dẫn tuyệt đối `work/ruby4-gems` trong worktree, rồi dùng `work/ruby4-gems/bin/pod`. Tiếp tục `pod install --no-repo-update` trong `ios/`, giữ `CP_CACHE_DIR` ở `work/pods-cache`. Khi ổ thiếu, giữ lại thư mục đang tải. Pods đầy đủ đã được khôi phục sau lượt preview, gồm Pencil/MLKit và Feedback.
2. Kiểm file `ios/NhmNhanh.xcworkspace`, `Podfile.lock` và `PrivacyInfo.xcprivacy`. Kiểm hai module `NhamPencil`/`NhamFeedback` trong lock. Keychain đã thấy chứng chỉ Apple Development và profile development hợp lệ cho một trong hai máy. Xác minh từng máy có trong profile. Generated Info.plist phải có UIApplicationSceneManifest/EXExpoAppSceneDelegate và AppDelegate theo plugin withIosScenes. Dùng provisioning development hiện có trước, tránh tự tạo chứng chỉ hay dùng khóa phân phối cho lượt cài.
3. Lấy `EXPO_PUBLIC_SERVER_URL` và `EXPO_PUBLIC_SITE_URL` từ profile production trong `eas.json` để bundle đúng endpoint. Dùng PlistBuddy đặt `CFBundleVersion` trong generated Info.plist thành số local. Chạy `xcodebuild -workspace ios/NhmNhanh.xcworkspace -scheme NhmNhanh -configuration Release -destination 'generic/platform=iOS' -derivedDataPath work/DerivedData CURRENT_PROJECT_VERSION=26 MARKETING_VERSION=1.0.1 -jobs 2 build` và giám sát ổ. Kiểm `CFBundleVersion`, `CFBundleShortVersionString`, `codesign -d --entitlements :-` và manifest/module trong sản phẩm `.app`.
4. Mở khóa thiết bị ghép nối. Cài `xcrun devicectl device install app --device <UDID> work/DerivedData/Build/Products/Release-iphoneos/NhmNhanh.app`, mở app và xác minh số phiên bản. Nếu hệ thống báo không cùng chữ ký với app đã cài, giữ app và dữ liệu hiện tại rồi xác định phương án cập nhật. Dùng Pencil thật cho mục 8.

## Android

1. Kiểm JDK 17, Android SDK 36, SDK build-tools và AVD Pixel_8 API 36. `android/` đã prebuild. `android/local.properties` có SDK local, `android/app/build.gradle` đặt code 5 ở generated project. Dùng cache Gradle đã có trong `../android-20261103/work/android-acceptance-20261103/gradle-home`. Export hai endpoint như trên.
2. Từ `android/`, chạy `./gradlew assembleRelease --offline --no-daemon --max-workers=2 -Pandroid.builder.sdkDownload=false -PreactNativeArchitectures=arm64-v8a,x86_64`. Đây là APK local dùng signing debug của template. Khi dung lượng xuống dưới 8 GiB, dừng tiến trình build riêng. Kiểm APK ở `android/app/build/outputs/apk/release/app-release.apk`.
3. Lấy SHA-256, badging và manifest từ APK, chạy `zipalign -c -P 16 -v 4`, `apksigner verify` và `../android-20261103/work/android-acceptance-20261103/check-elf.py` cho ELF. Kiểm cài trên Pixel_8 rồi Android thật qua `adb install -r`, mở và đọc `versionName/versionCode` từ package đã cài. Khi chạy runtime 16 KB cần máy hoặc image có `adb shell getconf PAGE_SIZE` bằng `16384`. Không ghi runtime PASS từ zipalign/ELF.

Chụp theo [checklist 6.3](DEVICE_CHECKLIST.md), ghi thiết bị và số build vào tên ảnh. Lần kiểm cuối iPhone đã cài/mở 24, iPad đã cài/mở 26 và Pixel_8 đã cài/mở 5; chưa có Android thật. Bước cài local không cần EAS cloud build, TestFlight hoặc Play Console.

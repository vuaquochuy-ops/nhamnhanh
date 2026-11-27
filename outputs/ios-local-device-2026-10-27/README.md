# Bản chạy iPhone bằng Xcode — 27/10/2026

Đã build Release, ký và cài trực tiếp Nhẩm Nhanh lên iPhone 13 Pro Max iOS26.5 bằng Xcode27.1/SDK27.1. [Thông tin xác minh](verification.json). Không dùng EAS quota hoặc upload TestFlight/App Store.

## Source và project

- Checkout riêng `work/ios-local-device-20261027`, branch `codex/ios-local-device-20261027`, HEAD8f9db85e761d3c2b4cb9677da8d6db07ef2dae08; clone local từ source Chấm bài, gồm journal ec5476f. Tracked working tree sạch; không sửa các checkout khác.
- Project đã mở trong Xcode: `work/ios-local-device-20261027/ios/NhmNhanh.xcworkspace`. Native iOS/Pods/generated/build/log đều là local ignored.
- Bản cài local version1.0.0, build1, bundle com.nhamnhanh.app, ký Apple Development đúng nhóm cấu hình sẵn. **Build1 này là số local, không phải EAS/TestFlight build18, không đưa lên App Store với số này.**
- Cấu hình Release nhúng JS/Hermes/ExpoDOM và endpoint production của eas.json; không cần Metro/ExpoGo để chạy. Không deploy backend fixture app.
- Lệnh build với DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer, NODE_BINARY=/opt/homebrew/bin/node, hai biến EXPO_PUBLIC_SERVER_URL/EXPO_PUBLIC_SITE_URL production. `xcodebuild -workspace ios/NhmNhanh.xcworkspace -scheme NhmNhanh -configuration Release -destination <connected phone> -derivedDataPath work/DerivedData -allowProvisioningUpdates -allowProvisioningDeviceRegistration build` trả **BUILD SUCCEEDED**.
- Native modules NhamPencil/NhamFeedback/ExpoDomWebView đã đi qua native build. `devicectl device install app` thành công, sau đó `device info apps` xác nhận đúng bundle/version/build.

## Giới hạn và điểm tiếp tục

Lệnh launch bị iOS từ chối vì **màn hình đang khóa**, chưa chạy được nên không tuyên bố app mở/visualQA PASS. Huy cần mở khóa và chạm Nhẩm Nhanh để kiểm tra Home/Góc luyện tập trước. Device Hub không chia sẻ màn hình với iOS26.5 (yêu cầu27+); điều này không chặn cài/chạy app, không yêu cầu nâng iOS để thử.

Theo ma trận thiết bị: kiểm tra guest/account, lưu/resume/retry/đổi người dùng, game→kết quả→luyện→game, Vi/En, audio/mute/background, 1v1/nhóm/Chấm bài; Pencil cần iPad thật, chưa được thử trong lượt này. Build/cài thành công không thay nghiệm thu các hành trình.

## Chuẩn bị công cụ trên Mac

Xcode đã cài, global xcode-select vẫn CommandLineTools nên các lệnh đặt DEVELOPER_DIR riêng; chưa đổi global. CocoaPods1.16.2 được cài từ RubyGems vào `work/ios-local-device-20261027/work/toolchain/gems` bằng RubyHomebrew4.0.9. Homebrew install cocoapods gặp lỗi hoàn tất trên macOS27, đã cài được các dependency libyaml/openssl@4/ruby nhưng chưa có global pod. Không coi Homebrew cài cocoapods thành công. Pods dùng SSL_CERT_FILE và CURL_CA_BUNDLE=/etc/ssl/cert.pem, giữ xác minh HTTPS.

Để chạy pod lại: từ ios/, đặt DEVELOPER_DIR như trên, GEM_HOME/GEM_PATH trỏ thư mục gems riêng, PATH có /opt/homebrew/opt/ruby/bin; gọi ruby ../work/toolchain/gems/bin/pod install. Log ở work/pod-install.log và work/device-build.log. Node_modules dùng symlink dependency game-ios; không thay nội dung tracked của app gốc. Build đã tạo cache/generated artefact local thông thường.

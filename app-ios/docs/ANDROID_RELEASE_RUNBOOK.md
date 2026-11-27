# Android release runbook

Chuẩn bị cho `com.nhamnhanh.app` trên nhánh `codex/android-20261103`. Profile `preview` tạo APK nội bộ. Profile `production` tạo AAB, dùng versionCode do EAS quản lý và tự tăng. Trước khi build preview, chọn backend phù hợp và xác minh biến môi trường Expo tương ứng.

## Huy build và tải AAB

Từ checkout đã kiểm thử, đăng nhập Expo bằng tài khoản có quyền với project của team `huyinin219s-team`. Dùng CLI tương thích với `eas.json`.

```sh
npx eas-cli login
npx eas-cli config --platform android --profile production
npx eas-cli build --platform android --profile production
```

Ở lần đầu, chọn EAS quản lý Android credentials và chọn **Generate new keystore** khi CLI hỏi. Những lần sau dùng lại upload keystore của app. Tải bản sao lưu qua `npx eas-cli credentials -p android` và cất riêng cùng mật khẩu. Mở trang build từ link CLI trả về, chờ trạng thái Finished rồi tải artifact `.aab`. [Expo Android submission](https://docs.expo.dev/submit/android/)

Kiểm hạn mức Android còn lại và thời gian chờ trong Expo dashboard trước khi chạy cloud build trên gói Free. Có thể build trên Mac bằng JDK và Android SDK phù hợp, với signing credential hợp lệ. Cài các gói SDK cần thiết trước và chạy với tự tải SDK tắt.

```sh
GRADLE_OPTS="-Dorg.gradle.project.android.builder.sdkDownload=false" \
  npx eas-cli build --platform android --profile production --local --output ./work/nham-nhanh-release.aab
```

Với build local, giữ cờ tắt SDK qua Gradle system property và kiểm log lúc cấu hình. Dừng nếu thiếu gói SDK. [Expo local builds](https://docs.expo.dev/build-reference/local-builds/)

## Huy upload lần đầu lên Internal testing

1. Mở đúng app trong Play Console, kiểm tra package và vào **Test and release → Testing → Internal testing**. Tạo release, thiết lập Play App Signing khi được hỏi và chọn Google quản lý app signing key.
2. Upload AAB từ trang build, kiểm versionCode, xử lý lỗi validation rồi lưu draft. Khi sẵn sàng cho tester, thêm danh sách tester và thực hiện rollout trên Internal testing. [Play Console releases](https://support.google.com/googleplay/android-developer/answer/9859348?hl=en)
3. Vào **Play App Signing** trong Play Console. Ghi riêng SHA-256 của **App signing key certificate** và **Upload key certificate**. Phase B dùng fingerprint app signing của bản Play phân phối để cấu hình Digital Asset Links, và lưu fingerprint upload để đối chiếu hoặc dùng cho bản test ký upload key nếu cần. [Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756)

## Huy tạo service account cho lần submit sau

Bật Google Play Android Developer API trong Google Cloud project, tạo service account và cấp quyền trong **Play Console → Users and permissions** bằng email service account. Giới hạn quyền cho app này và quyền phát hành vào testing track. Tạo JSON key nếu chính sách Cloud cho phép, đặt ở `./secrets/play-service-account.json` trên máy chạy submit và giới hạn quyền đọc. Key nằm ngoài archive build và Git.

Khi cần tự submit AAB đã kiểm tra sau lần upload thủ công, chạy `npx eas-cli submit --platform android --profile production --path /path/to/app.aab`. Profile gửi lên Internal testing ở trạng thái draft. [Expo service account](https://docs.expo.dev/submit/android/)

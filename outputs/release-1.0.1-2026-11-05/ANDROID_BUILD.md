# Android production AAB — Nhẩm Nhanh 1.0.1

**ĐẠT — AAB versionCode 11 sẵn sàng để Huy tự tải lên kiểm thử nội bộ trên Google Play.** Build cloud hoàn tất **05/11/2026 23:29:24 giờ VN**, tải và kiểm file sau đó; báo cáo chốt 05/11 23:43 VN. Chưa upload/submit Play. Lượt này chỉ Android.

## File giao

- [nham-nhanh-1.0.1-vc11.aab](android/nham-nhanh-1.0.1-vc11.aab), **75.446.679 byte** (~75,45 MB).
- SHA-256 của **file AAB**: `4a0935bcddb52028cef16c8627a6405f90bf31e31a3c4b9cf523b9de7565d152`.
- Package **com.nhamnhanh.app**, versionName **1.0.1**, versionCode **11**, minSdk **24**, targetSdk **36**.
- Thư mục `android/` này đã được ignore rõ tại hub `.gitignore`; AAB không được commit.

## Nguồn và build

- QA_REPORT ĐẠT. Checkout `work/app-1.0.1-20261104`, nhánh `codex/app-1.0.1-20261104`, HEAD và tag **app-v1.0.1** cùng trỏ **119cecef91ef71a9cb76e99cca348a29979f2bea**. Working tree app sạch trước/sau build; không sửa source.
- Nhánh riêng và annotated tag đã push GitHub; đọc lại refs cuối đúng commit. [Bằng chứng remote](qa/android-production/remote-refs-final.txt). Không push main. Bản iOS sau này dùng đúng commit này; lượt này không build/upload iOS.
- EAS cloud **production**, Android app-bundle, credentials remote, `--freeze-credentials --non-interactive`, không auto-submit. [Build f827d0a8](https://expo.dev/accounts/huyinin219s-team/projects/nham-nhanh/builds/f827d0a8-b352-43d3-b8d5-f950bde8620c).
- Gửi lúc22:37:11VN; xếp hàng khoảng37phút47giây, biên dịch khoảng14phút24giây; hoàn tất23:29:24VN. [Metadata](qa/android-production/build-status.json), [log chọn lọc](qa/android-production/cloud-build-evidence.json).
- Free quota kiểm trước build: Android1/15 đã dùng, còn14 lượt. Không nâng gói. Đặt remote Android baseline10 rồi production autoIncrement tạo11; không tăng số iOS, không đổi app.json.
- 185/185 suite, TS app/server, export ba nền tảng và Swift được kế thừa từ [QA đã đạt](QA_REPORT.md) tại cùng source119cece; lượt đóng gói này không chạy lại toàn bộ QA. Đã xuất lại Android bundle để đối chiếu artifact.

## Khóa ký: KHỚP

SHA-1 của **chứng thư khóa tải lên**:

`DD:19:4B:A0:C8:E8:64:36:D9:C4:7E:59:81:88:A8:38:AF:C4:0B:57`

Đối chiếu bốn nơi đều khớp:

1. AAB1.0.0/versionCode2 lịch sử, EAS build `67b54ddc-d527-40e3-a077-5979e331a44e`; đã tải và đọc certificate trực tiếp.
2. EAS production hiện tại; default keystore metadata không đổi từ03/11.
3. Play Console: Huy tự tìm phần khóa tải lên và cung cấp SHA-1 trong chat. Codex không đọc trực tiếp Console vì browser đang disabled.
4. AAB11 vừa build và APK kiểm thử tách từ AAB11.

SHA-256 của **chứng thư** (khác hash file AAB): `CB:4A:44:43:99:F8:0C:94:56:A4:19:9C:3A:8B:72:D8:85:8E:85:83:7E:5E:C7:B4:E2:C3:5E:5D:E6:DC:6B:BB`.

Không tạo/thay khóa, không dùng debug/local keystore. Khi tạo APK smoke, dùng đúng khóa EAS production qua bộ nhớ/stdin và bundletool API; không ghi keystore, password hay credential JSON ra file/log. Helper chỉ nằm trong `work/` bị ignore. [Đối chiếu](qa/android-production/signing-comparison.json), [certificate AAB11](qa/android-production/aab11-certificate.txt), [chữ ký APK](qa/android-production/smoke-apk-signature.txt).

Ba fingerprint Google gửi trước thuộc vùng khóa ký ứng dụng, được lưu riêng trong bằng chứng; không dùng chúng để so upload key. Giao diện Play hiện hành: Được bảo vệ bằng Play → Dịch vụ bảo vệ của Cửa hàng Play → Tính năng ký ứng dụng của Play; tìm trên trang “tải lên” để tới đúng chứng thư.

## Kết quả kiểm AAB

| Mục | Kết quả |
|---|---|
| Package/versionName/versionCode/minSdk/targetSdk | PASS: com.nhamnhanh.app /1.0.1 /11 /24 /36 |
| Chữ ký và toàn vẹn JAR | PASS, đúng khóa tải lên đã đối chiếu |
| Release | debuggable=false, testOnly=false, usesCleartextTraffic=false |
| API/site | production Railway + nham-nhanh.vercel.app; không staging/QA endpoint |
| Debug/probe | Release __DEV__=false; không fixture/harness QA; chuỗi logger audio latency không còn trong bytecode tối ưu |
| Native 16 KB | PASS:76 thư viện ELF, trong đó38 arm64/x86_64 có PT_LOAD alignment ≥16KB và offset/vaddr congruent; BundleConfig PAGE_ALIGNMENT_16K |
| APK tách từ AAB | PASS signature v2/v3 đúng khóa; zipalign -P16 thành công |
| Bundle đúng source QA | PASS, kiểm nguồn archive + native source hash +27 file web nhúng |
| Credential trong AAB | Không có JKS/keystore/credentials.json/service account |

[Kết quả đầy đủ](qa/android-production/aab11-verification.json), [manifest](qa/android-production/aab11-manifest.xml), [BundleConfig](qa/android-production/aab11-bundle-config.json), [JAR verify](qa/android-production/aab11-jarsigner.txt), [debug guards](qa/android-production/release-debug-guards.json).

### Cách chứng minh bundle khớp source đã QA

Archive EAS so1019 file tracked với commit119cece,0 khác biệt; `work/outputs/native generated/secrets/credentials/dotenv` không được đóng gói. [Archive check](qa/android-production/archive-source-check.json).

Bản export Android mới từ cùng source khớp sourceHash của build local10 đã QA sau khi chuẩn hóa tên sourcemap. Với cloud, Expo sinh tên HTML bằng MD5(file URI), nên đường dẫn Mac và `/home/expo/workingdir/build` cho hai tên khác nhau; nội dung HTML giống từng byte. Đã dùng đúng hàm serializer Expo đang cài để tính lại ba phần được sinh tự động: tên HTML từ file URI, tên sourcemap Gradle, debugId comment. Không sửa code ứng dụng. Sau bước đó SHA-1 của native JS **a85ecf3576ad30cf41d997f8eea6778045bc6e7b** khớp đúng sourceHash trong header Hermes của AAB. Cả27 file web nhúng khớp từng byte khi ánh xạ tên HTML này. [Phép chuẩn hóa có thể tái lập](qa/android-production/bundle-path-normalization.json), [đối chứng build10](qa/android-production/reference-bundle-check.json).

Bộ quét ban đầu bắt nhầm dãy số39263 trong tên `_worklet_11346863926378_init_data`; đây không phải URL/cổng QA. Đã sửa bộ kiểm để dò endpoint đầy đủ; không đổi artifact hoặc source. Không có endpoint QA thực tế.

## Smoke Pixel từ AAB

Đã dùng bundletool1.18.3 tạo universal APK, ký bằng chính khóa production, cài và đọc lại **1.0.1/vc11/min24/target36** trên Pixel_8/API36. Mở Home → chọn Leo Tháp → xem luật → vào ván → hết tim do NGU → màn kết quả offline hiện; crash buffer trống. Kiểm thêm nút Chơi lại mở ván. Không khẳng định đã xác nhận nhập đáp án đúng ở lượt smoke này: thao tác nhập thêm đến sau khi ván đã hết; QA đầy đủ giữ kết quả riêng tại QA_REPORT.

Pixel chạy read-only/no snapshot save, tắt mạng trước khi mở APK mới. Màn kết quả hiện chờ đồng bộ; đã force-stop app và dừng guest, bỏ dữ liệu thử tạm, giữ guest gốc. Không tạo lượt smoke lên production. [Kết quả và giới hạn](qa/android-production/pixel-smoke-result.json), [trang ảnh](ANDROID_SCREENS.html).

Giới hạn: không thử Android thật trong lượt build; Pixel page size4096 nên16KB là kiểm tĩnh ELF/zip alignment, chưa phải thử trên thiết bị16KB. Smoke offline không thay QA backend online hoặc toàn bộ QA app trước đó.

## Huy thay versionCode2 trong bản nháp

1. Mở app Nhẩm Nhanh (`com.nhamnhanh.app`) trong Play Console → Kiểm thử và phát hành → Thử nghiệm nội bộ.
2. Mở bản phát hành nháp hiện có. Trong App bundles, bỏ versionCode2 khỏi bản nháp.
3. Tải file **nham-nhanh-1.0.1-vc11.aab** ở trên lên. Kiểm Console hiển thị **1.0.1 (11)**, điền ghi chú rồi lưu bản nháp.
4. Xem các thông báo kiểm tra. Khi sẵn sàng, tự chọn xem xét/phát hành cho nhóm kiểm thử nội bộ và chia sẻ link tham gia cho tester. Nếu Console buộc hủy bản nháp để tạo lại, tạo lại trong cùng kênh nội bộ và chọn AAB11; versionCode2 đã dùng không tái dùng.

Codex chưa upload AAB, chưa chạy eas submit, chưa đổi gì trong Play Console. [Google hướng dẫn bản phát hành](https://support.google.com/googleplay/android-developer/answer/9859348?hl=vi).

## Huy tự tải và cất khóa ký ở hai nơi

Từ checkout app, chạy `eas credentials --platform android`, chọn **production** → **credentials.json: Upload/Download credentials between EAS servers and your local json** → **Download credentials from EAS to credentials.json**. Dùng khóa hiện có; không chọn tạo/thay khóa.

Cất cả file JKS/keystore và credentials.json ra ngoài repo. File JSON chứa thông tin cần để mở khóa nên phải bảo mật cùng JKS. Giữ **hai bản ở hai nơi riêng được mã hóa**, ví dụ ổ ngoài và kho riêng an toàn. Không dán nội dung vào chat hoặc commit Git. Codex chỉ hướng dẫn sao lưu; không tạo file khóa/password trong lượt này.

[Expo hướng dẫn credentials](https://docs.expo.dev/app-signing/syncing-credentials/), [Google Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756?hl=vi).

## Giải thích dung lượng sau khi giao file

Huy hỏi vì sao bản cũ27MB mà AAB mới75MB. Đối chiếu trực tiếp **AAB EAS vc2** đã truy vết: **58.950.259 byte**, AAB11 **75.446.679 byte**, tăng **16.496.420 byte**. Chưa xác nhận con số27MB đang chỉ download size trên Play, APK hoặc file nào khác; không đồng nhất số đó với file AAB vc2 đã đo.

Dung lượng tăng theo kích thước nén trong ZIP:8 PNG trong `public/practice-v2-assets` được chép kèm thêm7.705.338 byte; thư viện bàn phím/Reanimated/Worklets trên4 ABI thêm3.483.412 byte; native crash symbols thêm4.564.487 byte; phần còn lại743.183 byte. Scan có mục tiêu chưa thấy tham chiếu trực tiếp đến8 PNG trong source/bundle JS; có khả năng là tài nguyên bị copy kèm từ public và cần rà lại nếu làm đợt tối ưu riêng. Không sửa/gỡ ảnh hoặc build lại trong lượt giải thích này.

AAB là gói tải lên gồm nhiều cấu hình máy. Google Play tạo APK phù hợp từng thiết bị; BUNDLE-METADATA (gồm symbols) không được đưa vào APK phân phối. Vì vậy75MB AAB không đồng nghĩa mỗi người dùng phải tải75MB. Chưa đo download size bản mới theo một device spec; không đưa số ước đoán thành kết quả đã kiểm. [Đối chiếu chi tiết](qa/android-production/size-comparison.json), [Android App Bundle format](https://developer.android.com/guide/app-bundle/app-bundle-format).

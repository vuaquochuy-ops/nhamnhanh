# Trạng thái iOS/App Store — 27/10/2026

21:06 VN — **Mốc hiện tại: candidate 1.0.0 (19) đã archive và xuất IPA Apple Distribution trên Mac, chưa upload hoặc nghiệm thu thiết bị.** [Bàn giao và xác minh](../../outputs/ios-store-candidate-2026-10-27/README.md). Source archive64927eb trên native8f9db85, checkout `work/ios-local-device-20261027`, branch `codex/ios-store-candidate-20261027`, HEADd797257 (sau archive chỉ docs). Chữ ký/profile App Store và production bundle/DOM/build19 qua; SwiftPencil/feedback qua. Listing nhápVi/En đã có luyện83mục, chưa ghiApple. Read-only20:58VN: latestApple17VALID, EASremote18; build19local, chưa reserve remote. iPhone install19 quaWiFitimeout, cần cáp+mởkhóa; iPad/Pencil/cookies/visual/audio/VoiceOver còn Pending. Simulator chỉarm64, MLKit hiện loạiarm64sim, khôngSimulatorQA. Không dùngquotaExpo, khôngTestFlight/AppReview. Các audit ngày27/10 bên dưới là lịch sử theo từng bước, không phải trạng thái candidate mới nhất.

27/10 — **Shared-practice blockers đã sửa trong source app local:** commit `ec5476fd410faea925cb8ab4e3c946545a4460f8`, checkout `work/ios-practice-journal-20261027`, branch `codex/ios-practice-journal-20261027` trên9fb7630. [Bàn giao/QA](../../outputs/ios-practice-journal-2026-10-27/README.md).116/116suite,TS,iOSHermes/DOMexport qua; journal/reconcile/confirmedcurrentassessment/nativePREPreturn đã ghép từproductioneb1989d. Sourcegate3lỗi luyện đã đóng trongcheckout mới; matrixvisual/iPhone/iPad/VoiceOver/cookie thật cònPending. Không mới binary/buildký/EASupload/TestFlight/AppReview/metadata/quota; game-iosgốc giữ9fb7630. Tiếp từec5476f hoặc cherrypickcommit fix lên app branchmới nhất, không deploy backendfixtureapp đèmain.

**Mới nhất: app phần 4 source tiếng Anh/1v1 đã xong ở `9fb7630`, nhưng chưa qua cổng nghiệm thu phát hành.** [Bàn giao](../../game-ios/docs/IOS_RELEASE_READINESS_2026_10_27.md). 1.297 entry tiếng Anh, tìm tênAnh/Việt/mã và sảnhvs6; 114suite/TS/export/Swift qua. Audit mới tái hiện27ca clock/rollback trong luyện kế thừa; nhánh client còn so hàng chấm nông/ăn mừng trước xác nhận. Cần sửa chung client/backend và kiểm thử mới trước bản TestFlight; hiện chưa tạo/upload binary. Visual/iPhone/iPad/cookie thật/VoiceOver Pending do thiếu SDK và browser disabled. [Ma trận nghiệm thu](../../game-ios/docs/IOS_DEVICE_ACCEPTANCE_2026_10_27.md); không lấy bản17 để xác minh thư viện mới. Các bảng bên dưới là mốc lịch sử.

**Mới nhất: phần3 đã hoàn thành source local `785043e`**, nhánh `codex/ios-practice-flow-20261027`, trên phần2 `51ec43b`; [bàn giao](../../game-ios/docs/IOS_PRACTICE_FLOW_2026_10_27.md). Kết quả ba chế độ vào luyện/quay lại game, save receipt về muộn, evidence/timing, owner và tiến độ giữa hai phiên giả web/native đã kiểm thử.113suite/TS/export/Swift qua;13file Pencil/46WAV giữ nguyên native17. **Chưa có binary mới hoặc nghiệm thu thiết bị/visual**. Còn phần4 English library, native/layout/cookie/máy thật và rà hướng dẫn1v1 theo production9755d0c; sau đó mới một TestFlight chung và hồ sơ Apple. Các mốc phần2/bảng audit dưới đây là lịch sử, không phải khoảng cách source hiện tại.

**Cập nhật mới nhất: phần 2 giao diện luyện đã vào source app local**, HEAD `51ec43b`/nhánh `codex/ios-practice-ui-20261027`, trên phần1b96d4aa; [bàn giao](../../game-ios/docs/IOS_PRACTICE_UI_2026_10_27.md).83mục được đóng gói kèm app bằng ExpoDOM, API/âm/đếmngược đi qua native boundary.87suite/TS/exportqua, chưabinaryTestFlight/visual/máythật. Phần3game-evidence/progress/trackingxuyênweb-app, Englishnộidung và nghiêmthuthiếtbị còn mở. Các bảng audit bên dưới là lịch sử trước tích hợp.

**Cập nhật sau audit: đợt 1A–1D đã hoàn thành local**, HEAD `b96d4aa` trên nhánh `codex/app-store-stable-updates-20261027`, checkout `game-ios/` sạch. Account/góp ý/Đua nhóm/1v1 đã tích hợp, có lưu phiên và lifecycle iOS; 84/84 suite, TS, 216 render, iOS export và Swift qua. [Bàn giao mới](../../game-ios/docs/IOS_STABLE_UPDATES_2026_10_27.md). Chưa push/build/upload/máy thật; luyện mới chưa tích hợp iOS. Các bảng audit bên dưới giữ thời điểm trước khi sửa, không phải danh sách phần còn thiếu trong source mới.

Kiểm tra khoảng 01:21 giờ Việt Nam. Yêu cầu hiện tại của Huy: luyện tập đã xong, cập nhật trạng thái app và các việc còn lại để hoàn thiện phát hành App Store. Đây là audit/checklist; chưa triển khai app, tạo binary, upload hoặc gửi duyệt.

## Kết luận

App đã có nền iOS/iPad và đường build/TestFlight hoạt động, nhưng chưa có bản cài chứa luyện tập mới và các sửa web gần đây. Cần tích hợp, nghiệm thu trên máy thật, rồi hoàn tất hồ sơ Apple. Quyết định ngày 23/10 hoãn luyện là phạm vi của candidate cũ; không dùng nó để kết luận luyện tập hiện đã nằm trong app.

## Bằng chứng mới

| Hạng mục | Trạng thái |
| --- | --- |
| Checkout app | `game-ios/`, nhánh `codex/app-store-web-parity-20261023`, HEAD `05a862c8c3785b2ad9ff4577f0fac9b1e16e6e0f`, sạch. Hai commit cuối: source `31cd18d`, tài liệu `05a862c`; source mới chưa có binary. |
| EAS đọc live | Latest build `1.0.0 (17)`, ID `10fabeda-e081-4b96-9b29-afb8cfe7f30f`, FINISHED, source `2ec1ca8d1fc209b5df482ff0b48a50dead73d4fc`. Ba build gần nhất là 17/16/15. Không có build 18 mới. |
| Apple đọc live | App `6823474910`, bundle `com.nhamnhanh.app`; version 1.0 `PREPARE_FOR_SUBMISSION`, chưa chọn build, review detail null. Chỉ có en-US, description rỗng, 0 screenshots; support URL đã lưu. `contentRightsDeclaration` null, cần rà cùng declarations còn lại trên hồ sơ. |
| Giá/vùng | API lần này đọc được base territory USA/USD; manualPrices và availability vẫn 404. Không suy ra app miễn phí hoặc vùng đã mở. |
| Năng lực build | Lượt 23/10 hết quota iOS Free đến 01/11, đã giữ số remote 18 nhưng không tạo build. Chưa kiểm tra lại quota/billing trong audit này, không thử tạo build để dò. Máy hiện vẫn chỉ có Command Line Tools; `xcrun --sdk iphoneos --show-sdk-path` không tìm được SDK. |

EAS FINISHED không tự chứng minh Apple đã duyệt App Store. Build 17 từng được xác nhận VALID/IN_BETA_TESTING ở nguồn release; audit này kiểm tra mới danh sách EAS và hồ sơ version Apple, không chứng nhận lại thiết bị hoặc trạng thái cài TestFlight.

## Phần có sẵn

- Nền iPhone/iPad, ba chế độ chơi đơn, 1v1/Đua nhóm, tài khoản/thành tích.
- Sửa native nhập nhanh/feedback, âm/nhạc, Apple Pencil với thời gian chờ 1500ms; Universal Links/chia sẻ ảnh, giao diện Việt/Anh, hỗ trợ và report/block người chơi đã có ở nền app. QA của candidate mới vẫn là việc riêng.
- Candidate source `31cd18d` ghép session/deadline/cache và góp ý sau survey A từ web; báo cáo 23/10 ghi 80 suite, TypeScript, iOS Hermes export và Swift policy qua. Không chạy lại các test này trong lượt audit.
- App Privacy: Huy đã xác nhận Publish trong chat cũ; không hỏi duyệt lại. Age rating, support/privacy URLs đã có theo nguồn readiness. Nội dung/quyền riêng tư phải được đối chiếu với bản tích hợp cuối.
- Copy listing Việt/Anh có bản nháp local, chưa ghi lên Apple và chưa mô tả phần luyện mới.

## Kiểm tra lại sửa đã làm nhưng chưa lên app — 09:43 VN 27/10

Huy yêu cầu đối chiếu lại vì nhớ còn cập nhật viết iPad chưa phát hành. Đã đọc trực tiếp các lượt gần nhất của chat **Viết ipad**, **Hoàn tất phát hành Nhẩm Nhanh lên App…**, **Đọc context Nhẩm Nhanh** và kiểm tra checkout gốc, không chỉ dùng bản tóm tắt trong hub.

EAS đọc lại lúc 09:43:08 VN: ba build mới nhất vẫn 17/16/15, latest17 FINISHED, source `2ec1ca8`. Không tạo binary hay upload.

| Sửa đã thực hiện | Đã có trong build17? | Trạng thái source hiện có |
| --- | --- | --- |
| Viết thiếu chữ số chờ 1,5 giây, gồm đáp án 3–4 chữ số | Có | `5ed216d` được ghép thành `7386e51`, là ancestor của source build17. So 13 file tracked trong `modules/nham-pencil` và `src/pencil` tại checkout Viết ipad gốc với source2ec1ca8: khớp byte 13/13. Checkout gốc vẫn HEAD5ed216d, không có tracked diff hoặc source untracked ngoài dependency symlinks. Chưa tìm thấy sửa Pencil mới hơn ở checkout/chat này. |
| Ổn định/nhập nhanh/âm thanh/khôi phục nhạc iPad | Có | Commit78fd128 là ancestor của2ec1ca8. Ghi chú “chưa upload” ở các lượt sửa build16 là trạng thái trước lệnh build17. |
| Session không chờ quét nhật ký; deadline mạng; lỗi/retry rõ; hiển thị tên/thành tích đã lưu | Chưa | Đã ghép vào source app31cd18d tại game-ios; chưa có binary. |
| Form “Góp ý thêm” sau khảo sát A, giữ draft khi lỗi/không ghi đè A | Chưa | Đã deploy weba681f7c, đã ghép source app31cd18d; chưa có binary. |
| Vào phòng Đua nhóm khi đang kết nối; tự retry/Hủy/chống join trùng | Chưa | Đã implement/deploy weba500a2f; chưa ghép vào source app31cd18d. |
| 1v1: nhập trước khi nối mạng, retry/Hủy, phục hồi mã phòng chờ sau lỗi/reload | Chưa | Đã implement/deploy web6f6e67f/ed17e7f; chưa ghép app. |
| Luyện mới, xem lại bài, gợi ý từ game, Master/lưu-resume và các hotfix đến9b251fa | Chưa | Code/release web đã có; cần tích hợp iOS và nghiệm thu, gồm phần evidence/tracking thích hợp. Không gọi đây là source native đã hoàn thiện. |

Chuỗi bằng chứng Pencil: chat Viết ipad ban đầu yêu cầu chỉ lưu5ed216d; sau đó trong chat App Store, Huy nói “Push lên bản mới test đi” và chỉ rõ5ed216d. `TESTFLIGHT_STABILITY_RELEASE.md` và bản kiểm chứng `testflight-build17-verification.json` tại checkout phát hành ghi đúng source2ec1ca8, signed IPA, submission duy nhất7683d4b3 và Apple VALID/IN_BETA_TESTING lúc kiểm tra20/10. Việc đã upload không xác nhận số build Huy đang cài trên iPad hoặc chất lượng nhận chữ trên máy thật.

Các checkout native chính `nham-native-complete` (HEAD2916751) và `nham-pencil` không có sửa tracked mới đang giữ ngoài commit. Diff `game-ios` từ2ec1ca8 tớiHEAD05a862c có34file, gồm tài liệu/tests/server cùng hai nhóm app chưa phát hành nêu trên; không có diff mã Pencil. Không lấy số file này làm số tính năng. Các archive/checkout test cũ có trạng thái riêng được giữ nguyên, không nhập chúng vào ứng viên phát hành.

Đề xuất tracking thêm platform/build và báo cáo xuyên tài khoản trong chat cũ vẫn là đề xuất, chưa gọi là code đã làm. Audit âm thanh link distribute27/10 cũng chưa implement; không xếp vào danh sách bản sửa sẵn chỉ chờ build.

## Khoảng cách code cần xử lý

1. **Luyện tập mới chưa có trên iOS.** Nguồn web đối chiếu `work/practice-prod-fixes-20261027` HEAD `9b251fa0c79ede7ccb8174f91dc3e32111406a9d`, sạch lúc kiểm tra. `src/training/featureFlag.ts` chỉ bật library khi `Platform.OS==='web'`; `TrainingScreen.web.tsx` mở `PracticeLibrary.web.tsx`, trong khi native fallback là `OperationPracticeScreen` cũ. Candidate `game-ios` chưa có phần luyện mới này. Library dùng DOM/CSS/canvas/window; không thể chỉ merge rồi bật cờ để coi như bản native đã xong.
2. **Thiếu các sửa web sau 23/10 trong client app:** pending/retry vào phòng Đua nhóm (`a500a2f`) và phục hồi phòng chờ 1v1 (`ed17e7f`), cùng nối game evidence → gợi ý → luyện → completion của bản mới. Chỉ ghép đúng delta, giữ Pencil/audio/feedback/native UI; không merge nguyên web App.tsx đè native.
3. **Đồng bộ dữ liệu cần nghiệm thu theo owner:** tài khoản và guest, đăng xuất/đổi người dùng, lưu/resume/Master, lịch sử web/app và chống ghi trùng. Có chung backend chưa phải bằng chứng toàn bộ tiến trình đã đồng bộ.
4. **Giao diện/âm luyện mới và ngôn ngữ:** giữ thiết kế/rule đã duyệt, chuyển mô hình/nhập liệu/timing/pause/hiệu ứng sang cách chạy được trên iOS; xử lý đầy đủ tiếng Việt/Anh của phạm vi phát hành. Web release còn báo lỗi copy English baseline, không dùng bilingual baseline cũ để chứng nhận nội dung mới.

## Thứ tự hoàn tất

1. Chốt source tích hợp từ app sạch và web release mới nhất; đối chiếu delta, triển khai luyện mới trên iOS, nối entry từ Home/kết quả và dùng cùng contract backend. Tái sử dụng dữ liệu/nội dung/policy đã chốt.
2. Kiểm tra tích hợp local: build/export iOS, type checks và suite thích hợp; kiểm tra chủ tài khoản, save/resume, completion, retry/offline, timing và evidence từ các chế độ chơi.
3. Giải quyết đường build khi source sẵn sàng: kiểm tra quota hiện tại; dùng thêm năng lực EAS, chờ reset đã báo 01/11 hoặc chuẩn bị Xcode/iOS SDK. Không tự nâng gói. Số build mới lấy thực tế từ EAS, không hứa là 18.
4. Tạo một binary tích hợp, upload TestFlight đúng một lần và thử iPhone/iPad thật: cài mới/cập nhật, login/guest/đổi tài khoản/xóa tài khoản test, các mode và luyện, lưu/thoát/quay lại, mạng gián đoạn/nền-hiện, âm/nhạc/mute/hiệu ứng, phím nhanh/Pencil, link mời/chia sẻ. Bản cũ hoặc export không thay nghiệm thu này.
5. Hoàn tất hồ sơ Apple song song: cập nhật listing cho đúng bản có luyện; ảnh từ app thật cho iPhone/iPad; review contact/notes/demo cho phần cần tài khoản; xác minh giá/vùng, content rights và declarations hiện hành; đối chiếu privacy/age với bản cuối. Bản nháp cũ ở [listing](../../game-ios/docs/APP_STORE_LISTING_DRAFT.md).
6. Khi QA và hồ sơ xong: chọn đúng build, rà thông tin và gửi App Review theo ủy quyền riêng; sau Apple duyệt mới phát hành. Chưa thực hiện bước này.

## Nguồn và giới hạn

- [Source/bằng chứng candidate cũ](../../game-ios/docs/APP_STORE_WEB_PARITY.md), [readiness](../../game-ios/docs/APP_STORE_READINESS.md), [release](releases.md), [quyết định phạm vi 23/10](../decisions/2026-10-23-app-before-practice.md).
- Read-only Apple: `game-ios/scripts/audit-app-store.cjs`; EAS CLI `build:list --platform ios --limit 3 --json --non-interactive`. Chỉ ghi kết quả cần thiết; không lưu key/token hoặc signed log URLs.
- [Apple: gửi app](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app/), [ảnh chụp](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications), [Expo: quota/reset theo tháng](https://docs.expo.dev/billing/plans/).
- Không sửa code app, không chạy lại full regression, chưa test thiết bị mới. Không có commit/push/deploy/build/upload/review mới. Hub vốn có thay đổi/untracked của các luồng khác, giữ nguyên.

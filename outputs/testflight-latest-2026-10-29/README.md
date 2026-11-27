# TestFlight mới nhất · 29/10/2026

**Sẵn sàng TestFlight nội bộ lúc03:39VN29/10.** Apple xác nhậnbuild19 `VALID`, `IN_BETA_TESTING`, expired=false và có trongnhóm **Team(Expo)**. [Xác nhậnđộc lập](apple-build19-readiness.json), [tổng hợp](summary.json). MởTestFlight→NhẩmNhanh→Cậpnhật1.0.0(19).

ĐãuploadtrựctiếpbằngXcodevớicùngIPAcloud19 saukhihủysubmissionEASchờlâu. Khôngtạobinarytrùng,khôngAppReview/pháthànhcôngkhai.

## Bản chốt

Version1.0.0(19), EASbuild[80c40e7d](https://expo.dev/accounts/huyinin219s-team/projects/nham-nhanh/builds/80c40e7d-49ca-4580-b505-1bdc61e53581), source `ec40b74db29da084d7c3e42deb12671b050bac88`, branch `codex/testflight-20261029`, checkout `work/app-practice-key-fix-20261029`.

Gồm UI đã duyệt mới nhất qua `a491c3e`: icon hai phím ×/+ mới, màn Home/Cùng bạn/Tài khoản/kết quả1v1/Đua nhóm, góp ý native, font/nhạc Ngôi đền, luyện83mục đóng gói nativeDOM, lộ trình3bước mới và English, sửa crashpickfeedback, footer ghim đáy cho bài ngắn/dài. Giữ toàn bộ native Pencil/feedback/audio gốc;13file Pencil bytekhớpbuild17. Expoownerđúngteam, Appleapp6823474910/bundlecom.nhamnhanh.app giữ.

Đây là binary cloud mới, phân phốiAppStore; cùngsố19vớibảnDevelopmentlocal không có nghĩa là cùnggói. IPA19localngày27/29trước đó khôngđượcupload.

## Bằng chứng

- [Sourcearchive](archive-verification.json): src/assets/modules khớp toàn bộ, ownerteam, icon1024RGBkhôngalpha; khôngiosignored/work/outputs/DB/keysource.
- [119/119suite](test-summary.json) và[log](full-suite.log), TSapp/server, SwiftPencil24+1000+13timing, Feedback20000stressPASS. LocalDoctor19/21 vìCocoaPodspath+2patchmismatch kếthừa; khônggọiallCIclean. CloudDoctor20/21 vì2patchmismatch; CocoaPodscheckcloudPASS. Nativecloudcompile ký số hoàn tất.
- [Build](build-state.json) FINISHED03:12:54VN29/10; [cloudphases](cloud-build-phases.json) installPods/prebuild/bundle/fastlane qua.
- [IPA](ipa-verification.json): SHA256 `0831d7a4d43722b1b05dbfde18911d5d37209e89cf47b44aec8300132094b17b`; codesigndeepstrictPASS, team/bundle19/distributionAppStore, iPhone+iPad, UniversalLinks, modulesPencil+Feedback,47WAVsourcehashkhớp,productionendpoints/noDEVfixtures. ActiveHTML→JS/CSS chứa roadmap/crashfix/footer.
- [SubmissionEAS](submission-created.json) `5e22bcfb-704b-4df6-8098-b989c6e52f67` bịchờ~18phút, đãxácnhận[CANCELED](submission-state.json) trướcđườnguploadtrựctiếp. [Applevalidation](apple-validation.json) PASS; [Xcodeupload](apple-upload-result.json) SUCCESS, delivery1e72c374-fa63-4c4c-adde-e099b2963a89,25676475bytes. CùngIPA/sốbuild, khôngtạobuildmới. APIkeytạmquyềnriêngđãxóasauvalidate/upload; khônglưucredentialvàorepo/report. [Readiness](apple-build19-readiness.json) xácnhậnAppleprocessing/nhómnộibộTeam(Expo).
- [Appletrước](apple-before.json) latest17VALID; [Applehiệntại](apple-build19-readiness.json) cậpnhậtđộc lập. KhôngAppReview, khôngexternalBetaReview, khôngweb/backenddeploy/đổigói.

## Khi bản sẵn sàng

MởTestFlight trên iPhone/iPad → Nhẩm Nhanh → cậpnhật bản **1.0.0(19)**. Ưu tiên luyệnhướngdẫn→sai/xóa/sửađúng→lưuthoát/resume, footerprep/roadmap3bước,1v1/nhómkếtquả,tàikhoản/gópý,âm/nhạc vàPencil3–4chữsố. Kiểmthửtựđộng/IPA khôngthaynghiệmthuthiếtbị.

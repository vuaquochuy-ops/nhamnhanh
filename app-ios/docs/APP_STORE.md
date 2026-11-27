# Phát hành Nhẩm Nhanh trên iOS

## Bản TestFlight tích hợp17 — đã sẵn sàng thử nội bộ ·20/10/2026

Lệnh mới trong chat App Store: “Push lên bản mới test đi”, kèm yêu cầu ghép commit5ed216d từ chat Viết ipad. Lệnh này thay các ghi chú giữ source/chưa build trước đó. Đã ghép 5ed216d qua cherry-pick7386e51 và sửa ổn định/nhập/âm/nhạc78fd128 trên nền build16. Đọc docs/TESTFLIGHT_STABILITY_RELEASE.md cho trạng thái xác minh. Đã phát hành1.0.0(17) từ source2ec1ca8: EAS10fabeda-e081-4b96-9b29-afb8cfe7f30f FINISHED; đúng một submission7683d4b3-abdb-4972-bf7e-a7c926a03454 FINISHED; Apple VALID/IN_BETA_TESTING, expired=false. Có thể cập nhật TestFlight nhómTeam(Expo);76suite và native compile/ký qua, IPA đã đối chiếu. Chỉ phát hành iOS/TestFlight nội bộ, không deploy web/backend, không App Review. Không upload lại16 hoặc17; cảm giác/âm/crash trên iPad thật vẫn cần thử.

## Đã sửa source: thiếu chữ số chờ 1,5 giây — CHƯA PHÁT HÀNH · 20/10/2026

Chủ game đã duyệt: câu có đáp án từ3 chữ số, nếu nhận dạng còn thiếu thì chờ đủ1500ms từ lần nhấc bút cuối; đủ hoặc thừa chữ số giữ nhịp nhanh450ms như build14. Câu1–2 chữ số giữ240ms và chờ đủ chữ số. Hết1500ms vẫn thiếu thì chấm nguyên chuỗi số đã viết, kể cả sai; không thêm số, không chọn ứng viên theo đáp án. Native nhận duy nhất số chữ số cho bước chờ sau khi đã chọn ứng viên; không truyền giá trị đáp án vào MLKit. Thời gian nhận dạng nằm trong1500ms, không cộng thêm1500ms sau callback.

Native gửi pending để hiện “Đang đọc… · viết tiếp”, giữ nét và hủy chờ khi có nét mới/xóa/đổi câu/disable/nền/xoay/resize/unmount. Chặn lại version/revision tại lúc phát kết quả cuối, không dùng timer JS có thể chạy sau nét mới. Giữ sửa crash14 (`preContext:""`), tự xóa unreadable và luật/đồng hồ/phạt cũ.

**Trạng thái lịch sử tại commit5ed216d: chủ game yêu cầu giữ source để ghép phát hành chung. Lệnh mới trong chat App Store ngày20/10 đã cho phép ghép và build/upload TestFlight mới.** Build16 là binary đã phát hành gần nhất; chưa có thay đổi1500ms trên máy cho tới khi binary mới được xác nhận. Thay đổi có native Swift nên cần binary chung mới khi được yêu cầu, không coi JS export hay unit test là QA iPad thật.

Kiểm tra local đã qua: `node server/penciltest.cjs` (pending/final, viết tiếp, kết quả cũ, clear/đổi câu/nền/disable/unmount và hết giờ), `python3 scripts/test-pencil-native.py` (24 ca nhận số +1000 số và13 ca thời gian1500ms), TypeScript noEmit, Swift syntax và diff check. Chưa compile module bằng iOS SDK hoặc thử Pencil/MLKit trên iPad sau thay đổi; chờ binary phát hành chung.

## App Store readiness và rule tên tự do — build16 ·20/10/2026

Chủ game đã xác nhận triển khai. Web/backend `7206438a13c527a6cc24beeee29cb965fe827420` live success, Vercel7191660372/Railway7191657682, CI39370506135 success. Chỉ lọc từ/cụm phân biệt chủng tộc rõ ràng; không chặn tiếng lóng/chửi tục. Thêm báo cáo/chặn/bỏ chặn, hộp thư quản trị và hỗ trợ trực tiếp riêng tư, policy MLKit/song ngữ. Tracking/schema/queue/lịch sử/điểm/âm/FX giữ nguyên. Xem APP_STORE_READINESS và ANALYTICS_PROPOSAL.

App **1.0.0(16)** source `6bafcfb097c2433242fed978041e2eff73143a14`, EAS `cd8e3af4-6aec-440d-8589-82cca2952f28` FINISHED. IPA đã kiểm tra đúng app/build/source, chữ ký `FARB3T6LA6.com.nhamnhanh.app`, entitlement Universal Links và copy rule mới trong Hermes bundle. Giữ sửa crash build14 (`preContext` rỗng, không nil). Source mới đã qua72 suite trên DB/server tạm, TypeScript app/server, copy Vi/En và export iOS/web.

Một submission duy nhất `5f03724c-d10f-4a35-b377-e0dc3da62b18` upload FINISHED lúc11:43:22VN20/10. Apple đã xác nhận16 VALID/IN_BETA_TESTING, expired=false: sẵn sàng cập nhật TestFlight nội bộ. Đối chiếu cuối đúng một submission16 FINISHED. Không tạo submission khác khi Apple đang xử lý. Build15 sourceedfd661 dùng bộ lọc cũ, đã bị thay thế và không submit. Build14 do chat Viết ipad phát hành trước đó, không upload lại.

App Privacy12nhóm đã cấu hình, chưa Publish vì vẫn chờ xác nhận cam kết riêng của chủ tài khoản; bảng độ tuổi và URL hỗ trợ đã lưu. Không triển khai đề xuất đổi analytics và không gửi App Review/App Store release. Cảm giác nhập/Pencil/âm trên máy thật vẫn cần người dùng thử đúng binary16.


## Ưu tiên nhận chữ số — build13 · 20/10/2026

Chủ game duyệt sửa nhận số sau video9 bị xóa. Source `0f46478` ghép native-parity build12, giữ Universal Links, chia sẻ PNG, footer ngôn ngữ và Pencil v2. Native lấy ứng viên số được ML Kit xếp hạng cao nhất và cung cấp WritingArea; không dùng đáp án đúng hoặc thay g/q thành9. Xem `IPAD_PENCIL.md`.

EAS **1.0.0 (13)** `23f31839-1001-4b9b-a924-7a572eea3864` FINISHED lúc17:48:11UTC19/10 (00:48:11VN20/10). Đã tải IPA, đối chiếu build13/source/bundle ID và entitlement ký `applinks:nham-nhanh.vercel.app`. Đã tạo đúng một submission `56c8ef90-91c1-48b9-95be-dcca23daea83`; trạng thái `IN_QUEUE` tại EAS, Apple chưa nhận binary13; chưa cài được qua TestFlight. Lần kiểm tra cuối xác nhận đúng một submission13. Không tạo lượt gửi khác cho13. Submission12 do chat kia quản lý, không retry12.

69 suite hồi quy/tsc app-server/export iOS-web qua. Swift policy thật qua24 ca ứng viên và1000 số; native module đã compile trên EAS. Các ca này kiểm tra chọn kết quả nhận dạng, không chứng minh nhận dạng nét9 của mọi người. Cần thử9/19/49/99 trên iPad thật sau cài. Không deploy web/backend hoặc App Review trong lượt này.

## Bút iPad v2 — TestFlight10 sẵn sàng thử · 19/10/2026

Theo yêu cầu mới trong chat Viết ipad, đang chuẩn bị bản bút tiếp theo; đã ghép bản song ngữ9 qua d96a343. Source `943d59d` giữ ô viết bên phải cả dọc/ngang, nét7.5pt, tự xóa đồng thời báo unreadable, chốt câu từ3 chữ số sau khoảng nghỉ450ms; câu1–2 chữ số giữ rule cũ. Chi tiết `IPAD_PENCIL.md`.

EAS **1.0.0 (10)** `5e6dfd76-b642-423d-a497-5bec6f5fd96b` FINISHED, đã ký source943d59d lúc11:40:51UTC19/10. Submission duy nhất `9e637494-7c41-47ca-a8ec-13f8b54bf079` upload thành công. Đã đọc trực tiếp Apple: `processingState=VALID`, `internalState=IN_BETA_TESTING`, chưa expired; sẵn sàng cập nhật TestFlight nội bộ. Đã kiểm tra cuối: đúng một submission10 FINISHED; không gửi lại. Chat Viết ipad là đầu mối lượt này. Không upload lại build9 hoặc10.

Source tích hợp qua65 suite hồi quy trên DB/server tạm, TypeScript app/server, Swift syntax và kiểm tra normalization Swift chạy thật. Export iOS/web qua; fixture component native với Pencil renderer/model/account giả đã kiểm tra5 kích thước iPad, câu ngắn/dài/English và vùng viết đứng yên khi FX chạy. Đây không thay xác nhận cảm giác/độ chính xác/độ trễ trên iPad thật. Không App Review hoặc deploy web/backend trong lượt này.

## TestFlight9 song ngữ đã upload · 19/10/2026

EAS1.0.0(9) `3c17df08-00e3-40b8-989e-4d598bf6926a` FINISHED; submission duy nhất `12739e32-c6f3-494c-97d5-dac73fd0d1b9` upload Apple thành công. Đã đọc trực tiếp Apple: VALID/IN_BETA_TESTING, chưa expired; sẵn sàng cập nhật TestFlight nội bộ. Không upload lại. Web/backend song ngữ đã phát hành. Xem `LOCALIZATION_RELEASE.md` cho source/QA/đầu mối phát hành hiện hành; các mục chưa phát hành bên dưới là lịch sử.

## Source song ngữ, mặc định tiếng Việt · 19/10/2026

Nhánh `codex/english` chuẩn bị Anh/Việt cho web/app, mặc định tiếng Việt trên mọi thiết bị/trình duyệt, tùy chọn Tiếng Việt / English thu gọn trong Tài khoản. Xem `LOCALIZATION.md` cho quyết định, đối chiếu production và QA. Build8 đang có **chưa chứa** phần này; cần backend preference API và binary ký mới có ExpoLocalization/cấu hình en/nhãn Pencil. Chưa build/upload hoặc sửa metadata App Store trong lượt song ngữ. Chỉ một đầu mối phát hành, kiểm tra submission hiện có trước khi gửi.

## Build8 đã qua xử lý Apple, sẵn sàng thử nội bộ · 19/10/2026

Đã đọc trạng thái trực tiếp App Store Connect bằng `eas submit:status`: **1.0.0 (8)** có `processingState=VALID`, `internalState=IN_BETA_TESTING`, `expired=false`. Bản hiện có đã được chấp nhận và sẵn sàng cho tester nội bộ; email upload trùng không cần build mới. Chưa gửi external beta review/App Review. Bước tiếp theo: cập nhật TestFlight build8 trên iPhone/iPad, thử nhập phím nhanh/âm/hiệu ứng và Apple Pencil, ghi nhận lỗi thực tế trước khi chuẩn bị submit. Trạng thái “chưa xác nhận sẵn sàng cài” bên dưới là lịch sử trước lần kiểm tra này; chưa có xác nhận hành vi trên thiết bị.

## Đính chính: hai lượt gửi cùng build8 · 19/10/2026

Hai chat đã submit cùng binary EAS `1bf76aad-84b9-4e44-a372-fbb16447a5b3` qua `1dc92f75-4161-48de-9f9c-86f78cb51e4e` và `53cdb216-90b9-4548-9a46-b90b7e2a8f52`. Email Apple ITMS-90189 do chủ app cung cấp xác nhận build **1.0.0 (8)** đã được upload trước đó và lượt trùng bị từ chối. Chưa xác định email ứng với submission nào; không suy log EAS thành cả hai lượt được Apple chấp nhận. Cần kiểm tra trạng thái build8 hiện có trong TestFlight; chưa có xác nhận sẵn sàng cài. Không tạo build9 hay upload lại chỉ vì email này. Các mục “upload thành công” bên dưới ghi nhận kết quả bước EAS, không thay trạng thái xử lý Apple. Chat “Viết ipad” phụ trách phát hành, chat refine dừng submit để tránh lặp.

## Apple Pencil và refine native · TestFlight build 8, 19/10/2026

Build **1.0.0 (8)** EAS `1bf76aad-84b9-4e44-a372-fbb16447a5b3`, source `5bf94f3`, đã ký thành công lúc16:34:42VN19/10. Submission `53cdb216-90b9-4548-9a46-b90b7e2a8f52` đã xác nhận upload App Store Connect thành công; Apple đang xử lý, chưa xác nhận sẵn sàng cài. Chủ game đã cho phép rõ tải source lên EAS và binary lên TestFlight. Không gửi App Review hoặc deploy web/backend.

Bản này ghép commit refine cuối `4546607` từ chat song song, các luật t4/tracking đã phát hành, cùng module Apple Pencil nhận dạng trên iPad. 61 bộ hồi quy qua trên DB/server tạm; TypeScript app/server qua. Native PencilKit/ML Kit đã biên dịch và ký thật trong EAS. Build7 `b1874b8f-a5c6-4453-81fb-2294c1b412e1` cũng đã build thành công nhưng không submit, được thay bằng bản tích hợp8.

Khi TestFlight hiện8: trên iPad chọn **Đổi cách nhập → Apple Pencil**, chờ tải bộ nhận chữ lần đầu rồi bắt đầu một trong ba chế độ chơi đơn. Có **Xóa nét** và **Dùng bàn phím** ngay trong ván. Kiểm tra thực tế chữ nhiều nét, số nhiều chữ số, đặt lòng bàn tay, nhập nhanh, đổi câu/hết giờ/nền-hiện và chuyển về bàn phím. Chưa có xác nhận độ chính xác, độ trễ hoặc cảm giác bút trên iPad thật. Chi tiết `IPAD_PENCIL.md`. Các hiệu ứng/âm native và multiplayer của bản refine vẫn cần QA máy thật.

## Bút iPad + refine native — TestFlight build 8, 19/10/2026

Source tích hợp `5bf94f3` trên `codex/ipad-pencil` đã gồm toàn bộ refine `4546607`, luật t4 và nhập Apple Pencil. EAS build `1bf76aad-84b9-4e44-a372-fbb16447a5b3`, **1.0.0 (8)**, đã ký thành công. Submission `1dc92f75-4161-48de-9f9c-86f78cb51e4e` xác nhận upload App Store Connect thành công ngày 19/10; Apple đang xử lý, chưa xác nhận sẵn sàng cài. Dùng build 8 để thử bản tích hợp; build 7 trước đó chưa có đủ refine cuối. Không gửi App Review hoặc deploy web/server.

61 suite hồi quy của source tích hợp đã qua. Trên iPad, chọn **Đổi cách nhập → Apple Pencil** tại Home, đợi chuẩn bị mô hình rồi chơi đơn; có **Dùng bàn phím** trong ván. Cần thử iPhone/iPad thật cho độ mượt nhập hai ngón, âm/rung/hiệu ứng và độ chính xác/độ trễ nhận chữ. Build ký thành công không thay xác nhận trên phần cứng.

## Source chuẩn bị submit · 19/10/2026

Lượt refine mới dùng web làm chuẩn: UI xanh/viền mực/bàn phím nổi, giữ thẻ tiến độ, chữ lớn; bổ sung/kiểm tra các đường hiệu ứng native và cùng42SFX/4lớp nhạc. Source app đã nhập t4/tracking web và quảng bá khả năng vs7 cho binary mới, server vẫn chọn nhánh theo cơ chế A/B hiện hành. Native cũ trên TestFlight không tự có các thay đổi này. Chi tiết quyết định/kiểm chứng/giới hạn ở `NATIVE_ARENA.md`.

Chưa tạo binary ký số mới, upload TestFlight hoặc gửi App Review trong lượt này. Export Hermes và fixture không thay kiểm thử bản cài thật. Trước submit cần so trực tiếp iPhone/iPad: UI/safe area, nhập nhanh hai ngón và số lặp, 123/789, combo5/10/15/20/30, sai/bỏ/NGU nhóm (gồm tim cuối), VÃI/pháo giấy/lên tầng/lên bậc, nhạc tăng/duck/mute, 1v1 cả luật server chọn (máu/lực/đòn/HP/cảnh báo), kết quả/ngai vàng/chia sẻ, nền/hiện/mất mạng/gửi lại và receipt. Dùng thiết bị/tài khoản test được đánh dấu, không làm giả dữ liệu production.

## Đã chuẩn bị

- EAS project `@huyinin219/nham-nhanh`, ID `2f1fb67a-2ffb-4863-a9b3-3919b9f3a6d0`.
- Tên Nhẩm Nhanh, bản 1.0.0; bundle `com.nhamnhanh.app` đã đăng ký, App Store Connect ID `6823474910`. `supportsTablet=true`, nên cần kiểm tra cả iPad và ảnh phù hợp trước submit.
- `eas.json` production dùng HTTPS/WSS Railway và site Vercel, autoIncrement build number, submit đúng App Store Connect ID. Build 2 đã ký/upload thành công và cài qua TestFlight nội bộ; chưa phát hành App Store.
- Sửa ba lỗi truy cập DOM trên native; native AppState giữ nhịp đo khi ẩn/hiện. Các schema tracking/mastery và app cũ được giữ.
- Tắt quyền microphone/record/background audio không dùng; ATS không cho arbitrary loads; khai báo required-reason API từ thư viện RN đang cài. Đây không thay phần khai App Privacy trên App Store Connect.
- Icon 1024×1024 opaque và nguồn `assets/icon.svg`; render lại bằng `sharp` qua `scripts/render-icon.cjs`. Trang `/privacy.html`, `/support.html`, link dễ thấy trong menu/tài khoản; xóa tài khoản có mật khẩu và xác nhận riêng.

## Còn cần trước TestFlight/App Review

1. Chủ Apple Developer đã hoàn tất đăng nhập/2FA, EAS có distribution certificate/provisioning và API key vai trò APP_MANAGER. Tái sử dụng quyền hiện có khi build/submit; không gửi mật khẩu/2FA hoặc file .p8 vào chat/Git.
2. Bundle ID, app record và `ascAppId` đã xác nhận. Các thỏa thuận Apple và thông tin pháp lý phải do chủ tài khoản hoàn tất nếu Apple yêu cầu thêm.
3. Chốt tên chủ thể vận hành, email hỗ trợ công khai và nội dung quyền riêng tư với chủ game; chưa tự đưa email đăng nhập cá nhân lên website. Support hiện dùng góp ý trong game và hai luồng khôi phục. Bổ sung kênh liên hệ trực tiếp trước submit.
4. Điền App Privacy theo dữ liệu thực bên dưới, độ tuổi/đối tượng, quyền nội dung và export compliance. Không tự chọn Kids Category chỉ vì game tính nhẩm. Kiểm tra manifest trong binary cuối cùng và cảnh báo App Store, không chỉ dựa trên export JS.
5. Build ký số, chạy TestFlight trên iPhone và iPad thật: đăng ký/đăng nhập/khôi phục, tất cả chế độ, nhập nhanh, tắt/mở app, chuyển mạng/mất mạng rồi gửi lại, âm thanh/haptic, luật/card/mastery, xóa tài khoản bằng account test, đọc đủ tracking ở admin. Kiểm tra phiên dài, memory/battery và thiết bị cũ. Test mô phỏng/browser không thay các bước này.
6. Ảnh chụp từ app thực, mô tả tiếng Việt, từ khóa, support/privacy URL, thông tin review và tài khoản demo có thể truy cập đầy đủ tính năng. Chưa tạo ảnh giả hoặc tài khoản production demo.

## Crash TestFlight build 2 — 16/10/2026

Build EAS `fc0eca20-e094-4a7a-8e5b-2e795e893650`, commit `347e3cb`, đã upload App Store Connect. File `.ips` chỉ cho biết lỗi JavaScript fatal; log Console trực tiếp từ iPhone xác nhận `TypeError: Cannot assign to property 'playbackRate' which has only a getter`, component Countdown. Expo Audio iOS cung cấp getter `playbackRate` và hàm `setPlaybackRate`; đổi cả hai chỗ gán trong sounds.ts sang hàm, giữ nguyên tham số âm thanh và mọi schema tracking. Không quy lỗi này cho database hay Expo Asset: build 2 đã có module ExpoAsset trong native build.

Kiểm tra `test:native-audio` phải tái hiện lỗi trước sửa và qua sau sửa; CI thêm Expo Doctor, dependency expo-asset trực tiếp và patch Expo đúng bộ SDK. Cần build ký số mới và xác nhận trên iPhone thật; thành công export JS hoặc test mock chưa đủ xác nhận hết crash.

Build 3 EAS `44c12f7f-12f0-4141-b118-653687976a7a`, commit `f8b5872`, đã ký và upload thành công qua submission `215ce853-fabd-4e6a-908a-0dbc841d82a8`. Chủ game đã cập nhật TestFlight và xác nhận mở app/chơi Nước Rút qua đếm ngược được trên iPhone. Đây là xác nhận cho lỗi crash trên; các chế độ khác, phiên dài, tracking thực trên admin và iPad vẫn cần kiểm thử theo checklist. Chưa gửi App Review/phát hành công khai.

## Đua nhóm — TestFlight build 4, 16/10/2026

Build EAS `7df8119e-305f-4ac4-9441-e8d3e79777b9`, source `83cb447`, phiên bản **1.0.0 (4)**, đã ký và upload thành công qua submission `51e4aa74-4b9e-4c31-a74c-dc2d3dbb8b65`. Có bảng tổng điểm buổi, 32 headline, hiệu ứng và mời QR/link; thêm react-native-svg 15.15.4 và expo-clipboard theo SDK57. Không thay luật/đề/mastery/NQ. Source đã qua 39 bộ test, tsc app/server, Expo Doctor 21/21, export web/iOS và CI; kiểm thử UI ở desktop/390×844, QR giải mã từ ảnh chụp, chơi nhiều ván và reload dùng DB tạm.

Upload thành công vẫn cần Apple xử lý build và thử trên máy thật: cập nhật (4), tạo/vào phòng, QR + sao chép/chia sẻ, chơi ≥2 ván để xem tổng điểm và headline, tắt/mở mạng để nối lại, ngồi xem/vào muộn, kiểm tra âm/đếm ngược và mở lại Nước Rút. Chưa xác nhận binary (4) trên iPhone/iPad, chưa gửi App Review/phát hành App Store. Bản vá server sau source này cô lập thành viên đã chuyển phòng và thêm index báo cáo; không cần cài lại binary cho bản vá server.

## Lệnh khi chủ tài khoản đã sẵn sàng

```sh
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios --profile production --latest
```

EAS Submit tải binary lên App Store Connect; vẫn cần metadata, chọn build và gửi App Review. Không coi “upload thành công” là “đã lên App Store”. [Hướng dẫn Expo](https://docs.expo.dev/submit/ios/), [Apple submit app](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app).

## Bản đồ App Privacy để chủ app xác nhận

| Dữ liệu thực | Nhóm Apple cần xem xét | Mục đích hiện tại |
| --- | --- | --- |
| Tên hiển thị, email khôi phục; phone tự nguyện/hỗ trợ | Contact Info | App Functionality; xin góp ý qua email chỉ khi đồng ý riêng |
| ID tài khoản, mã visitor/phiên/ván của first party | Identifiers | App Functionality, Analytics |
| Bắt đầu/kết thúc, tương tác, thời gian, kỷ lục/NQ/mastery, lịch sử trận | Usage Data / Gameplay Content | App Functionality, Analytics |
| Khảo sát, nhóm tuổi, lý do chơi, góp ý tự nguyện | User Content / Other Data theo câu trả lời thực | App Functionality, Analytics |
| Browser, thiết bị, lỗi runtime và diagnostics nhập/đo | Diagnostics / Usage Data | App Functionality, Analytics |

Một phần dữ liệu gắn với tài khoản; visitor có thể nối tài khoản khi đăng nhập, nên không tự khai mọi dữ liệu là “không liên kết danh tính”. Không có SDK quảng cáo/cross-company tracking hiện tại; “analytics” trong game không tự đồng nghĩa với định nghĩa tracking của Apple. Khai cả nhà cung cấp/SDK theo bản binary cuối và cách vận hành thật. [Định nghĩa Apple App Privacy](https://developer.apple.com/app-store/app-privacy-details/), [quản lý khai báo](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/).

Xóa tài khoản theo [yêu cầu Apple](https://developer.apple.com/support/offering-account-deletion-in-your-app/): API chỉ tự xóa tài khoản đang đăng nhập sau xác minh mật khẩu, không tự động xóa người dùng production. Xóa dữ liệu/contacts/run/rating/mastery và research gắn riêng; lịch sử đối thủ giữ kết quả đã ẩn danh. Trình duyệt có nhiều tài khoản không bị xóa nhầm dữ liệu người khác. Backup kỹ thuật có vòng đời riêng được mô tả trong policy/operations.


### Ngai vàng cuối buổi nhóm · source 16/10/2026

Cảnh cuối buổi và chia sẻ ảnh thêm `expo-file-system` / `expo-sharing` đúng SDK 57. Cần tạo binary mới khi phát hành; build TestFlight hiện có không tự có hai module này. Chỉ đã kiểm tra source/export và mô phỏng API native; trước phát hành kiểm tra máy thật: chốt buổi 2–8 người, nền/hiện/Back, reduced motion, âm/haptic, xuất PNG, mở/hủy share sheet, Save to Files, tạo buổi mới và xem archive. Chưa build hoặc upload TestFlight cho thay đổi này.


## Sân chơi native — TestFlight build 5, 18/10/2026

Build EAS `eedd1b18-22b8-4f23-a3e8-fbddadcaf373`, source `8d250c1` (UI `9f4533b`), phiên bản **1.0.0 (5)**, đã ký/build và upload thành công qua submission `2a5389b2-f3b0-4362-95d8-5b99bd0b5814`. EAS Submit xác nhận Apple đang xử lý; chưa xác nhận binary đã sẵn sàng cài. Không gửi App Review/phát hành App Store. Người dùng đã cho phép rõ upload source lên EAS và đưa bản thử lên TestFlight.

Có Sân chơi native, tab Chơi/Cùng bạn/Ngôi đền, màn kết quả Sprint gọn và đền Hy Lạp SVG đọc dữ liệu thật. Giữ GameScreen/QuestionBoard/NumPad, engine, âm/combo/NGU và các chế độ gốc. Năm bậc tự mở theo ticket/server, không chọn bậc, không đổi luật hay dữ liệu production. Xem `NATIVE_ARENA.md`.

Đã qua 50 bộ hồi quy trên DB tạm, tsc app, Doctor21/21, export iOS/web và fixture luồng code thật với API giả ở 320×568/390×844/820×1180. Máy chưa có Xcode Simulator; cần chủ game cập nhật (5) trên iPhone để kiểm tra âm/rung/feel, safe area, đủ20câu, combo5/10/15, kỷ lục/lên bậc, đồng bộ/mất mạng, khách/đăng nhập và các chế độ khác. Chưa có xác nhận thử máy thật cho bản này.

## Đồng bộ màn chơi và giảm tải native — TestFlight build6, 19/10/2026

Chủ game đã cài5 và phản hồi Nước Rút hơi lag, thiết kế màn chơi lệch Home. Source `d091b9e` đổi khung chơi native/palette/phím, tách Skip44px khỏi board, giữ engine/luật/tracking/âm/combo/NGU/VÃI; giảm view nền, cấu hình audio lặp và thời gian che câu mới. Chi tiết `NATIVE_ARENA.md`. Qua tsc,50hồi quy DB tạm,Doctor21/21,export iOS/web; fixture3mode/combo15 và safearea320/390/820, không request production. Chưa đo FPS/input latency hoặc xác nhận hết lag trên iPhone.

Build **1.0.0(6)** EAS `b4b6317f-d005-4bab-826f-19f5c908322f` đã ký/build thành công, hoàn tất00:14VN19/10. Submission `35200762-a617-4dd6-898b-847336e729fb` xác nhận upload App Store Connect thành công, Apple đang xử lý; chưa xác nhận sẵn sàng cài TestFlight. Dùng quyền EAS/TestFlight chủ game đã cấp; archive không credential/env/private key/SQLite. Không đổi nhóm tester, không App Review/App Store release, không deploy web/server. Khi6hiện trên TestFlight, cần so độ phản hồi nhập nhanh/chuyển câu/combo với5trên iPhone thật và kiểm tra Home→game→result liền mạch.

App Privacy update20/10/2026: owner reports completing Apple Publish. Recorded as user-confirmed; not independently verified via UI (local browser disabled) and the official API does not expose the label publication state. Do not request the same approval again. App Review submission is still unperformed. Fresh API audit: draft1.0 PREPARE_FOR_SUBMISSION, no selected build/review detail, en-US description/keywords empty and0screenshots; support/privacy URLs and age answers are saved. Pricing/territory availability need direct confirmation; earlier404is not proof of an unpaid app or unavailable territory.


---

## Web production history merged 04/11/2026

# Phát hành Nhẩm Nhanh trên iOS

## TestFlight9 song ngữ đã upload · 19/10/2026

EAS1.0.0(9) `3c17df08-00e3-40b8-989e-4d598bf6926a` FINISHED; submission duy nhất `12739e32-c6f3-494c-97d5-dac73fd0d1b9` upload Apple thành công. Đã đọc trực tiếp Apple: VALID/IN_BETA_TESTING, chưa expired; sẵn sàng cập nhật TestFlight nội bộ. Không upload lại. Web/backend song ngữ đã phát hành. Xem `LOCALIZATION_RELEASE.md` cho source/QA/đầu mối phát hành hiện hành; các mục chưa phát hành bên dưới là lịch sử.

## Source song ngữ, mặc định tiếng Việt · 19/10/2026

Nhánh `codex/english` chuẩn bị Anh/Việt cho web/app, mặc định tiếng Việt trên mọi thiết bị/trình duyệt, tùy chọn Tiếng Việt / English thu gọn trong Tài khoản. Xem `LOCALIZATION.md` cho quyết định, đối chiếu production và QA. Build8 đang có **chưa chứa** phần này; cần backend preference API và binary ký mới có ExpoLocalization/cấu hình en/nhãn Pencil. Chưa build/upload hoặc sửa metadata App Store trong lượt song ngữ. Chỉ một đầu mối phát hành, kiểm tra submission hiện có trước khi gửi.

## Build8 đã qua xử lý Apple, sẵn sàng thử nội bộ · 19/10/2026

Đã đọc trạng thái trực tiếp App Store Connect bằng `eas submit:status`: **1.0.0 (8)** có `processingState=VALID`, `internalState=IN_BETA_TESTING`, `expired=false`. Bản hiện có đã được chấp nhận và sẵn sàng cho tester nội bộ; email upload trùng không cần build mới. Chưa gửi external beta review/App Review. Bước tiếp theo: cập nhật TestFlight build8 trên iPhone/iPad, thử nhập phím nhanh/âm/hiệu ứng và Apple Pencil, ghi nhận lỗi thực tế trước khi chuẩn bị submit. Trạng thái “chưa xác nhận sẵn sàng cài” bên dưới là lịch sử trước lần kiểm tra này; chưa có xác nhận hành vi trên thiết bị.

## Đính chính: hai lượt gửi cùng build8 · 19/10/2026

Hai chat đã submit cùng binary EAS `1bf76aad-84b9-4e44-a372-fbb16447a5b3` qua `1dc92f75-4161-48de-9f9c-86f78cb51e4e` và `53cdb216-90b9-4548-9a46-b90b7e2a8f52`. Email Apple ITMS-90189 do chủ app cung cấp xác nhận build **1.0.0 (8)** đã được upload trước đó và lượt trùng bị từ chối. Chưa xác định email ứng với submission nào; không suy log EAS thành cả hai lượt được Apple chấp nhận. Cần kiểm tra trạng thái build8 hiện có trong TestFlight; chưa có xác nhận sẵn sàng cài. Không tạo build9 hay upload lại chỉ vì email này. Các mục “upload thành công” bên dưới ghi nhận kết quả bước EAS, không thay trạng thái xử lý Apple. Chat “Viết ipad” phụ trách phát hành, chat refine dừng submit để tránh lặp.

## Apple Pencil và refine native · TestFlight build 8, 19/10/2026

Build **1.0.0 (8)** EAS `1bf76aad-84b9-4e44-a372-fbb16447a5b3`, source `5bf94f3`, đã ký thành công lúc16:34:42VN19/10. Submission `53cdb216-90b9-4548-9a46-b90b7e2a8f52` đã xác nhận upload App Store Connect thành công; Apple đang xử lý, chưa xác nhận sẵn sàng cài. Chủ game đã cho phép rõ tải source lên EAS và binary lên TestFlight. Không gửi App Review hoặc deploy web/backend.

Bản này ghép commit refine cuối `4546607` từ chat song song, các luật t4/tracking đã phát hành, cùng module Apple Pencil nhận dạng trên iPad. 61 bộ hồi quy qua trên DB/server tạm; TypeScript app/server qua. Native PencilKit/ML Kit đã biên dịch và ký thật trong EAS. Build7 `b1874b8f-a5c6-4453-81fb-2294c1b412e1` cũng đã build thành công nhưng không submit, được thay bằng bản tích hợp8.

Khi TestFlight hiện8: trên iPad chọn **Đổi cách nhập → Apple Pencil**, chờ tải bộ nhận chữ lần đầu rồi bắt đầu một trong ba chế độ chơi đơn. Có **Xóa nét** và **Dùng bàn phím** ngay trong ván. Kiểm tra thực tế chữ nhiều nét, số nhiều chữ số, đặt lòng bàn tay, nhập nhanh, đổi câu/hết giờ/nền-hiện và chuyển về bàn phím. Chưa có xác nhận độ chính xác, độ trễ hoặc cảm giác bút trên iPad thật. Chi tiết `IPAD_PENCIL.md`. Các hiệu ứng/âm native và multiplayer của bản refine vẫn cần QA máy thật.

## Bút iPad + refine native — TestFlight build 8, 19/10/2026

Source tích hợp `5bf94f3` trên `codex/ipad-pencil` đã gồm toàn bộ refine `4546607`, luật t4 và nhập Apple Pencil. EAS build `1bf76aad-84b9-4e44-a372-fbb16447a5b3`, **1.0.0 (8)**, đã ký thành công. Submission `1dc92f75-4161-48de-9f9c-86f78cb51e4e` xác nhận upload App Store Connect thành công ngày 19/10; Apple đang xử lý, chưa xác nhận sẵn sàng cài. Dùng build 8 để thử bản tích hợp; build 7 trước đó chưa có đủ refine cuối. Không gửi App Review hoặc deploy web/server.

61 suite hồi quy của source tích hợp đã qua. Trên iPad, chọn **Đổi cách nhập → Apple Pencil** tại Home, đợi chuẩn bị mô hình rồi chơi đơn; có **Dùng bàn phím** trong ván. Cần thử iPhone/iPad thật cho độ mượt nhập hai ngón, âm/rung/hiệu ứng và độ chính xác/độ trễ nhận chữ. Build ký thành công không thay xác nhận trên phần cứng.

## Source chuẩn bị submit · 19/10/2026

Lượt refine mới dùng web làm chuẩn: UI xanh/viền mực/bàn phím nổi, giữ thẻ tiến độ, chữ lớn; bổ sung/kiểm tra các đường hiệu ứng native và cùng42SFX/4lớp nhạc. Source app đã nhập t4/tracking web và quảng bá khả năng vs7 cho binary mới, server vẫn chọn nhánh theo cơ chế A/B hiện hành. Native cũ trên TestFlight không tự có các thay đổi này. Chi tiết quyết định/kiểm chứng/giới hạn ở `NATIVE_ARENA.md`.

Chưa tạo binary ký số mới, upload TestFlight hoặc gửi App Review trong lượt này. Export Hermes và fixture không thay kiểm thử bản cài thật. Trước submit cần so trực tiếp iPhone/iPad: UI/safe area, nhập nhanh hai ngón và số lặp, 123/789, combo5/10/15/20/30, sai/bỏ/NGU nhóm (gồm tim cuối), VÃI/pháo giấy/lên tầng/lên bậc, nhạc tăng/duck/mute, 1v1 cả luật server chọn (máu/lực/đòn/HP/cảnh báo), kết quả/ngai vàng/chia sẻ, nền/hiện/mất mạng/gửi lại và receipt. Dùng thiết bị/tài khoản test được đánh dấu, không làm giả dữ liệu production.

## Đã chuẩn bị

- EAS project `@huyinin219/nham-nhanh`, ID `2f1fb67a-2ffb-4863-a9b3-3919b9f3a6d0`.
- Tên Nhẩm Nhanh, bản 1.0.0; bundle `com.nhamnhanh.app` đã đăng ký, App Store Connect ID `6823474910`. `supportsTablet=true`, nên cần kiểm tra cả iPad và ảnh phù hợp trước submit.
- `eas.json` production dùng HTTPS/WSS Railway và site Vercel, autoIncrement build number, submit đúng App Store Connect ID. Build 2 đã ký/upload thành công và cài qua TestFlight nội bộ; chưa phát hành App Store.
- Sửa ba lỗi truy cập DOM trên native; native AppState giữ nhịp đo khi ẩn/hiện. Các schema tracking/mastery và app cũ được giữ.
- Tắt quyền microphone/record/background audio không dùng; ATS không cho arbitrary loads; khai báo required-reason API từ thư viện RN đang cài. Đây không thay phần khai App Privacy trên App Store Connect.
- Icon 1024×1024 opaque và nguồn `assets/icon.svg`; render lại bằng `sharp` qua `scripts/render-icon.cjs`. Trang `/privacy.html`, `/support.html`, link dễ thấy trong menu/tài khoản; xóa tài khoản có mật khẩu và xác nhận riêng.

## Còn cần trước TestFlight/App Review

1. Chủ Apple Developer đã hoàn tất đăng nhập/2FA, EAS có distribution certificate/provisioning và API key vai trò APP_MANAGER. Tái sử dụng quyền hiện có khi build/submit; không gửi mật khẩu/2FA hoặc file .p8 vào chat/Git.
2. Bundle ID, app record và `ascAppId` đã xác nhận. Các thỏa thuận Apple và thông tin pháp lý phải do chủ tài khoản hoàn tất nếu Apple yêu cầu thêm.
3. Chốt tên chủ thể vận hành, email hỗ trợ công khai và nội dung quyền riêng tư với chủ game; chưa tự đưa email đăng nhập cá nhân lên website. Support hiện dùng góp ý trong game và hai luồng khôi phục. Bổ sung kênh liên hệ trực tiếp trước submit.
4. Điền App Privacy theo dữ liệu thực bên dưới, độ tuổi/đối tượng, quyền nội dung và export compliance. Không tự chọn Kids Category chỉ vì game tính nhẩm. Kiểm tra manifest trong binary cuối cùng và cảnh báo App Store, không chỉ dựa trên export JS.
5. Build ký số, chạy TestFlight trên iPhone và iPad thật: đăng ký/đăng nhập/khôi phục, tất cả chế độ, nhập nhanh, tắt/mở app, chuyển mạng/mất mạng rồi gửi lại, âm thanh/haptic, luật/card/mastery, xóa tài khoản bằng account test, đọc đủ tracking ở admin. Kiểm tra phiên dài, memory/battery và thiết bị cũ. Test mô phỏng/browser không thay các bước này.
6. Ảnh chụp từ app thực, mô tả tiếng Việt, từ khóa, support/privacy URL, thông tin review và tài khoản demo có thể truy cập đầy đủ tính năng. Chưa tạo ảnh giả hoặc tài khoản production demo.

## Crash TestFlight build 2 — 16/10/2026

Build EAS `fc0eca20-e094-4a7a-8e5b-2e795e893650`, commit `347e3cb`, đã upload App Store Connect. File `.ips` chỉ cho biết lỗi JavaScript fatal; log Console trực tiếp từ iPhone xác nhận `TypeError: Cannot assign to property 'playbackRate' which has only a getter`, component Countdown. Expo Audio iOS cung cấp getter `playbackRate` và hàm `setPlaybackRate`; đổi cả hai chỗ gán trong sounds.ts sang hàm, giữ nguyên tham số âm thanh và mọi schema tracking. Không quy lỗi này cho database hay Expo Asset: build 2 đã có module ExpoAsset trong native build.

Kiểm tra `test:native-audio` phải tái hiện lỗi trước sửa và qua sau sửa; CI thêm Expo Doctor, dependency expo-asset trực tiếp và patch Expo đúng bộ SDK. Cần build ký số mới và xác nhận trên iPhone thật; thành công export JS hoặc test mock chưa đủ xác nhận hết crash.

Build 3 EAS `44c12f7f-12f0-4141-b118-653687976a7a`, commit `f8b5872`, đã ký và upload thành công qua submission `215ce853-fabd-4e6a-908a-0dbc841d82a8`. Chủ game đã cập nhật TestFlight và xác nhận mở app/chơi Nước Rút qua đếm ngược được trên iPhone. Đây là xác nhận cho lỗi crash trên; các chế độ khác, phiên dài, tracking thực trên admin và iPad vẫn cần kiểm thử theo checklist. Chưa gửi App Review/phát hành công khai.

## Đua nhóm — TestFlight build 4, 16/10/2026

Build EAS `7df8119e-305f-4ac4-9441-e8d3e79777b9`, source `83cb447`, phiên bản **1.0.0 (4)**, đã ký và upload thành công qua submission `51e4aa74-4b9e-4c31-a74c-dc2d3dbb8b65`. Có bảng tổng điểm buổi, 32 headline, hiệu ứng và mời QR/link; thêm react-native-svg 15.15.4 và expo-clipboard theo SDK57. Không thay luật/đề/mastery/NQ. Source đã qua 39 bộ test, tsc app/server, Expo Doctor 21/21, export web/iOS và CI; kiểm thử UI ở desktop/390×844, QR giải mã từ ảnh chụp, chơi nhiều ván và reload dùng DB tạm.

Upload thành công vẫn cần Apple xử lý build và thử trên máy thật: cập nhật (4), tạo/vào phòng, QR + sao chép/chia sẻ, chơi ≥2 ván để xem tổng điểm và headline, tắt/mở mạng để nối lại, ngồi xem/vào muộn, kiểm tra âm/đếm ngược và mở lại Nước Rút. Chưa xác nhận binary (4) trên iPhone/iPad, chưa gửi App Review/phát hành App Store. Bản vá server sau source này cô lập thành viên đã chuyển phòng và thêm index báo cáo; không cần cài lại binary cho bản vá server.

## Lệnh khi chủ tài khoản đã sẵn sàng

```sh
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios --profile production --latest
```

EAS Submit tải binary lên App Store Connect; vẫn cần metadata, chọn build và gửi App Review. Không coi “upload thành công” là “đã lên App Store”. [Hướng dẫn Expo](https://docs.expo.dev/submit/ios/), [Apple submit app](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app).

## Bản đồ App Privacy để chủ app xác nhận

| Dữ liệu thực | Nhóm Apple cần xem xét | Mục đích hiện tại |
| --- | --- | --- |
| Tên hiển thị, email khôi phục; phone tự nguyện/hỗ trợ | Contact Info | App Functionality; xin góp ý qua email chỉ khi đồng ý riêng |
| ID tài khoản, mã visitor/phiên/ván của first party | Identifiers | App Functionality, Analytics |
| Bắt đầu/kết thúc, tương tác, thời gian, kỷ lục/NQ/mastery, lịch sử trận | Usage Data / Gameplay Content | App Functionality, Analytics |
| Khảo sát, nhóm tuổi, lý do chơi, góp ý tự nguyện | User Content / Other Data theo câu trả lời thực | App Functionality, Analytics |
| Browser, thiết bị, lỗi runtime và diagnostics nhập/đo | Diagnostics / Usage Data | App Functionality, Analytics |

Một phần dữ liệu gắn với tài khoản; visitor có thể nối tài khoản khi đăng nhập, nên không tự khai mọi dữ liệu là “không liên kết danh tính”. Không có SDK quảng cáo/cross-company tracking hiện tại; “analytics” trong game không tự đồng nghĩa với định nghĩa tracking của Apple. Khai cả nhà cung cấp/SDK theo bản binary cuối và cách vận hành thật. [Định nghĩa Apple App Privacy](https://developer.apple.com/app-store/app-privacy-details/), [quản lý khai báo](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy/).

Xóa tài khoản theo [yêu cầu Apple](https://developer.apple.com/support/offering-account-deletion-in-your-app/): API chỉ tự xóa tài khoản đang đăng nhập sau xác minh mật khẩu, không tự động xóa người dùng production. Xóa dữ liệu/contacts/run/rating/mastery và research gắn riêng; lịch sử đối thủ giữ kết quả đã ẩn danh. Trình duyệt có nhiều tài khoản không bị xóa nhầm dữ liệu người khác. Backup kỹ thuật có vòng đời riêng được mô tả trong policy/operations.


### Ngai vàng cuối buổi nhóm · source 16/10/2026

Cảnh cuối buổi và chia sẻ ảnh thêm `expo-file-system` / `expo-sharing` đúng SDK 57. Cần tạo binary mới khi phát hành; build TestFlight hiện có không tự có hai module này. Chỉ đã kiểm tra source/export và mô phỏng API native; trước phát hành kiểm tra máy thật: chốt buổi 2–8 người, nền/hiện/Back, reduced motion, âm/haptic, xuất PNG, mở/hủy share sheet, Save to Files, tạo buổi mới và xem archive. Chưa build hoặc upload TestFlight cho thay đổi này.


## Sân chơi native — TestFlight build 5, 18/10/2026

Build EAS `eedd1b18-22b8-4f23-a3e8-fbddadcaf373`, source `8d250c1` (UI `9f4533b`), phiên bản **1.0.0 (5)**, đã ký/build và upload thành công qua submission `2a5389b2-f3b0-4362-95d8-5b99bd0b5814`. EAS Submit xác nhận Apple đang xử lý; chưa xác nhận binary đã sẵn sàng cài. Không gửi App Review/phát hành App Store. Người dùng đã cho phép rõ upload source lên EAS và đưa bản thử lên TestFlight.

Có Sân chơi native, tab Chơi/Cùng bạn/Ngôi đền, màn kết quả Sprint gọn và đền Hy Lạp SVG đọc dữ liệu thật. Giữ GameScreen/QuestionBoard/NumPad, engine, âm/combo/NGU và các chế độ gốc. Năm bậc tự mở theo ticket/server, không chọn bậc, không đổi luật hay dữ liệu production. Xem `NATIVE_ARENA.md`.

Đã qua 50 bộ hồi quy trên DB tạm, tsc app, Doctor21/21, export iOS/web và fixture luồng code thật với API giả ở 320×568/390×844/820×1180. Máy chưa có Xcode Simulator; cần chủ game cập nhật (5) trên iPhone để kiểm tra âm/rung/feel, safe area, đủ20câu, combo5/10/15, kỷ lục/lên bậc, đồng bộ/mất mạng, khách/đăng nhập và các chế độ khác. Chưa có xác nhận thử máy thật cho bản này.

## Đồng bộ màn chơi và giảm tải native — TestFlight build6, 19/10/2026

Chủ game đã cài5 và phản hồi Nước Rút hơi lag, thiết kế màn chơi lệch Home. Source `d091b9e` đổi khung chơi native/palette/phím, tách Skip44px khỏi board, giữ engine/luật/tracking/âm/combo/NGU/VÃI; giảm view nền, cấu hình audio lặp và thời gian che câu mới. Chi tiết `NATIVE_ARENA.md`. Qua tsc,50hồi quy DB tạm,Doctor21/21,export iOS/web; fixture3mode/combo15 và safearea320/390/820, không request production. Chưa đo FPS/input latency hoặc xác nhận hết lag trên iPhone.

Build **1.0.0(6)** EAS `b4b6317f-d005-4bab-826f-19f5c908322f` đã ký/build thành công, hoàn tất00:14VN19/10. Submission `35200762-a617-4dd6-898b-847336e729fb` xác nhận upload App Store Connect thành công, Apple đang xử lý; chưa xác nhận sẵn sàng cài TestFlight. Dùng quyền EAS/TestFlight chủ game đã cấp; archive không credential/env/private key/SQLite. Không đổi nhóm tester, không App Review/App Store release, không deploy web/server. Khi6hiện trên TestFlight, cần so độ phản hồi nhập nhanh/chuyển câu/combo với5trên iPhone thật và kiểm tra Home→game→result liền mạch.

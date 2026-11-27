# QA Nhẩm Nhanh 1.0.1 trước phát hành

**ĐẠT, sẵn sàng build** tại source `119cece`, theo tiêu chí được Huy chốt lại: giữ giao diện mời bạn hiện tại, không cần sửa nút Gửi và không coi mục này là điều kiện chặn build. 185/185 suite đã qua; Pencil/âm iPad và Universal Link iPhone đã được Huy xác nhận. Các phần chưa kiểm trực tiếp vẫn được ghi rõ bên dưới, không chuyển thành PASS. [Quyết định mới](../../docs/decisions/2026-11-05-app-invite-ui-accepted.md).

Source **`119cecef91ef71a9cb76e99cca348a29979f2bea`**, nhánh `codex/app-1.0.1-20261104`, checkout `work/app-1.0.1-20261104`, working tree app sạch. Không có commit sửa sản phẩm trong lượt này. Không build Release/archive/EAS mới, push, upload, deploy hoặc xóa tài khoản thật.

[Trang 54 ảnh QA](SCREENS.html) · [Danh sách 177 commit từ bản 21](qa/commits-since-21.txt) · [Mốc tích hợp](qa/integration-commits.txt) · [574 file thay đổi](qa/changed-files.txt).

## Điều kiện bước 0 và phạm vi

Đạt bước 0: iPad lần 2 đã commit `c967387`/`119cece`, có [STATUS](../ipad-practice-2026-11-05/STATUS.md) và [gallery 208 ảnh, không thiếu file](../ipad-practice-2026-11-05/REVIEW.html).

Dùng git log từ `ea49fae` (1.0.0/21) đến HEAD, gồm mọi commit qua các merge, không chỉ first-parent:

| Phần | Mốc chính | Kiểm phủ |
| --- | --- | --- |
| Analytics native/an toàn tên công khai | dc1fa43, c6351d9 | consent, analytics, safety, client suites và công tắc iPhone thật |
| Android Phase A | 6bba4ae, a03161e, 119240b | Back, audio pool, safe area, font, native/input adapters |
| Ghép web vào 1.0.1 | a7ed408, 8437bfa, 4f21851 | 67, kết quả/kỷ lục/bậc, auth, tracking, lịch sử, luyện tập, nhóm/1v1/deep link; toàn suite |
| Phòng chờ native B/scene lifecycle | 14fb07c, 9730588, f8a0a7c | HTTP/WS, UI tạo phòng, lời mời, scene/link handler |
| Phục hồi âm iPad | 12d5269 | Swift voices/audio gate, adapter, Huy thử Home/âm máy thật |
| Bàn phím | b0fa6ec…818b51f | auth, multiline, sheet/footer, keyboard suites và ảnh |
| Luyện tập iPad | 374feaf, dabb8a2, c967387, 119cece | ngân sách tablet, giữ hướng dẫn, lifecycle, đối chứng phone/desktop, ảnh và xoay |

Không ghép web production mới vào app và không thực hiện các lệnh phát hành trong PLAN/PROMPT_FINAL; đó là lượt riêng, ngoài ủy quyền QA hiện tại.

## Kết quả từng mục

| Mục | Kết quả | Môi trường và giới hạn |
| --- | --- | --- |
| Thư viện luyện tập | PASS suite/server/UI; mở hub/catalog trên app đầy đủ iPhone/iPad simulator và Pixel. Fixture Android hiển thị học có hướng dẫn. iPad xoay ngang/dọc giữ số 1, phím 0 vẫn bấm được | Component/engine thật; fixture trạng thái riêng. iPad viewport/bố cục đầy đủ kế thừa cùng HEAD từ lượt iPad trước; không gọi đó là ảnh Air 3 vật lý |
| Luyện phép tính native | PASS suites, ảnh Pixel và iPad/phone cùng HEAD; iPad gõ 12, xoay ngang/dọc vẫn giữ input/câu, phím 0 hittable | Xoay bằng XCTest trên simulator; chưa tự đi hết 20 câu native trên cả ba máy thật |
| Luyện trong game | PASS engine/lifecycle suites, ảnh Pixel và ma trận iPad/iPhone cùng HEAD | Fixture gọi component thật, không phải một bài hoàn chỉnh qua mạng. Ngưỡng/luật luyện giữ nguyên |
| Phone/desktop không đổi so818b51f | 747 SSR thư viện + 6 native giống, CSS cũ giữ specificity/giá trị, bốn ảnh phone: 3 trùng pixel, SE thư viện lệch6 pixel≤2/255 | Bằng chứng lượt iPad trên cùng HEAD, không chạy lại browser desktop trong lượt này; browser bị tắt trong Work settings |
| Nhóm: tạo/vào/sẵn sàng/bắt đầu/rời | PASS backend/WS toàn suite. Pixel tạo phòng 988317; bot vào và sẵn sàng; log chuyển playing có 2 racers, sau đó ended. Back/rời app về Home. iPhone/iPad simulator tạo phòng thật trên backend local | Chưa chơi chéo hai máy vật lý. Ảnh “pixel-group-started” chụp quá sớm còn phòng chờ, không dùng thay log bắt đầu |
| Mời bạn: giao diện hiện tại | **Được Huy chấp nhận cho 1.0.1:** giữ nút Gửi trong vé nhóm/1v1 và card/QR; chức năng sao chép vẫn có. Không còn yêu cầu sửa mục này | Huy chốt sau QA “không cần sửa cái đó luôn rồi”; thay tiêu chí trước đây. Source không đổi |
| iPhone link ?vs= mở app | **PASS do Huy xác nhận trên iPhone thật:** bấm link 192361 từ ngoài app, mở Nhẩm Nhanh QA và thấy phòng “QA link” | Phòng chỉ trên backend QA local. Không dùng CoreDevice đưa URL trực tiếp làm bằng chứng Universal Link |
| Android link mở Chrome | PASS resolver chọn `com.android.chrome/...IntentDispatcher` | Pixel API36; không cấu hình App Links Android trong lượt này |
| Login/register/khôi phục | PASS UI test iPhone SE/iPad; gap mật khẩu lần lượt167,5/517 pt. Android có ảnh app đầy đủ và đo fixture | Không đăng ký/gửi khôi phục tài khoản production; trên iPhone thật mở được form nhưng Mirroring không bật bàn phím mềm như thao tác trực tiếp |
| Góp ý ngắn/khảo sát có footer | PASS18/18 form Pixel trong fixture component HEAD; gap nhỏ nhất38,86 pt, không che field. Bộ90 ảnh iPhone/iPad/Pixel vòng bàn phím trước được giữ nguồn818b51f | Không gọi fixture là đã gửi góp ý thật. Bàn phím nổi/rời, Scribble/Autofill/Return trên từng máy thật chưa nghiệm thu hết |
| Âm iPad sau Home | **PASS do Huy xác nhận:** câu đúng/combo còn sau Home ~10 giây và mở ván mới; Swift audio gate/voices và adapter cũng PASS | Thử trên Air 3 package QA source `119cece`. Không dùng xác nhận cũ build 26 thay cho lần này; chưa thử riêng mọi loại gián đoạn Control Center/cuộc gọi |
| Tắt/bật analytics | PASS trên iPhone 13 Pro Max thật qua Mirroring: nhãn/công tắc chuyển tắt rồi bật. Consent/queue/mute-analytics suites PASS | Storage QA có namespace riêng, không thay lựa chọn cá nhân của bản thường |
| Link chính sách | PASS nút trong app QA mở Safari foreground trên iPhone simulator. HTTP VI/EN 200, câu tắt analytics đúng sau chuẩn hóa HTML. AASA origin/CDN 200, JSON, cóvs, không redirect lúc 21:20 VN | HTTPkhông thay cho bấm nút; đã kiểm cả hai lớp. Chưa xác nhận Safari mở từ nút trên máy thật vì Mirroring tap không đổi màn |
| Xóa tài khoản | Đã mở **chỉ màn xác nhận** trong fixture Pixel, field cách bàn phím134,86 pt; không tick xác nhận, không bấm Xóa vĩnh viễn | Tài khoản/API giả riêng cho fixture; không xóa tài khoản người dùng và không gọi đây là thử xóa thật |
| Một ván mỗi chế độ/kết quả/kỷ lục | iPhone simulator: Sprint20/20, 54,10 s, combo 20; Blitz129 điểm/5 đúng; Tower752 điểm/5 đúng/hết 3 tim. Kết quả có kỷ lục đầu và giữ ván khách. iPad hoàn tất Sprint/Blitz; Tower kiểm lại kết thúc tự nhiên và hiện kết quả PASS | Full App/engine/API local, robot chỉ đọc đáp án để nhập; không sửa timer/chấm. Không chạy đủ ba ván trên Android vật lý hoặc cả hai iOS vật lý |
| Không popup Mở Safari/Thêm icon | PASS suites/native gates và kiểm UI các màn kết quả iPhone/iPad simulator | Thẻ mời đăng ký/góp ý vẫn có theo rule hiện hành, không phải hai popup bị cấm |
| Android Back | Đã bấm trực tiếp khi Nước Rút đang chạy: về Home **trong app**, không đóng Activity; Back nhiều tầng thư viện cũng về Home. Phù hợp đường thoát đang implement | Back hiện kết thúc ván, không giữ ván chờ; báo rõ hành vi thực tế, không suy thành có hộp xác nhận. Không sửa policy Back trong lượt này |
| Android Pencil/status bar/safe area/xoay | Không có lựa chọn Pencil trong app Android. Ảnh Home/game/form và fixture luyện cuối có status bar Android/vùng dưới. Yêu cầu xoay hệ thống nhưng app giữ portrait, đúng manifest hiện hành | Android `screenOrientation=portrait`; chưa hỗ trợ landscape. Ảnh fixture đầu thiếu lớp host được giữ riêng, không coi là regression sản phẩm |
| Pencil iPad | **PASS do Huy xác nhận viết/chơi được** trên Air 3 bảnQA hiện tại. Swift 24 ca chọn số+1.000 số/13 ca thời gian PASS | Đây là xác nhận thao tác bút thật của Huy; robot không sinh nét Pencil vật lý |

## Kiểm tự động và cách xử lý lỗi của bộ QA

- **185/185 suite PASS trong lượt mới**, đúng backend/database local riêng. [Từng suite](qa/full-suite.json), [console](qa/full-console.log). Không miễn trừ baseline, nới timeout/ngưỡng hoặc bỏ assertion. Các suite hiệu năng/startup chạy trước khi mở simulator.
- TypeScript app/server, Expo export iOS/Android/web và Swift Pencil PASS: [kết quả](qa/compile-export-swift.json). Swift Feedback PASS:20.000 thao tác voice pool, missing interruption-ended, retry activation và mute/background: [log](qa/swift-feedback.log).
- UI iPhone SE: 8/8 tên ca đã có PASS qua full+rerun, sau sửa locator nhận role tab của Đăng nhập; hai ca ban đầu thất bại vì locator chỉ tìm Button. [Full](qa/ui-journeys-se.log), [rerun](qa/ui-rerun-se.log). Tạo phòng rerun dùng đúng nút và assertion đã vào phòng.
- UI iPad:7/8 qua full; ca Tower robot tiếp tục bấm số khi màn đã chuyển kết quả. Không sửa sản phẩm; chạy ca kết thúc tự nhiên và assert “Chơi lại” → PASS. [Full](qa/ui-journeys-ipad.log), [Towercuối](qa/ui-tower-ipad-final.log).
- Xoay iPad native PASS; DOM lượt đầu chưa thấy phím WebView kịp timeout, sau warm-up khi idle cùng assertions đã PASS, giữ input1 qua hai chiều. [Native/lượtđầu](qa/ui-practice-rotation-ipad.log), [DOMcuối](qa/ui-dom-rotation-ipad-final.log).
- Chính sách mở Safari: [UI test PASS](qa/ui-privacy-se.log). [18 form Pixel](qa/keyboard-fixture-results.json), [AASA/policyHTTP](qa/public-links-http.json).
- Không gọi các log lỗi robot/endpoint đóng gói là bug app. Không viết lại kết quả thất bại thành PASS; log lần đầu và lần kiểm lại đều giữ.

## Máy thật, package QA và kết thúc

- Cài/mở packageQA trên iPad Air 3/iPadOS 18.7.8 và iPhone 13 Pro Max; cả hai cùng source `119cece`. [Xác nhậnHuy](qa/physical-user-confirmations.json). Không có máy Android vật lý kết nối; dùng Pixel 8/API 36.
- QA package tái dùng runtime local (32)/(10) đã có, gắn JS HEAD với entry riêng; không compile Release/archive/EAS mới. Chỉ XCTest runner được compile **Debug**. Full App QA dùng backend/database local 39261 và storage prefix riêng; marker chỉ đọc câu/đáp án. Fixture form và xoay tách riêng, có chú thích.
- Lỗi QA endpoint do cache Expo giữ localhost đã được sửa riêng trong cấu hình QA LAN, kiểm bytes rồi ký/cài lại. Runtime/logic sản phẩm không đổi. Lượt restore/chụp cuối từng bị bộ duyệt quyền dừng do usage limit; lệnh chưa chạy lúc đó. Sau yêu cầu tiếp tục đã thực hiện và kiểm xong.
- UI runner máy thật không compile được vì thiếu Apple account/profile `com.nhamnhanh.releaseqatests.xctrunner`: [log](qa/ui-device-build.log). Đã dùng Mirroring cho mục thực hiện được và Huy thử trực tiếp Pencil/âm/link. Không tạo credential mới.
- Không đưa ảnh khóa máy/cuộc gọi/ứng dụng cá nhân vào trang ảnh. Chỉ 54 ảnh có nội dung QA được chọn, ảnh fixture sai host và chụp quá sớm giữ riêng để truy vết. Xcode tự luân chuyển một số xcresult cũ; log kết quả và các ảnh đã export vẫn giữ. Không dựng ảnh thay cho ca đã mất attachment.
- **Đã cài trả, mở và đọc lại iOS 1.0.1 (32) bản local thường trên cả iPad/iPhone**, dùng binary có sẵn; JS SHA256 `5d1524461a34598942b5d18765fb698face9a625f59b0a6d5eafa8fb7cbf40d3`. [Restore](qa/restore-normal32.json). iPhone trước lượt này là30, hiện là32. Package QA dùng cùng bundleID để thử entitlement; namespace lưu tách riêng, không xóa dữ liệu của Huy.
- Pixel đã cài trả APK (10) có sẵn, tắt emulator. Simulator QA đều shutdown. Backend 39261, collector 39263 và bot của lượt này đã dừng, không đụng dịch vụ/file chat khác. [Cleanup](qa/qa-process-cleanup.json), [Pixelversion](qa/pixel-restored-build10.txt).

## Còn chưa kiểm trực tiếp và việc tiếp theo

1. **Giao diện mời đã được Huy chấp nhận giữ nguyên cho 1.0.1.** Không còn lỗi chờ sửa hoặc điều kiện chặn build từ các nút Gửi.
2. Không có Android thật; chưa thử chơi nhóm/1v1 chéo hai máy vật lý hết trận, không chạy đủ mọi form/bàn phím nổi/rời/Autofill trên hai máy iOS thật. Có suite, simulator/fixture và bằng chứng cùng source như phân loại trên.
3. Browser desktop bị tắt trong Work settings; phone/desktop parity dùng SSR/CSS/pixel cùng HEAD. Bố cục tablet/SplitView có geometry và ảnh, chưa thử tất cả cỡ font/thiết bị vật lý.
4. Pencil/âm Home/link iPhone **đã chốt**, không nằm trong danh sách chờ nữa. Có các gián đoạn âm khác ngoài ca Home chưa được thử riêng.
5. Không có bug chặn mới đã xác nhận cần commit. Source giữ `119cece`, sạch; chỉ bổ sung harness/ảnh/báo cáo local. Huy đã chốt không cần sửa phần mời; kết luận cập nhật chỉ thay tiêu chí nghiệm thu đó, không thay các kết quả hoặc giới hạn QA khác.

Chốt lúc 05/11/2026 21:52 VN.

Cập nhật sau lựa chọn mới của Huy: giữ giao diện mời hiện tại, không cần sửa. Không có thay đổi source, không chạy lại test vì chỉ thay tiêu chí nghiệm thu. Chưa thực hiện build phát hành/push/upload/deploy.

**ĐẠT, sẵn sàng build — theo phạm vi QA và lựa chọn chấp nhận giao diện mời của Huy; các giới hạn kiểm máy thật/Android/browser vẫn giữ nguyên như đã ghi.**

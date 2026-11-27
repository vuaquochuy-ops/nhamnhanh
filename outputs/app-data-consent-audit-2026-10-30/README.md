# Rà soát dữ liệu và consent — Nhẩm Nhanh

> Bổ sung19:18VN: [có thể mặc định bật không — đánh giá căn cứ và hướng giữ analytics từ dữ liệu chức năng](default-on-assessment.md). Chưa bật lại analytics hoặc đổi UI.

Mốc rà: 30/10/2026, 18:52 VN. Trạng thái: **audit source; phương án minimum bên dưới là Draft, chưa sửa runtime, chưa phát hành**. Huy yêu cầu giữ analytics nội bộ, xác định chính xác phạm vi consent và chưa đưa lên TestFlight.

## Kết luận

Giữ hoạt động chấm điểm, xác minh ván, lưu/đồng bộ, luyện tập, đăng nhập, chống lạm dụng và hỗ trợ theo tính năng người dùng yêu cầu. Các hoạt động này không cần một công tắc analytics riêng; vẫn cần thông báo mục đích, thỏa thuận/căn cứ xử lý phù hợp và giới hạn dữ liệu cần thiết.

Luồng nghiên cứu hành vi hiện tại có mã thiết bị bền vững, phiên, ván, thời gian và liên kết tài khoản. Đây là dữ liệu có thể nối lại, không phải thống kê vô danh. Với phạm vi đã kiểm tra và chưa có ngoại lệ pháp lý được xác lập, **không duyệt mặc định bật toàn bộ luồng này chỉ vì là analytics nội bộ**. Có thể giữ đầy đủ sau consent tự nguyện, tách khỏi dữ liệu vận hành.

Apple không bắt buộc giao diện modal hiện tại. Không phát hiện mục đích quảng cáo liên công ty/data broker để yêu cầu ATT cho analytics tự quản. Consent analytics và ATT là hai vấn đề khác nhau.

## Phạm vi và nguồn

| Nguồn | Commit/trạng thái |
| --- | --- |
| Hub hiện hành | main `962ba190134c01d267e9232a84b1211482688934`; nhiều thay đổi/tài liệu của các chat, giữ nguyên |
| Native local | `work/app-practice-key-fix-20261029`, `codex/app-store-consent-20261030`, `dc1fa438811fa8b9617079c7095e1867a2f86681`; tracked sạch; giữ `.impeccable/` untracked |
| Web/backend theo checkout phát hành hiện hành | `work/web-login-feedback-20261029`, `codex/web-login-feedback-20261029`, `b5a8ae593d9a06b5d54c7801ddccee92e63e3f10`; tracked sạch |
| TestFlight 21 | source `ea49fae2344c761cd8f820980b1995fdd6b5cd32` theo bằng chứng release trước; không chứa `dc1fa43` |

Không tải snapshot người chơi, không đếm người/event, không đọc credential. Không tái xác nhận deployment SHA, kiểm tra packet từ IPA hoặc cấu hình lưu log cloud ở lượt này. Kết luận dựa trên source hiện hành, tài liệu release và nguồn chính thức. Backend dùng chung có những luồng mới hơn source native; không lấy backend native cũ làm toàn bộ production.

## Ma trận xử lý tối thiểu

“Mặc định theo tính năng” nghĩa là xử lý phần cần thiết khi người dùng dùng tính năng, với thông tin/thỏa thuận phù hợp; không đồng nghĩa tự thu mọi dữ liệu từ lần mở app đầu. “Cần consent analytics” là kết luận triển khai với căn cứ hiện có, không loại trừ một ngoại lệ hợp pháp được chứng minh riêng trong tương lai.

| Nhóm dữ liệu hiện có | Mục đích thực tế | Phân loại đề xuất |
| --- | --- | --- |
| Âm thanh, nhạc, ngôn ngữ, cách nhập, Pencil; nháp/tiến độ cục bộ | Duy trì lựa chọn và bài đang học | Mặc định theo tính năng; không gửi bản sao sự kiện để nghiên cứu nếu chưa consent |
| Tài khoản, tên, mật khẩu băm, phiên đăng nhập, email khôi phục | Đăng nhập/khôi phục/đồng bộ | Mặc định khi đăng ký/đăng nhập/yêu cầu khôi phục; mục đích phải rõ. Tên và thành tích công khai cần được giải thích |
| Ticket, seed/luật, đáp án/log xác minh, điểm, NQ, kỷ lục, mastery, lưu tháp | Chấm, chống gian lận, lưu và hiển thị kết quả | Mặc định theo tính năng; không tắt cùng analytics |
| Trạng thái thư viện, kết quả bài, yêu cầu/idempotency, bằng chứng luyện | Tiếp tục bài, xem lại, gợi ý cho chính người chơi | Mặc định theo tính năng. Chỉ giữ chi tiết cần cho sản phẩm; không đổi nhãn log nghiên cứu thành “cần thiết” |
| Danh tính/credential phòng, lệnh/thời gian trận, lịch sử đối đầu, block/report | Chơi cùng bạn, vận hành trận và bảo vệ người dùng | Mặc định theo tính năng; tách việc nối với visitor nghiên cứu |
| Rate limit, lỗi kết nối tối thiểu, request ID, log bảo mật | Sửa sự cố, bảo vệ dịch vụ | Mặc định trong phạm vi cần thiết và thời gian phù hợp. `client_error` nối visitor trong research là luồng riêng |
| `visitor:v1`, activation/first visit, source/arrival/UTM, thiết bị/browser, phiên/play/account | Attribution, cohort, D1/D7 và ghép hành trình | Cần consent analytics; random ID không làm luồng này vô danh |
| Screen/mode/result/auth/layout/group/practice/library actions; share/page exit | Funnel, đánh giá UI/tính năng | Cần consent analytics. Lệnh chức năng thực hiện action vẫn chạy |
| Heartbeat, active/input time, combo, sai/đúng, input timing/counters, skill aggregates | Nghiên cứu độ khó, tương tác, calibration | Cần consent cho bản sao nghiên cứu. Log xác minh/chấm/luyện cần thiết vẫn giữ riêng |
| `training_library_events`: OPEN/START/PREP/SUBMIT/CHOOSE/HINT/PAUSE/... + owner/attempt | Bản ghi đo từng bước, bỏ dở, tiến bộ và hiệu quả thư viện | Cần consent cho luồng đo bổ sung; server đang tự ghi dù client không gửi `measure` |
| `research_arrivals`, owner↔visitor study mapping | Nối lượt mở link/thiết bị với hành vi | Cần consent cho liên kết nghiên cứu; redirect và credential phòng cần thiết vẫn chạy |
| Form góp ý/khảo sát: tuổi theo nhóm, lý do chơi, đánh giá, free text | Nội dung người dùng tự nguyện gửi | Có thể dùng thông báo rõ ngay form + hành động Gửi làm đồng ý đúng mục đích; không cần buộc bật analytics toàn app |
| Eligibility/impression/open/skip tự động; khảo sát quay lại nối prior play/return day | Chọn mẫu và phân tích hành vi/quay lại | Cần consent analytics; mở form không cho phép ghép toàn bộ lịch sử cho mọi mục đích |
| Email xin góp ý, điện thoại liên hệ | Chủ động liên hệ sau này | Opt-in riêng theo mục đích. Email khôi phục không tự cho phép liên hệ nghiên cứu; source đã có `feedbackConsent` cho email |
| Nội dung support/report, địa chỉ trả lời, mã tra cứu | Xử lý yêu cầu/lạm dụng người dùng chủ động báo | Thông báo ngay form + hành động gửi; không phụ thuộc analytics. Không tái dùng làm marketing |
| ML Kit metrics: installation ID, app/device, latency, events/errors, configured language | Google vận hành/cải thiện SDK Pencil | Chưa đủ căn cứ để duyệt mặc định bật mà không xem riêng SDK/căn cứ xử lý. Công tắc first-party không bao phủ; cần kiểm bản SDK, lúc khởi tạo, khả năng tắt và disclosure |

### Các trường đang đo trong luồng hành vi

`research_events` có event ID, visitor, user_id, session, play, type/mode, occurred/received, version, source, device, data. Payload có screen/browser/layout/rules; thời gian ván/active/input; điểm/số đúng/sai/tầng/bậc; combo/break; lần nhập đầu và số input accepted/stale/duplicate; group room/round/session IDs; ngữ cảnh practice/library; tag thử nghiệm lịch sử. `skill_stats` có visitor/user/mode/skill, số câu/đúng/bỏ và tối đa 20 latency đúng mỗi skill trong một payload.

Đây không phải ghi toàn bộ phím người dùng gõ ngoài game. Luồng analytics có các số đếm/timing; log đáp án dùng xác minh ván là luồng chức năng riêng. Không tìm thấy email/mật khẩu/điện thoại được đặt vào payload sự kiện analytics thông thường; survey/support free text vẫn có thể chứa dữ liệu nhận diện do người dùng tự nhập.

## Những điểm phải sửa đúng phạm vi nếu triển khai

1. **Tách mục đích và endpoint**, giữ các command chấm/lưu/luyện/room/security chạy bình thường. Nước Rút đã có `/api/sprint-mastery-activate` riêng; không cần dựa vào analytics `start` để giữ tính năng. History còn fallback đọc research 30 ngày; cần tách mục đích sử dụng trước khi đổi luồng.
2. **Một lựa chọn rõ cho phân tích hành vi**, không chọn sẵn, không chặn chơi; có thể là phần ngắn trong onboarding/Home thay vì modal. Cho phép/từ chối và đổi lại trong Tài khoản. Không coi im lặng, đóng cửa sổ hay tiếp tục chơi là consent analytics.
3. **Gate cả client và server**, gồm `training_library_events`, source/arrival joins, study visitor mapping và survey profiling. `dc1fa43` mới gate client; không phải giải pháp end-to-end. Client cũ vẫn gửi và server hiện chưa chứng thực consent, nên rollout phải xử lý khả năng đó; không gắn nhãn mọi record sau một ngày là consented.
4. **Consent đúng mục đích cho form/liên hệ**; tự nguyện gửi góp ý không đồng nghĩa đồng ý đo mọi action. Giữ email khôi phục tách feedback contact. Không tạo open/impression log bền vững của người từ chối chỉ vì họ xem form.
5. **Rà riêng ML Kit trước khi nói “không chia sẻ bên thứ ba”**. Podspec pin GoogleMLKit/DigitalInkRecognition 8.0.0; Podfile.lock local giải ra MLKitCommon13/DigitalInk7. Tài liệu disclosure Google hiện nói bản mới nhất, chưa là packet capture của đúng binary21. Chưa chứng minh được một switch public tắt metrics của bản đang dùng. Đã tìm tài liệu API Google hiện hành; không thấy tùy chọn này trong API Common công bố. Không có bộ public headers MLKitCommon ở đường dẫn Pods đã kiểm tra, nên không nâng việc tìm không thấy thành bằng chứng chắc chắn không thể tắt. Nét viết/kết quả recognition xử lý on-device theo Google; metrics SDK vẫn là vấn đề khác.
6. **Sửa privacy/label và retention cho đúng thực tế**. Policy hiện thừa nhận analytics chưa có TTL chung; queue 7 ngày chỉ là hàng chờ client. Mục “Luyện tập trên thiết bị” đang mô tả local trong khi backend mới có trạng thái và log thư viện: cần cập nhật theo đúng nguồn, không bỏ disclosure. Không tự đặt thời hạn giả là “Apple yêu cầu”.

### Những gì vẫn đo được

- Khi chưa consent analytics: vẫn có bản ghi hợp lệ cần cho điểm/kỷ lục/tiến độ/tài khoản/trận và vận hành dịch vụ. Có thể xây thống kê vận hành phù hợp mục đích trên dữ liệu được xử lý hợp pháp; cần kiểm căn cứ trước khi tái dùng cho nghiên cứu và giới hạn đầu ra/khả năng nối lại.
- Sau consent: giữ hệ đo action/funnel/retention/skills/library chi tiết hiện có, cùng phiên bản consent/mục đích và cơ chế rút.
- Không hứa funnel/D1/D7 theo thiết bị cho 100% người từ chối. Không có event không đồng nghĩa không chơi, không hoàn thành hoặc bằng 0. Báo cáo cohort consent riêng với tổng ván hợp lệ trên server.
- Bỏ `user_id` nhưng giữ visitor/owner/arrival/attempt và timestamp không đủ thành vô danh. Tổng hợp sau khi đã thu raw không sửa được việc thu ban đầu thiếu căn cứ.

## Bên nhận và phạm vi “nội bộ”

App tự gửi HTTP/WebSocket về backend Railway; web qua Vercel. Resend gửi email khôi phục người dùng yêu cầu. Các nhà cung cấp hạ tầng/xử lý và Google metrics cần khai báo đúng vai trò; khác với bán dữ liệu/quảng cáo nhưng không thể nói không bên ngoài nào nhận dữ liệu. Bảng xếp hạng/phòng công khai tên và thành tích với người chơi khác.

Không thấy analytics/ad SDK kiểu Meta/GA/Amplitude/Mixpanel/AppsFlyer trong package khai báo và code tích hợp đã rà; không phải chứng nhận mọi transitive binary/network traffic. ML Kit có dependency thực tế. Công cụ export analytics là luồng đọc của operator, không tự gửi tới AI; bảng raw có free text cần giữ riêng, chỉ dùng aggregate/redacted với dịch vụ bên ngoài khi có căn cứ phù hợp. Lượt audit này không export dữ liệu người chơi.

## Bằng chứng source để tiếp tục

Đường dẫn dưới đây tương đối từ checkout web/backend `work/web-login-feedback-20261029`, trừ chỗ ghi native. Commit cố định nêu ở bảng nguồn.

| Nguồn | Điều được xác nhận |
| --- | --- |
| `src/account/track.ts:16,76,126,187,261,294,331` | Visitor bền vững, action/context, heartbeat20s, flush15s, skill aggregates |
| `src/engine/engagement.ts:3` | Version và 19 engagement event types; ngoài ra có các event lifecycle/play |
| `server/research.ts:41,79,183,206,222` | Research schema/ingest, owner linking, redirect tạo arrival |
| `server/accounts.ts:50,69,311,468,505,588` | Account/session, retire study, bind visitor, feedbackConsent, legacy tracking, mastery endpoint |
| `src/engine/useGame.ts:138` | Gọi mastery activate theo chức năng, độc lập nghiên cứu |
| `server/runStorage.ts`, `server/training.ts` | Ticket/chấm/xác minh và trạng thái/bằng chứng luyện |
| `server/libraryMeasure.ts:8,15,49`; `server/training.ts:459` | Ghi bảng đo server kể cả thiếu visitor/measure |
| `server/trainingHistory.ts:103` | History fallback đọc research gần đây; không đồng nhất mọi telemetry với full answer log |
| `server/versusPairStudy.ts:45,87` | Mapping visitor còn ghi; enrollment A/B đã retire, không kết luận thử nghiệm mới còn chạy |
| `server/survey.ts:11,40,87`; `server/returnSurvey.ts:59` | Form, open/impression/skip, liên kết lịch sử/quay lại |
| `server/contacts.ts:5`; `server/manualRecovery.ts`; `server/mail.ts` | Contact feedback tách auth/recovery, gửi mail qua Resend |
| `server/safety.ts:8,16,109` | Report/block/support; resolved records dọn sau180ngày; xóa/detach account |
| `src/account/connectionDiagnostics.ts:1` | Diagnostics cục bộ tối đa12 record/24h, không user ID/body/URL/cookie; lỗi trước có thể gửi header phục vụ kiểm tra kết nối |
| `server/analyticsExport.ts`; `public/privacy.html:4,6,10` | Export private allowlist; mục đích/retention/disclosure hiện có và phần luyện cần cập nhật |
| Native `src/account/analyticsConsent.ts:3`; `src/account/track.ts` | Local gate consent, không có trong build21 |
| Native `modules/nham-pencil/ios/NhamPencil.podspec:14`, `NhamPencilModule.swift`; `ios/Podfile.lock:86` | ML Kit Digital Ink và dependency local, không chứng minh đã tắt metrics |

## Căn cứ chính thức

- [Apple 5.1.1–5.1.2](https://developer.apple.com/app-store/review/guidelines/#data-collection-and-storage): consent cho user/usage data, rút consent, ngoại lệ legitimate interest phải tuân luật tương ứng; mục đích/retention và tái sử dụng cần đúng căn cứ. Không bắt buộc mẫu modal cụ thể.
- [Apple ATT](https://developer.apple.com/app-store/user-privacy-and-data-use/): phạm vi quảng cáo liên công ty/data broker; analytics tự quản không tự động cần ATT.
- [Apple App Privacy](https://developer.apple.com/app-store/app-privacy-details/): nhãn dữ liệu khác với cơ chế xin phép; có mục đích App Functionality và Analytics. Dữ liệu nối thiết bị/tài khoản không tự thành unlinked.
- [Chính phủ: Điều19 Luật91/2025/QH15](https://xaydungchinhsach.chinhphu.vn/cac-truong-hop-xu-ly-du-lieu-ca-nhan-khong-can-su-dong-y-cua-chu-the-du-lieu-119250725163811636.htm), [thông tin hiệu lực](https://vanban.chinhphu.vn/?classid=1&docid=214590&orggroupid=1&pageid=27160): từ01/01/2026; có trường hợp thực hiện thỏa thuận. Chưa có căn cứ áp ngoại lệ chung cho mọi analytics hành vi nội bộ tại VN.
- [Bộ Công an, hướng dẫn28/08/2026](https://bocongan.gov.vn/bai-viet/canh-giac-nguy-co-vi-pham-phap-luat-trong-bao-ve-du-lieu-ca-nhan-khach-hang-1787901431): không mặc định đồng ý, mục đích và xử lý qua nhà cung cấp cần rõ. Đây không phải xác nhận pháp lý cho cả23thịtrường hay mọi nhóm tuổi.
- [Google ML Kit privacy](https://developers.google.com/ml-kit/terms), [SDK data disclosure](https://developers.google.com/ml-kit/ios-data-disclosure): input/output on-device, metrics gửi Google; disclosure liệt kê identifiers/device/app/performance/events/languages. Cần đối chiếu chính xác phiên bản tích hợp.

## Trạng thái sau audit

Chỉ bổ sung báo cáo/context, không sửa app/server/policy công khai, không chạy build/test runtime vì không có thay đổi runtime, không commit/push/deploy/upload TestFlight hoặc sửa App Store Connect. Giữ `dc1fa43` làm implementation local đang xem xét. Bước tiếp theo là chốt phạm vi triển khai từ ma trận này, xử lý SDK và server cùng với UI tối thiểu; chưa coi Draft là quyết định phát hành.

## Đối chiếu game khác — ảnh Huy gửi sau bản compact

Ảnh Block Color Mania gồm màn giải thích trước ATT và system ATT; ảnh Tile Club là ATT. Đây là quyền quảng cáo liên công ty, không tự là công tắc tắt mọi first-party analytics. [Apple giải thích phạm vi](https://developer.apple.com/app-store/user-privacy-and-data-use/).

Đã đọc trực tiếp [Privacy Policy GamoVation](https://www.gamovation.com/legal/privacy-policy.html), được trang App Store Tile Club dẫn tới. Web extractor không mở được, đọc HTTP200 qua Python urllib tới đúng URL công khai. Mục Conduct analytics công bố dựa trên legitimate interests để phân tích sử dụng và tạo aggregate/segments; mục Improve and monitor Game use cũng nêu căn cứ này, có tự động thu dữ liệu. Quảng cáo xin consent nơi bắt buộc, contextual ads/những nơi không bắt buộc được họ mô tả theo căn cứ khác. Đây là **căn cứ nhà phát triển tự công bố**, không phải kiểm định traffic, hồ sơ balancing, phán quyết pháp lý hay Apple xác nhận riêng cho họ. Không suy họ ngừng mọi analytics sau khi từ chối ATT, cũng không suy vi phạm từ việc thiếu popup analytics riêng. Không dùng chính sách của họ làm ngoại lệ tự động cho Nhẩm Nhanh tại mọi thị trường. Thẻ local hiện tại vẫn giữ theo lựa chọn mới nhất của Huy; chưa sửa runtime ở lượt giải thích này.

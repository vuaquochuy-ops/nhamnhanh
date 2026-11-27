# QA và UAT lại toàn bộ đợt 1v1 + lời mời iOS · 14/11/2026

**Kết luận:** các luồng chính được thử trên production `4c97068` đã qua, không thấy lỗi chặn chơi/vào phòng hoặc sai tỷ số trong các ca này. **173/173 suite hồi quy PASS.** UI đúng các thay đổi đã chốt về chữ, highlight, tag mất mạng và bố cục tablet. Có một điểm P3 nên cải thiện: vùng nhận vuốt nhỏ. Không gọi đây là nghiệm thu máy iPhone/iPad thật hoặc so pixel với canvas riêng tư.

Source cuối lượt: `HEAD = origin/main = 4c970687aca561257cc044234c1ba6e80ec83b66`, checkout `work/app-prompt-production-20261114`, nhánh `codex/app-prompt-production-20261114`, sạch. Lượt này không sửa application code, không deploy thêm. [Phạm vi](scope.json), [HTTP/bundle mới](http-bundle.json), [health mới](health.json).

Huy đã cho phép Playwright và Chrome riêng sau khi Browser trong Work settings vẫn bị tắt. Mô phỏng iPhone 320×568, 390×664/844 và iPad 834×1112; UA Safari, Chrome iOS, Threads, Messenger và các môi trường loại trừ. Mỗi visitor synthetic được ghi vào danh sách private trước khi truy cập; không dùng tài khoản người thật.

## Các bước QA/UAT và kết quả

| Bước | Nội dung | Kết quả và bằng chứng |
| --- | --- | --- |
| 1 | Home người mới/quay lại và responsive | PASS: không chặn người mới; người quay lại có popup; đủ CTA trên 320/390/iPad, không tràn ngang. [Capture](capture-start.json), ảnh 1–4 |
| 2 | Sau ván đầu, Later, cap, giãn 2/3 ngày, môi trường | PASS **13 nhóm**: chơi hai ván và reload; ngày hôm sau C1; ba Later giãn đến hạn; Store nghỉ hai ngày; Chrome được mời; Android/Threads Android/desktop/icon không tự mời. [Matrix](production-qa-web.json), [log](qa-web.log), ảnh 5–8 |
| 3 | Chrome iOS, Threads và link vào chơi trực tiếp | PASS A1/A2/B2, không popup trước chơi, chỉ sau ván hoàn tất. [Ba ca](production-extra.json), [log](qa-extra.log), ảnh 9 |
| 4 | Người quay lại từ Messenger path mới | PASS: vào đúng phòng, không popup Home/lobby; sau finish mới hiện B3/web_versus. [Bằng chứng](returning-invite.json), ảnh 22 |
| 5 | Trận thường 1v1 và Đua nhóm | PASS: hai browser nhập qua UI, cùng kết quả, thắng thường cộng 1, nhóm đủ 30 câu/điểm buổi một lần, popup hai phía. [Log](qa-rooms.log), [event 1v1](production-events-versus.json), [event Nhóm](production-events-group.json), ảnh 10–11 |
| 6 | Sẵn sàng/vòng mới và popup | PASS: ready trước popup chặn tự hiện; vòng mới đóng popup. [Log](qa-guard.log), ảnh 12–13. Tình huống vòng bắt đầu lúc modal đang mở là race được harness tạo, không phải thao tác người dùng bấm xuyên modal |
| 7 | Messenger, share URL, preview mới/cũ | PASS **5 ca**: share.url giữ /vs/mã, bot Meta giữ phòng, bỏ query vẫn vào đúng, link query cũ chuyển ghế, fbclid vào phòng đóng. [Log](qa-messenger.log), [JSON](production-messenger-qa.json). HTTP cùng hash bundle qua cả hai domain |
| 8 | Phòng vắng/đầy/đóng, tab và warmup | PASS **9 nhóm recovery**: giữ ghế, tab cũ nhường, full→Nhóm, đóng→thách lại, Nước Rút đủ ván→trở về đấu, tạo phòng khác, bạn vào sau >2 phút, đủ 7 loại telemetry được gửi. [Log](qa-recovery.log), [JSON](production-recovery-qa.json), ảnh 14–16 |
| 9 | Kết quả và lịch sử mất mạng | PASS **4 ca**: nói rõ nguyên nhân thắng, tag riêng, 0–0 không tăng thắng/thua, câu trận trước hai phía và phòng mới đọc đúng lịch sử. [Log](qa-refinements.log), [JSON](production-refinements-qa.json), ảnh 17–18 |
| 10 | Hết hạn đủ mười phút thật | PASS: server hold 600.000 ms; vẫn giữ sau 125 giây; đến hạn có màn đóng tên chủ; mở lại link nhận expired/host_timeout và CTA tạo phòng mới. [JSON](expiry-uat.json), [followup](expiry-followup.log), ảnh 19–20 |
| 11 | Mã không tồn tại | PASS trên 320 px: fallback Chủ phòng, nút mở phòng mới hoạt động. [JSON](unknown-room.json), ảnh 21 |
| 12 | Đóng bằng touch/nền/Escape và thẻ Home | PASS: vuốt touch và Escape không tăng Later; chạm nền đóng, reload cùng ngày vẫn cap; thẻ ✕ ẩn ba ngày và hết hạn hiện lại; khóa Later cũ và policy JSON hỏng không chặn vĩnh viễn hoặc crash. [Edges](qa-edges.json), [touch probe](swipe-probe.json), ảnh 25–26 |
| 13 | Sáu nguồn App Store và quay lại web | PASS: web_entry, web_result, web_group, web_versus, web_card, web_account. Có bấm CTA thật; request App Store được chặn bằng trang UAT để không mở ứng dụng ngoài. Solo/nhóm/1v1 quay lại không lặp popup; phòng 1v1 và Nhóm tiếp tục được. [Solo](production-solo-store.json), [room log](qa-store-results.log), [edges](qa-edges.json), ảnh 23–24 |
| 14 | Toàn bộ hồi quy source | **173/173 PASS**, không FAIL/TIMEOUT. Server/database tạm, không chạy full suite vào DB production. [Log](full-suite.log) |

[Gallery 26 bước có ảnh và ghi chú](GALLERY.md) · [Danh sách ảnh đã xem](accepted-screenshots.json). Chỉ các ảnh trong danh sách này được dùng làm bằng chứng quan sát; các ảnh placeholder App Store hoặc ảnh lỗi harness không được nhận là ảnh sản phẩm đạt.

## Finding còn lại

**P3 — Tay cầm vuốt quá hẹp về chiều cao.** DOM đo được vùng nhận chạm 36×5 CSS px. Touch kéo đúng tay cầm đóng được; kéo trên tiêu đề không đóng. Vì vậy không kết luận “vuốt bị hỏng”, nhưng người dùng dễ chạm lệch. Nên nới vùng nhận chạm quanh tay cầm mà giữ nét nhìn hiện tại. [Trước/sau touch](swipe-probe.json), ảnh 25–26. Kéo chuột trong profile mobile không đóng; đây không phải bằng chứng touch iOS hỏng.

CTA của popup Home ở các viewport capture đo được cao ≥44 px, nằm trong viewport. Đã thử Escape, chạm nền và touch; chưa audit VoiceOver hoặc chứng nhận khả năng tiếp cận đầy đủ.

## Design đã đối chiếu và phần còn mở

Đã xem ảnh mới của đúng bản live để đối chiếu: chữ Home/solo/Nhóm/1v1, fine print, hai CTA; iPad dùng chữ iPad; tiêu đề vắng/đầy highlight vàng; cột away nằm giữa ≤620 px, nút cách ≥9 px; mất mạng có tag và lý do rõ, không mâu thuẫn với 0–0. Không thấy lỗi cắt CTA hoặc tràn ngang ở các viewport đã đo.

Hai canvas Claude dừng ở security verification trong Chrome riêng. Không vượt bảo vệ hoặc dùng ảnh cũ làm bằng chứng; phần đối chiếu pixel với canvas vẫn chưa làm được. Đối chiếu dựa trên [luật app](../growth-retention-2026-11-13/APP_PROMPT_RULES.md), [bàn giao 1v1](../growth-retention-2026-11-13/PROMPT_VERSUS_JOIN.md), quyết định và ảnh Huy gửi trong chat.

- Payload navigator.share được chặn để đọc đúng URL, không xác nhận sharesheet iOS hay gửi qua app Messenger thật. Chrome giả UA không tái hiện đầy đủ WebKit Safari, ứng dụng Messenger/Threads thật, browser toolbar, private/purge storage, App Store native hoặc cài app rồi nhận ghế. Chưa nghiệm thu phần đó trên máy thật.
- Cooldown hai/ba ngày dùng fixture localStorage với thời điểm thật tương ứng; không tuyên bố đã đợi nhiều ngày. Riêng giữ phòng đã chờ đủ mười phút thật.
- Guest là danh tính thử; không dùng account production của người thật. Fine print của account đăng nhập đã đối chiếu source, chưa UAT bằng account thật.
- Telemetry ở browser cho biết request đã được phát. Không coi đó là đọc lại DB production từng event. Lịch sử trận synthetic được đọc lại qua snapshot phòng; không export raw DB.
- ReturnSurvey hiện không tự mở ở Home, nên không dựng đường giả để nhận PASS tình huống không có tiền đề. Guard ưu tiên/overlay đã kiểm trong lifecycle/full suite.

## Những lỗi của harness đã xử lý, không phải lỗi production

- Kịch bản refinement ban đầu đòi popup sau trận quit đầu tiên; thực tế quit không phải finish nên không tăng completedGames. Đã giữ đúng dữ liệu và thử riêng UI quit; ván hoàn tất thật vẫn mở popup. [Log đầu](qa-refinements-first-attempt.log).
- Kịch bản expiry đã đợi đủ mười phút và chụp được màn hết hạn, nhưng assert nhầm message room_closed. Giao thức hiện hành là cancelled/lobby_closed. Followup link thật xác nhận expired/host_timeout và CTA, không lặp mười phút thừa.
- Kịch bản mở rộng Store giả định đủ 20 câu nhập luôn hết trận; B có thể phản đòn tạo câu phạt. Sau đó listener thử nghiệm dùng nhầm tên live thay vì state. Đã sửa harness theo schema và remaining thực, chạy lại PASS. Hai log lỗi được giữ riêng.
- Mouse drag trên profile mobile không tương đương touch. Đã thử bằng Input.dispatchTouchEvent và xác nhận đóng được, Later streak giữ 0. Backdrop là Pressable chưa có role button riêng; test dùng thao tác tại nền quan sát được, không gọi trực tiếp handler để giả PASS.

Không sửa/deploy production chỉ để chữa các giả định sai của bộ QA. Toàn bộ thay đổi lượt này là script và tài liệu kiểm thử.

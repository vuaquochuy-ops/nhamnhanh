# Nhật ký quyết định

- [26/11 — Đấu hạng: phạm vi chặn tên Máy + 7 ngày thành ưu tiên](2026-11-26-ranked-bot-name-scope.md): Huy chọn "BXH + đối thủ": trùng hẳn vẫn loại mọi tên thật, gần trùng chỉ so top 50 + đối thủ đã gặp + chính mình; hết Máy mới thì gặp lại Máy cũ nhất. Sửa lỗi kẹt hàng chờ từ 21/11; PROMPT Codex sẵn.
- [26/11 — Học Hành: chỉnh giây/câu đợt 1 (nhóm A+B + 6 Thành thạo, 33 màn)](2026-11-26-hoc-hanh-moc-ab.md): Huy chốt mốc Tốc độ/Kiểm tra/Thi không vượt Thành thạo cùng nấc, thay luật "Thành thạo = 2× Tốc độ"; ngoại lệ ±15%; config `hoc-hanh-20261126-moc-ab` + PROMPT Codex sẵn, chưa staging.
- [26/11 — Retention tính theo "có chơi bất kỳ", gồm Học Hành](2026-11-26-retention-active-definition.md): Huy chốt DAU, người mới và D1/D7/D30 dùng chung định nghĩa: có `first_input` game hoặc `hoc_hanh_start`; áp dụng từ phân tích 26/11, báo cáo cũ giữ số cũ.

- [18/11 — Xác minh nghi ngờ cheat bằng log tự động](2026-11-18-fairplay-log-only-verification.md): Huy yêu cầu chỉ dùng dữ liệu game tự ghi, không dựa vào xác minh trực tiếp; bộ đo chi tiết và quy tắc xử lý còn Draft, chưa triển khai.

- [18/11 — App 1.0.2 sau QA TestFlight 40: phạm vi sửa](2026-11-18-app-102-qa40-scope.md): Pencil 1.0.2 chỉ Học Hành (Đấu hạng 1.0.3 cho dùng, tự chọn); Luyện tập vào nhanh để 1.0.3; AASA `/vs/*` vẫn đợi 1.0.2 lên Store; Học Hành/Đấu hạng app chữ 72/96, trận Đấu hạng có ô ly.
- [17/11 — Khoá tạm nghi ngờ gian lận, ẩn BXH và khiếu nại](2026-11-17-temporary-fairplay-lock.md): Huy chốt giữ dữ liệu, ẩn thành tích khi khoá/chờ xét, mở khoá thì hiện lại; chỉ làm local, chờ lệnh riêng để gom đẩy production.

- [17/11 — Đo đầy đủ Đấu hạng + Học Hành](2026-11-17-ranked-hoc-tracking.md): Huy duyệt làm hết 37 đề xuất; nhãn app 2026-11-17-ranked-hoc-tracking; staging `b4704b9`, production `24983c1` (06:17 17/11).
- [17/11 — Production: sao lưu lúc khởi động chạy nền](2026-11-17-boot-backup-background.md): sự cố 502 ~24 phút do snapshot khởi động quá 10 phút; Huy chọn mở cửa ngay, sao lưu nền 60 phút, lỗi chỉ ghi log.
- [17/11 — Đa ngôn ngữ: mỗi câu một mã, mỗi ngôn ngữ một bộ chữ](2026-11-17-da-ngon-ngu.md): Huy duyệt hướng tổng thể; bước 1 (Học Hành tiếng Anh đầy đủ theo bộ chữ khoá mã dữ liệu + test tự động) đã lên staging; bước 2–4 chưa làm.
- [17/11 — Đấu hạng web: con dấu kết quả, Phong độ, thẻ khách, nút quay lại](2026-11-17-ranked-result-stamps-nav.md): con dấu chính luôn THẮNG/THUA, đổi bậc là dấu nhỏ thứ hai (thay §9.5); Phong độ đủ 10 ô và có ở kết quả; thẻ khách giữ điểm; nút ← về đúng màn vừa đến; tải lại giữa trận mở màn thua.
- [16/11 — Đấu hạng: bảng quy đổi NQ → điểm](2026-11-16-ranked-nq-curve.md): thay 1 NQ = 10 điểm bằng đường cong đo từ mô phỏng (chênh 100 điểm ≈ 64% thắng); ngưỡng bậc tính lại theo cùng mốc NQ.
- [16/11 — App: Đấu hạng có tab riêng](2026-11-16-app-ranked-tab.md): thanh tab app thành Chơi · Đấu hạng · Cùng bạn · Ngôi đền; tab Đấu hạng mở thẳng sảnh; Cùng bạn giữ tên và chỉ chơi với bạn bè; thay chỗ đặt thẻ Đấu hạng trên cùng tab Đối đầu (app).
- [16/11 — Sắp lại màn hình chính web](2026-11-16-home-redesign.md): máy tính phương án B (nhóm Đấu với người khác, ba thẻ thẳng mép), điện thoại giữ W0; cả hai thay ô Luyện tập bằng Học Hành 3/4 + Luyện tập 1/4 và bỏ dòng Hành trình; chỉ staging; mẫu app Draft.
- [16/11 — Sửa link mở app iOS trong bản 1.0.2](2026-11-16-app-links-1.0.2.md): không OTA; 1.0.2 nhận cả `nhamnhanh.com` và domain cũ, hiểu `/vs/` + `?mode=blitz`, link app tạo sang domain mới; AASA mới bật cùng ngày 1.0.2 lên App Store.
- [16/11 — Học Hành: cơ chế chơi](2026-11-16-hoc-hanh-mechanics.md): chế độ riêng tên Học Hành, 20 câu/màn, đồng hồ từng câu, đạt ≥16/20 (theo luật 15/11; bỏ phương án kiểu Nước Rút), Thành thạo cũng tính giờ nhưng rộng, bắt đầu màn 1, Home 3/4 + Luyện tập 1/4, Huy duyệt chỉnh mốc từng đợt.
- [15/11 — Bản đồ luyện tập theo màn: luật đã chốt](2026-11-15-practice-map-rules.md): 12 lớp, đi tuần tự, 20 câu/màn, điểm thang 10 đạt từ 8, Thành thạo chỉ cần đúng, Tốc độ ~60% qua mỗi lượt theo số liệu thật (chỉ bản đồ); bản đồ chi tiết vẫn Draft.
- [15–16/11 — Đấu hạng 1v1: 19 quyết định](2026-11-15-ranked-versus-choices.md): Huy duyệt toàn bộ thiết kế + mockup (Glicko‑2, 3 trận xếp lớp, 18 bậc, đề theo bậc, Máy sau 25–35 s, con dấu học bạ, hiệu ứng đóng dấu + âm thanh, tên Đấu hạng, tab Đối đầu); PROMPT staging đã viết.
- [08/11 — Mời tải app thay thêm icon (iPhone)](2026-11-08-app-download-instead-of-homescreen.md): Huy chốt tải app thẳng, copy "Bớt lướt, thêm nhẩm", báo trước mất kỷ lục khách + link Tạo tài khoản, dải "víp" cho người có icon; Android giữ nguyên. Đã staging, chưa production.
- [06/11 — Cache tệp và scratch hosting](2026-11-06-hosting-file-cache.md): production `bb13658`/staging `e67b08f` đã kiểm chứng; giữ dữ liệu và quyền đọc, backup nhả khoảng 1,26 GB cache, chưa kết luận giảm bill.

- [06/11 — Tối ưu chi phí báo cáo, giữ manual cập nhật mới](2026-11-06-report-cost-optimization.md): Đã production e55c872, manual fresh/auto30phút; chưa xác nhận giảm bill.

- 06/11 — [Thử mốc điểm Cháy Não](2026-11-06-blitz-score-goals-trial-draft.md): **Draft**, 5 mốc 800–3.800, 2/3 lượt, A/B 50/50, staging; chờ Huy duyệt.

- 06/11 — [App: cỡ chữ cố định, phép tính không bị cắt, luật trong "Xem cách chơi"](2026-11-06-app-fixed-font-question-fit.md): Huy chốt toàn bộ cho 1.0.1 (36), chỉ app; chưa code.

- 06/11 — [Attachment App Review chỉ mô tả phần cập nhật](2026-11-06-app-review-update-only.md): Huy chốt rút full tour thành2trang cho1.0.1(35), đã gửiWAITING_FOR_REVIEW.

- 06/11 — [Unreadable xoá lúc bút nhấc; cấm thay drawing khi bút đang chạm](2026-11-06-pencil-tool-up-only-reset.md): thay cơ chế clear ở nét kế tiếp sau lỗi build34; local8aeb330, máy thật pending.

- 06/11 — [Nút xoá Pencil dưới dấu bằng; nền sạch sau unreadable; CTA luyện tập theo ngôn ngữ](2026-11-06-pencil-clear-practice-english.md): Huy đã chốt, code local510c40a; browser/máy thật pending.

- [05/11 — Luyện tập trên iPad: một cột phóng to (B)](2026-11-05-ipad-practice-layout.md): Huy chọn B qua prototype (giữ bố cục điện thoại, cột rộng, chữ/phím to theo màn); áp mọi màn luyện tập, nhận diện tablet = không chuột + cạnh ngắn ≥700; giao Codex trên app 1.0.1, chưa code.
- [05/11 — Tăng heap báo cáo và tách nhóm thường xem](2026-11-05-admin-report-memory-and-groups.md): Huy yêu cầu nâng bộ nhớ trước; funnel/phân phối/khảo sát mặc định, hành vi chi tiết tính khi chọn; giữ công thức và lịch sử. Production `e2948e2`, heap 8 GB.

- [05/11/2026 — khôi phục hiệu ứng âm iOS sau gián đoạn, local](2026-11-05-ios-feedback-audio-recovery.md)

- [04/11 — Luồng chuyển mang theo đăng nhập](2026-11-04-handoff-carries-login.md): Huy chốt Threads → Safari và Safari → icon tự đăng nhập ở nơi đến, phần đăng nhập hạn 10 phút, quá hạn quay về cách cũ (R6); thay phần "không mang phiên" của R6. Chưa code.
- [04/11/2026 — iOS scene lifecycle trong app 1.0.1, đã implement local](2026-11-04-app-ios-scenes.md)

- [04/11 — Khảo sát quay lại tối đa 1 lần/ngày](2026-11-04-return-survey-once-per-day.md): Huy chốt hỏi tối đa 1 lần mỗi ngày giờ VN cho mỗi thiết bị/tài khoản, tính lần đã hiện; Bỏ qua không còn bị hỏi lại ở lần vào sau trong ngày. Chưa code.
- [04/11 — App 1.0.1 giữ analytics bật sẵn](2026-10-30-app-analytics-default-on-local.md): Huy chốt đưa `c6351d9` vào 1.0.1; kèm sửa App Privacy và đưa policy lên web production (cần lệnh riêng); rủi ro pháp lý VN vẫn ghi nhận.
- [04/11 — Phòng chờ Đua nhóm, web trước](2026-11-04-group-lobby-refine.md): Huy chốt toàn bộ phương án (B ô nhỏ, thẻ mời riêng, Sao chép link chính, máy tính 2 cột, màn mở link, ghi chú Safari Đua nhóm + 1v1); giao Codex theo HANDOFF, chưa code.
- [04/11 — Giới hạn popup và khảo sát quanh màn kết quả](2026-11-04-result-prompt-budget.md): Huy duyệt G1–G4, G4 chốt phương án A (dòng nhỏ cuối khung chân); chưa implement.
- [03/11 — Production tracking chuyển kênh + link mời1v1](2026-11-03-tracking-versus-production.md): Huy ra lệnh riêng sau staging; main4da3098 đã deploy/QA, giữ phạm vi cấu hình và giới hạn máy thật.

- [03/11 — Link mời đấu 1v1](2026-11-03-versus-invite-link.md): Huy duyệt prototype bản 2 (VS, vé mời, lịch sử đối đầu) + spec `?vs=`; đã production4da3098 cùng lượt tracking; QA và giới hạn ở release.
- [03/11 — Lược bớt lời mời Safari/màn hình chính](2026-11-03-homescreen-trim-prompts.md): Huy duyệt tạm, 5 thay đổi (không C3 cho người từ app, C3/popup chuyển chỉ 1 lần, thẻ Home từ ván 2, C8 gọn tự ẩn); plan giao Codex, chưa implement.
- [03/11 — Android Phase A, Q1–Q5](2026-11-03-android-phase-a.md): package/ẩn Pencil/link chỉ/r/*/hoãn platform/Play cá nhân đã chốt; chỉ local Phase A, âm mới đo/log; chưa nghiệm thu Android.

- [02/11 — Thêm vào màn hình chính](2026-11-02-homescreen-install.md): Huy chốt UI qua prototype (thẻ nhỏ ở Home, ✕ ẩn luôn, mời sau 2 ván trên Safari); Codex chỉ code theo spec; chưa implement.
- [02/11 — Sửa đăng nhập, đăng ký và lấy lại tài khoản](2026-11-02-auth-flow-fixes.md): Huy duyệt hướng theo prototype (người mới vào Tạo tài khoản, số điện thoại không bắt buộc, quên cả tên → Zalo hỗ trợ); kế hoạch giao Codex, chưa implement.
- [02/11 — Đưa người chơi từ trình duyệt trong app sang Safari/Chrome](2026-11-02-inapp-browser-escape.md): Huy đã chốt hành vi (iPhone hướng dẫn sau ván đầu, Android tự sang Chrome); kế hoạch giao Codex, chưa implement.

- [01/11 — Tăng volume production lên 10 GB](2026-11-01-increase-production-volume.md): Huy đã duyệt, đã Live Resize; DB ready+writable, còn khoảng5,15GB khả dụng. Giữ dữ liệu và backup hiện có, không nén log.

- [01/11 — BXH Nước Rút theo bậc web, staging](2026-11-01-sprint-leaderboard-tiers-web.md).

- [01/11 — Kết quả Cháy Não và Leo Tháp web](2026-11-01-blitz-tower-results-web.md): Huy đã chốt; feature8647a26/stagingd5d24e8, chưa production.

- [31/10 — Hiệu ứng 67 web solo: v2/âm F, dừng giờ và khóa phím](2026-10-31-sixseven-web.md): Huy đã duyệt, implement/staging/QA iPhone thật; production `43f7cb7` đã phát hành theo lệnh riêng ngày 01/11.

- [31/10 — Màn kết quả Nước Rút web: snapshot offline, tracking và Khoe mọi bậc](2026-10-31-sprint-result-web.md): đã chốt/implement, staging riêng; production cần lệnh riêng.

- [31/10 — Hướng danh hiệu/so sánh thành tích cho Nước Rút](2026-10-31-sprint-social-comparison-direction.md): Huy yêu cầu xem lại60s và ưu tiên thảo luận lớp…/Thủkhoa/percentile; giải pháp/ngưỡng/UI còn Draft.

- [30/10 — Bỏ hỏi analytics, mặc định bật và policy legitimate interests — local](2026-10-30-app-analytics-default-on-local.md): lựa chọn mới nhất của Huy; giữ opt-out, chưa phát hành/chưa xác nhận căn cứ VN.

- [30/10 — Analytics tự chọn, giữ tự do đặt tên với filter hẹp](2026-10-30-app-analytics-consent-minimum-safety.md): Local `dc1fa43` là lịch sử; phần opt-in đã được lựa chọn default-on mới hơn thay thế, filter hẹp giữ.

- [30/10 — Ảnh tĩnh App Store iPhone 6 ảnh + iPad 7 ảnh đã chốt](2026-10-30-app-store-stills.md): vở ô ly + dải vàng, Ngôi đền theme riêng; chưa upload Apple.
- [30/10 — Video App Preview iPhone chốt bản 4](2026-10-30-app-preview-video-iphone.md): ván Nước Rút liền mạch từ đếm ngược, tăng tốc 1x→2.63x, "VÃI!" 1x; chưa upload Apple.
- [29/10: Expo project chuyển sang team — đã thực hiện](2026-10-29-expo-project-team-owner.md).

28/10 — [Màn Tài khoản gom nhóm](2026-10-28-app-account-grouped.md): hồ sơ, thành tích, cài đặt một chỗ, mục Góp ý, khôi phục; mới prototype, chưa sửa code app.

28/10 — [Màn kết quả một khuôn cho ba chế độ](2026-10-28-app-result-one-layout.md): tiến trình, thẻ câu vấp mở luyện, một nút chính; mới prototype, chưa sửa code app.

28/10 — [Tab Ngôi đền giữ bố cục, sửa bốn điểm](2026-10-28-app-temple-four-fixes.md): thứ tự/màu tab, thanh ghim thẻ bạn, khối khoảng cách, gom chú thích vào ⓘ; mới prototype, chưa sửa code app.

27/10 — [Tab Cùng bạn nhập mã trước](2026-10-27-app-friends-tab-code-first.md): một ô mã 6 số cho cả 1v1 và nhóm, hai thẻ tạo phòng; mới prototype, chưa sửa code app.

27/10 — [Luồng luyện tập app theo P1](2026-10-27-app-practice-p1-refine.md): giữ 9 màn và logic web, chỉ dọn trình bày và đồng bộ quy tắc chung với home B; mới prototype, chưa sửa code app.

27/10 — [Home app phương án B](2026-10-27-app-home-option-b.md): Huy chốt thẻ chính theo chế độ gần nhất, hai thẻ nhỏ, thẻ luyện tập có gợi ý; mới prototype HTML, chưa sửa code app.

27/10 — [Chấm máy, nhật ký và server xác nhận tiến độ](2026-10-27-practice-journal-confirmation.md): Huy chốt triển khai, giữ250/450ms và xác nhận riêng push/deploy. Main/releaseeb1989d đã productionSUCCESS,38nhóm/TS/export và12liveAPI/exactbundle14:22VN PASS. Không suy Master cũ thành pass lần thi mới; app còn cần ghép/test bản sửa chung.

27/10 — [Phần4: tiếng Anh và nghiệm thu app](2026-10-27-ios-release-readiness.md): source `9fb7630`/114suite qua, nhưng chưa đóng phần4 phát hành vì ba lỗi luyện kế thừa và visual/thiết bị còn Pending. Cần fix chung clock/BATCH/authoritative result trước TestFlight, không suy release-ready từ test cũ.

27/10 — [Phần3: nối luyện tập với game và tiến độ app](2026-10-27-ios-practice-flow.md): Huy cho phép tiếp tục từng phần; source `785043e`,113suite/TS/export/Swift qua. Có game→luyện→game, timing/owner/progress HTTP giả; chưa binary/visual/thiết bị, English và hướng dẫn1v1 còn phần4.

27/10 — [Dừng B đấu máu, trở về A cho toàn bộ 1v1](2026-10-27-versus-retire-combat.md): Huy đã chốt và cho phép push/deploy rõ sau chặn ban đầu; main9755d0c đã productionSUCCESS hai phía10:36VN/liveQA10:39PASS. Giữ dữ liệu cũ/đóng cửa sổ đo/chặn main; không mở lại B dựa trên spec lịch sử.

27/10 — [Phần2: đưa giao diện luyện vàoapp](2026-10-27-ios-practice-ui.md): Huyduyệtphạmvi, CodexchọnExpoDOMlocal đểgiữnguyên83course; source51ec43b/87suite/exportqua, chưabinary/visual/máythật, phase3vàEnglishnộidung cònriêng.

27/10 — [Gom sửa ổn định vào app theo đợt1A–1D](2026-10-27-app-stable-updates.md): Huy cho phép tự tiếp tục từng đợt; source appb96d4aa đã kiểm thử local, giữ native/Pencil/build17, chưa build/upload hoặc tích hợp luyện mới.

27/10 — [Retry và phục hồi kết nối luyện tập](2026-10-27-practice-connection-recovery.md): Huy duyệt sửa, main925bc22; giữ idempotency/server authority, sửa reload cùng revision, hubgọn và đo timing. ĐãdeployproductionSUCCESS00:59VN/liveQA01:00, chi tiết trongrelease.

27/10 — [Nối lịch sử cũ và sửa Tower production](2026-10-27-practice-existing-history.md): Huy duyệt sửa; d267fb4, giữ ownership/thời điểm/cửa sổ chung và unknown timing, không suy Master. Trạng thái deploy trong báo cáo.

26/10 — [Phát hành luyện tập trực tiếp production web](2026-10-26-practice-production-release.md): Huy yêu cầu hoàn thiện và push production; main ca88ebc, Vercel/Railway SUCCESS, bundle và API xác minh. Giữ dữ liệu/1v1/group, không staging/native; QA máy thật còn chưa thực hiện.

26/10 — [Chốt 12 miền nhỏ và chọn gợi ý Cháy Não V1](2026-10-26-practice-policy-v1.md): Huy duyệt bảngN/minceil90% và T/max(A,T) V1; local83bdd5e,Master83,khônghồitốpendingcũ;11nhóm/41HTTP/27SSR+hồiquyqua,chưapush/deploy/browsersaupolicy.

26/10 — [Dùng cùng evidence và lưu origin phiên ở server](2026-10-26-practice-evidence-context.md): Huy duyệt lỗi2/3, giữ UX/pass; local `041e7a9` trên lỗi1e97555c, kiểm thử+browserlocal qua, chưa push/deploy.

26/10 — [Tách nguồn sinh và mục tiêu luyện thực tế](2026-10-26-practice-target-identity.md): Huy duyệt sửa lỗi 1 D4→inverse→X4, giữ UX/nội dung/pass; local `e97555c` đã kiểm thử, chưa push/deploy. Lỗi 2/3 và policy còn mở giữ riêng.

26/10 — [Sửa audit luyện tập 1, 2, 4](2026-10-26-practice-logic-fixes-124.md): nhận bội bằng tổng và hoàn thành ngay, ô nhập bội ổn định, chọn/xáo bộ mới có lưu danh sách trong phiên. `2810f7b` đãpush/deploy staging SUCCESS18:47:45 VN, HTTPS qua; audit3/5 chưa triển khai.

25/10 — [Huy chốt sơ bộ design/UX và bàn giaoClaudev2](2026-10-25-practice-preliminary-ux-claude-v2.md); tiếp tục hiệu ứng/design trên source mới nhất, gửiCodex tích hợp staging sau.

25/10 — [C6, X5a và T1 dùng lại mô hình/hướng dẫn đã chốt](2026-10-25-c6-coordinated-model-parity.md), theo ba ảnhHuy23:30–23:32; năm mục prototype local đã sửa, chờ review.

25/10 — [Bình phương: tính hai dải riêng và điền số vào mảnh diện tích](2026-10-25-square-separate-area-strips.md), theo ảnhHuy23:15:52; năm miền prototype local đã sửa, chờ review.

25/10 — [S1/S3/S5: hình và bước có ý nghĩa](2026-10-25-powers-clear-models.md), theo ba ảnh Huy 23:01–23:04; local chờ review, S5 dùng hai bước thay cửu chương bắt buộc.

25/10 — [D4–D7 dẫn tới bội tròn gần tổng](2026-10-25-division-near-anchor.md), phản hồiHuy ảnh22:54:1054÷17 cần1020/60. Runtime mốc lân cận đã sửa local, chờreview.

25/10 — [D3 thanh bội và D4–D7 bấm chọn tích đã tìm](2026-10-25-division-multiple-choices.md), theo ảnhHuy22:33; prototype local đã kiểm thử, chưa nghiệm thu hoặc deploy.

25/10 — [D1:28ô nhỏ chia4cụm, tìm số ô mỗi cụm](2026-10-25-d1-small-equal-clusters.md), theo ảnhHuy22:23:17; code prototype local, không áp sangD2.

25/10 — [M5-25 nối chia4 với hai lần chia đôi](2026-10-25-m5-25-explain-halving.md), bản sửa local chờ review sau phản hồi ảnh21:05.

25/10 — [M4 giữ concept10 lần +1 lần nữa của pilot](2026-10-25-m4-ten-plus-one-concept.md), chỉ thư viện M4; code local, chưa visual QA/deploy.

- [24/10: phục hồi vào phòng chờ1v1](2026-10-24-versus-entry-recovery.md) — Huy duyệt triển khai;productioned17e7f, giữ phòng60s/retry/pending/idempotent, không đổi forfeit giữa trận.

Ghi một quyết định khi bỏ nó có thể làm chat sau đổi hướng, lặp khám phá hoặc phá tương thích. Mỗi record gồm ngày, trạng thái, phạm vi, quyết định, lý do, nguồn, điều bị thay và phần cần theo dõi.

Quyết định được gom ở đây để truy vết; chi tiết rule chỉ có một chủ sở hữu tại docs chuyên đề hoặc nguồn spec, không nhân bản toàn bộ.

| Ngày | Trạng thái | Quyết định | Nguồn |
| --- | --- | --- | --- |
| 25/10 | Huy yêu cầu prototype; local draft, visualQA partial/blocked | C3/D6: ví dụ tự điền→20câu luyện giảm hỗ trợ→20câu kiểm tra độc lập; chưa áp toàn83mục | [Phạm vi/trạng thái](2026-10-25-practice-three-part-c3-d6-prototype.md) |
| 24/10 | Huy yêu cầu review; nội dung và mapping Draft | Soạn83bài/244bước phủ65nguồn; selector hiện chưa khớp việc tách nhóm, đề xuất scope theo bài/mức trước tổng hợp/cutoff | [Bộ review và trạng thái](2026-10-24-practice-curriculum-review-draft.md) |
| 24/10 | Huy chốt nguyên tắc; chưa triển khai | Tách ba dạng lũy thừa; căn và bình phương từ mốc học tăng dần; các trường hợp này không bị ép đủ20câu mới pass | [Quyết định](2026-10-24-practice-small-domain-exceptions.md) |
| 24/10 | Huy yêu cầu; local45103d9, chưa phát hành | Đua nhóm tự retry kết nối lầnđầu; đủ tên/mã bấm vào ngay, kết nối xong tự join một lần, có Hủy | [Quyết định](2026-10-24-group-entry-retry.md) |
| 24/10 | Huy chọn hướng; đã áp dụng prototype, chưa nghiệm thu | Phương án 2 dùng mô hình trực quan; thử trên bốn dạng mẫu, hướng dẫn hiện sẵn trước các bước luyện | [Quyết định](2026-10-24-practice-visual-model-option-two.md) |
| 24/10 | Huy xác nhận lại yêu cầu; prototype đã sửa | Cách nhẩm/ví dụ hiện sẵn trước path và benchmark ngay khi chọn hướng luyện; không giấu sau nút học. Nhập thử có hỗ trợ tách rõ | [Quyết định](2026-10-24-practice-explanation-visible-on-entry.md) |
| 24/10 | Nguyên tắc đã chốt; spec V1 để triển khai, chưa code | Leo Tháp chọn tối đa hai mục: lỗi Wilson90≥0,05 trước, còn chỗ bổ sung tốc độ T≥0,05 khác dạng (V1.1); dùng bài/benchmark hiện có | [Quyết định](2026-10-24-tower-error-before-speed.md), [Spec chuẩn](../product/tower-target-selection-spec.md) |
| 23/10 | Đã chốt; chưa implement | Luyện lại ngay, bỏ chặn24h giữa lượt; mỗi bài20fact khác nhau/pass18, ưu tiên câu mới/lâu chưa gặp và xáo thứ tự | [Quyết định](2026-10-23-practice-immediate-retry.md) |
| 23/10 | Huy yêu cầu xử lý13 đường và gộp miền có logic; local contentv2, chưa phát hành | Luyện theo thao tác;20 câu/pass18 đúng độc lập đủ nhanh; benchmark phân bổ từ60% câu đích. Codex hệ thống hóa mặc địnhv1; miền thiếu kho cần xử lý riêng | [Quyết định](2026-10-23-practice-operation-path.md), [Rulev1](../product/practice-operation-rules.md) |
| 23/10 | Huy yêu cầu; đã có code local | Hoàn thiện36 dạng còn thiếu, đủ65 path; bộ căn timing riêngS2/S6; S3 thêm ba bình phương nền có nhãn là lựa chọn triển khai chưa nghiệm thu riêng | [Phạm vi/ủy quyền](2026-10-23-blitz-complete-library.md), [nội dung](../product/blitz-library-content.md) |
| 23/10 | Huy yêu cầu triển khai; code local | Hai màn hình luyện chung ghi đích/kết quả theo mode; Cháy Não7/8 vừa đúng vừa dưới60%, không ép đạt thêm Nước Rút.28 dạng có speed goal; chưa deploy/visual QA | [Triển khai theo chế độ](2026-10-23-blitz-speed-goals-implementation.md), [QA](../../outputs/blitz-speed-goals-2026-10-23/README.md) |
| 23/10 | Huy nêu hướng; chi tiết Draft | Điểm vào dùng năng lực cao nhất đã chứng minh xuyên chế độ trên cùng path; mục tiêu tốc độ giữ riêng | [Điểm vào xuyên chế độ](2026-10-23-practice-cross-mode-entry.md), [audit và cách nối](../product/blitz-shared-path-integration.md) |
| 23/10 | Đã chốt | Cháy Não chọn ngưỡng nhu cầu0,05; đủ ngưỡng mới cạnh tranh tối đa hai dạng, lỗi hiếm theo dõi, mẫu1/1 ghi tín hiệu sớm; công thức T/so A–T chưa tự được duyệt | [Quyết định0,05](2026-10-23-blitz-minimum-need-005.md), Huy xác nhận trong chat cơ chế |
| 23/10 | Huy mở lại rule; thay thế còn Draft | Lỗi/NGU hiếm không tự đủ meaningful; phản biện ba tầng tuyệt đối, yêu cầu chọn cân bằng giữa nhu cầu làm đúng/tốc độ | [Yêu cầu mới](2026-10-23-blitz-reopen-priority-gates.md), [đề xuất](../product/blitz-balanced-selection-proposal.md) |
| 23/10 | Draft đã bị phản biện | Bộ chọn Cháy Não ba tầng cứng; giữ bản cũ để truy vết, không dùng làm hướng hiện tại đã đồng ý | [Bản đề xuất cũ](../product/blitz-three-tier-selection-proposal.md), [phản hồi mới](2026-10-23-blitz-reopen-priority-gates.md) |
| 23/10 | Đã yêu cầu nguyên tắc; chi tiết Draft | Cháy Não xử lý gián đoạn bằng loại trừ có phạm vi, không chặn toàn bộ log thời gian; nhánh nâng cao khi không F/S còn là đề xuất | [Timing và loại trừ](2026-10-23-blitz-timing-exclusions.md), Huy trong chat cơ chế |
| 23/10 | Đã chốt | Mọi bộ trộn/tốc độ mới dùng8 câu, ≥7 đúng; bỏ ngoại lệ P2 12/11, giữ đích giây theo dạng | [Bộ tám câu](2026-10-23-practice-eight-question-batches.md), yêu cầu Huy trong chat staging |
| 23/10 | Đã chốt | Cháy Não xếp nhóm sai/bỏ bằng cận dưới Wilson hai phía 90%; hòa điểm xét ván lỗi → số câu gặp → độ mới | [Quyết định](2026-10-23-blitz-wilson-90-ranking.md), Huy trong chat hiện tại |
| 23/10 | Xác nhận lại đã chốt | P2/C8 là mẫu cho cơ chế luyện chung trên mọi dạng; cấu hình số theo dạng, Nước Rút tách khỏi Cháy Não đang xây | [Phạm vi cơ chế chung](2026-10-23-practice-shared-mechanism.md), Huy trong chat staging và chat cơ chế22/10 |
| 23/10 | Đã chốt nguyên tắc | Cháy Não không có rào hai ván cho lỗi rõ; 4/4 trong một ván ưu tiên hơn 3/30 nhiều ván; công thức sau đó chốt Wilson90% ở dòng trên | [Cập nhật quyết định](2026-10-23-blitz-evidence-after-training.md), Huy trong chat hiện tại |
| 23/10 | Đã chốt nguyên tắc | Cháy Não xét cả số lần gặp/sai; sau luyện đạt một dạng, đánh giá dạng đó từ các ván mới | [Quyết định](2026-10-23-blitz-evidence-after-training.md), Huy trong chat hiện tại |
| 23/10 | Đã cho phép, riêng staging | Tải snapshot chỉ đọc về máy riêng để lọc 10 hồ sơ, chỉ nạp lịch sử khử danh; hai ca tốc độ mô phỏng tách riêng | [Quyết định](2026-10-23-staging-private-replay.md), Huy trong chat staging |
| 23/10 | Đã chốt trước đó; đã mở lại | Cháy Não xét sai/bỏ trước đúng tới NGU; thứ tự tuyệt đối bị Huy phản biện sau bản ba tầng | [Quyết định lịch sử](2026-10-23-blitz-incorrect-before-slow.md), [yêu cầu mới](2026-10-23-blitz-reopen-priority-gates.md) |
| 23/10 | Đã chốt | Đích thời gian từng câu luyện tốc độ Cháy Não là dưới 60% thanh (mốc ×1,25); bộ pass toàn dạng còn mở | [Quyết định](2026-10-23-blitz-speed-target-60-percent.md), Huy trong chat hiện tại |
| 23/10 | Đã chốt | Mọi hướng luyện được gợi ý trong Cháy Não có đích làm đúng và làm trong thời gian; sai/bỏ bắt đầu từ độ đúng | [Quyết định](2026-10-23-blitz-accuracy-then-speed.md), Huy trong chat hiện tại |
| 23/10 | Đã chốt | Cập nhật app theo web đã chốt và phát hành trước; luyện tập lên sau | [Quyết định](2026-10-23-app-before-practice.md), Huy trong chat hiện tại |
| 22/10 | Đã chốt theo nguồn | Free practice tự chọn, không log/M/probe chọn đường; completion vẫn cần bằng chứng | sources/practice-approved/01-LATEST-DECISIONS.md |
| 22/10 | Đã chốt theo nguồn | C8 8/7, blueprint 1–2–1–4; P2 giữ 12/11 | Cùng nguồn |
| 22/10 | Đã chốt theo nguồn | M guided Sprint có từ log; phân biệt B thô và T thực thi | Cùng nguồn |
| 22/10 | Đã yêu cầu | Build bản staging riêng, giữ thiết kế, không phát hành production trong luồng staging | Chat staging, sources/staging/ |
| 20/10–22/10 | Đã yêu cầu | Hoàn thiện web rồi gom một đợt app/TestFlight để test trước App Review | Chat phát hành 01a15841… |
| 22/10 | Draft | Cháy Não dùng tín hiệu sớm + có thể mở cửa sổ 5→10; các ngưỡng/ưu tiên cần chốt | docs/product/open-mechanics.md |
| 22/10 | Đã yêu cầu | Gom nguồn vào Project để làm việc nhất quán; báo Huy phần cần review | Chat Tập hợp context game Nhẩm Nhanh |

Cách tổ chức hub, tên file và số lớp tài liệu trong lần gom này là lựa chọn triển khai của Codex để đáp ứng yêu cầu, không phải quyết định gameplay của Huy.

- [23/10 — Thêm √169 để đủ tám đề căn bậc hai](2026-10-23-square-root-eight-targets.md): Huy đã chọn mở miền luyện đến13; benchmark miền cũ chưa xác nhận tốc độ miền mới.

- [23/10 — Path liên tục và trải nghiệm staging như người chơi](2026-10-23-practice-continuous-player-flow.md): tự luyện giữ cấu trúc chung từ bước tự chọn; thẻ gợi ý vào guided trực tiếp; công cụ hồ sơ/đối chiếu thu gọn.

- [Màn vào luyện tập: 6 hướng có tag chế độ + bảng master — 26/10](2026-10-26-practice-home-six-directions.md): bỏ chọn mục tiêu theo chế độ; prototype local, chưa nối selector.
- [Home luyện tập ưu tiên dạng gợi ý —24/10](2026-10-24-practice-home-suggestions.md): yêu cầu Huy00:50 bác resume hero, bài lưu là mục phụ.

- [Kết quả luyện tập: tổng hợp trước, chi tiết sau —24/10](2026-10-24-practice-result-review.md): yêu cầu từ ảnh00:52; số lượng theo nhóm rồi mở câu, cách nhẩm thu gọn.

- [Đưa toàn bộ luồng luyện mới lên staging —24/10](2026-10-24-operation-practice-staging.md): chỉ giữ chọn mục tiêu cũ, path/bài/phân phối từ chat mới; không còn legacy player.

- [Hiển thị bước luyện đã đạt —24/10](2026-10-24-practice-passed-step-status.md): ✓Đã đạt, luyện lại được, giữ thành tích và scope đúng bước/phươngpháp/version.

- 25/10 — [Đóng gói khung UX học và luyện](2026-10-25-practice-learning-ux-packaging.md): spec chung, ma trận83 mục và phiếu biên soạn; không tự coi toàn thư viện đã duyệt/implement.

- 25/10 — [Prototype83 mục trước staging](2026-10-25-practice-library-prototype-before-staging.md): bản đầu tương tác để Huy review, có góp ý theo bài; chưa nối game/selector hoặc phát hành.

- 25/10 — [Mô hình tương tác batch1](2026-10-25-practice-visual-models-batch-one.md):23mục local để thử, các họ còn lại giữ pending; chưa visualQA/staging.

- [25/10 — triển khai prototype từng batch10 để review](2026-10-25-practice-ten-course-batches.md): Huy chốt cách làm; batch2 local Draft, chưa duyệt recipe hoặc staging.

- [25/10 — thửC2hiệndần](2026-10-25-c2-progressive-model.md): Huyđồngýchỉnhmẫutrước; code localchờreview, chưa mởrộngtoànthưviện.

- [25/10 — toàn83mục dùng lời giải hiện dần và bố cục ba tầng](2026-10-25-practice-progressive-all.md): Huy yêu cầu mở rộng mẫuC2; code local chờreview/visualQA, chưa phát hành.

- [25/10 — ba mẫu cộng/trừ nối phép tách với đường tính](2026-10-25-add-sub-sequence-pilot.md): Huy cho thử C5/C5a/C5b, giữ C2; code local và kiểm tra trình duyệt trong phạm vi ba mẫu, chờ review.

- [25/10 — mở rộng C7–C14 và sửa ví dụ P](2026-10-25-c-sequence-p-examples.md): mười mục C và 12 ví dụ P đã sửa local, kiểm tra có phạm vi, chưa deploy.

- [25/10 — thẻ lời giải hiện dần cho C3/C4](2026-10-25-c3-c4-bridge-sequence.md): giữ bước qua chục, đã sửa local; kiểm tra tự động qua, visual QA bị chặn bởi Work settings.

- [25/10 — sửa theo 58 góp ý xuất17:13](2026-10-25-library-feedback-1713.md): giữ23 mục đã duyệt, tách bước học và hình từng họ theo Huy; 257 kiểm tra/build qua, chưa visual QA/deploy.

- [25/10 — C1 hiện đủ chấm và phần dư](2026-10-25-c1-visible-counter-remainder.md): 8 xanh/7 vàng trước; 8 xanh+2 vàng trong khung,5 vàng ngoài sau khi ghép. Đã sửa local, chưa visual QA.

- [25/10 — C12-chain có hai bước cha](2026-10-25-c12-chain-parent-stages.md): cộng/trừ thành hai thẻ, phép theo hàng bên trong;265 kiểm tra/build qua, chưa visual QA.

- [25/10 — M1 ô nhỏ và đổi hàng/cột](2026-10-25-m1-array-rows-columns.md): tổng cập nhật bên cạnh, điều khiển riêng;268 kiểm tra/build qua, chưa visual QA.

- [25/10 — M1 tự dựng hình trước khi thấy tổng](2026-10-25-m1-build-array-before-answer.md): ngoặc hai chiều;runtime/reset1×1,prep giữ ví dụ;269 kiểm tra/build qua.

- [25/10 — M2 dùng cùng hình hàng/cột M1](2026-10-25-m2-array-parity.md): runtime/reset1×1,prep theo ví dụ;270 kiểm tra/build qua.

- [25/10 — M3 hai nhánh là bước1/2](2026-10-25-m3-two-product-branches.md): một dòng tách, hai thẻ chứa tích và kết quả, bước ghép bên dưới;273 kiểm tra/build qua.
- 25/10 — [Bỏ tách bắt buộc xuống cửu chương; đề xuất M8–M12](2026-10-25-m8-m12-meaningful-steps.md): bỏ rule đã chốt theo Huy; bố cục thay thế còn Draft, chưa sửa runtime.
- [29/10 — Thành công đăng nhập web chỉ hiện thông báo](2026-10-29-web-auth-success-notice.md): Huy bỏ popup để giảm friction; đã live cùng b5a8ae5 ngày29/10.
- [29/10 — Lỗi đăng nhập là dòng chữ trên ô nhập](2026-10-29-web-auth-inline-error.md): Huy bỏ popup lỗi, sửa trực tiếp trong form; b5a8ae5 đã live01:39VN.
- [07/11 — Đổi domain: giai đoạn an toàn trước](2026-11-07-domain-safe-phase.md): hai domain song song, link trong game theo domain người tạo, server gắn host; chuyển nhà hoãn. Chưa code.

- [17/11 · Kéo dữ liệu bước 1: triển khai local xuất nền và tải tiếp](2026-11-17-analytics-pull-step-1.md).

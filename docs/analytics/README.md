26/11 — **Chạy thử luật quảng cáo xen kẽ trên app (snapshot có sẵn 12:04:23 VN, nhận cuối 11:59:09 VN 26/11; Huy dặn không kéo mới):** 14 ngày VN 12–25/11, thiết bị-ngày, host app, loại cờ test. DAU xong 4,65 ván đơn (trung vị 2), Chơi lại 3,41 vs về Home 1,17. Luật 13/11 → 0,23 quảng cáo/DAU; nới + cả sau Chơi lại → 0,81. [Báo cáo](../../outputs/app-103-us-2026-11-25/AD-FREQUENCY.md).

26/11 — **Rule Huy: không tự kéo dữ liệu mới.** Chỉ kéo khi Huy cho phép rõ ràng trong lượt đó, vì lượt xuất làm server production nặng. Mặc định dùng snapshot có sẵn và ghi mốc giờ. Rule này thắng mọi chỗ cũ ghi "kéo snapshot mới mỗi yêu cầu".

26/11 — **Giữ chân app + kiểm giả thuyết chơi cùng bạn, snapshot 12:04:23 VN 26/11** (nhận cuối 11:59:09 VN, không kéo mới): app D1 43,6%/D7 10,9%/D14 7,6% (n=301), L ước ~6; chơi cùng bạn ngày đầu D7 16,4% vs 10,5% nhưng cùng mức ván ngày đầu chênh ~1–2,5 điểm; kéo người 0,46 vs 0,03/người. Đơn vị thiết bị, đã lọc flags/QA. [Báo cáo và mã](../../outputs/retention-moat-2026-11-26/README.md).

26/11 — **DAU, người mới, D1/D7/D30, phiên và kéo người mới qua 1v1/nhóm, snapshot 12:04:23 VN 26/11**, nhận cuối 11:59:09 VN; định nghĩa mới "có chơi" = game hoặc Học Hành ([quyết định](../decisions/2026-11-26-retention-active-definition.md)). DAU 25/11 app 374/web 196=570 (đỉnh 15/11 4.578); mới 19–25/11 app 419/web 664. D1 cohort 19–24/11 app 38,6%/web 11,6%; D7 cohort 14–15/11 10,6%/1,8%; web D30 0,38%, app chưa đủ D30. D1 app 14/11 cao hơn 15/11 do 87% cài 21–23h (theo 24h: 31,1% vs 36,6%); cohort 18–24/11 giảm thật ~6 điểm. 19–25/11: 16,4% người mới (web 24,1%) có ván đầu cùng người cũ qua 1v1 (86) hoặc nhóm (92); nhóm 73,6 vs 1v1 35,5 người mới/100 thiết bị cũ; nhóm được kéo vào D7 web 0,7%. Đơn vị thiết bị, đã lọc flags/QA. [Báo cáo và mã](../../outputs/retention-viral-2026-11-26/README.md).

26/11 — **Số nền người chơi tiếng Anh (snapshot cũ 23/11 23:45:20 VN, nhận cuối 23:40 VN; kéo mới thất bại do ổ đĩa 14 GB):** 17–23/11 chỉ 4 thiết bị mới có lần nhập số đầu bằng `lang=en` (app 1, web 3), đã lọc flags/QA, đơn vị thiết bị. Server không có trường quốc gia; `lang` ghi từ ~17/11. [Mã + aggregate](../../outputs/us-organic-growth-2026-11-26/baseline_lang.py).

25/11 — **Đánh giá Đấu hạng + Học Hành từ snapshot 23/11 23:45:20 VN (không kéo mới):** cửa sổ 17–23/11. Đấu hạng 422 thiết bị vào hàng chờ (~11% thiết bị chơi), 91% trận gặp Máy, thắng Máy 64,9%; Học Hành 637 thiết bị bắt đầu (16,5%), 18.654 lượt, màn 4 qua 26,7%/lượt. Chưa có D7; nhóm dùng quay lại cao hơn nhưng có chọn lọc. [Số, mã, giới hạn](../../outputs/ranked-hoc-eval-2026-11-25/README.md).

25/11 — **Cập nhật brief chuẩn (`outputs/apero-brief-2026-11-21/Nham-Nhanh-brief.pdf`; bản `chi-voodoo-deck-2026-11-18` cũng đã sửa nhầm, không phải bản chuẩn) theo snapshot 23:45:20 VN 23/11**: tổng đã nhập số 21.914 (web 17.807, iOS 4.107); app D1 43,8%/D3 22,3%/D7 10,5%, web 9,4%/3,4%/1,6%; thời gian chơi đổi sang `activeMs` (không so với bản 18/11). Bản cũ trong `ban-truoc-23-11/` của từng thư mục. [Số và mã](../../outputs/new-players-2026-11-24/README.md). Chưa commit/gửi.

24/11 — **Người chơi mới theo ngày, snapshot 23:45:20 VN 23/11**, nhận cuối 23:40:02 VN: mới nhập chơi/ngày từ 19/11 app 62/63/79/54/60, web 145/109/96/75/85 (23/11 chưa hết ngày); đỉnh 14–15/11 app 1.483/1.338, web 916/2.241. Đơn vị thiết bị, đã lọc flags/QA. [Bảng và mã](../../outputs/new-players-2026-11-24/README.md).

20/11 — **Funnel + DAU, snapshot 01:04:56 VN**, nhận cuối 01:03:05 VN: DAU có chơi 19/11 app **692** / web **396** = **1.088** (18/11: 880/544; 17/11: 1.079/565). Funnel tích luỹ app 3.936 mở → 3.554 hoàn thành ≥1 ván (90,3%), web 26.312 → 14.713 (55,9%); D1 app 44,18%, web 9,38%. Đơn vị thiết bị, đã lọc flags/QA. [Bảng và mã](../../outputs/funnel-dau-2026-11-20/README.md).

18/11 — **D30 web, snapshot có sẵn16:19:16.376 VN**, nhận cuối16:15:36.496 VN: **12/3.104 thiết bị=0,387% (~0,39%)**; cohort09–18/10 đã hết ngày D30. Cùng nhóm: D1 10,50%, D7 2,22%, D10 1,13%. Không so ngang D10 gộp0,73% khác mẫu; không nối web→app, không suy không về đúng D30 là bỏ vĩnh viễn. Không kéo mới. [Định nghĩa, cohort và mã](../../outputs/web-d30-2026-11-18/README.md).

18/11 — **D10 từ snapshot có sẵn 16:19:16.376 VN**, nhận cuối 16:15:36.496 VN, không kéo mới: cohort D0 đến hết07/11 (D10 đã hết ngày), app **13/163=7,98%**, web **93/12.730=0,73%**; chỉ cohort01–07/11 app **13/146=8,90%**, web **29/5.791=0,50%**. Đợt app14–15/11 chưa đủ D10; đủ từ25–26/11. Đơn vị thiết bị, đã lọc flags/QA; không so trực tiếp D7 khác mẫu. [Định nghĩa, số và mã](../../outputs/d10-retention-2026-11-18/README.md).

18/11 — **Bản cài và DAU, chỉ dùng dữ liệu sẵn có theo lệnh Huy dừng xuất mới:** snapshot **16:19:16.376 VN**, nhận cuối **16:15:36.496 VN**. Server ghi nhận **3.827 bản cài native đã mở / 3.745 có first_input**, không phải lượt tải Apple. DAU có chơi (first_input hoặc hoc_hanh_start), 17/11 app **1.071** / web **564**; 18/11 tới cutoff **617/353**. Bảng 09–18/11 và bộ lọc trong [báo cáo](../../outputs/downloads-dau-2026-11-18/README.md). Client pull mới đã SIGTERM/exit143; chưa xác nhận job nền Railway đã dừng vì API đọc không có hủy; không restart/deploy.

18/11 — **Điều tra vào phòng 1v1:** snapshot mới **16:19:16.376 VN**, nhận cuối **16:15:36.496 VN**. Theo cohort báo cáo cũ: 110/560 thiết bị từng gặp lỗi (19,64%), 56 trong đó cũng có join_ok cùng ngày; 54 chưa ghi nhận join_ok (25 đầy/13 chủ rời/5 timeout/11 unknown); 253/560 chưa có sự kiện thử vào, không đồng nghĩa không bấm. Phòng/link vẫn theo RAM và vòng đời host; other_person chưa chứng minh người thứ ba, unknown chưa chứng minh restart. Đã tái hiện khoảng mù tap trước online + resume thiếu join_ok; 10 thiết bị nguồn trong nhóm thiếu attempt nối sang browser có join_ok. Chỉ điều tra, chưa sửa game/deploy. [Báo cáo, số và probe](../../outputs/versus-entry-investigation-2026-11-18/README.md).

18/11 — **Đánh giá lại retention sau bản 14/11 (Huy kéo dữ liệu):** snapshot **15:52:19.473 VN**, nhận cuối **15:48:20.643 VN**, đơn vị thiết bị. Người quay lại/ngày ~130 (13/11) → ~1.200 (17/11), ~3/4 ở app; app D1 giữ 43–47% ở cohort 14–16/11 (1.300–1.500 mới/ngày). Lời mời tải app: 97–100% người chơi iPhone web thấy ít nhất một lời mời (popup riêng 76–92%), nhưng đợt app mới 15/11 (1.363) chỉ ~171 lượt mở App Store từ web. Lỗi vào phòng 1v1 27,1% → 19,7% (đích ≤12%). Link vào thẳng Nước Rút D1 7,6% vs tự vào 11,1%. [Báo cáo và mã](../../outputs/retention-review-2026-11-18/README.md).

18/11 — **Kéo mới + dọn snapshot cũ theo Huy:** snapshot **15:52:19.473 VN**, nhận cuối **15:48:20.643 VN**; 36 bảng/14.598.996 dòng (không phải người), missing rỗng, SHA/gzip/SQLite/counts PASS. `latest.sqlite` đã cập nhật; hai bản nén cũ và metadata đã xoá (~2,53 GB), raw chỉ giữ bản mới ở work/analytics. Chưa phân tích người chơi. [Bằng chứng](../../outputs/analytics-pull-2026-11-18/README.md).

18/11 — **Funnel từ snapshot đang có theo Huy, không kéo thêm:** snapshot **03:39:04.674 VN**, nhận cuối **03:34:31.559 VN**. 29.375 visitor mở / 20.749 nhập chơi / 17.736 hoàn thành ≥1 ván; app 3.758/3.683/3.385, web 25.617/17.066/14.351. Giữ định nghĩa first_input lịch sử, 11 visitor web chỉ Học Hành chưa vào nhập chơi; đã lọc flags/QA, đơn vị thiết bị. [Bảng, D1/D7, định nghĩa và mã](../../outputs/platform-funnel-2026-11-18/README.md). Không đổi nguồn/production.

18/11 — **Kiểm tra lại một tài khoản theo Huy:** snapshot mới **03:39:04.674 VN**, nhận cuối **03:34:31.559 VN**; 30 play gắn tài khoản/12 run lưu, khử trùng276câu, 11 ván Nước Rút khớp vé và server/220đúng. Tốc độ đáng nghi nhưng chưa đủ chứng minh tự động hoá; cùng tập sự kiện/run tài khoản như bản trước. Không đổi cờ/điểm/khoá. [Báo cáo aggregate + mã + giới hạn](../../outputs/account-cheat-review-2026-11-18/README.md); danh tính và raw giữ private trong work/.

# Dữ liệu và định nghĩa đo lường

17/11 — **App/web từ snapshot gần nhất theo Huy, không kéo thêm:** snapshot **16:59:23.569 VN**, nhận cuối **16:55:17.376 VN**. Sau lọc flags/QA: app **3.691 visitor mở / 3.618 nhập chơi**, web **25.376 / 16.962**; D1 **44,38% (1.405/3.166)** vs **9,07% (1.476/16.268)**; D7 **15,02% (38/253)** vs **1,62% (208/12.873)**. Visitor ≠ người/lượt tải; D7 app chưa có đợt tăng 14–15/11; 7 visitor web chỉ chơi Học Hành ngoài funnel first_input lịch sử. [Báo cáo, định nghĩa, mã và aggregate](../../outputs/platform-funnel-2026-11-17/README.md).

17/11 — **Kiểm tra sâu thêm 2 ca top theo Huy:** dùng nguyên snapshot **16:59:23.569 VN**, nhận cuối **16:55:17.376 VN**, không kéo thêm. 37 play / 16 run; một ca có câu đúng/input tăng trong các đoạn visibleMs dừng ở hai chế độ, nâng mức rất mạnh; ca còn lại đã đối chiếu 11 ván Nước Rút / 220 câu đúng nhưng chưa thấy bằng chứng tương đương, giữ cần xác minh. Tổng hiện tại 3 ca rất mạnh / 1 cần xem thêm; chưa xử lý dữ liệu/tài khoản. [Phương pháp, giới hạn](../../outputs/leaderboard-cheat-review-2026-11-17/README.md); danh tính/log giữ riêng trong work/.

17/11 — **Kiểm tra sâu lại 1 ca top theo Huy:** dùng nguyên snapshot **16:59:23.569 VN**, nhận cuối **16:55:17.376 VN**, không kéo thêm. 34 play / 26 run quan sát; đối chiếu đúng vé, phạt, đồng hồ server và code lịch sử; có câu đúng tiếp tục tăng khi visibleMs dừng. Giữ mức dấu hiệu tự động hóa rất mạnh; chưa xác định công cụ/ý định hoặc xử lý tài khoản. [Phương pháp và giới hạn cập nhật](../../outputs/leaderboard-cheat-review-2026-11-17/README.md); tên/ID/bằng chứng riêng giữ trong work/.

17/11 — **Rà soát dấu hiệu tự động trả lời ở nhóm top (nhận định phân tích, chưa xử lý tài khoản):** dùng chung snapshot mới **16:59:23.569 VN**, nhận cuối **16:55:17.376 VN**, không kéo thêm theo Huy yêu cầu. 450 vị trí BXH / 155 tài khoản chơi đơn, thêm nhóm Đấu hạng thành 161 tài khoản chọn; đối chiếu 450/450 thành tích khớp snapshot. 22.291 play chơi đơn có câu gắn user_id / 476.172 câu khử trùng trong tập chọn; 2 ca dấu hiệu rất mạnh, 2 ca cần xem thêm. Tên/ID/bằng chứng riêng chỉ ở work/; thiếu log lịch sử và bảng server Đấu hạng mới nên không chứng nhận các tài khoản còn lại sạch. Không đổi cờ/điểm/production. [Phương pháp và giới hạn](../../outputs/leaderboard-cheat-review-2026-11-17/README.md).

17/11 — **Đường kéo dữ liệu đã production và snapshot thật đã sẵn phân tích.** Server `d8b4e78` giữ trong main `57cddf6`, client local `373989a`. Snapshot **17/11 07:07:25.509 VN**, nhận cuối **07:07:07.425 VN**: 36 bảng/13.103.132 dòng (không phải người), missing rỗng; SHA/gzip/SQLite/counts PASS, `latest.sqlite` đã cập nhật. Có hàng đợi backup/report/export và guard boot <12h; vẫn có health timeout, cần tách analytics ở bước sau. [Nghiệm thu và giới hạn](../../outputs/analytics-pull-2026-11-17/README.md).

16/11 ~21:30 VN — Đấu hạng: cân bằng Máy bằng kiểm định 5-fold (snapshot **13/11 14:40:51 VN**, nhận cuối 14:40:49; 3 lần kéo mới 20:40–21:20 VN đều 503). Đơn vị: câu trả lời khử trùng theo play/câu; kiểm định theo play (SHA256 mod 5). Cùng người cùng dạng: 1v1 đúng hơn chơi đơn +3,39 điểm % (514 cặp). [Kết quả](../../outputs/ranked-bot-balance-2026-11-16/README.md).

16/11 14:53 VN — Đấu hạng 1.1: pull mới vẫn bận; aggregate Máy 646 ô từ snapshot **13/11 14:40:51.319 VN** (nhận cuối 14:40:49.417), 202 định danh test/QA loại; 10.800 trận holdout, nhiều dải chưa đạt 45–55%, trung vị 91–122 s. Đã staging `0a3413e`, chưa production; [phương pháp, bảng và giới hạn](../../outputs/ranked-versus-update-2026-11-16/README.md).

16/11 03:00 — **Từng dạng câu theo dải NQ cho rổ đề Đấu hạng (snapshot 13/11 14:40:51 VN, nhận cuối 14:40:49; kéo mới 16/11 lỗi "chưa xuất được dữ liệu"):** 1.032.415 câu (lần đầu mỗi câu trong một play) Cháy Não/Nước Rút/1v1, NQ hiện tại tài khoản ổn định, loại test. Dạng từ d 3,5 trở lên gần như không có dữ liệu (2¹⁰ chỉ 5 lượt). [Mã](../../outputs/ranked-versus-data-2026-11-15/analyze_skills.py) · [kết quả](../../outputs/ranked-versus-data-2026-11-15/skills_by_nq.json).

16/11 — Đợt Đấu hạng chưa kéo được snapshot mới do server export bận dù đã đủ dung lượng. Theo Huy cho phép, raw snapshot 13/11 được nén verified rồi giải phóng; giữ đầy đủ `work/analytics/before-ranked-20261116.sqlite.gz`, `latest.sqlite` hiện vắng. [Mốc dữ liệu, phương pháp bot và giới hạn](../../outputs/ranked-versus-staging-2026-11-16/README.md).

15/11 — **Độ khó thật từng dạng cho bản đồ luyện tập (snapshot cũ 13/11 14:40:51 VN, nhận cuối 14:40:49; kéo mới 15/11 lỗi máy chủ):** [báo cáo + mã](../../outputs/practice-map-2026-11-15/README.md). `skill_stats` 01/10–13/11, loại 189 định danh thử, đơn vị thiết bị. 26/65 dạng đủ dữ liệu; mốc Tốc độ hiệu chỉnh để ước 40% người đạt màn; mốc cũ 60% thanh cho tỷ lệ đạt từ 8% (25%/75%/20%) đến 96% (căn ≤144).

15/11 21:15 VN — Kiểm tra lại tổng bản cài chưa thành công (disk 11GB<12GB; Safari đang được người dùng thao tác). Giữ mốc 01:27:56 VN/nhận cuối 01:27:56 VN: 1.976 native visitor, không phải số mới. [Lần thử](../../outputs/native-installs-server-2026-11-15/refresh-attempt-2115.md).


15/11 — **Số liệu cho Đấu xếp hạng 1v1 (snapshot cũ 13/11 14:40:51 VN, nhận cuối 14:40:49; hai lần kéo mới 15/11 lỗi máy chủ chưa xuất được):** [báo cáo + mã](../../outputs/ranked-versus-data-2026-11-15/README.md). 30/10–12/11: thiết bị chơi cùng lúc trung vị 3–6 giờ đông, 1v1 trung vị 0; 2.142 trận 1v1/873 người, trung vị 69 s. Tracking `questions` có từng câu cả 1v1; NQ100 đúng 86% trong 1v1 so 79% chơi đơn. Ước tính thô 65–85% trận xếp hạng ban đầu gặp Máy.

15/11 13:44 VN — **Lỗi 502 trang số liệu: đã xác nhận trên Safari, sửa local `4389ed1`, chưa push/deploy.** `/health` khỏe nhưng cache=0, lượt tính bị bỏ do control-revision tăng 16→20; lần công bố cuối 02:07:51 VN. Chưa chứng minh nguyên nhân trực tiếp của HTTP 502. Bản sửa tách revision theo scope (summary chỉ phụ thuộc alias của owner test; gameplay/full giữ toàn alias), tự retry tối đa 3 lần lỗi gateway/mạng; giữ formula/filter/history/heap/30 phút. 173/173 suite + TS app/server + HTTP privacy/invalidation qua; checkout `work/app-prompt-production-20261114`, nhánh `codex/admin-report-502-20261115`, sạch. Production vẫn `4c97068`, chưa xác nhận khôi phục; bước tiếp là phát hành bản sửa sau duyệt vì backend rollout từng gây gián đoạn vài phút. [Bằng chứng, bản sửa và giới hạn](../../outputs/admin-report-502-2026-11-15/README.md).

15/11 01:28 VN — **Theo ý Huy: số bản cài từ server, không dùng App Store.** Truy vấn transaction SQLite chỉ đọc trực tiếp Railway production lúc01:27:56.671, nhận cuối01:27:56.492 VN: **1.976 visitor native**,1.922 có first_input,418 account ID; mới14/11:1.501 và15/11 đến cutoff:93. Áp3 cờ test,0native khớp; chưa áp186ID QA private, có thể lẫn TestFlight/nội bộ. Pull toàn SQLite dừng do11GB<12GB, không dùng snapshot cũ. [Phương pháp/aggregate](../../outputs/native-installs-server-2026-11-15/README.md).

15/11 01:24 VN — **App Store Connect: 339 Total Downloads**, Lifetime 03–12/11 UTC; tăng 39 so với tổng đến 10/11. Đây là lượt tải có tải lại, không phải người/thiết bị mở app; chưa có số 13–14/11 trên giao diện. Kéo SQLite mới thất bại, bản cũ giữ nguyên và không dùng để tính tải. [Nguồn/bằng chứng](../../outputs/app-downloads-2026-11-15/README.md).

13/11 — **Đường rơi D0→D7 theo nhóm (Draft, snapshot 13/11 14:40:51 VN, nhận cuối 14:40:49):** [báo cáo + mã](../../outputs/retention-curve-2026-11-13/README.md). Web D1 8,6→D7 1,6%, mất 91% ở D0→D1, sau D3 phẳng; D7/D1 ~16–22% đều các nhóm. Chỗ tụt lớn nhất: webview trong app (`other`, D1 2,7% so Chrome 9,5%/Safari 14,2%, cohort từ 16/10); kiểm đo: ID khách vẫn giữ ở webview với người đăng nhập (710/710 ngày-tài khoản), chuyển sang Safari chỉ cộng 0,1 điểm, nên khoảng cách nhiều khả năng là thật. Đính chính: nhóm "không có trường browser" là hiệu ứng phân nhóm (trường chỉ có từ 15/10). 6+ ván ngày đầu = 19% visitor nhưng ~54% người còn ở D7. Visitor ≠ người, tương quan.

13/11 ~14:55 VN — **Đã kéo snapshot mới cho Claude, không sửa/deploy production.** Railway Console chạy hàm exportAnalytics hiện có ngoài timer HTTP120s; snapshot14:40:51.319 VN, nhận cuối14:40:49.417,36 bảng/6.848.793 dòng,missing rỗng; SQLite/36 counts/SHA nguồn qua và latest.sqlite đã cập nhật. Gói đã lọc tên/chữ tự do/contact/auth,166 phần,ZIP~770MB; checksum/gzip/counts/CRC qua,ID nối vẫn giữ nên không ẩn danh. [Gói và bằng chứng](../../outputs/snapshot-export-2026-11-13/README.md). API120s vẫn lỗi; backup đầy đủ thử trước đó không công bố bản mới.


13/11 ~14:24 VN — **Xuất snapshot mới cho Claude chưa thành công:** kết nối chỉ đọc có sẵn; lượt mạng ngoài sandbox trả 503 sau 121,7s, phù hợp giới hạn worker120s của code release. API không hỗ trợ chunk/cursor/resume; bản sửa480s còn local. Giữ snapshot cũ11/11 14:13:51 VN (nhận cuối14:13:48), chưa có file mới bàn giao, không deploy/đổi production. [Bằng chứng và đường tiếp tục](../../outputs/snapshot-export-2026-11-13/README.md).


13/11 — **Hành vi bỏ/tiếp tục (Draft, snapshot 13/11 14:40:51 VN, nhận cuối 14:40:49; ZIP Huy xuất tay, hash PASS):** [báo cáo + mã](../../outputs/behavior-dropoff-2026-11-13/README.md). Web D1 8,6%/D7 1,6%; 16,7% không xong ván nào ngày đầu (D1 2,6%); 32% không bấm gì ở màn kết quả ván 1 (chơi tiếp 34% so với 97% khi bấm Chơi lại); 82,7% người cũ chỉ chơi đúng 1 ngày. Tương quan, visitor ≠ người.

12/11 — **Baseline web/native cho mục tiêu tăng trưởng (Draft):** [số, mã và giới hạn](../../outputs/growth-baseline-2026-11-12/README.md). Snapshot cũ 11/11 14:13:51 VN (kéo mới lỗi: máy chủ bận, rồi ổ đĩa ~3 GB < 12 GB). Web D1 8,6%/D7 1,6%, 1,2 phiên và 6,6 phút mỗi người-ngày, DAU 220 (10/11). Chưa có tracking quảng cáo/doanh thu.

12/11 — **Mục tiêu metric theo thể loại giống (Draft):** [bảng, baseline và cảnh báo](../../outputs/growth-targets-2026-11-12/README.md). Dùng snapshot cũ 11/11 14:13:51 VN (lần kéo mới 12/11 lỗi máy chủ bận); web D1 8,5%/D7 1,9% theo snapshot 06/11, native D1 40,3% (n=253). Chưa được Huy duyệt. Đã thêm metric bổ sung, mô hình lợi nhuận và [tracker xlsx](../../outputs/growth-targets-2026-11-12/tracker-nham-nhanh.xlsx).

12/11 — **Apple Downloads đã xác minh trực tiếp:** Lifetime 03–10/11 UTC, 300 total/290 first-time/10 tải lại (hiệu hai chỉ số). Admin cập nhật thành công đến 19:54:37 VN nhưng gộp web+app; Apple Daily Retention Opt-in Only chưa đủ dữ liệu. SQLite native vẫn snapshot 11/11, chưa có số retention mới. [Nguồn/cách đọc](../../outputs/native-retention-2026-11-12/README.md).

12/11 — **App native, phân tích tạm từ snapshot cũ 11/11 14:13:51 VN** (nhận cuối 14:13:48); kéo mới lỗi quyền chmod config và sau khi bỏ chmod không cần thiết thì lỗi kết nối URLError/DNS, bản cũ giữ nguyên. 318 visitor có telemetry/289 có nhập; D1 cohort 07–09/11 95/225=42,2%, cohort 07/11 D3 38/135=28,1%, chưa đủ D7. Không phải số tải; có thể lẫn TestFlight/nội bộ chưa gắn cờ. App Store Connect yêu cầu đăng nhập lại. [Phạm vi, mã và số tổng hợp](../../outputs/native-retention-2026-11-12/README.md).

11/11 — **Lỗi chuyển domain:** snapshot mới 14:13:51 VN, nhận cuối 14:13:48; sau release 10/11 01:18:36 còn 13 lỗi/13 visitor + 1 failed_recently; 0 too_big mới. Hôm nay 3 lỗi/3 visitor. Loại 52 định danh QA/test cùng lịch sử tài khoản. [Báo cáo](../../outputs/domain-errors-2026-11-11/README.md).

10/11 — **Bấm sang App Store (dữ liệu đã có 15:55):** 16 lượt/15 visitor từ rollout; hai popup kết quả 5 lượt/4 visitor, sau bản sửa 3/3. Hai lần kéo mới báo 503 nên dùng snapshot 15:55:37 VN, nhận cuối 15:55:35, không gọi số mới. [Báo cáo](../../outputs/app-store-clicks-2026-11-10/README.md).

10/11 — **Cập nhật popup tải app 15:55:** snapshot mới 15:55:37 VN, nhận cuối 15:55:35; sau bản sửa 01:18:36 có 18 lượt tự hiện/18 visitor (7 trong app, 11 Safari), thêm 10 lượt so 12:02. Từ rollout 40/40; cả mở tay 44 lượt/43 visitor. Giữ lọc QA/test. [Báo cáo và mã](../../outputs/app-popup-views-2026-11-10/README.md).

10/11 — **Lượt thấy popup tải app:** snapshot mới 12:02:45 VN, nhận cuối 12:02:43; từ rollout 30 lượt tự hiện/30 visitor (13 trong app iOS, 17 Safari), từ bản sửa 01:18:36 có 8/8 (3 trong app, 5 Safari). Cả popup mở bằng tay: 34 lượt/33 visitor. Loại flags/52 định danh QA cùng lịch sử tài khoản test. [Báo cáo và mã](../../outputs/app-popup-views-2026-11-10/README.md).


09/11 — **Thí nghiệm tự nhiên độ khó đầu ván (Draft):** [báo cáo + mã](../../outputs/early-luck-2026-11-09/README.md), snapshot 13:34:39 VN. Dạng câu ở mỗi mức thang rút ngẫu nhiên (code origin/main 9cef9f3), nên so người xui/may trong cùng tầng (chế độ, vị trí, mức, dạng trước, đúng/sai trước). Câu 1 chỉ 2 dạng rất dễ (sai ~7%); xui/may 5 câu đầu chỉ chênh 0 câu sai và 0,3 giây, D1 +1,1 điểm (−1,4…+3,6), nhóm cân bằng. Không trả lời được 'khởi đầu khó gây bỏ' — cần A/B tạo khác biệt lớn; đổi trộn dạng câu đầu ván trong phạm vi hiện tại không đổi giữ chân. Lưu ý: độ khó leave-one-out gây lỗi xếp hạng theo kết quả; dùng độ khó chung.

09/11 — **Học từ nhóm giữ chân tốt (Draft):** [báo cáo + mã](../../outputs/retention-winners-2026-11-09/README.md), snapshot 13:34:39 VN (lastReceived 13:34:37), loại 13 định danh, chỉ trình duyệt thường (D1 n=8.650 cohort 14/10–07/11; R7 n=5.180 cohort 14/10–01/11). Kiểm soát số ván xong ngày đầu × ngày bùng/thường (MH OR). Đi kèm giữ chân: ≥2 phiên ngày đầu (OR D1 2,87/R7 3,15), tài khoản 2,83, bảng xếp hạng 1,72, ván đầu Cháy Não 1,64/1,75, Chơi lại 1,61. Gần 1: phá kỷ lục, bậc, combo, thắng 1v1, chia sẻ. Chạm 0→5+ trải nghiệm: D1 4,2→42,2%. Tương quan; visitor ≠ người.

08/11 — **Trường mới `ticketSource` trên sự kiện ván chơi đơn (web, từ bản xin vé sẵn, chưa production):** `prefetch` = dùng vé xin sẵn cho Chơi lại, `live` = xin lúc bấm, `none` = không kịp vé (ván hồ sơ riêng). Bản cũ không có trường này → không suy là `live`. So tỷ lệ `none` theo `origin`/`entry` trước–sau để đo hiệu quả; vẫn đối chiếu `masteryTicket` với Nước Rút.

08/11 — **Ván không có vé xếp hạng (snapshot cũ 08/11 13:33 VN, 7 ngày, Nước Rút web):** 3,3% lượt (1.008/30.864), 8,8% thiết bị (512/5.848), 50 tài khoản; đều nhau giữa in-app/Safari/icon. Dấu hiệu `start` thiếu `masteryTicket`. [Báo cáo](../../outputs/vercel-latency-2026-11-08/README.md).

08/11 — **Máy mở app native (snapshot 08/11 13:33:23 VN, lastReceived 13:33:14):** 208 visitor `browser=native` toàn thời gian (182 có nhập, 62 có tài khoản; 1.0.1: 166, 1.0: 33, chưa rõ: 9; cờ test 0, có lẫn máy TestFlight/nội bộ). Tăng vọt từ 07/11: 145 máy mới ngày 07/11 (137 bản 1.0.1, rải cả ngày, đỉnh 17–22h), 17 máy mới 08/11 đến 13:33; hoạt động 147 máy 07/11. Đây là số máy đã mở và gửi số liệu, không phải lượt tải App Store (xem App Store Connect); chưa xác nhận ngày 1.0.1 được duyệt/phát hành.

07/11 — **Tracking app native vs web (Draft, dữ liệu cũ 06/11 22:41:58 VN):** [báo cáo](../../outputs/app-tracking-parity-2026-11-07/README.md). App 1.0 (8 visitor) và 1.0.1 (12, TestFlight) có đủ sự kiện chơi cơ bản; 1.0.1 có thêm thư viện/nhóm/phòng/mời; app **không gửi client_error**; khảo sát chạy nhưng không tách được theo nền tảng. Kéo mới bị chặn vì ổ còn 8 GB.

08/11 — **Số liệu đổi domain + chuyển Safari (staging `53638c7`, nhánh production chờ duyệt; production chưa có).** Cách đọc:
- **Mọi sự kiện:** `source.host` do server gắn (domain nhận sự kiện lần đầu). Mã sự kiện là khóa chính, nên gửi lại (hàng đợi được chép sang domain mới, hoặc gửi lại từ domain cũ) chỉ lưu 1 dòng.
  - Lưu ý: sự kiện xảy ra ở domain cũ mà chưa kịp gửi, rồi đi theo sang, sẽ mang host mới.
- **Sự kiện `domain_move`** (`data.moveAction`):
  - `arrived`: tới domain mới không qua vé. Chỉ ghi ở domain mới. Từ bản 08/11 tối có `moveKind`:
    - `fresh`: người mới thật (domain mới chưa có dữ liệu). Kèm `reason=resync` nếu đến sau khi domain mới gửi về domain cũ làm lại.
    - `repeat`: người đã chuyển rồi, mở lại link/bookmark domain cũ (domain cũ có dấu "đã chuyển" → sang thẳng không vé, hoặc domain mới đã có dữ liệu). Dùng để đếm lượt còn dùng link cũ, **không** tính là người mới. Trước bản này, lượt quay lại kiểu này bị ghi `fresh`.
  - `redeemed`: người có dữ liệu đổi vé thành công; kèm `moveKind=data`, `moveResult=copied|merged`, `moveElapsedMs`, `loginCarried/loginSkip`. `reason=resync`: vé làm lại do domain mới thấy trống hoặc lần đổi vé trước hỏng.
  - `failed`: kèm `reason` = `timeout|network|server|unavailable|payload|too_big|expired|redeem_network`.
  - `skipped`: kèm `reason` = `loop|handoff|standalone|active_room|failed_recently`. Ghi **mỗi lần tải trang**, ví dụ người mở từ icon màn hình chính.
  - Đếm người theo visitor, không theo lượt. Một người có thể có `failed` rồi lần sau `redeemed`.
- **Thiết bị:**
  - Người mới chuyển ngay trước khi game tải, nên domain cũ không tạo visitor hay sự kiện nào (đã kiểm trên staging: domain cũ 0 khóa).
  - Người có dữ liệu giữ nguyên `visitor:v1` khi domain mới còn trống (đã kiểm: cùng visitor). Domain mới đã có dữ liệu thì giữ visitor của domain mới.
- **Bảng server `domain_moves`** (có trong export): mỗi vé 1 dòng, gồm `from_host`, `to_host`, `login`, `login_carried`, `keys`, `bytes`, `created`, `redeemed`, `outcome`, `source_visitor`, `destination_visitor`. Là nguồn sự thật cho số lượt chuyển.
  - `destination_visitor` trống = domain mới còn trống, dữ liệu được chép nguyên nên người đó tiếp tục dùng `source_visitor`. Có giá trị = domain mới đã có dữ liệu, gộp tiến trình và giữ visitor đó. `outcome` chỉ có khi vé mang đăng nhập (khách để trống).
  - `activationSession` giữ nguyên qua chuyển nhà; `session` (phiên tab) đổi mới ở domain mới. Đếm "người mới" theo visitor/activation sẽ không bị tính lại.
  - Kiểm production 08/11 21:15 VN (snapshot `snapshotAt` 21:15:18, `lastReceivedAt` 21:15:13): 2 vé QA ↔ 2 sự kiện `redeemed` (1 `copied`, 1 `merged`), host đúng `nhamnhanh.com`, 0 mã sự kiện trùng toàn bảng `research_events`.
- **Kết quả thật sau bật (snapshot 09/11 11:05:54 VN, `outputs/domain-migration-2026-11-06/go-live/analyze_moves.py`, loại máy thử):** sau bản gửi thẳng (02:28→11:05): người có dữ liệu 27/29 thiết bị chuyển xong, thời gian vé trung vị 1,3s, p90 2,85s, max 4,99s; vé có đăng nhập 5/5 mang sang; người mới 20; mở lại link cũ 6. Trước bản này (00:34→02:28): 2/5. Lưu ý đọc số: (1) bảng `domain_moves` là nguồn sự thật — có vé đã đổi nhưng thiếu sự kiện `redeemed` khi người dùng đóng tab ngay (sự kiện nằm ở sessionStorage); (2) 17 thiết bị vẫn hoạt động ở domain cũ không có sự kiện chuyển nhà, phần lớn chạy gói game cũ (app 2026-10-27/11-04) = tab/bản lưu từ trước, chưa thật sự tải lại; (3) `too_big` 3 thiết bị (bộ nhớ > 1,3 triệu ký tự) ở lại domain cũ mãi; (4) `skipped standalone` 9, `handoff` 10 là thiết kế; 0 mã sự kiện trùng.
- **Sự kiện khảo sát `survey_*`** do server tự ghi, trước 08/11 không mang `source.host` (kể cả sau khi production có host 19:33). Bản sửa gắn host như `/api/research/events`: production `4eab641` từ 08/11 21:35 VN. Dữ liệu cũ: lấy domain qua `session`/`visitor` của sự kiện cùng phiên.
- **Chuyển từ app sang Safari, vé chuẩn bị sẵn** (khi đang ở màn mời hoặc trong phòng, trong Zalo/Facebook/Threads):
  - Không ghi `handoff_created`.
  - Server lưu `escapeMethod=standby` và sổ `channel_capabilities.flow='escape-standby'` riêng. Admin hiện dòng "Chuyển từ app · vé chuẩn bị sẵn", nên phễu `escape` cũ không đổi số.
  - Lượt Safari đổi vé ghi `handoff_redeemed` với `escapeMethod=standby`.
  - Số vé tạo ra nhiều (mỗi lần vào phòng, làm mới khoảng 12 phút/lần). Chỉ nên đọc số **đã dùng**.
- **1v1 vào lại phòng:** cùng người mở lại link thì nhả chỗ cũ ngay. Không tạo loại bản ghi mới: giống hệt đường hết 60 giây trước đây (A/B 1v1 đã dừng nên không có bản ghi thử nghiệm). Sự kiện `invite_open/invite_join_*` của lần mở lại là thao tác thật.
- **Dữ liệu QA staging** cần loại khi phân tích: xem `work/analytics/qa-test-identities.txt` (08/11).

09/11 — **Hiệu quả thư viện luyện tập (Draft):** [báo cáo + mã](../../outputs/practice-effectiveness-2026-11-09/README.md), snapshot đã có 13:34:39 VN (lastReceived 13:34:37), không kéo mới; cửa sổ từ 27/10 17:06 VN, loại 27 ID test. Đơn vị thiết bị. Mở luyện 16,5% / trả lời 7,8% thiết bị có chơi; mở→chọn bài mất ~45% (thoát ở hub). Thi qua 25% lượt có kết quả; thi lại 68% cuối cùng qua. Chuyển sang Nước Rút chưa có bằng chứng (72 thiết bị, ghép −1,4%). D1 người luyện cao hơn ở mọi mức chơi, tương quan.

07/11 — **Trường `source.host` (đổi domain, staging `4762053`; production chưa có):** server tự gắn cho sự kiện mới từ Origin đã kiểm: `nham-nhanh.vercel.app` / `nhamnhanh.com` / `app` (không Origin, app native) / `other`. Thiếu `host` = dữ liệu trước thay đổi = domain cũ; không backfill. Giai đoạn an toàn: một người dùng cả hai domain là 2 visitor/guest → báo cáo tách theo `host` + tổng, gộp theo tài khoản khi có. Ghi mốc giờ lên production khi bật. [Quyết định](../decisions/2026-11-07-domain-safe-phase.md).

06/11 22:56:57 VN — **Tối ưu hosting đã production `bb13658`.** Funnel/manual vẫn lấy snapshot mới, auto 30 phút; export giữ schema/cutoff/counts/quyền/privacy, bỏ plain SQLite tạm sau gzip trước download. Source DB/lịch sử giữ nguyên. Fixture lifecycle + HTTP/CLI + Linux qua; không tải snapshot player mới chỉ để thử. [Release, trade-off và QA](../../outputs/hosting-cost-2026-11-06/README.md).

06/11 — **Làm mới giữ chân (Draft):** [báo cáo + mã](../../outputs/retention-refresh-2026-11-06/README.md), snapshot 22:41:58 VN (lastReceived 22:41:56), loại 3 cờ + 2 visitor QA. D1/D7 không đổi so với 13:42 (cùng ngày, chưa cohort mới đủ cửa sổ; D1 05/11 có từ 07/11, D7 03/11 từ 11/11). Mới: phễu ngày đầu rơi lớn nhất ván1→ván2 (82,8%→55,1%); ván đầu Cháy Não D1 15,0% vs Nước Rút 7,2%, cao hơn ở 16/16 ô cùng ngày+số ván (MH OR 1,84, tự chọn); cohort ngày thường xong ≥2 ván 67–70% vs ngày bùng 50–56%; lỗi chuyển Chrome còn lại chủ yếu đường `auto` Android (2,5s). Visitor ≠ người.

06/11 — **Điều tra ván đầu tiên + cohort chuỗi đúng (Draft):** [báo cáo + mã](../../outputs/first-game-moment-2026-11-06/README.md), snapshot 13:42:17 VN. Dữ liệu từng câu có đủ (trường `questions` rải trong mọi sự kiện của ván; 3.916/3.917 ván Nước Rút dựng lại đủ); không có trường âm thanh/rung. Chuỗi đúng không tạo thêm D1/R7 sau khi kiểm soát số ván và độ chính xác; tốc độ vào nhịp và ngưỡng combo 5 có tín hiệu. Quan sát, trình duyệt thường, ván đầu.

06/11 — **Chẩn đoán giữ chân (Draft):** [báo cáo + mã tái tính](../../outputs/retention-diagnosis-2026-11-06/README.md), snapshot 13:42:17 VN, 12.570 visitor, 3 cờ test đã loại. D1 8,5%/D7 1,9%; độ sâu ngày đầu và số chế độ ↔ D1 nhân bản 02/11 (tương quan); in-app browser D1 3,0% (27–29/10); `handoff_failed` 348/1.143 visitor; lý do quay lại: break 28%, practice 28%, record 16%. Visitor ≠ người; mẫu sau 03/11 nhỏ.

06/11 15:23 VN — **Tối ưu báo cáo production `e55c872`.** Automatic/cache30 phút, manual lấy mới kể cả khi bận. 157 suite, 60 JSON parity, HTTP late-event và Safari auth→cutoff15:20:26 qua; giữ công thức/history/filter. Worker90,521s; RAM nền chủ yếu cache tệp nên chưa kết luận bill giảm bao nhiêu. [Release/giới hạn](../../outputs/report-cost-2026-11-06/README.md) · [Quyết định](../decisions/2026-11-06-report-cost-optimization.md).

06/11 — **Có nên thêm bậc Nước Rút/Cháy Não (Draft)** · snapshot 13:42:17 VN, nhận 13:42:16 VN, loại 3 cờ test. Nước Rút v3: 20/8.612 owner chinh phục bậc 5, nghẽn chính vẫn bậc 1 (8,3% vượt) và bậc 4; 11/20 người chinh phục chưa chơi lại Nước Rút ≥7 ngày (mẫu nhỏ). Cháy Não b8: 2.969 thiết bị, level cao nhất 45/100, 131/149 thiết bị ≥20 ván vẫn phá kỷ lục sau ván 10 → chưa thấy hết nội dung. [Phân tích](../../outputs/tiers-need-2026-11-06/README.md).

06/11 — **Skill Claude Code `nham-nhanh-data` trong hub** (`.claude/skills/nham-nhanh-data/`): `sh .claude/skills/nham-nhanh-data/pull.sh` kéo snapshot mới về `work/analytics/latest.sqlite` bằng kết nối chỉ đọc cũ (không copy credential). Dữ liệu đã vượt giới hạn 4 GiB của script gốc → skill dùng bản sao nâng giới hạn 8/24 GiB và chặn khi ổ trống <12 GB. Chạy thử 06/11: hai lần đầu lỗi (vượt 4 GiB; ổ còn 7 GB), sau khi Huy dọn ~8 GB thì **kéo thành công** snapshot 13:38:47 VN (lastReceived 13:38:46), 34 bảng, missing rỗng, SQLite 4,3 GB; research_events 2.560.210 dòng, research_flags 3. Codex skill cũ ở `~/.codex/skills/nham-nhanh-data` vẫn dùng script gốc nên cũng sẽ lỗi 4 GiB.

05/11 — **Admin đã tách hai nhóm trên production `e2948e2`.** Mặc định funnel/phân phối/khảo sát (gồm activation/retention/chuyển kênh); hành vi từng chế độ/combo/luyện/từng thiết bị chỉ tính khi chọn. Cache/job theo scope, API không chỉ định scope giữ full cũ; công thức/cohort/cờ test giữ nguyên. Heap worker đã tăng 2.048→8.192 MiB trong container 24 GB, full report trước tách hoàn tất 248.246 ms; summary sau tách 79.165 ms lúc 01:08:14 VN, cache1/failure=null. Hai lượt khác thời điểm, không phải benchmark cùng snapshot. [Release, QA và giới hạn](../../outputs/admin-report-diagnosis-2026-11-05/README.md) · [Quyết định](../decisions/2026-11-05-admin-report-memory-and-groups.md).

03/11 — **Tracking chuyển trình duyệt/màn hình chính + link mời1v1 đã production4da3098.** APP_VERSION2026-11-03-tracking-versus-invite-v1; mốc ổn định API23:02:54VN, tách rollout502 trước đó. Field/action P0/P1, ledger server mã băm, room conversion và D1/D7 quan sát; giữ công thức legacy, không backfill. Snapshot QA23:06:48VN/lastReceived23:06:47VN xác nhận dữ liệu mới,0cờtest; visitor/owner/matchQA giữprivate để loại chínhxác, không coi0cờlàkhôngtest. Ledger mới không tự thêm vào analytics export allowlist. [Release/giới hạn](../../outputs/codex-batch-production-2026-11-03/README.md).

## Ước tính volume nếu dùng PostHog free · snapshot 03/11 14:28:19 VN

Đề xuất, chưa chốt. Đơn vị: dòng research_events server nhận, 30 ngày VN 04/10 00:00–03/11 14:28, flags0. Toàn bộ 1.632.051 (>1M free/tháng của PostHog). Tracking plan gọn 17 loại (bỏ heartbeat/library_flow/combo_reach/screen_view…) 548.951; tối thiểu 8 loại 241.429; 12.916 visitor. Spike lan truyền 14/10, 28/10, 03/11 (229.616 dòng trong ngày dở). Free tier/giá theo posthog.com/pricing 03/11; khi vượt free chưa xác minh hành vi. Chưa gắn SDK.

## Sức khỏe sản phẩm · snapshot 02/11 09:40:09 VN

[Funnel/retention/mastery/khảo sát và đề xuất Draft](../../outputs/product-health-2026-11-02/README.md): ZIP full export, hash PASS, flags0. Visitor D1 9,1% (634/6.957), D7 2,3% (87/3.708); finish24h 56,4%. Bậc1 Nước Rút 28,4% owner từng pass. Tương quan không nhân quả; visitor≠người.

## Bảng toàn mẫu ván đầu theo dạng và timing · snapshot31/10 23:14:01 VN

[Bảng giống mẫu ảnh Huy, 34 dạng và phương pháp](../../outputs/all-first-game-question-table-2026-10-31/README.md):5.009thiết bị firststart xuyên5mode đủinput/log,khônglọcdanhhiệu/finish.17dạng≥100/17ítmẫu/31chưacóoutcome. Đúng/sai lần gặp đầu,medianmsđúngđầu>0;22outcomeđúngđầums0/thiếuloạitimingriêng. M4n1.967:55,7%đúng/38,1%sai/median4,0s. Chưagặp/thiếulogkhôngđiền0;SQLfirstcorrect/wrong/everwrongmọidạng+tổngPASS. Flags0/QAmarkerexact0;thiết bị≠người/biểuthứcminhhọa;rawprivate,khôngruntime/deploy.

## Số liệu content “tưởng dễ mà sai” · snapshot31/10 22:53:47 VN

[Mẫu số/cách diễn đạt/provenance](../../outputs/content-easy-question-errors-2026-10-31/README.md): toàn firstgame đủinput/log5.008thiết bị, cộng1chữ sốtừngsai14,0%(693/4.935), cộngcó nhớ31,4%(1.290/4.109), bảngnhân6–9 26,4%(1.188/4.504);trừcómượnsaiđầu20,7%(468/2.265). Nhómdanhhiệu1–9riêng: cộngcó nhớtừngsai46,7%,khônggọiđólàtoànngườimới. SQLmọidạng/rankPASS;flags0/markerQAexact0,thiết bị≠người,biểu thứcchỉminhhọa. Hooklàđềxuấttheoframeworkcontent,khôngbằngchứngreach;khôngđăng/gamewrite/deploy,rawprivate.

## Gộp nhóm danh hiệu Lớp1–9 · snapshot 31/10 22:42:41 VN

[Bảng 17 dạng, timing và mã tái tính](../../outputs/grades1to9-question-outcomes-2026-10-31/README.md): 1.292 thiết bị ở ván đầu (882 Nước Rút, 410 Cháy Não), gộp theo thiết bị, không trung bình tỷ lệ của 9 lớp. Nhân 11 có 366 thiết bị gặp: 36,3% đúng đầu, 55,2% sai, 8,5% bỏ; 223/366 chưa có lượt đúng (60,9%). Trung vị đúng đầu 9,558s (n=133), không phải chuẩn luyện. Flags 0; marker QA không trùng first play. Không suy chưa gặp/thiếu log thành không biết. SQL và rank.ts thật trên 1.292 ván PASS; rank c2e6ebf khớp 25de3eb. Đã xử lý thiếu đĩa bằng nén snapshot tạm cũ, kiểm SHA256 rồi kéo mới thành công. Raw/gzip private; không sửa runtime/deploy.

## Nhóm Lớp9 đúng/sai theo dạng · snapshot 31/10 22:31:07 VN

[Bảng đủ các dạng quan sát, timing và mã](../../outputs/grade9-question-outcomes-2026-10-31/README.md):255thiết bị nhậnLớp9ởfirstgame (171NướcRút/84CháyNão),17mãcóoutcome. Nhân11:129gặp,38,8%đúngđầu/51,2%sai/10,1%bỏ;55,8%chưacólượtđúngtrongván. Trungvịđúngđầu6,609s (n50),khôngthờigiantưduythuần/chuẩnbài luyện. Cộng/cửuchươngcơbảnđúngđầucao;6/255vánchỉoutcomeđúngvẫnLớp9. Khôngsuydanhhiệuthànhbiếthoặckhôngbiết;logkhônglưubiểuthức,chỉvídụdạng. Flags0/thiết bị≠người/mẫuchỉvánđủlog;SQL+actualrank255casePASS. Rawprivate/khôngruntime/deploy.

31/10 — **Tracking màn kết quả web đã live `25de3eb`, mốc ổn định 22:16:44 VN:** APP_VERSION2026-10-31-sprint-result, layout sprint-v1; positionKind/fieldSource/fieldAgeMs/roastId/goalNear/shareUp/titleUp/insightMs, action Khoe/Luyện/Xem lại. [Baseline/định nghĩa/cửa sổ/SQL và tracking proof](../../outputs/sprint-result-production-2026-10-31/README.md). Snapshot trước22:10:52VN,lastreceived22:10:50; conditional first-finish web repeat30m62,46%/24h64,51%,khôngso trực tiếp51%cũ. Loại chuyển bản22:15:02–22:16:44; postQA22:26:57xácnhận1viewQAđủtrường/insight0,5ms,QAmarker chỉprivatetmpđểloại. Flags0khôngcónghĩakhôngtest,kháchtestchưanốicờphânphối;chưacókếtluậnretention/causal.

## Danh hiệu ván đầu · snapshot 31/10 21:28:28 VN

[Phân phối15danh hiệu và mã tái tính](../../outputs/first-game-titles-2026-10-31/README.md): firststart xuyên5mode, không lấy ván hoàn thành sau thay ván đầu;2.334thiết bị đủdữliệu (NướcRút1.541/CháyNão793). Lớp10đôngnhất11,9%,Thủkhoa+11,7%. Có7.470vánđầusaukiểmtralịch sử, khôngsuythiếulog/finishthànhLớp1. Danhhiệutínhtừlog/durationthực bằngrank.ts c2e6ebf,khôngNQ/PB;rawprivate/flags0. SQLfirststart/tổngvà2.629caseactualrankPASS. Bảngphụ firstNướcRút riêng1.836ván là cohortkhác;khônggộp. Khôngruntime/deploy.

## Growth tự nhiên từ 1v1 · snapshot 31/10 16:59:17 VN

[Phân tích và mã tái tính](../../outputs/versus-organic-growth-2026-10-31/README.md): cohort thiết bị mới từ15/10,325/4.401activation24h chơi1v1đầu;18cóhistoryowner cũ,còn307.39ứng viênđấuđốithủcũ≥24h khôngđồngnghĩareferral;102thiếunốitrậnđầu.110cặpđủ168h:70,9%finish≥2,10,9%finishngàykhác.1v1firstD1=25/253,D7=1/115;19ownerứngviênđủ168h khôngfinishvớiđốithủkhác. Có tín hiệu rủ bạn nhưng chưa chứng minh growth tự lan/causal/K;khôngreferraledge,flags0/QA cóthểlẫn. SQLcohort/D1 vàpartitionđốichiếu;khôngđổiruntime/flags/deploy,rawprivate.

## Đúng/sai theo dạng trong ván đầu · snapshot 31/10 16:13:09 VN

[Bảng đủ65 mã và phương pháp](../../outputs/first-game-question-outcomes-2026-10-31/README.md): first start xuyên5chế độ, lịch sử trước schema giữ nguyên;4.976thiết bị có log đủ/100.548lượt xử lý.34dạng cómẫu,31chưa cóoutcome. M4×11 sai ngay lần gặp đầu38,1% (743/1.950), từng sai trong ván51,7% (1.009/1.950); cao nhất trong17dạng≥100thiết bị. Mẫu số là thiết bị cóoutcome dạng, không phải mọi người;flags0,2.452vánthiếuchi tiết. Tách sai/bỏ/hết giờ, không suy “không biết làm” hoặc tốc độ đạt chuẩn. SQL firststart và aggregate mọi dạng PASS;không runtime/deploy,rawDBprivatetmp.

## Journey Nước Rút · snapshot mới 31/10 14:22:59 VN

[Phân tích hành trình và cơ hội triển khai (Draft)](../../outputs/sprint-journey-2026-10-31/README.md): tách cohort thiết bị đủ24h và owner đủ7ngày; restart ván đầu phục hồi75,2%; lỗ lớn là finish nhưng chưa45s, rồi đường kếtquả→luyện→thao tác. First30m vàD1 liên hệ quan sát, không nhân quả; giữcửa sổ trướcD1. Luyện chỉ schema mới từ27/10, sourcePlay chínhxác và côngbốthiếu CTAexposure. Không đổirule/runtime/deploy; tiếp nối phân tích từngbậc bên dưới.

## Các bậc Nước Rút · snapshot mới 31/10/2026

[Đánh giá tổng thể, BXH và thêm bậc (Draft)](../../outputs/sprint-tiers-review-2026-10-31/README.md): snapshot14:13:59VN, nhận event14:13:55VN; chỉv3, ticketserverduynhất và playclient táchriêng,flags0. Bậc1/4đángrà;12ownerchinhphục5,10vẫnchơitiếp; chưa chứng minh lợi ích retention hoặc thiếu bậc gây churn. Bậc2–5chưaởBXHchung; đề xuất bảng từngbậc/version và phân biệt mở/chinhphục, chưa đổi policy/code/deploy. Aggregate và mã tái tính trong cùng thư mục; rawDBprivate.

## Client default-on local — quyết định mới 30/10 19:28 VN

Huy yêu cầu bỏ câu hỏi, thêm legitimate interests vào policy; [quyết định](../decisions/2026-10-30-app-analytics-default-on-local.md), [source/QA](../../outputs/app-analytics-default-on-2026-10-30/README.md). Native local default-on sau hydrate, giữ opt-out; APP_VERSION2026-10-30-internal-analytics-v1. Unknown không đồng nghĩa affirmative consent. Chưa phát hành; không gọi mọi event là consented, không đổi định nghĩa cohort/data lịch sử. Đánh giá căn cứVN/server/SDK/retention vẫn chưa đóng; đây là lựa chọn sản phẩm, không phải ngoại lệ pháp lý đã được xác nhận. Không kéo snapshot người chơi.

## Đánh giá default-on — 30/10 19:18 VN

[Phân tích căn cứ và phương án giữ số liệu](../../outputs/app-data-consent-audit-2026-10-30/default-on-assessment.md): chưa đủ căn cứ mặc định bật toàn bộ raw hành vi gắn visitor/account ởVN. Hướng Draft là dữ liệu chức năng cần thiết +aggregate từ nguồn hợp lệ; không tự tạo quyền thu thêm mọi action. Retention từ account/owner có ván server khác visitor cohort cũ; chưa query coverage. Không sửa runtime hoặc đổi thẻ compact đã chọn, chưa TestFlight.

## Consent — cập nhật 30/10 19:03 VN

Huy đồng ý triển khai local thẻ Home không modal; [preview/source/QA](../../outputs/app-consent-inline-2026-10-30/README.md). Nền dc1fa43 +5file pending, chưa phát hành. Gate client giữ, server/SDK còn theo audit bên dưới. Không coi UI local là policy end-to-end đã triển khai.

## Audit consent — 30/10 18:52 VN

Huy yêu cầu giữ analytics nội bộ, minimum Apple và chưa đưa lên TestFlight. [Audit source, ma trận từng nhóm dữ liệu và Draft giải pháp](../../outputs/app-data-consent-audit-2026-10-30/README.md). Tách dữ liệu cần cho tính năng và analytics bổ sung theo mục đích/căn cứ. Visitor ngẫu nhiên vẫn nối phiên/tài khoản nên không tự thành vô danh. Local dc1fa43 chưa bao phủ log thư viện server, attribution/study joins hay MLKit metrics. Không coi mọi record sau rollout là consented; legacy client vẫn có thể gửi. Không kéo snapshot người chơi trong audit này.

## Implementation consent local trước audit — đang xem xét lại

Huy đã yêu cầu xem xét lại phạm vi và UI từ18:44; implementation dưới đây không còn là quyết định release đã chốt. Native local `dc1fa43`/`codex/app-store-consent-20261030` chỉ gửi action/skills/screen/play analytics sau khi Cho phép, rút consent sẽ dừng và bỏ queue; manual feedback và dữ liệu cần cho chấm/lưu/sync vẫn có chức năng riêng. **Chưa có trong TestFlight21 hoặc production.** Với client áp dụng consent, analytics đại diện cohort opt-in; không suy missing event thành0 hoặc coi mẫu số bằng mọi người/ván server. Web/binary legacy vẫn có thể gửi theo policy trước, nên phải tách phạm vi client/nguồn/cửa sổ rollout, không tự coi mọi event sau ngày release là consented. Không backfill trước consent. [Quyết định](../decisions/2026-10-30-app-analytics-consent-minimum-safety.md), [implementation/QA/phạm vi SDK](../../outputs/app-store-consent-2026-10-30/README.md).

## Conversion các action Threads · 28/10/2026

[Phân tích snapshot 15:33:28 VN và mapping đủ 19 action](../../outputs/threads-conversion-2026-10-28/ANALYSIS.md): thiết bị mới theo visit đầu và lịch sử trước mốc; có nhập số; start/finish cùng play; tách mới/cũ và bài/bio. Sáu mã đã đối chiếu reply/canonical có 6.615 thiết bị mới, 3.926 hoàn thành; không xem đó là người duy nhất hay tổng attribution toàn Threads. Snapshot không có dòng research_flags; không tái dùng cờ test lịch sử. Link thread123 dùng chung reply+bio, các bài CTA bio không tách được CVR riêng. Mốc nhập và lúc link tạo/visit thực có chênh; số trước mốc và thiếu telemetry được công bố riêng. Link quảng bá luyện tập vào sprint; không đồng nhất hoàn thành ván và hoàn thành luyện. Không sửa Sheet/mốc/flags/production. Các hướng growth là đề xuất, chưa phải quyết định sản phẩm.

Trạng thái: quy trình đọc đã có; migration không kéo snapshot người chơi mới.

Nguồn kỹ thuật: game/docs/ANALYTICS_ACCESS.md, PRACTICE_TRACKING.md, SPRINT_MASTERY.md, TOWER.md và VERSUS_AB.md. Dùng skill nham-nhanh-data khi nhận yêu cầu phân tích thực tế.

## Kết nối đã có

Credential riêng vẫn ở checkout cũ:
/Users/danghuy/Documents/Codex/2026-10-16/ti-p-t-c-d-n/work/nham-nhanh/.analytics.local.json

Không cần cấp khóa lại. File đó không được copy, in ra hoặc commit. Từ hub, dùng helper của dự án đã cập nhật 17/11 (đọc cấu hình tại vị trí cũ):

```sh
sh .agents/skills/nham-nhanh-data/pull.sh
```

Helper `.claude/skills/nham-nhanh-data/pull.sh` tương đương. Không dùng script ở một checkout `game/` cũ như thể nó đã có bản sửa mới. Source bản sửa: nhánh `codex/analytics-jobs-20261117`, commit `07c0487`, [tài liệu giao thức](../../work/versus-production-20261114/docs/ANALYTICS_ACCESS.md). Backend mới chưa phát hành thì client vẫn fallback API cũ và có thể gặp cutoff 120 giây.

Chỉ chạy khi có yêu cầu phân tích. Đọc SQLite mode=ro, kiểm tra analytics_manifest/schema, công bố snapshotAt và lastReceivedAt theo giờ VN. Nếu tải lỗi, phân biệt rõ dữ liệu cũ; không gọi lịch sử là số hiện tại.

## Các định nghĩa chung

| Khái niệm | Cách đọc |
| --- | --- |
| Thiết bị/browser/bản cài | Đơn vị quan sát, không đồng nghĩa một người |
| Tài khoản | user_id khi xác thực; cùng người có thể chơi khách ở nơi khác |
| Bắt đầu/thao tác/hoàn thành | Các bước khác nhau; có log input chưa đồng nghĩa kết quả server |
| Play và ticket | Ticket có thể được dùng bởi nhiều play; không gán completion ticket cho mọi play |
| Chơi tiếp trong phiên | Ví dụ 30s theo đúng báo cáo; khác retention |
| D1/D7/D30 | Từ 26/11 ([quyết định](../decisions/2026-11-26-retention-active-definition.md)): "có chơi" = `first_input` bất kỳ chế độ game **hoặc** `hoc_hanh_start`, khớp DAU; người mới = ngày VN có chơi đầu tiên; Dk = có chơi đúng ngày D0+k, chờ hết ngày; chưa đủ ngày không là thất bại. Báo cáo trước 26/11 neo `first_input` |
| A/B 1v1 | Đơn vị cặp; tính cả cặp 0 trận, đủ 168h và kế hoạch main đã khóa |
| Leo Tháp trước/sau | Quan sát có thay đổi nguồn/cohort/version; không tự gọi A/B thắng |

Áp research_flags hiện hành; giữ lịch sử trước cửa sổ khi xác định người mới. Thiếu telemetry trước schema không điền 0; thiếu finish không tự kết luận bỏ game.

## Web và app

Theo đối chiếu của chat phát hành: cùng backend/database; đăng nhập có thể nối qua user_id, nhưng visitor web và native riêng. Có dấu browser=native, chưa xác minh nền tảng/build taxonomy đầy đủ. Báo cáo nhiều nơi vẫn tính theo thiết bị. Tiến trình luyện chi tiết có phần local; đồng bộ tài khoản không đồng nghĩa toàn bộ session/progress đã đồng bộ.

## Dữ liệu lịch sử cần đọc đúng

Chat growth ghi snapshot 11:26 VN 22/10 có 5.361 thiết bị sau loại 16 nguồn test. Chat Railway ghi snapshot 23:09 cùng ngày có 3.046 thiết bị hoàn thành ≥1 ván, 20.912 completion và nêu không có cờ test để loại thêm.

Hai kết quả khác mẫu số, thời điểm và cách lọc; không dùng để tính funnel xuyên snapshot hoặc khẳng định cờ test đã biến mất. Cần truy vấn mới trên một snapshot và xác nhận schema/bộ lọc nếu phân tích.

Raw SQLite, ID và free text vẫn riêng tư; chỉ đưa aggregate/định nghĩa cần dùng vào tài liệu chung. Danh bạ/phản hồi phỏng vấn nằm ở nguồn private được inventory đánh dấu.

## Thư viện luyện mới · phase 1 · 27/10

**Đã deploy production51577a9** sau khi Huy xác nhận pushmain/deploytracking. [Release/liveQA17:05:25VN](../../outputs/practice-library-tracking-2026-10-27/RELEASE.md) xác nhận Vercel/RailwaySUCCESS, exactbundle/admin/healthPASS; chặn ban đầu đã giải quyết. [Bàn giao](../../outputs/practice-library-tracking-2026-10-27/README.md), [định nghĩa/schema](../../work/practice-library-tracking-20261027/docs/PRACTICE_LIBRARY_TRACKING_2026_10_27.md). Sự kiện `library_flow`/`practice-library-measure-v1`, bảng authoritative `training_library_events`, báo cáo `engagement.library`; giữ riêng `practice` cũ. Timing active60s/visible/elapsed và phase, depth/ngày luyện/D1D7 đủ cửa sổ. Không backfill lịch sử, không đồng nhất thiết bị với người, không lấy completion cũ làm kết quả thi hiện tại. Không kéo snapshot player mới trong công việc instrumentation này.

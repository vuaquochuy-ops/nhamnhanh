# Đấu hạng — server + web staging, 16/11/2026

**Cập nhật 16/11 14:53 VN: đợt 1.1 đã deploy staging `0a3413e`, 175/175 suite + QA live qua.** [Bàn giao mới: 7 rổ đề, queue ngắn, Phong độ, mô phỏng và giới hạn](../ranked-versus-update-2026-11-16/README.md). Phần dưới là bằng chứng đợt 1 tại `95084b3`.

## Trạng thái

Đã implement và push **server + web**, đúng phạm vi yêu cầu hiện tại của Huy và [PROMPT](../ranked-versus-mockup-2026-11-15/PROMPT.md). Railway staging đã báo SUCCESS cho `95084b3`; QA HTTP/WS và giao diện trực tiếp đã qua các ca dưới đây (chốt khoảng 02:25 VN). [Mở staging](https://staging.nhamnhanh.com) → Đấu hạng. Production/main vẫn `4c970687aca561257cc044234c1ba6e80ec83b66`; không build/upload native, TestFlight hoặc App Review.

| Vai trò | Nhánh / HEAD | Nền |
| --- | --- | --- |
| Nguồn tính năng | `codex/ranked-versus-20261116` / `77f503f` (đã push) | origin/main `4c97068` |
| Port staging | `codex/ranked-versus-staging-20261116` / `95084b3` (đã push) | origin/codex/practice-staging-20261022 `d352d6f` |
| Nhánh chạy staging | `codex/practice-staging-20261022` / `95084b3` (push fast-forward) | Giữ config staging, backend/DB riêng |

Worktree nguồn: `/Users/danghuy/.codex/worktrees/ranked-versus-20261116/game`; port: `/Users/danghuy/.codex/worktrees/ranked-versus-staging-20261116/game`. Không gộp nhánh admin 502 `4389ed1`, không merge toàn main/staging. `railway.json`, `server/Dockerfile.staging`, `vercel.json` không đổi so với nền staging. Source có artifact export local untracked `dist`/`dist-ranked`, không đưa vào commit.

[Railway staging deployment](https://railway.com/project/f073a444-de24-4a9f-94c2-767a78998a37/service/d5fd6add-332e-4b14-820c-c730121a0581?id=f6f5c85b-d7b8-40d6-81ec-7864a6d1653e&environmentId=21495f15-dac7-418e-b4cf-dd67181500ce). Có 502 khi rollout, sau đó `/health` trả environment=staging, DB ready+writable, error=null. Không gọi zero-downtime. Chốt 02:25:31 VN: DB ready+writable/error=null; bundle live khớp từng byte với export staging cuối, SHA-256 `4598fced…e6f46fd`. [Bằng chứng deploy](deploy-evidence.json).

## Đã làm

- Glicko-2 mỗi trận, RD/inactivity, nguồn điểm NQ server, ba trận xếp lớp, 18 bậc và đệm xuống lớp 15 điểm; cấu hình dùng chung. Bảng tài khoản từ 5 trận, hoạt động trong 14 ngày, top 10 cho Thiên tài.
- Queue hai phía, tránh cùng danh tính/thiết bị và cặp lặp; khóa hủy; fallback Máy 25–35 giây. Cùng seed + thang đề `vs6-tier`, server chấm authoritative; mời bạn vẫn vs6 và rematch không tính hạng.
- Bảng mới rating/match/answer, nhận lịch sử khách đúng một lần, đổi winner identity khi claim, ẩn danh lúc xóa tài khoản. Hồ sơ/lịch sử/chi tiết chỉ của mình; không đưa số đã gõ vào tracking/ranked_answers. Số đã gõ dùng cho màn xem lại riêng của chủ trận.
- Bot chạy trên server theo aggregate, p2 floor, phong độ, chậm sau sai/đầu trận, giới hạn ván hoàn hảo, persona cố định, tránh tên thật hiện có và Máy đã gặp trong 7 ngày. Làm mới từ trận người–người tối đa một lần/ngày; hiệu chỉnh nhẹ tốc độ từ kết quả người–Máy có giới hạn. Cờ bot và báo cáo admin tách riêng.
- Sảnh, queue, tìm thấy, kết quả, ba trận xếp lớp, lên/xuống lớp, xem câu sai/chậm/bỏ và đường Luyện tới bài tự do tương ứng; lịch sử, các bậc, bảng Ngôi đền và chuyển tab. Không dùng log cá nhân để chọn đường luyện tự do.
- Kế thừa mockup đã duyệt: con dấu + 18 cảnh SVG phone/wide, cảnh desktop trải ngang, bảng không dùng cảnh, các trạng thái đóng dấu, thanh điểm đổi, reduced-motion hook. Web dùng chung React Native; chưa port vào checkout native riêng. Việt/Anh có bản dịch nháp; staging dùng catalog riêng đúng hợp đồng ID.

## Kiểm thử và bằng chứng

- TypeScript app/server, export web cuối với `EXPO_PUBLIC_APP_ENV=staging`: PASS.
- Full suite staging tại `4088798`: **174/175 PASS**; còn `test:copy` do ID catalog port sai namespace. Sửa thành ID staging hợp lệ ở `95084b3`, chạy lại copy PASS (2059 copy keys, 0 untranslated; 55 declared + 4263 imported messages). Vì có sửa cuối nhỏ, đây là bằng chứng tổng hợp, không phải một lần full-suite đóng băng ở SHA cuối đạt 175/175.
- Sau hai sửa điều hướng và claim: ranked unit, ranked HTTP/WS, TypeScript, copy và **1256 render màn VI/EN ở 320/390/820/1440** PASS. Đã kiểm packaging server với Docker COPY, import và khởi động FS tối thiểu; không đóng gói SQLite/tape replay.
- Ranked net local: hai client thật qua WebSocket; hủy trước countdown giữ wait age, cùng seed/ladder, finish + disconnect tính điểm, chi tiết owner-only, Máy thật xuất hiện khoảng 30 giây, bot flag/board exclusion, thách lại phòng vs6 không hạng; đóng ranked socket loại resume token cũ.
- Browser IAB cục bộ: desktop 1440 và phone 390; queue 28 giây, chơi đúng/sai/bỏ, hộp rời trận, thua, câu đã làm và CTA phía dưới, xếp lớp xong + Tiếp tục. Có một ảnh xếp lớp được dựng lại bằng hai khách tổng hợp trên DB QA cục bộ để kiểm chữ trên cảnh ban ngày. Không dùng ảnh này làm dữ liệu sản phẩm.
- Reviewer riêng đã kiểm bốn lỗi cuối (focus/session/contrast/chuyển huy hiệu–thanh điểm) và kết luận ship trong phạm vi đó. Đã sửa chồng cột trên mobile; focus nút giữ qua tick một giây. Detector thiết kế chạy một lần, trả `[]`.

[Chi tiết thiết kế và giới hạn](design-evidence.md). Các ảnh là viewport của ScrollView, không giả định ảnh fullPage chứa toàn nội dung cuộn.

![Sảnh bản staging](images/staging-desktop-hub.jpg)

[Đầu kết quả mobile](images/mobile-result-top.jpg) · [CTA + xem câu](images/mobile-result-actions.jpg) · [Rời trận](images/mobile-forfeit.jpg) · [Queue 28 giây](images/mobile-queue-or-game.jpg) · [Xếp lớp xong](images/mobile-placement-reveal.jpg)

## QA trực tiếp staging

Khách tổng hợp được ghi vào danh sách QA private để loại khỏi analytics. Script chạy từ máy local, chỉ gọi staging; không in cookie/token hoặc raw record vào báo cáo.

| Ca live | Kết quả |
| --- | --- |
| Đóng ranked socket, thử resume token cũ | Không nhận lại ghế cũ |
| Hai khách tìm nhau, hủy trước countdown rồi tìm lại | Giữ tuổi hàng chờ; ghép cùng seed/ladder |
| Hoàn tất 20 câu, điểm thắng/thua | Có kết quả/hist và delta đúng dấu |
| Xem chi tiết trận bằng chủ / khách chưa xác thực / khách khác | Chủ xem được; 401 / 404 cho hai trường hợp còn lại |
| Cả hai thách lại | Cùng phòng vs6, không đấu hạng |
| Rời khi countdown đã bắt đầu | Thua có tính hạng, đối thủ thắng |
| Một khách chờ Máy | Fallback **32.900 ms**, cờ bot và rated được lưu; không có bot trên bảng |
| Browser staging | Home → sảnh; bảng Đấu hạng → Nước Rút → Đấu hạng; sảnh 390×844 và 1280×720 hiển thị đúng các vùng đã xem |

Đã reset viewport tạm và để sẵn sảnh staging cho Huy. Không xem các hồ sơ/chi tiết riêng của người khác. Bảng cũ chỉ được mở để xác nhận tab điều hướng.

![Sảnh staging điện thoại](images/staging-mobile-hub.jpg)

## Dữ liệu Máy và mô phỏng

Snapshot dùng: **13/11/2026 14:40:51.319 giờ VN**, nhận cuối **14:40:49.417 VN**. Đơn vị hồ sơ: quan sát câu trả lời đã dedup theo play/question; 95 ô dải điểm 50 × bucket d, ưu tiên 1v1 rồi bổ sung solo/gộp dải lân cận khi ít. Áp cờ test và 197 identity QA private. Chỉ commit aggregate; không commit SQLite, tên người thật, tape hoặc credential.

Đã thử kéo mới: lần đầu vướng disk guard; sau khi Huy cho phép đã nén và so SHA-256/size toàn bộ stream giải nén trước khi xóa bản gốc. Giữ backup **`work/analytics/before-ranked-20261116.sqlite.gz`** (872.604.376 byte; raw 5.874.712.576 byte). Giải phóng đủ >14 GiB trống. Sau đó export read-only Railway vẫn báo bận: một lần ban đầu và ba lần retry có chờ, đến ~02:13 VN 16/11. **Không có snapshot mới; `latest.sqlite` hiện không còn raw, backup gzip vẫn giữ đầy đủ.** Có thể khôi phục raw từ gzip khi cần, sau khi kiểm dung lượng. Không tự sửa/deploy production để gỡ export.

Mô phỏng cùng dải: **7.996 trận giả lập** trên 10 dải có từ 10 tape; tái sử dụng tape người thật theo thời gian và outcome, seed tái lập, gồm trễ đầu trận/p2/giới hạn ván hoàn hảo. Dùng cùng tape để hiệu chỉnh factor rồi đo lại: **đây là calibration, chưa phải tập kiểm định độc lập**. Tỉ lệ thắng Máy cùng dải 48,2–51,1%.

| Dải | Tape nguồn | Trận cùng dải | Máy thắng | Thời lượng p10 / p50 / p90 (s) |
| --- | ---: | ---: | ---: | ---: |
| 1350 | 15 | 800 | 50.5% | 75.1 / 101.1 / 129.1 |
| 1400 | 16 | 800 | 49.0% | 70.2 / 87.2 / 108.7 |
| 1450 | 29 | 800 | 48.2% | 64.7 / 81.9 / 101.8 |
| 1500 | 20 | 796 | 51.1% | 58.1 / 75.3 / 97.3 |
| 1550 | 59 | 800 | 50.5% | 54.1 / 72.0 / 91.9 |
| 1600 | 44 | 800 | 49.6% | 56.5 / 74.1 / 93.0 |
| 1650 | 34 | 800 | 49.5% | 53.9 / 67.8 / 83.3 |
| 1700 | 51 | 800 | 50.9% | 44.6 / 56.9 / 68.8 |
| 1750 | 53 | 800 | 50.4% | 42.1 / 53.8 / 68.0 |
| 1850 | 10 | 800 | 49.9% | 35.1 / 45.4 / 57.0 |

[Bảng aggregate đầy đủ](bot-simulation.json) có cả đối chiếu khác dải. Thời lượng chưa đồng nhất mốc 69s/47–96s ở mọi dải; dải thấp lâu hơn. Xu hướng khác dải chưa đạt đồng đều (đặc biệt dữ liệu thưa và dải thay mức đề), không coi là nghiệm thu. Replay chưa tái ước lượng thời gian/outcome người khi câu hỏi đổi độ khó, nên không chứng minh công bằng chéo dải. Hai đầu thiếu tape không có bằng chứng riêng. Cần hiệu chỉnh lại bằng dữ liệu Đấu hạng staging/real khi có đủ mẫu trước production.

[4.337 tên tổng hợp để Huy xem](bot-names-review.txt), từ 12.000 persona, **Draft — cần Huy duyệt trước production**. Runtime vẫn lọc trùng, giữ tên/avatar/phong cách của persona. `name-style.ts` là lệnh read-only chỉ xuất tỷ lệ; snapshot cục bộ không có trường tên nên tỷ lệ thật hiện `null`, chưa giả định đã đo.

## Điểm tiếp tục / rollback

Trước production: Huy duyệt tên Máy và EN; lấy snapshot mới khi export hết bận, đo tỷ lệ kiểu tên bằng truy vấn chỉ đọc; kiểm định bot độc lập/các dải thưa và thứ tự mạnh yếu; thử Safari/Android, máy thật, âm thanh/rung và timing lên–xuống lớp/reduced motion. Ảnh tĩnh không chứng minh timing hoặc hiệu năng.

Rollback staging bằng redeploy deployment cũ hoặc revert chuỗi commit port trên nhánh staging (review trước), giữ bảng mới để tránh mất lịch sử. Không reset/force-push và không xóa dữ liệu. Native/production cần lệnh riêng của Huy. Tài liệu hub của các chat khác được giữ nguyên; báo cáo này không mang theo raw QA IDs.

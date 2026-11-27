# Đấu hạng — cập nhật 1.1, 16/11/2026

Đã deploy server + web **staging `0a3413e`**, Railway SUCCESS; health/DB/bundle và QA live đã qua. Mốc xác minh bundle 16/11/2026 **14:48:38 VN**, QA protocol sau đó qua. **Chưa production/native**. Nguồn `codex/ranked-versus-update-20261116` / `f1f41e8`, từ `77f503f`; port riêng `codex/ranked-versus-update-staging-20261116` / `0a3413e`, từ staging `95084b3`. Hai nhánh nguồn/port đã push; nhánh chạy `codex/practice-staging-20261022` đã fast-forward từ `95084b3` tới `0a3413e`. Main/production vẫn `4c97068`; native không đổi.

## Phạm vi đã implement

- Ruleset `vs6-pool`, cấu hình bất biến `ranked-pools-1`: đúng 7 rổ ở thiết kế §2.1, lấy bậc người điểm thấp hơn; trận Máy lấy bậc người chơi. Hai phía cùng chuỗi câu theo seed, độc lập đúng/sai/bỏ, không leo độ khó. Ba câu đầu khởi động; 6/20 câu đầu khởi động; các câu thêm sau 20 lấy phần chính. Đây là cách giữ nguyên luật vs6: câu phạt tăng số câu đúng cần đạt, không chèn một luồng câu riêng làm lệch câu thứ k hai bên. Chống lặp toàn trận bằng questionKey. Không thêm dạng ngoài bảng; trần d 4,2.
- Lưu seed + mã/phiên bản rổ trong ranked_matches; truyền cùng ref cho prediction server/client. Giữ engine/replay vs6-tier và vs6; không thay phòng mời bạn. **Bản cũ chưa lưu seed:** migration giữ null cho seed của lịch sử đã có, không bịa seed; vẫn xem lại nội dung đáp án đã lưu. Replay engine cũ với seed đã biết vẫn qua.
- Queue: bốc mốc 10–15 giây khi trống, 15–25 giây khi có người; giữ tuổi chờ khi hủy trước countdown; tick ưu tiên người thật trước Máy.
- Hồ sơ: 10 kết quả sau xếp lớp, cũ trái/mới phải; chuỗi hiện tại và đỉnh điểm/bậc sau xếp lớp (giữ bậc đã thực sự đạt, kể cả điều kiện top 10). Migration backfill từ lịch sử rated, không xóa dữ liệu.
- Sảnh: thẻ Phong độ có vòng thắng, T/B (H khi hòa), ba ô xếp lớp; ba phần ngang desktop và vòng trái/nội dung phải điện thoại; thẻ tới bậc kế có con dấu/thanh/điểm còn; CTA vàng, các khối có nền thẻ. Thẻ lối vào compact giảm cỡ chữ/huy hiệu. Ba mục điều hướng chính desktop; tài khoản là control riêng.
- Âm thanh: tránh rung kép từ hook 1v1; xếp lớp xong phát win ngay cả khi trận cuối thua; xuống lớp lose volume 0,6; stamp/rung/levelup giữ mốc đã duyệt và tùy chọn hiện có. Câu trở lại Thiên tài có điều kiện vào top 10.
- Máy dùng dải 50 × dạng câu: ưu tiên 1v1 cùng dải, thiếu thì bổ sung solo rồi gộp dải cạnh; sàn p2 và phong độ/khựng/giới hạn ván hoàn hảo giữ nguyên. Maintenance chỉ học trận người–người ruleset mới, namespace hiệu chỉnh riêng, không lấy lại hệ số vs6-tier.
- Lệnh chỉ đọc sau hai tuần: từ server/, `node --import tsx ranked/pool-report.ts /absolute/snapshot.sqlite`. Mở DatabaseSync readOnly, chỉ trận rated người–người vs6-pool, loại research_flags, xuất aggregate theo rổ × dải 50 × dạng: n, tỷ lệ đúng/bỏ, thời gian đúng p10/p50/p90. Không xuất chủ trận hay đáp án. Lệnh chạy trên DB nguồn/backup có các bảng ranked (mở chỉ đọc); export analytics hiện tại chưa đưa các bảng ranked vào allowlist, nên không dùng bản pull cũ để chạy lệnh này.

## Kiểm thử

- Source: full suite 174/175, test:training-net thiếu đường dẫn dist nên static request không nhận noindex; đã trỏ dist local tới artifact export và chạy lại PASS. Không sửa logic test để bỏ assertion. Ranked unit + HTTP/WS cuối, TS app/server, export staging env và copy 2.361 key/0 thiếu qua.
- HTTP/WS isolated: hai khách cùng seed/ref rổ; 20 câu kết thúc đúng điểm; owner-only; thách lại vs6; khách khác không xem chi tiết; người thật vào giây thứ 8 được ghép trước Máy; forfeit sau countdown; Máy 11.982 ms ở lượt cuối, bot flag và loại khỏi bảng.
- Detector Impeccable một lần sau UI: `[]`. VI/EN copy staging: 2.080 key, 0 thiếu; 55 declared + 4.291 imported hợp lệ. Catalog nguồn và staging khác cấu trúc, đã port 28 chuỗi vào `game.<16 hex>`; không mang file en.json cũ vào staging.
- Full suite staging **175/175 PASS** trên `0a3413e`; live staging PASS, Máy sau **14.361 ms**, hai khách cùng seed/ref, thắng/thua/forfeit, privacy, rematch vs6 và bot exclusion. Khách QA protocol đã ghi private để loại khỏi analytics. Lệnh pool-report đã chạy trên 3 quan sát tổng hợp QA và hash DB trước/sau không đổi.

## So sánh giao diện

Ảnh implementation là game thật với **DB QA local riêng và dữ liệu tổng hợp**, không dùng record người chơi. 390×844, 1440×1100; cùng trạng thái Lớp 10 (1625), Cử nhân (1755), đang xếp lớp 1/3. Mockup chụp từ bản sao render-only: giữ markup/style/logic gốc, đặt state ban đầu, bỏ panel/frame để dùng đúng viewport; file nguồn prototype.html không đổi. Ảnh ghép: **trái mockup, phải implementation**; desktop thu đều 1/2 trong ảnh ghép, ảnh gốc vẫn đúng 1440.

| Trạng thái | Điện thoại | Desktop |
| --- | --- | --- |
| Lớp 10 | [So sánh](images/compare-class10-390.jpg) | [So sánh](images/compare-class10-1440.jpg) |
| Cử nhân | [So sánh](images/compare-graduate-390.jpg) | [So sánh](images/compare-graduate-1440.jpg) |
| Xếp lớp | [So sánh](images/compare-placement-390.jpg) | [So sánh](images/compare-placement-1440.jpg) |

Còn khác có chủ đích/kế thừa: game khách cần ô tên trước tìm trận; mockup dùng tên có sẵn và thẻ nhắc đăng ký; CTA điện thoại hiện trong nội dung, mockup ghim đáy; lịch sử game là từng trận tương tác với thời điểm thật, mockup điện thoại là dãy chip; bảng thật trống không chép top giả; game dùng Georgia thay Lora, giữ đầy đủ dấu đã kiểm trên các màn; màu/spacing/scale hero và navigation không trùng pixel. Thẻ tới bậc kế dùng **con dấu hiện tại** theo PROMPT bổ sung dù mẫu hiện con dấu kế. Không gọi đây là nghiệm thu khớp hoàn toàn mockup hay QA máy thật.

## Checklist rà đợt 1

| Mục | Có / giới hạn |
| --- | --- |
| Đấu hạng ở entry, sảnh, bảng, vòng con dấu | Có; lịch sử văn bản chỉ nằm trong tài liệu, không UI mới |
| Đối đầu ở web / nút quay lại / title | Có; native checkout riêng chưa port/build/QA |
| Home web phone có tiêu đề Đối đầu, thẻ compact | Có |
| Desktop có Chơi · Đối đầu · Ngôi đền | Có; tài khoản và âm thanh là control riêng ngoài nhóm nav chính |
| Modal lên lớp / xếp lớp, xuống lớp chỉ đổi đầu màn | Có trong code đợt 1, đã rà giữ nguyên; câu Thiên tài đúng điều kiện top 10 |
| Âm thanh + rung theo bảng | Đã sửa các thiếu trên; code/timing kiểm tra, chưa xác minh độ trễ âm/rung trên Safari/Android/máy thật |

## Dữ liệu Máy và giới hạn

Đã gọi pull skill mới trong lượt này. Lần có mạng ngoài sandbox vẫn trả **máy chủ đang bận xuất dữ liệu**. Dùng snapshot **13/11/2026 14:40:51.319 VN**, nhận cuối **14:40:49.417 VN** từ backup gzip giữ nguyên. Raw được khôi phục từ gzip cho lượt sinh aggregate, đọc read-only rồi dọn chính bản raw tạm do lượt này tạo; backup gzip giữ nguyên. Loại cờ test + danh sách QA private (202 định danh), chỉ commit aggregate. 646 ô gồm 95 ô bucket cũ và 551 ô dải × dạng. Tên Máy và EN vẫn Draft chờ Huy trước production.

Mô phỏng conditional bootstrap theo **đúng dạng câu của rổ mới**. SHA256(play) mod 5 tách play kiểm định, không đưa vào hồ sơ theo dạng, hệ số tốc độ hay perfect-game cap; hiệu chỉnh factor trên tập calibration rồi đo trên holdout. Nguồn 1v1 và Cháy Não/Nước Rút; ô thưa gộp gần để có ≥80 quan sát, có đếm tỷ lệ mượn trong JSON. Không phải phát lại nguyên thứ tự tape khi đề lịch sử khác rổ, không phải kiểm định live hay tách độc lập theo người. Không chỉnh factor theo kết quả holdout để ép tỷ lệ đạt.

**10.800 trận mô phỏng holdout, 18 dải; không đạt mục tiêu 45–55% ở nhiều dải**, trung vị 91–122 giây thay vì ~70 giây. Đây là giới hạn thật cần giải quyết trước production bằng snapshot mới/dữ liệu Đấu hạng đúng rổ và kiểm định độc lập. Không thay rổ Huy duyệt hoặc tăng tốc người giả để che kết quả. [JSON đầy đủ](bot-simulation.json).

| Dải 50 | Rổ | Play calibration/holdout | Trận holdout | Máy thắng | p10 / p50 / p90 (s) |
| --- | --- | ---: | ---: | ---: | --- |
| 1100 | Lớp 1–3 | 50/10 | 600 | 30.3% | 75.2 / 95.1 / 117.9 |
| 1200 | Lớp 1–3 | 115/25 | 600 | 38.0% | 75.8 / 95.6 / 118.4 |
| 1250 | Lớp 1–3 | 97/23 | 600 | 36.5% | 73.6 / 91.7 / 110.1 |
| 1300 | Lớp 4–6 | 125/43 | 600 | 47.8% | 81.3 / 104.8 / 128.7 |
| 1350 | Lớp 4–6 | 432/98 | 600 | 44.2% | 77.5 / 98.1 / 118.3 |
| 1400 | Lớp 4–6 | 751/197 | 600 | 58.5% | 74.0 / 93.0 / 112.7 |
| 1450 | Lớp 7–8 | 1697/445 | 600 | 61.0% | 87.3 / 112.8 / 137.6 |
| 1500 | Lớp 7–8 | 2143/506 | 600 | 48.7% | 85.1 / 107.7 / 128.7 |
| 1550 | Lớp 9–10 | 2614/600 | 600 | 50.2% | 96.1 / 121.3 / 146.5 |
| 1600 | Lớp 9–10 | 4813/1272 | 600 | 48.7% | 91.4 / 115.7 / 138.6 |
| 1650 | Lớp 11–12 | 3163/741 | 600 | 57.0% | 92.6 / 119.9 / 140.7 |
| 1700 | Lớp 11–12 | 2385/628 | 600 | 44.3% | 93.4 / 116.2 / 140.8 |
| 1750 | Đại học | 2380/580 | 600 | 54.8% | 95.3 / 121.6 / 145.9 |
| 1800 | Đại học | 1009/258 | 600 | 72.2% | 77.9 / 107.8 / 130.5 |
| 1850 | Học hàm + Thiên tài | 1100/277 | 600 | 55.7% | 95.6 / 119.6 / 144.6 |
| 1900 | Học hàm + Thiên tài | 676/171 | 600 | 55.0% | 87.5 / 109.4 / 131.0 |
| 1950 | Học hàm + Thiên tài | 237/69 | 600 | 68.7% | 70.7 / 95.2 / 116.4 |
| 2000 | Học hàm + Thiên tài | 1124/293 | 600 | 68.0% | 69.3 / 91.1 / 111.9 |

## Phát hành và điểm tiếp tục

Đã giữ nguyên railway.json, server/Dockerfile.staging, vercel.json so với `95084b3`. Railway [deployment `528cc282`](https://railway.com/project/f073a444-de24-4a9f-94c2-767a78998a37/service/d5fd6add-332e-4b14-820c-c730121a0581?environmentId=21495f15-dac7-418e-b4cf-dd67181500ce&id=528cc282-0eff-4dd0-8204-1bcf3bd93fe2) SUCCESS; `/health` environment=staging, DB ready/writable/error=null; bundle live khớp SHA-256 `b8c5c4ac…a70c56e` với export local. [Bằng chứng](deploy-evidence.json). [Mở staging](https://staging.nhamnhanh.com) → Đấu hạng. Browser IAB live 390/1440: sảnh có thẻ Phong độ/CTA vàng, không tràn ngang (390=scrollWidth), console error rỗng. [Ảnh staging 390](images/staging-hub-390.jpg) · [Ảnh 1440](images/staging-hub-1440.jpg). Không main/production/native/TestFlight/App Review. Giữ nhánh/checkout của chat cũ.

Trước production: snapshot mới; kiểm định Máy theo rổ và các dải thưa, giải quyết tỷ lệ thắng/thời lượng chưa đạt; Huy duyệt tên Máy + EN; thử Safari iPhone, Android Chrome, máy thật, âm/rung/reduced motion. Rollback staging bằng revert commit port hoặc redeploy deployment cũ đã kiểm tra, giữ bảng/record mới; không reset/force-push/xóa lịch sử.

Giới hạn QA: IAB theo viewport là browser emulation; chưa Safari iPhone/Android Chrome, máy thật, rung/độ trễ âm hoặc bật reduced-motion tương tác. Không dùng ảnh tĩnh chứng minh timing. UI còn các khác biệt đã liệt kê ở bảng so sánh.

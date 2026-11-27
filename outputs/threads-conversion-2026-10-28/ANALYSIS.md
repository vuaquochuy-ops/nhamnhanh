# Conversion Threads · snapshot 28/10/2026

Snapshot **2026-10-28T15:33:28+07:00**; event server nhận mới nhất **2026-10-28T15:33:28+07:00**. Đã đọc 19 action, dòng 3–21 của Google Sheet.

Nguồn: [bảng action của Huy](https://docs.google.com/spreadsheets/d/1pZ_JOkYqRW249bZYrwmpCnM6pMwbY9EwRBbYq0OO-50/edit?gid=0#gid=0), snapshot analytics chỉ đọc, research_links (post_url/note/distributed_at/created), research_events và events lịch sử. Các mã chính đã đối chiếu reply công khai của bài trên Threads vào khoảng 15:34–15:40 VN. Không sửa Google Sheet hay metadata production.

## Định nghĩa và giới hạn

- Đơn vị là **thiết bị/browser/bản cài được nhận diện bằng visitor**, không phải người duy nhất. Thiết bị mới = chưa xuất hiện trong cả lịch sử research_events lẫn events trước lúc đến; nguồn là mã ở visit đầu tiên. Không cộng khách và tài khoản thành hai người.
- Dùng mốc distribute đã lưu; nếu trống, dùng created và ghi rõ. Giữ số trước mốc riêng. Nguồn first-touch gán nhóm thiết bị, không chứng minh bài là nguyên nhân duy nhất. Link có thể được forward hoặc dùng lại ở bio.
- Có chơi = có first_input. Start được báo riêng vì mở màn chơi có thể tự start. Hoàn thành ≥1 ván = có start và finish cùng (visitor, play), đúng thứ tự và sau mốc nguồn. Không nối kết quả ticket chung vào nhiều play. Hoàn thành là kết thúc ván, không đồng nghĩa thắng, pass hay đạt điểm tối thiểu.
- Hành vi được đọc đến snapshot, không giới hạn trong ngày đăng. Các nguồn cũ có nhiều ngày theo dõi hơn. Bài trang chưa đủ 24 giờ; không xem thiết bị mới chưa finish là bỏ game. Bảng chính là toàn thời gian đã quan sát, không phải CVR sau 24h.
- Snapshot có **0 dòng research_flags**, nên không có thiết bị bị loại theo cờ test hiện hành. Không khẳng định mọi thiết bị là người thật và không tái dùng danh sách loại test từ snapshot cũ. Các link test/test1 không thuộc các hàng action đo được bên dưới.
- first_input mới có từ 9/10 20:07 VN; nguồn thread có người hoàn thành trước khi có phép đo nhập số, do đó finish có thể lớn hơn input. Không so tỷ lệ nhập số thời kỳ 8/10 trực tiếp với bài mới.
- View lấy từ sheet, có số k được làm tròn và không ghi thời điểm chụp. Bài 13/10 thiếu view trong sheet, trang công khai hiện 42,4k. Tỷ số thiết bị/view chỉ là tham khảo giữa hai hệ đo; không phải CVR người xem duy nhất. Profile visit và yêu cầu redirect không phải unique click.

## Kết quả cho sáu action có mã đã đối chiếu

Bảng là nhóm **thiết bị mới của link**, sau mốc đọc. Riêng thread123 dùng cả reply và bio nên không coi 4.372 là số riêng của bài 13/10.

| Action | Mã | Thiết bị mới | Có nhập số | Start | Hoàn thành ≥1 ván | CVR mới → hoàn thành |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 13/10 · Giới thiệu game | thread123 | 4,372 | 3,001 | 3,079 | 2,560 | 58.6% |
| 8/10 · Giới thiệu game theo topic OSAD | thread | 95 | 30 | 49 | 44 | 46.3% |
| 15/10 · Khoe 2.000 người chơi | thread1510 | 23 | 11 | 16 | 10 | 43.5% |
| 27/10 00:00 · Giới thiệu luyện tập | thread2710 | 556 | 408 | 498 | 332 | 59.7% |
| 24/10 · Giới thiệu game ở account mới | thread2410 | 41 | 25 | 36 | 21 | 51.2% |
| 27/10 · Trải lòng thối não, chơi được lớp 6 | trang | 1,528 | 1,205 | 1,349 | 959 | 62.8% |

Sáu cohort first-touch trên không trùng thiết bị. Tổng 6.615 thiết bị mới, 4.680 có log nhập số, 3.926 hoàn thành; tổng này chỉ cho sáu mã, không phải toàn bộ người đến từ Threads.

## Người mới và người quay lại

Thiết bị mở link có thể đã đến từ nguồn khác. Bảng sau gồm cả mới/cũ; input/finish được tính sau lần mở mã này, không lấy completion trước lúc mở. Một thiết bị có thể xuất hiện ở nhiều mã, không cộng các hàng.

| Mã | Thiết bị từng mở sau mốc | Có nhập sau mở | Hoàn thành sau mở |
| --- | ---: | ---: | ---: |
| thread | 101 | 34 | 48 |
| thread123 | 4,401 | 3,022 | 2,578 |
| thread1510 | 38 | 24 | 23 |
| thread2410 | 42 | 25 | 21 |
| thread2710 | 594 | 440 | 362 |
| trang | 1,552 | 1,224 | 976 |

## Phần luyện tập cần đọc riêng

- Link thread2710 trong bài giới thiệu luyện tập hiện có destination=sprint. 332 ở bảng chính là hoàn thành ván game, không phải 332 người hoàn thành bài luyện.
- Trong nhóm 556 thiết bị mới của link này, ghi nhận 19 thiết bị thực hành qua log input/first_input/SUBMIT của luyện. Phép đo thư viện mới chỉ live từ 27/10 17:04 VN, còn bài đăng lúc 00:00; không tính 19/556 thành CVR đầy đủ cho cả đợt.
- Nguồn trang ghi nhận 51 thiết bị có thao tác thực hành; 1.209 có thao tác game hoặc luyện, so với 1.205 có first_input trong ván game. Có 5 thiết bị có FINISH thư viện được server ghi (23 lượt FINISH toàn snapshot), trình bày riêng và không trộn vào hoàn thành ván game.

## Tỷ lệ theo lượt xem · chỉ tham khảo

| Action | View trong sheet | Mới / view | Có nhập / view | Hoàn thành / view |
| --- | ---: | ---: | ---: | ---: |
| OSAD 8/10 | ≈643 | 14.8% | 4.7% | 6.8% |
| Khoe 2.000 user | ≈690 | 3.3% | 1.6% | 1.4% |
| Account mới 24/10 | ≈253 | 16.2% | 9.9% | 8.3% |
| Luyện tập 27/10 | ≈6,900 | 8.1% | 5.9% | 4.8% |
| Câu chuyện người chơi 27/10 | ≈6,900 | 22.1% | 17.5% | 13.9% |

Bài trang đang hiển thị khoảng 7k views khi mở lại, thay vì 6,9k trong sheet; dùng 7k thì mới/view ≈21,8%, hoàn thành/view ≈13,7%. Không kết luận khác biệt nhỏ từ số view đã làm tròn. Không tính CVR post 13/10 từ 4.372/42.400 vì tử số trộn đường bio.

## Đối chiếu đủ 19 action

| Dòng sheet | Account | Ngày / action | Mã hoặc trạng thái | Đọc kết quả |
| ---: | --- | --- | --- | --- |
| 3 | Huy.cuunao | 13/10 · Giới thiệu game | thread123 | 4,372 mới; 3,001 nhập; 2,560 hoàn thành. Xác minh cùng canonical DecPg4aDOyn; code còn đặt ở bio, nên không tách được bài và bio. |
| 4 | Huy.cuunao | 8/10 · Reply OSAD | Chưa tách nguồn riêng | Chưa thể tính riêng bài. CTA bio; không có mã riêng cho reply. Không gán toàn bộ nguồn thread cho reply này. |
| 5 | Huy.cuunao | 8/10 · Giới thiệu game theo topic OSAD | thread | 95 mới; 30 nhập; 44 hoàn thành. Xác minh URL trong reply. Chưa có mốc distribute; dùng lúc tạo link. Telemetry nhập số chỉ có từ 9/10. |
| 6 | Huy.cuunao | 15/10 · Khoe 2.000 người chơi | thread1510 | 23 mới; 11 nhập; 10 hoàn thành. Hai share URL khác nhau cùng canonical Deg1wSck6j-; xác minh mã trong reply. |
| 7 | Huy.cuunao | 16/10 · Ra chế độ đấu nhóm | Chưa tách nguồn riêng | Chưa thể tính riêng bài. CTA bio. Note threadbio2 dẫn đúng nội dung này, nhưng mốc threadbio2 là 17/10 23:41 và link dùng chung nhiều bài. |
| 8 | Huy.cuunao | 17/10 · Chuyện phỏng vấn người dùng | Chưa tách nguồn riêng | Chưa thể tính riêng bài. CTA bio; chỉ đọc được hiệu quả chung của bio và theo ngày. |
| 9 | Huy.cuunao | 18/10 · Xin ý kiến lời chửi trong game | Chưa tách nguồn riêng | Chưa thể tính riêng bài. Không link/CTA trong sheet; tác động qua hồ sơ, tìm tên game hay truyền miệng chưa tách được. |
| 10 | Huy.cuunao | 19/10 · Hỏi mẹo phần trăm | Chưa tách nguồn riêng | Chưa thể tính riêng bài. CTA bio; nguồn dùng chung. |
| 11 | Huy.cuunao | 20/10 · Trải nghiệm iPad | Chưa tách nguồn riêng | Chưa thể tính riêng bài. Reply công khai hiện dẫn vào bio. Ngày 20–21/10 có 171 thiết bị mới nguồn threadbio2, 133 nhập số, 102 hoàn thành về sau; đây là số theo nguồn/ngày, không phải attribution riêng của bài. |
| 12 | Huy.cuunao | 23/10 · iPhone 5c bị nổ | Chưa tách nguồn riêng | Chưa thể tính riêng bài. CTA bio; không tách bài này khỏi các bài cũ vẫn đem traffic vào bio. |
| 13 | Huy.cuunao | 27/10 00:00 · Giới thiệu luyện tập | thread2710 | 556 mới; 408 nhập; 332 hoàn thành. Xác minh code trong reply; điểm đến link là sprint. Hoàn thành ván game không chứng minh hoàn thành bài luyện tập. |
| 14 | Nhamnhanh.game | 9/10 · Kỷ lục bị đánh bại | Chưa tách nguồn riêng | Chưa thể tính riêng bài. Sheet ghi có link; trang/reply đang đọc không thấy code riêng. Giữ chưa xác định, không điền 0. |
| 15 | Nhamnhanh.game | 13/10 · Feedback bố cục bàn phím | Chưa tách nguồn riêng | Chưa thể tính riêng bài. Không link/CTA theo sheet; chưa có nguồn riêng để gán conversion. |
| 16 | Nhamnhanh.game | 16/10 · Xin ý kiến luật 1v1 | Chưa tách nguồn riêng | Chưa thể tính riêng bài. Không link/CTA theo sheet; chưa có nguồn riêng. |
| 17 | Nhamnhanh.game | 17/10 · Xin ý kiến lời chửi | Chưa tách nguồn riêng | Chưa thể tính riêng bài. Không URL bài trong sheet, không link/CTA; 5 view/36 profile visit cần xác minh phạm vi chỉ số. |
| 18 | Nhamnhanh.game | 27/10 · Ảnh câu toán và chữ ngu | Chưa tách nguồn riêng | Chưa thể tính riêng bài. Không link/CTA; 20 view/39 profile visit cần xác minh phạm vi chỉ số. |
| 19 | donham.moingay | 24/10 · Giới thiệu game ở account mới | thread2410 | 41 mới; 25 nhập; 21 hoàn thành. Xác minh code trong reply. Chưa đặt mốc distribute, dùng thời điểm tạo link 24/10 14:01:55. Mẫu nhỏ. |
| 20 | donham.moingay | 27/10 · Câu đố y=? | Chưa tách nguồn riêng | Chưa thể tính riêng bài. Không link/CTA; donham là bio account, không phải mã riêng bài. Bio ghi nhận 1 thiết bị mới, 0 nhập, 0 hoàn thành từ mốc đã nhập. |
| 21 | huybeothui trong sheet; hiện hopbeothui | 27/10 · Trải lòng thối não, chơi được lớp 6 | trang | 1,528 mới; 1,205 nhập; 959 hoàn thành. Xác minh URL/canonical DfAVLfsiVvN và code trong reply ghim. Mốc distribute 27/10 23:22 nhưng code được tạo 28/10 00:04:38. Chưa đủ 24 giờ. |

## Các nguồn bio và mốc cần đọc thận trọng

| Mã | Mốc đọc VN | Mới sau mốc | Có nhập | Hoàn thành | Mới trước mốc |
| --- | --- | ---: | ---: | ---: | ---: |
| threadbio | 2026-10-10T12:40:00+07:00 | 38 | 22 | 17 | 0 |
| thread12 | 2026-10-11T13:49:00+07:00 | 59 | 50 | 44 | 0 |
| thread123 | 2026-10-13T23:45:00+07:00 | 4,372 | 3,001 | 2,560 | 6 |
| threadbio2 | 2026-10-17T23:41:00+07:00 | 279 | 201 | 165 | 48 |
| donham | 2026-10-27T15:24:00+07:00 | 1 | 0 | 0 | 0 |

- threadbio2: có 48 thiết bị mới trước mốc 17/10 23:41, trong đó 29 hoàn thành. Tổng first-touch cả trước/sau là 327 mới, 194 hoàn thành. Đây là bằng chứng mốc lưu chưa bao trùm toàn bộ sử dụng thực tế, không tự sửa production.
- thread123: trước mốc 13/10 23:45 đã có 6 mới, 3 hoàn thành. thread1510: trước mốc đã có 6 mới, 1 hoàn thành. Các số này không cộng vào bảng sau mốc.
- thread2710: mốc lưu 27/10 00:00; link tạo 00:25:49, visit đầu 00:27:05. Không có đo bằng mã này cho 25 phút đầu.
- trang: mốc lưu 27/10 23:22; link tạo 28/10 00:04:38, visit đầu 00:05:46. Không backfill khoảng 42 phút đầu. Tình trạng bị ban/bóp view là ghi chú của Huy, không được xác minh độc lập ở phân tích này.
- donham: mốc lưu 27/10 15:24; link tạo 23:00:32, visit đầu 23:01:27. Số 1 mới/0 hoàn thành không đại diện cho conversion cả ngày của bài câu đố.
- thread12: mốc 11/10 nhưng code được tạo 13/10 23:06, thiếu post_url/note; không gán 59 mới/44 hoàn thành của link này cho một bài cụ thể.
- threadbio17 có note không distribute và không có visit; không dùng làm nguồn cho bài 17/10.
- Yêu cầu redirect không phải click người thật: thread có 2.648 request nhưng 101 thiết bị mở; thread1510 có 2.487 request nhưng 38 thiết bị mở. Preview/crawler, tải lặp và thiếu telemetry đều có thể gây lệch; không kết luận đó là tỷ lệ rơi khỏi game.

## Hướng hành động từ số liệu

1. Ưu tiên thử lại nội dung kể trải nghiệm tự chơi kém/được xếp lớp, kèm gameplay và link riêng ở reply. Bài trang đã đem 1.528 thiết bị mới và 959 hoàn thành trong khoảng dữ liệu khoảng 15,5h; với số view sheet cùng ≈6,9k, lượng mới và hoàn thành cao hơn bài giới thiệu luyện tập. Đây là cơ sở thử thêm, chưa là kết quả A/B hay kết luận nội dung luôn thắng.
2. Giữ format câu chuyện người làm game cứu não và phát triển thêm biến thể: nguồn thread123 có quy mô lớn nhất đã đo. Tách mã reply khỏi mã bio để biết biến thể nào đem người chơi.
3. Với iPad, tách mục tiêu muốn thử game web và chờ tính năng app/bút. Reply hiện nói bản chưa ra và mời vào bio; 23,2k views/2.454 profile visits chưa chứng minh CVR chơi game thấp hay cao. Lần thử tới dùng CTA rõ và link riêng, ghi đúng trạng thái tính năng.
4. Không loại bỏ một format chỉ từ 5–42 views hoặc 1 thiết bị bio. Bài account mới 24/10 có 41 mới/21 hoàn thành trên chỉ khoảng 253 views; đáng thử thêm để có mẫu lớn, chưa xếp là format thắng.
5. Mỗi action mới cần post_id, mã reply riêng, mã bio riêng, giờ link thực sự bắt đầu dùng (VN), và view tại cùng thời điểm 6h/24h/72h. Chỉ số chính: thiết bị mới có nhập số và hoàn thành ≥1 ván; báo song song mới/view, nhập/mới và hoàn thành/mới. Chốt cửa sổ đủ tuổi trước khi so bài.

## Đối chứng và tái lập

Snapshot được mở SQLite mode=ro, PRAGMA query_only=ON. Đã đối chứng độc lập sáu cohort và số hoàn thành bằng SQL CTE lịch sử + visit đầu + nhóm (visitor,play), kết quả khớp. Đọc manifest trước/sau giữ cùng snapshotAt. Không thay đổi mã game, flags, link, mốc hay dữ liệu production. Không có commit sản phẩm/push/deploy trong lượt này.

Raw snapshot và script tái lập ở thư mục work/analytics bị Git ignore; tài liệu này chỉ chứa aggregate và mapping nguồn. Script dùng: analyze_conversion_20261028.py. Source fetch helper từ game commit ed17e7f; định nghĩa tính trong script độc lập, không dùng công thức ticket-completion của admin.

## Đã cập nhật Google Sheet theo yêu cầu tiếp theo của Huy

Đã ghi vào Trang tính1!M2:S21 của bảng nguồn, giữ snapshot 15:33:28 VN để khớp phân tích. Cột M/N/O: thiết bị mới, có nhập số trong ván, hoàn thành ≥1 ván. Cột P: công thức O/M cho sáu nguồn đã đối chiếu. Q/R/S: mã nguồn, phạm vi attribution và ghi chú. R1:S1 ghi mốc snapshot, đơn vị thiết bị/browser và giới hạn cờ test.

Các bài chưa có mã riêng nhưng có nguồn liên quan được điền số nguồn/ngày làm tham khảo: bài nhóm 16/10 dùng toàn nguồn thread123 ngày16 (178/109/98); bài phỏng vấn17 dùng bio2 ngày17 (48/34/29); feedback18 dùng bio2 ngày18 (9/5/5); phần trăm19 dùng bio2 ngày19 (16/14/12); iPad dùng bio2 ngày20–21 (171/133/102); iPhone23 dùng bio2 ngày23 (24/14/13); câu đố27 dùng nguồn bio donham đã đo (1/0/0). Mọi hàng này đều ghi không tính CVR riêng bài và cảnh báo không cộng với tổng nguồn. Không có nguồn phù hợp thì ghi Chưa tách được, không bịa số 0.

Đã đọc lại đủ19dòng: giá trị và ghi chú khớp dữ liệu chuẩn bị; sáu CVR được Google Sheets tính, không có lỗi công thức; toàn bộ giá trị A:L giữ nguyên. Chỉ mở rộng định dạng M:S để đọc tiêu đề/ghi chú; UI xác nhận Đã lưu vào Drive. [Ảnh xác nhận](sheet-updated.png). Không tạo file xlsx hoặc tab mới, không đổi mốc/flags/dữ liệu production.

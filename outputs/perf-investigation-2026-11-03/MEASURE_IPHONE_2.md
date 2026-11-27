# Đo iPhone lượt 2 · 04/11/2026

**Đã khôi phục Web Inspector qua cáp và phân tích ba ván Cháy Não trên iPhone thật.** Ván bật Nguồn điện thấp có phá kỷ lục ghi nhận 75/78 khung trên 33 ms trong 6 giây đầu, khung dài nhất 419 ms. Ván tắt Nguồn điện thấp ghi 5/209 khung trên 33 ms, khung dài nhất 131 ms trùng một đợt thu gom bộ nhớ. Hai ván khác nhau về hiệu ứng nên chưa tách được phần do chế độ pin.

## Điều kiện đo và kết nối

- iPhone 13 Pro Max, iOS 26.5, Safari nối cáp với Mac. Pin lúc chuẩn bị 99%, Nguồn điện thấp bật, Huy báo máy không nóng. Huy xác nhận lại **ván Recording 3 dùng nguồn bình thường** và **Recording 4 bật Nguồn điện thấp, pin 100%**. Nhiệt và % pin tại Recording 3 chưa được xác nhận riêng. Recording 2 diễn ra sau lúc chuẩn bị, chế độ pin lúc ván chưa xác nhận riêng. Đây là các mẫu thử pin cao Huy cho phép.
- Huy tự thao tác và chơi hết các ván. Codex điều khiển Inspector trên Mac. Recording 1–2 bật JavaScript Allocations. Recording 3–4 tắt riêng Allocations để giảm tải ghi, giữ JavaScript & Events, Layout & Rendering, Rendering Frames, CPU, Network, Memory và Screenshots. Hai bản ghi sau dùng cùng cấu hình.
- Ban đầu Safari báo “Enable Web Inspector on device” dù công tắc đã bật. USB và CoreDevice xác nhận cáp truyền dữ liệu và thiết bị đã ghép đôi. Khởi động lại tiến trình Web Inspector trên Mac chưa khôi phục. Tab Safari xuất hiện và Timelines chạy sau khi Huy tắt rồi bật lại Web Inspector trên iPhone. Chưa xác định nguyên nhân gốc.
- Khi Inspector bận sau Record, điều khiển từ Mac có lúc timeout. Huy bấm Stop và chờ Safari xử lý, sau đó export thành công. Bốn bản ghi đã được kiểm tra đọc được JSON và có Rendering Frames.
- **Cửa sổ quan sát bảo thủ để loại khỏi phân tích: 15:49:00–16:36:26 VN ngày 04/11/2026.** Các ván đo kết thúc khoảng **16:18:32, 16:22:30, 16:36:02 VN**. Không gắn cờ test. Phần đọc HTTP trên Mac nằm trong 15:50–15:52 VN.

![Timelines Frames trên Safari Mac, Recording 3, đoạn đầu bản ghi](INSPECTOR_2_FRAMES.png)

Ảnh xác nhận Inspector nhận Frames từ iPhone, đang hiển thị phần đầu Recording 3. Bảng bên dưới cắt đúng đoạn kết quả từ dữ liệu export. [WebKit Timelines](https://webkit.org/web-inspector/timelines-tab/)

## Production lúc đo

HTML công khai lúc 15:50:32 VN trỏ tới `index-22ce1f6e13a40c891ec1a1cdec380241.js`. Bundle tải giải nén lúc 15:51:52 VN là **5.307.495 byte**, SHA-256 `af8cd3f3cc677c94c11e7c7d16890a48592e9029f842f49f9e99393d53e479da`, khớp export của commit **`98b7ff0a983be18f248ab2c11b45435d70736d5c`**. Stack sample trong cả ba ván có đúng URL bundle này. Header HTTP 200 của file JS là `Cache-Control: public, max-age=0, must-revalidate`. Code đối chiếu từ checkout `work/result-prompt-budget-20261104` tại đúng HEAD. [Bằng chứng phát hành](../prompt-budget-2026-11-03/PRODUCTION_STATUS.md)

## Số đo máy thật

Lấy ảnh đầu tiên có kết quả làm +0. Bảng đếm Rendering Frame có thời điểm bắt đầu trong 6 giây kế tiếp. “Khung/s” là số bản ghi Rendering Frame chia thời gian quan sát. Inspector có thể ghi cả thời gian chờ trong một khung và bỏ qua đoạn trang không vẽ. FPS màn hình và số khung rớt vật lý **chưa đo**. Bộ nhớ là tổng các nhóm mà Memory timeline ghi cho trang, đơn vị MiB, lấy mẫu ngay trước kết quả, gần +6 s và đỉnh trong đoạn.

| Luồng | Pin, Nguồn điện thấp | Cache | Khung/s · tổng | Khung >16,7 / >33 ms | Khung dài nhất và tác vụ dài | Layout shift quan sát | Snapshot body | Memory trước → sau · đỉnh |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Kết quả · Recording 2, có Allocations | 99% lúc chuẩn bị, chế độ ván chưa xác nhận riêng | Tab đã mở | 38,2 · 229 | 222 / 38 | 61,4 ms. JS dài nhất 10,3 ms | Khảo sát phủ lên màn, Chơi lại giữ vị trí | 251.122 B | 127,0 → 139,7 · 140,6 |
| Kết quả · Recording 3, tắt Allocations | Tắt, pin chưa ghi riêng | Tab đã mở | 34,8 · 209 | 206 / 5 | 130,7 ms. GC 134,7 ms tại +0,57 s | Tem hiện trong vùng sẵn có, Chơi lại giữ vị trí | 284.950 B | 174,2 → 175,1 · 178,9 |
| Kết quả · Recording 4, tắt Allocations | 100%, bật | Tab đã mở | 13,0 · 78 | 75 / 75 | 419,3 ms tại +3,24 s. JS dài nhất 20,7 ms, một Composite 95,1 ms tại +1,73 s | Thẻ mời lưu kỷ lục xuất hiện ở chân màn, Chơi lại giữ vị trí | 318.795 B | 168,6 → 175,3 · 176,4 |
| Cuộn menu · Recording 1, có Allocations | 99%, bật lúc chuẩn bị | Tab đã mở | 42,4 · 212 | 212 / 6 | 386,6 ms. GC 72,6 ms tại +2,19 s | 0 event Layout, 8 timer-fired trong đoạn | — | — |
| Cuộn kết quả · Recording 4 | 100%, bật | Tab đã mở | 16,3 · 32 | 32 / 32 | 296,2 ms. Timer dài nhất 4,0 ms | 3 event Layout, 14 timer-fired trong đoạn | — | — |

Cuộn menu lấy 5 giây từ touchstart đầu tiên, bỏ phần khởi động bản ghi. Cuộn kết quả chỉ có đoạn sự kiện cuộn liên tục từ +4,22 đến +6,19 s so với ảnh kết quả, dài 1,97 s. Vì cuộn bắt đầu trước +6 s, một phần số khung trong Recording 4 bao gồm thao tác tay. Hai đoạn cuộn dùng cấu hình ghi khác nhau, chưa tạo cặp so sánh.

| Luồng còn thiếu | Điều kiện | Cache | Lý do |
| --- | --- | --- | --- |
| Link Nước Rút / Cháy Não đến hết đếm | A ≤30%, bật / B ≤30%, tắt | Lạnh và ấm ở từng chế độ | Chưa mở link vào ván có ghi từ trước điều hướng. Chưa đo parse/compile/evaluate JS, request âm thanh, revalidation trên iPhone hoặc chữ từng màn chờ |
| Kết quả Cháy Não, ít nhất hai ván mỗi điều kiện | A / B | Chưa phân loại | Ba mẫu thử trên là pin cao. Chỉ Recording 4 có hiệu ứng kỷ lục được xác nhận |
| Cuộn menu và cuộn kết quả, mỗi đoạn đủ 5 giây | A / B | Chưa phân loại | Mới có mẫu thăm dò pin cao. Chưa có cặp bật/tắt cùng quy trình |
| Threads | Chưa đo | Chưa phân loại | Chưa có video đối chiếu. Safari Web Inspector có thể không truy cập được WebView của Threads |

## Mốc kết quả và việc chạy chồng nhau

- **Recording 2.** POST lưu ván bắt đầu +0,60 s, HTTP 200 sau 801 ms. Snapshot bắt đầu +2,00 s, Inspector ghi 2.501 ms, status 0. Popup “Bạn quay lại vì điều gì?” quan sát khoảng +4,85 s, sau request kiểm điều kiện bắt đầu +3,86 s. Thẻ vàng góp ý thấy trong vùng cuộn khoảng +3,82 s khi Huy vuốt, chưa xác định lúc thẻ được chèn. Điều này sửa suy đoán ở lượt 1 rằng thẻ vàng có thể chỉ thuộc bundle cũ. Bundle hiện tại vẫn có thẻ góp ý thủ công trong vùng cuộn và dòng mời riêng ở footer. Nguồn `ResultScreen.tsx:552–566`, `ResearchCard.tsx:211`.
- **Recording 3.** POST lưu ván bắt đầu +0,91 s, HTTP 200 sau 589 ms. Snapshot bắt đầu +2,02 s, HTTP 200 sau 2.031 ms. Tem danh hiệu chưa có ở ảnh +1,23 s và đã hiện ở ảnh +1,75 s. Không thấy popup quay lại trong 6 giây. Có năm đợt GC trên 50 ms ở **+0,568 s / 134,7 ms**, **+0,728 s / 100,2 ms**, **+2,862 s / 98,4 ms**, **+3,125 s / 95,2 ms**, **+4,862 s / 94,4 ms**. Sự kiện scroll 94,6 ms ở mốc cuối gần như trùng toàn bộ với GC. Hai Composite 108,9 và 100,5 ms cũng trùng với hai GC đầu. Không cộng các sự kiện chồng thời gian thành hai lần nghẽn.
- **Recording 4.** POST lưu ván bắt đầu +0,50 s, HTTP 200 sau 536 ms. Snapshot bắt đầu +1,57 s, Inspector ghi 2.558 ms, status 0. Tem kỷ lục và pháo giấy thấy từ mẫu +2,15 s đến +4,13 s. Trong khoảng +2 đến +4 s có 13 bản ghi khung, cả 13 trên 33 ms. Khung 419,3 ms nằm trong khoảng này. Các mục bên trong khung chỉ giải thích được một phần nhỏ thời gian, chưa gán được phần còn lại cho hàm hoặc script. Thẻ lưu kỷ lục vào tài khoản phủ lên phần nội dung ngay sau +6,08 s và có ở +6,14 s. Vị trí nút Chơi lại giữ nguyên trong các ảnh trước/sau. Không thấy popup quay lại hoặc dòng xác nhận lên bậc.
- `refreshHomescreenSnapshot` gọi `snapshotGuest` trước khi gửi request. Mốc HAR xác định thời gian gửi và tổng thời gian request, chưa đo riêng thời lượng đọc storage, serialize hoặc CPU của từng hàm. Các đợt GC đầu trong Recording 3 bắt đầu trước cả POST lưu ván và snapshot. Nguồn `src/account/homescreen.ts:80–83`, `src/account/browserEscape.ts:23–31`.

## Khảo sát quay lại · đọc code production

**Có giới hạn số lần hiện trong cùng phiên. Không có giới hạn cứng một lần mỗi ngày hoặc một số lần trọn đời trước khi trả lời. Có lưu “Bỏ qua”, nhưng lần bỏ qua không chặn lời mời trong phiên mới đủ điều kiện.**

| Câu hỏi | Kết quả và vị trí code tại `98b7ff0` |
| --- | --- |
| Có nhớ Bỏ qua không? | **Có.** Client gửi `action:'skip'` ở `src/components/ReturnSurvey.tsx:44`. Server lưu `skipped=now` tại `server/returnSurvey.ts:35`, và từ chối xử lý tiếp chính bản ghi đã skipped/submitted tại dòng 33 |
| Có chặn mọi lần mời sau khi Bỏ qua không? | **Không.** Khi mở lời mời mới, điều kiện lịch sử ở `server/returnSurvey.ts:65–66` kiểm submitted, cùng play hoặc cùng session/activation, không dùng skipped để chặn phiên mới |
| Có giới hạn cùng lần vào không? | **Có.** Client đánh dấu `popupShown` khi mở ở `src/components/ReturnSurvey.tsx:35`. `src/components/resultPromptBudget.ts:8–22` giữ ngân sách theo trackingSession. Server kiểm cùng play và session/activation tại `server/returnSurvey.ts:66` |
| Có giới hạn một lần mỗi ngày không? | **Không.** `server/returnSurvey.ts:14–21` còn migration bỏ unique theo visitor/return_day. Lịch sử chặn lời mời tại dòng 65–66 không có trần số lần/ngày |
| Đã trả lời có chặn tiếp không? | **Có.** `history.some(r => r.submitted != null ...)` ở `server/returnSurvey.ts:66` chặn dựa trên lịch sử visitor hoặc tài khoản được liên kết. Đây là hành vi version hiện tại |
| Phiên mới có thể hỏi lại trong cùng ngày không? | **Có, nếu đủ các điều kiện khác.** Tracking session khởi tạo mới trong bộ nhớ tại `src/account/track.ts:69`, được trả bởi `trackingSession` tại dòng 131. Reload/tab mới có thể tạo tracking session mới. Điều kiện còn gồm ván đã xong, input/đáp án, từng chơi trước ngày hôm nay và ngân sách/chuyển kênh tại `server/returnSurvey.ts:44–66` |
| Khi nào thử mở? | Client chờ 3.800 ms sau kết quả tại `src/components/ReturnSurvey.tsx:24–39`, rồi flush tracking và hỏi server. Đây là thời gian hẹn trong code, không phải số đo thời gian hiện UI |

Bốn lời mời ở lượt 1 được ghi trong bốn tab mới. Code cho phép điều đó trong các phiên mới đủ điều kiện dù trước đó đã Bỏ qua. Vì vậy quan sát lượt 1 chưa chứng minh khảo sát vi phạm giới hạn trong cùng phiên. Chưa dùng dữ liệu người chơi hoặc gọi API để tái hiện riêng giả thuyết này.

## Redirect · năm mẫu HTTP trên Mac

Đo **15:51:52–15:51:57 VN**, mỗi mẫu chạy một tiến trình curl mới, theo redirect, không gửi cookie/tài khoản và không chạy JavaScript. Dùng **HEAD** theo `curl -I -L`, thay cho GET để tuyến `/r/` không ghi thêm research arrival. Ở production commit đang kiểm, `server/research.ts:236–264` chỉ INSERT arrival khi `req.method === 'GET'`, HEAD vẫn trả redirect. Thời gian HEAD có thể khác GET khi Huy mở link thật.

Cả năm mẫu đều có chuỗi **307 → 302 → 200**, hai kết nối TLS mới. Chặng cuối dùng lại kết nối `nham-nhanh.vercel.app` trong cùng mẫu.

1. `https://www.nhamnhanh.com/r/thread2410` → 307 tới `https://nham-nhanh.vercel.app/r/thread2410`.
2. Tuyến trên vercel.app → 302 tới `https://nham-nhanh.vercel.app/?ref=thread2410&mode=sprint`.
3. Trang gốc trả 200.

Các cột DNS, TCP và TLS dưới đây là trường timing curl cộng dồn qua các chặng kết nối. `time_appconnect` bao gồm thời gian trước khi TLS hoàn tất, không được đọc thành riêng thời lượng bắt tay TLS. `time_redirect` là tổng các bước trước giao dịch cuối. TTFB là `time_starttransfer` do curl trả. [Định nghĩa các trường curl](https://curl.se/docs/manpage.html#-w)

| Mẫu | DNS `time_namelookup`, ms | TCP `time_connect`, ms | TLS `time_appconnect`, ms | TTFB `time_starttransfer`, ms | Redirect `time_redirect`, ms | Tổng, ms |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 5,39 | 23,72 | 176,51 | 749,37 | 687,46 | 750,68 |
| 2 | 6,45 | 111,17 | 261,80 | 927,90 | 887,68 | 929,86 |
| 3 | 7,10 | 23,67 | 405,19 | 1.090,81 | 919,33 | 1.091,96 |
| 4 | 9,98 | 27,22 | 220,78 | 755,39 | 716,81 | 756,62 |
| 5 | 6,86 | 24,83 | 177,96 | 811,12 | 757,05 | 812,35 |
| **Trung vị** | **6,86** | **24,83** | **220,78** | **811,12** | **757,05** | **812,35** |

Trace có dấu thời gian cho từng request. Tính riêng từ lúc TCP kết nối đến thông báo TLS hoàn tất, trung vị bắt tay là **79,52 ms** ở www và **72,71 ms** ở vercel.app. Cả hai host đều được curl phân giải và tạo kết nối TLS trong từng mẫu. Có thêm chặng DNS/TLS khi chuyển host trong điều kiện curl này. Chưa đo được iPhone có tận dụng preconnect, DNS/TLS cache hay kết nối đã có hay không.

Tính từ mốc gửi header tới header phản hồi đầu tiên trong trace, trung vị chờ là **48,87 ms** cho 307 ở www, **471,55 ms** cho 302 ở `/r/` trên vercel.app, và **54,70 ms** cho 200 trang gốc. Khoảng này bao gồm mạng và xử lý server, không dùng làm thời gian CPU server. Chưa xác định phần nào của chặng `/r/` gây chờ.

## Kết luận từng nghi vấn

| Nghi vấn | Kết luận lượt 2 |
| --- | --- |
| K1 · Chèn muộn đẩy nút | **Không tái hiện trên Safari** trong ba mẫu. Nút giữ vị trí ngay cả lúc thẻ mời lưu kỷ lục hiện ở khoảng +6,1 s. Nhánh “Chơi trên Safari” trong Threads chưa đo |
| K2 · Snapshot chồng hiệu ứng | **Xác nhận chồng thời gian.** Ba body 251–319 kB, bắt đầu +1,57–2,02 s. Trong Recording 4 request còn chạy khi tem và pháo giấy hiện. Chưa đủ để quy khung 419 ms cho việc dựng hoặc gửi snapshot. Hai request không ghi được phản hồi HTTP |
| K3 · Hoạt ảnh JS khựng | **Xác nhận khung dài trong hiệu ứng**, riêng ván phá kỷ lục có 13/13 bản ghi khung trên 33 ms ở đoạn +2 đến +4 s. Chưa tách được hiệu ứng JS, paint/composite, chế độ pin và tải do ghi Inspector |
| K4 · Timer/layout làm cuộn giật | **Chưa đủ.** Đoạn cuộn kết quả 1,97 s có 14 timer-fired và 3 Layout, timer dài nhất 4,0 ms. Chưa nối được chúng với các khung dài |
| V1 · Gate/tên màn chờ | **Chưa đo** ở lượt 2 |
| V2 · Âm thanh chồng đếm | **Chưa đo** ở lượt 2 |
| V3 · Cache JS | **Xác nhận header production yêu cầu revalidation.** Chưa đo mạng lạnh/ấm 200/304 trên iPhone |
| Cuộn | **Có khung dài trong các mẫu thăm dò.** Hai đoạn chưa tương đương về màn, thời lượng và cấu hình Inspector. Chưa xác định ảnh hưởng của Nguồn điện thấp |

Dấu hiệu mới ở màn kết quả là các đợt GC kéo dài 94–135 ms trong Recording 3, dù đã tắt Allocations. Đợt dài nhất trùng khung 131 ms và xuất hiện trước POST lưu ván. Recording 4 có khoảng cách giữa các khung lớn hơn trong lúc pháo giấy nhưng thiếu tác vụ JS dài để giải thích riêng. Cần một cặp ván có hiệu ứng tương đương để tách hai trường hợp. Mẫu HTTP độc lập cũng xác nhận hai redirect với tổng trung vị 757 ms trên Mac và hành vi khảo sát có thể hỏi lại sau Bỏ qua ở phiên mới đủ điều kiện.

## Thứ tự đề xuất, chưa triển khai

1. **R2 + R3, ưu tiên đo tách trước khi sửa.** So cùng loại kết quả có và không phá kỷ lục ở cả hai chế độ pin, giữ cấu hình Inspector giống nhau. Tách thời gian dựng/serialize snapshot khỏi mạng và so với khung dài. Nếu phần chuẩn bị snapshot chiếm luồng chính, dời việc đó ra khỏi hiệu ứng. Nếu khung vẫn dài khi snapshot nằm ngoài cửa sổ, đo riêng tem và pháo giấy rồi ưu tiên phần hoạt ảnh gây nghẽn.
2. **Đo redirect trên iPhone cùng E4.** Mac HEAD cho thấy redirect đáng điều tra, header JS có dư địa cache lâu theo hash. Xác nhận GET thật và lượt ấm trên iPhone trước khi ước tính lợi ích. Giữ attribution khi thay tuyến. E1–E3 cần waterfall và trace đếm ngược.
3. **Giữ R1 cho nhánh Threads, xác minh R4 bằng đoạn cuộn chuẩn.** Safari chưa tái hiện đẩy nút. Chỉ cân nhắc S2 khi đoạn cuộn cùng điều kiện vẫn có vấn đề sau khi tách chi phí timer, hoạt ảnh và chế độ pin.

## Bằng chứng và điểm tiếp tục

Bốn file export và ảnh gốc nằm trong `work/private/perf-iphone-2026-11-04-round2/`, được Git ignore. Đã bỏ body của các request snapshot khỏi bản export local và giữ số byte. Tên file Recording 3 có nhãn “on” đặt trước khi Huy xác nhận lại. Khi đọc kết quả dùng điều kiện **Nguồn điện thấp tắt** trong bảng. File Recording 4 Huy export là `blitz-result-99-on-noalloc2-nguondienthap.json`, mức pin thực tế **100%**. Ảnh Frames đính kèm chỉ chứa giao diện Inspector. Không có code sửa, commit, push hay deploy cho đợt đo.

Lần đo tiếp theo bắt đầu khi pin ≤30%. Giữ cùng bộ công cụ giữa A/B, kiểm riêng ván có kỷ lục, đánh dấu đầu/cuối đoạn cuộn bằng sự kiện chạm, rồi đo link thật cả lạnh và ấm. Video Threads đối chiếu riêng với trace Safari.

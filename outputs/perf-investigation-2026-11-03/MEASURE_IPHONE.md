# Quan sát hiệu năng Nhẩm Nhanh trên iPhone · 04/11/2026

Đã tự thao tác trên iPhone thật qua iPhone Mirroring sau khi Huy đồng ý trong chat. Hoàn tất hai lượt mỗi chế độ pin cho mở link, kết quả Cháy Não và cuộn menu/kết quả. Có số thời gian nhìn thấy và vị trí nút từ chuỗi ảnh. **Phần profiling Timelines chưa hoàn tất.** Chưa có số FPS, khung rớt, tác vụ JS dài hoặc bộ nhớ runtime để kết luận nguyên nhân giật.

## Thiết bị, phiên bản và cửa sổ loại dữ liệu

- iPhone 13 Pro Max của Huy, iOS 26.5 theo Safari Mac, Safari thường, khách hiện có của Huy. Pin hiển thị 99% ở cả hai chế độ. Đã xác nhận công tắc Low Power Mode trong Settings. Không đo được nhiệt độ qua Mirroring.
- **Khung cần loại khi phân tích dữ liệu người chơi là 04/11/2026, 14:47:00–15:25:46 VN**, gồm thao tác của Huy ở chặng đầu và Codex ở chặng Mirroring. Đây là cửa sổ bao phủ bảo thủ, không phải thời gian chơi liên tục. Đo hình ảnh có thao tác game từ 15:01:40 đến 15:25:45. Không tự gắn cờ test.
- Codex mở bốn ván Nước Rút từ link thật rồi về menu, và chơi bốn ván Cháy Não hết giờ, mỗi ván trả lời một câu đúng. Các thao tác được game gửi/lưu bình thường. Đây là mẫu ít câu, không có phá kỷ lục hoặc lên bậc được quan sát. Trong menu, tiến độ xét lên bậc Nước Rút giảm sau các lượt mở rồi bỏ dở. Chỉ số cụ thể giữ trong ảnh local. Các lượt này có thể ảnh hưởng cửa sổ ba lượt của tiêu chí lên bậc. Không chỉnh lại dữ liệu.
- Đầu buổi Low Power Mode bật. Codex tắt khoảng 15:14 và bật lại khoảng 15:21. Kết thúc ở trạng thái bật như đầu buổi.
- HTTP công khai lúc 14:39–14:40 và kiểm lại 15:26 VN xác nhận bundle `index-22ce1f6e13a40c891ec1a1cdec380241.js`, SHA-256 giải nén `af8cd3f3cc677c94c11e7c7d16890a48592e9029f842f49f9e99393d53e479da`. Khớp export của commit `98b7ff0a983be18f248ab2c11b45435d70736d5c`. Recording 5 ở chặng Inspector cũng thấy đúng tên bundle trên iPhone. [Bản phát hành](../prompt-budget-2026-11-03/PRODUCTION_STATUS.md)
- Link dùng trong lượt Mirroring là `https://www.nhamnhanh.com/r/thread2410`, lấy từ audit link Threads ngày 27/10. Mỗi lần mở chuyển sang `nham-nhanh.vercel.app` và vào Nước Rút. Đối chiếu `server/research.ts` tại commit trên cho thấy đây là đích production của tuyến `/r/`.

## Phương pháp và giới hạn

Chặng đầu đã kết nối Web Inspector vào `about:blank`, bật Screenshots, Network Requests, Layout & Rendering, JavaScript & Events và CPU, có nút Frames. Recording 5 thấy bundle, Recording 6 đã dừng. Công cụ điều khiển Safari liên tục timeout khi thử export. Không tìm thấy file export đã lưu và cửa sổ Inspector cũ không còn thấy trong lượt sau.

Chặng Mirroring cho phép Codex tự thao tác. Safari Mac nhận iPhone nhưng báo **No inspectable contents** trong bảng Apps and Devices Inspection, được kiểm lại sau các lượt. Vì vậy không lấy được trace trong lúc tự điều khiển.

![Safari nhận iPhone nhưng không có nội dung inspectable](INSPECTOR_LIMIT.png)

Ảnh Mirroring được lấy khoảng mỗi 250 ms, lưu thời điểm trước/sau mỗi lần chụp. Thời gian dưới đây tính từ lệnh Return trên Mac đến ảnh đầu tiên thấy hết đếm ngược, có độ trễ truyền hình chưa biết. Chênh vài phần mười giây nằm trong sai số lấy mẫu. Các video local dựng lại từ chính ảnh và khoảng thời gian này, không nội suy khung. Không dùng chúng để tính FPS của iPhone, số khung >16,7 ms hay >33 ms.

Các lượt đều mở tab Safari thường mới. **Chưa kiểm soát được cache lạnh cho chặng Mirroring.** Không xóa HTTP cache riêng từng trang được trong chặng này, cũng không xác minh cache hit/revalidation bằng Network. Do đó không gọi các số dưới đây là tải lạnh và không dùng chênh lệch hai chế độ pin để quy nguyên nhân. Lượt Inspector đầu đã thấy dấu chọn Disable Caches, nhưng không có export để kiểm kết quả request.

Đo cuộn dùng lệnh scroll lặp lại khoảng 5 giây, gồm thời gian lấy ảnh giữa các lệnh. Có chuyển động cuộn trên thiết bị, nhưng cách này không tái tạo chính xác chuỗi vuốt tay và quán tính của Huy. Mirroring cũng tạo thêm tải và giới hạn riêng của đường truyền hình.

Không có video đối chiếu trong Threads. WKWebView của Threads chưa được inspect. Kết quả Safari không được coi là số đo trong Threads.

## Bảng tổng hợp theo luồng và chế độ pin

“Chưa đo” là thiếu dữ liệu, không có nghĩa bằng 0. Mỗi dòng gồm hai lượt.

| Luồng | Low Power Mode | Pin | Thời gian hoặc sự kiện quan sát | FPS TB | Rớt khung / >16,7 ms / >33 ms | Tác vụ >50 ms và nguyên nhân | Dịch bố cục thấy được |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Link → hết 3-2-1 | Tắt | 99% | Khoảng 5,7 s và 4,4 s. Ba lần đổi bố cục | Chưa đo | Chưa đo | Chưa đo | Từ nền trống → màn chờ → đếm → ván |
| Link → hết 3-2-1 | Bật | 99% | Khoảng 5,9 s và 4,6 s. Bốn lần đổi bố cục | Chưa đo | Chưa đo | Chưa đo | Có thêm nền xanh xám trống trước màn chờ |
| Cháy Não hết giờ → kết quả +6 s | Tắt | 99% | Khảo sát xuất hiện khoảng +4,5 s và +4,3 s từ ảnh đầu có kết quả | Chưa đo | Chưa đo | Chưa đo | Chơi lại dịch 0 px trong ảnh trước khi popup che màn |
| Cháy Não hết giờ → kết quả +6 s | Bật | 99% | Khảo sát xuất hiện khoảng +4,5 s và +4,3 s | Chưa đo | Chưa đo | Chưa đo | Chơi lại dịch 0 px trong ảnh trước khi popup che màn |
| Cuộn menu và kết quả | Tắt | 99% | Hai đoạn menu 5,05 / 5,12 s. Hai đoạn kết quả 5,12 / 5,35 s | Chưa đo | Chưa đo | Chưa đo | Không có bằng chứng để quy giật cuộn cho layout hay timer |
| Cuộn menu và kết quả | Bật | 99% | Hai đoạn menu 5,32 / 5,47 s. Hai đoạn kết quả 5,43 / 5,45 s | Chưa đo | Chưa đo | Chưa đo | Không có bằng chứng để quy giật cuộn cho layout hay timer |

Số lần đổi bố cục loại trừ thay đổi chữ số 3 → 2 → 1. Với chu kỳ lấy ảnh khoảng 250 ms, có thể bỏ sót màn tồn tại ngắn hơn một mẫu. Chưa xác nhận riêng từng gate `BrowserEscapeGate` và `HomescreenGate` có nhìn thấy trong các lượt.

## Mở link

| Lượt | Chế độ pin | Khung ghi VN | Ảnh đầu có màn chờ | Ảnh đầu có số 3 | Ảnh đầu hết đếm |
| --- | --- | --- | --- | --- | --- |
| Bật 1 | Bật | 15:01:40–15:01:49 | ~3,4 s | ~3,9 s | ~5,9 s |
| Tắt 1 | Tắt | 15:15:26–15:15:35 | ~2,4 s | ~3,7 s | ~5,7 s |
| Tắt 2 | Tắt | 15:18:59–15:19:08 | ~1,7 s | ~2,4 s | ~4,4 s |
| Bật 2 | Bật | 15:22:38–15:22:47 | ~1,9 s | ~2,4 s | ~4,6 s |

Màn chờ thấy được ghi **“Nước Rút”**, **“Đang chuẩn bị ván…”**, **“← Về màn hình chính”**. Một dải vàng phía trên cũng ghi **“Đang chuẩn bị ván…”**. Link này thực sự vào Nước Rút nên chưa kiểm được nghi vấn tên cố định khi link vào Cháy Não.

Ảnh cắt của lượt Bật 1 theo thứ tự nền đen, nền xanh xám trống, màn chờ, đếm 3 và vào ván. Ảnh chỉ cắt vùng cần đối chiếu, bỏ thông tin thành tích cá nhân.

![Các bố cục quan sát từ link vào ván](LOADING_OBSERVED.png)

Hai lượt lặp lại nhanh hơn hai lượt đầu khoảng 1,3 giây ở cả hai chế độ. Với cache và mạng chưa kiểm soát, đây chỉ là kết quả quan sát. Chênh bật/tắt khoảng 0,2 giây trong từng cặp nhỏ hơn độ phân giải đủ tin cậy của cách ghi này.

## Màn kết quả

| Lượt | Bắt đầu ván VN | Đoạn ghi gần hết giờ và kết quả | Lời mời quan sát | Thời điểm tương đối | Vị trí Chơi lại |
| --- | --- | --- | --- | --- | --- |
| Bật 1 | 15:02:37 | 15:03:35–15:03:48 | Bạn quay lại vì điều gì? | Khoảng +4,5 s | y=920…989 trước popup |
| Tắt 1 | 15:16:09 | 15:17:06–15:17:20 | Bạn quay lại vì điều gì? | Khoảng +4,5 s | y=920…989 trước popup |
| Tắt 2 | 15:19:38 | 15:20:36–15:20:50 | Bạn quay lại vì điều gì? | Khoảng +4,3 s | y=920…989 trước popup |
| Bật 2 | 15:23:55 | 15:24:52–15:25:06 | Bạn quay lại vì điều gì? | Khoảng +4,3 s | y=920…989 trước popup |

Dải nút được đo trong ảnh cửa sổ Mirroring 562×1240, không phải CSS pixel trên trang. Kiểm các dải pixel màu nền nút ở năm vị trí ngang, có 18 / 18 / 17 / 17 ảnh rõ nút ở bốn lượt và cùng biên y=920…989. Kết quả **0 px dịch chuyển quan sát** chỉ áp dụng từ ảnh đầu có kết quả đến trước khi popup che màn hình. Không phải điểm CLS hoặc bằng chứng không có dịch chuyển giữa hai ảnh lấy mẫu.

Dòng “LÊN LỚP” và “PHÁ KỶ LỤC” đã có ở ảnh đầu của cả bốn màn kết quả. Không thấy thay đổi lên bậc/danh hiệu muộn trong mẫu này. Không có nút mời chuyển Safari vì đang ở Safari thường. Popup khảo sát che màn kết quả và Chơi lại, không quan sát thấy nút bị đẩy bởi popup. Codex chọn Bỏ qua sau khi ghi đủ đoạn cần quan sát. Không có trả lời khảo sát được gửi.

Ảnh cắt nút lúc đầu và gần lúc popup xuất hiện trong lượt Bật 1.

![Vị trí nút Chơi lại giữ nguyên trong mẫu](REPLAY_POSITION.png)

Tab kết quả mở sẵn trước khi tạo các tab đo, quan sát lúc khoảng 14:59, còn có thẻ góp ý vàng lớn. Chưa ghi bundle của tab đó nên loại khỏi kết luận về bản đang phát hành. Các lượt mới bên trên dùng điều hướng mới, và HTTP production được đối chiếu lại. Đây là lý do cần ghi phiên bản riêng của từng tab nếu so ảnh cũ.

## JS, âm thanh, snapshot và bộ nhớ

| Hạng mục yêu cầu | Kết quả |
| --- | --- |
| Bundle production | 763.413 byte Brotli, 5.307.495 byte sau giải nén, theo HTTP lúc 14:40 VN |
| Header cache JS | Cả phản hồi 307 và 200 có `public, max-age=0, must-revalidate`. Phản hồi 200 có `content-encoding: br`, ETag `W/"22ce1f6e13a40c891ec1a1cdec380241"` |
| Thời gian tải JS lần đầu | Chưa đo được riêng trên iPhone. Khoảng nền trống bao gồm nhiều công việc và mạng |
| Parse/compile/evaluate JS | Chưa có trace |
| Request âm thanh và chồng lên 3-2-1 | Chưa có waterfall từ iPhone để đếm hoặc định thời |
| `snapshotGuest` / `refreshHomescreenSnapshot` | Chưa có stack/timing. Không xác định được nhánh nào thực sự chạy trong các lượt |
| Kích thước snapshot gửi | Chưa đọc được request body của iPhone. Không lấy nội dung lịch sử bằng API khác để thay thế |
| RAM của trang | Chưa có Memory timeline. Chưa đo được tổng bộ nhớ runtime |
| Website Data trong Settings, lúc 15:12 VN | `nhamnhanh.com` 2,1 KB. `vercel.app` 6,7 MB. Safari gộp theo domain hiển thị, chưa tách riêng subdomain game. Bao gồm các loại lưu trữ Safari quản lý, không dùng làm số RAM hoặc kích thước snapshot |

## Đối chiếu nghi vấn README

| Nghi vấn | Kết luận của lượt này |
| --- | --- |
| K1 · Chèn muộn đẩy Chơi lại | **Không tái hiện trong bốn mẫu kết quả ít câu.** Nút giữ vị trí trước popup. Bản `98b7ff0` đã có G4, khác bản `cf375ab` trong điều tra cũ. Chưa thử trường hợp phá kỷ lục/lên bậc |
| K2 · Snapshot trùng hiệu ứng | **Chưa xác nhận hoặc bác bỏ.** Code còn đường refresh sau lưu ván, nhưng có điều kiện môi trường/capability. Đăng nhập dùng snapshot rỗng. Cần trace nhánh thật |
| K3 · Animated chạy JS gây khựng | **Chưa xác nhận quan hệ nhân quả.** Chuỗi ảnh Mirroring không đo được nhịp JS hoặc rớt khung |
| K4 · Timer 150 ms và đo 700 ms | **Mô tả cũ chỉ còn đúng một phần.** Ở `98b7ff0`, dòng góp ý cuối màn web đã dùng IntersectionObserver. Vòng 150 ms chuyển trình duyệt thuộc nhánh in-app. Vòng 150 ms màn hình chính tùy điều kiện. Chưa đo chi phí thực tế |
| V1 · Nhiều màn khi vào link | **Xác nhận trải nghiệm đổi bố cục nhiều lần.** Thấy 3–4 lần, với hai nền trống ở hai lượt bật. Chưa bắt riêng được từng gate hoặc xác nhận tên sai chế độ |
| V2 · Âm và khởi động chồng đếm | **Chưa xác nhận hoặc bác bỏ.** Có ảnh đếm, thiếu trace/audio waterfall |
| V3 · JS hash nhưng cache ngắn | **Xác nhận header live.** Chi phí revalidation trên iPhone chưa đo được |
| Cuộn · Nguồn điện thấp, overflow, timer | **Chưa xác nhận nguyên nhân.** Đã có hai đoạn mỗi loại và chế độ pin, nhưng thiếu frame trace và phép so cuộn trực tiếp bằng tay |

Chưa tìm được nguyên nhân mới có bằng chứng trace. Quan sát bổ sung là khảo sát quay lại tự phủ màn khoảng 4–5 giây sau kết quả trong cả bốn phiên mới. Đây là một gián đoạn tương tác thấy rõ, chưa đủ căn cứ gọi là nguyên nhân làm chậm khung.

## Thứ tự xử lý đề xuất, chưa triển khai

1. **E1 trước.** Bốn lượt đều có nhiều lần đổi bố cục trước khi chơi. Gộp màn chờ và giữ đúng tên chế độ có bằng chứng trực quan để ưu tiên. Không hứa giảm thời gian tải JS từ thay đổi giao diện này.
2. **Đo cold-load để quyết định E4/E3/E2.** V3 được xác nhận và bundle giải nén 5,3 MB, nên đây là nhóm kế tiếp đáng kiểm. Thứ tự bên trong phụ thuộc thời gian revalidation, compile và decode audio thực đo được. Header hiện tại đủ căn cứ đề xuất xem xét E4, chưa đủ để tính lợi ích theo giây.
3. **Chưa xếp lại R2/R3/R4 theo độ nặng.** Cần một trace có hiệu ứng kỷ lục/lên bậc và nhánh snapshot thật để biết tác vụ nào chồng hiệu ứng. Riêng phần IntersectionObserver của R4 đã có trong bản hiện hành, tránh triển khai trùng.
4. **R1 kiểm hồi quy khi có trace/mẫu đa dạng hơn.** Mẫu này không bị đẩy nút, nên không giữ R1 đứng đầu chỉ dựa vào ảnh bản cũ. Còn ca danh hiệu, bậc và lời mời khác chưa phủ.
5. **S2 sau cùng.** Chưa có số đo cho thấy cần đổi kiến trúc cuộn. Chưa thể dùng ảnh Mirroring để chọn S1 hay S2.

## Bằng chứng local

Ảnh đầy đủ, mốc thời gian, tám video lấy mẫu và số đo vị trí nút giữ ở `work/private/perf-iphone-2026-11-04/` trong hub Nhẩm Nhanh. Thư mục được `git check-ignore` xác nhận theo rule `work/`, quyền truy cập chỉ owner. Video có tên `sampled.mp4` ở bốn thư mục `link-lpm-*` và bốn thư mục `result-lpm-*`. File `summary.json` và `button-positions.json` lưu phép đối chiếu. Tám đoạn cuộn có thư mục ảnh và `timing.json` riêng.

Ba ảnh đưa cùng báo cáo chỉ là phần cắt không có điểm số/kỷ lục hoặc định danh người chơi. Không có file timeline export hoặc ảnh Timelines đủ dùng để đính kèm. Phần cần bổ sung để hoàn tất profiling gốc là trace iPhone cho frames, stack >50 ms, Network/audio, snapshot và Memory. Không có thay đổi code, commit, push hoặc deploy trong lượt này.

# G1–G4 và sửa baseline người chơi trên staging

- Nền production `4da309804baeb88fa775fedb235ee0e5889a69a1`. Kiểm HTML live thấy bundle `index-dba62bf8d8affc2d94b4aa92197843a7.js` khớp hồ sơ release.
- Feature `codex/result-prompt-budget-20261104` / `ba5ba47` trong checkout riêng. Nhánh staging dùng chung `codex/practice-staging-20261022` fast-forward từ `d6d3da9` qua `f71cde7`, `2b96671` đến `929ca06`. Lượt cuối chỉ sửa môi trường mô phỏng của bài kiểm thử hướng dẫn iPhone. Cấu hình staging giữ nguyên. [Staging](https://nham-practice-web-staging.up.railway.app/).
- Phạm vi baseline đi kèm gồm phòng 1v1 đua 20 câu ngay từ lúc tạo, copy hòa kỷ lục, bản dịch giao diện/luyện tập và harness. Tối ưu dashboard baseline chưa đạt mục tiêu giữ ở checkout cũ. Dashboard staging chỉ thêm bảng đo của G1–G4.
- Railway deploy `8ee351cf` SUCCESS. Bundle live `index-3af23da8aa40865a9005fbfe3e3aa610.js` khớp từng byte với export sạch theo môi trường Docker staging (SHA-256 `674b2be1844225e86cfcbf7dccc88c2f9ce2deb0e7a81add1c604f14f6eea610`). Health staging HTTP 200, DB ready/writable, error null. Production vẫn ở bundle dba62bf8 và main 4da3098.

## Hành vi và kiểm thử

| Mục | Đã triển khai | Bằng chứng local |
| --- | --- | --- |
| G1 | Chọn ưu tiên trên màn kết quả, giữ chỗ cả khi lời mời ưu tiên không tạo được link. Ghi nhận lượt lúc mở popup tự động. Phiên chuyển kênh coi là đã dùng lượt để hai trình duyệt không mở hai popup. | Test điều phối kiểm tra hai lựa chọn ưu tiên, giữ chỗ không tiêu lượt, đã dùng lượt, phiên đích và phiên mới. |
| G2 | Chặn client theo phiên tracking. Server xác minh phiên đích từ sổ redeem và lần mở icon từ telemetry. Ghi nhận popup tự động đã hiện trong phiên để chặn khảo sát tiếp. | Test server xác nhận ba lý do chặn và lần quay lại hôm sau hợp lệ. |
| G3 | Chặn dòng ở màn có hoặc dự kiến có lời mời ưu tiên và ở ván đầu trong app. Server đối chiếu sự kiện thấy lời mời của visitor nguồn trong ngày VN. | Test nối visitor nguồn–đích, từ chối ghi seen lần nữa và mở lại đủ điều kiện hôm sau. |
| G4 | Dòng 44 px dưới Về màn hình chính, đường đứt, cá heo nhỏ, nút ẩn 44 px. Giữ slot khi chờ server. Web ghi seen qua IntersectionObserver. | Test component giữ slot khi chờ và sau khi ẩn, chỉ ghi seen khi dòng hiện đủ và ẩn gọi skip. |

Smoke staging qua API xác nhận G2 chặn từ sổ redeem và G3 không mời lại ở đích khi nguồn đã thấy hôm nay. WebSocket tạo phòng một người báo vs6/legacy. Các ca dùng khách QA tổng hợp, không ghi mã hoặc thông tin định danh vào log bàn giao.

Tracking dùng mã loại lời mời và lý do trong danh sách cho phép, không thêm URL, mã chuyển hay tên người chơi vào payload. Báo cáo có phân tách khảo sát A theo placement, khảo sát quay lại theo phiên bản app của ván và số event bị chặn theo lý do.

Copy EN trên staging chờ Huy duyệt trước production:
- 4 quick questions for the dolphin
- Hide feedback invite

## Giao diện trên trình duyệt

- Đã mở prototype gốc, đối chiếu màn 2 và 3. Trên staging đã chơi hết một ván Cháy Não ở khổ 375 px và đóng khảo sát quay lại. Các ảnh dưới đây dùng chính bundle staging, với Safari/Threads giả lập và DB tạm riêng.
- 375 px VI. [Safari có dòng góp ý](qa-staging/safari-fixture-375-vi.jpg) · [Threads ván 1 có popup](qa-staging/threads-round1-fixture-375-vi.jpg) · [Threads ván 2 có nút Safari và dòng góp ý](qa-staging/threads-round2-fixture-375-vi.jpg).
- Threads ván 2. Nút Chơi lại ở `x=24, y=658, 327×58` khi chờ server, khi dòng xuất hiện và sau khi bấm ✕. Không xuất hiện popup tự động ở ván này.
- [Safari giả lập 1280 px EN](qa-staging/safari-fixture-1280-en.jpg). Nút Play again giữ `x=384, y=746, 512×58` trong lúc chờ và khi dòng hiện. Bấm dòng mở được khảo sát. Nhãn ✕ đúng copy đang chờ duyệt.
- Chưa thử luồng Threads → Safari và mở từ icon trên iPhone thật. Đã kiểm phần chặn ở API staging và bộ kiểm thử server.

TS app/server, export web staging, 1.256 lượt render i18n và bộ quét 2.085 key đều qua. Hồi quy 152/152 mục qua trên `929ca06`. Lượt đầu có 151 PASS và `training-net` thiếu bản web tại `dist`. Chạy lại `training-net` với bản export thì qua kiểm tra HTTP và header `noindex, nofollow`. [Log lượt đầu](qa-staging/regression.log) · [Log kiểm lại](qa-staging/training-net-recheck.log).

Production cần lệnh riêng của Huy.

## QA iPhone thật 13:22 VN

Ảnh của Huy cho thấy popup “Bạn quay lại vì điều gì?” trong Threads trên đúng hostname staging. Bundle live vẫn `3af23da8`. Code ưu tiên trên từng màn giữa các lời mời đủ điều kiện. Popup Safari chỉ đủ điều kiện ở ván đầu mỗi lần mở trang, khi trang nhận diện được app và chưa lưu lần bấm “Để sau”. Thêm icon chỉ đủ điều kiện trong trình duyệt hỗ trợ, ngoài Threads. Server khảo sát kiểm lượt chơi từ ngày trước và chặn phiên chuyển thành công, lần đầu mở icon hoặc phiên đã hiện popup. Việc còn đang ở trong Threads tự nó chưa chặn khảo sát.

Chạy lại bộ test popup budget, escape client và khảo sát quay lại đều qua. Lượt kiểm trực tiếp lúc 13:30:41 VN dùng SQLite chỉ đọc qua console dịch vụ staging vì kết nối xuất dữ liệu đã cấu hình trỏ production. Sự kiện nhận gần nhất 13:22:32 VN. Có đúng một bản ghi mở khảo sát trong cửa sổ 13:20–13:24 VN, khớp một lượt Nước Rút, không có cờ test trùng. Cùng visitor có `prompt_shown` ngày 03/11 lúc 15:03:18 và `prompt_later` lúc 15:03:28 VN.

Ngày 04/11, mở web 13:21:04, kết thúc ván Nước Rút 13:22:08, nút vàng Safari hiện và link chuyển tạo thành công 13:22:09. Web ghi `inApp=threads`, `browserContext=inapp-ios`. Khảo sát được mở và ghi nhận thấy 13:22:12. Các mốc cho thấy nguyên nhân là trạng thái “Để sau” từ lần trước. Không phát sinh lỗi nhận diện Threads hay lỗi tạo link ở lượt này. Đơn vị đối chiếu là một lượt khảo sát, một phiên và cùng mã thiết bị giữa hai ngày.

## QA tái hiện 13:40 VN

Dùng bundle `3af23da8` đối chiếu từng byte với staging, màn hình 375 × 812 và DB tạm có ba hồ sơ giả lập với lịch sử chơi ngày hôm trước. Chơi qua UI trên trình duyệt giả lập Threads/Safari, đối chiếu event và yêu cầu HTTP thật tới server thử nghiệm. Đây là QA giả lập. Lượt iPhone thật có sẵn là ca Huy gửi lúc 13:22.

| Ca | Kết quả và ảnh |
| --- | --- |
| Threads ván 1, chưa bấm “Để sau” | PASS. Một popup Safari. Client chặn khảo sát theo `budget` và không tạo lượt mời. [Ảnh](qa-staging/replay-threads-first.jpg). |
| Threads ván 2, cùng phiên sau khi bấm “Để sau” | PASS. Không bật popup thứ hai. Lời mời lưu tài khoản tạm giữ chỗ dòng góp ý. Sau khi đóng lời mời tài khoản, dòng hiện bên dưới các nút kết quả. [Ảnh](qa-staging/replay-threads-same-session.jpg). |
| Threads mở phiên mới sau “Để sau” | PASS. Một lượt khảo sát được ghi nhận thấy. Nút vàng Safari vẫn có mặt. [Ảnh](qa-staging/replay-threads-return.jpg). |
| Safari nhận link chuyển | PASS. Kỷ lục chuyển thành công. Server trả `escape_arrival` khi thử mở khảo sát và không tạo lượt mời ở đích. Dòng góp ý bị chặn vì nguồn đã thấy hôm nay. [Ảnh](qa-staging/replay-safari-transfer.jpg). |
| Safari mở trực tiếp, ván solo thứ 2 | PASS. Popup Thêm icon hiện. Khảo sát bị chặn lúc cùng màn kết quả và server không tạo lượt mời. [Ảnh](qa-staging/replay-safari-direct.jpg). |

Bốn bộ kiểm thử `result-prompt-budget`, `return-survey`, `survey-client`, `survey` chạy lại đều qua. Không sửa code hay ghi dữ liệu vào staging dùng chung.

# QA trực tiếp production · 03/11/2026, 23:12–23:22 VN

Huy yêu cầu “QA lại tôi xem”, sau đó “tiếp tục”. Production/main giữ `4da309804baeb88fa775fedb235ee0e5889a69a1`; không sửa code, push hoặc deploy thêm.

Đã chơi một trận hoàn chỉnh bằng giao diện giữa IAB và Chrome Android giả lập, rồi kiểm tra lịch sử sau reload và đường phục hồi từ link lỗi. Đây là bằng chứng UI production mới; không thay bằng trận socket automation ở lượt release trước.

| Ca | Kết quả |
| --- | --- |
| Tạo phòng từ IAB | PASS. Nút Tạo phòng mới mở khối mời, mã phòng và thế đối đầu. [Ảnh](01-host.jpg) |
| Sao chép link | UI báo “Đã sao chép”. Clipboard API của IAB trả rỗng, nên chưa xác nhận nội dung clipboard qua công cụ. Link mở trên Android được dựng theo đúng mã đang hiển thị và helper URL; không gọi đây là thao tác paste clipboard thành công |
| Máy có tên nhận lời mời | PASS. ProdQA trên Chrome Android tự vào; IAB thấy đúng tên, hai người, no-history và luật 20 câu. [IAB](02-two-players.jpg), [Android](android-joined.png) |
| Trận qua UI | PASS. IAB nhập 10 câu bằng nút số. Khi browser use bị chặn ở chặng tiếp, tiếp tục phía Android bằng ADB đã được duyệt. Đọc câu từ screenshot, tính đáp án và chạm các nút số trên màn hình; không đọc seed/trạng thái ẩn hoặc gửi answer qua API/socket. Một phần dùng Vision OCR cục bộ với log [từng câu](android-ui-answers.jsonl); các câu căn được xem ảnh rồi nhập thủ công |
| Kết thúc | PASS. ProdQA thắng 1–0, 24 câu đúng gồm 20 chính + 4 câu phạt; đẩy sang QA production 12 câu. Phía IAB có 10 câu đúng. Thời gian 6:03.86 có nhiều lần dừng quan sát/công cụ, không phải benchmark tốc độ. [Kết quả](04-result-android.png) |
| Reload và lịch sử | PASS. Android Refresh → Home → bấm Đấu1v1, phục hồi cùng phòng và hai người. Thẻ hiển thị 1 trận từ03/11, tỷ số1–0, một dấu thắng và “Trận trước bạn thắng. Giữ phong độ nhé!”. [Ảnh sau reload](06-history-resumed.png) |
| Link không tồn tại | PASS. Sau rời phòng, mở `vs=000000` với tên đã nhớ → lỗi “Không vào được phòng”, vé đóng, ba đường tiếp tục. URL bỏ riêngvs, giữUTM/hash. [Ảnh](07-invalid-link.png) |
| Tạo phòng từ lỗi và rời | PASS. Tạo phòng mới mở khối mời; rời phòng về sảnh thường. [Tạo mới](08-create-after-error.png), [Đã rời](09-left-room.png) |
| Health | Production ready/writable, errornull; mainremote vẫn4da3098. Báo cáo đã hoàn tất275.420ms, cache1/idle, lastFailurenull/discard1. Đây là một lần hoàn tất, không chứng minh dashboard hết chậm. [JSON](health.json) |

## Phát hiện và giới hạn

- Lỗi baseline tiếp tục tái hiện: phòng chỉ một người hiển thị hướng dẫn đấu máu; đủ hai người trở về đúng vs6/20 câu. Lượt trước đã đối chiếu nguyên điều kiện với cf375ab. Không coi là luật vs7 đã mở lại; chưa sửa trong lượt QA này.
- Browser IAB hoạt động đầu lượt, sau10câu công cụ báo local browser use disabled. Không bypass qua Safari/user tabs. Android vẫn dùng ADB đã được Huy duyệt; một số lần accessibility chỉ trả WebView rỗng, dùng screenshot để quan sát. Không reset storage, đổi bảo vệ hoặc sửa tài khoản người chơi.
- Android Pixel_8 giả lập, Android16/API36, Chrome133.0.6943.137. Chưa thử iPhone, Android vật lý hay Threads→Chrome trong lượt này. Chưa chạy lại toàn bộ VI/EN375/1280 hoặc dashboard có khóa.
- Đây là QA UI, không phải phân tích người chơi mới hoặc DB read-back mới. Các lượt có `utm_source=qa-live-20261103`, hai tên QA production/ProdQA, phòng và thời gian trong ảnh để truy vết. Cờtest production chưa được thêm; cần loại marker/identity QA khi phân tích, không coi dashboard tự loại. Bằng chứng read-back của release trước vẫn ở [release](../codex-batch-production-2026-11-03/README.md).
- Phía Android đã rời cả phòng trận lẫn phòng tạo lại. IAB mất quyền điều khiển ở giữa lượt, không thực hiện thêm thao tác trên tab đó; tab tạm của công cụ tự đóng cuối lượt.

Ảnh chính để Huy review: [kết quả](04-result-android.png) và [lịch sử vẫn giữ sau tải lại](06-history-resumed.png).

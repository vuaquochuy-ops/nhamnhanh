# Điều tra vào phòng 1v1 — 18/11/2026

**Kết luận:** lỗi còn lại chủ yếu gắn với vòng đời phòng: link trỏ tới một phòng đang sống trong RAM, không phải lời mời lưu bền. Bản 14/11 đã sửa nhận lại ghế và giữ ghế mất kết nối 10 phút; chưa làm link sống qua việc đóng phòng/restart. Đồng thời, bộ đo đang bỏ sót lượt bấm trước kết nối, lỗi kết nối và một số lần khôi phục ghế thành công. Không thể diễn giải “không có sự kiện thử vào” thành “không bấm”.

## Nguồn và cửa sổ

- Snapshot mới **18/11/2026 16:19:16.376 VN**, nhận cuối **16:15:36.496 VN**; 36 bảng / 14.616.165 dòng, missing rỗng. SHA-256, gzip/CRC, SQLite quick_check và counts qua; SQLite local đã cập nhật. [Kết quả pull](pull-result.json).
- Đọc SQLite `mode=ro`, lọc research_flags.is_test và danh mục QA: 209 định danh đầu vào, 50 visitor có sự kiện mời bị loại. Không có cờ không chứng minh tất cả còn lại là người thật.
- Bản cũ 15:52 tái hiện đúng 109/554 = 19,68%, 249/554 không ghi nhận thử vào. [Aggregate gốc đã tái hiện](baseline-1552.json). Bản này là số tổng hợp, không giữ thêm raw SQLite cũ.
- Code đọc tại `work/web-qa40-20261118`, `claude/web-qa40-20261118` @`d262bd4`, tracked sạch. Đã fetch main `e115899`; năm module được audit không khác main đã fetch. Git ref không tự là bằng chứng rollout; đối chiếu phạm vi release 14/11 tại [release đã ghi](../versus-production-2026-11-14/README.md). [Provenance source và kiểm tra](source-check.json).

## 1. Số hiện tại và mẫu số

Theo đúng cách tính báo cáo cũ: mỗi visitor lấy ngày mở lời mời đầu tiên, xét các sự kiện cùng ngày VN; cohort ngày 14–18/11. Một visitor có thể mở nhiều link/phòng trong ngày, mã phòng không có trong export telemetry.

- **560 thiết bị mở link; 307 có thử vào; 110 từng gặp lỗi = 19.64%.** Chia cho những thiết bị có thử vào thì là **35.83%**, không phải 19,64%.
- **253 thiết bị có join_ok**, gồm **56 thiết bị vừa gặp lỗi vừa có join_ok trong ngày**. Không được coi 110 là số người bỏ cuộc hoàn toàn, cũng không được khẳng định 56 đã sửa đúng phòng lỗi: có thể là phòng khác/lượt khác.
- **253 thiết bị chưa ghi nhận thử vào = 45.18%.** Đây là khoảng trống sự kiện, không phải số đã quan sát bấm/không bấm nút.
- Lỗi đầu tiên có 105 `joinVia=link`, 5 `joinVia=code`: báo cáo cũ có lẫn lỗi nhập mã khác sau khi mở link trong ngày.
- Cửa sổ gần lượt mở hơn: 1030 lượt `invite_open` sau backend ready 14/11 01:58:29, giới hạn cùng tracking session, tối đa 30 phút và trước lần mở kế tiếp cùng session. 671 có thử vào, 213 có lỗi, 459 có join_ok. Lỗi trên lượt có thử vào **31.74%**. Đơn vị này khác cohort thiết bị bên trên và vẫn chưa chắc là cùng phòng.

### Nhóm gặp lỗi nhưng chưa ghi nhận join_ok cùng ngày

**54/560 thiết bị (9,64%)**, tách khỏi 56 thiết bị vừa lỗi vừa có join_ok. Phân loại theo lỗi đầu tiên của mỗi thiết bị:

| Lỗi đầu tiên | Thiết bị |
|---|---:|
| Phòng đủ ghế / danh tính khác | 25 |
| Chủ rời hoặc chuyển phòng | 13 |
| Chủ mất kết nối quá thời gian giữ ghế | 5 |
| Không rõ lý do | 11 |
| **Tổng** | **54** |

Đây là “chưa ghi nhận join_ok trong ngày”, chưa xác nhận cả 54 hoàn toàn không vào được vì đường resume có thể thiếu join_ok. 56 thiết bị có join_ok cũng có thể vào một phòng khác. Không dùng 9,64% để tuyên bố đạt đích lỗi ≤12% vốn tính mọi thiết bị từng gặp lỗi. [Số tổng hợp đối chiếu](failure-outcome-breakdown.json).

## 2. Vì sao phòng vẫn báo lỗi

Đếm theo **lỗi đầu tiên của 110 thiết bị trong cohort trên**; tổng các hàng bằng 110.

| Nhóm | Thiết bị | Diễn giải được bằng log + code |
|---|---:|---|
| Phòng đủ hai ghế, server thấy danh tính khác | 37 | Chưa chứng minh người thứ ba thật; đổi browser/danh tính cũng có thể bị xếp ở đây. |
| Chủ rời phòng / chuyển phòng | 35 | Code đóng phòng ngay; create/join phòng khác cũng gọi leaveRoom. |
| Không tìm thấy, không còn lý do đóng | 19 | Không thể gán hết cho restart. Bộ nhớ lý do đóng cũng ở RAM, hết hạn sau 30 phút và tối đa 1.000 mục. |
| Chủ mất kết nối quá thời gian giữ ghế | 11 | Cả expired và not_found có thể cùng là host_timeout; nhãn expired chỉ giữ 5 phút sau đóng. |
| Phòng đã kết thúc | 4 | Code có đường đóng phòng với match_end. |
| Cùng browser hoặc thiếu trường | 4 | 2 same_browser; 1 full và 1 not_found thiếu failDetail. |

Đối chiếu code:

- `server/index.ts:110–117`: `rooms`, `closedRooms`, `lobbySessions` ở RAM; grace 600.000 ms. Mã URL sáu số gắn trực tiếp với phòng.
- `server/index.ts:292–318`: host rời phòng chờ làm đóng phòng ngay. `create` ở dòng 483 và `join` ở dòng 529 cũng gọi `leaveRoom(p)`, nên **host_left không chỉ là chủ bấm nút Rời phòng**. Không có log thao tác host tương ứng trong export để chia chính xác từng trường hợp.
- `server/index.ts:498–534`: phòng hai người trả full; other_person là phép kiểm owner khác, không phải xác minh một người thứ ba. Server giữ ghế mất kết nối nên full cũng không có nghĩa hai người đang online.
- `server/index.ts:846–861`: shutdown báo cập nhật cho người đang kết nối, đóng phòng rồi thoát. Sau restart không còn phòng/lý do đóng cũ; người bấm link cũ nhận not_found/unknown. Không có bằng chứng để gán riêng 19 ca unknown đều do restart.
- `src/screens/versus/VersusInviteParts.tsx:89–102`: mọi not_found/expired ở màn phục hồi đều dùng câu “chủ phòng giải tán”, kể cả unknown hoặc timeout. **Giao diện đang nói cụ thể hơn bằng chứng server cung cấp.**

Nới giữ ghế đã xử lý một phần timeout/same-owner; không xử lý phòng đã đóng, phòng đủ ghế hoặc mất RAM. Đây là lý do hai lỗi cũ giảm mà tổng lỗi vẫn gần 20%.

## 3. Bên trong nhóm “45% không bấm”

Đếm trên **253 thiết bị không có join-auto/manual/ok/failed trong ngày đầu mở lời mời**:

- 253/253 là khách chưa đăng nhập; **239** mới được quan sát trong vòng 5 phút quanh lần mở đầu. Code yêu cầu người chưa lưu tên nhập tên rồi bấm vào; chưa đo thao tác nhập tên nên **không biết bao nhiêu người dừng ở ô tên**. Đây là hướng cần đo, chưa phải nguyên nhân đã chứng minh.
- Nối `escape_redemptions` từ browser nguồn tới đích: **13 thiết bị nguồn** có đổi browser được server ghi nhận trong cửa sổ 30 phút; **10 thiết bị nguồn** nối tới browser đích có join_ok. Vì đổi visitor, báo cáo cũ coi browser nguồn là không thử vào. Không bảo đảm join_ok đích là đúng cùng mã phòng vì telemetry thiếu mã phòng.
- **8 thiết bị** có `room_view` 1v1 trong ngày dù thiếu các sự kiện thử vào; bộ đo thành công không bao phủ đầy đủ đường khôi phục. Các nhóm này có thể chồng nhau, không cộng trừ như các nhóm độc lập.
- **23 thiết bị** có client_error sau khi mở link trong ngày. Trường hiện có chỉ ghi `status=runtime`, không có loại lỗi/stack; chưa chứng minh crash, màn trắng hoặc nguyên nhân gây không vào.
- Gộp duy nhất các visitor được server nối qua chuyển browser: cohort còn **530 nhóm thiết bị nối được**, tỷ lệ chưa ghi nhận thử vào **43.02%**, vẫn lớn. Đây không phải đếm người xuyên mọi thiết bị.

Theo cửa sổ lượt mở 30 phút: Android in-app chỉ **59/164** lượt có thử vào (36,0%), so với Chrome Android **109/182** (59,9%) và iOS in-app **250/328** (76,2%). Trong 105 lượt Android in-app không thử vào, có 79 sự kiện auto_fallback và 30 lượt có client_error. Đây là tín hiệu để kiểm tra chuyển Chrome; không phải 79 lỗi chuyển, cũng không chứng minh tương quan là nguyên nhân.

## 4. Các khoảng mù đã tái hiện bằng code thật

1. **Bấm trước khi online:** `VersusFlow.tsx:132` chỉ setManual(true); action invite_join_manual chỉ ghi ở dòng 61 sau khi online, guard chuyển browser cho phép và v.join nhận yêu cầu. Vì vậy đã bấm vẫn có thể nằm trong nhóm “không thử vào”. Probe đã bấm, mô phỏng offline sau đó: không có manual, cũng không có invite_join_failed.
2. **Lỗi handshake/HTTP/socket:** `useVersus.ts:277–296` tự thử lại rồi hiện lỗi kết nối; chỉ nhánh gói `error` server ở dòng 250–255 ghi invite_join_failed. Hết giờ/mạng hỏng không được đo cùng cách. Đây là khoảng mù của tỷ lệ lỗi, không phải bằng chứng 253 ca đều lỗi mạng.
3. **Khôi phục ghế:** `useVersus.ts:166` chỉ ghi join_ok nếu đang pending join. Một snapshot phòng trả về qua resume có thể vào phòng mà không ghi join_ok. Probe membership được khôi phục tái hiện không có auto/ok mới.
4. **Guard chuyển browser:** `browserEscape.ts:147–148,175–181` chặn join khi document hidden, đang chuyển, hoặc autoEscapeLeft; cờ autoEscapeLeft không reset trong module. Manual cũng đi qua guard này. Chưa có sự kiện cho biết nhánh nào chặn, nên không phân bổ được tỷ lệ thực tế.

[Probe tái hiện](reproduce.cjs) dùng lại harness hook của repo, không sửa game. `node reproduce.cjs` từ thư mục này hoặc chạy đường dẫn từ hub.

## 5. Hướng xử lý đề xuất — chưa triển khai

- **Vòng đời lời mời:** lưu trạng thái lời mời/phòng chờ bền và ánh xạ tới phòng sống; phục hồi sau sự cố/restart khi chủ hợp lệ quay lại. Chủ chủ động đóng thì vẫn tôn trọng đóng phòng. Tham số TTL/luồng nhận lời mời cần chọn riêng; [draft lời mời bền](../../docs/growth/versus-invite-loop-draft.md) có sẵn nhưng chưa là policy production.
- **Kiểm trạng thái trước nhận chỗ:** người mở link biết phòng đầy/chủ vắng/đóng trước khi nhập tên; phân biệt trạng thái phòng không khả dụng và lỗi kỹ thuật. Không đổi mẫu số để tuyên bố đạt ≤12%.
- **Kết nối và đo:** ghi tap ngay khi bấm, trạng thái nhập tên chỉ dạng cờ (không tên thô), các mốc handshake/identity/socket, lỗi hết giờ, guard bị chặn và thành công cả resume. Thêm mã lời mời/phòng dạng băm được server xác minh để nối đúng lượt; nối browser qua redemption trong funnel.
- **Đường tiếp tục:** có thử lại đúng lời mời khi kết nối thất bại, kiểm lại trạng thái khi phòng thay đổi; tránh cùng một câu “chủ đã giải tán” cho mọi not_found. Kiểm đường quay lại WebView Android sau chuyển Chrome thất bại trước khi đổi hành vi guard.

Các đề xuất chưa code, commit, push hoặc deploy. Chưa nghiệm thu Android/iPhone thật hoặc stack runtime từ máy người chơi. Đã kiểm 21 ca client entry, harness invite flow, protocol với server/DB tạm và hai probe khoảng mù; không tạo phòng hay ghi dữ liệu người chơi production.

## Tái tính và giới hạn

`python3 -I outputs/versus-entry-investigation-2026-11-18/analyze.py` từ hub → [aggregate.json](aggregate.json). Cache chọn lọc có ID ở work/analytics/room-entry-20261118, Git ignored, không chia sẻ. Snapshot cũ được thay và thư mục tải tạm được dọn; chỉ giữ SQLite mới để phân tích tiếp.

Đơn vị thiết bị/tracking session, không phải người hoặc phòng. Chỉ dùng sự kiện đã nhận trước snapshot, không coi thiếu telemetry là không hành động. Không có mã phòng trong invite events/export và không có nhật ký sống của host để kết luận từng ca. Ngày 18/11 chưa đủ ngày; cohort trước/sau còn lệch tệp traffic và phiên bản, không phải thử nghiệm tác động nhân quả.

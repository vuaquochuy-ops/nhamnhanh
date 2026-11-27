# Luồng mời bạn 1v1 và đo thế hệ tiếp theo

Trạng thái: **Draft — đề xuất cho Huy review, 31/10/2026.** Chưa duyệt tham số/copy, chưa code hay phát hành. Yêu cầu hiện tại là đề xuất luồng và phép đo; không phải ủy quyền deploy. Dựa trên [phân tích snapshot 31/10 16:59:17 VN](../../outputs/versus-organic-growth-2026-10-31/README.md); không kéo/query dữ liệu người chơi mới trong lượt thiết kế này.

## Mục tiêu và giả thuyết

Người chơi A rủ được B vào một trận thật, B có trải nghiệm đủ để muốn rủ C. Tối ưu cả bước A→B và B→C; số lần mở share sheet không thay thế được số người mới thực chơi. Ở snapshot nguồn, cặp đấu lại nhiều nhưng ít quay ngày khác, và chưa thấy lan tiếp ở 19 ứng viên đủ bảy ngày. Vì vậy ưu tiên làm lời mời bền, vào đúng chỗ, tạo cơ hội mời tiếp ngay sau trải nghiệm đầu.

Phạm vi đề xuất: cải thiện onboarding/mời trên flow hiện hữu; giữ vật liệu/component đã duyệt, luật vs6, bảng câu hỏi, cách tính điểm, sẵn sàng/đếm ngược và safety. Bản đầu mở web để người nhận chơi ngay; người gửi có thể ở web hoặc native. Universal link mở app là bước sau nếu cần; không mặc định binary hiện tại đã hỗ trợ lời mời mới.

## Luồng cụ thể

### 1. A tạo lời mời

- Từ 1v1, CTA chính **Mời bạn vào đấu**; nhập tên nếu chưa có, nhớ tên hiện có. Nhập mã thủ công vẫn là đường phụ.
- Server tạo lời mời có mã ngẫu nhiên riêng, xác nhận lưu thành công rồi mới cho chia sẻ. Ví dụ hình dạng URL: `/v/<opaque-token>`, không chứa owner ID/account hoặc capability khôi phục của chủ phòng.
- Trang chờ có **Gửi lời mời**, **Sao chép link** và mã phòng nếu phòng đang tồn tại. Không dùng mã sáu số làm mã attribution bền.
- Tin nhắn mẫu: **“Đấu nhẩm với tôi một ván không? Bấm link vào chơi luôn: [link]”**. Link preview dùng nhận diện Nhẩm Nhanh và lời mời, không cần ảnh kết quả hay lời hứa về thời lượng trận chưa được kiểm chứng.
- Sau khi gửi, chỉ dẫn ngắn **“Quay lại đây để đón bạn.”** Link tạo xong vẫn dùng được nếu người dùng hủy share sheet; hủy không được báo thành đã gửi.

### 2. B mở link

- Mở thẳng trang **“Huy rủ bạn đấu nhẩm”**, tên người mời được server xác minh và hiển thị an toàn; không qua menu chọn chế độ.
- Một ô tên khi chưa có; một CTA **Vào phòng**. Không bắt đăng ký/tải app. Hiển thị cách chơi hiện tại thật ngắn, có mở thêm khi cần.
- GET/preview link chưa chiếm chỗ. Chỉ thao tác Vào phòng mới gửi yêu cầu nhận lời mời. Server giữ tối đa một người nhận khác host cho mỗi lời mời, xử lý claim đồng thời nguyên tử và retry idempotent.
- Khi cả hai có mặt, dùng phòng chờ và hành động **Sẵn sàng** hiện hữu. Mở link không tự bật ready hoặc tự bắt đầu trận.

### 3. Chịu được việc đổi ứng dụng và mở link muộn

Lời mời phải tách khỏi vòng đời WebSocket/phòng RAM hiện tại. **Đề xuất hiệu lực lời mời 24h**, lưu bền ở server và có thể hủy; đây là tham số thử. Không hứa phòng hay trận đang chơi được giữ sống 24h.

- A chuyển sang Zalo/Messenger, socket/phòng hết grace: lời mời và người nhận đã xác nhận vẫn còn. Khi A quay lại cùng danh tính đã xác minh, server gắn vào phòng hợp lệ hoặc dựng phòng chờ mới cho đúng A/B. Không phục hồi trận đang chơi qua restart.
- A vắng: nói thật **“Huy chưa có mặt”**, cho B sao chép lời nhắn **“Tôi vào rồi, quay lại đấu nhé: [link]”** để gửi vào cuộc chat đang dùng; có đường **Chơi một mình** và đường quay lại lời mời. Không tuyên bố đã nhắn hay gửi notification tự động.
- Nếu đi chơi solo, chỉ mời quay lại khi giao diện có thể nhận trạng thái; không tự ngắt ván hoặc tự bắt đầu đấu. Không hứa thông báo nền khi chưa có hạ tầng.
- Link đã có người nhận khác: **“Lời mời này đã có người nhận”**; không cướp chỗ, có Tạo lời mời mới/Chơi một mình.
- Hết hạn/hủy: báo đúng trạng thái và hai đường tiếp tục tương tự, không bắt nhập lại mã chết. Người mở link hết hạn chưa đấu không được tính là người mới thực chơi từ lời mời.
- Host chưa xác minh lại được danh tính: giữ pending/retry, không nhận quyền chỉ bằng token link công khai. Safety/block/report hiện có tiếp tục được kiểm tra.

### 4. Sau trận đầu: B được mời trở thành người mời

- Giữ kết quả và CTA **Đấu lại** hiện tại làm hành động chính.
- Thêm một hành động phụ nhìn thấy được: **Mời bạn khác**; ghi rõ lựa chọn này rời phòng hiện tại. Không chen popup trước kết quả hay bắt share để xem kết quả/chơi tiếp.
- Bấm chọn mới rời phòng cũ và tạo lời mời của chính B; nếu lỗi lưu, cho retry, không giả đã tạo/gửi thành công. Trạng thái rời phòng được báo đúng cho A.
- Tin nhắn B có thể dùng ngay: **“Tôi vừa đấu nhẩm. Dám thử một ván không? [link của B]”**. Dùng cho cả thắng/thua; không bịa điểm, percentile hay danh hiệu.
- Đây là cơ hội mời sau trận đầu, không phải hạn chế chỉ được mời một lần. Khi B rời phòng tự nhiên, sảnh tiếp tục có Mời bạn vào đấu. Không lặp modal thúc ép sau mỗi trận.
- Khi C vào bằng link mới, trải nghiệm lặp lại. Nếu B chỉ chuyển tiếp link của A, hệ thống chỉ biết link do A tạo; không ghi nhầm thành B→C.

## Chuỗi attribution và định nghĩa người mới

Server lưu lời mời mới của B với `inviter_owner=B` được xác minh. Khi B được ghi nhận là người chơi mới đến từ A, lưu acquisition edge A→B riêng; lời mời của B tra edge này để suy thế hệ. Không dùng tên người chơi hoặc query string tự khai owner để dựng cây.

Phân biệt ba nhóm tại thời điểm nhận lời mời, dựa toàn bộ lịch sử có thể nối trước đó:

1. **Mới được quan sát qua lời mời:** first seen của thiết bị/bản cài thuộc lượt mở lời mời này, chưa có lịch sử owner/thiết bị đã biết. Đây là lớp acquisition nghiêm ngặt.
2. **Đã ghé, chưa chơi:** đã có visit trước đó, nhưng chưa từng có gameplay hợp lệ. Đo riêng là chuyển đổi thành người chơi mới; không đổi nguồn ghé đầu tiên thành friend.
3. **Đã từng chơi:** quay lại hoặc đổi đối thủ, là reactivation/engagement; không tăng người mới. Thiếu định danh/không đủ lịch sử để phân loại nằm nhóm unknown riêng.

Chỉ lập edge người mới thực chơi khi B nhận lời mời, vào trận với đúng A, server xác nhận cả A và B có ít nhất một lần gửi đáp án được engine tiếp nhận. Không cần lưu nội dung đáp án cho attribution. Theo dõi finish và D1/D7 riêng; gõ một chữ số, join hay nhìn trang chưa đủ activation.

Mỗi child có tối đa một acquisition parent: lời mời được nhận và gắn trực tiếp với ván đầu có gameplay hợp lệ của child. Nếu nhiều lời mời, chọn ván đầu theo thời gian/sequence server, giữ các touch còn lại để phân tích hỗ trợ. Nếu B đã được quan sát qua một lời mời khác hoặc content trước touch được chọn, xếp đúng nhóm 2, không nhận là acquisition nghiêm ngặt của parent mới. Lời mời nhận rồi phải dẫn đến activation trong 24h kể từ nhận và trước khi lời mời hết hạn; đây là cửa sổ attribution thử, khóa theo version. Sau đó có thể ghi assisted conversion nhưng không đổi tử số chính.

Lưu first source content và referral touch riêng. Nối alias khách→account trước khi báo cáo; nếu lộ history cũ, phân loại lại và giữ provenance, không cộng lại người mới. Tự mời mình/cùng canonical owner không tạo edge. Không suy người duy nhất xuyên thiết bị nếu không nối được; báo cáo theo owner/thiết bị có quan sát. Loại cờ test hiện hành, công bố coverage; nếu flag trống không gọi là đã sạch QA.

G0 là seed không có parent đã xác nhận trong phiên bản đo; không mặc định là người dùng lâu năm. A→B là G1; B→C là G2 nếu B đã có acquisition edge trước khi tạo lời mời dẫn đến C. Dùng activation time/sequence để ngăn vòng lặp và không gắn thế hệ ngược sau khi đã chơi. Báo riêng cây acquisition nghiêm ngặt và cây kích hoạt người chưa từng chơi, tránh trộn hai định nghĩa.

## Những sự kiện tối thiểu

Dùng version riêng `versus-invite-v1`; các tên sau là đề xuất, chưa có trong export hiện tại. Không thay nghĩa `room_create`/`room_join` client cũ.

| Mốc | Nguồn tin cậy | Vai trò |
| --- | --- | --- |
| Invite created | Server | inviter, invite ID ngẫu nhiên, created/expires, entry surface, version |
| Share/copy attempt, resolved/cancel/failed | Client | Đo thao tác gửi; không biết số người nhận thực tế |
| Invite page rendered | Client, đối chiếu request server | Lượt người thật xem trang; preview/crawler/request không đủ vào mẫu activation |
| Invite accepted | Server | invite, recipient owner, accepted time, classification evidence; khác opened |
| Room joined | Server ack | invite, encounter, hai owner đúng; lưu failure reason khi không vào được |
| First accepted answer | Server | match, actor, timestamp; booleans đủ xác nhận gameplay, không lưu đáp án vào attribution |
| Match finish/terminal | Server | Một match ID một lần; finish/leave/disconnect/cancel tách riêng |
| Result invite CTA exposed/pressed | Client | Biết người được mời có thấy và dùng cơ hội mời tiếp; có app/build/experiment |
| Referral activated | Dẫn xuất từ server facts | Edge parent→child, lớp mới, thế hệ, thời điểm, version; unique child |

Share API trả thành công không chứng minh tin nhắn đã đến hoặc có người đọc: [MDN Navigator.share](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share) mô tả điểm resolve khác nhau theo nền tảng. UI cần share sheet khi hỗ trợ và copy link dự phòng; preview link không tự claim phòng. Các yêu cầu export/allowlist, auth và chính sách tracking hiện hành phải được tích hợp đúng khi triển khai, không tự có chỉ vì thêm tên event.

## Bảng đo để biết B có kéo thêm C

Chọn **168h từ activation của B** làm cửa sổ theo dõi lan tiếp, chỉ đưa B đủ 168h vào mẫu đã chốt. C chưa có đủ cửa sổ để xem mời D nằm pending riêng. Chỉ tính activation child xảy ra trong cửa sổ parent; không kéo dài cửa sổ khi có số đẹp.

| Chỉ số | Công thức và mẫu số |
| --- | --- |
| Yield G0→G1 | G1 mới thực chơi / toàn bộ G0 được đưa vào cohort lúc có cơ hội mời, gồm không tạo/gửi lời mời; chỉ số trên người đã gửi báo phụ |
| Open→accept→gameplay→finish | Unique recipient/owner qua từng mốc gắn đúng invite và match, trong cửa sổ attribution; unknown và thiếu telemetry riêng |
| **R7: tỷ lệ người được mời kéo tiếp** | Số B G1 tạo được ≥1 C mới thực chơi trong 168h / toàn bộ B G1 đủ 168h, kể cả không thấy/bấm CTA hoặc không tạo invite |
| **K7: số bạn mới thế hệ sau trên mỗi B** | Tổng C G2 mới thực chơi, khử trùng / toàn bộ B G1 đủ 168h. Không chia riêng cho B đã share |
| Cycle time | Thời gian activation B→activation C; trung vị/p90 khi có mẫu; khác thời gian mở link→chơi |
| Chất lượng C | Finish, chơi tiếp, D1/D7 bất kỳ mode; chỉ cohort đủ ngày VN; báo cả 1v1 riêng |
| Độ phủ dữ liệu | Tỷ lệ invite/match/owner nối được, unknown identity, thiếu terminal, lỗi ack và flags |

Ví dụ **hoàn toàn minh họa**: 100 B đủ 168h, 12 B mang về 18 C mới thực chơi → R7=12%, K7=0,18. Nếu chỉ chia 18 cho 12 người mời có kết quả sẽ thành 1,5 và che mất phần lớn B không lan tiếp. Làm cùng phép tính cho G2→G3 khi C đủ cửa sổ; có một C chưa chứng minh vòng tự duy trì.

Tử số chính dùng lớp acquisition nghiêm ngặt; lớp đã ghé nhưng chưa chơi và returning báo song song. K7>1 nếu có là tín hiệu số con trung bình vượt một trong cohort/cửa sổ này, chưa đủ kết luận toàn game tự tăng trưởng: cần lặp lại qua thế hệ, nguồn và chất lượng người mới, với coverage đủ.

## Thử nghiệm để biết CTA mời tiếp có tạo tăng thêm không

1. Triển khai và QA hạ tầng invite/edge trước; chạy pilot kiểm tra log, không kết luận uplift. Dùng pilot lập baseline/phân phối để chốt MDE, cỡ mẫu và lịch tuyển trước thử nghiệm chính. Bảy ngày pilot là lịch dự kiến kiểm tra chất lượng, không phải bảo đảm đủ mẫu.
2. Thử nghiệm UX mới, độc lập với A/B luật máu đã retire: tất cả có cùng link vào đúng lời mời và cùng luật vs6. Tại kết quả trận finish đầu tiên của người mới được mời, gán owner 50/50 cố định: control có flow/đấu lại/sảnh như nhau; treatment thêm CTA Mời bạn khác trên kết quả. Sảnh vẫn có cách mời ở cả hai nhóm.
3. Chỉ số chính = số C mới thực chơi trong 168h sau assignment / **mọi B được gán**, kể cả B không share hoặc không có C. Neo cửa sổ assignment cho thử nghiệm, không nhầm với R7 descriptive neo activation. Tính người trùng/danh tính cùng network, giao thoa link và phân bổ lệch; không coi các cặp có chung người là độc lập.
4. Theo dõi bảo vệ: số trận hoàn thành/người được gán, đấu lại với bạn ban đầu, lỗi vào phòng, người nhận bỏ khi host vắng, thời gian từ link tới thao tác đầu và block/report. CTA có thể khiến rời phòng đang vui; tăng share nhưng giảm trải nghiệm không tự là thắng.
5. Chờ hết cửa sổ người cuối cùng, kiểm tra coverage và bất định theo phân phối đếm/cụm. Không chốt thắng vì share tăng hoặc vì một ngày có nhiều C. Nếu mới đủ mẫu để mô tả, ghi đúng chưa đủ lực kết luận; không hồi tố pilot thành main.

## QA bắt buộc khi triển khai sau này

- A→B→C→D tạo đúng edge/thế hệ, B chỉ forward link A không thành edge B→C.
- B không share vẫn trong mẫu số R7/K7/ITT; C mở nhiều lần/chơi nhiều trận chỉ đếm một người mới.
- Link preview không claim hoặc activation; self-invite, existing player, account alias và unknown phân loại đúng.
- Hai B/C mở/accept đồng thời không cướp chỗ; lỗi network retry không tạo hai invite/room/edge.
- Host đi app nhắn tin quá 60s rồi quay lại, guest vào trước host, server restart/hết hạn/hủy đều có lối tiếp tục đúng. Lời mời bền không biến thành cam kết giữ live match.
- Hai thiết bị thật, Safari/Chrome mobile và trình duyệt trong ứng dụng nhắn tin; copy fallback và return-link hoạt động. Cửa sổ 24h/168h và ngày VN đúng biên, pending không thành thất bại.

## Nguồn và trạng thái

- Source đối chiếu read-only: `work/admin-report-memory-20261030`, nhánh `codex/admin-report-memory-20261030`, HEAD `c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c`, sạch lúc đọc. RoomView/LobbyView/VersusFlow/useVersus và group invite là nguồn hành vi hiện hữu; helper group không phải bằng chứng 1v1 đã có durable invite.
- [Quyết định phục hồi phòng chờ 24/10](../decisions/2026-10-24-versus-entry-recovery.md) chỉ giữ phòng offline 60s, capability riêng và room RAM; [quyết định dừng B 27/10](../decisions/2026-10-27-versus-retire-combat.md) vẫn có hiệu lực.
- Giữ approved design theo [design index](../design/README.md). Lượt này chỉ đề xuất behavior/copy/measurement, không dựng giao diện hoặc thay component. Không tạo nguồn PRODUCT/DESIGN cạnh tranh với tài liệu hub hiện hành.
- Không query snapshot mới, không raw player records/credentials, không thay flags/game/commit/push/deploy. Tham số 24h/168h, mẫu copy, treatment và quy tắc attribution là Draft; cần chốt trước implementation/main experiment.

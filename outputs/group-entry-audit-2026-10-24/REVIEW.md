# Audit vào phòng Đua nhóm — 24/10/2026

**Kết luận:** đã tái hiện friction trên web production. Màn vào phòng buộc người chơi chờ kết nối/xác nhận danh tính xong mới cho bấm Tạo phòng hoặc Vào phòng. Hai lần mở màn từ menu trong lượt thử đều thất bại ban đầu; bấm Kết nối lại sau đó thành công. Đây là mẫu nhỏ trong browser audit, không phải tỷ lệ lỗi người chơi.

Trạng thái: **audit đã thực hiện; phương án sửa là Draft, chưa implement/push/deploy.**

## Phạm vi và nguồn

- Chạy trực tiếp https://nham-nhanh.vercel.app/ bằng in-app browser, 14:23–14:29 ngày24/10/2026, giờ Việt Nam. Ảnh được chụp, lưu và mở lại trong chính lượt audit này. Không dùng ảnh cũ.
- Luồng: menu → kết nối lần đầu → lỗi → retry → tạo phòng; mở link mời vào phòng QA; menu → nhập mã phòng QA lúc đang kết nối → lỗi → retry → bấm vào phòng.
- Tên QA tổng hợp; chỉ tạo một phòng thử, không bắt đầu ván, không gửi lời mời cho ai. Đã rời phòng và trả tên lưu ban đầu khi kết thúc. Hành động UI có thể phát sinh telemetry/room record thông thường; không tải analytics hoặc raw player data.
- Đối chiếu source `game/`: main, HEAD `a681f7c97c2290ed25bbb4d4088795c1c527087a`, sạch trước/sau. `game-ios/`: `codex/app-store-web-parity-20261023`, HEAD `05a862c8c3785b2ad9ff4577f0fac9b1e16e6e0f`, sạch; hai file GroupScreen/useGroup không khác a681f7c. Chưa thử binary iOS.
- Không xác nhận SHA của bundle production trong lượt này. Phân biệt hành vi live đã thấy với cơ chế source local tương ứng.

## Các bước và sức khỏe

| Bước | Thao tác và quan sát | Đánh giá | Ảnh |
| --- | --- | --- | --- |
| 1 | Menu → Đua nhóm: tên đã có, hai nút vẫn khóa, banner Đang kết nối phòng | Friction lớn | 02 |
| 2 | Lần kết nối đầu thất bại; phải bấm Kết nối lại; chưa từng có buổi vẫn nói tổng điểm được giữ | Kém | 03 |
| 3 | Retry thành công: nút mở lại nhưng lỗi đỏ vẫn nói chưa nối lại được | Kém, trạng thái mâu thuẫn | 04 |
| 4 | Bấm Tạo phòng: vào lobby, thấy mã và 1/8 thành viên | Tốt trong ca thử | 05 |
| 5 | Rời phòng, mở link mời chính phòng QA: mã điền sẵn, vẫn thấy form/chờ; sau đó tự vào mà không bấm | Có tự tiếp tục, chờ chưa rõ đích | 06–07 |
| 6 | Rời/menu → mở lại → nhập đủ mã QA khi connecting: Vào phòng vẫn khóa; sau đó lại lỗi kết nối | Friction lớn | 08–09 |
| 7 | Retry thành công: tên/mã giữ nguyên; vẫn ở form, phải bấm Vào phòng; lỗi đỏ chưa biến mất | Kém, yêu cầu theo dõi trạng thái kỹ thuật | 10 |
| 8 | Bấm Vào phòng: vào đúng phòng QA | Tốt trong ca thử | 11 |

Ảnh01 chỉ là ngữ cảnh home; hình dài không chứa trọn điểm vào Đua nhóm nên không dùng làm bằng chứng đánh giá discoverability. Không có đo latency chính xác: khoảng cách thời gian giữa ảnh bao gồm thời gian quan sát/đọc source.

## Phát hiện theo ưu tiên

### P1 — Kết nối trở thành việc người chơi phải quản lý

Bằng chứng: bước1/6, ảnh02/08. Đã nhập đủ tên và mã nhưng CTA không nhận thao tác. Người chơi phải quan sát banner, đợi CTA đổi trạng thái rồi mới hành động. Trạng thái của kết nối kỹ thuật quyết định khi nào được thể hiện ý định vào phòng.

Source: `src/screens/GroupScreen.tsx:146,149` disable theo `g.status !== 'online'`; hook chỉ mount khi GroupScreen được render (`App.tsx:355–359`). Hook khởi tạo socket lúc mount (`useGroup.ts:93–106`), không có connection nhóm sẵn ở menu trong luồng này. Không có pending intent cho tạo/nhập mã; `send` trả false nếu socket chưa OPEN (`196–199`), caller create/join không xử lý false (`233–234`). **Chỉ bỏ disabled sẽ làm mất yêu cầu trong lúc socket chưa mở.**

Đề xuất: tên/mã hợp lệ thì cho bấm ngay; ghi một ý định đang chờ, CTA thành “Đang vào phòng…” hoặc “Đang tạo phòng…”. Khi identity được server xác nhận thì thực hiện, không yêu cầu bấm lại. Có Hủy/Quay lại; thay mã trước khi gửi phải thay đúng ý định, không gửi mã cũ.

### P1 — Lần kết nối đầu không có tự thử lại như người đã có phòng

Bằng chứng: bước2/6, ảnh03/09; cả hai lần đều phải chọn Kết nối lại để tiếp tục.

Source: `useGroup.ts:183–187` chỉ tự retry khi còn trong cửa sổ15giây **và có savedCode**. Chưa có phòng thì rơi ngay vào offline khi socket đóng. Timeout6giây (`99`) chỉ bao giai đoạn mở socket; bị clear ở onopen (`101`), sau đó còn đợi storage/ticket và g_identity. Không thấy deadline cho toàn bộ “sẵn sàng vào phòng”. Đây là rủi ro treo từ source; chưa tái hiện g_identity treo trong browser.

Đề xuất: retry ngắn có giới hạn cả lần đầu, giữ nguyên pending intent/tên/mã, một deadline cho toàn bộ các pha. Khi hết lượt tự thử thì CTA trực tiếp “Thử vào phòng lại”; không buộc kết nối lại rồi bấm vào phòng riêng. Hủy/rời màn phải vô hiệu hóa mọi phản hồi và retry cũ.

### P2 — Báo lỗi còn tồn tại sau khi đã hồi phục

Bằng chứng: bước3/7, ảnh04/10: banner connecting đã mất, cả hai CTA dùng được, dòng đỏ vẫn ghi “Chưa nối lại được. Tổng điểm buổi vẫn được giữ.”

Source: lỗi được set ở `useGroup.ts:187`; retry (`239`) chỉ reset mốc ngắt và key. Không clear error ở đầu attempt (`95`), g_identity (`112–117`) hoặc g_state (`125–130`); error chỉ clear khi đổi phiên/room/startAt ở đoạn134 trở đi. Vì vậy lobby chưa có room giữ lỗi cũ đến lúc nhận room state.

Đề xuất: tách lỗi kết nối khỏi lỗi nhập mã/quyền/phòng đầy; lỗi kết nối được thay ở mỗi attempt và xóa khi sẵn sàng. Lần đầu thất bại chỉ nói “Chưa vào được phòng. Thử lại nhé”; chỉ nhắc tổng điểm khi thực sự đang khôi phục buổi.

### P2 — Link mời vẫn đưa người được mời qua form tạo phòng

Bằng chứng: bước5, ảnh06. Người mở link mời phòng cụ thể vẫn thấy “RỦ HỘI VÀO NHẨM”, CTA Tạo phòng lớn phía trên, đích cần đến nằm dưới. Sau kết nối game đã tự vào đúng phòng — đây là khả năng tốt nên giữ.

Source: autojoin đã có ở `GroupScreen.tsx:67–69`, chờ nameLoaded/tên/online. Tuy nhiên layout `143–149` chỉ đổi nhãn nhỏ thành “Bạn được mời vào phòng”; CTA tạo phòng vẫn chiếm ưu tiên.

Đề xuất: với link mời, đầu màn ghi rõ “Vào phòng 685 163”, tên đã lưu dùng ngay, chỉ một CTA theo đích; khi đủ điều kiện giữ autojoin. Chưa có tên thì hỏi tên, không bắt trải qua luồng tạo phòng.

### P2 — Tạo/vào phòng chưa có trạng thái chờ phản hồi riêng

Source: create/join gửi ngay nhưng không có joining/creating, request deadline hoặc idempotency key phía client (`useGroup.ts:233–234`). UI chỉ biết online/room. Server g_create luôn detach rồi tạo mã mới (`server/groupServer.ts:126–131`). Bấm lặp hoặc tự gửi lại create sau timeout mơ hồ có nguy cơ tạo nhiều phòng. **Chưa tái hiện bấm lặp/mất ack trong browser.**

Đề xuất: chỉ một intent đang chạy, khóa chống bấm lặp sau khi nhận intent và hiện đúng tiến trình. Retry khi chưa biết server đã nhận create phải có cơ chế xác nhận/idempotency; không replay mù g_create.

## Luồng đề xuất — Draft

1. Mở màn → hiện tên/mã ngay; chuẩn bị kết nối nền.
2. Tên/mã hợp lệ → bấm Vào phòng ngay; nhận một intent, hiện “Đang vào phòng…”, có Hủy.
3. Kết nối và danh tính đã xác nhận → gửi join chính xác một lần.
4. Server xác nhận room → hiện lobby; đến đây mới coi đã vào phòng.
5. Thất bại tạm thời → tự thử có giới hạn và giữ intent; hết giới hạn hiện lý do + “Thử vào phòng lại”. Mã sai/hết hạn/đầy/hạn chế người chơi xử lý riêng.

Tạo phòng dùng cùng cơ chế nhưng phải chống tạo trùng. Có thể cân nhắc chuẩn bị connection sớm khi menu đang hiển thị; đây là tối ưu bổ sung, cần quản lý app nền/tab/identity, không thay cho xử lý pending intent và retry. Không bỏ bước xác nhận danh tính/safety hoặc coi cache là quyền vào phòng.

## Accessibility

- Điểm tốt: DOM có nhãn tên/mã rõ; ảnh08 thấy focus viền ở ô mã; disabled được expose trong AX. Không chỉ dùng màu để diễn đạt trạng thái, có chữ đi kèm.
- Rủi ro: banner connecting không có `accessibilityLiveRegion`, trong khi error có polite (`GroupScreen.tsx:141–142`); người dùng screen reader có thể không được báo khi đã sẵn sàng. Chưa thử VoiceOver để xác nhận.
- Lỗi cũ được giữ lại làm thông báo sai cả bằng thị giác lẫn công nghệ hỗ trợ.
- Nút disabled giảm opacity xuống0,4 (`235`), dễ khó đọc; chưa đo contrast và không kết luận WCAG chỉ từ ảnh.
- Khi sửa cần live status cho connecting/joining/error, focus hợp lý khi lỗi/vào lobby, giữ tên/mã và nút hủy truy cập được bằng bàn phím.

## Kiểm chứng cần có khi sửa

Đây là tiêu chí đề xuất, chưa phải bộ test đã chạy:

- Bấm lúc CONNECTING: nhận intent ngay; online sau đó tự vào đúng phòng một lần.
- Kết nối đầu lỗi rồi hồi phục: không mất tên/mã, không phải bấm lại, không còn lỗi đỏ cũ.
- Socket OPEN nhưng identity/room ack không về: deadline hữu hạn, retry đúng pha.
- Bấm nhanh nhiều lần, mất ack tạo phòng, đổi mã, bấm Hủy/rời màn, phản hồi cũ đến muộn: không tạo trùng hoặc tự kéo vào phòng cũ.
- Link mời người mới/chưa tên, người quay lại, có saved room khác: chọn đúng đích, không resume nhầm.
- Mã không tồn tại/phòng đầy/quyền bị hạn chế vẫn báo đúng; phục hồi giữa ván giữ luật/điểm/đồng hồ.
- Đo thời gian từ mở màn và bấm CTA → room confirmed theo từng pha socket/identity/room ack; đo lỗi ban đầu và số lần retry. Không ghi token/tên/mã phòng vào telemetry. Không dùng mẫu audit hiện tại để tính p95 hay tỷ lệ lỗi production.

## Giới hạn

Đã kiểm tra thành công tạo phòng, vào qua link mời và nhập mã cùng một phòng QA. Chưa thử người chơi thứ hai, mạng điều khiển/packet loss, thiết bị iOS thật, VoiceOver, phòng đầy hoặc phục hồi giữa trận. Không xác định nguyên nhân hạ tầng của hai lần kết nối đầu lỗi; có thể nằm ở mạng, transport, server hoặc môi trường browser. Không gọi đó là lỗi Internet hoặc cold start Railway khi chưa có timing/log chứng minh. Không thay app, database cấu hình hay release.

## Ảnh bằng chứng theo thứ tự thực hiện

### Bước1 — chờ kết nối, chưa được thao tác

![02 — kết nối lần đầu](02-group-entry.jpg)

### Bước2 — lỗi lần đầu, retry thủ công

![03 — lỗi kết nối đầu](03-initial-connection-failed.jpg)

### Bước3 — đã online nhưng còn lỗi

![04 — lỗi cũ khi nút đã mở](04-online-stale-error.jpg)

### Bước4 — tạo phòng thành công

![05 — lobby phòng QA](05-create-response.jpg)

### Bước5 — mở lời mời, sau đó tự vào

![06 — link mời đang kết nối](06-invite-entry.jpg)

![07 — lời mời vào được lobby](07-invite-result.jpg)

### Bước6 — mã hợp lệ vẫn khóa, rồi lỗi

![08 — nhập mã khi đang kết nối](08-manual-code-connecting.jpg)

![09 — nhập mã rồi lỗi kết nối](09-manual-connection-failed.jpg)

### Bước7 — retry xong vẫn chờ bấm

![10 — online với mã giữ nguyên](10-manual-online-awaiting-click.jpg)

### Bước8 — bấm mới vào được phòng

![11 — nhập mã vào lobby](11-manual-join-result.jpg)

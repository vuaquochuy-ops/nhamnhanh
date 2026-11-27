# Vì sao vào phòng Đua nhóm chậm — điều tra24/10/2026

**Kết quả:** tìm được một nguyên nhân kiến trúc đã đo được: dù socket đã mở, client chờ API vé safety đi qua Vercel rồi mới gửi `g_identify`. Đường API này chậm hơn đường trực tiếp trong mẫu đo. Đồng thời đã bắt được một ca khựng nhiều giây ngay trên đường trực tiếp/identity; chưa xác định tầng gây khựng. Không có bằng chứng cho kết luận “chỉ cần bỏ bước chờ là hết chậm” hoặc “chắc chắn do DB/coldstart”.

Phạm vi: productiona500a2f, đo mới15:07:22–15:10:31 VN24/10/2026. Checkoutgame/branchcodex/group-entry-retry sạch trước/sau. **Chỉ điều tra, không sửa source/deploy/restart/cấu hình production.** Không mở báo cáo admin, tải database/log người chơi hoặc gọi analytics. CUA ở lượt trước đã báo disabled; không dùng UI hoặc vượt chặn browser trong lượt này. Các phép đo là protocol/HTTP tổng hợp từ máy này, không phải trace phiên iPhone của Huy.

## Luồng hiện tại và điểm buộc chờ

Tại `game/src/net/useGroup.ts:109–149`, lúc mount GroupScreen:

1. Đọc groupcredential/room từ AsyncStorage và POST`/api/safety/socket-ticket` với timeout2000ms; đồng thời mở WebSocket.
2. APIwebHTTPS đi đường cùng origin do `src/account/api.ts:67–69`: trìnhduyệt→nham-nhanh.vercel.app/api→externalrewrite→Railway. WebSocket đi thẳng domain Railway.
3. Sau socketonopen, `await Promise.all([credentials,safetyIdentity])` mới gửi g_identify.
4. Đợi g_identity → gửi g_join/g_resume → đợi g_state mới có phòng.

Do đó socket có thể mở nhanh nhưng chưa được dùng trong vài trăm ms hoặc đến hạn2giây chỉ để đợi vé. Quá trình này chỉ khởi động sau khi mở màn nhóm, chưa được chuẩn bị từ menu. Vé vẫn cần thiết để gắn đúng danh tính/safety theo cookie tài khoản; không được bỏ nó hoặc tự tin cachedowner để đổi quyền.

Thời gian trước join xấp xỉ `max(socketOpen, credentialsReady, safetyTicketReady) + identityRoundTrip`. Các thứ đang chạy song song không được cộng ba lần. Thời gian từ bấm→room còn cộng phản hồi g_join. Retry giúp không phải bấm lại nhưng một attempt treo6giây+backoff1giây vẫn làm tổngthời gian người dùng thấy dài.

## Bằng chứng đo mới

Hai đợt handshake:6lượt pilot và8lượt so sánh route; thêm10lượt ping/HTTP trực tiếp đồngthời. Tất cả guest tổng hợp, không bắt đầu ván. Đã rời các socket/phòng cuối probe; token/cookie/ticket giữ trong RAM và không ghi ra artifact.

| Phần | Quan sát |
| --- | --- |
| Ticket quaVercel | 10mẫu:447–903ms, trungvị462ms |
| Ticket Railway trực tiếp (đầu mỗi handshake và đốichứngpilot) | 10mẫu:56–472ms, trungvị58,4ms; có jitter, không luôn nhanh |
| Socketopen khi routevéquaVercel | khoảng140–200ms trong các mẫu này |
| Identity phản hồi bình thường | thường54–100ms sau g_identify; có các lượt370–380ms |
| g_join trong đợt so sánh | phầnlớn59–62ms, có một lượt453ms; không thấy luật bắt chờ người chơi khác để vào lobby |
| /api/me quaVercel | 8mẫu:524–1508ms; cùng phản hồi Server-Timing tổng handler0,33–0,42ms |
| /api/me Railway trực tiếp | 8mẫu:45,6–48,2ms; handler0,35–0,48ms |
| Ping trực tiếp lúc ổn định | 10mẫu46–50ms; health47–155ms |

Các range lấy từsampleJSON; không phải percentileproduction. Hai nhómroute được đo lầnlượt, không randomize, nên không dùng trungvị hai nhóm để khẳng định tácđộng causal hoặc bảođảm mọi thiết bị tăng tốc cùng mức. Cookie ở haiorigin là guest tổng hợp riêng; không thay cho test tài khoản thật.

Ví dụ đầu đợt đối chứng: socketmở146ms nhưng vé đến~792ms; g_identify chỉ được gửi lúc~781ms theo mốcsocket riêng, identity về878ms. Socket đã mở vẫn nhàn rỗi hơn600ms. Độ chênh mốc12ms giữa vé/socket do hai phép đo bắt đầu lệchnhau, không phải thời gian âm.

Với /me, handler dưới1ms nhưng client đợi hàngtrămms đến1,5giây. Điều này xác định phần trễ lớn **nằm ngoài đoạn handler được đo**: đườngtruyền/proxy hoặc hàngđợi trước handler. Không đủ trace để chỉ đíchdanh PoP/region/hop nào. /me là đốichứng đườngđi, không phải timing SQL của ticket.

## Ca chậm nhiều giây đã tái hiện

Mẫucomparisoni=1, bắt đầu15:08:09,345 VN:

- WebSocketOPEN153,8ms, nhận welcome154ms.
- Ticketproxy200 sau902,6ms.
- Đã gửi g_identify tại902,3ms theo mốcsocket; không nhận được g_identity trong cửa sổ chờ9giây của probe.
- Một POSTtickettrực tiếp sau đó hết hạnsocketHTTP8giây; health trên connectionmới mất7551ms, trong đóDNS/TCP/TLS~95ms, phần lớn chờ headers.
- Các /me lấy sau cahealth đó vẫn handler0,36–0,41ms và đườngtrực tiếp48ms.

Đây là đuôi chậm thật trong probe, **không chỉ do Vercel**. Tuy nhiên request được lấy tuần tự sau identitytimeout nên không tuyên bố cảba chậm đúngcùngmột thờiđiểm hoặc cùng nguyênnhân. Chưa có servertrace/rollinglag đúng cửa sổ để phân biệt request xếp hàng, socket/edge mạng, SQL/IO hoặc process bị nghẽn. Probe không dùng6giâydeadline/auto-retry như clientproduction: nó cốý đợi lâu để đo đuôichậm, không phải khẳngđịnh userproduction cứ đợi9giây trên cùngattempt.

## Đỉnh eventloop38,2giây giải thích được gì?

Health tiếp tục báo38185ms trong cả các mẫu chậm lẫn10lượt nhanh. Source `server/operations.ts:13–19` dùng histogrammax tíchlũy từprocessstart, không reset hay timestamp của đỉnh. Nó chứngminh process đã từng có một đỉnh trễ, nhưng **không gắn đỉnh đó với ca15:08 hoặc phiên Huy**. Mức không tăng không loại trừ một lần nghẽn7giây, vì7<38. Không suy server đang treo38giây liên tục.

`server/boot.ts` chạy backupởprocessriêng trước importindex/listen; reportworker cũngfork riêng. Không có bằng chứng để gán38giây cho backup/report. Một processriêng vẫn có thể tranhCPU/IO/DB nhưng cần log/metrics để xác nhận. Không đụng volume hoặc restart để thử đoán.

## Điểm đo còn thiếu

`connectionTiming`/Server-Timing hiện chỉ gắn GET/me (`server/accounts.ts:157`); endpointvé và các frameg_identify/g_join chưa có timing theo phase. Clientdiagnostic hiện cũng chỉ theo /me, chưa lưu socketopen, ticketwait, identity và roomack. Vì vậy ca chậm đã bắt được nhưng không thể phân rã tới một câuSQL hoặc edge bằng các số hiện có.

Railway connector/logtools không còn được cung cấp trong lượt này; không có RailwayCLI được cài/authlocal tại các đườngdẫn chuẩn đã kiểmtra. Không tự dùng credentialadmin thay cho log hay nạp rawanalytics để debugtransport. Kết quả dựa trênHTTP/WSproduction và code đúngcommit, không giả là đã đọc runtime log của ca chậm.

## Hướng xử lý đúng chỗ

1. **Bỏ roundtrip lấyvé khỏi thời điểm người chơi vừa mở phòng:** chuẩn bị từ menu hoặc trả kèm response xácnhậnphiên sẵn có, dedupeinflight/TTL dưới5phút, dùngmộtlần, làm mới khi account đổi/logout. Chỉ chuyển thời điểm chuẩn bị, giữ xác thực server và safetybinding. Với người mở linklầnđầu vẫn phải có đường bootstrap đúngquyền. Đây là hướng đềxuất, chưaimplement/deploy.
2. **Bổ sung timing tối thiểu cho ca chậm:** clientghi mốc socketopen/ticketready/identitysent/identityack/joinsent/roomack/retry, serverghi duration cấpvé/identify/join cùng correlationid ngẫu nhiên. Không log token,cookie,tên,mãphòng hoặc payloadngườichơi. Cho vé Server-Timing và rollingeventloop lag cótimestamp; logchậm theo ngưỡng để không flood.
3. Đối chiếu ca timeout thật giữa client/server/proxy với CPU/IO/DBbusy đúngthờiđiểm. Chỉ khi có bằng chứng mới đổi routing/region, thêmindex hoặc táchservice. Không chuyển fetchvé sangdomainRailwaymù vì cookie tài khoản thuộc originweb, có nguy cơ đổi safetyowner.

**Kết luận có thể hành động:** có một bước bootstrap đang nằm trên đường vào phòng và thường chậm hơn socket rõ rệt; tối ưu bước này sẽ giảm thời gian chờ thường xuyên. Đuôi chậm nhiều giây còn cần timing đúngphase trước khi kết luận hay sửa hạ tầng. Bản retry đãpháthành giải quyết thao tác người dùng, chưa xử lý hai nguyênnhân thời gian này.

## Artifact và giới hạn probe

- `samples.json`:6mẫu pilot; chỉ dùng timingticket/socket/health. Pilot dùng lạicredentialQAhost nên không dùng createMs/joinMs hoặc roster làm baseline độc lập.
- `comparison.json`:8mẫu sau khi táchhost/guest, córoutevé, timingprofile vàca timeout. Giaiđoạn đo/profile đốichứng được thực hiện trước khi gửijoin nên tổngtoànprobe không phải tổngtime-to-room của UI; `joinMs` đo riêng từgửi→state.
- `correlation.json`:10lượt ping/HTTP đồngthời,750msgiữa cácvòng, không loadtest.
- `summary.json`:tổng hợp số, không córawplayerrecord.
- `probe.cjs`,`correlate.cjs`:script QA cục bộ; không nằm sourcegame, không deploy. Trìnhđo không có browser/storage/UI thật; không được dùng để phủ nhận lỗi browser/iPhone của Huy.

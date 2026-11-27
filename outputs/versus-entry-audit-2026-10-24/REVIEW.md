# Kiểm tra kỹ thuật luồng vào phòng 1v1 —24/10/2026

**Có các lỗi/rủi ro phù hợp feedback “không vào được”; chưa chứng minh chúng là nguyên nhân của đúng phiên người báo.** Production không bị hỏng toàn bộ: phòngQA tạo/vào được, nhưng timeout và đứt kết nối có các đường khôi phục yếu.

Phạm vi mới:22:51–22:55 VN24/10. Sourcegame/branchcodex/group-entry-retry, HEADa500a2f, sạch. URLproduction trảbundle3ac07712 trùngbyte bản build/source đã audit, health200/databaseerrornull. Không sửa/push/deploy, không chỉnhpolicy1v1/A/B/điểm. Không chạy ván.

## Giới hạn audit giao diện

Đã áp dụng ProductDesignaudit nhưng không hoàn thành phầncapture: `cua.getState()` báo browsertransportclosed, inventorybrowsersrỗng; mở IABproduction cũng trả `transport closed before response`. Không có ảnh1v1 mới để dùng làm bằngchứng, không dùngảnhĐuanhóm hoặc ảnhcũ thay thế và không dùng công cụngoàiCUA để vượt chặn. Đây là **kiểmtra code + hookruntime + protocolproduction**, không phải visualUX/accessibilityaudit đã hoàn tất. Theo audit/SKILL.md: “Do not claim an audit if the actual flow could not be accessed and captured.”

## Các bước được kiểm tra

| Bước | Sức khỏe | Bằng chứng |
| --- | --- | --- |
| 1. Mở1v1, bootstrapidentity rồi mởsocket | Có phần chờ tuần tự; có đườngstoragekhôngdeadline | Code + clientprobe |
| 2. Socketkếtnối lỗi/timeout | Earlyclose córetry; timeoutlạibỏretry | Hookruntime2fixture |
| 3. Hiện sảnh, nhập tên/mã | Bịgiấu toànbộ khi connecting; chưavisualcapture | CodeVersusFlow/LobbyView |
| 4. Tạo phòng/vào phòng | ProductionQAthànhcông; không có pending/ackdeadline | Protocolproduction + hookruntime |
| 5. Chủ phòngmấtkếtnối khi ởmộtmình | Mã bịxóangay, khách khôngvàođược | ProductionQA vàservercode |
| 6. Clienttựkếtnốilại | Socketlạionline nhưngkhôngrestorephòng/intent | Hookruntime |
| 7. Sẵnsàng/bắtđầu | Cóerrorbịgiấutrongroom; chưabấmstartlive | Sourceonly |

## Phát hiện chính

### P1 — Timeout kết nối có thể không tự retry

`src/net/useVersus.ts:219`: deadline callback đặt `attempts.current=MAX_AUTO_RETRIES` trước `ws.close()`. Khi onclose chạy, điều kiện retry tại234 không còn đúng →offline. Ngược lại, đóngkếtnốisớm trướcdeadline có retry1200ms rồi lần sau. Vì vậy comment “tự thử lại vài lần” không đúng cho nhánhtimeout thường gặp khi mạng/serverchậm.

**Đã tái hiện hookthật:** mô phỏng mởsocketkhônghoànthành; sau deadlinevà60giây nữa chỉcó1socket, trạngtháioffline. Caearlyclose tạo socketthứ2. Timerhiện dựavào closeevent đểđổistate, không phải deadlinehardsettle độc lậptransport.

Ưu tiên sửa: quảnlý failure/deadline/thửlại thốngnhất, không tự đốt toàn bộretrybudget vì mộtattempttimeout.

### P1 — Mã phòng chết khi người tạo bị ngắt kết nối

Server1v1 giữroomtrongRAM, gắnplayer với socket; đóngsocket→leaveRoom. Khi phòngkhôngcòn ai, `server/index.ts:151–153` xóaroomngay. Không có g_resume/credentialphòng hoặc grace cho lobby giốngĐuanhóm. Một lầnreload/tabđóng/networkdisconnect khi hostchưađónbạn có thể làm mã vừa gửi khôngcòntồntại.

**Đã tái hiện production:** QAhosttạophòngmộtmình→đóngsocket→guestmới nhậpđúngmã đó→“Không có phòng [QA]. Kiểm tra lại mã.” Khôngchơi ván/khôngđiểm.

Đây là hànhvi hiệnhành giải thích feedback, không tự kếtluận mọi trườnghợp appra nền đều đóngsocket. Nếu cho khôi phục, cần quyếtđịnh/thiếtkế gracechophòngchờ và credential/resumeđúngngười; không tự áp rulegiữmạnggiữatrận củaĐuanhóm sang1v1.

### P1 — Bấm tạo/vào rồi ngắt: không giữ yêu cầu để tự tiếp tục

create/join tại252–266 chỉhello+send. `send` tại80–83 bỏqua khi socketkhôngOPEN; không báofalse, không pendingintent. onclose tại232 clearroom; saureconnect khônggửi lại join/create hoặc khôiphụcphòng. VersusFlow38–58 thayLobbyViewbằngloading, nên inputcode làstatecụcbộ củaLobbyView bịunmount và mất.

**Hookruntime xác nhận:** tạođãgửi nhưngchưaack→drop→autoreconnect→online vớiroomnull, khôngcreate; đangcóroom→drop→reconnect→roomnull, khôngjoin. Đủđiềukiện đểngườidùng thấy “bấm rồi màkhôngvào/đangđợi rồi vềsảnh”.

Ưu tiên sửa: giữ tên/mã/ýđịnh ở tầngkhôngbịunmount; cópending/hủy vàretryjoin sauidentity. Tạo phòng cầnrequestid/idempotency hoặc cơchế xácnhận trạngthái trước khitựreplay; khôngcopy joinretrymù sangcreate.

### P1 (điều kiện) — Có đường chờ mã thiết bị không có deadline

`useVersus.ts:216` đợi `visitorId()` ngaytrong đối sốapi, trướckhi apitimeout2000ms hoặc sockettimer được dựng. `account/track.ts:18–31` lại awaitAsyncStorageget/set. Nếu promise này khôngsettle, toànluồng khôngmởsocket vàconnectingvĩnhviễn. Exception đượccatch, nhưng promisepending thìkhông.

**Hookruntime xác nhận với storagepromise treo:** sau60giâyvẫnconnecting,0socket,0deadline. Chưa tái hiện AsyncStorage treo trên máy thật/ngườibáo; ghi rõ đây là lỗi cóđiềukiện, khônggánđãxảyra choHuy.

### P2 — Không có trạng thái/hạn chờ phản hồi tạo/vào phòng

connectTimerbịclear ởonopen. create/join không dựng ackdeadline và UI không cóbusy. Nếu transportvẫnOPENnhưngstate/error khôngvề, khôngcóđườngthôngbáolỗirõ; cóthểbấmlặp. Hookruntime: createkhôngack, sau60giây vẫnonline/roomnull và0deadline. Backendcreate luônleaveRoomrồitạomãmới nên bấmlặp cóthểđổimã; chưathửspamproduction.

### P2 — Màn phòng giấu lỗi server

VersusFlow truyền `v.error` vàoLobbyViewtại71; khiđãcóroom, RoomViewkhôngnhậnerror tại62 vàPropsRoomViewkhôngcóerror. Các lỗiReady/start như khônglưuđược lượt/chặnsafety/rulesđổi cóthểđượcsetError nhưngkhônghiệntrongroom. Điều này cóthể thànhfeedback “khôngvàođượctrận” dùđãvàophòng. Sourceconfirmed, chưafaultinjectUI hoặc bấmstartproduction.

## Độ trễ bootstrap1v1

Khác nhóm (socketvàticketchạysongsong), 1v1 **đợi `/api/versus/identity` xong hoặc timeout rồi mới mởsocket**. TrênwebHTTPS, API đi quaVercelrewrite; timerattempt đượcđặt sauAPI với budgetcòn lại `max(1000,6000-elapsed)`.

ProductionQA3identitymới lầnlượtmất1008/594/491ms; socketwelcome192/148/145ms. Tạophòng90ms, join62ms saukếtnối. Mẫunhỏ này xácnhận startupcóbướcbổsungtrướcsocket, khôngphải percentile hoặc chứngminh nguyênnhân toàn bộlỗingườibáo. APIidentityfail hiệnfallbackvẫnmởsocketđểchơikhách; khôngnóimọiAPIlỗisẽchặn1v1.

## Production QA đã qua

- Thờiđiểm22:54:24 VN, `live-results.json`.
- Identity/connect cho3guestQA riêng; create thànhcông; mãsai cóerror; guestjoinđúngphòng2người; guestthứ3bịbáophòngđủ2người.
- Đóngsolecreator→mãcũkhôngcòn: đãtáihiện.
- Khôngready/start, khôngván/điểm, đãleave/close toànbộsocketQA. Cóthểphátsinhroom/assignmentrecordsynthetic bìnhthường; khôngđọcthốngkê/tàikhoản/ngườichơikhác.
- Health/bundlexácnhận22:55:09 VN. Khôngcó dấu hiệu1v1 chết toànbộởthờiđiểm này.

## Đề xuất thứ tự xử lý

1. Sửa timeoutretry và deadline bao cảvisitor/API/socket; giữform khiconnecting/reconnect.
2. Thêm pendingjoin/requestdeadline/Hủy, surfacedlỗi ởcảlobby/room. Khôngauto-replaycreate khi chưaidempotent.
3. Bổ sung khôiphụcphòngchờđúngidentity/grace cóphạmvi, hoặc ít nhất thôngbáorõ mãđãmất khi hostdisconnect. Khôngâmthầmbuộcngườinhậpđoán “mãsai”.
4. Đoidentity/bootstrap/socket/roomack riêng; chưađổiloadingcopyhaytăngtimeoutđểcoilàsửagốc.

Tấtcả là kếtquả/đềxuất auditkỹthuật, **chưaimplement/deploy**. Phần UXvisual và phiêncụthểcủangườibáo chưađượctáihiện. Bước tiếp theo nên xửlý P1kếtnối/giữýđịnh vàvòngđờiphòngchờ trước.

## Artifacts

`client-probe.cjs` bundlehookuseVersusthật với transport/timerđiềukhiển;6fixtuređềuxácnhận hànhvihiệncó (`client-results.json`), khôngphảitestsbảnsửađãpass. Esbuildcảnhbáothiếuexpo/tsconfig.base doappkhôngcàideps, nhưngTSđượcbundlevàthựcthi với importmockrõphạmvi; chưachạytypechecktoànapptronglượtaudit.

`live-probe.cjs` và`live-results.json` là probeprotocolproductiondữliệuQA tổnghợp; khônglưucredential/cookie. `production.json` cómốcxácminhbundle/health. Khôngcóảnhvisual1v1đượcchấpnhậntronglượtnày.

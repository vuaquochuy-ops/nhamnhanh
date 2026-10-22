# Sân chơi native — lượt Nước Rút

## UI và hiệu ứng native theo web · quyết định mới 19/10/2026

Chủ game gửi ảnh thẻ tiến độ/thời gian và bàn phím web: giữ bố cục thẻ thông tin đã duyệt, đổi đồng bộ vật liệu UI bên ngoài theo nền xanh, bàn phím phải giữ viền mực/bóng cứng như web; có đầy đủ hiệu ứng và âm thanh hiện hành. Mục này thay các lựa chọn phím phẳng/viền mảnh/nền ấm và quyết định HUD một hàng trên mọi điện thoại của các lượt trước.

- Palette sáng kế thừa `colors.paper`, mặt trắng, chữ/viền mực; Home/chọn mode/thẻ chơi/Cùng bạn/sheet hành trình/cài đặt/tab/kết quả đồng bộ. Đền giữ ngữ cảnh đêm xanh đã có, đồng bộ hình dạng điều khiển và nguồn dữ liệu. Các màn account/luật/phòng dùng UI web chung.
- Native NumPad giữ cỡ/chữ/viền1.5/radius14 và bóng3px của web. Bóng là đế mực tĩnh, chỉ mặt phím dịch3px khi chạm: không tính shadow động mỗi lần gõ. Cả hai bố cục123/789, touch dedupe và xử lý hai ngón giữ nguyên. Mặt phím không co về0 khi nằm trong đế; tổng chiều cao tính cả bóng. Thẻ tiến độ/thời gian hiện trên màn cao≥700, chỉ màn ngắn dùng HUD một hàng.
- Lóe đỏ khi sai đã có native driver. Nền combo10+ và viền máu dùng SVG gradient với cùng stop/màu/độ phủ CSS web, bỏ các dải rời native; combo5 giữ màu vàng đã duyệt. VÃI vẫn có âm/tem/pháo giấy/rung, giữ bàn phím đứng yên trong trận như web; màn kết quả còn rung. Sửa GroundSmash mới mount với trigger1 (NGU nhóm) không tự xóa chữ/vết nứt trước impact, dừng animation khi unmount. Tem bét nhóm có nhịp đóng dấu native, tôn trọng giảm chuyển động.
- Combat native bổ sung nhịp lực, pop +/− lực, vệt đánh, thông báo sát thương/HP, fade viền máu, lóe khi đánh/hồi và nhịp máu nguy hiểm bằng native driver. Lần chỉ nạp lực không khởi động lại thông báo đòn trước. Binary mới quảng bá khả năng vs7 như web, server vẫn gán luật/nhánh A/B theo cặp; không chọn nhánh thắng hoặc đổi điều kiện main/pilot. Binary cũ tiếp tục gửi vs6. Test useVersus chạy cả web/ios, vẫn nhận trận vs6, vs7 và preview.
- Âm phím native về volume0.35 như web. Cùng42asset SFX/4lớp nhạc và tham số rate/volume/duck. Bộ đối chiếu161tình huống chạy sounds/music/feedback/duel thật trên backend giả; so các cue trong từng kênh và trạng thái mixer. Không suy thứ tự Promise của backend giả thành độ trễ âm ngoài đời.
- Đã nhập nguyên ba commit phát hành Leo Tháp (`aba8ec8`, `bc05273`, `7e48ca4`) vào nhánh native, merge `a727511`. Không phát hành lại web/server. NativeTemple mặc định t4, lịch sử all có cảnh báo khác độ khó, PB cũ trên thiết bị riêng và ván pending không trộn luật. `tower-screen-qa` cô lập header native khi kiểm thử web như các leaf vẽ khác.

Kiểm chứng cuối source: 60 script hồi quy qua; TypeScript app/server và export Hermes iOS/web qua, đủ 46 asset âm/nhạc. Fixture UI Home→20 câu→pending→receipt lên bậc→đền/bảng/lỗi/thử lại qua; bảng Leo Tháp mặc định t4 và cảnh báo all/t3 được kiểm tra riêng. Solo và đấu máu ở320×568,375×667,390×844,820×1180: mặt phím≥44px, tính cả đế bóng vẫn trên safe area, phím đứng yên, skip không chồng. Đấu máu màn ngắn dùng hàng HUD chung để đáp án/thanh lực không chồng; pop lực và thông báo sát thương có opacity nhìn thấy trong fixture. Ba mode solo qua combo/sai/bỏ/mute/restart/rời/chốt. Không có request production trong fixture.

`test:native-effects` có15kịch bản native thực trên host/animation/clock giả; `test:native-parity` có161tình huống âm; `test:native-pad` giữ kiểm tra hai ngón. Bộ regression chứng minh các source trước sửa thất bại ở lóe đỏ, NGU nhóm mới mount, rung bàn phím VÃI, vệt đánh và flash máu. Fixture browser ép platformios, âm/API giả, chặn HTTP/HTTPS; không tạo lượt chơi production. Đây là kiểm chứng code/luồng và ảnh qua RNWeb, không phải binary native. Cần xác nhận cảm giác gõ/âm/rung/animation trên iPhone và iPad thật trước submit. Chưa build ký số/upload TestFlight/App Review cho lượt này.

## Refine theo chuẩn web trước submit · 19/10/2026

Web là chuẩn trải nghiệm đã được chủ game xác nhận. Phản hồi mới thay lựa chọn giấy ấm và phím nhấn vàng của build6: native dùng lại nền xanh `colors.paper` (`#EEF2F7`), mặt thẻ trắng và phím nhấn xanh xám, qua palette dùng chung Home/game/kết quả. Giữ màu vàng làm điểm nhấn/combo như web, không phủ vàng nền mặc định.

Điện thoại dùng HUD một hàng để nhường chỗ cho phép tính. Solo native yêu cầu cỡ chữ64 ở màn ngắn,72 ở điện thoại cao và96 ở tablet; cùng hàm thu theo chiều rộng câu hiện hành, không ép câu dài tràn khung. Native fixed layout giữ câu và đáp án gần nhau, căn giữa cụm trong vùng board, bàn phím/skip vẫn có vùng riêng. Web và typography multiplayer không đổi trong lượt này.

Phát hiện lỗi nhập nhiều ngón từ source React Native0.86.3 đã cài: `RCTSurfaceTouchHandler.mm` gửi cùng `changedTouches` tới mỗi emitter liên quan; `TouchEventEmitter.cpp` điền `identifier` cấp ngoài từ phần tử đầu của tập thay đổi, nên hai phím có thể nhận cùng identifier. Bộ chống lặp chung từng bỏ phím thứ hai. NumPad nay nhận giao changed/target touches; end/cancel dọn mọi ngón đã kết thúc. Không có debounce/thời gian chờ mới và input guard câu cũ vẫn giữ. Native gọi handler nhập trước audio/haptic. Không thay file âm, engine, luật, điểm, mastery, NQ hoặc schema tracking.

Toàn bộ51script hồi quy, TypeScript app/server và export iOS đã qua. Kiểm tra hồi quy với source NumPad của build6 thất bại đúng ở ca mất ngón thứ hai, source mới qua.

`test:native-pad` chạy NumPad thật trong harness host/hook giả, payload hai target có chung identifier cấp ngoài; kiểm tra cả thứ tự delivery đảo ngược, hai ngón trên cùng phím, nhập lặp, cancel/re-entry, del/clear, trợ năng và disabled. Đây là kiểm tra handler, không phải native runtime.

Fixture render source thật bằng React Native Web ép platform ios, dùng API/âm giả và chặn HTTP/HTTPS. Khung320×568(insets20/0),390×844(59/34),820×1180(24/20) chơi15câu: phím44/62/62px, không di chuyển theo combo, skip không chồng, phím cuối trên safe area. Xem ảnh thường/combo15 trên cả ba khung; không thay QA iPhone/iPad. Cả3mode qua combo5, sai, bỏ, tắt tiếng, restart và rời/chốt. Export iOS/Hermes942module/46asset âm nhạc qua. Chưa đo FPS hoặc độ trễ input/audio trên iPhone; không kết luận hết lag từ fixture.

Source chưa tạo binary mới, chưa upload TestFlight hoặc submit App Review. Nhánh native hiện vẫn ở lịch sử build6 cộng lượt refine; chưa nhập t4/tracking từ main. Đồng bộ hai nhánh và kiểm thử riêng trước binary submit; giữ đầy đủ engine cũ cho replay. Phần lịch sử sau đây không thay các quyết định mới ở mục này.

## Phạm vi được chốt

Ngày 18/10/2026, chủ game đồng ý triển khai lượt đầu từ prototype: Sân chơi → Nước Rút → kết quả → Ngôi đền. App kế thừa nguyên màn chơi, đề/luật, âm thanh/combo, thanh tốc độ, phân loại câu, bàn phím, NGU đập đất, rung và các hiệu ứng đang có. Web tiếp tục là lựa chọn đầy đủ; không có cổng ép cài app.

Nhánh native được chọn bằng `Platform.OS !== 'web'` trong `App.tsx`. Web vẫn dùng `MenuScreen` và `LeaderboardScreen` hiện có. Build (5) giữ nguyên màn chơi/audio; bản chỉnh sau phản hồi bên dưới đồng bộ hình thức màn chơi và giảm tải native, giữ engine/luật và nội dung hiệu ứng.

## Chỉnh sau thử máy thật — 19/10/2026

Chủ game đã cài build (5), phản hồi Nước Rút hơi lag và màn chơi lệch thiết kế Home. Lượt này giữ engine, đề, phạt, mastery, NQ, tracking và bộ âm/nhạc/combo/NGU/VÃI; chỉnh phần trình bày native:

- `NativeGameHeader`: nền giấy ấm và nút bo cùng Home; tên chế độ/bậc, tiến độ và đồng hồ tách rõ. Màn ngắn dưới700 dùng HUD một hàng để nhường chỗ chơi. Đồng hồ vẫn tự cập nhật riêng, không kéo render cả cây mỗi tick.
- Bàn phím native giữ bố cục123/789, nhận chạm ngay và rung/âm cũ; thay bóng đổ động bằng trạng thái nhấn vàng, dùng viền mảnh và bo góc cùng Home. Skip chơi đơn native là vùng44px riêng trên bàn phím; PlaySurface cấp ngân sách cố định, QuestionBoard vừa vùng còn lại. Phép tính giữ hàm cỡ chữ chung; hiệu ứng không thay đổi ngân sách vùng phím.
- Chuyển câu native100ms, dịch12px/opacity0.65 như web thay vì140–160ms/36px/opacity0.2: câu mới rõ sớm hơn, không chờ animation mới nhận phím. Giữ animation combo, điểm, NGU và VÃI.
- GridPaper native dùng hai SVG path trong một surface thay cho từng view đường kẻ; web vẫn CSS như cũ.
- Audio native cache volume/rate để không gửi lại cấu hình không đổi, giữ audio session cho SFX và giảm tần suất status không dùng từ500ms xuống1000ms. Seek đến muộn không tự phát yêu cầu cũ hoặc vượt qua lần tắt tiếng. Music chỉ gửi volume thực thay đổi. File âm, rate/volume yêu cầu bởi gameplay, mixer/duck và haptic giữ nguyên. [Expo SDK57 audio](https://docs.expo.dev/versions/v57.0.0/sdk/audio/) và source Expo đã cài là cơ sở API.

Đây là giảm công việc thừa và độ che câu mới, chưa phải đo FPS/input latency trên iPhone: máy làm việc chưa có Xcode/Simulator. Fixture render source thực, API/âm giả và chặn mạng đã chơi15combo trên320×568(insets20/0),390×844(59/34),820×1180(24/20); phím≥44px/đứng yên và Skip không chồng. Cần so build mới trực tiếp trên iPhone để xác nhận cảm giác lag.

Kiểm tra source19/10: tsc app, toàn bộ50 script hồi quy trên server/SQLite tạm, Doctor21/21, export Hermes iOS(942modules/46asset âm nhạc) và web(555modules). Test âm native bổ sung seek đến muộn, mute rồi bật lại và phím lặp không cấu hình lại rate. Fixture Home→20câu→pending→lên bậc→đền vẫn qua, không request production. Thử riêng cả3mode: combo5/sai/bỏ/mute/restart/rời hoặc chốt ván qua. Archive373file không tên credential/env/SQLite/private key. Không deploy web/server.

Source `d091b9e73b44941c6114ece095fd852e8a28da91`; EAS build **1.0.0(6)** `b4b6317f-d005-4bab-826f-19f5c908322f` FINISHED lúc00:14VN19/10/2026. Submission `35200762-a617-4dd6-898b-847336e729fb` upload App Store Connect thành công; CLI xác nhận Apple đang xử lý, chưa xác nhận đã sẵn sàng cài TestFlight. Quyền upload EAS/TestFlight đã được chủ game cấp trước đó; không đổi nhóm tester, không App Review/App Store release. Cần chủ game thử bản6 trên iPhone để đối chiếu với phản hồi lag của bản5.

## Luồng thật

- `src/native/NativeHomeScreen.tsx`: slogan, chọn chế độ để xem, rồi nút Chơi riêng. Dữ liệu từ `AccountProvider`, `loadMastery` và PB thiết bị; không có tên, streak, điểm hoặc tiến trình giả. Lượt đang chờ không tự trở thành PB được xác nhận. Cỡ gọn cho chiều cao dưới 700; nội dung phụ vẫn cuộn được.
- `NativeChrome.tsx`: tab Chơi/Cùng bạn/Ngôi đền, sheet hành trình 5 bậc chỉ đọc, nút có rung chọn qua module haptic cũ. Không có lựa chọn bậc chơi. Tab biến mất trong trận/kết quả để giữ khung chơi cũ.
- `NativeFriendsScreen.tsx`: nối vào `GroupScreen`/`VersusFlow` gốc, không viết lại phòng hoặc trận multiplayer.
- Nút Chơi vẫn xin ticket thật. Nước Rút native bỏ riêng trang `sprint-ready` vì thông tin bậc đã có ở Sân chơi; `RulesGate` và toàn bộ `GamePlay` gốc vẫn giữ cho lần đầu. Chơi tiếp từ kết quả vào game trực tiếp, vẫn đo là chơi sau kết quả, không gán nhầm restart ván dở. Link web, restart, challenge giữ đường đi cũ.
- Bậc theo ticket server. Khi đổi tài khoản, không hiển thị mastery của chủ cũ; nếu chưa có snapshot đúng chủ và ticket offline thì dùng trạng thái chưa xác nhận, không lấy bậc của chủ trước.
- `ResultScreen.tsx`: chỉ lượt Sprint native không phải challenge có bố cục mới, breakdown sau phạt, chi tiết gập, nút chơi tiếp và vào đền. Giữ `RecordStage`, `MasteryCelebration`, count-up, danh hiệu, âm/haptic, chia sẻ, khảo sát và tracking hiện có. Nút thử đồng bộ dùng `account.refresh(false)`, không tạo kết quả thứ hai. Receipt khách đến sau cũng cập nhật đúng kết quả đang mở.
- `NativeTempleScreen.tsx`: đọc API leaderboard thật, giữ tab NQ/các chế độ, bản luật cũ, loading/lỗi/thử lại, PB thiết bị và tài khoản phân biệt với thứ hạng server. Nước Rút có bảng bậc 1 và hành trình riêng; bậc 2–5 không giả thành hạng/NQ. Chơi từ đền luôn xin ticket bậc hiện tại. Giữ `TempleArrival` gốc.
- `NativeTempleStage.tsx`: SVG native tĩnh, đền Hy Lạp ban đêm, cột có rãnh, tượng cầu xám khoác toga, vương miện và ánh vàng; tên/điểm/hạng lấy từ dữ liệu thật. Không dùng WebView hay hình chụp prototype; không có vòng animation cạnh tranh với luồng nhập.

Không thêm cơ chế tạm dừng đồng hồ, warm-up, độ khó riêng, ngày chơi giả hoặc luật combo mới. Cơ chế 5 bậc/mastery và dữ liệu lưu tiếp tục theo `SPRINT_MASTERY.md`.

## Kiểm chứng của lượt triển khai

- TypeScript app; 50 script hồi quy bằng server/SQLite tạm, gồm stress báo cáo 7.000 thiết bị và 3.500 cặp.
- Mở rộng `server/sprintentryclienttest.cjs`: native menu dùng ticket đúng bậc và màn chơi cũ, retry sau kết quả không bị đo thành restart, offline sau đổi chủ không lấy mastery của chủ cũ. Các case web trước đó vẫn qua.
- `test:native-audio`, `test:duel-feedback`, `test:native-client`, `test:mastery-tracking-client` qua. Git xác nhận các file màn chơi, QuestionBoard, NumPad, engine/audio không đổi.
- Export iOS/Hermes và web thành công, 46 asset âm/nhạc hiện có được đóng gói.
- Fixture cục bộ render code app thực bằng React Native Web, ép nhánh platform native ở bước build fixture; API/tài khoản/âm đầu ra được stub, không kết nối production. Chọn mode không start, chơi đủ 20 câu bằng hook/engine gốc, kiểm tra gọi combo, pending → receipt lên bậc → đền cá nhân, bảng thật theo schema, lỗi bảng/thử lại. Khung 320×568, 390×844 và 820×1180. Đây là kiểm chứng bố cục/luồng, không phải simulator hoặc kiểm tra cảm giác âm/rung trên iPhone.

## Trạng thái phát hành

- Source UI: `9f4533b`; commit source build: `8d250c1` (local, chưa push/deploy web).
- Expo Doctor: 21/21 qua. Bản production **1.0.0 (5)** đã build/ký số thành công trên EAS, build ID `eedd1b18-22b8-4f23-a3e8-fbddadcaf373`, hoàn tất 18/10/2026.
- EAS Submit `2a5389b2-f3b0-4362-95d8-5b99bd0b5814` đã upload thành công sang App Store Connect `6823474910`. CLI xác nhận Apple đang xử lý binary; chưa xác nhận trạng thái đã sẵn sàng cài trong TestFlight. Không gửi App Review hoặc phát hành App Store.
- Chủ game đã cho phép rõ upload source lên EAS và đưa bản thử lên TestFlight. Archive đã kiểm tra không chứa credential analytics, file môi trường, private key hoặc SQLite. Không đổi nhóm tester hoặc gói dịch vụ EAS. Ghi chú beta qua `--what-to-test` không được áp dụng vì EAS giới hạn tính năng này theo gói; lần submit thành công bỏ trường đó.
- Máy chỉ có CommandLineTools, chưa có Xcode/`simctl`; chưa chạy binary trên simulator/iPhone. Export/bản xem trước không thay thế kiểm chứng thiết bị thật.

Khi Apple xử lý xong, cập nhật TestFlight bản (5) trên iPhone và thử Nước Rút đủ 20 câu, combo 5/10/15, NGU, phá kỷ lục, lên bậc, âm/rung, bàn phím 123/789, đăng nhập/khách, app nền/hiện, mất mạng và thử đồng bộ lại. So trực tiếp với bản trước cho gameplay feel, kiểm tra safe area/cỡ chữ và share sheet; đọc tracking admin bằng tài khoản/thiết bị kiểm thử. Binary mới chứa các module chia sẻ ngai vàng đã thêm từ đợt trước.

Phần mở rộng sau lượt đầu: duyệt UI riêng cho kết quả các chế độ khác và các màn phòng multiplayer; các màn gốc vẫn truy cập được qua Cùng bạn.

# Safari audio — audit 27/10/2026, giờ Việt Nam

Phạm vi: Huy báo iPhone không có tiếng dù game/Safari hiện bật; Mac phải tắt rồi bật lại. Chỉ điều tra, chưa sửa app/push/deploy. Không thay trạng thái âm thanh hay phòng đang mở của Huy.

## Kết luận

1. **iPhone: chế độ im lặng là nguyên nhân có khả năng, chưa xác nhận trên máy Huy.** Game phát cả SFX và nhạc bằng AudioContext, không cấu hình `navigator.audioSession.type`. Theo WebKit, Web Audio mặc định dùng hành vi ambient, chịu nút im lặng; biểu tượng loa của Safari không chứng minh loa vật lý đang phát. Không thể suy từ ảnh rằng thiết bị đã bật silent, âm lượng media khác 0 hay audio route nào đang dùng. Không có dữ liệu để kết luận “đa số người chơi” bị ảnh hưởng.
2. **Mac: xác nhận lỗi đồng bộ preference/UI có thể tạo đúng chuỗi triệu chứng.** DesktopShell và MenuScreen lấy isSoundOn/isMusicOn vào useState khi module còn mặc định true. initSounds/initMusic đọc AsyncStorage bất đồng bộ, có thể đổi module thành false nhưng không thông báo component. Nút vẫn checked=true, kể cả rerender; click đầu ghi false lần nữa, click sau mới true. Fixture thực thi sounds.ts, music.ts và DesktopShell.tsx hiện tại, saved OFF, tái hiện đầy đủ. Chưa trace storage trong phiên Safari gốc nên không khẳng định đây là nguyên nhân duy nhất trên Mac Huy.
3. **Autoplay là giới hạn riêng:** trước thao tác người dùng, không thể bảo đảm phát tiếng khi tải trang. Code đã resume trên pointerdown/keydown/touchend/visibilitychange; không phải thiếu hoàn toàn unlock. Những rủi ro tải file/interruption đã được audit trước vẫn cần sửa; xem [audit trước](../distribute-audio-audit-2026-10-27/REVIEW.md). Không thay flow auto-start đã duyệt chỉ để giải quyết tiếng.

## Nguồn và kiểm chứng

- Source production checkout sạch `work/result-cham-bai-20261027`, nhánh `claude/result-cham-bai-20261027`, HEAD `a99651e7d6d1fe2cbc2540ddb6431d215d039139`.
- `src/audio/sounds.ts`: Web Audio 70–155; async preference 167–180; native `playsInSilentMode:false` ở 189 chỉ áp dụng app, không điều khiển Safari.
- `src/audio/music.ts`: async preference/init và setMusicOn; `src/components/layout.tsx`: state khởi tạo 57–58, handlers 103–120. MenuScreen và AudioToggle cũng giữ bản state riêng.
- [reproduce-settings.cjs](reproduce-settings.cjs): PASS hai assertion nhóm: UI bật/module tắt sau hydration và qua rerender; click OFF→ON phục hồi preference. Host giả AudioContext/React chỉ kiểm logic component, không phải nghiệm thu nghe tiếng Safari/iPhone. Chạy `node outputs/safari-audio-audit-2026-10-27/reproduce-settings.cjs` từ hub.
- [WebKit giải thích ambient/mute switch](https://bugs.webkit.org/show_bug.cgi?id=252746#c2).
- [WebKit đề nghị audioSession playback cho silent mode](https://bugs.webkit.org/show_bug.cgi?id=251532#c6).
- [Audio Session specification](https://www.w3.org/TR/audio-session/): AudioContext mặc định ambient; playback là loại exclusive.
- [WebKit autoplay policy](https://webkit.org/blog/7734/auto-play-policy-changes-for-macos/): cần user gesture, xử lý trạng thái phát bị chặn.

## Hướng sửa đề xuất, chưa implement

- Một store preference chung có subscription/hydration: mọi nút phản ánh cùng một trạng thái; kết quả đọc storage muộn không ghi đè lựa chọn vừa bấm. Trạng thái yêu cầu bật phải được phân biệt với bộ phát đang tải/bị chặn/gián đoạn.
- Mở/resume bộ phát trực tiếp trong lần chạm hợp lệ đầu tiên khi preference bật; bật lại tiếng phải có đường khởi động/retry, không chỉ chỉnh gain/lưu preference. Giữ quyền tắt tiếng của người chơi.
- Nếu mục tiêu là nghe được dù tắt chuông: feature-detect Audio Session API và chọn playback khi người chơi chủ động dùng âm thanh. Safari hỗ trợ có thể giải quyết silent mode, nhưng không thay thế user gesture hoặc tăng được media volume. Có thể ảnh hưởng nhạc/podcast ứng dụng khác; phải thử chính sách focus và trả session khi không còn phát. Chưa hứa tương thích mọi iOS/browser. Không dùng microphone để chữa tiếng.
- Nghiệm thu trên iPhone Safari silent ON/OFF, media volume, loa/tai nghe/Bluetooth; lần mở mới và cài đặt off cũ; Mac cold load, thao tác bình thường, chuyển tab/quay lại; SFX/nhạc riêng; khi app khác đang phát nhạc. Chưa có QA thiết bị thật cho bản sửa vì chưa sửa.

## Liên quan phòng 1v1 trước đó

Đã xác nhận bằng Safari AX: host 469617 ở `https://nham-nhanh.vercel.app`; ảnh iPhone ở staging. Bundle public production `index-26f0ab2b634eebfea44922b71c4e83b2.js` trỏ WSS production; staging `index-ce87ab9dd74fa2d3594a634c40f55060.js` dùng WSS cùng host. Health đọc mới khoảng 15:08 VN: production ok/storageReady, vs6; staging ok/storageReady, vs7. Hai Map phòng tách biệt, mã không tra xuyên môi trường. Huy đã xác nhận nhầm link. Không tạo/join/ready phòng để kiểm chứng và không deploy.

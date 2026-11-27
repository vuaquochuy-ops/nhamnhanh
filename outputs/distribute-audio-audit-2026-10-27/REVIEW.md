# Audit link distribute và âm thanh — 27/10/2026

**Kết luận:** điểm vào từ link chưa đủ bằng chứng để nghiệm thu ổn định âm thanh. Đã xác nhận khoảng trống về mở khóa, tải lại và phục hồi bộ phát trong đúng JavaScript production. Chưa tái hiện bằng nghe/đo trên điện thoại hiện tượng Huy mô tả “có tiếng rồi mất sau 1–2 giây”; không gán một nguyên nhân duy nhất khi chưa có trace máy thật.

## Phạm vi và danh tính bản chạy

- URL: https://nham-nhanh.vercel.app/r/thread2410.
- Đọc HTTP công khai 00:34:38 VN: redirect tới `/?ref=thread2410&mode=sprint&arrival=…`; HTTP 200. `arrival` được sinh cho lần mở, không phải mã nhận diện người.
- Bundle `index-117d7711bbc31d72ef62b7edbe94b8a8.js`, 4.886.056 byte; SHA-256 `fe139e22496d7d4cd8ebc694cfeeb725496d881507e1998f8702a43999d8e48b`.
- Đối chiếu source checkout sạch `work/practice-prod-fixes-20261027`, nhánh `claude/practice-prod-fixes-20261027`, HEAD `ed6351d93590451349d5c0a3767cfbd4775bf4c8`. Các module âm thanh deploy 331/403 có đúng logic được nêu dưới đây; không chỉ suy trạng thái deploy từ HEAD.
- Browser desktop 1280×720, mở link rồi bấm Chơi lại. Browser bị tắt trong Work settings khi thử nhập đáp án; không đổi settings, không chuyển qua công cụ điều khiển khác.
- Không sửa app, commit, push, deploy, thay cấu hình hoặc đọc dữ liệu người chơi. Chỉ tạo hồ sơ audit và cập nhật CURRENT. Lần mở link/Chơi lại là thao tác QA trên browser của lượt này; có thể phát sinh tracking/lượt bỏ dở của QA, chưa gắn cờ test.

## Các bước và sức khỏe

1. **Mở link → chuyển đến Nước Rút: hoạt động.** Browser tới đúng sân chơi, có ref/arrival; không gặp lỗi trang hoặc yêu cầu đăng nhập. `mode` được xóa khỏi URL sau khi đã nhận lệnh mở theo code, ref/arrival còn.
2. **Vào ván trước lần chạm đầu: có rủi ro lớn.** Đồng hồ và trạng thái chấm tốc độ chạy khi chưa nhập/chạm; ảnh chụp đầu sau khoảng chờ đã là 0:45.50, 0/20. Không có dấu hiệu “chạm để bật tiếng” hay trạng thái tải âm thanh. Điều này phù hợp quyết định lịch sử cho vào thẳng ván, nhưng xung đột mục tiêu mới là bảo đảm đầy đủ âm từ đầu. Đây là đánh giá trải nghiệm, không tự đổi policy đã duyệt.

![Bước 2 — ván tự chạy trước lần tương tác đầu](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/distribute-audio-audit-2026-10-27/01-direct-entry-idle.png)

3. **Chạm Chơi lại → ván mới: hoạt động về hình ảnh, âm thực tế chưa xác minh.** Từ 3×8 sang 8+7, đồng hồ bắt đầu lại; ảnh ổn định sau đó là 0:25.80. Không dùng ảnh loading làm bằng chứng hoàn tất. Thời gian trong hai ảnh là thời điểm chụp trong lượt audit, không phải số đo latency.

![Bước 3 — ván mới sau Chơi lại](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/distribute-audio-audit-2026-10-27/03-restarted-game.png)

4. **Nhập đáp án, combo, kết quả và phục hồi tiếng trên máy thật: chưa kiểm chứng.** Browser bị tắt trước thao tác nhập; không có ảnh bước 4, không coi file `04-first-answer.png` là đã tạo. Không có đo loa, Safari iPhone hay browser bên trong Threads.

## Lỗi và rủi ro được xác nhận

### F1 — High: khởi động ván độc lập với trạng thái âm thanh

`App.tsx:189–190` gọi init âm thanh bất đồng bộ; effect entry tại 248–251 tự gọi play. Không có quan hệ chờ mở khóa/nạp âm trước countdown. `sounds.ts:141–143` bỏ hẳn lần phát khi context chưa running hoặc buffer chưa có.

Tái hiện bằng module deploy: context suspended, init xong, phát count trước gesture → không có nguồn phát; gesture đầu → bốn lớp nhạc khởi động và lần count tiếp theo mới phát. Các nhịp đã bỏ không được phục hồi. Trình duyệt hạn chế autoplay và khuyến nghị mở/resume context trong thao tác người dùng: [MDN Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices#autoplay_policy).

### F2 — High: mất file một lần có thể mất tiếng suốt phiên

`loadWebBuffer` nuốt lỗi thành null, không kiểm tra HTTP status, không timeout/retry; `initSounds` đặt loaded trước khi hoàn tất. `playWeb` không gọi nạp lại file còn thiếu. `music.ts:77–80` đợi đủ cả bốn lớp; chỉ một lớp lỗi làm toàn bộ nhạc không bắt đầu. Listener mở khóa bị lấy ra khỏi queue sau lần gọi đầu, còn `setMusicOn` chỉ chỉnh gain nên không thử lại startWeb.

Tái hiện chính xác module production với lỗi mạng giả lập:

- Chỉ `key.wav` tải lỗi: count vẫn phát; key không phát sau init lần hai, bật/tắt và gesture tiếp; chỉ có một lần fetch key.
- Chỉ `music-b.wav` tải lỗi: không lớp nhạc nào phát; gesture tiếp hoặc bật/tắt không tải lại; chỉ một lần fetch lớp lỗi.

Đây là lỗi xử lý mạng chập chờn có thật trong code; không có bằng chứng file đó đã tải lỗi trong phiên của Huy.

### F3 — High: chưa theo dõi interruption khi trang vẫn đang hiển thị

`setupWebUnlock` đã có resume ở pointerdown/keydown/touchend và visibilitychange: **không phải hoàn toàn thiếu recovery**. Tuy nhiên không có listener `statechange` trên AudioContext, không có trạng thái suy giảm để báo cho người chơi, và `playWeb` bỏ tiếng khi context không running. Các nút đọc preference ON, không đọc sức khỏe bộ phát.

Fixture chuyển context từ running sang interrupted mà không đổi visibility: không tự resume; cả music/sound preference vẫn ON. Gesture tiếp theo phục hồi context và SFX. Do đó **nếu Huy chạm liên tục mà vẫn im, chỉ F3 chưa đủ giải thích**, cần kiểm tra thêm lỗi tải/khởi động nhạc hoặc audio route/WebView thật. `interrupted` là trạng thái do yếu tố bên ngoài, cần xử lý phù hợp: [MDN BaseAudioContext.state](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/state).

Đây là cơ chế có thể gây “đang có tiếng rồi im”, chưa chứng minh chính nó xảy ra ở giây 1–2 trong máy Huy.

### F4 — Medium: đã running nhưng chưa gesture → có SFX, chưa có nhạc

`onAudioUnlocked` dựa vào cờ chỉ được cập nhật bởi unlock handler. Nếu trình duyệt cho context chạy sẵn, initMusic vẫn chờ gesture. Fixture initial running: count phát, không lớp nhạc nào phát đến khi có pointerdown. Khi tiếng hiệu ứng ngắn kết thúc, người chơi có thể cảm nhận toàn bộ âm thanh đã mất. Đây cũng chỉ là một giả thuyết cho triệu chứng Huy, không phải kết luận đo trên máy.

### F5 — UX/accessibility: trạng thái tiếng chưa rõ, thời gian bắt đầu quá sớm

Hai biểu tượng ♪/♫ ở góc màn hình có accessible label nhưng không phân biệt được đang tải, bị chặn hoặc bị gián đoạn. Đồng hồ tự chạy trước khi tương tác làm người mới mất thời gian đọc màn hình và bất lợi cho người cần thêm thời gian hoặc dùng công nghệ hỗ trợ. Chưa đo hit area, keyboard/screen reader, contrast hoặc mobile reflow; không kết luận đạt/không đạt WCAG tổng thể. AX Value trong bridge không dùng làm bằng chứng sai ARIA vì chưa đối chiếu DOM.

## Kiểm tra tài nguyên và tái hiện

- 00:38:03 VN: **46/46 WAV HTTP 200**, parse RIFF/WAV thành công, hash MD5 khớp tên file; tổng 3.907.866 byte. Mốc kiểm một lần không chứng minh mọi mạng/ngày đều ổn. Xem `public-assets.json`.
- Bốn nhạc nền đều 16 giây; hash nguồn local khớp file production, RMS mỗi giây đều có tín hiệu. Không thấy file nhạc chỉ có âm 1–2 giây rồi toàn im. Xem `music-signal.json`.
- **5/5 kịch bản fixture có kết quả như mô tả**, thực thi module production nguyên bản bằng `node reproduce-deployed-audio.cjs`. Kết quả `reproduction-results.json`. Không phải test trình duyệt giả rồi coi là iPhone pass; fixture chỉ chứng minh hành vi nhánh code.
- Không có khả năng nghe/đo waveform đầu ra thiết bị qua screenshot. Chưa trace AudioContext state, resume rejection, asset fetch và audio route trong phiên lỗi gốc.

## Hướng sửa đề nghị — chưa implement/chưa duyệt thay đổi flow

1. **Bộ phát có trạng thái thực:** loading/ready/blocked/interrupted/error; vẫn giữ preference của người chơi riêng. Bắt statechange và phục hồi có giới hạn khi trở lại foreground; gesture tiếp phải mở khóa ngay, không tự bật preference đã tắt. Nếu trình duyệt cần gesture thì đưa hành động phục hồi rõ ràng, không hứa tự ép âm qua policy hệ điều hành.
2. **Nạp file chịu lỗi:** kiểm tra HTTP status, timeout, gộp request đang tải, retry có giới hạn; ưu tiên count/go/key/correct/wrong trước, nạp phần còn lại nền. Thiếu buffer phải có đường thử lại; nhạc lỗi một lớp cần retry/fallback rõ, giữ đồng bộ nhịp khi hồi phục.
3. **Đề xuất flow tối thiểu:** vẫn đến thẳng sân Nước Rút, chuẩn bị ticket/assets nền; phủ một nút “Chạm để bắt đầu” trước countdown. Chính lần chạm đó mở audio rồi mới chạy giờ. Không thêm trang luật/menu trung gian. Đây là thay đổi so với auto-start đã duyệt trước đây, **chỉ là đề xuất**, không âm thầm áp dụng.
4. **Nghiệm thu thực:** link từ Threads trên iPhone, Safari riêng và Android Chrome; cold/warm cache, chậm mạng và một WAV lỗi, chuyển nền/quay lại, im lặng theo preference, chơi lại và một ván hoàn tất. Đo riêng nhạc/SFX, đủ countdown/key/correct/wrong/combo/kết quả; kiểm tra ít nhất qua nhiều vòng nhạc 16 giây, ghi state/timing/failed asset khi lỗi xuất hiện. Xem kỹ trường hợp Huy vẫn chạm mà tiếng không trở lại.

Điểm tiếp tục: sửa lifecycle/retry/audio status tại một checkout riêng từ main mới nhất; chỉ thay flow sau quyết định sản phẩm. Audit này không cấp quyền deploy production.

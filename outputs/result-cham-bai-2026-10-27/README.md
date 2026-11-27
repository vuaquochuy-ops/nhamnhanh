# Màn kết quả 1v1 và Đua nhóm — phương án A "Chấm bài" (prototype local)

## Trạng thái mới nhất 27/10 tối: HEAD `18b3c61`, chờ Huy review trước khi tính chuyện push
Nhánh local `claude/result-cham-bai-20261027` trên main `9755d0c`, 3 commit: `a87e207` (con dấu, lịch sử), `d1c71df` (thử bong bóng/giấy nhớ), `18b3c61` (bản Huy duyệt hướng). Chưa push/deploy/native.
- **Tiêu đề:** Huy chọn kiểu 3 bong bóng cà khịa; bỏ giấy nhớ và nút chuyển. Nhịp bắt đầu sau tiếng thắng/thua (avatar 450ms, bóng 620ms, chữ từ 800ms), tối đa 14 cụm chữ.
- **Bảng nhóm "đua thanh điểm"** thay bục: mở theo thứ tự/điểm trước ván → thanh dài thêm (0,9s) → hàng trượt về hạng mới (1,65s) → vương miện nhảy + nhãn "X vượt Y!" (2,35s) → tem BÉT (2,55s). Tối đa 8 hàng có chuyển động.
- **Âm thanh** (file sẵn có, sau tiếng thắng/thua, theo công tắc tiếng): stamp/tick ở bóng thoại; count khi tỷ số 1v1 nảy; tick khi thanh dài, go khi trượt, levelup+rung khi bạn lên hạng, stamp khi đổi ngôi, smash+rung khi tem bét (thay tiếng smash lúc mở màn).
- **Chi tiết ván nhóm:** 4 ô số (câu đúng/combo/gửi/nhận phạt), tim, bảng hạng ván sắp theo hạng với thanh câu đúng và câu phạt còn lại.
- **Lịch sử 1v1:** phong độ 5 trận ngay ở nút gập; thẻ từng trận nhãn THẮNG/THUA/HÒA/HỦY theo góc nhìn bạn, tỷ số số của bạn trước.
- **Desktop:** fixture theo khung thật (nhóm 640px, 1v1 560px); thêm ca 8 người.
- **Kiểm thử:** tsc app/server; test:i18n-ui, i18n, versus-client, group-feedback-client, group-connection-client, group-throne, group-session qua. Browser 390px + 1280px, ảnh trong `race-board/` và `refine/`.
- **Hiệu năng:** 9 lượt (1v1, nhóm 5, nhóm 8) bản dev: 0 longtask >50ms; 31–40 Web Animations chỉ transform/opacity. Chưa đo FPS (pane browser bị ẩn nên rAF bị hãm 1Hz), chưa CPU throttle hay máy thật.
- **App iOS:** chưa ghép; trên native hiệu ứng mới đứng yên, âm/rung vẫn chạy.


## Cập nhật 27/10 chiều: thay con dấu bằng hai kiểu để chọn
Huy thấy con dấu chán, yêu cầu thử hướng 3 (bong bóng cà khịa) và 4 (giấy nhớ). Commit `d1c71df` trên nhánh đã rebase lên main `9755d0c` (đã bỏ đấu máu); `a87e207` là bản con dấu sau rebase.
- **3 · Bong bóng:** avatar người thắng bật lên, bóng thoại nở ra từ avatar, chữ bật từng cụm; tên người thắng xanh, tên người khác đỏ, tên nhiều chữ giữ liền; avatar gật sau khi nói xong. Hòa/huỷ: bóng viền đứt ở giữa, không avatar.
- **4 · Giấy nhớ:** tờ giấy vàng có băng dính rơi xuống, đập vào trang rồi lật nhẹ; cùng cách tô tên.
- Dịch nguyên câu rồi mới tách cụm để bản tiếng Anh vẫn khớp catalog.
- Bỏ các dòng máu/sát thương và fixture đấu máu; giữ thống kê vs6.
- Fixture có nút "3 · Bong bóng" / "4 · Giấy nhớ" để chuyển. Chuyển kiểu chỉ trong prototype; bản thật sẽ giữ một kiểu Huy chọn.
- Kiểm thử: tsc app/server; test:i18n-ui (248 render, đã bắt và sửa lỗi tách chữ/chưa dịch), test:i18n, versus-client, group-feedback-client, group-connection-client, group-throne, group-session qua. Browser 390/320px với 1v1 thắng/thua/hòa và nhóm, ảnh trong `headline-3-4/`.
- Chú ý: kiểu bong bóng ở 1v1 hiện avatar người thắng hai lần (trong bóng và ở khối tỷ số).


27/10/2026. Huy chọn phương án A và yêu cầu làm prototype local trên web, **chưa push/deploy**.

## Nguồn
- Checkout: `work/result-cham-bai-20261027` (git worktree của `game/`), nhánh local `claude/result-cham-bai-20261027`.
- Nền `origin/main` 9b251fa; commit `d9d4698`. Chưa push. Checkout `game/` (codex/versus-entry-recovery) không bị đụng.

## Đã đổi
- `VersusResultHero` (dùng chung 1v1 + nhóm): câu cà khịa thành con dấu bút đỏ, rơi từ to/nghiêng rồi nện xuống, nghiêng cố định −2°. Hòa/huỷ dùng mực xanh. Màn <360px chữ 28px.
- 1v1 (`RoomView` ResultCard + `VersusResultParts`): khối đối đầu hai vòng tên, vương miện rơi cho người thắng, tỷ số lịch sử nảy số vừa cộng (lấy `history.before` → `players.wins`); không có lịch sử thì hiện VS. Câu tóm tắt thành thẻ "khoảnh khắc" tô dạ quang số chính. Bảng 2 cột thành thanh so kè mọc từ giữa, bên hơn tô màu (Sai/Bị đẩy/Tự mất máu/Bỏ qua: ít hơn là hơn). Lịch sử trận gập mặc định.
- Nhóm (`GroupResults`): bục 3 hạng đầu (bậc mọc 3→2→1, điểm chạy từ trước ván tới sau ván, chip "Nhất +10"/"↑1", vương miện rơi cuối, tem BÉT nếu người bét nằm trên bục). Hạng 4+ giữ hàng cũ cùng hiệu ứng đổi chỗ. Dòng ván thành vé viền đứt, câu thách cá nhân nền dạ quang.
- Hiệu ứng chạy một lần theo resultId, web dùng Web Animations, tôn trọng giảm chuyển động và cờ `fx`. Không thêm âm (giữ win/lose/smash sẵn có). Native chỉ có con dấu động; khối mới hiện tĩnh.
- Nội dung, server, điểm, headline, tracking, A/B không đổi. Thêm 9 key tiếng Anh trong `en.json`.
- Fixture chỉ bản dev web: `?resultFixture=1` (`dev/ResultFixtures.tsx`, gọi từ `index.ts` dưới `__DEV__`).

## Kiểm thử thật
- `tsc` app + server qua.
- Qua: test:i18n-ui (248 render), test:i18n, test:versus-client, test:group-feedback-client, test:group-connection-client, test:group-throne, test:group-session.
- `test:copy`: không còn chuỗi thiếu từ file đã đổi; check vẫn fail như trên main vì chuỗi luyện tập có sẵn.
- `test:versus-results` không chạy được (cần server WebSocket sống); server không đổi.
- Browser fixture 390×844 và 320×640: thắng câu phạt, thua đấu máu, hòa tên dài, nhóm 5 người, nhóm 2 người đồng hạng, ván huỷ. Ảnh trong thư mục này.

## Giới hạn / tiếp theo
- Chưa thử với trận thật qua server, chưa máy thật/Safari iOS, chưa đo hiệu năng.
- Chưa ghép `game-ios/`; native cần đợt riêng.
- Chưa kiểm tra `expo export` để xác nhận fixture không vào bundle production.
- Chờ Huy review giao diện trước khi tính chuyện merge main.

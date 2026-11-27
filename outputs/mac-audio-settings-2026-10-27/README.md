# Mac audio settings — đã phát hành production 27/10/2026

Commit `0d22fd988e424eff715362106fb575552ef8a0f1`, nhánh `codex/mac-audio-settings-20261027`, checkout `work/mac-audio-settings-20261027` sạch, nền remote main `a99651e` đã xác minh mới. Đã push main/deploy production; live bundle/hash/health PASS 15:54:42 VN. Xem [release](RELEASE.md).

Cài đặt nhạc/hiệu ứng dùng store chung có subscription; đọc OFF về cập nhật ngay mọi nút. Một lần bấm bật đổi cả preference và đường phát. Đọc cũ tới muộn không ghi đè lựa chọn mới; ghi liên tiếp giữ lựa chọn cuối. Đồng bộ các nút shell/menu/trong ván/luyện, giữ giao diện/assets/mixer/volume/gesture và chính sách silent iPhone.

## Kiểm thử

- 8/8 suite liên quan qua: [tests.log](tests.log), trong đó test mới có bốn nhóm hydration/UI/source playback/race/persistence/error recovery. Localization giữ assertions và qua 248 render Việt/Anh sau sửa bộ mock cho hook mới.
- TypeScript app/server và Expo production web export qua; `git diff --check` qua.
- Safari Mac local: saved OFF → cả hai nhãn hiện tắt; click nhạc đúng một lần → nhãn bật/Safari có audio indicator; click SFX một lần; reload giữ cả hai nhãn bật. [Ảnh OFF](01-saved-off.png), [một click nhạc](02-one-click-music.png), [reload ON](03-reload-saved-on.png). AX bridge vẫn báo OFF sai nên kiểm theo nhãn nhìn thấy; không dùng indicator để khẳng định đã nghe loa vật lý.
- Chưa nghe/ghi âm đầu ra loa thật, chưa iPhone. Browser in-app bị Work settings tắt; dùng Safari native. Đã đóng tab QA và tắt server local.
- **Giới hạn cách ly:** preview được mở từ localhost, nhưng kiểm tra bundle sau QA phát hiện Metro cache giữ endpoint production dù lệnh export yêu cầu localhost. Có thể đã phát sinh guest/session tracking QA. Không bắt đầu ván/tạo/vào phòng, không đăng nhập/sửa account hoặc deploy. Lần đổi env tiếp dùng export `--clear`; không mô tả lượt visual này là backend-isolated.

[Chi tiết source và nghiệm thu](../../work/mac-audio-settings-20261027/docs/MAC_AUDIO_SETTINGS_2026_10_27.md). Tiếp: tải lại web để nhận bản sửa; vấn đề iPhone tắt chuông còn riêng.

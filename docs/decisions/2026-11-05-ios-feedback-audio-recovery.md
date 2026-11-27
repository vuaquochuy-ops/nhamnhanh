# Khôi phục hiệu ứng âm iOS khi app hoạt động lại

Trạng thái: đã implement local trong `12d5269` để sửa lỗi iPad Huy báo. Không thay đổi policy âm/silent, sản phẩm hoặc luật chơi.

Log thiết bị có interruption began khi ra nền nhưng thiếu ended sau quay lại. SoundBank cũ chỉ warm nếu interrupted=false nên có thể kẹt im hiệu ứng; nhạc Expo có recovery riêng. Code Swift gốc tái hiện được trạng thái chặn này. Dùng OnAppBecomesActive và kích hoạt lại shared AVAudioSession trước khi bỏ cờ interruption. Nếu activation thất bại thì tiếp tục chặn, thử lại ở active sau. Giữ mute và không phát lại cue cũ.

Regression chạy actual SoundBank cho missing-ended, activation failure/retry, mute/background; adapter/native API/preferences qua. iOS 1.0.1 (26) đã cài/mở iPad; binary cuối không có probe/log chẩn đoán. Huy xác nhận nghe câu đúng/combo sau mở lại trên 25, Huy xác nhận build 26 vẫn đủ tiếng câu đúng/combo sau ra Home iPad khoảng 10 giây rồi quay lại chơi. Không gọi API thành công là bằng chứng loa có tiếng.

[Báo cáo, nguồn Apple và bằng chứng máy thật](../../outputs/app-1.0.1-implementation-2026-11-04/IPAD_AUDIO_FIX_2026-11-05.md). Không push/upload/deploy.

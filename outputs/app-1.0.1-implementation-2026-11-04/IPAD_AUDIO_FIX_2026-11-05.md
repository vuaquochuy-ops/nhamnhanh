# Sửa mất tiếng hiệu ứng trên iPad — 05/11/2026

Source `12d5269`, nhánh `codex/app-1.0.1-20261104`. Nền `f8a0a7c`, không ghép thêm web hoặc đổi luật/điểm/đề.

## Hiện tượng và bằng chứng

Huy báo iPad nghe nhạc nền nhưng không nghe câu đúng/combo dù đã bật tiếng. Đọc lại cài đặt lưu trên máy: sound=on, music=on. Nhạc dùng Expo AVPlayer; hiệu ứng iOS dùng NhamFeedback/AVAudioPlayer.

Bản chẩn đoán local 25 (không commit code chẩn đoán, không upload) ghi native đã chuẩn bị đủ 43 âm, enabled/foreground=true, và `play()` trả true ở câu đúng/combo khi mở lại app. Huy xác nhận đã nghe lại câu đúng và combo sau mở lại.

Sau đó log iPad ghi background → interruption began → foreground resume, không có interruption ended tương ứng. Trong code cũ, resume trả về ngay khi interrupted=true nên toàn bộ cue bị chặn vô thời hạn dù app đã trở lại. Nhạc có cơ chế khôi phục riêng. Chưa có log trạng thái từ đúng khoảnh khắc Huy báo đầu tiên; lỗi lifecycle được bắt sau đó và tái hiện bằng code Swift gốc.

- [Hai công tắc đã bật](ipad-audio-settings-check.json).
- [Log native/cue sau mở lại](ipad-audio25-diagnostics.log).
- [Log vòng nền/foreground](ipad-audio25-lifecycle.log).
- [Tái hiện Swift trước sửa](ipad-audio-before-regression.log).

Apple cũng ghi rõ không bảo đảm mỗi interruption began đều có ended: [Responding to Interruptions](https://developer.apple.com/library/archive/documentation/Audio/Conceptual/AudioSessionProgrammingGuide/HandlingAudioInterruptions/HandlingAudioInterruptions.html). Việc khôi phục cần kích hoạt lại audio session.

## Thay đổi

Khôi phục tại OnAppBecomesActive thay vì willEnterForeground. Trên feedbackQueue, thử kích hoạt lại shared AVAudioSession; chỉ khi thành công mới xóa cờ interrupted và làm ấm các player. Nếu iOS từ chối kích hoạt, vẫn chặn tiếng và cho phép thử lại ở lần active sau. Không tự bật công tắc sound, không phát lại cue cũ và không đổi audio category/mixing/silent policy.

Bản cuối không có cờ chẩn đoán, ghi log âm, hoặc tự phát cue thử.

## Kiểm tra

- Swift thực tế: tái hiện lỗi cũ; sau sửa qua missing-ended, activation failure/retry, giữ mute/background; voice policy 20.000 thao tác qua.
- Adapter iOS, native audio API và audio preferences qua.
- [Native recovery](ipad-audio-recovery-native-test.log) · [Adapter](ipad-audio-recovery-adapter-test.log) · [Native API](ipad-audio-native-contract.log) · [Preferences](ipad-audio-preferences.log).

## Bản cài và thử máy thật

Đã build/ký/cài/mở **iOS 1.0.1 (26)** trên iPad và đọc lại đúng version/build. JS bundle khớp build 24; phần đổi chỉ ở native iOS. Đã xác minh binary cuối không chứa probe/log chẩn đoán. [Build](ios-ipad-audio26-build.log) · [Xác minh](ipad-audio26-verification.log) · [Cài](ipad-audio26-install.log) · [Mở](ipad-audio26-launch.log) · [Version trên iPad](ipad-audio26-installed-version.txt). Bản 25 chỉ dùng chẩn đoán. iPhone vẫn build 24; Android vẫn build 5 vì phần sửa chỉ trong module iOS. Không upload TestFlight, App Store, Google Play hoặc deploy.

Sau cài 26: chơi vài câu đúng và đến combo; ra Home iPad 10 giây/quay lại; khóa/mở khóa iPad; mở/đóng Control Center. Kiểm câu đúng/combo còn tiếng, nhạc trở lại, tắt tiếng vẫn tắt qua vòng nền, bật lại phát được. Chỉ ghi nghe thật khi Huy xác nhận; kết quả native API không chứng minh loa.

**Huy đã xác nhận trên build 26:** “Có, vẫn đủ tiếng sau quay lại” sau bài thử câu đúng/combo → ra màn hình chính iPad khoảng 10 giây → quay lại chơi. Đây là bằng chứng nghe thật trên iPad. Khóa/mở khóa, Control Center và vòng tắt/bật tiếng vẫn chưa có xác nhận riêng. Build 25 cũng đã được Huy xác nhận nghe câu đúng/combo sau khởi động lại.

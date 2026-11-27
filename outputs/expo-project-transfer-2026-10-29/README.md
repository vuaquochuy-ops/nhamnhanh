# Chuyển project Expo sang team · 29/10/2026

**Hoàn tất.** Trang Expo báo “You successfully transferred nham-nhanh from huyinin219 to huyinin219s-team.” API đọc lại02:37VN và CLI đọc từ checkout UI xác nhận owner mới.

Project: [@huyinin219s-team/nham-nhanh](https://expo.dev/accounts/huyinin219s-team/projects/nham-nhanh).

![Expo xác nhận chuyển thành công](transfer-success.png)

## Phạm vi và bằng chứng

- Huy yêu cầu trực tiếp chuyển project trong chat này. Giữ projectId `2f1fb67a-2ffb-4863-a9b3-3919b9f3a6d0`, bundle `com.nhamnhanh.app`, Apple team FARB3T6LA6 và Apple app6823474910.
- [Trước chuyển](preflight.json), [sau chuyển](after.json), [đối chiếu](verification.json). Lịch sử EAS17/16/15 và remote version18 còn nguyên. Không tạo project/app mới.
- Team chỉ có1Owner là cùng tài khoản Huy; [kiểm quyền](member-access-check.json). Không mời người mới.
- [Thông tin ký/hạn mức](signing-and-capacity.json): Expo sao chép các record ký sang account mới (ID nội bộ đổi). Serial/expiry certificate, UUID/expiry/status profile và key identifier submission khớp; profile active/certificate còn hạn tới16/10/2027. Không revoke/cấp mới certificate. Báo cáo không chứa private key/password.
- Project vars0, account vars và legacy secrets ở cả2account đều0; không có secret cần chép. Endpoint trong eas.json giữ nguyên. Team Free0/30used sau chuyển;15iOS+15Android limits đã đọc trước chuyển.
- app.json owner đã đổi trên checkout QA và checkout UI đang hoạt động. Commit lưu thay đổi `fdc289c` trên nhánh `codex/practice-input-crash-20261029`. Tại checkout `work/temple-polish-20261029` chỉ áp1dòngowner, giữ mọi sửaUI chưacommit của chat khác; cần đưa dòng này vào commitUI kế tiếp. Không pushGit trong lượt này.
- EAS CLI project:info tại checkoutUI PASS:fullName mới + projectId cũ. Không tạo build/tiêu quota/đổi sốbuild/cài điện thoại/uploadApple/đổi gói/gửiAppReview.

## Đường thực hiện

API transfer lần đầu bị Expo yêu cầu sudo reauthentication, không đổi owner. Tiếp tục bằng Safari đã đăng nhập; hộp xác thực được hoàn tất trong phiên và dashboard hiện Success. Không bỏ qua cơ chế xác thực. Sau đó đọc API độc lập để xác minh kết quả.

## Tiếp tục

Dùngowner `huyinin219s-team` với projectId cũ cho mọi lần build tiếp; không dùng checkout lịch sử owner cá nhân để build mà chưa cập nhật. Chốt sourceUI mới nhất và các sửa pending rồi build có kiểm thử. Transfer không cập nhật binary trên điện thoại; sốremote18/local19 cần được xét khi tạo bản tiếp theo.

# Kiểm tra hạn mức Expo team · 29/10/2026

Đọc live Expo API lúc **02:30 VN**. [Số liệu](summary.json).

| Tài khoản | Quyền Huy | iOS đã dùng | Android đã dùng |
| --- | --- | --- | --- |
| huyinin219 | Owner |15/15|0/15|
| huyinin219s-team | Owner |0/15|0/15|

Cả hai Free; kỳ01/10–01/11UTC (reset07:00VN01/11). Team có30lượt tổng gồm15iOS+15Android.

App config tại checkout UI `work/temple-polish-20261029` vẫn owner huyinin219, projectId2f1fb67a-2ffb-4863-a9b3-3919b9f3a6d0. Vì thế build EAS trước gắn tài khoản cá nhân. Đây là tài khoản cá nhân và Organization, cùng login của Huy có quyền Owner.

Phương án: transfer **project hiện có** sang team, cập nhật owner trong app config, giữ projectId/bundleIdentifier/com.nhamnhanh.app/Apple app6823474910; rà credential/env/build number rồi build source app mới nhất. Chuyển quyền Expo không phải chuyển app Apple. Không tạo project/app Apple mới để thay app cũ. Chưa thử build sau transfer nên chưa xác nhận pipeline thực tế.

Lượt này chỉ đọc; không transfer, sửa app config, tiêu lượt build, đổi gói hay upload Apple. Source UI hiện có sửa chưa commit của chat khác, giữ nguyên. Xcode local vẫn là đường build không tiêu EAS cloud quota.

Nguồn: [Expo account/transfer](https://docs.expo.dev/accounts/account-types/), [giá/hạn mức](https://expo.dev/pricing).

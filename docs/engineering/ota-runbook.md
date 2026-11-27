# Expo Update cho Nhẩm Nhanh

Bản iOS 1.0.1 (36) dự kiến là binary đầu tiên có `expo-updates`. Profile `preview` dùng channel `preview`, profile `production` dùng channel `production`. Fingerprint của từng nền tảng quyết định khả năng tương thích giữa binary và OTA. SDK kiểm tra khi mở app, tải ngầm và áp dụng ở lần khởi động sau. [Expo Updates](https://docs.expo.dev/versions/latest/sdk/updates/) · [Runtime versions](https://docs.expo.dev/eas-update/runtime-versions/)

## Trước khi phát hành

1. Xác minh đúng project Expo, commit, channel và nhánh đích bằng `eas project:info`, `eas channel:view <channel>`, `eas update:list --branch <nhánh đã xác minh>`. Với production, cần lệnh riêng của Huy cho đợt phát hành đó.
2. Chạy `npx expo-updates fingerprint:generate --platform ios` và chạy tương tự với `android`. So từng hash với runtime của binary đích và bản đã xác nhận tốt. Swift/Kotlin, dependency native, quyền, icon hoặc plugin config thay đổi thì phát hành binary mới.
3. Dùng cùng bộ biến `EXPO_PUBLIC_*` như binary đích. `eas update --environment <tên>` lấy biến từ Expo Services chứ không kế thừa `build.production.env` trong `eas.json`. Hiện cấu hình build production đặt server/site URL ở profile, nên trước một OTA production cần xác minh hai URL được cung cấp cho lần export, qua EAS environment hoặc biến shell đã đối chiếu. Export sạch và kiểm bundle để xác nhận endpoint trước khi publish. [Expo deployment](https://docs.expo.dev/eas-update/deployment/)
4. Thử nghiệm ở `preview` với binary preview cùng fingerprint. Kiểm mở offline bằng bundle có sẵn, tải online, tiếp tục ván đang chơi, đóng hẳn rồi mở lại, và Luyện tập trong WebView. So `updateId`, `runtimeVersion`, `channel`, `isEmbeddedLaunch` từ lượt visit đã bật analytics. Dữ liệu mới cần phiên bản ingest hỗ trợ các trường này.

## Phát hành theo tỷ lệ

```sh
eas update --channel production --environment production --platform all \
  --rollout-percentage 10 --message '<commit và phạm vi>'
eas update:edit <GROUP_ID> --rollout-percentage 50 --non-interactive
eas update:edit <GROUP_ID> --rollout-percentage 100 --non-interactive
```

Dừng ở từng mốc để kiểm tra lượt khởi động, lỗi/crash, tỷ lệ thoát và chức năng bị tác động. Theo dõi quota người nhận và băng thông trong Expo dashboard. Ghi commit, group ID, update ID, runtime theo nền tảng, channel, tỷ lệ và thời điểm VN. Nếu có rollout đang chạy thì kết thúc hoặc quay lui rollout đó trước khi mở một rollout khác cùng runtime. [Expo rollouts](https://docs.expo.dev/eas-update/rollouts/)

## Quay lui

Nếu có một group tốt cùng runtime, phát hành lại group đó. Nếu cần quay về bundle trong binary, gửi lệnh `roll-back-to-embedded` riêng cho từng cặp platform/runtime. Với rollout đang chạy, xác minh group đang phục vụ rồi dùng `--force-end-active-rollout` khi muốn bản quay lui thay thế rollout ngay. Các cờ dưới đây đã đối chiếu bằng EAS CLI 27.3.0. [Expo rollbacks](https://docs.expo.dev/eas-update/rollbacks/) · [EAS CLI](https://docs.expo.dev/eas/cli/)

```sh
eas update:republish --group <GOOD_GROUP_ID> --destination-channel <CHANNEL> \
  --platform <PLATFORM> --message '<lý do>' --non-interactive
eas update:roll-back-to-embedded --channel <CHANNEL> --runtime-version <RUNTIME> \
  --platform <PLATFORM> --message '<lý do>' --non-interactive
```

Dùng `eas update:list --branch <BRANCH>` và `eas update:view <GROUP_ID>` để đối chiếu kết quả. Kiểm máy mở lại sau khi đã tải chỉ thị. [Bằng chứng diễn tập preview](../../outputs/font-size-probe-2026-11-06/STATUS.md)

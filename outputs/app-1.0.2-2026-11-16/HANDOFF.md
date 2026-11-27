# Bàn giao app 1.0.2 (17/11/2026 ~20:45 VN)

Đọc theo thứ tự: file này → [FEEDBACK-APP.md](FEEDBACK-APP.md) (nhật ký từng sửa, commit) → [README.md](README.md) (build/TestFlight) → [CHECKLIST-40.md](CHECKLIST-40.md) (checklist QA bản 40 production) → [CHECKLIST-39.md](CHECKLIST-39.md) (checklist bản 39 staging) → [qa39-phuong-an.html](qa39-phuong-an.html) (phương án QA 39 Huy đã chọn).

## Trạng thái code
- Worktree `work/app-1.0.2-20261116`, nhánh `claude/app-1.0.2-20261116`, HEAD `ffddb89` (17/11 ~20:50: bộ đo Đấu hạng + Học Hành `4ce56e8`, vào nhanh `356e968` `b598fe8` `7fe6401` `ffddb89`). Chưa push GitHub. `node_modules` cài thật bằng `npm ci` (KHÔNG symlink: từng làm hỏng fingerprint build 37).
- App Expo/React Native, runtime theo fingerprint, EAS `appVersionSource: remote` + autoIncrement. Chữ: tiếng Việt viết thẳng + `src/i18n/en.json` (staging web dùng `CopyMessage`/`imported.json` → port từ web phải đổi cách viết chữ). Học Hành có bộ chữ riêng `src/i18n/content/hoc-hanh.en.json`.
- Kiểm thử chuẩn: `npx tsc --noEmit -p .`, `cd server && npm run -s test:copy`, `test:i18n-ui`, test liên quan, `TEST_PORT=<cổng riêng> python3 scripts/test-all.py`. Lần cuối (17/11 ~20:50, `ffddb89`): 195 qua; lỗi môi trường đã biết `training-net`, `training-library-v2-net`, `practice-input-crash`; `hardening` chập chờn khi chạy chung (riêng PASS).

## Sửa sau QA TestFlight 40 (18/11 ~00:10, CHƯA build)
- Nhánh app tới `6ad8955` (sau `ffddb89`): `8ae4695` Leo Tháp NGU 1 tiếng · `ecf368f` chữ Học Hành + Đấu hạng/1v1 72/96 · `56744e1` Đấu hạng nền ô ly · `16768c2` Học Hành xin đề 6 s + tự hỏi lại + lỗi trong thẻ · `ae031be` Pencil cho Học Hành. Chi tiết: FEEDBACK-APP.md mục "QA TestFlight 40".
- Kiểm: tsc sạch; test-all 195 qua, còn đúng 3 lỗi môi trường đã biết. Giả lập (Expo Go, staging): [Đấu hạng ô ly + chữ 72](screens/qa40-dau-hang-o-ly-chu-72.png), [Học Hành chữ 72](screens/qa40-hoc-hanh-chu-72.png) so với [64 trước](screens/qa40-hoc-hanh-chu-64-truoc.png).
- `6ad8955` Học Hành: nút "Bỏ qua" bị bàn phím che nửa (có từ trước, cả cỡ 64) → chuyển xuống hàng điều khiển cố định trên bàn phím; Huy duyệt sửa luôn. [Ảnh](screens/qa40-hoc-hanh-bo-qua.png).
- Kiểm lẹm chữ Đấu hạng (Huy hỏi 18/11): giả lập iPhone 18 Pro (chữ 72) và iPhone SE (màn <700pt nên vẫn 64 như cũ), ép tạm câu rộng nhất của bể Đấu hạng ("Dư của 67 ÷ 5"/"Remainder of 67 ÷ 5") và đáp án 4 chữ số (93 × 11), có băng bị phạt và dòng "+N câu phạt": không đè HUD, nút Bỏ qua hay bàn phím. Ảnh `screens/qa40-dau-hang-*.png`. Đoạn ép tạm đã gỡ, không commit.
- Link 1v1 (`/vs/`): KHÔNG đổi. Đính chính: app 1.0.1 không đọc link có đường dẫn khác `/`, nên bật AASA `/vs/*` sớm sẽ làm người dùng 1.0.1 bấm link mời mở app ra Home, không vào phòng. Huy chọn lại (18/11): **đợi 1.0.2 lên App Store rồi mới bật** (giữ quyết định 16/11). Trước đó link `/vs/` mở Safari là đã biết.
- Chưa thử: iPad thật với bút, máy thật. Tiếp theo: chờ Huy ra lệnh build TestFlight 41 production → test lại.

## Bản 41 (18/11 rạng sáng)
- EAS build 41 `a400cfd6-7277-4818-9973-258b8a6d9ac2` từ `6ad8955` FINISHED 00:40 VN, tự gửi TestFlight (submission `dd106398-9622-4caf-af07-44c26594fb2b`); App Store Connect sự cố từ 23:50 VN 17/11 (trang trạng thái Apple) nên chưa xác nhận Apple nhận. Kiểm lại bằng `eas-cli submit:status`; nếu gửi lỗi thì gửi lại đúng build này, không build mới.
- Huy không đợi: 01:5x VN cài thẳng lên iPhone 13 Pro Max (UDID `00008110-000E504201A0401E`) qua cáp — `expo prebuild` (production env, `ios/` bị ignore), `pod install` (cần `LANG=en_US.UTF-8`), `xcodebuild -configuration Release -allowProvisioningUpdates`, `devicectl device install`. Cùng code `6ad8955`, bundle chỉ chứa server production. Bản cài tay hiện số build 19 (Info.plist sinh ra) — không phải bản phát hành; cài TestFlight sẽ đè lên. Log: `work/device-build-41.log`. Cùng bản cài thêm lên iPad Air 3 (UDID `00008020-001103261104003A`) để Huy thử bút Học Hành.
- Huy test CHECKLIST-41 trên máy thật: OK, trừ iPad ngang Học Hành cột trái sát mép → `1444702` (lề 24pt hai bên, chỉ app; Huy duyệt sửa luôn), cài lại iPad 02:04. **TestFlight 41 không có `1444702`** → bản gửi Apple cần build 42 từ `1444702`.
- **Build 42** (Huy "Ổn, build 42" 18/11 ~02:05): EAS `bcca30e9-2248-44d5-b8b1-4e631f048d7c` từ `1444702`, fingerprint `26cd56c…` (thư mục `ios/` cài tay đã dời sang `work/ios-local-41` trước khi build), submission `c042084f-e79b-4d43-9f2e-d01cce4b6cc1`. Apple vẫn sự cố lúc tạo (bỏ qua gán nhóm tester). **Bản ứng viên gửi App Review là 42**, không phải 41.

## TestFlight
- Mới nhất **1.0.2 (40) nối PRODUCTION**: EAS build `0010bd77-e32b-4e0e-bd03-31dd93ad3bad`, commit `ffddb89`, profile `production` (server production Railway, `nhamnhanh.com`, Học Hành bật), runtime/fingerprint `8d57154…`, submission `09e4a745-ffb3-462c-9774-a3c024c745f5`. Huy ra lệnh build 17/11 ~20:50; build xong 20:59, Apple VALID/IN_BETA_TESTING (kiểm 22:56 VN). Chưa push nhánh, CHƯA gửi App Review, chưa thử máy thật.
- Trước đó **1.0.2 (39)**: EAS `3b7e03e9-0a12-4c7c-893f-19338eca38c3`, commit `6ad5c23`, profile `testflight-staging` (nối server staging, link `staging.nhamnhanh.com`), Apple VALID/IN_BETA_TESTING.
- Sau 39 đã sửa (chưa build): QA 39 mục 1,2,4,5A,6,7,8,9B + viền ô Phong độ xếp lớp — commit `92992ca` `93f15e7` `72ba1cf` `ffd10f7` `bc26dbf` `3f81c97`. `ffd10f7` thêm `app.config.js` (applinks staging chỉ khi `EXPO_PUBLIC_APP_ENV=staging`) → đổi native, bản sau phải build mới.
- Lệnh build (chỉ khi Huy ra lệnh): `npx eas-cli build --platform ios --profile <profile> --non-interactive --no-wait --auto-submit-with-profile production`. Theo dõi `eas-cli build:view <id> --json`, `eas-cli submit:status --platform ios --profile production --json`.

## Mục tiêu tiếp theo: gửi Apple App Review bản 1.0.2 nối production
Web production (`main` `57cddf6`, 17/11) đã có Đấu hạng + Học Hành + "vào nhanh"; `nhamnhanh.com/api/ranked/board` và `/api/hoc-hanh` trả 200.

Các bước (mỗi bước chờ Huy ra lệnh):
1. **Production web/server** (chat khác làm): ~~Phong độ tính cả trận xếp lớp~~ **xong 17/11** (staging `1537e7b` 07:32, production `3174e79` trên main 07:42, theo chat Đấu hạng `local_195be2d0-9dd3-41fd-90e9-b7f67993705b`; kiểm 17:17 VN: `3174e79` trên `gh/main`, bundle web production có `recentPlacement`; API `/api/ranked/profile` cần phiên nên chưa gọi được). Kiểm 17:17 VN: AASA production (sửa lần cuối 17:02 VN) + staging + CDN Apple vẫn KHÔNG có `/vs/*` (chỉ `?vs=`), link mời trên main là `/vs/<mã>`. Bỏ cuộc web: main và staging vẫn `v.leave()+refresh()` về sảnh (app đã sửa `92992ca`); Bỏ cuộc → kết quả + các sửa QA web (chat web `local_1ba7315d-a406-49cc-a733-633f03c039fe`); **AASA production thêm `{"/":"/vs/*"}`** (bản sửa `work/aasa-102-20261116` `594b261`; kiểm 17/11: production và staging CHƯA có).
2. ~~**App:** bật Học Hành trong `eas.json` production~~ **xong `267742e`** (Huy duyệt 17/11).
3. ~~**Tải nhanh trên app** + bộ đo `b4704b9`~~ **xong 17/11 tối** (Huy ra lệnh làm cả hai trước build production; xem FEEDBACK-APP.md mục "Bộ đo… và vào nhanh"). Nội dung cũ: port web `a83e002` + `7588bf9` (Học Hành nhớ cấu hình theo `have=`; Đấu hạng gọi hồ sơ không chờ socket, nhớ sảnh `src/account/rankedHub.ts`; Home tải sẵn sau 1,5s) + riêng app: lưu bản đồ Học Hành xuống máy qua các lần mở, nhớ sảnh cả khách.
4. Build 1.0.2 profile **production** → TestFlight → Huy test nhanh máy thật (đăng nhập, mỗi chế độ 1 ván, Đấu hạng 1 trận, Học Hành 1 màn, link `/vs/` từ Messenger/Zalo).
5. Soạn "Có gì mới" VI/EN + ghi chú người duyệt, Huy duyệt rồi gửi App Review. Bản 1.0.1 từng đặt tự phát hành sau duyệt — hỏi Huy giữ hay đổi.

Bước 4: build **40** production đã lên TestFlight (17/11 22:56) → tiếp theo Huy test máy thật trên dữ liệu production, rồi bước 5. Apple duyệt 12–48 giờ.

## Quy tắc (Huy)
- KHÔNG push nhánh/main, KHÔNG build/upload TestFlight, KHÔNG gửi App Review, KHÔNG deploy khi chưa có lệnh rõ của Huy. Hỏi trước mọi việc ra bên ngoài.
- Trả lời tiếng Việt, ngắn, dễ hiểu. Việc UI/UX: đưa phương án A/B (mockup nếu cần) trước, chờ Huy chọn.
- Ghi mọi sửa vào FEEDBACK-APP.md (mã mục, nguyên nhân, commit, trạng thái). Lỗi web cũng bị thì báo chat web.

## Công cụ đang chạy
- Metro Expo Go cổng 8099 (`exp://192.168.1.98:8099` (IP đổi 17/11 chiều), nối staging, `EXPO_PUBLIC_APP_ENV=staging`). Giả lập iPhone 18 Pro `B36BF2A4-5051-465C-A2E3-CD789F872206`.

## Trạng thái gửi TestFlight 41/42 (kiểm 18/11 03:58 giờ VN)
- Cả hai lượt gửi lên App Store Connect đều **ERRORED** (`SERVER_ERROR`) do Apple sập (status Apple: App Store Connect "Outage" từ 17/11 08:50 PST, vẫn ongoing):
  - build 41: submission `dd106398-9622-4caf-af07-44c26594fb2b`
  - build 42: submission `c042084f-e79b-4d43-9f2e-d01cce4b6cc1` (EAS build `bcca30e9-2248-44d5-b8b1-4e631f048d7c`)
- TestFlight hiện chỉ có tới build 40. Build 42 là ứng viên App Review (41 thiếu `1444702`), nên **chỉ gửi lại 42**, không build mới.
- Khi Apple hết sự cố (Huy đã duyệt build 42 + đưa lên TestFlight), chạy trong worktree app:
  `npx eas-cli submit --platform ios --profile production --id bcca30e9-2248-44d5-b8b1-4e631f048d7c`
  rồi `npx eas-cli submit:status --platform ios --profile production --json` tới khi 42 `VALID`.
- Vẫn KHÔNG gửi App Review khi chưa có Huy duyệt "Có gì mới" + ghi chú reviewer.

## Nhắc cập nhật (18/11 ~05:30)
- `d322d2a` thêm hộp nhắc M1/B1 vào 1.0.2 → bản gửi Apple sẽ là **build 43** (chưa build). Bản 42 vẫn trên EAS, không cần gửi lại TestFlight nếu đi thẳng 43.
- Chi tiết + bản vá OTA 1.0.1: `outputs/app-update-prompt-2026-11-18/README.md`.

## Build 43 (18/11 05:31 VN, lệnh Huy "build 43")
- Nguồn `claude/app-1.0.2-20261116` `d322d2a` (= 42 + hộp nhắc cập nhật M1/B1). Profile production, auto-submit.
- EAS build `7f5803f3-dec7-42dd-abd8-dba50e6ac362`, submission `75ab7a70-e100-4fb3-80ca-4f12336dd82f`.
- Bản 43 thay 42 làm ứng viên App Review; bộ hồ sơ review cần đổi số build 42 → 43.
- 05:52 submission FINISHED; 05:55 Apple **VALID / IN_BETA_TESTING** (TestFlight cài được). Email ITMS-90725: build bằng iOS 26.5 SDK, chỉ cảnh báo; từ 04/2027 phải build bằng Xcode 27 / iOS 27 SDK.
- 18/11 ~06:50: Huy Submit for Review build 43.

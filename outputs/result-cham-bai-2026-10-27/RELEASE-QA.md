# QA phát hành web — màn kết quả 1v1 và Đua nhóm (27/10/2026)

Huy yêu cầu chuẩn bị bản phát hành web, báo trước khi push; App iOS để sau.

## Đã phát hành production — 27/10 14:58 VN
- Huy xác nhận push `18b3c61`; lúc push main đã có `eb1989d` (luồng luyện tập, đã deploy 14:19) nên dừng, rebase (range-diff `=` cả 3 commit), hồi quy lại 88/116 với 28 fail trùng main, rồi Huy xác nhận lại push `a99651e`.
- Push fast-forward `eb1989d..a99651e` lúc 14:57:44 VN.
- Railway `d2bdb3ca-96c8-4e54-9eee-b9e981ce9502` SUCCESS 14:58:07 VN đúng `a99651e`; GitHub status Vercel + Railway success 14:58:23 VN.
- Live: `/health` ok, production, database ready/writable, `vs6`, experiment null, backup khi boot `07:58:05Z`. Bundle web live `index-26f0ab2b…` **khớp từng byte** bản build `a99651e` với `EXPO_PUBLIC_SERVER_URL` production + `EXPO_PUBLIC_TRAINING_LIBRARY_ENABLED=1`; có chữ mới, không fixture. [live-verify.json](live-verify.json).
- Chưa QA giao diện live: trình duyệt trong app bị từ chối mở trang production. Không tạo phòng/trận trên production.
- Rollback nếu cần: Railway cho phép rollback về `09e1ae83` (`eb1989d`); web theo deployment Vercel trước. Chưa cần.

## Nguồn
- Worktree `work/result-cham-bai-20261027`, nhánh `claude/result-cham-bai-20261027`; trước rebase HEAD `18b3c61`, phát hành `a99651e`.
- Nền `origin/main` `9755d0c` (fetch lại lúc QA, main chưa đổi); 3 commit phía trên: `a87e207`, `d1c71df`, `18b3c61`.
- Push nhánh này lên main sẽ kích hoạt auto-deploy Vercel/Railway theo cấu hình hiện có.

## Bundle production (`expo export --platform web`)
- Không lọt fixture: bundle không chứa `resultFixture`, `dev/ResultFixtures`, mã phòng giả `551203`/`482913`, style `groupContent`, nhãn tab "Nhóm 8 người"/"Phát lại"/"Thua, lật kèo" (đã dò cả dạng `\\u` escape). Chữ giao diện thật mới ("Phong độ", "vượt") có mặt.
- Dung lượng JS: main `9755d0c` 4.891.403 B (gzip 653.944) → nhánh 4.911.662 B (gzip 659.646): +20 KB thô, +5,7 KB gzip (+0,4%).

## Trận thật qua server local (DB tạm, cổng 3001; web dev 8125; 390×844)
Bot WebSocket dùng giao thức thật làm đối thủ; trình duyệt là người chơi thật, không dùng fixture.
- **1v1 (vs6)**, 3 trận cùng phòng:
  1. Bot thắng `finish` → bong bóng từ Minh "HUY NGU HƠN MINH", tỷ số đối đầu 0–1 nảy, thanh so kè 0/20, lịch sử 1 trận.
  2. Bot thắng → server chọn "CỐ LÊN, HUY NHÉ…" (lead-2), tỷ số 0–2.
  3. Bot bỏ cuộc → "MINH CHUỒN RỒI. HUY NHẬN LUÔN TRẬN NÀY.", bong bóng từ "Bạn", vương miện về Huy, tỷ số giữ 0–2 (bỏ cuộc không tính tỷ số). Lịch sử: THẮNG (đối thủ bỏ cuộc, không tỷ số), THUA 0–2, THUA 0–1; phong độ ● ○ ○.
- **Đua nhóm (g3)**, 4 người (3 bot + trình duyệt), 2 ván:
  1. Lan nhất: bong bóng từ Lan, bảng 10/7/5/4, tem BÉT VÁN cho bạn.
  2. Tú nhanh nhất: server chọn "LAN, ĐANG GÁY THÌ MẤT NGÔI."; bảng 17/15/12/8, nhãn "Tú vượt Lan!", Tú ↑1, Lan ↓1, vương miện về Tú.
- Console trình duyệt: 0 lỗi. Log server: không lỗi.
- Ảnh: `release-qa/`.

## Hồi quy đầy đủ (`python3 scripts/test-all.py`, server/DB tạm)
- Nhánh `18b3c61`: 86 qua / 28 fail.
- `origin/main` `9755d0c` (worktree tạm, cùng dependency, chạy sạch không chồng cổng): 85 qua / 29 fail.
- **Không có test nào chỉ fail trên nhánh.** 28 fail giống hệt main: `test:copy`, `sprint-entry-client`, `tower-client`, `tower-screen-qa`, `practice-client` và 23 bộ `training-*` (vd. `trainingLibraryEnabled is not defined`, mock `react-native` thiếu `Platform` cho `src/training/featureFlag.ts`). Đây là lỗi có sẵn trên main, ngoài phạm vi thay đổi này.
- `test:analytics` chỉ fail ở lượt main vì test chưa kịp khởi động server con (assert chờ cổng), qua ở nhánh → chập chờn theo thời gian.
- Mọi bộ 1v1/nhóm/i18n/hardening/native-client qua ở cả hai: versus-client/entry/history/results/pairs/combat, group/-session/-net/-throne/-persistence/-feedback/-connection/-tracking, i18n, i18n-ui (248 render).
- Lockfile nhánh trùng lockfile nơi cài dependency (`work/tower-practice-staging`).

## Giới hạn
- Chưa đo FPS (pane trình duyệt bị ẩn, rAF bị hãm 1Hz); đã đo 0 longtask >50ms trên fixture.
- Chưa thử Safari iOS/máy thật, chưa CPU throttle.
- Trận thật chỉ xem trạng thái cuối và trình tự chữ; chuyển động trượt/vương miện đã kiểm trên fixture.
- Native/app iOS chưa ghép (theo yêu cầu để sau).
- Dependency trong worktree là symlink sang `work/tower-practice-staging` (lockfile trùng); CI production cài từ lockfile.
- Commit có kèm `dev/ResultFixtures.tsx` + nhánh `__DEV__` trong `index.ts`; đã xác nhận không vào bundle production.

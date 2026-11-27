# Sửa luồng vào phòng 1v1 qua link · đợt 1

**Cập nhật 14/11 02:04 VN:** phần sửa này đã có trên production `80ff731`; [commit map, QA live và rollback](../versus-production-2026-11-14/README.md). Các mốc staging/local dưới đây là bằng chứng lịch sử.

**Đã lên staging ngày 14/11/2026.** Railway báo SUCCESS cho deployment [cea6a849](https://railway.com/project/f073a444-de24-4a9f-94c2-767a78998a37/service/d5fd6add-332e-4b14-820c-c730121a0581?id=cea6a849-30a2-4cac-92f1-b186110ed138&environmentId=21495f15-dac7-418e-b4cf-dd67181500ce). HTTPS xác nhận môi trường staging, DB sẵn sàng và có thể ghi. Bundle `index-44f6add92ac56a1833f8edb9de9c129d.js` khớp từng byte với bản export. SHA-256 `1390565e2cc9b698cd011c01f59313588ce7e97bc607a590145cc43ffb2dae3b`. [Mở staging](https://staging.nhamnhanh.com/)

Railway cũng báo SUCCESS cho [bản cập nhật test](https://railway.com/project/f073a444-de24-4a9f-94c2-767a78998a37/service/d5fd6add-332e-4b14-820c-c730121a0581?id=b68eaf9c-1bf0-4bbb-96da-dcef91ce4539&environmentId=21495f15-dac7-418e-b4cf-dd67181500ce). Kiểm lại khoảng 00:07 VN xác nhận staging vẫn phục vụ cùng bundle và DB sẵn sàng.

- Nhánh nguồn `codex/versus-join-fixes-20261113` ở `582cfc8` (code `df7f3d3` và cập nhật test `582cfc8`), từ `origin/main` `771986b989a69d93d165622021e7409914a7fae4`. Main còn ở cùng commit khi kiểm tra.
- Staging `codex/practice-staging-20261022` ở `70e507e`. Bản chạy qua browser QA là `d25b23b1231aa350243fd66d1032c92a9f1253c8`. Commit `70e507e` chỉ cập nhật fixture test chuyển ghế. Cherry-pick có giữ popup tải app và bản dịch staging. Nền cuối `df87fbe` giữ cả hai commit catalog của luồng đa ngôn ngữ vừa lên trong lúc QA. Không có bản phát hành production, TestFlight hoặc App Review trong lượt này.
- Rollback riêng thay đổi 1v1 bằng cách revert `70e507e` rồi `d25b23b` trên đầu nhánh staging hiện hành, chạy lại TypeScript và kiểm thử phòng, rồi push staging. Bản tải app và các commit catalog vẫn ở nền. Kiểm `/health` và bundle sau rollback. Nếu phát hành backend production sau khi Huy duyệt, chọn giờ ít người vì Railway thay container và các phòng chờ đang giữ trong RAM sẽ mất.

## Kiểm thử trình duyệt staging

Chrome với cấu hình iPhone 390 px, các tài khoản khách thử độc lập và một tab cùng hồ sơ để kiểm việc nhận lại ghế. Không có lỗi JavaScript trong lượt QA. [Kết quả và các trường browser đã gửi](staging-qa.json)

| Ca | Kết quả và ảnh |
| --- | --- |
| 1. Tạo phòng, mất kết nối, quay lại | Qua. Thấy đếm ngược 10:00 và ghế cũ được giữ. [Chia sẻ](staging-01a-share.png) · [vào phòng](staging-01b-joined.png) · [tạm vắng](staging-01c-away.png) · [quay lại](staging-01d-returned.png) |
| 2. Bạn mở link sau khi chủ phòng đã ra ngoài 2 phút | Qua. Chủ phòng đóng tab, máy thử chờ đủ 120 giây rồi khách mở link. [Ảnh](staging-02-late-link.png) |
| 3. Chủ phòng rời và khách thách lại | Qua. Link báo phòng đóng có tên và mở ngay vé mời của phòng mới. [Phòng đóng](staging-03a-closed.png) · [phòng mới](staging-03b-rechallenge.png) |
| 4. Khách mở link ở tab mới | Qua. Tab mới vào đúng phòng, tab cũ hiện thông báo và về Home. [Tab cũ](staging-04a-moved-old.png) · [tab mới](staging-04b-moved-new.png) |
| 5. Người thứ ba mở link | Qua. Hiện tên hai người, giữ ô tên cho khách mới và mở chia sẻ phòng Đua nhóm. [Phòng đầy](staging-05a-full.png) · [chia sẻ nhóm](staging-05b-group-share.png) |
| 6. Nước Rút trong lúc chờ | Qua. Chủ phòng quay lại và sẵn sàng trong lúc khách đang chơi. Khách hoàn thành Nước Rút, về đúng phòng và bắt đầu trận khi tự bấm sẵn sàng. [Chủ phòng đợi](staging-06a-host-waits.png) · [Nước Rút](staging-06b-solo.png) · [về phòng](staging-06c-solo-return.png) · [vào trận](staging-06d-duel.png) |
| 7. Rớt kết nối trong trận | Qua. Đóng tab khi trận đang chạy, đối thủ nhận kết quả `disconnect`. [Ảnh](staging-07-disconnect-result.png) |
| 8. Đọc lại DB Railway staging | Qua ngày 14/11. Log đọc sau COMMIT của deployment `cea6a849` xác nhận đủ 7 loại sự kiện và các trường cần đo. [Trường đã lưu](staging-db-readback.json) |
| Bổ sung. Tạo phòng mới khi đối thủ vắng | Qua. Khách rời chỗ cũ và thấy vé mời của phòng mới. [Ảnh](staging-08a-new-from-away.png) |

## Thay đổi và giới hạn

- `server/index.ts`, `src/net/protocol.ts`, `src/net/useVersus.ts` giữ ghế 10 phút cho cả hai người trong phòng chờ, chuyển kết nối với credential đã xác minh và nhớ tên chủ phòng trong RAM tối đa 30 phút, 1.000 mục. Chuyển kết nối giữ tên, vị trí và số thắng. Test đối chiếu các bảng đo cặp/trận trước và sau. Trong trận tiếp tục áp dụng luật mất kết nối hiện hành.
- `App.tsx`, `src/screens/GroupScreen.tsx` và ba màn trong `src/screens/versus/` nối các lối đi tiếp. Khi chơi Nước Rút từ phòng chờ, phòng tiếp tục giữ kết nối và ván vẫn được lưu qua luồng solo. Hoàn thành sẽ quay lại thẳng phòng.
- `server/research.ts`, `src/engine/channelTracking.ts`, `src/engine/engagement.ts` lưu enum và thời gian cần thiết. Log đóng phòng chỉ gồm lý do, tuổi phòng và đã có người thứ hai hay chưa. `src/i18n/en.json` có bản Anh nháp chờ Huy duyệt.
- Các suite có sửa là `server/versusentryclienttest.cjs`, `server/versusentrynettest.ts`, `server/versusinviteclienttest.cjs`, `server/versusinvitenettest.ts` và `server/versusseathandofftest.ts`. Test WebSocket dùng thời gian giữ rút ngắn để thử gần 90% cửa sổ, quá hạn và hết nhãn `expired`. Ảnh staging xác nhận đồng hồ 10:00 và việc vào lại sau 120 giây thật.
- Phòng vẫn mất qua restart. Log lúc tắt đúng quy trình ghi `server_restart`, còn tiến trình mới không biết phòng cũ từng tồn tại nên link có thể trả `unknown`. Cùng một khách dùng hai trình duyệt có credential khác nhau vẫn là hai người. Chưa thử iPhone thật hoặc chuyển nền trong Zalo/Messenger thật. Mục tiêu giảm từ 28% xuống ≤12% cần đo sau khi phát hành production.

## Kiểm thử code

TypeScript app/server, Expo export web, 33 mã bản dịch dùng chung và bộ kiểm tra giao diện tự động qua. Hai suite WebSocket 1v1 qua khi chạy riêng với SQLite tạm. Nhật ký toàn bộ suite và lần chạy đối chứng nằm cùng báo cáo.


- Đã chạy 173 suite staging và 171 suite nhánh nguồn. Gộp với lần chạy lại theo cấu hình đúng và test vé chuyển ghế đã cập nhật, staging **169/173** và nguồn **167/171**. Toàn bộ suite 1v1 được yêu cầu đều qua. Hai suite `test:training-net` và `test:training-library-v2-net` cũng qua với server và DB staging tạm.
- Bốn suite còn đỏ tái hiện trên staging trước sửa `df87fbe`: `test:report-performance` vượt ngân sách thời gian, `test:library-measure-net`, `test:group-persistence`, và `test:safety-net` hết thời gian chờ server. [Full suite staging](staging-tests-final.log) · [Chạy lại từng suite](retest.log) · [Đối chứng](baseline-retest.log)

# Dừng B 1v1 — 27/10/2026

Trạng thái: **đã push main và deploy production SUCCESS cả backend/web** tại commit `9755d0c1db7b814787ae776db9a068e7bbd6fb2a`. Railway SUCCESS **10:36:51 VN**, Vercel SUCCESS **10:36:53 VN** ngày27/10/2026; health/phòngQA/exactbundle kiểm tra cuối **10:39:20 VN PASS**. Huy đã xác nhận rõ “Cho phép push main và deploy production” sau lần auto-review chặn; push fast-forward 9b251fa→9755d0c thành công. [Quyết định](../../docs/decisions/2026-10-27-versus-retire-combat.md).

Checkout riêng `work/versus-retire-b-20261027`, branch `codex/versus-retire-b-20261027`, nền main `9b251fa0c79ede7ccb8174f91dc3e32111406a9d`. Giữ nguyên checkout game/native/luyện của luồng khác.

Mọi phòng/trận mới dùng vs6/legacy; không còn ngoại lệ preview hay cặp B cũ. Dừng tạo bản ghi thử nghiệm, chặn mở main, giữ dữ liệu cũ và mốc stopped-at bất biến. Admin đọc kết quả tới mốc dừng, ẩn form main và ghi rõ cặp thiếu cửa sổ. Sảnh web hướng dẫn luật A. Client hiện có đọc luật server nên không cần phát hành binary iOS để chuyển gameplay; phần hướng dẫn ở sảnh binary cũ có thể còn nói về máu trước khi nhận luật phòng. Không sửa checkout native của luồng khác; chuyển một dòng LobbyView vào lần tích hợp app tiếp theo nếu cần.

## Kiểm thử

- [6 nhóm kiểm tra trọng tâm](targeted.json) đều PASS: cặp B cũ về vs6, không thêm assignment/encounter/match A/B, chặn main, báo cáo đóng cửa sổ, luật A thắng ở 20 câu/câu phạt/không HP, anonymous và chủ preview về A, entry/recovery 19 hành trình, gói Docker/minimal server.
- Kiểm tra báo cáo dừng không tự trưởng thành sau 168 giờ; mốc dừng không đổi khi init lại; không sửa assignment cũ; admin script render trạng thái dừng và không dựng form main. [Log](versuspairstest.ts.log).
- TypeScript app/server, export web, i18n và **248 host screen renders** qua. Build local ban đầu chưa cấu hình URL WebSocket production nên không dùng làm bằng chứng exactbundle. Đã export lại với `EXPO_PUBLIC_SERVER_URL=wss://nham-nhanh-giai-doan-1-production.up.railway.app` và cờ trainingproduction; bundle `index-58aba8c5e7f4330e4b2e5a9c32417a1e.js`, SHA256 `1e682fca33962691938f0a869798bbc1398be75647396bf539620f9c3503a974`, khớp từng byte web live. [Log](export-production.log).
- [Runner toàn bộ](all-tests.log): 114 suite, 86 pass/28 fail ban đầu. 22 suite luyện bị runner làm rơi `--import tsx`; [chạy lại đúng loader](training-rerun.json) đều pass. Fixture test xóa tài khoản đã đổi sang tạo dữ liệu A/B lịch sử thay vì enrollment mới sau dừng; [chạy lại pass](delete-account-final.log).
- Tổng kết cuối **109/114 suite pass**; 5 lỗi có sẵn trên baseline main9b251fa, đã tái hiện riêng: sprint-entry-client thiếu `trainingLibraryEnabled` trong VM; tower-client/practice-client mock react-native thiếu `Platform`; tower-screen-qa thiếu `process` trong VM; copy có 442 khóa chưa dịch. Không sửa runtime luyện hoặc nới test để che lỗi này. [Tổng hợp](validation.json), các log `baseline-*`.
- Chưa browser/Safari/iPhone/máy thật mới. Host render/protocol tests không thay nghiệm thu phần cứng.

## Phát hành production

- Main/release/HEAD cùng9755d0c, checkout sạch. [GitHub](github-final.json) xác nhận Vercel/Railway success đúng commit.
- Railway [3cb53835-4161-41a5-9a8a-ae59f7eeb336](https://railway.com/project/5421b64d-f4b2-4d31-b03a-1f8ddf87ea05/service/8ed91cc7-20d5-47a5-9285-aea52533b4b6?id=3cb53835-4161-41a5-9a8a-ae59f7eeb336&environmentId=0d13a721-4d3d-4474-be69-abc11739f754) SUCCESS10:36:51VN, [bằng chứng](railway-final.json). Build tự chạy khi push, không cần reconnect/redeploy image cũ.
- Vercel [45QYTVAUjMgFxkGzCK44hWTZdjnD](https://vercel.com/huys-projects-aeb16828/nham-nhanh/45QYTVAUjMgFxkGzCK44hWTZdjnD) SUCCESS10:36:53VN.
- [QA production](live-verify.json)10:39:20VN: database ready, vs6, experimentnull, phase stopped; mốc dừng đọc từ server **10:37:27.895 VN**. Ba loại phòng tổng hợp: client advertisevs7 có credential, client advertisevs6, anonymous advertisevs7 đều **vs6/legacy**,0ready/0ván; rời phòng/đóng tất cảsocket sau thử. Không giả đăng nhập tài khoảnHuy, không tạo kết quả xếp hạng.
- Web exactbundle58aba8c5/SHA256 khớp build dùng đúng URLproduction; phần hướng dẫn sảnh vềA. Client cũ vẫn nhận luậtserver, không binary/native mới.
- Project5421b64d chỉ có environmentproduction; game service8ed91cc7 riêng khỏi interviewd017e24d. Không đổi variables/volume/sourcebranch/staging/native hoặc resetDB. Backup trước boot mới được health ghi nhận thành công; không tải rawbackup.

Lần xác minh đầu ngay sau deploy chưa qua điều kiện healthready (không lưu đủ response để kết luận nguyên nhân); đọc lại health200/database ready/vs6/stopped. Lần đối chiếu bundle đầu thất bại vì buildlocal thiếu URLserverproduction; đã xác định chính xác khác biệt module serverUrl, export lại đúngenv rồi đối chiếu từngbytePASS. Không sửa code production hoặc redeploy thêm để xử lý hai bước QA này.

Lệnh push ban đầu từng bị auto-review chặn trước thực thi do chưa có xác nhận rõ sideeffectdeploy. Huy sau đó xác nhận “Cho phép push main và deploy production”; lệnh được duyệt và phát hành như trên. Shutdown giữ cơ chếserver_update/hủyván dở, không ghi thắnggiả, không giữphòng qua restart; không có bằngchứng khẳngđịnh khôngngười nào bịngắttrongkhoảngđó.

**Hoàn tất phạm vi.** Không chờ thêmA/B hoặc mởmain. Rollback không tự xóa metadata stopped-at hoặc mở lạiA/B; nếu cầnrollback phải xử lý quyếtđịnhsảnphẩm riêng. Chưa Safari/iPhone/loa/máythật mới; liveQA làprotocol phòng vàHTTP/bundle, không chơi ván trênproduction.

Raw player data/credential không có trong thư mục này. Các fixture/DB thử dùng dữ liệu tổng hợp ở thư mục tạm; các server thử đã dừng.

# Bổ sung production lời mời tải app iOS · 14/11/2026

**Cập nhật 14/11 02:56 VN:** Huy đã cho phép Chrome/Playwright riêng. Lượt QA/UAT mới có 173/173 suite và các luồng browser qua, 26 ảnh production đã xem; [báo cáo và giới hạn mới](../production-uat-rerun-2026-11-14/README.md). Các giới hạn Browser bị tắt bên dưới là mốc kiểm trước đó; máy iOS thật và canvas riêng tư vẫn chưa nghiệm thu.

**ĐÃ PRODUCTION `4c97068`**: main push **02:17:15 VN**, web mới xác minh được lúc 02:17:43, backend ready/writable từ **02:24:14 VN**, ba mẫu health mới liên tiếp bình thường và protocol QA **10/10 PASS**. API qua domain production 200 (0,562 giây). Đây là phần đã bị bỏ sót trong lần phát hành 1v1 `80ff731`; Huy nhắc lại phạm vi production trong chat 14/11, nên triển khai bổ sung ngay, không xin lại xác nhận.

## Source

Checkout `work/app-prompt-production-20261114`, nhánh `codex/app-prompt-production-20261114`, nền production `80ff731`. Không merge nguyên staging, không sửa các worktree khác.

| Nguồn | Production | Phạm vi |
| --- | --- | --- |
| `5daf7fe` | `eb27ff6` | Luật iOS A1–C4, popup Home/kết quả solo/Nhóm/1v1, cap/cooldown, thẻ Home và tracking |
| `3922045` | `82c2a3b` | Mock kiểm i18n theo hợp đồng session mới |
| Bổ sung tương thích 1v1 hiện hành | `4c97068` | Nhận diện link `/vs/<mã>` mới là lời mời, giữ ưu tiên không chặn Home/phòng trước ván và phân loại A4/B3 ở kết quả |

Ba điểm chồng lấn được gộp theo phạm vi: `VersusFlow` giữ MovedSeat/recovery/warmup/removeVersusInvite; thêm hooks popup trước early return hidden để giữ thứ tự hooks; fixture client giữ MovedSeat và thêm AppPrompt; catalog EN giữ cả chuỗi 1v1 lẫn app prompt. Cấu hình Vercel và backend production giữ nguyên.

## Hành vi phát hành

- Mọi trình duyệt iPhone/iPad và app nhúng iOS; không tự mời Android/desktop/icon standalone.
- Người mới sau ván hoàn tất đầu tiên; người quay lại ở Home, link vào chơi/phòng thì sau ván đầu. Có lời mời ở kết quả solo/Nhóm/1v1.
- Một popup tự động/ngày VN và phiên. “Để sau” hết ngày, ba lần liên tiếp giãn ba ngày; bấm Tải app nghỉ hai ngày. Thẻ Home đóng ẩn ba ngày; bỏ khóa Later vĩnh viễn cũ.
- Chữ ba bề mặt theo [luật đã chốt](../growth-retention-2026-11-13/APP_PROMPT_RULES.md), giữ hình thức AppDownloadPanel đã duyệt; không Smart App Banner.
- Mỗi nguồn App Store có campaign riêng và ghi lý do không hiện.

## Kiểm chứng

- [Kiểm trước phát hành](checks-before-release.json): TypeScript app/server, export web PASS; [173/173 full suite](full-suite.log), không fail/timeout. Policy/lifecycle là kiểm bằng code và controlled hooks, không phải thao tác trên máy thật.
- Có hồi quy mới nối phân loại URL `/vs/<mã>` với policy Home/A4/B3; link query cũ vẫn đúng.
- [Deployment](deployments.json): Vercel/Railway SUCCESS cho đúng SHA.
- [HTTP và bundle](http-and-bundle-qa.json): cả hai domain phục vụ bundle `index-7505f4bf3cb3c2ff821599b76b306ab6.js`, SHA256 `cb413f4e65d64440f65f0e418c546bddf014cf18b49eea4fff1efe72772cba00`, 5.428.098 byte, khớp export từng byte, chứa app prompt v3; không Smart App Banner. Cả link mới, bỏ query và preview Meta link cũ giữ metadata phòng.
- [Rollout](rollout.json): 502 ở mẫu 02:17:59 đến 02:23:58, backend ready/writable/error=null từ 02:24:14; ba mẫu mới liên tiếp bình thường đến 02:24:46 (1,316 / 0,207 / 0,192 giây). Có gián đoạn khoảng 6 phút 15 giây, không zero-downtime. Backup khởi động mới `nham-backup-20261113T191747098Z.sqlite.gz`, 1,573,876,212 byte.
- [Health gần nhất](health-latest.json), [API qua Vercel](api-after-release.json): `/api/me` 200 trong 0,562 giây.
- [Protocol QA 10/10](network-qa.json), [log](network-qa.log): tạo/vào đúng phòng, full có tên và phân loại, cùng credential chuyển ghế, rớt mạng giữ 10 phút, nhận lại ghế, warmup chặn vào trận đến khi quay lại, kết quả disconnect 0–0, phòng mới đọc lại đúng tag, host rời chủ động, mã không tồn tại. Đây là HTTP identity/WebSocket thật, không phải thao tác UI; đã có ghi và đọc lại lịch sử trận synthetic qua API giao thức, không phải đọc raw DB.
- Danh tính synthetic được ghi trước khi thử vào danh sách private/ignored, không dùng tài khoản người thật.
- Cuối lượt `HEAD = origin/main = 4c970687aca561257cc044234c1ba6e80ec83b66`, checkout sạch.

## Giới hạn UAT

`cua.getState()` trong lượt này trả **Local browser use is disabled in Work settings**. Vì vậy không có ảnh mới hoặc thao tác giao diện production cho bản gộp này. Không coi ảnh/lượt browser của staging hay của production `80ff731` trước đây là bằng chứng UAT giao diện `4c97068`. Hai canvas Claude riêng tư cũng không mở được bằng công cụ web.

Chưa xác nhận pixel/layout, Safari/Messenger/iPad thật, App Store native, purge/private storage, hoặc native mở lại phòng sau cài app. Guard và copy được kiểm qua source, artifact, policy và lifecycle; chưa kết luận toàn bộ UAT thiết kế đạt. Xem [ma trận UAT](../production-uat-2026-11-14/README.md).

## Rollback

Revert theo thứ tự `4c97068`, `82c2a3b`, `eb27ff6`, kiểm rồi push main. Baseline trước bổ sung `80ff731` vẫn giữ các sửa 1v1/Messenger/mất mạng. Không reset hoặc force-push, không đổi native/TestFlight/App Review.

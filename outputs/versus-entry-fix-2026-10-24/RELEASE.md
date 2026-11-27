# 1v1: web production ·24/10/2026

**Đã online cả hai phía ở ed17e7f58e05f56881340ee222d35a9875ab8328.** [Web](https://nham-nhanh.vercel.app/). Source game/branch codex/versus-entry-recovery, nền a500a2f, commit chính6f6e67f + followup identityed17e7f. Không native binary, không thay staging hoặc database schema/volume.

## Bằng chứng cuối

- Vercel [wbaX9jL7T2EgsqwzeDiok6XE5iiK](https://vercel.com/huys-projects-aeb16828/nham-nhanh/wbaX9jL7T2EgsqwzeDiok6XE5iiK) SUCCESS **23:40:36 VN**.
- Railway [78950515-18ce-4ade-a51c-7cb14e059afc](https://railway.com/project/5421b64d-f4b2-4d31-b03a-1f8ddf87ea05/service/8ed91cc7-20d5-47a5-9285-aea52533b4b6?id=78950515-18ce-4ade-a51c-7cb14e059afc&environmentId=0d13a721-4d3d-4474-be69-abc11739f754) SUCCESS **23:40:51 VN**, đúng commited17e7f.
- HTTPS23:43:55 VN:200, bundle **index-28f8b7ed730d82921edf8d479f4db411.js** trùng từng byte buildfinal. SHA256 **3280985befffbc86473110b246d541571984772b6262b48c730f59e3c9028a5a**. Health200/ready/writable,163ms, không đọc rawdata. `http-final.json`, `github-final.json`, `railway-final.json`.
- **80/80 suite trên bản cuối PASS**,19hookjourneys (pending/retry/Hủy/timeout/lateframe/acklost/reload/intentpriority/identitydowngrade). TSapp/server, productionexport, copy1358/0thiếu, i18n/UI248render ở4kích thước. `all-tests-final.log`, entry tests, build-final.log. Trước followup cũng80/80pass; không lấy lượt cũ thay bản cuối.

## Thử production sau phát hành

Protocol QA dùng2khách tổng hợp,0ready/0ván: create lặp cùngrequestId giữ mã; solehostdrop→guestjoin mã cũ vẫn được và hostoffline hiện rõ; hostresume cùng ID/mã,2người không nhân đôi/readyreset; mã000000 trả lỗi cụ thể. Cuối lượtleave+close tất cảsocket. Create64/65ms, join63ms ởlượt cuối;3identity direct200/63/64ms, **không phải phân phối độ trễ người chơi**. `live-qa.json`23:43:58 VN, không lưu credential/owner/token/rawrecords.

Browserwebproduction dùng bảnbundlecuối: create→mã469410→reload→home→mở1v1→**tự phục hồi469410**, không nhập/bấm Vào phòng lại. Đã quan sát DOM sau phản hồi, không lấy pending là kết quả. Sau thửrời phòng, khôi phục tên QA cũ, trở vềhome/đóngtab/resetviewport. Không sẵn sàng/chơi ván hoặc đăng nhập/đăng xuất người dùng. Screenshot08 lấy lúc đổi viewport nên artifact thu nhỏ, không dùng để đánh giá layout; layoutmobile/desktop đã thử bằng ảnhlocal03/05/06, DOMproduction xác nhận phục hồi độc lập.

## Ca bổ sung và rollout

Lượt6f6e67f: protocolpass nhưng browserreload bị báo hết phiên trongvài giây. Bổ sunged17e7f chặn việc fallback về khôngcredential trong lúc restore khi HTTPidentity lỗi, và cho capability của phiên còn anonymous/owner=null gắn identity xác minh đầu. Owner đã xác minh khác vẫn bị từ chối; giữ safety subject. Fixture mới tái hiện hai nhánh, browserproduction sau followup phục hồi cùngmã đã qua. Không khẳng định đã truy hết tail latency hoặc mọi phiên người báo trước đó.

**Rollout đầu có khoảng lệch phiên bản**: web6f6e67f SUCCESS23:23:28 nhưng backend không tự deploy khi push; tới23:32:08 backendeb337dbf mới SUCCESS. Trong khoảng này client webmới không hoàn tất được hello_ack với backendcũ, có thể chờ/retry/offline. Đây là vấn đề phát hành, không phải bằng chứng vận hành liên tục không lỗi. Bảned17e7f hai phía hoàn tất cách nhau15s như mốc trên. Lần sau cần phát hành backend tương thích trước frontend yêu cầu protocolmới.

Connectsource ban đầu bị autoreview từ chối vì khả năng mọienvironment. Read-only inventory sau đó xác minh project5421b64d **chỉ có production**, servicegame riêng khỏi interview; gửi lại đúng repo/main/source hiện có được chấp nhận, không pincommit/thay variables/volume/staging hoặc serviceinterview. Backenddeploy cuối đúngservice/environment/commit đã kiểm tra, không dùng redeploy imagecũ.

## Giới hạn còn lại

- Giữ phòng60s và sessionRAM, không bền qua restart/deploy; owner mismatch thật cần nhập/tạo lại. Guest cookie/identity/transport vẫn có thể timeout, retry hữu hạn; không hứa kết nối tức thời mọi mạng.
- Chỉ khôi phục ngoài trận. Countdown/đang đấu vẫn disconnect/forfeit cũ, không hồi giờ/điểm hay thayA/B/lịch sử.
- Chưa iPhone/Safari/VoiceOver/âm/rung thật, không binary native. Binarycũ không opt-in, giữ hành vi cũ.
- Điều tra tail hạ tầng ở báo cáo group latency vẫn mở; không coi bản sửa UX/session là đã chứng minh hết rootcause hạ tầng.

Server/proxy/database QA local đã dừng; dependency symlink tạm đã bỏ sau test. Game checkout sạch, các thay đổi/untracked của chatkhác tại hub giữ nguyên.

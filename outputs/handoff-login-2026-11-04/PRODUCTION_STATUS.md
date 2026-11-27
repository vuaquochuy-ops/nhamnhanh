# Mang đăng nhập khi chuyển trình duyệt và mở icon · 04/11/2026

**Đã production `fd623f4`, xác minh API và bundle lúc 23:28:44 VN. QA API/tracking PASS; đã hoàn tất 15 phút theo dõi sau rollout.** Có gián đoạn gần 3 phút khi startup; không gọi là zero-downtime. Máy thật Pending.

## Source, quyền phát hành và phạm vi

- Checkout riêng `work/handoff-login-20261104`, nhánh `codex/handoff-login-20261104`.
- Nền/rollback trước thay đổi: `a236f21a99e574179347356e07d328b5685766df`.
- Feature: `1da4e8261a74ec2fd17136c5044c49c60b403076`.
- Mitigation startup backup: `fd623f48757eef0a1741b8e9e481843dfbbf5f14` (main production).
- Huy cho phép implement và đưa thẳng production, bỏ staging; cho phép tạo một tài khoản QA riêng và gắn cờ test. Sau khi backup thủ công timeout, Huy chọn backup tự động khi Railway khởi động và yêu cầu giảm gián đoạn.
- Push main fast-forward thành công, không force. Fetch lại trước push xác nhận main vẫn `a236f21`. Không merge staging/native; không đổi domain, Vercel/Railway/env/config, TestFlight hoặc Play.

## Thay đổi

- Login dùng chung `issueSession`. Hai luồng giữ hash phiên nguồn, hạn đăng nhập 10 phút và cấp cookie mới ở đích; kiểm phiên nguồn còn hiệu lực.
- Đích cùng user không cấp phiên thừa; đích khác user giữ nguyên. Đăng xuất/đổi mật khẩu/xóa tài khoản thu hồi sessions hiện hành nên vô hiệu phần đăng nhập.
- Chuyển tiến trình và dùng mã một lần hoàn tất trước bước đăng nhập. Bước đăng nhập dùng savepoint riêng; lỗi không hỏng phần tiến trình. TTL tiến trình giữ 15 phút/30 ngày, icon giữ R6 khi không mang được đăng nhập.
- Đua nhóm: giữ liên kết credential với tài khoản đích sau khi mang đăng nhập, kể cả Safari trước đó có cookie khách, để không đổi ID/phòng/điểm.
- AccountProvider tra `/me` nền; receipt giữ metadata cho retry local. Không thêm màn chờ, popup hay câu chữ sản phẩm.
- Ledger thêm cột nullable `login_source`, `login_carried`, `login_skip`; trang số liệu có bảng đăng nhập khi chuyển kênh, giữ cách đếm visitor/thiết bị. Chỉ event nguồn đã đăng nhập mới có `loginCarried/loginSkip`. Lỗi kỹ thuật dùng `loginSkip=error`, tách khỏi expired/revoked/other_account.
- Backup dùng gzip level 1 thay mức mặc định 6, giữ đầy đủ snapshot SQLite, quick_check/foreign_key_check, quyền file, retention và backup trước migration/listen.

## Kiểm thử local

**156/156 suite có PASS:** 155 PASS lượt đầu; `training-net` chạy lúc thiếu export `dist`, rerun sau khi nối export PASS. Bốn baseline cũ (`tower-client`, `tower-screen-qa`, `practice-client`, `copy`) đều PASS, không lặp lại bốn lỗi cũ.

TypeScript app/server, export sạch production, client receipt/AccountProvider và Docker package 143 dependencies PASS. Sau mitigation, chạy lại hardening backup/restore và production-mode local 107 request, đều PASS. [Tóm tắt](qa/tests-summary.json) · [Toàn bộ hồi quy](qa/regression.log) · [Rerun training-net](qa/training-net-rerun.log).

Ma trận HTTP cả hai luồng PASS: phiên mới khác nguồn, `/me` đúng user, nguồn còn dùng được, claim guest đích, hết đúng 10 phút, logout, đổi mật khẩu qua reset thật, đích cùng/khác user, replay 410 không tạo phiên, DB trigger giả lỗi cấp phiên vẫn chuyển tiến trình. Icon thêm refresh gia hạn và xóa ba cột đăng nhập khi request khách có cookie nguồn. Logout hiện hành xoay cả cookie khách nên refresh từ jar đã nhận logout trả 410 như trước; mã chưa refresh vẫn bị thu hồi qua session nguồn.

Client thực PASS metadata tracking, nhận receipt không hiện R6 khi carried, fallback R6 khi không carried, retry receipt không redeem lại và AccountProvider bỏ `/me` cũ nếu handoff tới khi đang mount. Group HTTP/WS PASS giữ ID/phòng/điểm trong ca mang đăng nhập và kiểm scope/suspension cũ.

## Mitigation và gián đoạn thực tế

Railway service có volume SQLite không cho hai deployment cùng mount, nên healthcheck không bảo đảm zero-downtime ([Railway](https://docs.railway.com/deployments/healthchecks)). Huy đã được giải thích giới hạn này trước push. Chỉ một lượt deployment; không bỏ backup hoặc đổi kiến trúc để né giới hạn.

Benchmark bước nén trên cùng file local 4.339.343.360 byte:

| Mức gzip | Thời gian nén | Kích thước gzip |
|---|---:|---:|
| 6, trước | 34.144 ms | 592.451.211 byte |
| 1, sau | 14.774 ms | 731.059.595 byte |

Nhanh hơn khoảng 57% ở **bước nén trên host**, file lớn hơn khoảng 23%; không suy thành giảm tổng downtime Railway. Production trước push còn 9.164.115.968 byte trống. Tín hiệu health trước push: 0 phòng/1 kết nối 1v1; trước startup mẫu sau là 0/0. Các tín hiệu này không chứng minh không có người chơi solo/nhóm.

Mốc sampling rollout:

- Health cũ còn bình thường 23:25:41 VN.
- Sample timeout bắt đầu 23:25:52 VN; 502 từ mẫu 23:26:13 tới 23:28:33.
- API ready/writable/error=null lần đầu quan sát **23:28:44 VN**.
- UI Railway ghi mount volume 23:25:54, start container 23:25:55. Backup hoàn tất 23:28:35; startup vẫn khoảng 160 giây. Chưa có timing từng phase production để tách SQLite snapshot/check/compress/copy.

Sampling không xác định toàn bộ downtime chính xác. Không khẳng định rollout đã tránh gián đoạn hoặc nén nhanh đã giảm downtime so với bản trước. [Các mẫu](qa/rollout.jsonl) · [Benchmark](qa/backup-compression-full.json).

## Deployment và bundle

- [Vercel `PncoSpWChjA2My4kbcDgLoC4suJo`](https://vercel.com/huys-projects-aeb16828/nham-nhanh/PncoSpWChjA2My4kbcDgLoC4suJo), SUCCESS theo GitHub 23:25:46 VN.
- [Railway `d05c6b48-cdcf-4cc0-baf0-e8c8c900672c`](https://railway.com/project/5421b64d-f4b2-4d31-b03a-1f8ddf87ea05/service/8ed91cc7-20d5-47a5-9285-aea52533b4b6?id=d05c6b48-cdcf-4cc0-baf0-e8c8c900672c&environmentId=0d13a721-4d3d-4474-be69-abc11739f754), SUCCESS theo GitHub 23:25:57 VN. Trạng thái này chưa đồng nghĩa API ready.
- Backup startup `nham-backup-20261104T162555145Z.sqlite.gz`, **1.125.118.353 byte**, lastSuccessAt 23:28:35 VN. Backup hoàn tất trước migration/listen.
- Bundle live `index-ebd628fef86dbcf1a867d5b0561fa972.js` khớp **từng byte** archive/export sạch từ đúng commit, public env production và lệnh Vercel.
- SHA-256 `9bfb930355223b60f21a8a3af12bb1f23427651bf13126901482ed81ca12041c`.
- Lượt export đầu thiếu `EXPO_PUBLIC_SERVER_URL`, phát hiện qua diff và tái export đúng URL WS production; không đổi source/config hoặc redeploy để ép hash.

[Deployment statuses](qa/deployments.json) · [Xác minh live](qa/verification.json) · [Export sạch cuối](qa/export-clean-production-env.log).

## QA live · 23:30–23:33 VN

Dùng một tài khoản QA và hai visitor QA có cờ test. Không tạo ván/ticket chơi/kết quả giả, không thay đổi dữ liệu người chơi thật. Mật khẩu/ID QA lưu riêng local trong `work/private/`, không vào Git hoặc báo cáo chung.

| Ca | Kết quả |
|---|---|
| Escape đăng nhập | Cookie đích mới, `/me` đúng user, phiên nguồn vẫn dùng được; replay 410 không thêm phiên |
| Icon đăng nhập | Như escape, hoàn tất trong 10 phút |
| Escape và icon khách | Snapshot giữ nguyên, vẫn là khách; replay 410 |
| Nguồn QA logout trước redeem | `loginSkip=revoked`, tiến trình vẫn HTTP 200 |
| Tracking | 4 event HTTP 200; read-only DB xác nhận loginCarried 1/0, loginSkip null/revoked đúng |
| Ledger và cờ test | 3/3 cờ test; mỗi flow 1 khách, 1 carried, 1 revoked; hàm handoffCounters live available=true, đủ 2 flow, không lỗi |
| Admin | HTTP 200, HTML khớp commit, script hợp lệ và đủ nhãn bảng chuyển đăng nhập |

[API](qa/live-api.json) · [DB QA chỉ đọc qua console](qa/live-tracking-console-observed.json) · [Admin HTTP](qa/admin-http.json).

**Giới hạn:** chưa reload/kiểm tương tác toàn bộ dashboard đã đăng nhập; tab cũ giữ khóa Huy nhập trực tiếp. Full report worker có lỗi memory baseline trước rollout (23:13:29 VN) và lặp lại sau rollout lúc 23:32:09 VN, heap 2048 MiB / 206.270 ms / SIGABRT (không thuộc thay đổi này). Hàm số liệu chuyển kênh đã chạy trực tiếp trên DB live; HTML/script được đối chiếu độc lập. Máy thật iPhone Threads → Safari → icon Pending, không coi HTTP hoặc host test là nghiệm thu máy thật.

## Theo dõi sau rollout

Đã hoàn tất **901 giây** sau xác minh, kết thúc **23:43:56 VN**. 85/85 mẫu health sau phục hồi đều ready/writable/error=null; 0 mẫu lỗi, tỷ lệ lỗi endpoint health trong mẫu = 0/85. Không lấy tỷ lệ này làm tỷ lệ 5xx toàn bộ traffic. Các ca QA redeem đều thành công, không có lỗi redeem quan sát được trong QA. Kết quả [monitor-final](qa/monitor-final.json), [tóm tắt](qa/monitor-summary.json).

Log Explorer bản mới kiểm đến 23:37 chỉ khớp cảnh báo SQLite và lỗi report-memory baseline, không khớp lỗi login/redeem; đây là log ứng dụng, không phải mẫu số toàn bộ HTTP request. [Ghi nhận log](qa/logs-observed.json). Full report memory và nghiệm thu máy thật vẫn là giới hạn còn lại; không thực hiện thêm deploy/rollback.

## Rollback

Nếu đăng nhập/chuyển kênh lỗi, tạo revert về nội dung main trước đó `a236f21` rồi deploy lại. Giữ dữ liệu SQLite hiện hành và cột nullable, không restore snapshot cũ hoặc gỡ cột. Không tự redeploy nếu chỉ có lỗi dashboard baseline.

## QA lại theo yêu cầu Huy · 2026-11-04T23:49:22+07:00

Lượt mới: **12/12 ca API production và 8/8 suite sát thay đổi PASS**, 4 event mới/9 capsule QA đối chiếu DB đúng, ba mẫu health cuối bình thường; bundle/main vẫn `fd623f4`. Không sửa code hoặc deploy. Máy thật và dashboard full-report giữ giới hạn đã nêu. [Báo cáo lượt QA lại](qa-rerun-20261104-2346/README.md).

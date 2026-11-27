# Web auth, chuyển trình duyệt và màn hình chính · production 03/11/2026

**Đã production `cf375ab`; QA sau deploy chưa phát hiện lỗi mới trong các ca đã kiểm.** Phần thiết bị chưa thử và gián đoạn rollout được ghi rõ bên dưới.

Huy ra lệnh trong chat ngày 03/11: nếu bản ổn thì đưa production và QA lại sau phát hành. Đây là quyền phát hành web/backend của luồng này; không native, domain hoặc cấu hình mail production.

## Ứng viên

Checkout `work/sprint-result-20261031`, nhánh `codex/homescreen-production-20261103`, merge `cf375ab`: main hiện hành `a8a0a02` + feature `41b4ee6`. Giải conflict duy nhất ở imports `server/accounts.ts` bằng giữ cả ReportStore của main lẫn imports auth/homescreen. Giữ cấu hình railway/vercel/Dockerfile production từng byte. Không merge nhánh staging. `dist-escape/` không đổi.

Phạm vi: auth L1–L9, escape T1–T6, homescreen và lời mời v2 T1–T5 đã duyệt. Recovery phone chỉ thêm bảng/index, không backfill/đổi số cũ. Homescreen chỉ thêm bảng/index cho mã băm một lần 30 ngày và snapshot. Startup production backup trước migration theo boot hiện hành. Giữ các sửa dashboard mới trên main.

## QA trước và sau phát hành

Trước push: TS app/server, export production, harness `scripts/test-all.py` với DB/server riêng, Docker COPY boundary. Bằng chứng staging v2 và iPhone QA7 ở báo cáo trim; Android v1 Chrome→icon đã thử trên Pixel8/API36. Android Threads chưa đăng nhập, chưa thử trên điện thoại Android thật. Không ghi các ca này là PASS.

Sau push: xác minh Railway và Vercel đúng commit; theo dõi HTTP health tới DB ready/writable và backup mới; tải bundle/manifest/icon/SW; API chuyển khách một lần và query/manifest qua origin production với guest QA riêng; browser Home/Account/recovery/solo/results/BXH ở375/1280 VI/EN; Chrome Android giả lập nếu còn truy cập được. Không dùng tài khoản/người chơi khác để thử; không gửi mail tới người chơi; không reset dữ liệu cũ. Ghi các gián đoạn rollout riêng.

Rollback: main `a8a0a02` là bản trước phát hành. Nếu lỗi nghiêm trọng, ưu tiên sửa hoặc rollback source deployment, giữ DB hiện hành; không restore DB/xóa dữ liệu người chơi để rollback code. Mã homescreen mới cần được giữ lại khi lên lại bản hỗ trợ.

## Baseline trước deploy

16:05:32 VN: backend/production health200, DB ready+writable, error null; backup gần nhất610.348.418byte. Web bundle `index-ae5c044966dfef2aeb9762cde7c73349.js`. Dashboard báo worker active/cache0, discardedJobs3 và một lượt trước186.157ms; đây là vấn đề baseline đã có trước release này. Railway production `85656d5c`; staging v2 `751dc211` vẫn SUCCESS.

Mốc 16:12 VN: **đã push main `cf375ab` lúc 16:12 VN, đang xác minh readiness và QA sau deploy**. Railway `df8001b2-f89e-4d42-9980-6b2313139008` và Vercel `8sp7QupEwntJecijKMrACMqxRWx3` báo SUCCESS; API còn trả502 trong lúc startup. Không dùng deployment SUCCESS để thay DB readiness.

Trước push: TS app/server và export production PASS. Harness chính thức 142/146 PASS; bốn FAIL baseline cũ: tower-client/mockPlatform, tower-screen-qa/process VM, copy/training strings, practice-client/mockPlatform. Docker production package PASS. Một lần gọi suite thô ban đầu thiếu harness WebSocket bị ECONNREFUSED; đã bỏ kết quả đó và chạy lại toàn bộ bằng `scripts/test-all.py`.

Web mới bundle `index-d119381eefa10a0b8cd2f0a466f52ad3.js`, 5.080.647byte, SHA256 `5d2521fc823915f5e854c2ef9042123fe191ca4e2168f586765f334fa8e381d9`; APP_VERSION v2. Manifest iOS/Android, ba icon, SW, privacy VI/EN đềuHTTP200. Chưa claim byte-match export local vì môi trường build Vercel có biến riêng.


## Kết quả production sau phát hành

**Đã phát hành và QA lại; chưa thấy lỗi hồi quy mới trong các ca đã kiểm.** Main `cf375ab` vẫn là bản phát hành của lượt này. Không có hotfix hoặc deploy lần hai. [Production](https://nham-nhanh.vercel.app/).

- [Vercel](https://vercel.com/huys-projects-aeb16828/nham-nhanh/8sp7QupEwntJecijKMrACMqxRWx3) SUCCESS; [Railway](https://railway.com/project/5421b64d-f4b2-4d31-b03a-1f8ddf87ea05/service/8ed91cc7-20d5-47a5-9285-aea52533b4b6?id=df8001b2-f89e-4d42-9980-6b2313139008&environmentId=0d13a721-4d3d-4474-be69-abc11739f754) SUCCESS, đúng commit.
- Health đầu tiên quan sát được ready sau rollout: **16:15:46 VN**. Backup mới hoàn tất trước đó, **647.304.654byte**. Health lúc **16:29:40 VN** vẫn production/ready/writable/errornull, còn2.335.039.488byte; báo cáo cache1/idle, lượt gần nhất197.726ms, không failure. Báo cáo chậm/hủy revision là baseline đã nêu; không kết luận đã sửa hết dashboard trong đợt này.
- API `/api/me`, mastery và BXH blitz/zen/sprint bậc5 đều200/JSON. Mẫu đơn205–830ms gồm mạng, không phải benchmark.

### Ảnh hưởng rollout có quan sát

Monitor ghi502 từ **16:13:14** tới lần mẫu502 cuối **16:15:28**, rồi ready200 **16:15:46**. Đây là khoảng gián đoạn do backup/startup hiện hành; sampling10giây cộng thời gian request, không xác định toàn bộ cửa sổ outage. UI tài khoản báo502 và tự hồi phục sang form khi backend sẵn sàng. Không gọi deploy không gián đoạn hoặc coi SUCCESS là API ready. Web mới đã có trước API ready. PB local cũ trong browser không mất (blitz1142/sprint85310ms trước–sau giống nhau).

Mẫu log proxy trả501entry từ16:23:16 tới16:23:45 VN:491HTTP200,4HTTP302,3HTTP400,3status0; không5xx trong mẫu này. Status0 không tính là200, không suy mẫu thành toàn bộ traffic. Không lưu IP/UA/query code trong bằng chứng tổng hợp.

### QA chức năng

| Ca | Kết quả production |
|---|---|
| Assets và bản chạy | Bundle v2/manifest iOS+Android/icon/SW/privacyVIEN200; SHA256 trong assets.json |
| Escape guest | API create→redeem qua origin Vercel và cookie jar riêng PASS; một lần/reuse410, không trả cookie/session trong body |
| Icon guest | 30ngày, source-ready200/different-owner410, manifest động giữlink/arrival/hs/no-store, redeem200/reuse410, source installed và guest vẫn signedout PASS |
| Home responsive | Browser thực375/1280 VI/EN PASS quan sát; PB cũ giữ nguyên. Không là Safari/Threads UA hoặc máy thật |
| Auth mới | Máy chưa có remembered-login mở Create account; required/optional đúng, nhập tên có dấu bằng setValue không biến dạng. Chuyển login và username quá24ký tự được chặn. Đây không là test bàn phím tiếng Việt vật lý/iOS IME |
| Login401 | Dữ liệu giả, thông báo chung “Email, tên đăng nhập hoặc mật khẩu chưa đúng”; không tạo tài khoản QA production |
| Recovery | Form email→manual có phone/Zalo, username không bắt buộc/note, số0868 637997 và nútcopy báo “Đã sao chép” PASS. Không submit yêu cầu hoặc gửi thư production; inbox delivery/autofill vẫn chưa thử |
| BXH | Browser mở Sprint/bậc5 và tải xong; API ba mode200. Không thay các bản ghi tài khoản |
| Android C3/C4 | Pixel8 giả lập/Android16/API36/Chrome133.0.6943.137: ván1Zen0 khôngC3; ván2Zen0 cóC3; điều hướng khỏi trang khi chưa bấm C3 rồi tải document mới, Home cóC4. Ván3Blitz14 khôngC3, có lời mời auth mới đã duyệt |
| Android icon | HomePB14/Zen0/bậc1/3ván→C4→nativeInstall→icon standalone giữPB14/Zen0/bậc1. Force-stop Chrome rồi mở lại icon vẫn giữ; BXH trong icon xác nhận **3ván khách đã giữ** |
| C8 timing | Không chụp kịp10giây đầu trên Androidproduction. Không kết luận pass/fail thời gian bằng ảnh muộn; unit/fixture/staging v2 đã PASS. Mở lại icon không thấyC8 |
| Console | CUA logs warn/error trả[] ở lần kiểm sau ổn định; không tính các502 rollout thành console sạch toàn phiên |

Ảnh: [Home375VI](qa/home-375-vi.png), [Home375EN](qa/home-375-en.png), [Home1280VI](qa/home-1280-vi.png), [Home1280EN](qa/home-1280-en.png), [auth375VI](qa/account-register-375-vi.png), [auth1280EN](qa/account-1280-en.png), [copy hỗ trợ](qa/recovery-support-375-vi.png), [AndroidC3ván2](qa/android-c3-round2.png), [AndroidC4](qa/android-home-after2.png), [ván3khôngC3](qa/android-round3-no-c3.png), [iconPB14](qa/android-icon-pb14.png), [mởlạnh](qa/android-icon-reopened.png), [3vántrongicon](qa/android-icon-three-guest-games.png).

### Giới hạn và điểm tiếp tục

- iPhoneproduction chưa QA lại: Mirroring báo “iPhone in Use”. QA7 trên iPhone/iOS26.5 trước đó là staging v2, không nâng thành production PASS. AndroidThreads chưa đăng nhập; không có điện thoại Android vật lý. Chưa chạy lại trọn Threads→Safari/Chrome→icon trên production hoặc quay video mới.
- Chưa thử production bằng tài khoản thật, tạo tài khoản, inbox reset, autofill iOS, lỗi hết hạn/quá1,2MB/offline/restart trên thiết bị. Các ca đó có unit/HTTP/fixture và bằng chứng staging trong hồ sơ chuyên đề, không thay bằng QA thiết bị.
- Lỗi baseline copy hòaPB “kém0” còn quan sát trên Zen0 ở ván2. Không tự sửa chữ ngoài spec hoặc phát hành thêm chỉ để đổi copy.
- Hai thao tác QA có trục trặc công cụ: gõ URLADB mất ký tự đầu nên chuyển sang tìm kiếm; đã điều hướng lại đúng origin, không là lỗi game. Sau force-stop Chrome, lần tap launcher trong animation chưa mở app; tap khi launcher ổn định mở thành công. Không xóa dữ liệu để làm đẹp kết quả.
- Giữ cấu hình mail production, staging/database staging, native, domain và untrackeddist-escape. Code production source ở nhánh local `codex/homescreen-production-20261103`; hai nhánh feature/staging cũ giữ nguyên.

Kiểm cuối **16:35:57 VN**: production health200/DB ready+writable/errornull, hai deployment vẫn success. Dashboard lại active/cache0/discardedJobs3, lượt hoàn tất trước197.726ms; vấn đề revision/cache đã có trước release vẫn còn theo dõi, không gọi dashboard đã hết lỗi. [Health cuối](health-final.json).

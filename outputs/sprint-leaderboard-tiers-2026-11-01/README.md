# Nước Rút · Bảng xếp hạng theo bậc · staging 01/11/2026

**Đã triển khai lên [staging](https://nham-practice-web-staging.up.railway.app/); chưa main/production.** Huy yêu cầu trong chat sau khi ba đợt kết quả/67 đã production. [Brief đã chốt](../codex-handoff-sprint-leaderboard-2026-10-31/CODEX_BRIEF.md).

## Source và release

- Fetch trước tạo nhánh: `origin/main` **8647a26ff0ade8978c9b8b9c6ecfa1dcb3552096**.
- Feature **`codex/sprint-leaderboard-tiers-20261101` / fa013a9**, đã push; checkout `work/sprint-result-20261031`.
- Tích hợp cấu hình staging riêng: **`codex/sprint-leaderboard-staging-20261101` / 1cf7665f48ccd9335fc25b125f67d6ab0cdb43d9**, push FF vào `codex/practice-staging-20261022`. Chỉ hai file cấu hình railway/vercel khác feature; không mang chúng vào feature/main.
- [Railway cc0ff3ba](https://railway.com/project/f073a444-de24-4a9f-94c2-767a78998a37/service/d5fd6add-332e-4b14-820c-c730121a0581?id=cc0ff3ba-0572-457e-8903-282142605074&environmentId=21495f15-dac7-418e-b4cf-dd67181500ce): SUCCESS **15:45:14 VN**, public health ready15:45:22VN. Source hash/branch xác nhận trực tiếp Railway. Vercel status success của staging là cấu hình bỏ build; không phải production deploy.
- Bundle `index-b722dcac444e543d660b517a70219b02.js`, 4.994.182byte, SHA256 `212db4c63433961fe1ef4a2a63e215565331125520676cd5e60394742c26fc34`, có nhãn `2026-11-01-sprint-leaderboard-v1`. [Bằng chứng](release-verification.json).
- Health sau QA15:50:58VN: staging/storageReady/DBready+writable true, error null. [API và health](staging-api-final.json).
- Remote main kiểm lại vẫn **8647a26**. Working tree source sạch, diff-check PASS. Native và production giữ nguyên phạm vi.

## Hành vi

Giữ đầu đền, tab chế độ, thẻ, bục và PlayerSafety/TempleArrival. Thêm Tổng/Bậc1–5 cùng hàng mobile; chip có số tài khoản và chữ bạn ở bậc đang xếp hạng. Chỉ kỷ lục dương đã hoàn tất trên `MASTERY_VERSION`, tài khoản còn tồn tại, mỗi người một PB mỗi bậc. Tổng chọn bậc cao nhất có thời gian, xếp bậc cao trước rồi nhanh trước. Đồng thời gian đồng hạng, username chỉ quyết định thứ tự hiển thị. Số ván là số lượt hoàn tất current-version tại bậc đó. Tổng đếm tài khoản duy nhất, không cộng số người của 5 bậc.

Mở bậc mastery hiện tại khi có thời gian, nếu chưa có thì bậc cao nhất đã có thời gian, nếu chưa có gì thì Bậc1. Thẻ giữ hạng đã biết từ cache theo owner/version/tier, làm mới nền; App preload từ Home và sau biên nhận lưu. Reply cũ hoặc sai tài khoản không ghi đè hạng mới. Chưa có cache thì hiện loading thật, không tạo hạng giả. Đổi tab giữ số người/PB đã biết. Mở từ màn kết quả giữ đúng mode; kỷ lục mới Bậc2–5 có lời chào và mở đúng bậc vừa chơi.

Thẻ có B1–B5 trước thời gian, nhãn bậc đang xếp hạng, mục tiêu Top gần nhất 3000/2000/1500/1000/500/200/100/50/20/10/3 rồi #1. Chênh lệch thêm10ms, hai chữ số, dấu phẩy VI/dấu chấm EN. Tổng qua bậc khác cho ước tính hạng sau nhóm đã có thời gian ở bậc kế tiếp; không giả định thời gian tương lai. Giữ Top12 và hai người ngay trên/dưới tại Gần bạn. 👑 thay ♛. Không đổi scoring/generator/mastery promotion/record data. API cũ không `tier` giữ tương thích native/client cũ; chỉ web mới gọi bảng current-set theo bậc.

## Kiểm thử

- App/server TypeScript PASS; test mới server/client cache PASS. Server fixture4.005 tài khoản: ordering/ties/counts/plays, chỉ current/account, mọi mốc Top, near, mới lên bậc chưa thời gian, invalid tier, finish/claim invalidate. Cold prepare khoảng46ms sau sửa phép nối account PK (mẫu local),100 warm≈1,9ms; không phải SLA production.
- Cache test: synchronous/reload rank, owner/tier/version isolation, dedup, reply muộn sai tài khoản, pre-finish không ghi đè rank mới, storage hỏng vẫn RAM, preloadApp PASS.
- Mastery/replay, temple, Sprint/solo results, engagement nhãn cũ, safety, i18n, render248 màn VI/EN4cỡ và Docker130 dependencies PASS. [Focused log](focused.log). `test:sprint-leaderboard-client` PASS chạy riêng, thêm sau lúc runner đọc scripts.
- Full `scripts/test-all.py`: **129PASS/6FAIL ban đầu**. Analytics khởi động không kịp4,5s, versus-entry không kịp3s; đo cold server4,33s, nâng riêng harness readiness tối đa10s, các assertion giữ nguyên, chạy lại cả hai PASS ([analytics](analytics-rerun.log), [versus entry cuối](versus-entry-rerun-server-cwd.log)). Còn **4 lỗi có sẵn**: tower-client(mockPlatform), tower-screen-qa(mockprocess), practice-client(mockPlatform), copy442chuỗi cũ. [Full log](regression.log), [copy](copy.log). Không gọi full regression xanh.
- Export web production trước tích hợp PASS ([log](export.log)); Railway staging build/export cuối PASS. Export local staging bị **ENOSPC** lúc ghi assets/bundle trên máy, không phải lỗi build cloud. Bản dist local dở dang không dùng làm bằng chứng; không khẳng định byte-match local. Không xóa snapshot/dữ liệu chat khác để lấy chỗ.
- DetectorUI `[]`; ma trận component thật **48/48 ở375 và1280**, VI/EN ×khách/Bậc1/3/5×6tab. Hàng tab cùng dòng/không tràn/có nhãn tài khoản. [Ảnh375EN](fixture-375-en.png), [desktop](fixture-1280.png). Dữ liệu660tài khoản là giả, API/podium/current-set logic tạo từ server thật trong DB memory; audio/safety/arrival mock trong fixture. Gần bạn #57–61 với bạn#59, Tổng#323/bậc3/mục tiêu lênBậc4 quan sát đúng. Fixture local riêng, không phải dataset production.
- Live staging API: tài khoản QA mới gửi9 replay hợp lệ qua `start/activate/runs`, tự đi Bậc1→5; từng finish PB2giây hiện ngay, promoted fallback đúng. Thời gian QA được sinh bằng engine và server xác thực; không phải người chơi tự nhẩm2giây. [Bằng chứng aggregate](staging-account-qa.json). Chỉ thêm tài khoản/ván thử ở staging, không sửa người chơi có sẵn/production. Credential private tmp, không đưa báo cáo/Git.
- Live browser staging: khách mở sẵn Sprint/Bậc1; đăng nhậpQA, hạng cachedBậc4 hiện ngay rồi refreshBậc5 (APIQA đang tiến hành song song). Vào lại mở sẵnBậc5/#1, Tổng#1/2 với hai tài khoản bậc5 và2, badge/crown/mục tiêu đúng. 375/1280 không tràn. [375](staging-375.png), [Tổng1280](staging-1280-overall.png). Đã đăng xuấtQA, mở lại thẻ khách không lộ hạng cá nhân cũ, kết thúc không có ván đang chơi. Có warning `useNativeDriver` vốn có; lỗi console do QA gõ tên có dấu bị công cụ làm rơi ký tự, không gọi console sạch.

## Giới hạn và tiếp tục

Chưa QA máy thật cho bảng mới. Không đăng nhập tài khoản thật của Huy; chỉ tài khoản QA staging. Bracket/near quy mô lớn và VI/EN nhiều trạng thái kiểm fixture/local; staging có ít tài khoản (sauQA2), không giả nhận có hàng nghìn người ở staging. Không thêm snapshot dữ liệu production hoặc áp ngưỡng benchmark luyện tập. Server cache≤30s là thiết kế; không đo SLA trên tải production. Cần Huy xem staging; chỉ khi có lệnh riêng mới fetch main và dùng feature **fa013a9** (hoặc descendant), không merge staging config lên production.

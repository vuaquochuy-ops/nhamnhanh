# Hoàn thiện màn kết quả Nước Rút · 31/10/2026

**Cập nhật:** Huy đã duyệt riêng và bản `25de3eb` đã production. [Release production/baseline](../sprint-result-production-2026-10-31/README.md). Phần dưới giữ bằng chứng của lượt staging trước đó.

Thực hiện [CODEX_PLAN](../sprint-web-result-claude-2026-10-31/CODEX_PLAN.md) theo lệnh Huy trong chat này. T1–T6 trong bản kế hoạch lúc bắt đầu đã implement và kiểm thử; staging đã phát hành. T8 “67” được bổ sung từ luồng prototype khác trong lúc công việc đang chạy, hiện ghi Draft/việc riêng và spec chờ duyệt prototype; chưa gộp vào release này. **Chưa push main/deploy production hoặc tạo binary native.** Production cần lệnh duyệt riêng theo kế hoạch.

## Source và phát hành

- Checkout: `work/sprint-result-20261031`; working tree sạch.
- Nền main đã fetch/rebase kiểm tra: `c2e6ebf`.
- Tính năng gốc: `a142936`; hoàn thiện T1–T6: `d77dcf9`; HEAD tính năng cuối: `e9a3355`.
- Nhánh chuẩn bị production: `codex/sprint-result-complete-20261031`. Không chứa `d691e97` hoặc cấu hình staging.
- Nhánh staging: `codex/sprint-result-staging-complete-20261031`, HEAD cuối `9ee74da`, push FF lên `codex/practice-staging-20261022`. Merge staging đầu: `10f1101`; Railway `98d893a4-cb61-4c2b-a0d3-e146d930463e` SUCCESS lúc **21:32:58 VN**.
- Staging: [mở game](https://nham-practice-web-staging.up.railway.app/). Health xác nhận `environment=staging`, DB ready/writable. Bundle `index-cd366069…` khớp byte với export local, SHA256 `f527119d6bf34f089743157c38f964b33e04987b41b186984479df7a75022d4b`.
- QA phát hiện bộ nội suy lấy số bậc 1 làm số lượng “players”. Sửa kỹ thuật để giữ nguyên copy EN đã duyệt; key dịch chỉ bổ sung nhãn bậc trên thẻ. Sửa tại `e9a3355`; staging cuối `9ee74da`, Railway `9392c913-4d95-4e3a-8eef-65947168bdb5` SUCCESS **21:42:25 VN**. Bundle `index-c41ee24df141060b837cb336314368cd.js` khớp byte với export local, SHA256 `de6f6107e052f646ba411c6fa75f8c9114a95b20b808b0b2929efb43c5c00ed9`; health/DB ready/writable PASS.

## Kế hoạch đã thực hiện

| Mục | Kết quả |
| --- | --- |
| T1 | `result_view` thêm layout, loại vị trí/count/%, nguồn/tuổi phân phối, roast, mục tiêu gần, share/title-up và insightMs. Server nhận theo allowlist có giới hạn kiểu/giá trị; giữ app label cũ. Khoe/Luyện/Xem lại có result_action. APP_VERSION `2026-10-31-sprint-result`. |
| T2 | Script mặc định kéo snapshot mới bằng kết nối read-only rồi đọc SQLite `mode=ro`; đóng gói phân phối không ID, <20 KB. Ticket → cache → bundle → none. Bậc <20 owner làm tròn 1 giây; đã kiểm tra bằng DB tổng hợp giả. |
| T3 | Server và script cùng loại tài khoản có cờ test; test xác nhận loại `u:x`. Khách test chưa nối được với cờ visitor, giữ đúng giới hạn đã chấp nhận. |
| T4 | Không đổi claimMastery; test guest + account có sẵn, claim rồi warm cache giảm 1 owner và owner khách cũ biến mất. |
| T5 | Giữ bản EN đã duyệt; thêm `Sprint · Tier N` cho thẻ. Test i18n và UI, kiểm tra first/worse/fastest/Grade N; sửa nội suy Tier 1 để không đổi chữ dịch. |
| T6 | Khoe mở cho Bậc 1–5; thẻ ghi bậc. Protocol/link thách đấu giữ nguyên, không mang hoặc mở khóa bậc. |
| T7 | Fetch/rebase kiểm tra, test, staging xong. Baseline ngay trước production, push main và live QA production còn chờ lệnh riêng. |
| T8 mới bổ sung | Draft, việc riêng ở luồng prototype “67”; chưa implement trong release này. |

Chi tiết sở hữu runtime/tracking và lệnh refresh: [SPRINT_RESULT.md](../../work/sprint-result-20261031/docs/SPRINT_RESULT.md).

## Dữ liệu đóng gói

Snapshot đầu dùng QA offline: **18:29:03 VN**, event nhận cuối 18:29:00. Snapshot làm mới trước staging đầu: **21:27:07.595 VN**, nhận cuối 21:27:06; 8.440 byte. Mỗi owner một PB cùng bậc/version, chỉ finished/duration>0. Bậc 1→5: **2.525 / 312 / 131 / 66 / 20 owner**, không phải người duy nhất đã xác minh. Có 0 cờ test hiện hành; không chứng minh không còn test. Guest token hash không nối thẳng visitor flag.

JSON ≥20 owner chứa 201 mốc phân vị; bậc ít hơn chứa thời gian ẩn danh làm tròn 1s. Không owner/ID/chuỗi `u:` hoặc `g:` trong JSON. Raw SQLite chỉ ở private tmp, không đưa vào repo/tài liệu này. Snapshot cuối **21:37:47.464 VN**, nhận cuối **21:37:46.281 VN**; Bậc 1→5: **2.526 / 312 / 131 / 66 / 20 owner**, 0 cờ test, vẫn 8.440 byte. Chi tiết ở qa-summary.json.

## Kiểm thử

- TypeScript app/server PASS; test:sprint-result, test:sprint-result-client, engagement, analytics, i18n và i18n-ui PASS; Python snapshot fixture PASS.
- Kiểm tra Docker production trong hồi quy PASS; gói Docker staging **130 runtime dependencies** được COPY đủ và khởi động từ filesystem tối thiểu PASS.
- Runner cũ bỏ mất `--import tsx` của các command bắt đầu bằng `node`; đã sửa giữ nguyên đối số. Bổ sung mock rememberField/trainingLibraryEnabled cho sprint-entry và trackResultAction cho i18n-ui.
- Hồi quy đúng runner: **123 PASS / 6 FAIL**. Hai HTTP suite `training-net`, `training-library-v2-net` thiếu dist được chạy lại sau build sạch: **đều PASS**. Kết quả hợp nhất: **125 PASS / 4 FAIL có sẵn trên main**.
- Bốn lỗi đã tái hiện từ archive sạch `origin/main c2e6ebf`: `tower-client` và `practice-client` mock thiếu Platform; `tower-screen-qa` thiếu process; `copy` còn 442 chuỗi chưa dịch sẵn. Không sửa runtime luyện/Leo Tháp để giải quyết các harness ngoài phạm vi.
- Sau sửa nội suy EN: chạy lại i18n/i18n-ui/client/TypeScript; PASS. Không coi toàn bộ hồi quy xanh.

## Browser QA

Dữ liệu/tài khoản giả ở DB local riêng; không dùng player production để chạy ván.

| Ca thực tế | Phím cuối → result DOM |
| --- | ---: |
| Desktop 1280, ván thường | 10,3 ms |
| Mobile 375, chặn API trước khi chơi, xóa cache phân phối | 6,6 ms |
| Bậc 2, backend/DB tạm | 24,0 ms |
| Bậc 3, backend/DB tạm | 8,2 ms |
| Bậc 4, backend/DB tạm | 6,6 ms |
| Bậc 5, backend/DB tạm | 7,3 ms |

Đo bằng keydown capture + MutationObserver chỉ thêm vào export tạm, không nằm trong commit/deploy. Các số dưới mốc local 44 ms / staging cũ 29 ms, là phép đo từng ván trên cùng browser, không phải benchmark máy thật hay cam kết mọi thiết bị. `insightMs` ghi nhận 0–0,4 ms trong các ván này.

- Offline không ticket + cache trống: hiển thị “Bạn hơn 86%…” với `fieldSource=bundle`, không “người đầu tiên”. Bản bundle dùng lúc đó có 2.519 owner Bậc 1; snapshot release đã làm mới riêng.
- Chơi trọn 20 câu ở các bậc 2–5 qua App/backend/DB tạm; danh hiệu và mục tiêu đúng. Mở Xem lại Bậc 5 thành công, event review có trong DB test.
- Fixture bundle component ResultScreen thật: 16 ca bậc 2–5 × first/worse/fastest/promoted; hai ô mục tiêu, thẻ lên bậc/chinh phục và Khoe đúng, không overflow. EN first/worse/fastest, Grade N và canvas share Tier 2/5 đúng. Fixture mock account/audio/persistence/celebration, không thay cho test lưu ván server.
- Staging đầu: đổi English qua UI, chơi hết 20 câu; result/count, roast, Grade 9, mục tiêu Tier 2, guest save hoạt động; 1280 không overflow, console error 0. Đây cũng là lúc phát hiện lỗi singular Tier 1 ở trên.
- Staging cuối `9ee74da`: reload đúng bundle `index-c41ee24d…`, chơi hết ván EN, thấy **“3/3 Tier 1 players are faster than you.”**, Grade 11/Tier 2 và Khoe đúng, guest save thành công; desktop 1280 và mobile 375 không overflow, console error 0. [Ảnh desktop](staging-final-desktop.png), [ảnh mobile](staging-final-mobile.png), [metadata release](release-verification.json).
- [QA summary tổng hợp](qa-summary.json). Bằng chứng: [offline mobile](offline-mobile.png), [Bậc 5 EN](tier5-en-mobile.png), [canvas Khoe Bậc 5 EN](share-tier5-en.png). Bộ fixture tái dựng tại `qa/`; không publish các fixture vào staging.

**Giới hạn:** chưa máy thật; khách test vẫn có thể nằm trong phân phối; số field theo owner có thể trùng một người chơi ở nhiều danh tính. Fixture có cảnh báo RN-web useNativeDriver chuyển sang JS, không có console error. Không suy hiệu quả retention từ QA này.

## Bước tiếp theo

Huy xem staging và đưa lệnh riêng nếu muốn production. Dùng nhánh tính năng đã chỉ ra, không merge/cherry-pick merge staging hoặc `d691e97` vào main. Ngay trước bật: kéo baseline mới, ghi giờ VN và đơn vị/cửa sổ, kiểm tra nguồn main lại; sau push theo dõi migration chỉ mục/startup, health, bundle, ticket field và một ván production. Đo trước/sau không chứng minh nhân quả.

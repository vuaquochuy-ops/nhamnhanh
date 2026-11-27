# Màn kết quả Nước Rút · production 31/10/2026

Huy duyệt trong chat hiện tại: **“OK, deploy màn kết quả Nước Rút lên production đi nhé.”** Đã push main fast-forward `c2e6ebf → 25de3eb` và phát hành web/backend. [Mở game](https://nham-nhanh.vercel.app/). T8 “67” và binary native không nằm trong release này.

## Source và mốc rollout

- Checkout `work/sprint-result-20261031`, nhánh `codex/sprint-result-complete-20261031`, HEAD và `origin/main`: **25de3eb8971b7dd5ffe7997ae2049999d9eda5a0**; working tree sạch.
- Chuỗi tính năng: `a142936 → d77dcf9 → e9a3355 → 25de3eb`. Commit cuối chỉ cập nhật snapshot aggregate trước rollout. `railway.json`/`vercel.json` khớp main cũ; không chứa `d691e97` hay merge staging.
- [Vercel production](https://vercel.com/huys-projects-aeb16828/nham-nhanh/5Py5KPhpwMLmuY6y66HTbGPiiKSb): GitHub status SUCCESS **22:15:02 VN**.
- [Railway production](https://railway.com/project/5421b64d-f4b2-4d31-b03a-1f8ddf87ea05/service/8ed91cc7-20d5-47a5-9285-aea52533b4b6?id=27a9ec9e-caa1-4294-b857-a2f95c03d275&environmentId=0d13a721-4d3d-4474-be69-abc11739f754): deployment **27a9ec9e-caa1-4294-b857-a2f95c03d275**, commit đúng 25de3eb, SUCCESS **22:15:12.958 VN**.
- Container khởi động **22:15:10.640**, server thực sự lắng nghe **22:16:43.912**: **93,272 giây**, gồm bước backup trước migration và toàn bộ khởi tạo. Backup hoàn tất 22:16:37.422, 453.937.077 byte; health sau đó xác nhận DB ready/writable. Không đo riêng thời gian tạo chỉ mục `sprint_mastery_field`; bảng nguồn có 23.271 dòng trong baseline.
- **Có phản hồi 502 trong lúc chuyển bản/khởi động**, đã hết khi server lắng nghe. Railway SUCCESS đến trước server ready; không dùng status đó làm bằng chứng health đã sẵn sàng. Đây là giới hạn thực tế của lần phát hành, không gọi rollout là không gián đoạn.
- Mốc phân tích sau rollout ổn định: **22:16:44 VN**. Loại cửa sổ chuyển bản **22:15:02–22:16:44** khi so trước/sau.

## Baseline và snapshot đóng gói

Snapshot read-only ngay trước push: **22:10:52.400 VN**, event nhận cuối **22:10:50.020 VN**. Tài khoản có cờ test bị loại; snapshot hiện có 0 cờ, không chứng minh không có test. PB/owner Bậc 1→5: **2.527 / 312 / 131 / 66 / 20**, JSON **8.440 byte**, không ID. Thời điểm này cũng là `at` trong snapshot bundle đã deploy.

[Baseline aggregate](baseline.json), [mã tái tính](baseline.py). Đơn vị: thiết bị/visitor web, không phải người hoặc tài khoản duy nhất. Lấy first-ever Sprint start xuyên toàn bộ version để giữ lịch sử, rồi chỉ giữ first play mastery-v3 Bậc 1 của browser web đã biết; native tách khỏi mẫu. Hoàn thành cần first_input và finish client cùng play; không gán completion server ticket cho nhiều play. Chỉ tính thiết bị đã đủ cửa sổ sau lần hoàn thành đầu.

| Mẫu trước rollout | Bắt đầu ván Sprint kế trong 30 phút | Trong 24 giờ |
| --- | ---: | ---: |
| Toàn bộ lịch sử hợp lệ | 1.128 / 1.806 = **62,46%** | 1.145 / 1.775 = **64,51%** |
| Thiết bị có first start trong 7 ngày gần snapshot | 944 / 1.502 = **62,85%** | 948 / 1.471 = **64,45%** |

Baseline có cả tỷ lệ ván kế có nhập số, số chưa đủ cửa sổ và SQL đối chiếu độc lập (đã khớp). Con số 51,0% trong brief cũ dùng mẫu số khác (hai ván có nhập từ first start), không so trực tiếp với bảng này. So trước/sau không chứng minh nhân quả. Một ván smoke test khách production trong lượt này chưa được đánh cờ test; phải lưu ý khi phân tích mẫu sau rollout nhỏ.

Raw baseline chỉ ở private tmp, đã nén và đối chiếu SHA256 trước khi xóa bản raw để tiết kiệm dung lượng. Không đưa SQLite, cookie, credential hoặc bản ghi người chơi vào repo/tài liệu chung.

## Kiểm tra phát hành

- Fetch/rebase main mới nhất: không có commit main mới phải giải quyết. TypeScript app/server, Sprint engine/distribution, client fallback/cache/bundle, engagement ingestion, i18n, 248 UI renders và Python snapshot contract PASS.
- Gói Docker production: 130 runtime dependencies COPY đủ, khởi động được từ filesystem tối thiểu với DB tạm. Không chạy lại toàn bộ hồi quy đã chạy ở staging khi không có thay đổi logic; 4 lỗi harness/copy có sẵn được giữ nguyên tại [báo cáo staging](../sprint-result-complete-2026-10-31/README.md).
- Health production sau khởi động: `ok`, `storageReady`, DB ready/writable PASS; request đo 316,6 ms qua mạng. Không coi đó là độ trễ màn kết quả.
- Bundle mới `index-9670bad29cac38cda30372736348d824.js`, SHA256 **75e5bd278338e6995272a8d2c30c5a2ade4674c3219fb4f0064722dd891b7d6d**; chứa APP_VERSION `2026-10-31-sprint-result`, layout sprint-v1 và snapshot `at=1793459452400`. Source commit được đối chiếu qua Vercel/GitHub status. Export local hiện tại cho hash khác; không khẳng định byte-identical giữa local và Vercel.
- Probe API bằng cookie jar khách riêng trong RAM: `/api/start` mastery-v3 Bậc 1 có **field total 2.527, 201 quantiles**, age ~77s lúc kiểm tra; không lưu cookie/ticket ID/seed vào báo cáo. Ticket chỉ đọc phân phối đã cache.
- Browser trên URL production chính thức: hoàn thành 20/20 câu bằng bàn phím, ván khách được server xác nhận lưu; **Học sinh lớp 10**, câu khịa, “Bạn kém hơn 92%…”, thanh ghim và hai mục tiêu lớp 11/Bậc 2 đúng. Không overflow ở **1280 và 375**, console error **0**. Bỏ qua khảo sát bằng UI; không gửi câu trả lời khảo sát giả.
- Không có số đo phím-cuối→DOM chính xác mới trên production: scope DOM chỉ đọc của browser không hỗ trợ tạo MutationObserver. Không suy độ trễ game từ thời gian tool. Mốc instrumented local đã QA trước duyệt: 10,3 ms desktop / 6,6 ms mobile; các bậc 2–5 DB tạm 6,6–24 ms. Chưa QA máy thật.

[Metadata kiểm tra](verification.json), [ảnh desktop](production-desktop.png), [ảnh mobile](production-mobile.png). **Tracking production đã xác minh** bằng snapshot mới **22:26:57.188 VN**, event nhận cuối **22:26:55.342**: 1 result_view / 1 thiết bị / 1 play (ván smoke QA), đủ toàn bộ trường bắt buộc, nguồn ticket, loại percent, roast middle, **insightMs=0,5 ms**, kiểu/bounds PASS, không tên/đáp án/chuỗi gõ. [Aggregate tracking](production-tracking.json), [mã kiểm tra](check-tracking.py). ID play/visitor QA chỉ lưu marker riêng trong private tmp để loại khỏi phân tích sau rollout, không đưa vào tài liệu chung. Thời gian insight không phải tổng độ trễ render. Lần tải post-QA đầu thất bại do không đủ chỗ cho file raw local; đã dọn snapshot tạm cũ của chính task, nén và kiểm tra hash baseline, rồi tải lại thành công; không sửa dữ liệu server.

## Điểm tiếp tục

Tiếp công việc web/backend từ `origin/main 25de3eb` hoặc descendant; fetch trước sửa. Staging vẫn `9ee74da` với cấu hình riêng. Bản prototype/handoff “67” tiếp tục riêng, không suy release này đã bật hiệu ứng hoặc phát hành native. Mốc trước release để truy vết: main `c2e6ebf`, Vercel `GcvSLV3JLEW91Ueyv9qGFEYAf8Bd`, Railway `529f5f11`; không có restore hoặc rollback trong lượt này.

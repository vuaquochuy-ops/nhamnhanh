# Vận hành và phục hồi Nhẩm Nhanh

## Kiến trúc hiện hành

Một tiến trình game/SQLite trên Railway, một volume `/data`. Trận đang chạy nằm trong RAM: giữ **một replica**, không bật autoscale nhiều replica khi chưa có định tuyến phòng và cơ chế phối hợp. Tổng điểm buổi nhóm, vòng đã chốt và danh tính khách có checkpoint SQLite; restart huỷ ván đang chạy, không dựng lại đồng hồ/đề từ checkpoint và không cộng điểm ván huỷ. Vercel phục vụ web và proxy API. Tăng volume không tăng RAM/CPU hoặc số người chơi tối đa đã kiểm chứng.

`boot.ts` sao lưu nhất quán database hiện có trước khi import server và chạy migration trong production. Backup thất bại thì bản mới không nhận traffic. Migration chỉ thêm bảng/index (`operations_health`, bốn bảng `group_*`, `versus_observations`), không đổi luật hoặc reset lịch sử. `/health` trả 503 khi không có storage, lỗi ghi hoặc còn dưới 32 MiB; probe ghi kiểm tra mỗi 30 giây. Có freeBytes, thời điểm kiểm tra, backup gần nhất, heap và eventLoopMaxMs (giá trị lớn nhất từ lúc khởi động).

Nhóm: grace mất mạng 15 giây, ván vẫn chạy; chủ động rời hoặc hết grace không lấy lại tim khi nối lại. `group_rooms` cho nối lại mã trong 24 giờ từ lần lưu; `group_bouts/group_rounds` giữ tổng kết và archive, không tự xoá khi hết hạn phòng. Không tái cấp mã cũ. `group_credentials` chỉ có hash token; token thô nằm trên thiết bị. Các bảng mới được bao gồm trong backup SQLite hiện hành. Reset buổi qua UI là lưu archive rồi mở buổi mới sau đồng thuận; không dùng SQL xoá bảng để reset.

**28/10/2026 — báo cáo admin nền:** nút Xem dùng `research?async=1&until=live`, trả trạng thái tức thì rồi poll5giây, không giữ một HTTP request trong suốt phép tính. Một cache job tại một thời điểm, TTL3phút, tối đa6bộ lọc; bộ lọc live khóa cùng một mốc cho toàn bộ snapshot. Default được warm một lần sau startup. Tự kiểm tra lại sau3phút khi trang đang hiện; có nút Cập nhật ngay. UI ghi mốc dữ liệu theo giờ Việt Nam, giữ bản thành công khi refresh lỗi thông thường và báo lỗi rõ. Poll với `known` chỉ trả metadata khi đã có đúng snapshot, tránh gửi lại reportMB mỗi5giây. Cache riêng tư chỉ trong RAM; restart phải dựng lại, không ghi raw report lên Git/volume. `/health.database.reports` chỉ có timing/trạng thái cache (không ID/filter/số liệu người chơi) để kiểm tra job warmup ở production.

Worker cache có hạn180giây, độc lập HTTP; worker/API đồng bộ cũ vẫn45giây. Heap/concurrency không đổi. Worker mở DBread-only+query_only và transaction giữ snapshot. Không đổi công thức, schema, ingest hay xóa history. Revision từ flags, aliases, danh sách account, links và study-meta vô hiệu hóa cache; tài khoản xóa cũng invalidation trực tiếp. Result job cũ không publish sau thay đổi revision/generation. Telemetry/câu trả lời mới có thể trễ theo nhịp3phút; đây không phải realtime hoặc read model tăng dần.

**Lưu thông tin nguồn:** Lưu mốc distribute chỉ gọi API lưu mốc rồi cập nhật trạng thái ngay tại dòng; không gọi research hoặc dựng lại trang. Sửa link/ghi chú/mốc tạm dừng tự làm mới (kể cả response tự làm mới đang về) cho tới khi người quản trị chủ động Xem/Cập nhật ngay và dựng snapshot mới. Mốc lưu thành công chưa đồng nghĩa các bảng đã được tính lại; UI nhắc rõ. Lỗi lưu giữ giá trị nhập và mở lại nút thử lại.

Xem không còn gọi stats cũ đồng thời. Chỉ khi mở phần số liệu cũ mới tải stats. Bảng dài phân150dòng/trang, giữ toàn bộ rows và đúng index thao tác ở từng trang. Các test mới `test:report-cache`, `test:report-cache-net`, `test:report-cache-client`; regression hardening vẫn giữ.

**Cơ chế worker đồng bộ trước đó:** `reportProcess.ts` giới hạn một báo cáo tính tại một thời điểm, tối đa ba job chờ/đang chạy, dedupe job giống nhau. Child có heap mặc định 768 MiB và timeout 45 giây. `REPORT_HEAP_MB` nhận số nguyên 256–2048 MiB; giá trị thiếu/sai dùng 768, cần chừa RAM cho tiến trình game và bộ nhớ ngoài heap. Mức 384 cũ đã hết heap trên dữ liệu thực khoảng 315.000 sự kiện; kiểm chứng chỉ đọc trên Railway với 768 hoàn tất khoảng 11,2 giây. Đọc một snapshot SQLite, gọi nguyên các hàm báo cáo hiện hành; không bỏ sự kiện hoặc đổi mẫu số. Lỗi 503 phân biệt hàng đợi đầy, timeout, hết heap, tiến trình lỗi và restart. Log `[report]` chỉ có loại job, nguyên nhân, heap, thời lượng và exit code/signal; không ghi stderr/stack, đường dẫn DB, bộ lọc hay dữ liệu người chơi. Admin giữ báo cáo cũ khi lỗi và chờ tối đa 60 giây cho mỗi yêu cầu.

## Backup

Backup tự động trước mỗi deployment có DB và mỗi 24 giờ từ lúc server khởi động. Giữ tối đa ba file `nham-backup-*.sqlite.gz`. Mặc định ở `backups` cạnh DB; có thể đặt `BACKUP_DIR`. Staging và nén ở ổ tạm container, sau đó mới chuyển file nén vào volume. Chỉ công bố file sau khi SQLite backup, quick_check và foreign_key_check đều qua. Khi thiếu chỗ chỉ bỏ bản tự động cũ nếu còn ít nhất một bản trước đó; thất bại không xóa DB nguồn.

Các bản trên cùng volume **không bảo vệ trước mất volume**. Cần tải bản sao ra nơi lưu riêng hoặc cấu hình backup hạ tầng ngoài volume. Thực tế ngày 16/10/2026: volume đã resize thành 5 GB; trang Backups Railway vẫn yêu cầu Pro để tạo/lập lịch/PITR. Chưa cấu hình dịch vụ lưu ngoài volume tự động.

Trong admin, mở **Sao lưu database → Tạo bản sao lưu mới → Tải bản sao gần nhất**. Hai API đều cần bearer ADMIN_TOKEN; token không đưa vào URL. File chứa thông tin riêng tư, session và hash mật khẩu, cần lưu trên ổ có mã hóa và giới hạn người truy cập. Không đưa file vào Git, email công khai hay kho chia sẻ rộng.

Tạo từ console của container (không hiển thị giá trị biến bí mật):

```sh
cd /app/server
npm run backup
```

## Thử phục hồi và phục hồi thật

Kiểm tra file tải về bằng một bản tạm; lệnh này không ghi đè database đang chạy:

```sh
cd server
npm run restore:check -- /duong-dan/nham-backup-....sqlite.gz
```

Lệnh giải nén riêng, chạy integrity_check, foreign_key_check và đếm từng bảng. Chỉ báo thành công khi mọi kiểm tra qua. Kiểm tra thêm `users`, `runs`, `research_events`, bảng mastery và khảo sát với mốc backup mong muốn. Mất dữ liệu kể từ mốc snapshot là giới hạn của phục hồi từ backup, không được suy rằng có thể khôi phục các ván chưa có trong bản sao.

Phục hồi production là thao tác có ảnh hưởng dữ liệu: dừng ghi/đóng server, giữ nguyên DB hiện tại và file WAL/SHM để tra soát, kiểm tra một bản restore riêng, xử lý các yêu cầu xóa tài khoản phát sinh sau mốc backup, rồi mới chuyển DB sau khi chủ dự án xác nhận. Không chép đè một file `.sqlite` đang mở hoặc bỏ WAL của DB đang hoạt động. Không tự phục hồi tài khoản đã được yêu cầu xóa. Backup/restore không dùng để thử reset thành tích.

## Deploy, sự cố và theo dõi

SIGTERM hủy phòng đang chơi, thông báo không tính thắng thua, đóng socket mã 1012 và dọn DB; không ghi thắng do đối thủ bị restart. Railway volume có thể cần dừng container cũ trước khi gắn cho container mới, nên không hứa không gián đoạn trận. Solo đã lưu vào hàng đợi sẽ gửi lại; bản client cũ vẫn được nhận theo luật và phiên bản tracking của nó.

Theo dõi dung lượng trống, backup gần nhất, 503/429, restart, RAM và event loop qua `/health`/Railway. Backup daily lỗi chỉ ghi log chung và giữ thời điểm thành công cũ; hiện chưa có cảnh báo chủ động ngoài nền tảng. Chưa tạo automation/notification tự động cho chủ dự án. Không xóa lịch sử để giải phóng dung lượng; đo lại và thiết kế lưu trữ/archival riêng khi cần.

## Hồi quy

```sh
npm ci
cd server
npm ci
cd ..
npx tsc --noEmit
npx tsc --noEmit -p server/tsconfig.json
python3 scripts/test-all.py
```

Runner tạo DB/server tạm, tự dọn và trả nonzero khi test lỗi; gồm bộ đo mastery, activation, feel, research cũ, kiểm thử native không DOM, xóa tài khoản, socket lỗi, backup và deploy giữa trận. Stress report dùng 7.000 thiết bị/231.000 sự kiện với heap 384 MiB. CI Node 22 chạy cùng bộ kiểm tra và export web/iOS. CI không tự chặn deployment của Vercel/Railway; trước push main vẫn phải chạy kiểm tra cục bộ hoặc dùng PR đã xanh.

1v1 web dùng thí nghiệm cặp ổn định50/50 vs6/vs7; native cũ vẫn vs6. `/health` có versusRules/versusExperiment để kiểm tra rollout. Chi tiết luật/mẫu số/tương thích ở `VERSUS_COMBAT.md`; chỉ rollback code có khả năng đọc cả luật/lịch sử hòa, không xóa bảng đo hoặc DB. Chưa tự có quyết định dừng A/B.

## A/B theo cặp

Các bảng `versus_study_*` được backup cùng SQLite. `versus-pairs-v1` khởi động ở pilot, chốt kế hoạch main trong admin trước đo; không tự dùng dữ liệu cũ làm mẫu số. Restart đóng các bản start/encounter chưa có terminal bằng server_restart, giữ mẫu số cặp và không ghi thắng giả. Báo cáo và quy tắc tuyển/168 giờ ở `VERSUS_AB.md`. Không đổi nhiều replica hoặc reset bảng đo khi deploy/rollback.

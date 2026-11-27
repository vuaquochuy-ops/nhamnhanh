# Điều tra backend production bị timeout — 27/10/2026

## Kết luận

Backend chung của web/app có các đợt chặn event loop khi tính gợi ý luyện. Log production xác nhận bước `selection` mất khoảng 31–35 giây mỗi yêu cầu; các yêu cầu khác bị xếp hàng. Đã tái hiện một lỗi truy vấn cụ thể trên đúng source production, với dữ liệu giả: nối lịch sử guest chọn thứ tự duyệt bảng bất lợi, làm công việc tăng theo số log chung × số event của owner. Đây là nguyên nhân có bằng chứng mạnh nhất cho sự cố; production hiện chỉ log đến mức `selection`, chưa có profile từng SQL trực tiếp trên máy chủ.

Nguồn kiểm tra: checkout `work/practice-library-tracking-20261027`, branch `codex/practice-library-tracking-20261027`, HEAD `51577a9f8e63a398897bca8f6e73b3e34ebeaa9a`, sạch trước/sau điều tra. Deployment Railway `03913df3-1a23-4404-816c-116456a039b7`, khởi chạy 17:04 VN. Không sửa source app/server, không push, restart, redeploy, đổi biến môi trường, bật tracing hoặc upload binary trong lượt này.

## Bằng chứng production

- 17:58–18:07 VN: static Vercel vẫn trả 200, nhưng cả Railway trực tiếp và API qua Vercel có đợt timeout. DNS/TCP/TLS hoàn tất nhanh, sau đó không nhận được HTTP header trong 10–15 giây. Ngay endpoint `/` của Railway cũng kẹt, không chỉ riêng `/health` có kiểm tra SQLite.
- Runtime lúc **17:58:21.235**: tổng 32.734,58 ms, riêng `selection` **32.551,90 ms**. Những yêu cầu tiếp theo liên tục khoảng 31–35 giây, trong khi history/state/serialize thường chỉ vài chục ms hoặc ít hơn. Khớp thời điểm ảnh iPhone báo “Đang kết nối lại…”.
- HTTP proxy có nhiều `/api/training` mã 499 sau khoảng **8 giây**: client đã đóng kết nối trước khi server trả lời. Một số yêu cầu trả 200 nhưng tổng chờ tới **109.205 ms**, dài hơn thời gian xử lý bên trong Node do có hàng đợi trước callback. Khi client thử lại, công việc SQL cũ vẫn chạy đồng bộ, có thể nối thêm hàng đợi.
- Health lúc 18:07 ghi `eventLoopMaxMs: 93617`. Đây là cực đại từ đầu tiến trình, không phải mọi request đều mất 93 giây. DB vẫn ready/writable và không có lỗi storage được ghi nhận.
- Railway: 1 replica running / 0 crashed, không recent failure; cửa sổ metrics 2 giờ có bộ nhớ tối đa 2,773 GB / giới hạn 8 GB, CPU tối đa 1,22 / giới hạn 8. Không có bằng chứng crash/OOM trong cửa sổ này. Các số liệu tổng hợp không đủ loại trừ mọi vấn đề hạ tầng khác.
- **18:13:24–25 VN**: web `/` 200 / 686 ms, Railway `/health` 200 / 286 ms, database ready/writable/error null. Đây là hồi phục tại thời điểm đo, không phải đã sửa lỗi.

Nguồn: [Railway logs/metrics đã lọc](railway-evidence-sanitized.json), [pha mạng](network-phases.json), [chuỗi health](health-series.json), [kiểm tra cuối](final-live-check.json). Chỉ giữ timing/status/path và metadata vận hành, bỏ IP/UA của request; không lưu cookie, credential hoặc raw player records vào báo cáo.

## Lỗi truy vấn đã tái hiện

`operationGoals()` trong `server/training.ts` gọi `selectHistoryWindow()` trong bước `selection`. `server/trainingHistory.ts:108` nối:

```sql
FROM (
  SELECT event FROM versus_study_event_owners
  WHERE owner=? ORDER BY rowid DESC LIMIT 500
) o
JOIN research_events e ON e.event=o.event
WHERE e.user_id IS NULL ...
```

Giới hạn 500 ở bảng con không đảm bảo SQLite sẽ đọc bảng con trước. Với các index thực tế do code khởi tạo, kế hoạch tái hiện là:

1. Duyệt `research_events` qua `practice_research_owner` cho toàn bộ log khách trong cửa sổ thời gian.
2. Với mỗi event, `SCAN o` tìm trong tối đa 500 event của owner.

Vì vậy một owner có lịch sử đủ dài có thể làm server bận rất lâu, dù kết quả cuối cùng giới hạn 500 dòng. Owner mới ít/không có lịch sử thường nhẹ hơn, giải thích biểu hiện lúc nhanh lúc kẹt và ảnh hưởng dây chuyền sang người khác.

**Đã loại giả thuyết ban đầu “thiếu index theo tài khoản”:** `accounts.ts:69` gọi `initPracticeHistory`, tạo `practice_research_owner(user_id,occurred)`. Snapshot analytics loại index vận hành nên không được dùng schema export để kết luận production thiếu index. Lỗi tái hiện xuất hiện khi index này có mặt; thêm index tài khoản một cách máy móc không giải quyết đúng vấn đề.

Đường luyện cũ `server/practiceHistory.ts:32` có cùng kiểu JOIN (bảng con giới hạn 1.000), cần kiểm tra/sửa cùng để không giữ đường gây chậm tương tự. Query mới trong trainingHistory được đưa vào từ `6fcc715`/`d267fb4` đầu ngày 27/10; không có căn cứ quy lỗi cho riêng bản tracking `51577a9` lúc 17:04 hay design kết quả 1v1/nhóm.

## Kiểm chứng local

Môi trường: Node **24.10.0**, SQLite **3.50.4**, DB in-memory, 120.000 event giả không liên quan + 500 event giả của owner. Docker production khai báo Node22; chưa lấy phiên bản SQLite thực tế hoặc query plan trực tiếp trên container. Thời gian local không phải dự báo tốc độ Railway.

| Kiểm chứng | Query hiện tại | Candidate tra owner trước |
| --- | ---: | ---: |
| Truy vấn độc lập | 6.158,922 ms | 0,613 ms |
| Toàn hàm `trainingRequest`, compact hub | 6.129,692 ms | 1,022 ms |
| Riêng SQL trong toàn hàm | 6.127,205 ms | 0,582 ms |
| Timer 0 ms bị trễ khi chạy toàn hàm | 6.129,916 ms | 1,441 ms |

Candidate trong harness dùng `CROSS JOIN` để giữ bảng con owner ở vòng ngoài và tra `research_events` qua khóa `event`. [Tài liệu SQLite §7.1.2](https://www.sqlite.org/optoverview.html#manual_control_of_query_plans_using_cross_join) mô tả cơ chế cố định thứ tự này. Giữ nguyên ON/filter/order/limit; hash toàn bộ hàng và hash toàn bộ response đều khớp trong fixture. Đây là thử nghiệm sửa truy vấn trong harness, **chưa áp vào source phát hành**; fixture toàn hàm dùng JSON tối giản, không thay thế kiểm thử lịch sử nghiệp vụ đầy đủ.

Các script tái hiện và kết quả có thể chạy lại:

```sh
node outputs/production-timeout-investigation-2026-10-27/reproduce-history-join.mjs
cd work/practice-library-tracking-20261027/server
node --import tsx ../../../outputs/production-timeout-investigation-2026-10-27/reproduce-training-request.mts
```

[Kết quả SQL/EXPLAIN](synthetic-history-join.json), [profile toàn hàm](synthetic-training-request.json). Chỉ có dữ liệu giả. Không dùng tài khoản thật tạo ván/BEGIN/SUBMIT/room để thử production.

## Phần tiếp theo

1. Tạo checkout sửa riêng từ main đã xác minh mới nhất; ràng buộc hai truy vấn lịch sử đọc tập event của owner trước, tra event theo khóa, giữ nguyên phạm vi dữ liệu/rule lựa chọn. Không chỉ tăng timeout hoặc thêm retry; không cần rebuild iPhone cho sửa backend này.
2. Thêm regression bằng dữ liệu giả có nhiều event người khác + owner có lịch sử, kiểm tra query plan/độ trễ event loop và kết quả; chạy suite training-history, practice-history, connection và HTTP luyện liên quan. Bổ sung ca guest/account/claim/cutoff, thời gian trùng, event lớn và dữ liệu lỗi để chứng minh không đổi quyền xem/routing.
3. Khi được phép phát hành production, deploy backend đã kiểm thử, theo dõi đồng thời training latency, `/health` và HTTP499; nghiệm thu lại app trên iPhone/iPad. Chỉ restart có thể tạm cắt hàng đợi nhưng query vẫn tái phát.

Trong scope điều tra này chưa có bản sửa source/commit mới, chưa phát hành và chưa xác nhận iPhone đã hết lỗi. Chưa cần mua Expo hay tạo binary mới để giải quyết nguyên nhân backend đã tìm thấy.

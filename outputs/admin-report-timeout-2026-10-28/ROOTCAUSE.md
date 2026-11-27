# Root cause báo cáo admin quá hạn

## Kết luận

Đường báo cáo `research` tính lại toàn bộ lịch sử trong một job, với chi phí đọc/giải mã JSON lớn, truy vấn owner từng sự kiện và các lượt quét/tạo object dư thừa. Khi job chưa hoàn thành sau 45 giây, `ReportProcess` giết worker và trả lỗi. Đây là lỗi hiệu năng của quá trình tạo báo cáo. Timeout 45 giây là cơ chế ngắt, không phải nguyên nhân hiệu năng gốc.

Đã xác định và đo các chi phí cụ thể trên snapshot mới, chạy source đúng release. **Chưa có profile bên trong container Railway**: không tuyên bố một truy vấn riêng lẻ chiếm toàn bộ 45 giây hay thời gian Mac bằng server. Tác động chậm hơn của CPU/volume/GC production chưa được tách riêng.

## Nguồn và phạm vi

- Snapshot read-only mới: **12:00:42.409 VN ngày 28/10/2026**, sự kiện server nhận cuối **12:00:40.722 VN**. Manifest analytics-v1, missing `[]`, đã kiểm tra schema trước khi truy vấn.
- 843.626 hàng `research_events`; 843.625 hàng có occurred ≤ snapshotAt. Chênh 1 hàng là khác biệt giữa client occurrence time và snapshotAt, không tự chỉnh dữ liệu.
- Payload cột `data` toàn lịch sử: **685,31 MiB JSON**. Đây là số hàng/số byte telemetry, không phải số người. Cờ test snapshot bằng 0; không suy tất cả là traffic người thật. Đo hiệu năng giữ đúng bộ lọc hiện tại của report.
- Railway vẫn deployment `89caaff5-c8f7-4851-bd20-d860252040c5` SUCCESS, main `89cd7a4e3ef9089b54037fdb1bd1844e12077a34` khi kiểm tra lại. Source checkout `work/practice-history-query-fix-20261027`, nhánh `codex/practice-history-query-fix-20261027`, sạch trước/sau.
- Raw snapshot và các file code/data dùng khi đo nằm trong `work/private/admin-rootcause-20261028`, bị ignore. Không đưa raw/ID/free text/credential vào artifacts chung.

## Những đoạn gây tốn thời gian

1. **Đọc toàn bộ lịch sử rồi mới lọc cohort.** `server/research.ts:321` lấy mọi sự kiện `occurred<=until`, sort `(occurred,event)`, giải mã source/data và giữ toàn bộ trong RAM. `since` chưa giới hạn truy vấn này. Có lý do nghiệp vụ cần lịch sử để xác định cohort, nhưng cách giữ toàn bộ event thô và tính lại tất cả phần báo cáo làm chi phí tăng theo tổng lịch sử. Kế hoạch local: SCAN + TEMP B-TREE cho thứ tự này. Pha đầu trên Node22 mất **8,494 giây**, gồm SQL lọc test, đọc/sort và decode; không gọi toàn bộ thời gian này là riêng JSON.parse.
2. **606.871 lần SQL lookup cho A/B.** `server/versusPairReport.ts:24–27` chạy `eventOwner.get(e.event)` cho mỗi event khách, dù index event đã có và study đã stopped. Báo cáo A/B cần giữ cả dữ liệu ngoài mode versus để đo toàn game, nên không thể chỉ cắt mọi event không thuộc versus. Bản đối chứng nạp map owner một lượt và bỏ event sau mép phải study giữ kết quả như cũ: pha A/B **3,311 → 0,608 giây**.
3. **Lọc test quét cả bảng hai lần.** Query JOIN có OR tại `server/research.ts:317` và `server/libraryReport.ts:59` chọn SCAN event ở ngoài trong kế hoạch local, vẫn chạy khi bảng flags rỗng. Hai query tốn **0,564 + 1,145 giây** ở lần Node22 baseline. Đảo thứ tự vòng lặp bằng flags CROSS JOIN cho kế hoạch SCAN flags → lookup event qua index user/visitor; truy vấn rỗng đo riêng **648,92 → 0,07 ms**. Không suy catalog/statistics thật của production giống hệt local.
4. **Tạo nhiều object trung gian khi tổng hợp engagement.** `server/engagementReport.ts:27` dùng Object.entries → filter → Object.fromEntries cho từng event, gom nhiều object rồi Object.assign. Bản đối chứng ghi lần lượt các field non-null vào một object, giữ quy tắc giá trị sau thắng: pha engagement **5,908 → 4,075 giây**.

Library mới không phải phần duy nhất làm báo cáo quá hạn: SQL đọc 5.012 server library events chỉ khoảng 13 ms trong baseline; phần library tốn 1,342 giây, giảm còn 0,193 giây khi bỏ full scan lọc test. Không quy sự cố riêng cho tracking library hay hotfix lịch sử luyện ngày 27/10.

## Đối chứng trên cùng dữ liệu

Heap giới hạn 2.048 MiB, không gọi production report để tạo tải thêm. Instrumentation đặt quanh phase và SQLite statement, không log nội dung hàng/bindings. Dùng database local read-only, query kế hoạch trên bản private có index dựng lại từ DDL source; snapshot gốc giữ nguyên. Các index đặc biệt không thể dựng vì cột ngoài allowlist được bỏ qua, gồm leaderboard/group code không thuộc truy vấn root cause này. Bản export giữ thêm ba analytics index, constraint/index names không hoàn toàn giống production và chưa có production sqlite_stat.

| Đo local | Tổng tính báo cáo | JSON output |
| --- | ---: | --- |
| Source release, Node24.10.0 | 24.393 ms | 4.055.371 bytes |
| Source release, Node22.23.4 / SQLite3.53.4 | 26.042 ms | 4.055.371 bytes |
| Diagnostic candidate, Node22.23.4 / SQLite3.53.4 | 19.314 ms | 4.055.371 bytes |

**SHA256 toàn bộ JSON giống nhau ở cả ba lần:** `9ae26d0b8d4591ad4c22c42b2ac89b230c20ab341fa09da193e8db371646a3d6`. Candidate giảm ~25,8% thời gian trên cùng snapshot, không nhờ giảm mẫu hoặc bỏ nhóm số liệu. Candidate gồm ba thay đổi tại mục 2–4, chỉ trong file tạm diagnostic; không sửa source repo. Một thử nghiệm thay cách decode row làm tăng RAM/thời gian đã bị loại, không nằm trong candidate đối chứng này.

[Phases và statement counts/timings](profile-summary.json), [harness](profile.mjs), [khôi phục index cho bản private](prepare-profile.py). Node22 cùng major Docker source, chạy macOS; chưa xác minh Node/SQLite thực tế của container. Các số local có instrumentation và khác phần cứng nên không lấy làm latency dự kiến production.

## Vì sao regression hiện có chưa bắt được

`server/reportperformancetest.ts` mặc định 3.600 thiết bị giả × (1 visit + 4 ván × 8 event), tức **118.800 event** với payload ngắn; dữ liệu thực lần này ~844 nghìn event, payload phong phú và nhiều chế độ. Comment trong test nói 231.000 event nhưng vòng lặp hiện hành cho ra 118.800; dùng code thực thi làm căn cứ. Test hiện có không đại diện cho số byte JSON/chi phí tổng hợp của snapshot hiện tại. Không suy rằng chỉ thêm ngưỡng event vào test là giải quyết kiến trúc báo cáo.

## Hướng xử lý tiếp

Áp các tối ưu đã đối chứng vào checkout riêng, kiểm thử quyền/bộ lọc/cohort/flags có dữ liệu và parity từng phần; sau đó cần đo live trước khi kết luận đã sửa. Giảm việc một lần mở trang phải tính mọi section/toàn bộ lịch sử bằng cache theo snapshot hoặc tách section và tổng hợp lịch sử gọn; vẫn giữ lịch sử cần thiết cho first-ever/cohort/retention. Không chữa bằng cắt lịch sử tùy tiện vì làm sai mẫu số. Không chỉ tăng timeout hoặc heap.

**Chưa sửa source production, push/deploy/restart hay thay cấu hình; báo cáo production chưa được xác nhận khôi phục.** Không có bằng chứng OOM trong log sự cố ban đầu; không nâng gói RAM/CPU chỉ từ kết quả này.

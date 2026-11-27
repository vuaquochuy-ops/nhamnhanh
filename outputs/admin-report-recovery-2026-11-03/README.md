# Khôi phục xem số liệu trước mắt · 03/11/2026

Yêu cầu hiện tại của Huy: trước mắt đọc được số liệu trên trang. Hệ thống analytics riêng/PostgreSQL vẫn là đề xuất, không triển khai trong hotfix này.

## Có thể đọc ngay

Bản chỉ đọc cục bộ tại http://127.0.0.1:61962/admin đã mở trong Safari và xác nhận render bảng/phễu/nguồn bài/khảo sát, cùng renderer admin thật. Snapshot mới03/11/2026 **14:07:12.931VN**, received cuối14:07:12.231VN, missing[]. Nguồn gồm1.618.207hàng research_events, không phải số người. Bản này cố định toàn lịch sử tới snapshot, không tự cập nhật/bộ lọc; thao tác quản trị bị khóa, chỉ GET/HEAD, bind127.0.0.1/Host+FetchSitecheck/CSP/no-store. Không gọi đây là production đã sửa. Raw/JSONcóID vàscript chỉ trong work/private ignored, không upload/Git.

## Bản sửa hẹp

Checkout riêng work/admin-report-recovery-20261103, nhánh codex/admin-report-recovery-20261103, nền origin/mainfa5d0fa được fetchmới. Giữ nguyên các checkout của chat khác.

- Account mới không đổi revision/hủy job đọc nhất quán. SetID và epoch chỉ theo dõi xóa; detect cả xóa+thêm khiến tổng tài khoản không đổi. Set dùng WeakMap gắn connection, cùng vòng đời cacheRAM, không schema/datawrite. Flags/alias/source/study vẫn invalidation như cũ; APIdelete vẫn invalidate trực tiếp.
- Đường đọc payload SQLite dùng setReturnArrays khi runtime hỗ trợ để giảm object cấp phát từng lookup; fallback giữ đường cũ. Giữ nguyên JSON/keys/LRU/budgets/rowid/readtransaction.
- Job nền có giới hạn600giây thay180giây; APIlegacy45giây không đổi. UI chờ tối đa720giây thay240giây. Đây là biện pháp tạm cho coldcompute lớn, không phải kiến trúc analytics mới hoặc cam kết tức thì.
- Health/log thêm số và mốc discard, lỗi job được ghi nhận kể cả generationđãđổi; không filter/ID/payload/credential trong log. Không thay công thức, cohort, mẫu số, ingestion, heap hoặc gameplay.

## Kiểm chứng

TSserver/diffcheckPASS. Cache unit gồm20đăngkýliêntục trongjob vẫnready; xóa+thêmcùngsốlượng/flags/aliases/source/revisionrace vẫnthu hồi. HTTPauth404/no-store/immediatepoll/health/fullJSON/cachehit/controlchangePASS. Clientpagination150/poll/error/source-editPASS. Research/optimization/readonly/WAL/Payload192MB dưới128MiB/deleteaccount/hardeningbackup/restoresocket đềuPASS trênNode24.10; Node22unit/payload128MiBPASS. WorkerNode22.23.4/heap2048MiB hoàn tất289.230ms, toànJSON6.081.455byte/hashkhớp. Vì sát300giây trong thử nghiệm, giới hạn cuối600giây/UI720giây là headroom tạm, không cam kết latencyproduction.

SnapshotfullJSON **6.081.455byte**, SHA256 `8c52a62a406c5e286d79089d07c5685ae99c51659a09074ec3e9895157d0feb2` khớp trước/sau đường đọc array. Bản nguồn cóindex phục dựng từDDL chỉ trên cloneprivate, snapshotgốcgiữnguyên. Node24local: baseline229,882giây, candidate143,064giây; MaxRSS tương ứng~1.895.520/1.895.744KiB. Baseline có cạnh tranhCPU/I/O trong một phần lượt chạy, **không quy toàn bộ chênh lệch thời gian cho patch** hoặc dùng làm latencyRailway. Benchmark đầu trên export khôngindex đã dừng để tránh tốnCPU; không lấy nó làm baseline hiệu năng.

## Trạng thái phát hành

**Commit cuối bbb1d73a442d7e560efa5594a540ab37ff67e312**, nhánh codex/admin-report-recovery-20261103, checkout tracked sạch. Node22workerfull đã PASS289.230ms/heap2048MiB, toànJSON/hashkhớp Node24 và baseline. Giới hạn cuối600giây/UI720giây; APIlegacy45giây và heap không đổi.

Lệnh `git push origin HEAD:main` đã bị **automatic approval review từ chối trước thực thi**: push default main có thể tự kích hoạt production release và sửa nhánh dùng chung, nhưng yêu cầu hiện tại chưa ủy quyền rõ thao tác push/deploy production cụ thể. Không thử đường vòng, không push nhánh khác hoặc kích hoạt deploy thay thế. Chờ Huy cho phép rõ push main + deploy hotfix bbb1d73. Production chưa đổi/chưa khôi phục qua URL chính; bản chỉ đọc localhost đã render và đang hoạt động để Huy đọc trước.

Sau khi được phép: fetch main, xác nhận FF từ fa5d0fa hoặc tích hợp thay đổi mới riêng nếu có; push commit được duyệt, kiểm tra deployment/health/backup/cache và chính Safari đang có khóa trước khi gọi production đã khôi phục. Không reload làm mất khóa nếu cache sẵn; không lấy khóa admin. Rollback chỉ code, giữ database mới nhất.

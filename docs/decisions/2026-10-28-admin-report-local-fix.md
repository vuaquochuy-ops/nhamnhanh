# 28/10/2026 — Sửa báo cáo admin local, chưa phát hành

Trạng thái: **Huy đã duyệt triển khai local và kiểm thử; sau đó yêu cầu deploy production, sao lưu trước và kiểm tra báo cáo tải thành công/số liệu giữ đúng.**

Ủy quyền mới nhất thay phạm vi “chưa deploy” ở yêu cầu trước: “Vậy deploy bản sửa lên production để tôi xem được báo cáo. Nhớ sao lưu dữ liệu trước và kiểm tra báo cáo tải thành công, số liệu không bị mất hay sai.” Cho phép push main/phát hành bản sửa đã kiểm thử và các bước backup/nghiệm thu cần thiết. Không coi push hoặc deployment SUCCESS là đã nghiệm thu báo cáo. Tiến trình/bằng chứng phát hành: `outputs/admin-report-production-2026-10-28/`.

Nguồn: Huy yêu cầu trong chat điều tra trang số liệu Railway: “Triển khai bản sửa trước mắt theo đề xuất, kiểm thử đối chiếu đầy đủ để đảm bảo không mất hay sai dữ liệu. Chưa deploy production”.

Phạm vi: ba tối ưu đọc/tổng hợp đã đối chứng — lọc flags trước khi lookup event, đọc guest event ownership theo lô, giảm object trung gian engagement. Giữ lịch sử, định nghĩa cohort/mẫu số, bộ lọc, luồng ghi game, schema, heap/timeout worker. Không push/deploy/restart hoặc thay cấu hình production. Source và kết quả kiểm thử cuối: [bàn giao](../../outputs/admin-report-fix-2026-10-28/README.md).

Yêu cầu kiểm chứng: so toàn bộ output cũ–mới trên cùng dữ liệu, kiểm tra cờ test/danh tính liên kết/cửa sổ ngày, chạy database read-only và kiểm tra hash trước–sau, kiểm tra snapshot khi có ghi đồng thời. Số liệu trùng baseline không có nghĩa tất cả công thức lịch sử đã được audit lại về nghiệp vụ.

Trước một lần phát hành được cho phép riêng: backup SQLite đầy đủ, giữ bản bảo mật ngoài volume, thử restore riêng; rollback code giữ DB mới nhất, không restore backup cũ như thao tác rollback thông thường.

**Draft, chưa duyệt triển khai:** cache báo cáo theo snapshot/bộ lọc, làm mới khi đang xem với nhịp đề xuất 3–5 phút; atomic publish, nhãn mốc dữ liệu, invalidation khi flags/alias/xóa thay đổi. Snapshot analytics chỉ đọc hiện có dùng theo yêu cầu; không mặc định tải toàn bộ ~1,4 GB mỗi vài phút. Đây chưa là automation được tạo hoặc một dashboard mới đã chạy.

# Lưu mốc distribute tại dòng — 28/10/2026

## Phạm vi

Huy báo mỗi lần Lưu mốc trong quản lý link/ghi chú đều tải lại toàn trang số liệu. Nguyên nhân: handler `save.onclick` gọi `await loadResearch()` ngay sau POST lưu mốc; báo cáo bị vô hiệu cache nên phải tính lại. Auto refresh3phút còn có thể dựng lại form trong lúc đang chỉnh link khác.

Commit **77c7ed7** trên0b9453c, nhánh `codex/admin-distribute-inline-save-20261028`, checkout `work/admin-report-performance-20261028`. Chỉ UI `researchAdmin.ts`, test và hướng dẫn vận hành; không đổi API/DB/schema/công thức/worker/cacheinvalidations.

## Hành vi mới

- Lưu mốc: POST đúng link/mốc, chờ ack rồi cập nhật `item.distributed_at` và hiện Đã lưu ngay tại dòng. Không gọi research, không dựng lại report, không cuộn trang.
- Không cho gửi trùng/đổi input trong lúc POST đang chờ. Lưu lỗi giữ giá trị đã nhập, giữ mốc xác nhận trước, mở lại nút/input để thử lại. Để trống lưu null, không đổi thành epoch0.
- Sửa link/note/mốc tạm dừng tự làm mới cho tới khi người quản trị chủ động Xem/Cập nhật ngay để dựng snapshot mới. Response auto refresh đã chạy nhưng về sau lúc bắt đầu sửa cũng không được ghi đè form.
- UI nói rõ mốc đã lưu; các bảng số liệu chỉ tính lại khi chủ động cập nhật, không tự sửa cột số cũ thành kết quả mới.

## Kiểm thử

`reportcacheclienttest.ts`PASS: phân trang/đúng index; legacy không tự tải; cachepoll; pause refresh trước request và response về muộn; explicitrefresh vẫn chạy; lưu mốc đúng UTC+7/clear/null/doubleclick/errorcontrols/noReportReload. `researchtest.ts`PASS gồm API lưu mốc/validation/giữ lịch sử và parse toàn script. ServerTS/diffcheckPASS. Log cùng thư mục.

Không sửa mốc thật trên production để QA. Chưa kiểm thử click qua Safari cho bản này; xác minh HTML exact trên production khi deploy xong.

## Release — đã live

Push fast-forward main0b9453c→**77c7ed7**, nhánh `codex/admin-distribute-inline-save-20261028`, checkout sạch. Railway**9b7ea83b-1c64-4c0c-beb4-e66a3ecb2991**SUCCESS15:28:58VN/Vercel**dweQV3ggMYyvwqpv9i86yWLSm9dV**SUCCESS15:28:50VN.

15:29:59VN `/admin`200/HTML khớp byte source:SHA256 `86bc0cb2f156077573c66efc22d601c59e7fc9e2cf8c74d5f570ef868bd89e20`. Health200,DBready+writable/errornull; startupbackup **nham-backup-20261028T082855182Z.sqlite.gz**,278313505bytes hoàn tất15:29:45.833VN. Bản mới không tải/restore riêng; startup worker quickcheck+FK mới publishsuccess. Có probe50215:29:00 trongstartup,đãhồi. Lúcprobe15:29:59reportwarmupactive/chưahoànthành,khônglỗi.

Không thử thay đổi mốc/link thật để QA; thực thi handler trong testVM/synthetic. Trang online có đúng handler mới. Huy tải lại trang một lần để nhận client; các lần Lưu mốc tiếp theo không tải báo cáo lại. Đọc mốc số liệu đã có; bấm Xem/Cập nhật ngay khi hoàn tất chỉnh nhiều link để tính theo mốc mới.

Kiểm tra cuối: health200,reportwarmhoànthành15:31:26.681VN/43.240ms,cache1/activefalse/failnull. `health-final.json`.

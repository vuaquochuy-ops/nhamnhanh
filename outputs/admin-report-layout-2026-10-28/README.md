# Bố cục trang số liệu — 28/10/2026

## Trạng thái

**Đã push và deploy `76e20d7`** trên `d36f57b`, nhánh `codex/admin-report-layout-20261028`, checkout `work/admin-report-performance-20261028` sạch. Huy đã trả lời “Cho phép push và deploy”, giải quyết lý do automatic review chặn trước. Push fast-forward main thành công. Railway `fbd9c6f4-3aa8-42b0-a19f-0d75d3524579` SUCCESS14:07:47VN; Vercel `2PrCHcGiiSiwaxNDmAtzNMfXEpkF` SUCCESS14:07:46VN.

Lần probe14:08:31VN gặp502 trong giai đoạn sau rollout;14:10:28VN `/admin`200, HTML khớp từng byte source `76e20d7` (SHA256 `dc2c9db9bdd281c7d383ce2f948f8315465b7761f9f132959d0b4fd50b5cc5e7`), `/health`200, database ready+writable/errornull. Auto startup backup `nham-backup-20261028T070744652Z.sqlite.gz`275030429bytes thành công. Không tải/restore lại bản backup mới này; bản full backup trước release hiệu năng đã được tải và restore-check riêng.

## Thay đổi

Thứ tự sau bộ lọc: Phễu người mới → Từng bài đăng / nguồn lần đầu → toàn bộ Khảo sát A/A2 và phản hồi → khảo sát quay lại và liên hệ A–retention → dữ liệu khác. Truy cập trước mốc distribute nằm sau nhóm khảo sát. Công cụ sao lưu/hỗ trợ/lấy lại tài khoản chuyển xuống dưới báo cáo.

Chỉ di chuyển khối trong `server/researchAdmin.ts`. Giữ nguyên nhãn, cột, rows, ghi chú, handlers, truy vấn và cách tính; không schema/migration/ingest/write dữ liệu.

## Kiểm tra

- `git diff --check` và TypeScript server PASS.
- researchtest, surveytest, returnsurveytest, engagementtest PASS (logs cùng thư mục).
- Đối chiếu multiset mọi dòng trước/sau: khớp sau hai thay đổi vị trí panel; không mất dòng. `change-scope.json`.
- Safari preview local với fixture tổng hợp: “Báo cáo mới đã tải · 14:05:20” và headings đúng thứ tự; đã quan sát ảnh đầu trang có phễu + nguồn bài. Không dùng dữ liệu người chơi thật trong preview. IAB bị tắt nên dùng Safari native.
- HTML production khớp byte source đã preview. Chưa xác minh lượt tải report có xác thực mới: Safari CUA lặp timeout30–60s và reset kernel, local browser API bị tắt; không tuyên bố report API/UI live PASS cho release này. Không đổi hiệu năng report hoặc rủi ro ~44,5s còn sát deadline ở release trước.

## Tiếp tục

Bố cục đã live; Huy tải lại tab số liệu rồi bấm Xem để tải dữ liệu. Xác minh lượt tải live khi Safari control hoạt động trở lại. Không tự deploy thêm hoặc đổi timeout. Backup/đối chiếu dữ liệu của release hiệu năng trước ở `../admin-report-production-2026-10-28/README.md`. Release này chỉ thay renderer, không đổi query/schema/data.

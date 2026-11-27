# Nhẩm Nhanh — bàn giao Claude v2

**Huy đã chốt sơ bộ design và UX hiện tại.** Vòng tiếp theo: cải thêm hiệu ứng và design, rồi gửi source lại Codex để tích hợp lên staging. Quyết định này mới hơn các câu “chờ review” trong báo cáo lịch sử; không đồng nghĩa chốt các policy còn Draft, nhịp motion cuối hoặc QA máy thật.

Đây là gói v2 chụp source mới nhất tối25/10/2026, sau M8–M12, D1/D2, D3–D7, S1/S3/S5, bình phương13–99 và C6/X5a/T1. **Mở toàn thư mục gói trong Claude Code**, bắt đầu `/library.html` trong `outputs/practice-four-prototype-2026-10-24/`.

## Đọc theo thứ tự

1. [01-DECISIONS-AND-BASELINE.md](01-DECISIONS-AND-BASELINE.md): phần đã chốt, giới hạn và nguồn ưu tiên.
2. [02-DESIGN-AND-MOTION.md](02-DESIGN-AND-MOTION.md): hướng polish và các mẫu phải giữ.
3. [03-CODE-AND-RUN.md](03-CODE-AND-RUN.md): source, chạy, storage, kiểm thử.
4. [04-STATUS-AND-STAGING.md](04-STATUS-AND-STAGING.md): phần còn mở và công việc khi quay về Codex.
5. [05-RETURN-TO-CODEX.md](05-RETURN-TO-CODEX.md): format bàn giao source/đối chiếu/QA.
6. [CLAUDE-PROMPT.md](CLAUDE-PROMPT.md): prompt để dán; [COURSE-MATRIX.md](COURSE-MATRIX.md): đủ83 mục từ chính source v2.

## Ba lớp source riêng

| Vị trí | Vai trò |
|---|---|
| `outputs/practice-four-prototype-2026-10-24/` | **Source mới nhất để Claude sửa**, ReactDOM/Vite,83 mục/2.932 câu |
| `reference/claude-motion-v1/` | Motion Claude đã làm trên bản sao cũ: report/ảnh/hook/App/CSS/tests để tham khảo và ghép có chọn lọc |
| `work/tower-practice-staging/` | Tracked source game cố địnhc34b286, Expo/ReactNativeWeb, chỉ tham chiếu tích hợp sau |

Không thay App.jsx mới bằng App.jsx trong reference. Bảnv1 chưa có nhiều sửa UX muộn; việc ghép motion cần giữ lại toàn bộ cập nhật v2. Duration380/520/650ms trong report v1 là đề xuất chưa duyệt.

Gói có tài liệu/rule/quyết định, các vòng review/QA,83 phiếu và kho, feedback17:13, Figma/flow/ảnh, cùng ảnh Huy23:15/23:30–23:32. Không có node_modules/.git/dist, credential/database/rawplayerrecords hoặc localStorage đang sống. Tài liệu lịch sử giữ nguyên để truy vết; briefv2 và quyết định mới nhất sở hữu trạng thái hiện hành.

Chạy `python3 scripts/verify-package.py` để đối chiếu manifest. [PROVENANCE.json](PROVENANCE.json) ghi nguồn từng file; [BASELINE-SOURCE-MANIFEST.json](BASELINE-SOURCE-MANIFEST.json) dùng diff khi gửi về. Không deploy trong vòng polish này.

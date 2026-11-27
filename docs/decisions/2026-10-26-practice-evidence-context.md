# Dùng cùng bằng chứng chọn bài và lưu origin phiên luyện ở server

Ngày 26/10/2026. **Huy đã duyệt triển khai phương án cho lỗi 2/3** sau phần phân tích root cause trong chat, với yêu cầu giữ UX/nội dung/điều kiện đạt. Phạm vi code, không tự là lệnh push/deploy production.

Chọn nhóm và method/course phải dùng cùng bằng chứng đã qua selector. Giữ rule/cửa sổ/timing/dedup/cutoff của từng mode; không đọc một tập lịch sử rộng hơn ở bước chọn bài. Tách bằng chứng tạo nhu cầu với credit quyết định điểm vào học. Thiếu mapping không đoán course.

Origin guided và target/mode được server kiểm tra/lưu, giữ qua reload/resume/chuyển chặng. Không có trường guided trong request không có nghĩa người dùng chọn free. Catalog browsing/resume không xóa context; chỉ một START tự luyện mới tách khỏi mục tiêu. Assessment bắt đầu trước khi nhận goal không được claim hồi tố; reactivation cần đánh giá mới. Giữ timing/ownership/revision, progress/master hợp lệ và không đoán lại context cũ đã mất.

**Local:** commit `041e7a9` trên `e97555c` sửa lỗi 1, nhánh `codex/practice-target-identity-20261026`, checkout cùng tên sạch. 21 nhóm mới, 134 HTTP và hồi quy/TS/export/package qua; browser local xác nhận 75% route và guided→reload→exam→catalog/free. Không thêm control/copy/layout/CSS; chỉ thay handler/API/state. Chưa push/deploy/máy thật. [Kết quả và bằng chứng](../../outputs/practice-evidence-context-2026-10-26/README.md).

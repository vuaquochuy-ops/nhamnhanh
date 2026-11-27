# D1 — 28 ô nhỏ chia đều thành 4 cụm

## Mở rộng D2 và thêm màu theo yêu cầu tiếp theo

Huy yêu cầu áp dụng choD2 và thêm màu. Đã dùng chung `DivisionGroups` choD1/D2 ở prep/học/tập, lời dẫn chia tổng thành số cụm đã cho. D2ví dụ56÷8 có56ô/8cụm, mỗi cụm7ô. Các cụm luân phiên vàng/xanh lá/xanh dương/tím nhạt, nhãnCụm1… giữ; ô14px,6–9cụm bố trí3cột, không thay kích thước ô. Chỉ hai bài dùng `visual-division-color-clusters-v4`; engine/kho/d/pass/phiên/notes giữ.

104kiểm tra/build qua:94kiểm tra thư viện+chia cụm và10feedback; đủ56câuD1/D2, cảpreview/runtime đếm đúng ô/cụm và không lộ số đáp án trước khi nhập đúng. [Log94](color-test-results.txt), [feedback](color-feedback-regression.json). Browser390px đã xemprep/hướngdẫnD2 và nhập7đúng;320px đo56ô/8cụm/4màu/ô14px,documentWidth320,promptBottom279,28<dockTop285, khôngwarn/errorconsole. Chưa máy thật. Lượt này không chạy lại bộ13.856SSR; mốc hồi quy đó bên dưới thuộc bảnD1 trước màu. Hubmain962ba19,chưa commit/push/deploy.

![D2 với ô nhỏ và các cụm có màu](screenshots/D2-color-prep-390.png)

Phần dưới giữ báo cáoD1 trước khi mở rộng sangD2.

Theo phản hồi Huy từ ảnh22:23:17 ngày25/10/2026. [Quyết định/phạm vi](../../docs/decisions/2026-10-25-d1-small-equal-clusters.md).

Đã sửa riêng D1 ở prototype `outputs/practice-four-prototype-2026-10-24`: component `DivisionGroups`, ô14px, nhóm có viền/nhãn riêng; tổng28ô chia thành4cụm bằng nhau. Đổi lời hướng dẫn sang chia đều thành số cụm đã cho, tìm số ô mỗi cụm. Dùng chung cho prep và học/tập có hình; bỏ nút đánh dấu nhóm cũ. D2 và các minh họa khác giữ nguyên.

Không đổi engine/kho/benchmark/pass/phiên/notes. Chỉ D1 đổi reviewVersion`visual-d1-equal-clusters-v3`. Không hiển thị trước số đáp án ở caption hoặc output runtime; các ô có thể đếm là hình minh họa theo yêu cầu Huy. Học/tập không tự cấp đạt kiểm tra.

117 kiểm tra qua, build qua. Kiểm tra đủ28câuD1: tổng ô bằng số bị chia, số cụm bằng số chia, số ô từng cụm bằng nhau, preview/runtime cùng hình; gõ/sai/reload không đổi hình, chỉ trả lời đúng mới có output. Hồi quy83mục:2.932câu/13.856trạng thái/166route; kho SHA-256 giữ`fcfefb55a3b442381e51ee24ae94de69bdcc75a97c7433e92cffedba90b18f32`. [Log](test-results.txt), [model regression](all-library-regression.json).

Browser thật qua CUA, viewport giả lập390×844: đã xem prep/học, nhập9sai→7đúng, không warn/error console. Viewport320×568:28ô/4cụm, mỗi ô14×14px, documentWidth320; promptBottom≈279 trước dockTop285, vùng bài cuộn khi cần. Phiên QA `persist=false`, không sửa bài/notes của Huy. Chưa thử máy thật hoặc accessibility đầy đủ.

![D1 mới ở màn chọn bài](screenshots/D1-prep-390.png)

![D1 trong phần hướng dẫn](screenshots/D1-learn-390.png)

Hubmain`962ba19`, prototype local untracked. Giữ thay đổi/untracked các luồng khác. Chưa commit/push/deploy; server65436đang chạy. Tiếp:Huy xem `library.html#D1`.

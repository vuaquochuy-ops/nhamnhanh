# Bình phương, lũy thừa 2 và lập phương — bố cục gọn

25/10/2026, giờ Việt Nam. **Prototype local, chờ Huy review**, chưa commit/push/deploy. Hub `main`/`962ba19`. Source `outputs/practice-four-prototype-2026-10-24`; không sửa game/staging/native hoặc kết nối DB.

Nguồn: ba ảnh Huy23:01:26/23:02:24/23:04:16 trong chat hiện tại. Huy gọi lần lượt S1/S2/S3 theo ảnh; mã thực tế trong thư viện là **S1 bình phương, S3 lũy thừa2, S5 lập phương**. Huy yêu cầu S1 giống M1, bố cục hai ảnh sau gọn hơn và giải thích rõ cách ra64.

## Thay đổi

- S1 dùng chung `MultiplicationArray` của M1/M2: ô nhỏ, ngoặc hai chiều, số hàng/ô mỗi hàng và tổng cạnh hình. Một nút tăng/giảm cạnh làm cả hai chiều thay đổi cùng nhau để luôn là hình vuông; không tạo hình chữ nhật. Prep theo ví dụ7×7, runtime/reset1×1 giống M1, không tự cho tổng câu đích. Hai phép7×7=49/7²=49 nối cách gọi bình phương.
- S3 dùng `DoublingModel`: một quan hệ đang làm với số mũ hai bên (ví dụ2⁵=32 →×2→2⁶=?); các mốc đã tìm thành thẻ nhỏ4cột. Prep gọn thay10 hàng phép tính, bỏ hai khối1024/1024 không rõ nghĩa. Runtime vẫn gấp đôi theo chương trình cũ, chỉ kết quả đúng vào dải mốc; input/sai không vào hình. Bảng phép đầy đủ vẫn mở được ở chi tiết prep.
- S5 dùng `CubeModel`: một tầng ô nhỏ với số hàng/khối mỗi hàng, rồi thẻ số tầng bằng nhau. Câu4³ học mới chỉ hỏi4×4=16, sau đó16×4=64. Bỏ mặc định bắt tách16×4 thành1×4/4×10/6×4/40+24. Chi tiết tính vẫn mở qua trợ giúp nếu cần. Một tầng minh họa4×4, không lặp4lưới lớn gây dài màn.
- Runtime S5 mới giữ node IDs `cube_square`/`n1`; câu cũ có `n1__...` giữ chương trình đã khóa cho nốt câu hiện tại. Không bỏ accepted values hoặc tự suy bước chưa làm; câu sau dùng hai bước. Hình mới của cả phiên cũ vẫn nhóm ý một tầng/nhiều tầng, không lặp danh sách phép con.
- Auto-scroll của vùng bài theo cả thay đổi mô hình tương tác, giữ ô nhập/feedback trên keypad khi hình lớn lên. M1/M2 cùng được hưởng sửa cuộn; phép tính của chúng giữ nguyên.

Review versions: S1 `visual-square-array-v3`, S3 `visual-doubling-trail-v3`, S5 `visual-cube-two-steps-v3`. Giữ text/history notes; approval cũ cần review lại. Giữ kho23 fact liên quan (10+5+8), d/benchmark/pass/lịch hỗ trợ/N nhỏ pending/storage/completion. Không sửa snapshot nguồn.

## Kiểm chứng

[132 kiểm tra qua](test-results.txt), [build/package qua](build-results.txt). Bộ mới kiểm đủ23 fact, sai/gõ/restore không lộ số tương lai, mọi phép hỏi có toán đúng, S1 cạnh đồng thời/reset, S5 hai bước/19snapshot phiên cũ, direct/exam không hiện mô hình, review notes giữ. Hồi quy toàn2.932 câu/83mục/166route; hash kho giữ `fcfefb55a3b442381e51ee24ae94de69bdcc75a97c7433e92cffedba90b18f32`. Các kiểm tra legacy chi tiết hiện có1.363 bước thay1.382 do rút19bướcS5, vẫn293fact. [Feedback checks](feedback-checks.json).

Browser CUA dùng fixture có sẵn `tests/qa/add-sub.html`/`division-anchor.html`, `persist=false`, không đọc/ghi bài hoặc ghi chú Huy:

- S1 prep7×7 →tăng8×8 cập nhật64, runtime1×1 →tăng7×7=49 →reset1×1. 390px sau đổi hình:prompt/input494,28<dock500,5. 320×568:49ô,documentWidth320,input278,52<dock285.
- S3 prep2¹¹ mới; runtime mốc2⁵=32, nhập64 →đúng vào2⁶, bước mới64×2. 320px có5mốc trước64, input278,73<dock285, không tràn ngang.
- S5 prep4³; học9sai →16đúng →64đúng, hai bước hoàn tất. Practice fixture đúng trạng thái1/8 hoàn thành có hai thẻ và4³=64. 320×568 ở bước2:16ô của một tầng,documentWidth320,input278,52<dock285.
- Console lần tải mới khôngwarn/error. Màn desktop được nhìn thoáng khi chụp nhưng trọng tâm QA390/320px; chưa máy thật, accessibility đầy đủ hoặc trọn browser mọi fact.

[Design QA trong phạm vi ba bài](design-qa.md) đã so cùng input ảnh trước/sau, ghi rõ khác crop/source density và thay đổi có chủ đích. Không dùng kết quả này để nghiệm thu toàn83mục.

Ảnh: [S1prep](screenshots/S1-prep-390.png), [S3prep](screenshots/S3-prep-390.png), [S5prep](screenshots/S5-prep-390.png), [S5đúng trạng thái1/8](screenshots/S5-practice-solved-390.png), [S1runtime320](screenshots/S1-runtime-320.png), [S3runtime320](screenshots/S3-runtime-320.png), [S5runtime320](screenshots/S5-runtime-320.png).

Server65436 vẫn chạy; đã đóng các tabQA và resetviewport. Tiếp:Huy tải lại `library.html#S1`, `#S3`, `#S5` để review ba bản sửa. Phiên lập phương đang giữa phép con cũ giữ nốt câu, câu mới/ví dụ mới dùng hai bước.

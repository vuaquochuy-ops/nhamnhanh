# QA — bảng giải chung C3/D6

final result: blocked

Source target: phản hồi Huy25/10và prototype đang mở; học/tập phải có câu đích ở trên, chuỗi phép tính con ở dưới. Source code path:`../practice-four-prototype-2026-10-24/src/threepart/`. Không cần ideation mới cho chỉnh bố cục có mục tiêu rõ.

Current-run source capture: unavailable. CUAgetTabđúng URLusertrả “Local browser use is disabled in Work settings”. Implementation screenshot: unavailable. Viewport/density/pixels: chưa đo trong browser lượt này. Full-view/focused comparison: blocked; không dùng ảnh cũ làm bằng chứng mới.

Required surfaces:
- Typography: tái sử dụng SF/system, navy/vàng và keypad hiện có; số câu đích lớn, dòng giải nhỏ hơn. Chưa xác nhận wrapping/render bằng ảnh.
- Layout: code mới đề trên/danh sách dưới, bàn phím cạnh phải ở desktop/dưới ở mobile; từng bước giữ vị trí và trạng thái. 562SSRchecksxác nhận cấu trúc, không xác nhận không overflow trên máy.
- Color: cùng token, activevàng/donegreen/errorred; có textstatusđể không lệ thuộc màu. Chưa đo contrast mới.
- Assets: không thêm hình/icon hoặc sửa raster cũ; phần prep/hình không đổi, activeworksheetchỉ nội dung toán/UI.
- Copy: nhãn ngắn theo task, tương lai dùng…và ô trống, không lộ đáp án;19logicchecks/markupqua. Cần thử trực tiếp độ rõ dấu≤ở bước chọn nhóm của D6.

Findings/open gaps:
- [P2 verificationgap] Chưa capture D6đầu/giữa/cuối và C3middle/late; cần kiểm tra chiều cao, cuộn vùng giải, vị trí bàn phím ở1280×720và390×844/720.
- [P2 verificationgap] Chưa browserwrong→repair→nextđể xác nhận focus và autoscroll thực tế của bố cục mới.
- Chưa chạy keyboard/screenreader/browserconsolelượt này; không tuyên bố tuân thủ accessibility toàn bộ.

Functional validation:19logic/contracttests+562SSRstates+4packaging/build. No app/DB/deploy changes. Draft handoff authorized earlier by Huy, not visual acceptance.

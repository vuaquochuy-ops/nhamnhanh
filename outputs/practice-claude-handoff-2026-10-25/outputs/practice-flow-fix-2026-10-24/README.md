# Sửa luồng luyện tập sau audit —24/10/2026

**Commit local `cebb17285ad6d5a4c22c81418b28b9b179644360`, chưa push/deploy mới; visual QA blocked.** Checkout `work/practice-operation-v1`, branch `codex/practice-operation-v1`, sạch sau commit; nền `d57c707`.

Preview http://127.0.0.1:65335/ chạy bằng process14010/exec24295, giữ DB `work/practice-operation-preview-staging.sqlite`, không reset. Health200/environment staging/storageReady=true. Export `/_expo/static/js/web/index-4d7349d9e19f563f33314c0da4e34bea.js`, tên xác nhận từ build/file, chưa đọc qua browser. Không cập nhật production/native.

## Hành vi

1. Nhớ nhánh đã luyện trên server; bản cũ suy từ session/tiến độ đúng version. Vào dạng chọn bước chưa đạt, bước cũ vẫn bấm luyện lại. Guided giữ phương pháp từ gợi ý; accuracy theo tiến độ, speed giữ điểm vào làm thẳng.
2. Bài dở tương thích có nút tiếp tục và lựa chọn làm mới; tiếp tục giữ session/câu/mốc. Không resume free/sprint như guided/blitz. Bài lưu ưu tiên session hiện tại, thu trùng nhánh/bước/version trong UI, không xóa record.
3. Picker Figma giữ bố cục, thêm trạng thái tiến độ/đang luyện. Tên dễ hiểu dùng xuyên các màn. Home giữ gợi ý chính, bài lưu phụ; rỗng có đường tự chọn/chơi game.
4. Prep thu gọn timeline và ví dụ, hiện benchmark số hoặc dải mốc theo câu,20 câu/cần18 và CTA rõ; hướng dẫn chi tiết mở khi cần. Nhiều phương pháp có nhãn phân biệt như Nhẩm25%/Nhân25 hoặc ví dụ số thay tên kỹ thuật trùng nhau.
5. Sau pass, sang bước chưa đạt phía sau và mở chuẩn bị trước khi chạy timer. Không tự cấp đạt bước trước khi vào thẳng bước sau. Nếu còn bước chưa đạt ở phía trước, có nút chọn lại; không gọi cả nhánh hoàn thành khi chưa đủ.
6. Feedback phân biệt sai/hết giờ/quá mốc/gián đoạn/trợ giúp. Mobile có số đạt/18 trong vùng thông tin cũ, giữ board/numpad geometry. Nghỉ nói rõ câu đã mở không tính vào18 câu đạt.
7. Kết quả đạt có nền xanh nhẹ/lời nhắn ngắn; trượt ghi trung thực, nêu số thiếu. Retry trượt nhắc thành tích cũ vẫn giữ. Tự luyện kết thúc chọn dạng khác; guided về đúng mode.
8. Review tổng hợp→modal danh sách hàng gọn→mở một câu→cách nhẩm tùy chọn. Modal có nút đóng, focus vào nút đóng khi hiện.
9. Hướng dẫn cơ bản cải thiện: chia đôi tách phần dễ chia, chia4 qua hai lần chia đôi, nhân theo chục/đơn vị, cộng nhỏ dùng cặp đôi/bù10. Ví dụ92÷2:80÷2=40,12÷2=6,40+6=46. Không tuyên bố biên soạn thủ công lại toàn bộ300 ví dụ; session cũ giữ hướng dẫn đã khóa.

Giữ20câu/pass18, benchmark, selector, nội dung chia/gộp đã chốt. Phong cách navy/vàng/ô ly hiện có, thêm lời nhắn/trạng thái nhẹ; không tạo mascot mới.

## Kiểm thử

- TypeScript app/server, Expo web export, diff-check qua.
- Core:130000 câu nguồn/148 hành trình/452 điểm vào; benchmark Nhân11 vẫn2,1/3,3/3,9s,20/18, version/method isolation, retry trượt giữ pass.
- Regression mới `test:training-operation-flow`:25%pass1→vào bước2, JSON persistence, explicit replay, không cấp đạt bước bỏ qua, saved-session continuation/version/mode isolation, next prep/skip passed later steps, guided accuracy/speed, feedback và hướng dẫn chia đôi.
- HTTP trên DB tạm:60mục/65nguồn, private DTO, idempotency/revision, help/save/resume, hub plumbing với bằng chứng giả lập, SQLite/owner/CSRF isolation, không ranked writes. Sandbox ban đầu chặn listen EPERM; chạy với quyền mở cổng local đã qua.
- RNWeb SSR:300vídụ/589phép tính,5nhóm catalog, callbacks nhánh/bước, pass/resume/new CTA, benchmark/progress, review category/compact rows/single detail/optional guide và hub gợi ý chính.
- Docker staging:106 runtime dependencies được COPY, filesystem tối thiểu boot được; thêm operationFlow vào hai Dockerfile.

## Giới hạn và tiếp tục

CUA từ chối bind tab local do browser URL security policy, không cấp quyền quan sát. Không dùng browser/capture khác hay terminal browser để đi vòng. Chưa có ảnh sau sửa, chưa thử modal/input/scroll trực tiếp,390px/desktop/screen reader/native; health/build/SSR không thay visual QA.

Theo [Product Design design-qa](</Users/danghuy/.codex/plugins/cache/openai-curated-remote/product-design/0.1.56/skills/design-qa/SKILL.md>): “If source capture, prototype capture, or visual comparison is blocked, stop.” `design-qa.md` giữ `final result: blocked`; chưa nghiệm thu giao diện. Typography/wrapping, spacing/viewport, palette hierarchy, existing assets và copy/feedback fit đều cần đối chiếu ảnh sau sửa.

Tiếp tục: mở preview trong browser được phép; thử25%pass1→ra/vào lại, replay, bài dở tiếp tục/new, next prep, feedback và modal review ở390px/750px/desktop. Không push staging trong lượt này.

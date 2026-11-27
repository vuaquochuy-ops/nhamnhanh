# Phiếu biên soạn và nghiệm thu một mục luyện

Copy phiếu này cho từng dòng trong [ma trận](APPLICATION-MATRIX.md). Các ô chưa duyệt giữ trống/pending; không tự lấy thông số của bài bên cạnh. [Đặc tả chung](../../docs/product/practice-learning-ux-spec.md).

## A. Phạm vi

- Course ID / tên người chơi thấy:
- Source IDs / tác vụ thực tế / method / domain:
- Version nội dung / benchmark / assessment:
- Nhóm chính và kỹ năng phụ cần học:
- Sau bài này người chơi tự làm được việc gì:
- Biến thể có trong bài / chưa bao gồm:
- Vì sao giữ chung một bài hoặc cần tách:
- Trạng thái: Draft / đã review nội dung / code local / visual verified / đã deploy đúng môi trường.

## B. Cách làm hiện sẵn khi mở bài

- Câu mẫu trong đúng miền:
- Một câu nói vì sao cách làm đúng:
- Điều người chơi cần tự nhìn ra trước khi tính:
- Dữ kiện đầu tiên lấy từ đâu:
- Mô hình/biểu thức giữ kết quả tại chỗ:
- Ví dụ giải đầy đủ:
- Biến thể khó cần ví dụ thứ hai:

## C. Phần Hiểu cách làm

| Việc hiện tại | Câu hỏi cụ thể | Người chơi nhập/chọn | Dữ kiện đã có | Đúng thì cập nhật đâu | Sai thì nói gì | Gợi ý 1 / bước mẫu | Trợ giúp con |
|---|---|---|---|---|---|---|---|
|…|…|…|…|…|…|…|…|

- Lựa chọn khác nào cũng hợp lệ? Downstream tính theo nó thế nào?
- Giá trị nào hệ thống suy ra? Không ghi nhận nó như một phép người chơi tự thực hiện.
- Bước nào có thể lộ đáp án quá sớm? Dữ kiện cho sẵn ở mức này có chủ đích gì?

## D. Phần Tập làm

Với baseline 10 câu cho nhóm phức tạp:

| Cặp câu | Phần cho sẵn | Việc tự làm | Ô/nhấn mạnh vừa bỏ | Kỹ năng đang chuyển cho người chơi | Mở lại hỗ trợ thì hiện gì |
|---|---|---|---|---|---|
|1–2|…|…|Chưa bỏ|…|…|
|3–4|…|…|…|…|…|
|5–6|…|…|…|…|…|
|7–8|…|…|Tính thẳng do người chơi chọn|…|…|
|9–10|Chỉ câu đích|Đáp án cuối|Cấu trúc mặc định|Tự làm cả câu|…|

Nhóm Nhớ hoặc bài rất ít thao tác: viết schedule phù hợp và lý do; đánh dấu cần duyệt. Không điền năm dòng y hệt để giả đủ mức.

- Câu thực tế của từng vị trí và quota biến thể:
- Số câu đã chốt hay chỉ là đề xuất:
- Kết thúc tập hiển thị kết quả nào; điều gì chưa được coi là đã đạt:

## E. Phần Tự làm

- Assessment scope / version:
- N / minQualified / trạng thái duyệt:
- Benchmark resolver và nguồn d/timing của từng tác vụ:
- B/T thực thi; minh họa ít nhất một câu, kiểm tra đơn vị ms:
- Fact key / coverage / chống lặp trong bộ:
- Xử lý fact vừa được học và ngoại lệ miền nhỏ:
- Chính sách help/pause/timeout/first score/repair theo spec:
- Bấm “đạt” đóng chính xác mục tiêu nào; mục tiêu nào phải còn lại:

## F. Nội dung trạng thái và điều hướng

- CTA mở lần đầu / bài dở / tập xong / đã đạt / luyện lại:
- Summary sau ví dụ / tập / kiểm tra:
- Số sai / timeout / đúng chậm / trợ giúp / gián đoạn:
- Chi tiết một câu và cách làm:
- Làm mới / quay về / resume / reload / migration:
- Các tag mode và origin được giữ riêng thế nào:

## G. Nghiệm thu

- [ ] Toán và miền: ví dụ, biến thể, mọi đường chọn hợp lệ.
- [ ] Nội dung: đủ logic, tác vụ nhận diện, phép con khó và lỗi/hint.
- [ ] Trải nghiệm: một việc hiện tại, giữ số đúng, không lộ kết quả tương lai.
- [ ] Giảm hỗ trợ có thay đổi việc thật; direct được ghi nhận độc lập đúng điều kiện.
- [ ] Kho/coverage/N/min/benchmark đã chốt trong đúng phạm vi.
- [ ] Logic, stale events, first score, restore và version qua.
- [ ] Mobile hẹp/thấp, biểu thức/số dài, focus, keypad, scroll, safe-area qua thực tế.
- [ ] Mapping/selector/completion/cutoff đúng scope; dữ liệu cũ không cấp nhầm pass.
- [ ] Ghi commit/build/artifact/môi trường/checks/giới hạn; phân biệt local và deploy.

Người review / ngày / quyết định / phần còn pending / bằng chứng:

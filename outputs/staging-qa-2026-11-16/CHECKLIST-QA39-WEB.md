# Checklist QA web staging — sửa giống app QA 39 (17/11 ~19:13)

- Bản: staging `f1958e0`, trang https://staging.nhamnhanh.com.
- Thử trên điện thoại (Safari/Chrome) và máy tính. Thời gian: khoảng 15 phút.
- Nếu đã mở trang từ trước: tải lại trang (kéo xuống / F5) để lấy bản mới.

## 1. Đấu hạng: Rời trận ra màn THUA

1. Home → **Đấu hạng** → nhập tên (nếu là khách) → **Tìm trận**.
2. Chờ khoảng 10–15 giây để ghép với Máy, qua đếm 3-2-1 vào trận.
3. Bấm **← Bỏ cuộc** (góc trên trái) → hộp "Rời trận sẽ tính thua" hiện ra.
   - [ ] Bấm **Tiếp tục đấu** → hộp đóng, trận vẫn chạy bình thường.
4. Bấm **← Bỏ cuộc** lần nữa → **Rời trận**.
   - [ ] Hiện chữ "Đang ghi kết quả…" một lúc, KHÔNG quay về sảnh cũ.
   - [ ] Sau vài giây mở **màn kết quả** có con dấu **THUA** của đúng trận vừa rời.
   - [ ] Nút dưới cùng: Tìm trận tiếp / Thách lại / Lịch sử / Đấu hạng bấm được.
5. Bấm **Lịch sử** → [ ] trận vừa rời có trong danh sách, ghi thua.

## 2. Học Hành: Chơi lại không nháy phép tính

1. Home → **Học Hành** → **Chơi màn …**.
2. Chờ qua đếm 3-2-1, trả lời hoặc để hết giờ 2–3 câu.
3. Bấm **Chơi lại** (góc trên).
   - [ ] Khu phép tính trống ngay. Chỉ thấy số đếm 3-2-1 to giữa màn, KHÔNG thấy phép tính cũ hay mới nháy phía sau.
   - [ ] Màn không giật hay nhảy. Thanh 20 ô và bàn phím vẫn đứng yên chỗ cũ.
   - [ ] Hết đếm thì phép tính đầu tiên của lượt mới hiện ra, chơi bình thường.
4. Lặp lại trên **máy tính** (cửa sổ rộng): [ ] cũng không nháy phép tính khi Chơi lại.
5. Lần đầu bấm **Chơi màn** từ bản đồ: [ ] lúc đếm 3-2-1 khu phép tính cũng trống.

## 3. Leo Tháp: chữ NGU rơi khi hết giờ

1. Home → **Leo Tới Nóc** → vào chơi.
2. Ở một câu, KHÔNG gõ gì, để thanh thời gian chạy hết.
   - [ ] Chữ **NGU** to rơi xuống, đập "rầm" (có tiếng và rung nếu bật), giống Nước Rút và Cháy Não.
   - [ ] Mất 1 tim và sang câu mới ngay. Chữ NGU vẫn rơi hết, không bị cắt khi đổi câu.
   - [ ] NGU không che bàn phím lâu (khoảng 1,5 giây là tự biến mất) và không làm mất phím đang gõ ở câu mới.
3. Trả lời **sai** (không phải hết giờ): [ ] KHÔNG có chữ NGU rơi, chỉ báo sai như trước.
4. Thử cả **điện thoại** và **máy tính**.

## 4. Tiếng Anh ở Đấu hạng

Đổi ngôn ngữ: Home → **Tài khoản / Đăng nhập** → kéo xuống **Ngôn ngữ / Language** → **English**. Thử xong nhớ đổi lại **Tiếng Việt**.

1. **Sảnh Đấu hạng** (Home → Ranked → nếu là khách đã đấu xong 3 trận xếp lớp):
   - [ ] Dòng điểm dưới tên bậc ghi: `1115 points (estimated)`. Không còn chữ "điểm" hay "(ước tính)".
   - [ ] Có hạng thì ghi `points · rank #N`.
2. **Phong độ / Form** (sảnh hoặc màn kết quả):
   - [ ] Đã có bậc: ghi `Best Grade 1 · 1115`.
   - [ ] Chưa đấu xong xếp lớp: chỉ ghi "No post-placement matches yet", KHÔNG có chữ "Best" đứng trước.
3. **Màn kết quả trận** (đấu một trận, có thể Rời trận như mục 1):
   - [ ] Thẻ điểm bên phải: tên bậc (vd `Grade 1`) nằm **một dòng**. Ghi chú `promoted` / `demoted` / `just placed` / `provisional` nằm **dòng dưới**, không tràn khung trên điện thoại.
   - [ ] Có hạng thì ghi `rank #N`.
   - [ ] Phần "Questions": ba tab ghi `Wrong · n`, `Slow · n`, `All · n`. Không còn "Sai / Chậm / Tất cả".
4. **Bảng xếp hạng Đấu hạng** (cần **đăng nhập** tài khoản có điểm):
   - [ ] Dòng của mình ghi `(you)`, nếu điểm còn tạm thì thêm `· estimated`. Không còn "(bạn)" hay "ước tính".
5. [ ] Đổi lại **Tiếng Việt** → các chỗ trên hiện lại tiếng Việt như cũ.

## Không thuộc lượt này (chưa làm)

- Nút "Xem lại các câu" ở kết quả Nước Rút/Cháy Não/Leo Tháp (mục 5 của app).
- Link `/vs/` mở thẳng app (AASA).
- Bỏ cuộc 1v1 bạn bè ra màn kết quả có Chơi lại.

Gặp lỗi: chụp màn hình, ghi số mục (vd "3.2"), gửi lại cho chat 2.

---

# Phần 2 (17/11 tối) — staging `7bb3063`: Bỏ cuộc 1v1 bạn bè + Xem lại các câu

Huy đã duyệt UI ("Duyệt, gộp 1 nút"). Ảnh UI: [ui-duyet-1v1-xemlai/](ui-duyet-1v1-xemlai/).

## 5. Bỏ cuộc 1v1 với bạn bè (cần 2 máy hoặc 2 trình duyệt khác nhau)

1. Máy A: Home → **Đấu 1v1** → tạo phòng → gửi mã/link cho máy B.
2. Máy B: vào phòng. Cả hai bấm **Sẵn sàng**, chờ qua đếm 3-2-1.
3. Máy A bấm **Bỏ cuộc** → hộp "Rời trận sẽ tính thua" hiện ra.
   - [ ] Bấm **Tiếp tục đấu** → hộp đóng, trận chạy tiếp.
4. Máy A bấm **Bỏ cuộc** → **Rời trận**.
   - [ ] Máy A thấy "Đang ghi kết quả…" khoảng 1–2 giây, rồi ra màn kết quả trong phòng cũ, có nút **Gỡ lại ngay** và **Rời phòng**.
   - [ ] Máy B thấy màn kết quả thắng, có nút "Cho … gỡ".
5. Cả hai bấm Gỡ lại / Sẵn sàng → [ ] ván mới bắt đầu bình thường.
6. Đấu hạng KHÔNG đổi: Bỏ cuộc vẫn ra màn THUA của Đấu hạng như mục 1.

## 6. Xem lại các câu (Nước Rút / Cháy Não / Leo Tháp)

1. Chơi một ván Cháy Não: cố sai vài câu, có vài câu đúng nhưng chậm (để thanh tốc độ về vùng NGU rồi mới trả lời).
2. Màn kết quả:
   - [ ] Có nút trắng **"Xem lại các câu · n sai · n chậm ›"**.
   - [ ] KHÔNG còn nút "Xem lại bài vừa chơi". Chỉ còn "Luyện các dạng vừa vướng" và "Khoe & thách".
3. Bấm nút đó → trang **Các câu đã làm**:
   - [ ] Ba tab **Sai · n / Chậm · n / Tất cả · n**. Tab mở sẵn là Sai (nếu có câu sai).
   - [ ] Mỗi câu ghi phép tính = **đáp án xanh**, "Bạn nhập ~~số gõ~~" (gạch đỏ), dạng câu, số giây, nút **Luyện**.
   - [ ] Tab Chậm có dòng giải thích và nhãn **NGU** đỏ cạnh số giây.
   - [ ] Nút **Luyện** / "Luyện các dạng vừa sai và chậm" → mở trang luyện.
   - [ ] **← Về kết quả** → quay lại đúng màn kết quả.
4. Máy tính: [ ] trang xem lại là một cột giữa, không kéo dài hết màn.
5. Tiếng Anh: [ ] nút "Review answers · n wrong · n slow", trang "Your answers", tab "Mistakes / Slow / All", nút "Practise".
6. Làm lại với **Nước Rút** và **Leo Tháp**: [ ] có nút và trang giống vậy.

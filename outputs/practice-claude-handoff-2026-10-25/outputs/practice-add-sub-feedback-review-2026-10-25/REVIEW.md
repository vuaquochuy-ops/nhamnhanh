# Review góp ý nhóm cộng/trừ hai số

25/10/2026 · Snapshot gópý xuất trực tiếp qua UI lúc15:04:24 VN (`feedback-export.json`). Đã đọc4ghi chú: C2approved/“Ok pass”, C5/C5a/C5bcó nội dung gópý nhưng statusvẫnunreviewed. Giữ nguyên notes/status.

## Kết quả

Ba gópý C5/C5a/C5b phản ánh cùng một vấnđề: phép tách số, thao tác cộng/trừ từng phần và kếtquả được trìnhbày rời nhau. Người học phải tự ráp quan hệ. Ẩn kếtquả tươnglai đã giải quyết một phần mậtđộ nhưng chưa giải quyết đường đọc và ýnghĩa từng vịtrí.

- C5: Huy nói vídụ đủ thôngtin nhưng bố trí khóhiểu, ảnhhưởng cả phần tập có hướngdẫn.
- C5a: Huy nêu rõ bước chuyển11=10+1sang−10/−1khóhiểu.
- C5b: “Tương tự các dạng trước đó”, cùng họaccumulate.
- C2: “Ok pass”, đúngversionvisual-c2-progressive-v2. Không dùng gópý ba bài khác để tự đổi C2.

## Bằng chứng hiện tại

1. C5a, màn chuẩn bị — cần sửa cách nối quan hệ. Số34,11=10+1,nhãn−10/−1,thẻ phépcon vàkếtquả nằm ởnhiềuvịtrí. Thẻ ghi34−10rồixuốngdòng24, không códấu=bêncạnh.

![C5a hiện tại](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/practice-add-sub-feedback-review-2026-10-25/01-subtraction-preview.png)

2. C5b, màn chuẩn bị — cùng vấnđề.18=10+8ởtrên; +10/+8bêntrái và các phép/kếtquả ởthẻ bênphải.

![C5b hiện tại](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/practice-add-sub-feedback-review-2026-10-25/02-addition-carry-preview.png)

3. C5, màn chuẩn bị — đủtoán nhưngđườngđọc rời51,24=20+4,nhãn+20/+4vàhaithẻ.

![C5 hiện tại](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/practice-add-sub-feedback-review-2026-10-25/03-addition-preview.png)

4. C5, tiếp tục bàiđangdở — quan sát trạngthái câu1/10 đãgiảixong24+21=45. Chỉ bấmTiếptụcvàVềlộtrình; không nhập đápán, không bấmCâutiếptheo, không đổi rows/completion. Thẻchiếmnhiềuchiềucao; phần kếtluận tồn tại trongDOM nhưng ảnhviewport không thấy. Đây là bằngchứng giới hạn về độcao/thứbậc, chưa phải testtoànbộ trạngthái active/mobile.

![C5 bài đã hoàn thành](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/practice-add-sub-feedback-review-2026-10-25/04-saved-practice.png)

## Chẩn đoán và hướng sửa đề xuất — Draft

1. Nối vai trò các phần với thao tác: với34−11, câu giải thích ngắn “Bớt11làbớt10rồibớt1”, vàquan hệ34−11=34−10−1. Không viết11=−10−1, vìsai dấu/toán.
2. Màn vídụ: cho thấy một đường tính liên tục, có dấu=đầyđủ:34−10=24, rồi24−1=23. Mỗi ôkếtquả đi liền phép tạo ra nó; bỏ nhãn lặp “−10”/“Sauphần−10”thành nhiềuchỗ.
3. Học/tập: giữ số hiện tại trong thẻ; phầnđangdùng từ10+1 được nhấn rõ, sốđúngthayvàođúngchỗ để câu sau tiếp tục. Kếtquảchưalàm không hiện; phầnchưadùng là dữkiệncóthểgiữgọn. Không dồn nhiều thẻcao làm phép đanglàm rơi khỏi vùng nhìn.
4. Ưutiên sửa ba mẫuC5/C5a/C5b để review, rồi áp dụng đúng họ13bàiaccumulate nếu Huy giao triểnkhai; không tự thay cáchgiải/kho/benchmark hoặc Nhân/chia. C2làmẫuđãpass riêng.

## Giới hạn và trạng thái

Browser đã kết nối lại, chụp và xem được3màn chuẩn bị +1trạngthái bài dở. ẢnhC6xuấthiện trong lần chụp đầu khôngđúngscope đãloại, khôngdùng làm bằngchứngC5. Không gọi đây là nghiệmthu visual/mobile toàn83mục; QA rộng vẫnchưaxong.

Chưa testbànphím/focus bằngkeyboard, khảnăngđọcbằngscreenreader hayviewthấp. Ảnhcho thấy cầnrõdấu/phéptính vàtránhdựavàovịtrí/màusắcriêng đểdiễnđạtquan hệ, chưađủkếtluậnaccessibilitycompliance.

Lượt này chỉreview/đọcgópý, lưuảnh và cậpnhậtcontext. Không sửa mã prototype/game, không chỉnh approval/notes, không deploy. Tabreviewtạmđãđóng; tabngườidùngkhôngbịđóng/điềuhướng.

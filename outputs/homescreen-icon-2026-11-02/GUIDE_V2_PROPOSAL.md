# Đề xuất: hướng dẫn thêm vào màn hình chính bản 2 (iPhone) · 03/11/2026

Trạng thái: **Huy duyệt H1–H3 ngày 03/11; chưa implement.** Tên nút tiếng Việt vẫn cần ảnh máy thật trước production. Nguồn: ảnh máy thật Huy gửi lúc 16:58 VN ngày 03/11 (production, nham-nhanh.vercel.app, Safari, iOS hiển thị tiếng Anh). Sửa C5/C6 trong [UX_SPEC](UX_SPEC.md).

## Máy thật đang làm thế nào

1. Thanh dưới của Safari có nút **Chia sẻ ⬆** ở giữa.
2. Bảng chia sẻ mở ra gồm: thẻ trang, hàng người nhận, hàng app, rồi hàng nút tròn **Copy · Add to Bookmarks · Add to Reading List · View More ⌄**.
3. Phải bấm **View More** thì danh sách mới mở rộng và có dòng **Add to Home Screen ⊕**.
4. Sau đó iOS hiện màn đặt tên. Bấm **Add** ở góc trên phải.

## Hướng dẫn hiện tại sai ở đâu

- **Thiếu bước "View More".** Bước 2 ghi "Kéo xuống, chọn Thêm vào MH chính". Trên máy này kéo xuống không thấy mục đó, nên người chơi bị kẹt.
- **Bước 1 ôm hai trường hợp trong một câu** ("Không thấy nút này? Bấm ⋯ rồi chọn Chia sẻ") kèm hai hình thanh trình duyệt, nên khó đọc.
- **Chữ không khớp ngôn ngữ máy.** Máy Huy để tiếng Anh, còn hướng dẫn ghi "Thêm vào MH chính".
- **Hình minh họa chưa giống thật.** Bước 2 dùng biểu tượng ⊞, còn máy thật là ⊕ trong ô vuông. Hướng dẫn cũng không có hình hàng nút tròn.

## Đề xuất

**H1 · Ba bước cho Safari bản 26 trở lên** (đọc từ `Version/` trong UA như hiện tại):

| Bước | Chữ | Hình nhỏ |
|---|---|---|
| 1 | Bấm **Chia sẻ ⬆** ở thanh dưới | Thanh dưới ‹ › ⬆ 📖 ⧉, nút ⬆ tô vàng |
| 2 | Bấm **Xem thêm ⌄** ở hàng nút tròn | Bốn nút tròn Sao chép · Dấu trang · Danh sách đọc · **Xem thêm** (tô vàng) |
| 3 | Chọn **Thêm vào MH chính ⊕**, rồi bấm **Thêm** ở góc trên | Một dòng danh sách có ⊕, tô vàng |

- Câu "Không thấy nút Chia sẻ? Bấm ⋯ trước" thành **một dòng chữ nhỏ dưới bước 1**, không nằm trong câu chính. Hình bước 1 chỉ còn một thanh.
- **Safari 16–25 giữ hai bước như cũ**: bản cũ không có "Xem thêm", kéo xuống là thấy mục. Hình bước 2 đổi sang ⊕.
- **Android giữ nguyên.**

**H2 · Tên nút theo ngôn ngữ máy.**
- Đọc `navigator.language`; Safari dùng ngôn ngữ của iOS.
  - Bắt đầu bằng `vi` → dùng tên tiếng Việt.
  - Còn lại → dùng tên tiếng Anh, giữ câu hướng dẫn theo ngôn ngữ game. Ví dụ game tiếng Việt: "Bấm **View More ⌄** ở hàng nút tròn".
- Tên tiếng Anh lấy theo ảnh máy thật: Share, View More, Add to Home Screen, Add.
- Tên tiếng Việt **phải chụp máy thật để xác nhận** trước khi phát hành. Dự kiến là Chia sẻ, Xem thêm, Thêm vào MH chính, Thêm, nhưng chưa có ảnh xác nhận "Xem thêm" trên iOS 26 tiếng Việt.

**H3 · Nhãn chỉ nút (C6) giữ như cũ:** "Bấm Chia sẻ ⬇" ở giữa mép dưới, vì bước 1 trên máy thật đúng là nút giữa thanh dưới. Kiểu chung đổi thành "Bấm Chia sẻ ⬇" và bỏ "hoặc ⋯". Người không thấy nút đã có dòng chữ nhỏ ở bước 1.

## Kiểm thử

- Fixture 375 VI/EN cho Safari 26 VI, Safari 26 EN, Safari 18, Android.
- iPhone thật iOS 26 để tiếng Anh và tiếng Việt: đi đúng ba bước, chụp bảng chia sẻ tiếng Việt để chốt chữ.
- Event `guide_open` thêm `guideKind: ios26-share` và `guideLang: vi|en`.

## H4 · Bớt giật khi mở hướng dẫn

**Huy chốt 03/11:** duyệt H4a. Với H4b, Huy không muốn hiện thông báo trước khi tải lại, để người chơi không bị ngợp. H4b chỉ còn: tải lại im lặng, màn chờ chỉ nền giấy, quay về đúng màn đã mở.

Huy báo ngày 03/11: mở hướng dẫn thì màn hình giật và tải lại.

**Nguyên nhân (code cf375ab, `src/account/homescreen.ts`).** Trên Safari iPhone, **mỗi lần mở hướng dẫn** từ thẻ, popup hay nút Tài khoản, code đều làm các bước sau:
1. Tạo mã mới (`prepareHomescreen`).
2. Gắn mã vào URL.
3. `location.reload()` tải lại cả trang.

Trong lúc tải lại, người chơi thấy lần lượt:
- Bảng "Đang chuẩn bị kỷ lục…".
- Trang trắng.
- Màn "Đang chuẩn bị…" của `BrowserEscapeGate` và `HomescreenGate`.
- Home vẽ lại.
- Bảng hướng dẫn tự mở lại.

Nếu đang ở màn Tài khoản thì bị đưa về Home. Việc tải lại được thêm có chủ ý (bản 3f00aa2): thử trên máy thật cho thấy iOS lưu icon theo URL lúc trang được tải, nên chỉ đổi URL bằng `replaceState` thì icon nhận mã cũ (redeem 410). Vì vậy không bỏ hẳn được bước tải lại.

**Đề xuất:**
- **H4a · Không tải lại nếu trang đã mang sẵn mã còn hiệu lực.**
  - Lúc trang tải, ghi lại `hs` có trên URL.
  - Khi mở hướng dẫn: nếu mã đã lưu (`homescreen:capability:v1`) còn hạn, chưa dùng, và trùng `hs` lúc trang tải → chỉ gọi `homescreen/ready` rồi mở khóa ngay, không tạo mã mới, không tải lại.
  - Kết quả: chỉ lần mở đầu tiên phải tải lại; đóng rồi mở lại hướng dẫn không giật nữa. Snapshot vẫn được làm mới sau mỗi ván như hiện tại.
- **H4b · Khi bắt buộc tải lại, báo trước và tải lại cho mượt.**
  - ~~Báo trước "trang sẽ tải lại một lần"~~ (Huy bỏ 03/11).
  - Khi trang đang tải lại để mở tiếp hướng dẫn, hai màn chờ chỉ hiện nền giấy, không hiện chữ "Đang chuẩn bị…". Bảng hướng dẫn hiện lại ngay khi có thể.
  - Nếu mở từ Tài khoản thì sau khi tải lại quay về đúng màn Tài khoản, không về Home.
- **Không làm:** tạo mã sẵn từ lúc thẻ hiện để né bước tải lại. Mã là chìa khóa dùng một lần nằm trên URL; nếu để trên URL sớm và lâu, người chơi dễ vô tình chép link có mã gửi người khác.

**Kiểm thử:**
- iPhone thật: mở hướng dẫn lần 1 (tải lại 1 lần, không báo trước), đóng rồi mở lại (không tải lại), thêm icon (vẫn mang được kỷ lục).
- Mở từ Tài khoản thì sau tải lại về đúng Tài khoản.
- Mã đã dùng hoặc hết hạn thì tạo mã mới và tải lại như cũ.
- Quay video màn hình để so trước và sau.

# Huy tự QA Nhẩm Nhanh · chỉ STAGING

Bản tham chiếu: **587cf55**; feature **codex/homescreen-20261102 · 3f00aa2**. Kiểm tra03/11: staging trả đúng bundle, database ready/writable. Hướng dẫn này không yêu cầu deploy hay đổi production.

Mở game: https://nham-practice-web-staging.up.railway.app/

## Bắt đầu trong20phút

Làm A1→A7. Quay liền từ cuối ván trong Threads → menu ⋯ → Safari → chuẩn bị/thêm icon → mở icon. Ghi PB/bậc tại từng nơi. Nếu chưa có Android, để nhóm Android là Chưa thử.

Dùng [checklist tương tác](SELF_QA.html) để đánh Pass/Fail/Chưa thử/Không áp dụng và xuất kết quả. Trạng thái chỉ lưu trong trình duyệt mở checklist; tải kết quả trước khi đổi máy.

PB = kỷ lục tốt nhất. Nước Rút lấy thời gian nhỏ hơn; Cháy Não/Leo Tới Nóc lấy điểm lớn hơn. Bậc/số ván là số riêng, không suy ra từ PB.

Không reset bằng cách xóa dữ liệu Safari đang dùng. Ca cần trạng thái mới dùng hồ sơ trình duyệt QA riêng hoặc nhờ Codex chuẩn bị. Cài icon ở Safari thường; tab riêng tư có thể không hỗ trợ đầy đủ. Đặt tên icon QA khác nhau để không mở nhầm.

## Mẫu ghi một lần test

- Ngày/giờ VN:
- Máy / OS / trình duyệt / Threads:
- Ngôn ngữ game / ngôn ngữ máy:
- Trước: nơi mở, bậc, PB Nước Rút / Cháy Não / Leo Tháp, số ván xác minh được:
- Sau: cùng các mục trên:
- Kết quả: Pass / Fail / Chưa thử / Không áp dụng; vì sao:
- Ảnh/video:

Không ghi mật khẩu, link reset hoặc URL chứa mã khôi phục vào báo cáo. Chỉ cần tên ca, giờ và ảnh; Codex tự đối chiếu log.

## Các ca

### A1 · Ghi dữ liệu trước khi chuyển

**Nhóm:** Luồng chính · **Cần:** iPhone + Threads + Safari. Dùng link STAGING; không dùng icon production.

**Đã biết:** Chưa thử máy thật đầy đủ

1. Mở https://nham-practice-web-staging.up.railway.app/ trong Safari. Ghi bậc Nước Rút và PB của cả ba mode; chưa có thì ghi “—”.
2. Ghi các ván đang thấy trong lịch sử, nếu có màn hiển thị được. Không thấy số ván thì ghi “không xác minh được”, không suy ra từ PB.
3. Ghi model máy, iOS trong Cài đặt → Cài đặt chung → Giới thiệu, phiên bản Safari/Chrome và Threads. Ghi ngôn ngữ game và ngôn ngữ máy riêng.

**Pass khi:**

- [ ] Có bản ghi/ảnh trước khi test. PB là “kỷ lục tốt nhất”, không phải điểm ván cuối.
- [ ] Không xóa cookie hoặc lịch sử Safari để bắt đầu lại. Dùng hồ sơ trình duyệt QA riêng nếu cần trạng thái mới.

**Gửi lại:** Ảnh Home và ghi bậc/PB/số ván có thể xác minh.

### A2 · Threads: chơi ván solo đầu tiên

**Nhóm:** Luồng chính · **Cần:** Link phải đang ở trình duyệt bên trong Threads: có chữ Threads và nút ⋯, không phải thanh Safari.

**Đã biết:** Đã pass iPhone 13 Pro Max / iOS 26.5 / Threads UA 450.0.0.31.61 ngày 02/11

1. Mở mới link staging từ Threads; chưa bấm mở ngoài app.
2. Chơi một ván solo đến màn kết quả, tạo ít nhất một đáp án đúng. Ghi PB sau ván.
3. Đợi lưu kết quả và hiệu ứng kỷ lục/bậc kết thúc.

**Pass khi:**

- [ ] Khi đang chơi không có bảng chuyển Safari hay thêm icon.
- [ ] Sau ván solo đầu mới hiện “Chơi trên Safari để giữ kỷ lục {PB}”. Có hai lợi ích giữ kỷ lục/bậc và chơi mượt hơn.
- [ ] Bảng không chồng lên hiệu ứng kỷ lục/67. Trong Threads không có thẻ “Lưu ra màn hình chính”.

**Gửi lại:** Quay từ vài giây cuối ván đến lúc bảng xuất hiện; chụp PB và bảng.

### A3 · Threads → Safari: mang và gộp tiến độ

**Nhóm:** Luồng chính · **Cần:** Tiếp ngay A2, trong vòng 15 phút. Giữ game nguồn trong Threads.

**Đã biết:** Đã pass PB/bậc trên iPhone; Huy bấm menu ngoài app trực tiếp

1. Bấm ⋯ của Threads → mục mở trình duyệt ngoài. Trên máy dùng tiếng Anh đã thấy “Open in external browser”. Chụp menu để đối chiếu tên thật.
2. Đợi Safari mở. Ghi bậc/PB/số ván thấy được và so với cả Threads lẫn Safari trước đó.
3. Nếu đã có link kèm tham số như link/arrival, dùng lại link test đó và ghi xem có vào đúng nơi mong đợi không. Không gửi nguyên URL có mã khôi phục vào báo lỗi.

**Pass khi:**

- [ ] PB lấy kết quả tốt hơn: Nước Rút thời gian nhỏ hơn; hai mode điểm lấy điểm cao hơn. Bậc không giảm. PB của mode khác không biến mất.
- [ ] Có thông báo đã chuyển khi chuyển thành công; câu phụ “Chơi tiếp ở đây nhé.” Không mời thêm icon ngay lúc vừa chuyển.
- [ ] Nguồn Threads vẫn còn dữ liệu. Nếu không chuyển được phải có thông báo, không lặng lẽ bắt đầu trắng.

**Gửi lại:** Video mở menu → Safari; ảnh Home trước/sau. Ví dụ đã thử: blitz14 →29, giữ sprint2:35.40 và bậc1.

### A4 · Safari: bảng mời sau hai ván tại đây

**Nhóm:** Luồng chính · **Cần:** Cần hồ sơ Safari chưa cài icon, chưa bấm ✕ ở thẻ Home, chưa từ chối hai lần. Máy QA cũ có thể không đủ điều kiện.

**Đã biết:** C3/C4 đã quan sát trên iPhone; cần lặp lại bằng hồ sơ sạch để kiểm đếm chính xác

1. Sau A3, chơi ván solo thứ nhất ở Safari. Ván vừa chơi trong Threads không được tính là ván Safari.
2. Chơi ván solo thứ hai ở Safari, đợi lưu và hết hiệu ứng.
3. Quan sát thẻ Home trước khi thêm icon: dưới tên game, trên các mode.

**Pass khi:**

- [ ] Ván Safari đầu không hiện bảng mời thêm icon; sau ván thứ hai mới đủ điều kiện. Nếu bị một bảng khác chiếm, ghi rõ rồi thử ván kế tiếp.
- [ ] Bảng có “Lưu Nhẩm Nhanh ra màn hình chính”, icon, nút xem cách thêm và “Để sau”.
- [ ] Thẻ Home có nút vàng “Thêm” và ✕; không che chế độ chơi. Nếu máy đã cài/đã ẩn thì việc không thấy thẻ là đúng, đánh dấu “Không áp dụng”.

**Gửi lại:** Video kết quả ván 1 và 2; ảnh thẻ Home. Đánh dấu không áp dụng nếu hồ sơ đã cài icon.

### A5 · Chuẩn bị mã và thêm icon

**Nhóm:** Luồng chính · **Cần:** Safari thường, không dùng tab riêng tư. Có thể vào Tài khoản → Thêm vào màn hình chính nếu thẻ Home đã ẩn.

**Đã biết:** Đã pass Safari26.5: dùng tải lại một lần; chỉ bỏ start_url đã từng thất bại

1. Bấm Thêm / Xem cách thêm, hoặc mở từ Tài khoản. Đợi “Đang chuẩn bị kỷ lục…” chuyển sang “Đã hiểu, làm ngay”.
2. Trên Safari, trang được tải lại đúng một lần, về Home và tự mở lại hướng dẫn. Không tự refresh giữa bước này.
3. Với Safari26, bước 1 phải có cả hình nút Chia sẻ ở giữa và hình ⋯. Bấm “Đã hiểu, làm ngay”, rồi làm theo nhãn chỉ nút.
4. Mở Chia sẻ → kéo xuống chọn Add to Home Screen/Thêm vào màn hình chính → Thêm. Nếu có “View More”, mở danh sách đầy đủ trước. Giữ “Open as Web App” bật nếu máy có mục này.
5. Đặt tên dễ phân biệt như “NN QA 03-11 A”. Không mở nhầm các icon QA cũ.

**Pass khi:**

- [ ] Nút chính khóa lúc chuẩn bị. Safari không tải lại lặp; PB/bậc vẫn nguyên. Android không được tải lại theo cơ chế này.
- [ ] Hướng dẫn đủ hai bước, có hình tô vàng. Safari16–25 dùng hình Share giữa thanh; Safari≥26 dùng kiểu chung hai hình.
- [ ] C6 ở mép dưới trên Safari, tự ẩn sau20giây hoặc khi mở Share/chạm game. Icon thêm ra là hình hai phím ×/+ của game.

**Gửi lại:** Quay liền từ bấm Thêm trong game đến khi icon được tạo; chụp C5/C6 và menu Share.

### A6 · Mở icon: kỷ lục còn nguyên

**Nhóm:** Luồng chính · **Cần:** Mở đúng icon mới ở A5.

**Đã biết:** QA3/QA4/QA5 đã pass PB/bậc; số ván lịch sử trên UI còn thiếu

1. Mở icon lần đầu. Ghi lại bậc, PB ba mode và số ván có thể đối chiếu.
2. So với Safari ngay trước lúc tạo icon; kiểm tra cả mode không vừa chơi.
3. Bấm Home ra ngoài rồi mở lại đúng icon lần hai. Quay lại Safari nguồn để kiểm tra dữ liệu vẫn còn.

**Pass khi:**

- [ ] Lần đầu có thẻ xanh “Chào lại! Kỷ lục {PB} vẫn còn”; chưa có PB thì “Chào lại!”. Không có thanh địa chỉ Safari.
- [ ] PB tốt nhất và bậc giữ đúng; không hiện thẻ/bảng mời thêm icon trong bản icon.
- [ ] Lần mở thứ hai C8 ẩn, PB vẫn còn. Safari nguồn không bị xóa.

**Gửi lại:** Video lần mở icon đầu; ảnh trước/sau và lần mở thứ hai.

### A7 · Đổi VI/EN và kiểm tra chữ trên máy nhỏ

**Nhóm:** Luồng chính · **Cần:** Lặp ở Safari và icon; máy tính nếu có kiểm 375×812 và1280×900.

**Đã biết:** Đã có ảnh375/1280 VI/EN và fixture reduced; OS reduced trên máy thật còn cần thử

1. Vào Tài khoản → Ngôn ngữ/Language, lần lượt chọn VI và EN.
2. Đọc lại Home, hướng dẫn thêm icon, C8 và form đăng nhập; xoay màn hình nếu thường dùng.
3. Bật Giảm chuyển động trong cài đặt trợ năng rồi mở C6; ghi lại cài đặt để tự khôi phục sau test.

**Pass khi:**

- [ ] Chữ không tràn ngang hoặc che nút; nhấn được mọi nút. Tên người chơi không bị dịch.
- [ ] Khi giảm chuyển động, nhãn C6 không nhấp nháy liên tục.
- [ ] EN của thẻ Home tại375px hiện có câu phụ xuống3dòng; đây là điểm chờ duyệt copy, không tự coi mọi xuống dòng là lỗi.

**Gửi lại:** Ảnh VI/EN các chỗ khó đọc, ghi cỡ màn hình và trạng thái giảm chuyển động.

### B1 · Chơi thêm sau khi chuẩn bị mã, rồi mới cài

**Nhóm:** Dữ liệu & nhắc lại · **Cần:** Hồ sơ khách Safari đã có PB; dùng icon QA mới cho ca này.

**Đã biết:** Unit/HTTP đã thử; ca máy thật với PB mới còn thiếu

1. Ghi PB/bậc. Mở hướng dẫn để chuẩn bị mã thành công, rồi đóng hướng dẫn, chưa thêm icon.
2. Chơi thêm một ván đến kết quả; cố cải thiện PB hoặc tạo PB ở mode chưa có. Ghi số mới, đợi lưu.
3. Không mở lại C5 để tạo mã khác. Dùng Share của Safari để thêm icon từ trang hiện tại, đặt tên riêng rồi mở.

**Pass khi:**

- [ ] Icon nhận bản chụp mới sau ván, không chỉ bản trước khi chuẩn bị mã.
- [ ] PB/bậc nguồn không bị xóa; nếu không tạo PB mới thì chỉ xác nhận dữ liệu không giảm, chưa chứng minh refresh.

**Gửi lại:** PB/bậc/số ván trước chuẩn bị, sau chơi thêm và trong icon.

### B2 · Hai mã/icon chưa dùng không vô hiệu nhau

**Nhóm:** Dữ liệu & nhắc lại · **Cần:** Safari khách; tạo hai icon QA A/B và chưa mở icon nào.

**Đã biết:** Unit/HTTP đã pass; cần máy thật với hai mã còn chưa dùng

1. Chuẩn bị và thêm icon A, chưa mở.
2. Quay Safari → Tài khoản → Thêm vào màn hình chính; chuẩn bị mã mới và thêm icon B, chưa mở.
3. Mở A rồi B; ghi PB/bậc từng icon.

**Pass khi:**

- [ ] Tạo B không làm A hết hiệu lực. Hai icon đều nhận dữ liệu, không tự đăng nhập tài khoản.
- [ ] Nếu không làm được do iOS gộp icon, ghi “bị chặn bởi thiết bị”, không xóa icon đang dùng.

**Gửi lại:** Tên icon A/B và ảnh kết quả từng icon.

### B3 · Để mã chờ rồi mở

**Nhóm:** Dữ liệu & nhắc lại · **Cần:** Tạo một icon QA nhưng chưa mở; ghi giờ tạo.

**Đã biết:** Đã pass iPhone với mã chờ2giờ54phút; chưa chứng minh đủ30ngày bằng máy thật

1. Đợi hơn15phút (có thể để qua ngày, trong30ngày), không mở icon trước.
2. Mở icon lần đầu và đối chiếu PB/bậc. Không đổi giờ máy để giả hết hạn.

**Pass khi:**

- [ ] Mã homescreen không hết sau15phút như mã Threads. Trong30ngày, mã chưa dùng vẫn có thể nhận dữ liệu.

**Gửi lại:** Giờ tạo/giờ mở và PB/bậc trước/sau.

### B4 · C5 khi mất mạng và hồi mạng

**Nhóm:** Dữ liệu & nhắc lại · **Cần:** Trang staging đã tải; làm tại Home/Tài khoản, không trong ván đang chơi.

**Đã biết:** Unit/client và ảnh fixture có; cần máy thật

1. Ngắt mạng rồi mở mục Thêm vào màn hình chính.
2. Quan sát loading và lỗi trong khoảng5giây. Không thêm icon bằng menu Safari khi game chưa chuẩn bị xong.
3. Bật mạng lại và đợi tự thử; nếu còn lỗi, bấm Thử lại.

**Pass khi:**

- [ ] Nút chính khóa khi loading/lỗi. Có câu chưa chuẩn bị được và nút Thử lại; không có nút “Vẫn thêm”.
- [ ] Khi mạng lại, thử tự động; thành công mới bật nút tiếp tục và chỉ tải lại một lần ở Safari.

**Gửi lại:** Video ngắt mạng → lỗi → hồi mạng. Ghi loại mạng và thời gian.

### B5 · Hai lần Để sau ở bảng chuyển Safari

**Nhóm:** Dữ liệu & nhắc lại · **Cần:** Dùng hồ sơ Threads QA; chưa chọn Để sau hai lần trước đây.

**Đã biết:** Unit đã pass; chưa thử đủ chuỗi trên máy thật

1. Mở game mới trong Threads, chơi solo đầu rồi bấm Để sau ở bảng Safari.
2. Đóng/mở lại link và lặp một lần nữa.
3. Ở lần mở thứ ba, chơi solo đầu và quan sát.

**Pass khi:**

- [ ] Sau hai lần Để sau, không tự mở bảng lớn nữa; còn nút/chip vàng để chủ động chuyển.
- [ ] Không nhầm với C3 thêm icon: hai bảng có quy tắc khác nhau.

**Gửi lại:** Ba lượt riêng, ghi lần mở và ảnh bảng/chip.

### B6 · Hai lần Để sau ở bảng thêm icon

**Nhóm:** Dữ liệu & nhắc lại · **Cần:** Cần hồ sơ Safari/Chrome chưa cài, chưa bấm ✕; làm trước ca cài icon hoặc dùng hồ sơ QA khác.

**Đã biết:** Unit đã pass; cần chuỗi máy thật

1. Đủ hai ván solo trên trình duyệt; khi C3 hiện bấm Để sau.
2. Mở lại trang, chơi solo tiếp đến khi C3 hiện rồi bấm Để sau lần hai.
3. Mở lại và chơi tiếp; kiểm tra Home.

**Pass khi:**

- [ ] Từ lần thứ ba không tự hiện C3; thẻ Home vẫn còn nếu chưa cài/chưa bấm ✕.
- [ ] Không cần chơi lại đúng hai ván ở mỗi lần mở: số ván trên trình duyệt được lưu cộng dồn.

**Gửi lại:** Ghi hai lần từ chối và ảnh Home lần tiếp.

### B7 · Ẩn thẻ Home và lối vào từ Tài khoản

**Nhóm:** Dữ liệu & nhắc lại · **Cần:** Hồ sơ QA chưa cài; thực hiện sau khi thử C3 vì ✕ là ẩn lâu dài trên hồ sơ này.

**Đã biết:** Lối vào Tài khoản đã dùng thành công trên iPhone có icon

1. Bấm ✕ ở thẻ “Lưu ra màn hình chính”. Tải lại, chơi solo tiếp.
2. Vào Tài khoản → Thêm vào màn hình chính.

**Pass khi:**

- [ ] Thẻ không trở lại và C3 không tự mời nữa.
- [ ] Mục Tài khoản vẫn luôn có và mở hướng dẫn được.

**Gửi lại:** Ảnh sau tải lại và mục Tài khoản.

### B8 · Icon báo lỗi phải có đường đi tiếp

**Nhóm:** Dữ liệu & nhắc lại · **Cần:** Dùng một icon QA cũ đã báo lỗi, hoặc nhờ Codex chuẩn bị mã lỗi; không xóa dữ liệu nguồn.

**Đã biết:** Lỗi bản cũ có video; bản hiện hành có unit/fixture, cần ca lỗi có kiểm soát trên máy thật

1. Mở icon lỗi, đọc đủ tiêu đề, hai bước thêm lại và nút Chơi tiếp.
2. Quay Safari xác nhận PB vẫn còn; dùng Tài khoản → Thêm vào màn hình chính để tạo icon mới.
3. Không xóa icon đang dùng có dữ liệu riêng chưa đối chiếu. Chỉ xóa icon QA được xác nhận bỏ được.

**Pass khi:**

- [ ] Hiện “Chưa mang được kỷ lục sang icon”, không im lặng cho hồ sơ trắng.
- [ ] Có hướng dẫn thêm lại icon; người từng có tài khoản thấy thêm Đăng nhập.
- [ ] Chơi tiếp dùng được, nhưng không được ghi ca khôi phục là pass.

**Gửi lại:** Ảnh lỗi đầy đủ, PB nguồn và kết quả icon mới.

### C1 · Threads tự mở Chrome

**Nhóm:** Android · **Cần:** Điện thoại Android có Chrome; mở link staging trong Threads, chưa thêm ac=1 vào link.

**Đã biết:** Chưa có thiết bị Android để kiểm

1. Chạm link và quan sát ngay khi vào.
2. Ghi Chrome có tự mở hay không; nếu mở, kiểm tra không lặp qua lại Threads/Chrome.
3. Trong Chrome chơi hai ván solo đến kết quả.

**Pass khi:**

- [ ] Khi được Android cho phép, tự chuyển Chrome ngay, không chờ xong ván. Không tạo vòng lặp.
- [ ] C3 chỉ đủ điều kiện sau hai ván ở Chrome, không hiện ngay lúc chuyển.

**Gửi lại:** Video từ chạm link; phiên bản Android/Chrome/Threads.

### C2 · Android khi không tự chuyển được

**Nhóm:** Android · **Cần:** Nếu C1 bị trình duyệt chặn. Nếu không gặp, đánh dấu Không áp dụng, không cố phá cài đặt máy.

**Đã biết:** Chưa thử máy thật

1. Ở lại trình duyệt trong app, chơi một ván solo đến kết quả.
2. Dùng bảng hướng dẫn để mở Chrome; so sánh PB nguồn/đích.

**Pass khi:**

- [ ] Có bảng Chrome sau ván đầu, không bỏ rơi người chơi.
- [ ] PB/bậc gộp không giảm và không lặp tự chuyển.

**Gửi lại:** Video trường hợp bị chặn và dữ liệu trước/sau.

### C3 · Chrome cài và mở icon

**Nhóm:** Android · **Cần:** Chrome thường; thử cả trường hợp có hộp cài và không có nếu máy cho phép.

**Đã biết:** Chưa thử máy thật; ảnh Android hiện có là fixture

1. Bấm Thêm trong game. Có hộp cài thì dùng hộp của Chrome; không có thì theo hướng dẫn ⋮ → thêm/cài.
2. Ghi tên mục menu thật; tạo icon QA rồi mở.
3. Thử hủy hộp cài một lần trước lượt cài thành công, nếu có.

**Pass khi:**

- [ ] Chỉ đánh dấu đã cài khi chấp nhận/cài xong, không phải lúc vừa mở hộp.
- [ ] Icon giữ PB/bậc; không hiện bảng/thẻ mời cài trong icon. Android không tải lại trang theo cơ chế Safari.

**Gửi lại:** Ảnh menu ⋮, hộp cài, video mở icon và PB trước/sau.

### D1 · Form mặc định và bàn phím tiếng Việt

**Nhóm:** Đăng nhập & khôi phục · **Cần:** Tài khoản QA riêng và một email Huy kiểm tra được; không ghi mật khẩu vào báo cáo.

**Đã biết:** Browser/unit đã thử; IME/autofill máy thật còn thiếu

1. Trên hồ sơ chưa từng đăng nhập, mở Tài khoản: kiểm tra vào Tạo tài khoản.
2. Gõ tên hiển thị “Nguyễn Đặng Huy” bằng Telex/VNI chậm rồi nhanh; sửa giữa chữ. Không cần bấm đăng ký ngay.
3. Hoàn tất đăng ký với tên/email/mật khẩu bắt buộc; bỏ trống số điện thoại trong một lượt. Quan sát màn sau đăng ký.
4. Đăng xuất, mở lại Tài khoản: kiểm tra form Đăng nhập và tên cũ điền sẵn. Thử autofill mật khẩu iOS.

**Pass khi:**

- [ ] Chữ có dấu không nhảy/mất/lặp. Không yêu cầu đồng ý nhận góp ý trong form đăng ký.
- [ ] Đăng ký không cần phone vẫn được; lựa chọn nhận email góp ý nằm sau tạo tài khoản.
- [ ] Máy từng đăng nhập mở Đăng nhập và điền sẵn tên; autofill dùng được.

**Gửi lại:** Video gõ có dấu; ảnh form/màn sau đăng ký đã che email; không quay mật khẩu hiện rõ.

### D2 · Email trùng, validation và sai mật khẩu

**Nhóm:** Đăng nhập & khôi phục · **Cần:** Chỉ dùng email/tài khoản QA của Huy.

**Đã biết:** Unit/server/browser đã thử; cần máy thật

1. Tại đăng ký, nhập email của tài khoản QA đã có. Quan sát trước khi gửi rồi bấm gửi khi các trường hợp lệ.
2. Bấm Đăng nhập bằng email này: kiểm tra email được mang sang ô định danh.
3. Nhập sai mật khẩu hai lần. Thử nút Quên mật khẩu và đường sang Tạo tài khoản mới.
4. Thử một tên đăng nhập có dấu/khoảng trắng và email sai định dạng; rời ô rồi quan sát lỗi. Tên hiển thị đăng ký vẫn được có dấu.

**Pass khi:**

- [ ] Không báo email đã đăng ký ngay khi đang gõ; chỉ sau gửi.
- [ ] 401 giữ câu chung, không tách không có tài khoản và sai mật khẩu. Có lối ra quên mật khẩu/tạo mới.
- [ ] Lỗi định dạng sau blur/gửi; gõ chưa xong không bị giật ô. Nút Hiện/Ẩn hoạt động.

**Gửi lại:** Ảnh lỗi đã che định danh; ghi bước làm, không gửi mật khẩu.

### D3 · Email quên mật khẩu thực sự tới hộp thư

**Nhóm:** Đăng nhập & khôi phục · **Cần:** Tài khoản QA có email Huy mở được. Đây là gửi thư staging, không thử trên production.

**Đã biết:** Resend test Delivered đã có; chưa xác nhận hộp thư thật của Huy

1. Gửi yêu cầu quên mật khẩu. Ghi giờ gửi; kiểm tra Inbox/Spam/Quảng cáo.
2. Quan sát email che bớt và nút gửi lại đếm60giây. Mở link trong thư và tự đặt mật khẩu QA mới.
3. Đăng nhập bằng mật khẩu mới; mở lại link đã dùng một lần nữa.
4. Nếu không có thư, ghi sau bao lâu chưa nhận và thông báo game; không tự suy ra thư đã tới chỉ vì game báo thành công.

**Pass khi:**

- [ ] Thư reset tới được hộp thư thật. Link dùng được trong30phút và chỉ dùng một lần.
- [ ] Sau reset vẫn giữ PB/bậc tài khoản. Link dùng lại bị từ chối rõ.

**Gửi lại:** Giờ gửi/nhận, provider hộp thư và ảnh lỗi nếu có; không gửi link reset hay mã bí mật.

### D4 · Quên cả tên/email, Zalo và số khôi phục

**Nhóm:** Đăng nhập & khôi phục · **Cần:** Hồ sơ QA; dùng số liên hệ của Huy nếu thật sự gửi. Ghi note bắt đầu bằng “QA – không cần xử lý”.

**Đã biết:** Server/browser đã thử; sao chép máy thật còn thiếu

1. Mở Quên cả tên đăng nhập. Để trống tên gần đúng, nhập số liên hệ và note QA; gửi một yêu cầu.
2. Kiểm tra có mã yêu cầu và đường Chơi tiếp trong lúc chờ.
3. Bấm Sao chép số hỗ trợ, dán vào Ghi chú để kiểm tra; không cần gửi tin Zalo.
4. Nếu đăng ký có phone, thử phone không hợp lệ rồi số hợp lệ trên tài khoản QA khác nếu cần.

**Pass khi:**

- [ ] Không bắt buộc tên gần đúng; note nhập được. Có mã yêu cầu.
- [ ] Số hỗ trợ dán đúng 0868 637 997, ghi hỗ trợ24/7, không tự mở zalo://.
- [ ] Phone khôi phục không bắt buộc; nếu nhập sai thì báo lỗi/khóa gửi.

**Gửi lại:** Mã yêu cầu QA, ảnh đã che số riêng; kết quả dán số hỗ trợ.

### D5 · Người đã đăng nhập Safari mở icon mới

**Nhóm:** Đăng nhập & khôi phục · **Cần:** Tài khoản QA đã đồng bộ; tạo icon mới riêng cho ca này, không tái dùng icon đã có session.

**Đã biết:** R6 unit/HTTP + fixture đã thử; máy thật còn thiếu

1. Đăng nhập Safari, ghi tên và PB/bậc tài khoản; đợi đồng bộ.
2. Tài khoản → Thêm vào màn hình chính → tạo icon QA mới rồi mở.
3. Kiểm tra form điền sẵn tên. Tự đăng nhập vào icon; quan sát C8 và PB/bậc. Thử “Để sau, chơi khách” ở một lượt riêng nếu cần.

**Pass khi:**

- [ ] Icon không tự đăng nhập hoặc mang phiên Safari sang. Hiện “Đăng nhập để mở kỷ lục của bạn”, tên điền sẵn.
- [ ] Có Để sau, chơi khách. Đăng nhập thành công mới tải dữ liệu tài khoản/hiện C8 thành công.
- [ ] Không báo C8 lỗi chỉ vì cần đăng nhập lại.

**Gửi lại:** Video bước mở icon trước đăng nhập và kết quả sau đăng nhập; che mật khẩu.

### D6 · Lời mời lưu kỷ lục vào tài khoản

**Nhóm:** Đăng nhập & khôi phục · **Cần:** Khách chưa đăng nhập, ở icon hoặc Safari đã cài để tránh C3 tranh cùng lúc. Chưa nhận lời mời tài khoản hôm nay.

**Đã biết:** Unit/browser đã thử; chuỗi điều kiện trên máy thật còn cần kiểm

1. Chơi ít nhất hai ván solo trên hồ sơ này; cố lập kỷ lục mới ở ván thứ hai hoặc sau đó.
2. Đợi lưu kết quả và hết hiệu ứng; quan sát lời mời tạo tài khoản. Bấm Để sau rồi lập thêm kỷ lục mới trong cùng ngày.
3. Trong Threads, quan sát ván solo đầu: bảng Safari phải được ưu tiên, không chồng thêm lời mời tài khoản.

**Pass khi:**

- [ ] Lời mời tài khoản chỉ đủ điều kiện từ ván solo thứ hai và khi có PB mới; không che hiệu ứng/lưu kết quả.
- [ ] Nội dung có PB và các ván đã chơi, nút Tạo tài khoản và Để sau; tối đa một lần mỗi ngày trên hồ sơ này.
- [ ] Bấm Tạo tài khoản mở đúng form đăng ký; nếu bảng Safari được ưu tiên thì không chồng hai bảng.

**Gửi lại:** Video kết quả/PB mới, lời mời và lần tiếp theo cùng ngày; ghi đã nhận lời mời trong ngày chưa.

### E1 · Mã hết hạn/dùng lại và server khởi động lại

**Nhóm:** Cần Codex hỗ trợ · **Cần:** Không tự đổi giờ máy, restart backend hay xóa storage để ép ca lỗi.

**Đã biết:** Đã kiểm unit/HTTP; cần fixture riêng cho máy thật

1. Gửi Codex mã ca cần thử: mã hết hạn; mã đã dùng ở nơi khác; tạo mã rồi restart staging; xóa local của hồ sơ QA đã được sao lưu.
2. Codex chuẩn bị fixture riêng. Huy chỉ mở link/icon được bàn giao và ghi PB/bậc/số ván trước–sau.

**Pass khi:**

- [ ] Mã hết hạn/đã dùng không được cấp lại quyền khôi phục. Có C8 lỗi và lối thêm lại.
- [ ] Mã homescreen hợp lệ sống qua restart; dữ liệu nguồn không bị xóa.
- [ ] Không khẳng định giữ dữ liệu chỉ nằm local nếu chưa từng có snapshot hợp lệ.

**Gửi lại:** Mỗi ca một bộ trước/sau; không chia sẻ nguyên URL mã.

### E2 · Dữ liệu quá1,2MB và refresh snapshot lỗi

**Nhóm:** Cần Codex hỗ trợ · **Cần:** Không chơi hàng trăm ván hoặc thêm dữ liệu giả vào hồ sơ thật để ép vượt giới hạn.

**Đã biết:** Unit/client và ảnh fixture đã có; máy thật chưa thử

1. Nhờ Codex cấp hồ sơ QA quá giới hạn và trạng thái refresh lỗi có kiểm soát.
2. Quan sát C5 overflow, đường đăng nhập; với refresh sau ván, kiểm tra không có popup lỗi và snapshot cũ còn dùng được.

**Pass khi:**

- [ ] Overflow có thông báo và Đăng nhập, không có Thử lại/Vẫn thêm.
- [ ] Refresh sau ván lỗi không quấy rầy; giữ snapshot cũ, thử lại ở ván sau và có event phục vụ kiểm tra.

**Gửi lại:** Ảnh trạng thái và dữ liệu trước/sau; Codex đối chiếu event.

### E3 · Mail hỏng và tracking

**Nhóm:** Cần Codex hỗ trợ · **Cần:** Không tắt key mail hoặc thay cấu hình staging đang dùng để tự gây lỗi.

**Đã biết:** Unit/server đã kiểm; thao tác hạ tầng do Codex làm riêng

1. Nhờ Codex dựng tình huống mail_unavailable trên fixture; gửi thử hai địa chỉ QA có/không có tài khoản.
2. Nhờ Codex đối chiếu escape_flow/homescreen_flow/auth_flow với giờ Huy vừa test.

**Pass khi:**

- [ ] Khi mail hỏng chung, cùng trả503/mail_unavailable, không lộ email có tài khoản. Có thông báo lỗi phía game và lối khôi phục thủ công.
- [ ] Tracking phân biệt browser/standalone và các bước phễu; không chứa password/email/số người chơi gõ.

**Gửi lại:** Mã ca, giờ VN, màn hình lỗi; không cần Huy đọc database/log.

## Cách báo lỗi ngắn

Ví dụ: “A6 Fail · iPhone13ProMax/iOS26.5/Threads450… · 03/11 10:15VN. Safari blitz29/sprint2:35.40/bậc1; icon blitz—/sprint—/bậc1. Video đính kèm.”

Nếu không chuyển được: giữ nguồn Safari/Threads, lưu ảnh lỗi, dùng lối Thêm lại từ Tài khoản. Không tiếp tục test đè lên icon có dữ liệu cần giữ.

## Tài liệu đối chiếu

- [Trạng thái triển khai](../IMPLEMENTATION_STATUS.md)
- [Ảnh QA: máy thật và fixture được tách riêng](../qa/GALLERY.md)
- [Copy VI/EN chờ duyệt](../EN_COPY.md)
- [Spec UI/UX](../UX_SPEC.md)

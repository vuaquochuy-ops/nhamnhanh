# Mockup Đấu xếp hạng 1v1 (Draft, chờ Huy duyệt)

15/11/2026, bản 3. Theo [thiết kế](../../docs/product/ranked-versus-draft.md). [prototype.html](prototype.html) là HTML tương tác độc lập, chưa sửa code app. Trang xem: https://claude.ai/artifact/MsGpBG6TDLTHdL9d58TXcT (riêng tư, Huy chia sẻ qua menu Share nếu cần).

Bảng bên phải chọn **thiết bị** (iPhone 15, iPhone SE, Web · máy tính), **màn**, giai đoạn xếp lớp, kết quả trận, khách/tài khoản.

## 7 màn

1. **Cùng bạn** (sáng, như app): thẻ **Đấu trường** nền đêm đứng trên cùng (Huy chốt đặt trên ô mã phòng), nút “Vào đấu trường”. Ô mã phòng ngay dưới, hai thẻ tạo phòng nút trắng.
2. **Đấu trường** (mới, theo yêu cầu Huy “có phần riêng, vibe như Ngôi đền”): nền đêm xanh, vàng, chữ có chân; cảnh đấu trường La Mã có đèn chiếu, huy chương của mình lớn ở giữa, tên bậc, điểm, hạng. Bên dưới: thanh tới bậc kế, thành tích (trận, thắng, tỉ lệ, chuỗi), 5 trận gần nhất, dãy bậc cuộn ngang, top 3. Nút vàng **Tìm trận** ghim đáy.
3. **Tìm trận:** vòng tỏa vàng quanh huy chương, đồng hồ, 3 dòng luật (có dòng đề theo bậc), Hủy. Không hiện số người đang tìm.
4. **Tìm thấy:** hai huy chương lớn trượt vào, VS chữ có chân, điểm + bậc, “Thắng +11 · Thua −10 · Đề bậc THPT”, đếm ngược 3 giây.
5. **Trong trận:** giữ nguyên màn vs6 sáng, chỉ thêm huy chương nhỏ cạnh tên.
6. **Kết quả** (nền đêm): headline chữ có chân, điểm chạy, thanh tới bậc kế, dấu Lên lớp/Xuống lớp, màn lộ bậc khi xong xếp lớp; khách có thẻ mời tạo tài khoản. Nút Tìm trận tiếp, Về đấu trường.
7. **Ngôi đền · tab Đấu trường:** top 50 nền đêm như Ngôi đền thật, dòng của mình ghim cuối; khách thấy “Lên bảng”.

## Huy chương (bản 3)

Huy góp ý bản 2 “vẫn khá xấu”. Bản 3 đổi hẳn sang kiểu **huy chương**:
- Viền kim loại có ánh (đồng → bạc → vàng → bạch kim → vàng), lòng men màu có độ sâu, vệt sáng.
- Biểu tượng riêng mỗi nhóm: bút chì (Tiểu học), ê-ke (THCS), sách mở (THPT), mũ cử nhân (Đại học), nguyệt quế + sao (Học hàm), vương miện gắn đá (Thiên tài).
- Hình viền đổi theo nhóm: tròn → lục giác → bát giác → khiên → hoa hồng răng cưa. Học hàm có 1–3 sao trên đỉnh và quầng sáng; Thiên tài có tia sáng xoay, sao lấp lánh trong lòng men.
- Số lớp/học vị trên tấm bảng nhỏ chữ có chân ở đáy. Cỡ nhỏ (dưới 46px: trong trận, bảng) chỉ hiện số/chữ trên lòng men.
- Bỏ dải “1V1” vì huy chương chỉ xuất hiện trong khu Đấu trường, không lẫn danh hiệu chơi đơn.
- Hoạt ảnh dùng SVG (không dùng CSS transform trên phần tử SVG vì từng mất hình), tắt khi người dùng chọn giảm chuyển động.

## Web điện thoại (Safari, trình duyệt trong Threads/Zalo…)

Theo code hiện hành (`src/screens/MenuScreen.tsx` ở `4c97068`), web điện thoại không có thanh tab như app: trang chủ có hàng nút trên (tài khoản, “Bảng xếp hạng”, bàn phím), danh sách “Chơi một mình”, rồi mục “Đấu cùng bạn bè” với hai thẻ xanh đậm Đấu 1v1, Đua nhóm.
- Lối vào: thẻ **Đấu trường** đứng đầu mục “Đấu cùng bạn bè”, trên thẻ Đấu 1v1 (cùng tinh thần “đặt trên” Huy đã chốt cho app).
- Bảng: nút “Bảng xếp hạng” trên trang chủ mở bảng, có tab Đấu trường.
- Các màn trong khu Đấu trường giống app; nút quay lại ghi “← Trang chủ”; không có thanh tab dưới.

## Bản web máy tính

Thanh điều hướng trên cùng: Chơi, Cùng bạn, **Đấu trường**, Ngôi đền. Sảnh và bảng chia hai cột; tìm trận, tìm thấy, kết quả một cột giữa (tối đa 520px); trong trận gõ bằng bàn phím, không có bàn phím số trên màn.

## Bản 3.1 (15/11)

Xếp lớp còn 3 trận (Huy chốt): “Đang xếp lớp 1/3”, kết quả “2/3 · còn 1 trận”, màn lộ bậc “2 thắng / 1 thua”; bảng chỉ cần chơi từ 5 trận. Tên ví dụ đổi sang kiểu người thật (tuananh_09, minhkhoi.ng, Bảo Ngọc, linhh2k8…), bỏ các tên chơi chữ.

## Bản 4 (15/11)

Huy góp ý: huy hiệu vẫn chưa ổn, muốn mỗi lớp một kiểu; cần nút xem danh sách bậc và lịch sử đấu; màn kết quả phải thiết kế lại.

- **18 huy chương riêng:** mỗi bậc khác nhau đồng thời ở biểu tượng, màu men, chất kim loại và trang trí. Biểu tượng (bộ Lucide, giấy phép ISC, có bản React Native): Lớp 1 bút chì, 2 bảng, 3 thước, 4 khối hình, 5 sao, 6 ê-ke, 7 com-pa, 8 số pi, 9 máy tính, 10 sách, 11 bình thí nghiệm, 12 nguyên tử, Cử nhân mũ, Thạc sĩ cuộn bằng, Tiến sĩ bút lông, Phó giáo sư bóng đèn, Giáo sư học viện, Thiên tài bộ não. Kim loại: gỗ → đồng → đồng đỏ → bạc → thép → vàng → bạch kim → vàng hồng. Trang trí tăng dần: ruy băng (Lớp 3+), cánh (từ Lớp 8, to dần), sao, nguyệt quế (Học hàm), vương miện + tia sáng (Thiên tài). Hình viền: tròn, răng cưa, lục giác, bát giác, khiên, hoa hồng, sao nổ.
- **Màn Các bậc:** vào bằng bấm huy chương, “Các bậc ›”, thẻ “Tới Lớp 12” hoặc dãy bậc ở sảnh. Huy chương lớn ở trên đổi theo bậc đang chọn; danh sách 18 bậc từ cao xuống thấp, có điểm cần đạt và trạng thái (đã qua, bạn đang ở đây, còn bao nhiêu điểm, top 10). Web: hai cột.
- **Màn Lịch sử đấu:** vào bằng “Lịch sử ›” ở sảnh hoặc nút Lịch sử ở kết quả. Biểu đồ điểm 15 trận có vạch mốc bậc; danh sách theo ngày: thắng/thua, huy chương + tên đối thủ, tỉ số, thời lượng, giờ, điểm cộng/trừ và điểm sau trận; trận xếp lớp có nhãn. Chỉ trận Đấu trường.
- **Kết quả làm lại:** chữ THẮNG / THUA / LÊN LỚP! lớn có tia sáng, câu cà khịa ngay dưới; thẻ đối đầu (huy chương, tên, tỉ số, thời gian, combo, câu phạt gửi/nhận, độ chính xác); thẻ điểm (huy chương lật khi lên lớp, điểm chạy, chip +/−, nhãn tạm tính, thanh giữa huy chương hiện tại và huy chương kế tiếp, chuỗi thắng, hạng); nút Tìm trận tiếp + Thách lại / Lịch sử / Đấu trường.

## Bản 4.1 (15/11): màn kết quả

Huy góp ý dòng “còn 57 điểm lên Lớp 12” rối, muốn nhìn thanh là hiểu; và cần phân tích trận, các câu đã sai.
- **Thanh tới bậc kế:** hai đầu là huy chương + tên + mốc điểm (Lớp 11 · 1530 → Lớp 12 · 1600), ghim điểm hiện tại phía trên thanh, phần vừa được tô xanh (thua thì gạch đỏ phần vừa mất), “còn 57” nằm ngay trong khoảng còn thiếu.
- **Diễn biến:** biểu đồ số câu đã xong của hai bên theo thời gian, vạch Đích ở trên, chấm đỏ lúc nhận câu phạt, một câu tóm tắt (“Bạn vượt lên từ giây 41…”).
- **Câu cần xem lại:** từng câu sai/bỏ qua: đề = đáp án đúng, bạn nhập gì (gạch đỏ), thời gian, dạng câu, nút Luyện; cuối có “Luyện các dạng vừa sai”.
- Sửa ví dụ cho đúng vùng đệm 15 điểm: “Thua” 1545 → 1535 vẫn Lớp 11; “Xuống lớp” 1520 → 1510 (thấp hơn mốc 1530 quá 15 điểm) mới về Lớp 10.

## Bản 4.2 (15/11): màn kết quả

Huy góp ý thanh vẫn lộn xộn, không cần diễn biến; muốn tổng kết trận và toàn bộ câu đã làm chia câu sai, câu chậm.
- **Thanh gọn:** huy chương bậc hiện tại — thanh — huy chương bậc kế; phần vừa được sáng hơn; “còn 57” mờ trong thanh. Bỏ ghim số, bỏ nhãn mốc điểm hai đầu (huy chương có số lớp).
- **Bỏ biểu đồ diễn biến.**
- **Tổng kết trận:** bảng so sánh hai bên: câu đúng, câu sai, bỏ qua, trung bình mỗi câu, combo cao nhất, câu phạt gửi đi; bên hơn sáng chữ.
- **Các câu đã làm:** nút lọc Sai (gồm bỏ qua) · Chậm · Tất cả; mỗi câu: số thứ tự, đề = đáp án, mình nhập gì, thời gian (chậm tô cam, ghi “thường 2,9s”), dạng câu, nút Luyện; cuối có “Luyện các dạng vừa sai và chậm”.

## Bản 5 (15/11): 6 giao diện theo nhóm bậc

Theo yêu cầu Huy “mỗi mức rank giao diện khác nhau một chút”. Bảng bên phải có mục **Bậc của tôi (đổi giao diện)**: Lớp 3, Lớp 7, Lớp 11, Thạc sĩ, Giáo sư, Thiên tài. Đổi bậc thì sảnh, tìm trận, tìm thấy, kết quả, lịch sử và thẻ Đấu trường ở lối vào đổi theo; số điểm, hạng, dãy bậc, lịch sử cũng đổi cho khớp.
- Tiểu học: bình minh xanh ngọc, mặt trời, đấu trường đá vàng một tầng.
- THCS: đêm xanh dương, cờ xanh.
- THPT: đêm tím, cờ tím, đèn lồng nhấp nháy.
- Đại học: hàng cột trắng, cờ xanh viền vàng.
- Học hàm: đỏ nhung, viền vàng, hai ngọn đuốc cháy.
- Thiên tài: trời sao dày, cực quang chuyển động.
- Mỗi bậc thêm quầng sáng màu huy chương sau huy chương lớn; tia sáng ở chữ THẮNG/LÊN LỚP theo màu bậc.
- Màn Các bậc: bấm từng bậc thì cả màn đổi sang giao diện của bậc đó.
- Lên lớp sang nhóm mới (vd. chọn Lớp 11 → kết quả “Lên lớp” thành Lớp 12 cùng nhóm; chọn Thạc sĩ → lên Tiến sĩ đổi nhóm): kết quả bắt đầu ở giao diện cũ rồi chuyển dần sang giao diện mới.
- Không áp ở màn đang chơi và bảng Ngôi đền.

## Bản 6 (15/11): mỗi bậc một cảnh, dời mốc

Huy: mỗi bậc phải khác (Lớp 12 khác Lớp 11); người chơi trung bình vào Lớp 10 mà Lớp 10 đã đẹp thì hết thú vị.
- **Dời mốc:** trung bình (1500) giờ ở Lớp 7. Mốc: Lớp 2 1200, Lớp 6 1420, Lớp 7 1470, Lớp 10 1610, Lớp 12 1690, Cử nhân 1740, Giáo sư 1970, Thiên tài 2050 + top 10 (bảng đầy đủ trong thiết kế §4).
- **Mỗi bậc một cảnh** (mục “Bậc của tôi” có 11 bậc mẫu; màn Các bậc xem được cả 18): Lớp 1 bãi đất, hàng rào gỗ · Lớp 2 + tường đá · Lớp 3 vòm thấp · Lớp 4 + cờ nhỏ · Lớp 5 + dây cờ, mặt trời lớn · Lớp 6 đêm, một tầng vòm · Lớp 7 + sao, 2 cờ · Lớp 8 + tầng hai · Lớp 9 + trăng, 4 cờ · Lớp 10 đêm tím · Lớp 11 + đèn lồng · Lớp 12 + pháo hoa · Cử nhân hàng cột, viền vàng · Thạc sĩ + đèn chiếu đôi, cờ vàng · Tiến sĩ đỏ nhung, 2 đuốc · Phó giáo sư + thảm đỏ, 4 đuốc · Giáo sư + tượng vàng, bụi vàng · Thiên tài cực quang, chòm sao.
- Màn Các bậc: cảnh của bậc đang chọn hiện sau huy chương lớn.

## Bản 7 (15/11): 3 kiểu nền để so

Huy chốt mốc + phân phối, nhưng thấy cảnh vẽ từng bậc rối. Bảng bên phải có mục **Kiểu nền khu Đấu trường**:
- **A · Ánh sáng (đề xuất):** nền trơn theo màu nhóm; quầng sáng màu huy chương to và sáng dần theo bậc; hoa văn rất mờ lặp lại đúng hình viền huy chương của bậc; từ Lớp 6 thêm một vòng sáng, từ Cử nhân vòng thứ hai, từ Tiến sĩ tia sáng tĩnh, Thiên tài sao + tia sáng xoay chậm. Mỗi bậc khác nhau ở màu, hoa văn và độ sáng; không có đồ vật vẽ thêm.
- **B · Bục vinh danh:** nền và bóng đấu trường giống nhau mọi bậc; chỉ bục dưới huy chương đổi chất liệu theo huy chương và từ 1 lên 3 bậc thềm (Tiểu học 1, THCS–THPT 2, từ Cử nhân 3), Học hàm/Thiên tài có viền vàng.
- **C · Cảnh vẽ:** bản 6, giữ để so.

## Bản 8 (15/11): cảnh vẽ, mỗi lớp khác rõ

Huy chọn kiểu C (cảnh vẽ) nhưng muốn khác biệt rõ hơn (Lớp 10–11–12 trông giống nhau) và thấy Lớp 7 như bị lỗi (dãy vòm treo lơ lửng). Đã sửa:
- **Mỗi lớp một bầu trời** theo vòng ngày đêm, đổi cả màu trời: sáng → trưa → chiều vàng → hoàng hôn → chạng vạng → đêm → hoàng hôn tím cam (Lớp 10) → đêm hổ phách (11) → trời hồng (12) → xanh hoàng gia → nửa đêm → đỏ nhung → rượu vang → sảnh vàng → vũ trụ.
- **Một chi tiết lớn đặc trưng** mỗi lớp: diều, chim, mặt trời trưa, mây lớn, mặt trời vàng, hoàng hôn, trăng khuyết, trăng, trăng tròn, sao băng, đèn trời, pháo hoa, mũ tốt nghiệp tung lên, đèn rọi quét, đuốc, thảm đỏ, mưa vàng + tượng, cực quang + hành tinh.
- **Công trình luôn chạm đất** và lớn dần: hàng rào → tường đá → vòm thấp → một tầng → hai tầng (+ cờ dài) → hai dãy cột có mái → sảnh rèm đỏ → đấu trường lơ lửng giữa vũ trụ.
- Bỏ bộ chọn kiểu nền A/B.

## Bản 8.1 (15/11): làm mịn toàn bộ

Huy thấy Thiên tài bản 8 xấu, muốn giữ kiểu cũ và làm mịn toàn bộ trước khi xem lại.
- **Thiên tài** về kiểu cũ: đấu trường hai tầng viền vàng dưới trời sao dày, cực quang hai dải chuyển động, chòm sao, đèn chiếu đôi (bỏ đấu trường lơ lửng và hành tinh).
- **Làm mịn cảnh:** nhìn qua vòm thấy màu chân trời; mây mềm hơn; diều gọn (bỏ dây kéo xuống đất); tia nắng mảnh hơn; rèm đỏ mảnh, có dây vàng buộc; cảnh ban ngày có lớp tối phía dưới để chữ tên lớp dễ đọc.
- **Rà các màn:** nhãn “Đề bậc …” ở màn tìm thấy theo bậc trung bình của trận (trước ghi cứng THPT); biểu đồ lịch sử chỉ còn vạch mốc bậc hiện tại và bậc kế (trước dày đặc nhãn).
- Đã xem lại: sảnh Lớp 2 / Tiến sĩ / Thiên tài, lối vào, tìm thấy, các bậc, kết quả lên lớp, lịch sử, bảng Ngôi đền; không lỗi console.

## Bản 9 (15/11)

Góp ý Huy: Lớp 4 như chỉ có cột, cờ bị lơ lửng; Lớp 7 xấu; Lớp 8 ổn; Lớp 10–12 không thích sáng choang, thích u tối; Cử nhân/Tiến sĩ/Giáo sư ổn nhưng muốn xem phương án một toà ở giữa; Thiên tài dùng hình tượng đỉnh Olympia.
- **Lớp 3–5:** hàng hiên mái ngói, ô vòm tối như bóng râm; cột cờ Lớp 4 cắm xuống mái hiên.
- **Lớp 6–7:** một tầng vòm kiểu Lớp 8 (ô vòm tối, có gờ), Lớp 7 thêm cờ. Ô vòm ban đêm tối lại ở mọi lớp.
- **Lớp 10–12:** trời tối (tím đêm, chàm, mận); khác nhau bằng sao băng / đèn trời / pháo hoa.
- **Đại học & Học hàm:** mục mới “Một toà ở giữa / Hai dãy hai bên”. Một toà: đền cột trắng có mái tam giác, huy chương đặt trước mặt đền; Học hàm 8 cột, lòng đền đỏ, viền vàng; Giáo sư toà vàng.
- **Thiên tài · đỉnh Olympia:** đền vàng lớn trên đỉnh núi phủ tuyết, huy chương đặt giữa đền, núi nhô khỏi biển mây trôi chậm, hào quang vàng sau đền, thỉnh thoảng loé tia chớp.
- Kiểm tra: cả 18 lớp và hai kiểu toà vẽ được, không lỗi console. Không chụp lại hết vì Huy đang thao tác trong khung xem trước.

## Bản 9.1 (15/11): Thiên tài vẽ lại

Huy thấy đỉnh Olympus bản 9 buồn cười và không giống. Vẽ lại: dãy núi đá lởm chởm phủ tuyết nhiều lớp xa gần (sườn tối/sáng), đỉnh cao nhất ở giữa sau huy chương với hào quang vàng và tia sáng mờ; biển mây hai lớp trôi chậm che chân núi (lớp trước tối để chữ dễ đọc); trời rạng đông chàm → hồng → vàng cam; cung điện nhỏ ánh vàng trên hai đỉnh bên. Bỏ ngôi đền lớn và tia chớp. Đã chụp kiểm tra sảnh Thiên tài. Sửa tiếp theo ảnh Huy: cung điện ngồi trên nền tuyết phẳng ở đỉnh (trước bị lơ lửng); nửa dưới chuyển màu mượt dưới biển mây, thêm lớp mây che chân (trước có các đường cắt ngang cứng).

## Bản 9.2 (15/11)

Huy thấy cung điện trên đỉnh vẫn buồn cười. Bỏ cung điện; thử cầu thang lên đỉnh nhưng bị huy chương và chữ che nên cũng bỏ. Cảnh Thiên tài còn: dãy núi tuyết nhiều lớp, biển mây trôi, trời rạng đông, hào quang vàng ở đỉnh giữa sau huy chương. Huy xác nhận các lớp khác đã ổn.

## Bản 10 (15/11): 4 phương án cảnh Thiên tài

Huy vẫn chưa ưng cảnh núi, muốn xem thêm lựa chọn. Mục mới **Cảnh Thiên tài** ở bảng bên phải (bấm là tự chuyển sang bậc Thiên tài):
- **Núi Olympus:** bản hiện tại (núi tuyết, biển mây, hào quang).
- **Tinh vân:** không gian sâu, tinh vân hồng tím xanh (dải màu chuyển dần, không dùng làm mờ), thiên hà xoáy rất chậm sau huy chương, sao lấp lánh.
- **Hào quang vàng:** nền tối trơn, hai vòng vàng + vòng hoa văn hình thoi quanh huy chương, tia sáng xoay chậm, bụi vàng bay lên.
- **Mái vòm đền thần:** bên trong sảnh đền mái vòm có ô trần, cột cẩm thạch hai bên theo phối cảnh, luồng sáng từ ô trời trên đỉnh vòm rọi xuống huy chương, sàn đá có quầng sáng.
- Kiểm tra: 3 cảnh mới vẽ được, không lỗi console. Chưa chụp kỹ từng cảnh vì Huy đang thao tác trong khung xem trước.

## Bản 10.1 (15/11)

Huy chọn giữ núi Olympus nhưng muốn có ngôi đền. Đỉnh bên phải đổi thành đỉnh bằng phủ tuyết; trên đó một ngôi đền cẩm thạch mái vàng 6 cột, hai bậc thềm, quầng sáng phía sau, lối mòn ngoằn ngoèo xuống biển mây. Mũ tuyết các đỉnh vẽ lại lởm chởm tự nhiên (trước là hình thoi trắng). Đã chụp kiểm tra sảnh Thiên tài.

## Bản 11 (15/11): bỏ đền trên đỉnh, 5 kiểu huy hiệu mới

Huy: bỏ đền trên đỉnh; huy hiệu kim loại có cánh “hơi Liên Quân”, không hợp vibe; muốn xem nhiều lựa chọn, thêm kiểu theo đồ dùng học tập.
- Núi Olympus về dạng không có đền, giữ mũ tuyết mới.
- Mục mới **Kiểu huy hiệu** (cả mockup và bộ 18 trong bảng đổi theo; mặc định Đồng xu Hy Lạp):
  - **Đồng xu Hy Lạp:** xu dập nổi biểu tượng của bậc, chữ số có chân; đồng (Tiểu học) → bạc (THCS) → vàng (THPT) → bạch kim (Đại học) → vàng có vòng đỏ (Học hàm); vòng hạt từ Lớp 6, nguyệt quế từ Cử nhân, 3 sao cho Thiên tài.
  - **Con dấu học bạ:** dấu tròn mép răng cưa trên nền giấy khen, chữ chạy vòng “NHẨM NHANH ★ ĐẤU TRƯỜNG”, “LỚP 7” ở giữa, số sao = thứ tự trong nhóm; mực xanh lá → xanh dương → tím → đỏ son → vàng.
  - **Đồ dùng học tập:** mỗi bậc một chất liệu: giấy ô li, giấy thủ công, bìa vở, gỗ bút chì, cục tẩy hai màu, thước nhựa, hộp bút nhôm, bảng đen khung gỗ, bìa sách giáo khoa, giấy thi khoanh đỏ “10”, ống nghiệm, giấy khen, bằng tốt nghiệp có dấu son, bìa da khâu chỉ, gỗ sồi gắn biển đồng, cẩm thạch, vàng thỏi, pha lê.
  - **Huy chương ruy băng:** huy chương tròn treo dải ruy băng hai màu kiểu giải học sinh giỏi; đồng → bạc → vàng.
  - **Phù hiệu tối giản:** tròn phẳng màu bậc, biểu tượng trắng, viên số nhỏ.
  - **Kim loại (bản cũ)** giữ để so.
- Kiểm tra: cả 5 kiểu vẽ đủ 18 bậc không lỗi; đã chụp xem đồng xu, con dấu, đồ dùng học tập, ruy băng, tối giản; sửa lỗi mặt pha lê bị đen.

## Bản 12 (15/11)

- **Chốt huy hiệu Con dấu học bạ** (mặc định trong mockup; mục Kiểu huy hiệu vẫn giữ để so).
- **Tiết chế cảnh** theo Huy: bỏ pháo hoa (Lớp 12 thay bằng cờ dài viền vàng + gờ vàng), bỏ đèn lồng (Lớp 11 thay bằng bốn ô vòm hắt ánh đèn ấm), bỏ đuốc ở Tiến sĩ và Phó giáo sư (Tiến sĩ có hai cờ đỏ viền vàng), bụi vàng Giáo sư còn 9 hạt, mờ và chậm. Nguyên tắc: chỉ dùng chi tiết hợp không khí trường lớp/cổ điển, không hiệu ứng lễ hội rực rỡ.
- Đã chụp kiểm tra Lớp 11, Lớp 12, Tiến sĩ.

## Bản 12.1 (15/11)

Huy thấy phần sàn dưới chữ trống. Thêm: ban đêm đá lát có đường phối cảnh, vòng răng cưa giữa sân như con dấu (màu theo bậc), gờ lan can đá sát mép dưới; ban ngày vạch vôi trắng như sân thể dục. Khung cảnh sảnh thấp hơn 22px (310 → 288). Đã chụp Lớp 4, Lớp 8, Cử nhân.

## Bản 12.2 (15/11)

Huy: bỏ bóng dưới huy hiệu; trang trí mặt sàn quá phức tạp, làm đơn giản. Đã bỏ bóng (mọi kiểu huy hiệu mới) và bỏ toàn bộ trang trí mặt sàn; thay vào đó khung cảnh sảnh ngắn lại cho vừa nội dung (iPhone 280px, iPhone SE 266px; đo nội dung 274px và 262px, không tràn).

## Bản 13 (16/11): web máy tính làm lại, soát chữ

Huy: bản web như giao diện điện thoại bẻ đôi; có chữ sai dấu, lỗi font.
- **Web máy tính** có bố cục riêng (khung nội dung tối đa 1100px):
  - Sảnh: tranh cảnh lớn bên trái (huy hiệu ở giữa), bên phải là tên bậc cỡ lớn, điểm và hạng, thanh tới bậc kế (huy hiệu hai đầu), nút Tìm trận / Các bậc / Lịch sử, 4 chỉ số. Dưới là 3 thẻ: Trận gần đây (có tên đối thủ), Top đấu trường, Luật đấu trường; cuối là dãy đủ 18 bậc.
  - Các bậc: tranh của bậc đang chọn bên trái (cố định khi cuộn), lưới huy hiệu theo nhóm bên phải.
  - Lịch sử: thẻ biểu đồ bên trái, bảng trận đầy đủ cột bên phải (kết quả, đối thủ, bậc, tỉ số, thời lượng, thời gian, điểm, sau trận).
  - Kết quả: chữ THẮNG/THUA ở trên, dưới chia hai cột (điểm + tổng kết | các câu đã làm).
  - Bảng xếp hạng: bảng có cột bậc, điểm, trận, tỉ lệ thắng; dòng của mình tô nền; bên phải thẻ của mình + nút vào đấu trường.
  - Cùng bạn: hai cột (thẻ Đấu trường | mã phòng và tạo phòng).
- **Font:** chữ có chân đổi sang **Lora** (Google Fonts, đủ dấu tiếng Việt). Font cũ (Iowan/Palatino) làm chữ “Ư” mất râu, ví dụ “ĐẤU TRƯỜNG”. Khi làm app thật cần nhúng Lora hoặc một font có chân khác hỗ trợ đầy đủ tiếng Việt.
- **Soát chữ:** gom toàn bộ chữ của 9 màn × điện thoại/web điện thoại × đã xếp lớp/đang xếp lớp × tài khoản/khách × các kết quả để soát. Sửa: kết quả “Xong xếp lớp” không còn ghi “xuống lớp”; Lớp 1 không còn “Từ 0”; lịch sử ghi “Thắng/Thua” thay cho “T/B”; viết lại các câu “bậc lộ sau trận 3”, “điểm chạy nhiều”, “Người gần điểm … nhất”, “Đủ vài trận sẽ có biểu đồ”; “huy chương” → “huy hiệu”; thống nhất “Tỉ lệ”; thêm khoảng cách trước nhãn “tạm tính”, “xếp lớp”.
- Kiểm tra trên khung 1680×1000: sảnh, các bậc, lịch sử, kết quả, bảng xếp hạng, cùng bạn; sửa bảng bị chữ mờ và ô bị xuống dòng.

## Bản 13.1 (16/11): web theo cấu trúc điện thoại

- Sảnh web: cảnh + huy hiệu nằm trên cùng, trải hết chiều ngang (cảnh tự vẽ thêm hai bên, phần giữa giữ nguyên như điện thoại). Tên bậc, điểm, "Các bậc ›" ngay dưới huy hiệu.
- Bên dưới: thẻ tới bậc kế + nút Tìm trận, 4 chỉ số, 3 thẻ (trận gần đây, top, luật), dãy 18 bậc.
- Các bậc trên web: tranh của bậc đang chọn trải ngang trên cùng, lưới huy hiệu bên dưới.
- Đã xem ở 1680px: Lớp 4 (ban ngày), Lớp 8, Tiến sĩ, Thiên tài (Olympus).

## Bản 14 (16/11): hiệu ứng kết quả kiểu đóng dấu

- Đầu màn kết quả là cảnh của bậc + huy hiệu, con dấu chữ đóng lên huy hiệu: THẮNG (đỏ, ấn xuống), THUA (xám xanh, hiện mờ, cảnh tối lại), LÊN LỚP, ĐÃ XẾP LỚP.
- Lên lớp / xếp lớp xong: màn riêng với cảnh bậc mới, huy hiệu cũ mờ đi, huy hiệu mới ấn xuống + vòng mực lan ra, tên bậc, mốc điểm, nút Tiếp tục.
- Bỏ chữ vàng to, tia sáng, pháo giấy. Web dùng cảnh trải ngang.
- Đã xem: thắng, thua, Lớp 8→9, Cử nhân→Thạc sĩ, xếp lớp xong (điện thoại); thắng, lên lớp (web 1680px). Không lỗi console.

## Bản 14.1 (16/11): xuống lớp

- Không có màn riêng (không phạt nặng). Đầu màn kết quả: huy hiệu cũ mờ và tụt xuống, huy hiệu bậc mới hiện ra, con dấu xám "XUỐNG LỚP", câu "Thêm N điểm là về lại Lớp X".
- Sửa lỗi mockup: trước đây chọn "Xuống lớp" không thực sự xuống vì không tính vùng đệm 15 điểm.
- Sửa lỗi mockup: ở Thiên tài, nút Lên lớp hiện cảnh từ Giáo sư lên Thiên tài ("Chạm 2050 điểm và vào top 10"), nút Xuống lớp hiện rơi về Giáo sư ("Thêm N điểm và vào top 10 là về lại Thiên tài"). Đã chạy thử Lên lớp / Xuống lớp / Thắng / Thua ở cả 11 bậc mẫu.

## Bản 14.2 (16/11): âm thanh màn kết quả

- Dùng lại 4 file âm thanh của game (`assets/sounds/` stamp, levelup, win, lose), nhúng thẳng vào mockup.
- Thắng: win → stamp lúc con dấu ấn. Thua: lose nhỏ → stamp nhẹ, trầm. Lên lớp / xếp lớp xong: win → stamp lúc huy hiệu mới ấn → levelup. Xuống lớp: lose nhỏ → stamp rất nhẹ, trầm hơn; không có levelup.
- Bật/tắt ở mục "Âm thanh (màn kết quả)". Đã kiểm tra lịch phát và cả 4 file tải được; chưa nghe trên loa thật trong phiên này.

## Bản 15 (16/11): đổi tên + thẻ vào gọn trên web điện thoại

- Cảnh Đại học/Học hàm chốt "Một toà ở giữa" (quyết định 17).
- "Đấu trường" → **Đấu hạng** ở mọi chữ người chơi thấy (thẻ, sảnh, nút, thanh tiêu đề, con dấu).
- Tab "Cùng bạn" → **Đối đầu** (app, web, nút quay lại). Web máy tính: thanh trên chỉ còn Chơi · Đối đầu · Ngôi đền.
- Trang chủ web điện thoại: Đấu hạng thành thẻ gọn cùng kiểu Đấu 1v1 / Đua nhóm, dưới tiêu đề "Đối đầu".

## Bản 15.1 (16/11): chờ trận ngắn hơn

- Không ai khác đang tìm → Máy sau 10–15 giây (màn chờ mockup mô phỏng trường hợp này). Có người nhưng chưa hợp điểm → 15–25 giây. Người thật vào giữa chừng được ghép trước (quyết định 20).

## Bản 16 (16/11): thẻ Phong độ

- Huy thấy dãy 4 con số (Trận, Thắng, Tỉ lệ thắng, Chuỗi thắng) ở sảnh quá chán. Dãy này **có từ mockup ban đầu**, không phải Codex làm sai; riêng ảnh Huy gửi còn mất nền thẻ, thanh tới bậc kế không có con dấu, nút Tìm trận đổi màu tím (khác mockup).
- Thay bằng thẻ Phong độ: vòng tỉ lệ thắng màu bậc, 10 trận gần nhất dạng ô T/B, câu chuỗi thắng, bậc + điểm cao nhất từng đạt. Web: ba phần trải ngang.
- Sửa lỗi bản 31: chú thích chèn vào dòng code làm hỏng toàn bộ script; bản 32 đã sửa, có kiểm cú pháp bằng node.

## Cần Huy quyết

- Khu Đấu trường dùng nền tối là ngoại lệ thứ hai (sau Ngôi đền) của quy tắc nền sáng.
- Tên mục “Đấu trường” (thẻ, sảnh, tab bảng) thay cho “Đấu xếp hạng”.
- Có thêm lối vào Đấu trường ở tab Chơi (Home) không. Mockup chưa đụng Home.

## Kiểm tra

Browser pane (file local): không lỗi console; đã xem bộ huy chương 18 bậc, sảnh Đấu trường trên iPhone 15 và trên Web. Các màn khác chưa chụp riêng ở bản 3; chưa xem trên máy thật.

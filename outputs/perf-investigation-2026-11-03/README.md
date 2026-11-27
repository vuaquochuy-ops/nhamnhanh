# Điều tra giật/lag trên iPhone · 03/11/2026

Trạng thái: **chỉ điều tra và đề xuất, chưa sửa code.**

Nguồn đối chiếu:
- Code production `cf375ab`.
- Ảnh máy Huy lúc 16:39 và 16:58.
- Đo nhẹ trên staging bằng Chrome mô phỏng điện thoại.

Chưa có trace trên iPhone thật, nên các nguyên nhân dưới đây là **suy ra từ code và hiện tượng**, cần đo máy thật để chốt.

## Huy báo

1. Mở hướng dẫn thêm icon thì màn hình giật và tải lại. Đã xử lý bằng H4, xem [GUIDE_V2_PROPOSAL](../homescreen-icon-2026-11-02/GUIDE_V2_PROPOSAL.md).
2. Màn kết quả giật lúc hiện ra.
3. Bấm link Threads vào ván thì đoạn chuẩn bị và đếm 3-2-1 giật.
4. Cuộn ở các màn không mượt, cảm giác khoảng 30 khung/giây.

## Nguyên nhân chung đáng kiểm trước: Chế độ nguồn điện thấp

Cả hai ảnh Huy gửi đều có **biểu tượng pin màu vàng** (pin 18% và 16%). Trên iPhone, pin vàng nghĩa là **Chế độ nguồn điện thấp đang bật**. Ở chế độ này:
- Safari và trình duyệt trong app giới hạn các hoạt ảnh do JavaScript điều khiển ở **khoảng 30 khung/giây**.
- Màn 120Hz (iPhone 13 Pro Max) bị hạ xuống 60Hz, nên cuộn kém mượt hơn bình thường.

Điều này khớp với cảm giác "kiểu 30fps" và làm nặng thêm mục 2, 3. **Việc đầu tiên:** Huy tắt chế độ này (hoặc sạc trên 80%) rồi thử lại cùng luồng để tách phần do máy và phần do game.

Dù vậy, code vẫn có các điểm làm giật thật, kể cả khi pin đầy. Chi tiết ở các mục dưới.

## Mục 2 · Màn kết quả giật

**K1 · Phần tử chèn muộn làm cả màn nhảy xuống.** Màn kết quả vẽ xong rồi mới chèn thêm khối, đẩy nút "Chơi lại" xuống:
- Nút vàng "Chơi trên Safari" xuất hiện sau khi lưu xong + 0,9 giây, hoặc + 3,9 giây nếu có hiệu ứng.
- Thẻ góp ý xuất hiện sau 4,5 giây.
- Dòng "Lên danh hiệu / Lên bậc" có thể đổi sau khi server trả về.

Ảnh 16:39 cho thấy cả hai khối nằm ngay trên nút Chơi lại, đúng chỗ bị đẩy. Đây là nguyên nhân giật dễ thấy nhất, vì nó làm bố cục nhảy chứ không chỉ chậm khung hình.

**K2 · Việc nặng chạy đúng lúc hiệu ứng đang diễn.** Trong 1–4 giây đầu, cùng lúc với con dấu kỷ lục và pháo giấy:
- Lưu ván lên server.
- Làm mới snapshot màn hình chính ở Safari (`refreshHomescreenSnapshot`): đọc toàn bộ lịch sử khách trong bộ nhớ máy, `JSON.stringify` + đo kích thước tới 1,2 MB, rồi gửi lên. Việc này chạy sau **mỗi ván**.
- Trong app: tạo mã chuyển Safari (`prepareEscape`), cũng đọc và gửi toàn bộ snapshot. Việc này chạy **mỗi ván** và lặp lại mỗi 10 phút.
- Tải bảng xếp hạng bậc, kiểm điều kiện khảo sát A và khảo sát quay lại.

Người chơi càng lâu, lịch sử càng dài, nên càng giật.

**K3 · Hoạt ảnh chạy bằng JavaScript.** Con dấu "Kỷ lục", hiệu ứng bậc và đếm ngược dùng `Animated.spring` của React Native. Trên web, kiểu hoạt ảnh này tính từng khung bằng JavaScript trên luồng chính (code có 53 chỗ dùng `Animated`). Luồng chính bận (K2) là hoạt ảnh khựng ngay. Riêng hiệu ứng 67 đã dùng Web Animations chạy trên lớp đồ họa, nên không bị.

**K4 · Hai bộ hẹn giờ 150 ms và một bộ đo 700 ms chạy suốt lúc ở màn kết quả.** Popup chuyển Safari và popup màn hình chính kiểm mỗi 150 ms. Thẻ góp ý gọi `measureInWindow` mỗi 700 ms, việc này buộc trình duyệt tính lại bố cục. Mỗi lần đều nhỏ, nhưng cộng vào lúc cuộn.

## Mục 3 · Vào ván từ link Threads

Trình tự hiện tại khi bấm link:
1. Trang trống màu xanh xám.
2. Tải JS. Bản production nén brotli khoảng **700 KB**, giải nén ra **khoảng 5 MB**. iPhone phải đọc và biên dịch hết 5 MB này trước khi vẽ gì.
3. Màn "Đang chuẩn bị…" của `BrowserEscapeGate`. Riêng Android trong app còn chờ tạo mã chuyển Chrome.
4. Màn "Đang chuẩn bị…" của `HomescreenGate`.
5. Màn chờ vào ván. Màn này **luôn ghi "Nước Rút"**, kể cả khi link là Cháy Não (chữ cố định trong `App.tsx`), kèm "Đang mở màn chơi…".
6. Hỏi server `start` (tối đa 2,5 giây), đọc kỷ lục, lịch sử.
7. Màn chơi và đếm 3-2-1.

**V1 · Bốn lần đổi màn trước khi chơi.** Mỗi lần đổi là một lần chớp. Màn 5 còn có thể đổi chữ từ "Nước Rút" sang chế độ khác.

**V2 · Đếm ngược chạy đúng lúc app còn đang khởi động.** Trong 3 nhịp đếm (650 ms mỗi nhịp), luồng chính vẫn đang:
- Tải và giải mã **42 file âm thanh**.
- Khởi động nhạc.
- Chuẩn bị hiệu ứng 67: dựng DOM, gắn `ResizeObserver`, nạp âm.
- Nạp sẵn luyện tập, gửi tracking.

Số đếm phóng to bằng `Animated.spring` (K3) nên khựng.

**V3 · File JS có hash nhưng không được cache lâu.** Header production là `cache-control: public, max-age=0, must-revalidate`, nên mỗi lần mở lại trang đều phải hỏi server trước khi dùng bản đã tải.

## Mục 4 · Cuộn không mượt

- **Chế độ nguồn điện thấp** là nghi vấn chính (xem trên).
- Toàn trang để `body{overflow:hidden}`, việc cuộn diễn ra trong một khung con cao 100dvh. iOS vẫn cuộn quán tính được trong khung con, nhưng thanh địa chỉ không thu lại và trình duyệt trong app thường kém mượt hơn khi cuộn khung con. Chưa đổi kiến trúc khi chưa đo máy thật.
- Trên menu, DOM khá nhẹ (khoảng 124 phần tử, không có lớp `will-change` thừa, nền ô li là một lớp CSS duy nhất). Vì vậy menu ít khả năng tự gây giật.
- Ở màn kết quả, các bộ hẹn giờ K4 cộng thêm việc khi cuộn.

## Đề xuất (chưa làm)

**Bước 0 · Đo trước khi sửa.**
- Huy tắt Chế độ nguồn điện thấp rồi thử lại ba luồng, báo còn giật chỗ nào.
- Codex đo trên iPhone thật bằng Safari Web Inspector (Mac + cáp), tab Timelines, với chế độ nguồn điện thấp tắt và bật. Ba luồng: link Threads → đếm ngược, kết thúc ván → màn kết quả, cuộn menu và màn kết quả.
- Ghi số khung rớt và các tác vụ trên 50 ms. Đo lại sau mỗi bản sửa để so.

**Màn kết quả:**
- **R1 · Không để bố cục nhảy.** Các khối đến muộn (nút Safari, dòng góp ý theo G4) đặt **dưới** nút Chơi lại, hoặc giữ sẵn chỗ cố định ngay từ khi màn vẽ và chỉ hiện dần trong chỗ đó. Nút "Chơi trên Safari" vẽ ngay từ đầu thay vì chèn sau 0,9 giây.
- **R2 · Dời việc nặng ra sau hiệu ứng.**
  - Làm mới snapshot màn hình chính và tạo mã chuyển Safari chỉ chạy khi hiệu ứng đã xong và máy rảnh (`requestIdleCallback`, hoặc sau khoảng 4 giây).
  - Mã chuyển Safari chỉ tạo khi thật sự cần (popup sắp hiện hoặc người chơi bấm sao chép), không tạo mỗi ván.
  - Snapshot chỉ gửi khi dữ liệu có đổi so với lần gửi trước (so hash).
- **R3 · Hoạt ảnh chạy trên lớp đồ họa.** Con dấu kỷ lục, hiệu ứng bậc, đếm ngược chuyển từ `Animated.spring` sang CSS keyframes hoặc Web Animations, chỉ đổi `transform`/`opacity` như hiệu ứng 67. Như vậy hoạt ảnh không khựng khi luồng chính bận. Giữ nguyên hình, thời lượng, âm thanh và bản tĩnh cho người bật giảm chuyển động.
- **R4 · Bỏ các vòng kiểm định kỳ.** Popup chuyển Safari và popup màn hình chính nhận sự kiện (lưu xong, hiệu ứng xong) thay vì kiểm mỗi 150 ms. Thẻ góp ý dùng `IntersectionObserver` thay cho `measureInWindow` mỗi 700 ms.

**Vào ván từ link:**
- **E1 · Một màn chờ duy nhất.** Gộp hai màn "Đang chuẩn bị…" và màn vào ván thành một màn nền giấy có đúng tên chế độ từ link (sửa luôn lỗi luôn ghi "Nước Rút").
- **E2 · Chỉ đếm ngược khi app đã sẵn sàng.** Bắt đầu đếm khi server đã trả `start` và đã nạp xong âm "đếm" và "bắt đầu". 40 file âm còn lại nạp sau khi vào ván hoặc lúc máy rảnh. Chuẩn bị hiệu ứng 67 lúc máy rảnh, không chạy đúng lúc đếm.
- **E3 · Giảm kích thước JS lúc mở đầu.** Tách code (code-split) các phần không cần cho ván đầu: luyện tập, đua nhóm, 1v1, tài khoản, bảng xếp hạng. Mục tiêu là giảm phần iPhone phải biên dịch khi mở link. Codex đo kích thước từng phần trước khi tách.
- **E4 · Cache dài cho file có hash.** File JS có hash trong tên thì để `cache-control: public, max-age=31536000, immutable`. Riêng `index.html` vẫn để kiểm lại mỗi lần.

**Cuộn:**
- **S1** · Làm R4 trước, rồi đo lại.
- **S2** · Chỉ cân nhắc chuyển sang cuộn cả trang (bỏ `overflow:hidden` ở body) nếu đo máy thật vẫn thấy rớt khung khi chế độ nguồn điện thấp đã tắt. Thay đổi này ảnh hưởng bố cục toàn game và bàn phím trong ván, nên phải thử riêng.

## Thứ tự đề xuất

1. Bước 0 (đo, tắt chế độ nguồn điện thấp).
2. R1 + E1: thấy rõ ngay, ít rủi ro.
3. R2 + E2.
4. R3 + R4.
5. E3 + E4.
6. S2 chỉ khi còn cần.

Mỗi bước kiểm lại để không làm sai điểm, giờ chơi, lưu ván.

## Giới hạn của lần điều tra này

- Đo chỉ trên Chrome máy Mac mô phỏng điện thoại, máy mạnh nên không thấy tác vụ dài. Không đại diện cho iPhone hay trình duyệt trong Threads.
- Bundle production đo bằng curl lúc khoảng 17:10 VN: `index-d119381e…` nén br 701.187 byte.
- Không chơi ván nào trên production, không tạo dữ liệu thử.

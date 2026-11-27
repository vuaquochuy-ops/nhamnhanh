# Thử bàn phím A/B trên iPhone (bản "NN Test", 26/11/2026)

Bản thử cài thẳng từ Mac qua cáp, **app riêng tên "NN Test"**, nằm cạnh app Nhẩm Nhanh thật (app thật không bị đổi). Nối **server staging**, không lẫn số liệu người chơi thật. Không qua TestFlight/App Store.

Nguồn: nhánh `claude/keypad-feel-test-20261126` @`ef4ef9d` (từ `d322d2a`, bản 1.0.2 trên Store), checkout `work/keypad-test-20261126`. Chưa push.

**Đã cài 26/11:** build Release ký Apple Development (team FARB3T6LA6), bundle `com.nhamnhanh.app.keypadtest`, cài qua `devicectl` lên iPhone 13 Pro Max ("iphone") thành công. Mở tự động bị iOS từ chối vì máy đang khóa, nên **chưa xác nhận app chạy**; Huy tự mở. TypeScript app qua; chưa chạy test-all, chưa thử bản thử trên simulator.

## Có gì trong bản thử
- Thanh nhỏ ngay trên bàn phím mỗi ván: **[Phím A] [Phím B]** và dòng đếm **chạm · số · khe**, nút **↺** để đếm lại từ 0.
- Một trong hai là bàn phím hiện tại, một là bản sửa (phím lún ngay theo chính ngón chạm, nhiều phím lún cùng lúc, không giữ lún 130 ms). **App tự bốc ngẫu nhiên** A hay B là bản sửa, để Huy và bạn thử mà không bị ảnh hưởng.
- Đếm: **chạm** = số lần chạm trúng phím; **số** = số lần app nhận một phím; **khe** = chạm rơi vào khe giữa các phím (không ra số).

## Cách thử (khoảng 10 phút)
1. Mở **NN Test**. Lần đầu iPhone có thể báo "nhà phát triển không tin cậy": vào **Cài đặt → Cài đặt chung → Quản lý VPN & thiết bị** → chọn tài khoản nhà phát triển → **Tin cậy**.
2. Chơi **Nước Rút** (hoặc Cháy Não). Ở mỗi ván, chọn **Phím A**, chơi 2–3 ván gõ nhanh như bình thường. Rồi chọn **Phím B**, chơi 2–3 ván.
3. Ghi lại cảm giác: kiểu nào **mượt hơn**, kiểu nào **hay mất số**. Nhờ bạn thử tương tự, không nói trước kiểu nào là gì.
4. Mỗi lần thử, bấm **↺** rồi gõ, xem số **khe** có tăng không (nếu khe tăng nhiều → nguyên nhân là chạm rơi vào khe).
5. (Tùy chọn) Quay **slow-mo 240 fps** bằng máy khác khi gõ nhanh "12" với A, với B và trên web Safari; gửi Claude.

Gửi Claude: A hay B mượt hơn (Huy, bạn), số "khe" thấy được, video nếu có. Claude sẽ cho biết A/B là kiểu nào và đưa kết quả vào PROMPT 1.0.3.

## Gỡ bản thử
Nhấn giữ biểu tượng **NN Test** → Xóa app. Không ảnh hưởng app thật.

## Kết quả thử 26/11
- Huy: hai kiểu đều khá ổn, không hơn hẳn; **hơi nghiêng về B**.
- Đọc nhãn trên máy (chỉ khóa `keypadtest:*`): **A = bàn phím hiện tại, B = bản sửa** (phím lún theo chạm).
- Kết luận tạm: bản sửa không làm tệ đi và được chọn khi thử mù, nhưng **chưa xóa hết khoảng cách với web**. Phần còn lại nhiều khả năng ở đường chạm → JS → vẽ số; cần video slow-mo để đo.

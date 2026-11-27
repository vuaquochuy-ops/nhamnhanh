# Checklist setup trước khi chạy Mỹ (Draft, 24/11/2026)

Người làm: Huy, bằng tài khoản của Huy (Claude không nhập ngân hàng, thuế hay mật khẩu).
**Hướng dẫn từng màn hình + nguồn đã tra 24/11: [SETUP-GUIDE.md](SETUP-GUIDE.md)** (mục ghi [Đã kiểm]/[Chưa chắc]). Đọc kỹ màn hình khi điền, nhất là phần thuế.

## Ưu tiên 1: hôm nay (chậm nhất, chặn tiền)

- [x] **Câu hỏi kế toán (Huy không có kế toán; Claude tra nguồn 24/11, xem GUIDE mục A):**
  - (a) Cá nhân → Apple W-8BEN; AdMob không nộp form (không có US Activities). ✔
  - (b) Hiệp định Việt–Mỹ **chưa hiệu lực** (IRS). Apple có giữ 30% không: **chưa chắc**, kiểm ở kỳ thanh toán đầu.
  - (c) Thuế VN: dưới 1 tỷ/năm không chịu thuế (NĐ 141/2026). Thuế suất/nhóm ngành, nhận USD: **còn mở**, hỏi chi cục thuế + ngân hàng (không chặn setup).
- [x] **Apple:** ký Paid Applications Agreement (App Store Connect → Business → Agreements). → Đã ký 24/11, hiệu lực 24/11/2026–15/10/2027, → **Paid Apps Agreement = Active lúc 18:00 VN 24/11** (ngân hàng MB và 2 form thuế đều Active).
- [x] **AdMob (phương án chính cho 1.0.3 vì MAX không nhận mới):** tạo tài khoản, gắn app, tạo 2 vị trí quảng cáo (xen kẽ, thưởng). → Huy xong 26/11: app iOS đã thêm, 2 đơn vị quảng cáo đã tạo, mã ghi ở notes. **Chưa xác minh app-ads.txt** (file chưa đặt). Việc còn lại: gửi mã cho Codex.
- [x] Cho Claude biết tài khoản Apple Developer đứng tên **cá nhân hay công ty**. → **Cá nhân (Individual)**, Huy xác nhận 24/11.

## Ưu tiên 2: làm ngay (đã có câu trả lời ở GUIDE mục A)

- [x] **Apple:** ngân hàng. → Huy nhập 24/11 17:52: MB Bank (đuôi 7997), Vietnam, tiền ngân hàng VND, royalty USD, trạng thái *Processing* (Apple xác minh). Đã **Active** 18:00 VN 24/11.
- [x] **Apple:** điền form thuế Mỹ **W-8BEN** (tài khoản cá nhân), bỏ trống Part II. → Huy nộp 24/11, bảng Tax Forms hiện W-8BEN + Certificate of Foreign Status đều *Active*.
- [x] **Apple:** đăng ký Small Business Program (phí 15% thay vì 30%). → Huy gửi 24/11 17:58, Apple báo "Thank you for your submission", sẽ email kết quả. **Chưa được duyệt**, chờ email.
- [ ] **AdMob:** hồ sơ thanh toán (Individual, wire USD) và thông tin thuế Mỹ (chọn không có US Activities). Hạn ngày 20 hằng tháng.

## Ưu tiên 3: trước khi gửi Apple duyệt bản 1.0.3 (mỗi việc vài giờ)

- [ ] **Apple:** tạo gói mua trong app "Bỏ quảng cáo" (mua một lần): đặt giá, tên tiếng Anh, ảnh cho người duyệt.
- [ ] **Apple:** Pricing and Availability → thêm Mỹ (và Canada nếu muốn).
- [ ] **Apple:** trang App Store tiếng Anh (ảnh, mô tả, từ khóa).
- [ ] **Apple:** cập nhật nhãn quyền riêng tư (App Privacy) và câu hỏi độ tuổi. Không chọn Kids.
- [ ] **Web:** cập nhật trang chính sách quyền riêng tư nhamnhanh.com, thêm phần quảng cáo.
- [ ] **Web:** đặt file app-ads.txt ở gốc nhamnhanh.com (Claude làm sau khi Huy duyệt), và điền nhamnhanh.com vào ô website trên App Store.
- [~] **AdMob:** chặn quảng cáo cờ bạc và hẹn hò: Huy báo đã chặn 26/11 (chưa xem ảnh xác nhận). "Hướng tới trẻ em = Không": chưa làm/chưa thấy mục trong bảng điều khiển; phần lớn do code app đặt (Codex, bản 1.0.3).

## Điểm còn chặn (cập nhật 24/11)

- **AppLovin MAX: không nhận publisher mới.** Huy đăng ký 24/11, AppLovin trả email: "currently not accepting new publisher accounts... we'll notify you via email". Chọn mạng quảng cáo cho bản 1.0.3: dùng AdMob (hoặc LevelPlay, chưa tra); nếu AppLovin mở lại thì cân nhắc MAX ở bản sau.

- Hợp đồng Paid Apps **Active** (18:00 VN 24/11). Không còn chặn phía hợp đồng/ngân hàng/thuế Apple.
- Small Business Program: đã gửi, chờ email duyệt của Apple. Mức 15% chỉ áp dụng 15 ngày sau khi hết tháng tài chính được duyệt.
- Thông báo đỏ EU/DSA trader trên trang Business: chưa làm, không chặn bán ở Mỹ.
- Apple giữ 30% hay không: chưa có nguồn chính thức.
- Thuế VN (nhóm ngành, thuế suất, nhận USD cá nhân): cần hỏi chi cục thuế + ngân hàng.
- app-ads.txt + liên kết store AdMob: chờ bật bán Mỹ và Huy duyệt đẩy web.

## Ưu tiên 4: song song, không chặn

- [ ] Tài khoản mạng xã hội Mỹ: Threads, X, TikTok, Reels.

## Ưu tiên 5: trước khi chạy quảng cáo trả tiền

- [ ] Apple Search Ads.
- [ ] Meta Business Manager và/hoặc TikTok Ads Manager (thẻ thanh toán Huy tự nhập).
- [ ] Chốt kênh sớm nếu cần gắn bộ code đo lượt cài của Meta/TikTok vào bản 1.0.3.
- [ ] Huy duyệt ngân sách test.
- [ ] Chốt có làm Android / Google Play không.

## Không làm

- Không bật quảng cáo hay mua trong app ở Việt Nam cho đến khi rõ giấy phép.

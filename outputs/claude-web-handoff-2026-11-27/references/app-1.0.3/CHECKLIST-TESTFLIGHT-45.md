# QA TestFlight 1.0.3 (45) — Huy thử trên iPhone

Bản thử nối **staging** (dữ liệu ghi vào staging), quảng cáo **thử** của Google, mua gói **miễn phí** (TestFlight). Đánh dấu ✅/❌, chụp màn hình chỗ ❌ gửi Claude.

---

## Phần A — Cửa hàng Việt Nam (giữ iPhone như hiện tại)

Chuẩn bị: iPhone tiếng Việt (hoặc vùng Việt Nam), tài khoản Apple VN, múi giờ tự động. Xóa app Nhẩm Nhanh cũ (nếu muốn thử như người mới), cài **1.0.3 (45)** từ TestFlight.

- [ ] A1. Tên dưới icon: **Nhẩm Nhanh**.
- [ ] A2. Mở app: tiếng Việt ngay từ màn đầu.
- [ ] A3. Chơi 6 ván, tắt hẳn app (vuốt lên khỏi đa nhiệm), mở lại: **không** hộp ATT, **không** nút "Bỏ quảng cáo" cạnh bánh răng.
- [ ] A4. Chơi tiếp vài ván, bấm Chơi lại: **không bao giờ** có quảng cáo.
- [ ] A5. Bánh răng → Tài khoản: **không** có nhóm "QUẢNG CÁO".
- [ ] A6. Bàn phím: gõ nhanh hai ngón "12", "48", "70" ở Nước Rút: phím lún theo từng ngón, không mất số.
- [ ] A7. Đăng nhập tài khoản thật → thẻ tài khoản → "✎ Đổi tên": đổi được, BXH hiện tên mới; đổi lần 2 trong 7 ngày bị chặn ("Đổi lại được từ …").
- [ ] A8. Học Hành, Đấu hạng, 1v1, Đua nhóm, Luyện tập vẫn chạy như 1.0.2.

## Phần B — Người Mỹ (cần chuẩn bị)

Chuẩn bị:
1. Nhắn Claude **"sửa staging"** (thêm VN vào danh sách nước trên staging, vì tài khoản Apple của anh là VN). Production không đổi.
2. iPhone: Cài đặt → Cài đặt chung → **Ngôn ngữ & Vùng**: ngôn ngữ chính **English**, vùng **United States**.
3. Cài đặt chung → **Ngày & Giờ**: tắt "Đặt tự động", múi giờ **New York**.
4. AppsFlyer: đã đăng ký iPhone làm **máy thử** bằng IDFA (app "My Device ID by AppsFlyer").
5. **Xóa** app cũ, cài lại **1.0.3 (45)**.

Ngôn ngữ và tên:
- [ ] B1. Tên dưới icon: **Math Crunch**.
- [ ] B2. Mở lần đầu: tiếng Anh ngay, Home ghi **Math Crunch**, ô học theo lớp ghi **Math Bootcamp**.
- [ ] B3. Đi khắp: Home, chơi Sprint, màn kết quả, Ranked Duel, Friends, Temple, bánh răng → Account, Math Bootcamp: **không thấy chữ tiếng Việt có dấu** (trừ tên người chơi và chữ "Tiếng Việt" trong ô chọn ngôn ngữ). Thấy chữ Việt → chụp gửi.

Lần mở đầu:
- [ ] B4. Chơi 6 ván: **không** quảng cáo, **không** ATT, **không** nút "No ads".

Lần mở thứ hai (tắt hẳn app rồi mở lại):
- [ ] B5. Ở Home hiện hộp ATT, câu thứ hai: "Your choice only changes which ads you see. Math Crunch plays the same either way." → chọn **Allow**.
- [ ] B6. Cạnh bánh răng có nút **"No ads"** nền mực chữ trắng; nút Play không bị đẩy xuống.
- [ ] B7. Ván đầu của lần mở này: **không** quảng cáo.
- [ ] B8. Chơi thêm ≥3 ván và ≥3 phút, bấm **Play again**: hiện quảng cáo thử ("Test mode") → đóng → **ván mới đếm ngược ngay**, không quay lại màn kết quả.
- [ ] B9. Bấm **Home** / mở Temple / Account: **không** quảng cáo.
- [ ] B10. Ranked Duel, 1v1, Group Race, Practice, Math Bootcamp: **không bao giờ** có quảng cáo.

Gói Bỏ quảng cáo:
- [ ] B11. Bấm "No ads": bảng **Remove ads** có dòng 🥹, 3 dòng lợi ích, nút vàng **Remove ads · $4.99**, "Restore purchase".
- [ ] B12. Bấm mua → hộp Apple → hủy: quay lại bảng, không báo lỗi.
- [ ] B13. Mua thật (TestFlight miễn phí): hiện **Ads removed** + lời cảm ơn 🥹; nút "No ads" biến mất; chơi tiếp không còn quảng cáo.
- [ ] B14. Bánh răng → Account: nhóm **ADS** nằm ngay trên **SETTINGS**, ghi "Ads removed ✓".
- [ ] B15. Xóa app, cài lại, mở 2 lần, vào Account → ADS → **Restore purchase**: lấy lại "Ads removed".

AppsFlyer:
- [ ] B16. Vào AppsFlyer → onboarding "Implement the SDK" / test device: thấy **lượt cài** từ iPhone của anh (có thể chậm vài phút).
- [ ] B17. Sau 1 ván và 5 ván: thấy sự kiện `first_game_completed`, `game_5_completed`; sau khi mua: `af_purchase` $4.99.
- [ ] B18. Account → Privacy → tắt đo số → mở lại app: AppsFlyer không nhận sự kiện mới.

Thử xong: đổi iPhone về **tiếng Việt / vùng Việt Nam / múi giờ tự động**, nhắn Claude trả staging về như cũ.

## Phần C — Công tắc từ xa (Claude làm trên staging khi anh nhắn)

- [ ] C1. Claude tắt `ads.enabled` trên staging → anh tắt hẳn app, đợi ≥15 phút, mở lại: hết quảng cáo, hết nút "No ads"; người đã mua vẫn thấy "Ads removed".
- [ ] C2. Claude đổi sang mức **Vừa** (2 ván / 120 s / 90 s / 12 mỗi ngày): quảng cáo dày hơn, không cần cài bản mới.

## Ghi lại khi báo Claude
- Bước nào ❌, ảnh chụp, giờ thử.
- Máy: iPhone gì, iOS mấy.

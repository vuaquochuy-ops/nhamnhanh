# Claude QA vị trí và design C4 · 03/11/2026

Phạm vi: staging https://nham-practice-web-staging.up.railway.app/ (feature `3f00aa2` / staging `587cf55`, không đổi code). Built-in browser, viewport 375×812 giả lập Android Chrome (context `chrome-android`), khách mới. Đối chiếu [UX_SPEC](../../UX_SPEC.md) mục 5 và prototype `prototype/index.html` dòng 191–195. Chưa thử Safari iPhone thật trong lượt này.

## Vị trí
- Code `MenuScreen.tsx` đặt `HomescreenCard` ngay dưới tên game, trên "Chơi một mình", và bỏ `InstallHint` → **đúng spec**. Ảnh: [staging-home-c4-375-android.jpg](staging-home-c4-375-android.jpg).
- Màn Tài khoản/Đăng nhập có thêm nút "Thêm vào màn hình chính" ở cuối trang — đây là lối phụ theo R3 Huy duyệt 02/11, không thay thẻ Home. Ảnh: [staging-account-entry-375.jpg](staging-account-entry-375.jpg).
- Vì sao Huy thấy nó "nằm trong đăng nhập": iPhone QA của Huy đã bấm ✕ thẻ C4 trước đó → thẻ Home và bảng mời C3 bị ẩn vĩnh viễn trên Safari đó, chỉ còn lối ở Tài khoản; video 03/11 của Codex cũng đi đường Tài khoản ("Safari đã ẩn lời mời cài trước đó nên dùng mục Tài khoản"). Ảnh Home staging Codex gửi (`qa/staging-home-*`) chụp ở desktop (context `other`) nên **không có thẻ**; thẻ chỉ được chụp trong fixture rời, chưa có ảnh C4 trong màn Home thật.

## Lệch design so với spec/prototype
| # | Spec/prototype | Staging | Ảnh hưởng |
|---|---|---|---|
| D1 | "Thêm" là chip: chữ 12px, padding 5×10 (~26px cao) | Nút pill `minHeight:44`, padding ngang 12, chữ 13px | Nút to, nặng hơn thẻ |
| D2 | ✕ hiển thị 28×28; spec chỉ yêu cầu **vùng chạm** ≥44 | Ô ✕ hiển thị 44×44 | Chiếm chỗ chữ |
| D3 | "Lưu ra màn hình chính" một dòng, thẻ ~54px | Do D1+D2, chữ chỉ còn ~140px → xuống 2 dòng, thẻ 74px | Thẻ cao, trông khác prototype |
| D4 | Có khoảng cách với nhãn "Chơi một mình" | Khoảng cách đo được 0px, nhãn dính sát mép dưới thẻ | Bố cục chật |
| D5 | Tài khoản: "mục" Thêm vào màn hình chính | Nút secondary full-width, cùng cỡ nút "Đăng nhập" | Nổi ngang hành động đăng nhập; spec không quy định hình thức |

Hướng sửa đề xuất (chưa làm): chip theo prototype + `hitSlop` để giữ vùng chạm 44; ✕ hiển thị 28 + `hitSlop`; thêm margin dưới thẻ bằng khoảng cách section hiện có. D5 cần Huy chọn hình thức (dòng giống "Ngôn ngữ" hay giữ nút).

Ghi chú khác: mở C5 trên Android thêm `?hs=…&src=homescreen` vào URL bằng replaceState dù đóng sheet ngay; đúng cơ chế R1, chỉ ghi lại.

## Đã sửa D1–D4 · 03/11 14:47 VN (Huy duyệt "Sửa D1–D4")
- Feature `codex/homescreen-20261102` **74779ec** (từ 3f00aa2), chỉ `src/components/HomescreenInstall.tsx`: chip "Thêm" 12px/padding 5×10 theo prototype; ✕ hiển thị ~28px; cả hai giữ vùng chạm 44 bằng margin âm (react-native-web không hỗ trợ `hitSlop`); gap thẻ 10 như prototype; `marginBottom:20` bằng nhịp header→section.
- Staging `codex/practice-staging-20261022` **cd883e9** (merge 74779ec vào 587cf55), Railway tự build; bundle `index-44ebaad39c6dec5c5629c96116ad3b0e.js` lên 14:46:23 VN, có code mới; health staging ready+writable, error null.
- Kiểm thử: TS app PASS; `homescreenguidetest`, `homescreenclienttest` PASS. Fixture component thật 375 VI/EN, 320 VI: [VI](fixture-c4-fixed-375-vi.jpg), [EN](fixture-c4-fixed-375-en.jpg), [320](fixture-c4-fixed-320-vi.jpg). Staging 375 Android Chrome: thẻ 74→**56px**, tiêu đề 1 dòng, khoảng cách tới "Chơi một mình" 0→**20px**, vùng chạm Thêm 58×44 / ✕ 44×44; chạm mép ngoài chip vẫn mở C5. [Home](staging-home-c4-fixed-375-android.jpg), [C5](staging-c5-from-fixed-chip-375.jpg).
- Giới hạn: 320px VI tiêu đề còn xuống 2 dòng (spec chỉ yêu cầu 375). EN dài nay 2 dòng thay vì 3. Chưa thử Safari iPhone thật bản này; chưa bấm ✕ trên staging. D5 (nút ở Tài khoản) chưa đổi, chờ Huy chọn. Không production/main/native.

## D5 · Huy chốt 03/11: giữ nút to, thêm icon
- Huy: "Giữ nguyên dạng nút to thêm icon vào". Nút ở Tài khoản giữ đúng hình Button secondary (cao 56, viền 2, bo 14, chữ 18 đậm), thêm icon game 28×28 bo 7 bên trái chữ, cách 10.
- Feature **cd689d9**, staging **74dfa02**, bundle `index-b0f5c846e2100d5eae135c2228e24566.js` 14:53:26 VN, DB ready+writable. TS + 2 suite homescreen PASS. Staging 375 VI: icon hiện, bấm mở C5 Android đúng. [Ảnh](staging-account-entry-icon-375.jpg). EN dùng cùng key "Add to Home Screen" qua Text dịch tự động; chưa chụp EN.

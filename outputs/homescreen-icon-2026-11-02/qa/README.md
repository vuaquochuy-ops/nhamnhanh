# QA homescreen · 02/11/2026

- `iphone-reload.json`: quan sát máy thật iPhone13ProMax/iOS26.5, Safari26.5. QA3 và QA4 giữ sprint155400ms/blitz14/bậc1; QA4 mở lạiẩnC8. Historycount chưa đối chiếu. Không video luồng sửa.
- `reload-release.json`: staging587cf55/feature3f00aa2, byte-match bundle; không production.
- `staging-home-*.jpg`: Home thực của staging, browser375/1280 VI/EN. Hồ sơ QA browser khác hồ sơ iPhone.
- `fixture-*.jpg`: **fixture cục bộ dùng component thật**, RNweb/theme/i18n/Button/AuthPanel thật; giả lập môi trường, trạng thái homescreen và API/rememberedaccount. Không thay UA của staging, không gọi API, không chứng minh nativeShare/PWA/Android thật. `visual-fixture/build.cjs` tái tạo từ checkout được truyền làm arg; chạy HTTP localhost65491. Không đưa fixture vào release game.
- C5 generic/ios18/ios26/android; loading/network/overflow; C3 Safari/Android có-không prompt; C4; C8 success/error/noPB/R6; C6 reduced ở375/1280 VI/EN. C3 có icon thật từpublic. Ảnh C5 “ios26” là nhánh minh họa giữ để đối chiếu spec; UA≥26 thực tế chọn generic.
- `reduced-motion.json`: matchMedia reduce=true trong fixture, WebMotion thật, bộ đếm Element.animate vào DOM;8tổ hợp đều0. Chưa phải OS accessibility test trên máy thật.
- CopyEN C4 tại375: câu phụ xuống3dòng; giữ nguyên copy/13.5+12px theo spec, cần Huy duyệt chữ ngắn hơn nếu muốn thẻ gọn. Không tự đổi.
- Các hình CUA iPhone trước đây hiển thị trong chat; bắt đầu lưu ảnh iPhone Threads thực từ22:45VN, chưa đủ mọi trạng thái. Video lỗi Huy18:58 được tham chiếu riêng, không copy rawvideo/contact vào đây.

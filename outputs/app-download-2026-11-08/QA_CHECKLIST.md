# QA tải app: staging (bản sau QA lần 2, 08/11 tối)

Link: https://staging.nhamnhanh.com. Staging dùng database riêng: tài khoản production không đăng nhập được ở đây.

## Chuẩn bị
- **Làm sạch trước mỗi phần:** mở **tab ẩn danh Safari mới**, hoặc xóa dữ liệu trang (Cài đặt → Safari → Nâng cao → Dữ liệu trang web → xóa `nhamnhanh.com`). Lý do: popup chỉ bật 1 lần trên mỗi trình duyệt, còn ✕ thì ẩn thẻ luôn.
- **Threads:** gửi link staging cho chính mình qua tin nhắn Threads, rồi bấm link để mở trong Threads.
- **Đăng nhập (phần D):** tạo một tài khoản staging trong lúc test.
- **Báo lỗi:** ghi số mục, app/trình duyệt, giờ test và ảnh chụp.

## A. Safari iPhone, khách (tab ẩn danh mới)
| # | Làm | Mong đợi | Kết quả |
|---|---|---|---|
| A1 | Mở link | Trên cùng **không** có dải nào. Dưới “7 × 8 = 56” có thẻ trắng (cùng kiểu “Góc luyện tập”): icon · “Tải app Nhẩm Nhanh / Bớt lướt, thêm nhẩm” · nút vàng “Tải” · ✕ | |
| A1x | Bấm vào chữ trên thẻ (không phải nút) | Cũng mở thẳng App Store | |
| A2 | Nhìn kỹ thẻ | Chữ không bị cắt, nút “Tải” và ✕ dễ bấm, thẻ thẳng mép với các mục bên dưới | |
| A3 | Bấm “Tải” trên thẻ | Mở **thẳng** trang Nhẩm Nhanh trên App Store. Ghi lại nếu có hộp hỏi “Mở trong App Store?” | |
| A4 | Quay lại Safari, vào Cháy Não | Trong ván **không** có thẻ hay dải nào; phép tính và bàn phím đúng cỡ như production | |
| A5 | Xong ván 1, màn kết quả | Không có popup và không có nút tải app | |
| A6 | Chơi tiếp, xong ván 2 | Popup bật sau ~1,5 giây (có hiệu ứng kỷ lục thì ngay sau hiệu ứng), không đè hiệu ứng. Nút “Để sau” nằm ngay trên thanh công cụ Safari, không hổng đáy. Nội dung: Popup: icon · “Bớt lướt, thêm nhẩm” / “Tải app, để ngay cạnh TikTok.” / “Kỷ lục trên web không theo sang app. **Tạo tài khoản** để giữ.” / nút “Tải app miễn phí” / “Để sau” | |
| A7 | Bấm “Tải app miễn phí” | Mở thẳng App Store | |
| A8 | Quay lại, bấm “Để sau”, chơi thêm 2 ván | Popup **không** bật lại | |
| A9 | Về Home, bấm ✕ trên thẻ | Thẻ biến mất ngay | |
| A10 | Kéo xuống tải lại trang | Thẻ **không** hiện lại | |
| A11 | Vào Tài khoản | Có nút “Tải app Nhẩm Nhanh / Bớt lướt, thêm nhẩm”; **không** còn “Thêm vào màn hình chính” | |
| A12 | Bấm nút đó | Mở **thẳng** App Store, không hiện popup | |
| A13 | Màn kết quả có dòng “Góp ý 4 câu cho cá heo”, bấm ✕ | Khung chân co lại, không còn khoảng trống dưới “Về màn hình chính” | |

## B. Safari iPhone: link “Tạo tài khoản” (tab ẩn danh mới)
| # | Làm | Mong đợi | Kết quả |
|---|---|---|---|
| B1 | Chơi 2 ván để popup bật, bấm link “Tạo tài khoản” | Popup đóng, mở form “Tạo tài khoản” | |
| B2 | Tạo tài khoản | Tạo xong, kỷ lục 2 ván khách nằm trong tài khoản | |

## C. Threads iPhone, khách
| # | Làm | Mong đợi | Kết quả |
|---|---|---|---|
| C1 | Mở link trong Threads | Home có cùng thẻ “Tải app Nhẩm Nhanh” dưới “7 × 8 = 56” | |
| C2 | Bấm “Tải” trên thẻ | Mở App Store (**điểm quan trọng nhất**). Ghi lại nếu Threads hỏi trước | |
| C3 | Chơi xong ván 1 | Popup “Bớt lướt, thêm nhẩm” với “Để sau, chơi tiếp ở đây”. **Không** còn “Chơi trên Safari” và mũi tên chỉ nút ⋯ | |
| C4 | Bấm “Tải app miễn phí” | Mở App Store | |
| C5 | Ván mới, bấm “Để sau, chơi tiếp ở đây” | Màn kết quả còn nút vàng “📱 Tải app Nhẩm Nhanh”; bấm vào mở lại popup | |
| C6 | Chơi thêm vài ván | Popup không tự bật lại; nút vàng vẫn còn | |
| C7 | (Nếu có) Facebook, Messenger, Zalo, Instagram: lặp C1–C4 | Mở được App Store. Ghi rõ app nào không mở được | |

## D. Đã đăng nhập (Safari)
| # | Làm | Mong đợi | Kết quả |
|---|---|---|---|
| D1 | Đăng nhập, xóa dữ liệu trang để popup bật lại, chơi 2 ván | Dòng nhỏ trong popup là “Đăng nhập trong app là có lại kỷ lục.”; **không** có link “Tạo tài khoản” | |
| D2 | Home khi đã đăng nhập | Thẻ vẫn hiện (nếu chưa ✕), hàng trên cùng hiện tên tài khoản bình thường | |

## E. Bàn phím khi đăng nhập sai
| # | Làm | Mong đợi | Kết quả |
|---|---|---|---|
| E1 | Tài khoản → Đăng nhập, nhập sai mật khẩu 2 lần | Hiện khung đỏ “Email, tên đăng nhập hoặc mật khẩu chưa đúng” | |
| E2 | Bấm lại vào ô mật khẩu | Bàn phím mở, **ô mật khẩu vẫn nhìn thấy**; trang không bị kéo lệch lên dưới thanh trạng thái; không còn vùng xám trống | |
| E3 | Gõ mật khẩu đúng, đăng nhập | Vào được tài khoản bình thường | |
| E4 | Đăng xuất, mở lại Tài khoản | Màn “Chào lại!” hiện **email** của tài khoản (không còn mã nn_…), ô đăng nhập điền sẵn email | |

## F. Mở bằng icon (chỉ khi máy còn icon staging cũ)
| # | Làm | Mong đợi | Kết quả |
|---|---|---|---|
| F1 | Mở icon | Nếu có thẻ “Chào lại”, thẻ đó hiện trước | |
| F2 | Chờ khoảng 10 giây cho thẻ “Chào lại” ẩn | Đầu Home có dải xanh mực “Lên đời bản app cho “víp”” + nút vàng “Tải”. **Không** có thẻ trắng “Tải app” (thẻ trắng chỉ cho Safari/Threads) | |
| F3 | Bấm “Tải” trên dải | Mở popup “Bớt lướt, thêm nhẩm” | |
| F4 | Bấm ✕ trên dải, đóng và mở lại icon | Dải không hiện lại | |

## G. Không được hỏng
| # | Làm | Mong đợi | Kết quả |
|---|---|---|---|
| G1 | Trong Threads, mở link mời 1v1 hoặc Đua nhóm | Ghi chú chuyển Safari của phòng vẫn như cũ, vào phòng được | |
| G2 | Android (Chrome và Threads) | Như cũ: Threads tự sang Chrome; **không** có thẻ tải app | |
| G3 | Máy tính | Không có thẻ, dải hay popup tải app | |
| G4 | iPad Safari | Thẻ dưới tên game, bố cục không vỡ, trong ván không có thẻ | |
| G5 | Tài khoản → Ngôn ngữ → English | Thẻ “Get the Nhẩm Nhanh app / Less scrolling, more mental math / Get”; popup tiếng Anh, không sót chữ Việt | |
| G6 | Trong một lần chơi | Không bao giờ có 2 popup tự bật (tải app và khảo sát) | |

# Toàn bộ phạm vi iOS 1.0.3 (bản cập nhật 26/11/2026, thay mọi bảng tổng hợp trước)

Spec chi tiết: [README.md](README.md) · PROMPT Codex: [PROMPT.md](PROMPT.md) · Mẫu UI: https://claude.ai/artifact/PUyBPUi5gJBEaLXPiV61mD · Cơ chế quảng cáo: [AD-MECHANISM.md](AD-MECHANISM.md) · Quyết định: [docs/decisions/2026-11-26-app-103-us-scope.md](../../docs/decisions/2026-11-26-app-103-us-scope.md)

Đã rà lại mọi chỗ từng ghi "để 1.0.3": CURRENT 18/11, quyết định QA 40 (`docs/decisions/2026-11-18-app-102-qa40-scope.md`), `PROMPT-QA40.md` mục "Để 1.0.3", chat đổi tên 24/11, chat Android 25/11, chat test CPI, chat giữ chân.

## A. LÀM trong 1.0.3

| # | Việc | Vì sao | Trạng thái |
|---|---|---|---|
| A1 | **Tiếng Anh mặc định** khi máy không dùng tiếng Việt (vùng/App Store VN vẫn tiếng Việt). Không dịch lại. | App hiện luôn mở tiếng Việt; chặn organic/CPI Mỹ. | Chốt (bỏ OTA 26/11) |
| A2 | **Quảng cáo xen kẽ "ván tiếp theo có giá"**: hiện khi bấm bắt đầu ván đơn, không ở Home; lần mở app đầu, 5 ván đầu, ván đầu mỗi lần mở không có; mức Nhẹ rồi Vừa | Có doanh thu, quảng cáo là cái giá cho ván tiếp | Chốt 26/11 |
| A3 | Quảng cáo/gói **chỉ App Store Mỹ**; VN và không rõ nước = tắt | Kiếm tiền ở VN cần giấy phép | Chốt 21/11 |
| A4 | **2 công tắc từ xa** (quảng cáo, gói) bằng file `/app-config.json`; 1.0.3 lên Store với **quảng cáo tắt**; bật tạm lúc Apple duyệt, duyệt xong tắt; bật thật khi có ~200 người Mỹ mới qua D1 | Đo giữ chân nền trước; Apple phải thấy tính năng khi duyệt | Chốt 26/11 |
| A5 | **Nhóm 30% không quảng cáo** | So quảng cáo có làm bỏ app không | Chốt |
| A6 | **Gói "Bỏ quảng cáo" $4.99**, mua một lần, khôi phục | Thêm doanh thu | Chốt |
| A7 | **Nút "No ads" trên Home** (nền mực chữ trắng, cạnh nút bánh răng), hiện khi người đó có thể gặp quảng cáo; nhóm "ADS" trên "Settings"; bảng mua có dòng ủng hộ nhà phát triển 🥹 | Nhiều người thấy gói | Chốt (mẫu UI C1–C6) |
| A8 | **Hộp ATT** một lần ở Home khi lần đầu có thể gặp quảng cáo | Quảng cáo Mỹ trả cao hơn khi được phép | Chốt |
| A9 | **Đo số**: gắn nước App Store, nhóm A/C, đã mua vào sự kiện; sự kiện quảng cáo, doanh thu quảng cáo, nút/bảng/mua, ATT | Server chưa biết người chơi ở nước nào | Chốt |
| A10 | Server nhận sự kiện mới + file cấu hình + `app-ads.txt` + chính sách quyền riêng tư có mục quảng cáo (lên production **trước** 1.0.3) | Bắt buộc để A2–A9 chạy | Chốt; Huy chọn giờ push main |
| A11 | **Đổi tên hiển thị trong app** (màn App1–App4) | Web/server đã lên 24/11, app chưa có | Huy duyệt 24/11 |
| A12 | **Sửa màn trắng do cỡ chữ = 0** (`5533e48`) | Lỗi tìm thấy ở Android, cùng code iOS | Gom |
| A13 | **Luyện tập mở nhanh hơn** (lưu sẵn dữ liệu, tải trước WebView) | Huy báo chậm ở QA 40 | Huy ok; Codex ước lượng trước, chậm bản Mỹ thì dời 1.0.4 |
| A14 | **Bàn phím B** (Huy chốt 26/11 sau thử mù trên iPhone): trên app iOS/Android, phím lún theo chính ngón chạm phím đó (Animated native driver, nhiều phím lún cùng lúc, nhả sau ~30 ms + 60 ms), không dùng trạng thái `pressed` của Pressable và không giữ lún tối thiểu 130 ms. Nhận số vẫn ở lúc chạm xuống như cũ. Mẫu code: commit `ef4ef9d` nhánh `claude/keypad-feel-test-20261126` (`FastKey` trong `src/components/NumPad.tsx`). **Chỉ lấy hành vi phím B**, bỏ thanh A/B, bộ đếm, `keypadTest.tsx` và cấu hình app "NN Test". Web giữ nguyên. | App bấm phím kém mượt hơn web (Huy + bạn) | Huy chốt 26/11 |
| A15 | **Ngôn ngữ chính xác + đo nước/múi giờ**: nhãn tự đoán/tự chọn; server bỏ mặc định 'vi' cho tài khoản chưa chọn; gắn vùng máy, ngôn ngữ máy, múi giờ vào sự kiện; `language_change` | Server đang kéo người Mỹ có tài khoản về tiếng Việt; D1/D7 đang tính theo giờ VN | Claude đề xuất 26/11 |

## B. KHÔNG làm trong 1.0.3

| Việc | Lý do / nguồn |
|---|---|
| ~~Ẩn Học Hành ở Mỹ~~ | Huy 26/11: **giữ Học Hành ở mọi nước** |
| Quảng cáo thưởng | Huy 26/11: bỏ |
| Apple Pencil trong Đấu hạng | Huy 26/11: chưa làm |
| Apple Pencil trong 1v1, Đua nhóm, Luyện tập | Từng hẹn 1.0.3 (QA 40). **Huy 26/11: dời, không làm** |
| Viền vàng ô xếp lớp Đấu hạng | **Đã có trong app 1.0.2** (`RankedForm.tsx`) |
| Chữ tiếng Anh trên trang App Store | Huy 26/11: đã có |
| SDK đo cài Meta/TikTok | Giai đoạn đầu organic; nếu cần thì 1.0.4 |
| Thông báo nhắc chơi, chuỗi ngày | Chat giữ chân đề xuất 1.0.4 (chờ Huy chọn ở chat đó) |
| OTA tiếng Anh cho 1.0.2 | Huy 26/11: bỏ |
| Bút cảm ứng Android (S Pen) | Chỉ Android, Huy gộp vào Android 1.0.2 |
| Web mở tiếng Anh với trình duyệt tiếng Anh | Không thuộc app; chưa chat nào nhận |

## C. Việc ngoài code đi kèm lúc gửi 1.0.3 (Huy làm)
- Tạo gói `remove_ads` $4.99 trong App Store Connect, gắn vào bản 1.0.3.
- Cập nhật nhãn App Privacy (quảng cáo, mua) và câu hỏi độ tuổi; không chọn Kids.
- Ghi chú cho người duyệt (Codex soạn nháp).
- Hai tài khoản sandbox Mỹ và Việt Nam để thử.
- Ghi nhớ xa: từ 04/2027 Apple yêu cầu build bằng Xcode 27 (cảnh báo ITMS-90725 ở bản 43), chưa ảnh hưởng 1.0.3.

## D. Phát hành
- **Không nhắc cập nhật lên 1.0.3** (Huy 26/11): giữ `/app-update.json` như hiện tại (latest 1.0.2, minimum không đổi), không bật hộp nhắc cho 1.0.3. App Store vẫn tự cập nhật cho máy bật tự động, không chặn được; mình chỉ không nhắc. Vì vậy server phải tiếp tục chạy đúng với 1.0.1/1.0.2 song song 1.0.3.
- Nút "No ads" và dòng "Remove ads" ẩn khi quảng cáo tắt; người đã mua vẫn thấy "Ads removed" trong Cài đặt.

## E. Trạng thái
Mọi câu trong spec và mẫu UI đã chốt (26/11). **Chưa code**: chờ Huy cho lệnh giao Codex.

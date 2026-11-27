# Bản xem trước hai đề xuất Home

29/10/2026, giờ Việt Nam. Trạng thái: prototype để Huy so sánh; chưa duyệt thiết kế hoặc sửa code app.

Mở `http://127.0.0.1:8098/` khi server preview đang chạy. File vào: `index.html`.

## Cách dùng

- Màn rộng: trái là Home hiện tại, phải là bản thử. Cửa sổ hẹp xếp lần lượt trên/dưới để không cắt khung. Mặc định bật cả hai đề xuất.
- Chọn **Chỉ rõ Cách chơi**, **Chỉ giảm nhấn Góp ý**, hoặc **Cả hai đề xuất**.
- Chọn khung **390×844** hoặc **320×568**, ba chế độ và bốn trạng thái mẫu.
- Bấm Cách chơi mở sheet hướng dẫn hiện hành. Chọn chế độ trong từng Home vẫn hoạt động. Cuộn trong từng khung để xem nội dung phía dưới ở màn thấp.
- Nút Chơi, Cài đặt, Góc luyện tập và thanh tab chỉ thông báo phạm vi bản xem; không vào ván hoặc chuyển sang luồng sản phẩm khác. Không có backend thật.

## Hai thay đổi trong bản thử

1. Nước Rút có nhãn **Cách chơi ›** cùng hàng với tóm tắt luật, mở sheet gốc. Bản compact giữ câu **Đạt mốc 2/3 lượt gần nhất để lên bậc.**; không đổi rule.
2. Thẻ Góp ý dùng nền trắng và bỏ bóng lệch; giữ nội dung, viền, kích thước, chữ và vị trí của component hiện hành.

Ở 390px, thay đổi nhãn không tăng chiều cao thẻ. Ở 320px, thêm giải thích làm thẻ cao hơn một dòng; phần dưới vẫn cuộn được. Đây là tradeoff cần Huy xem trước khi duyệt.

## Cách dựng và provenance

- Source đọc từ `work/app-practice-key-fix-20261029`, nhánh `codex/testflight-20261029`, HEAD `c3655ba31608e6eaa12aec21335c6f19bcc860b2`.
- `build.cjs` dùng esbuild đã có để bundle component thật `NativeHomeScreen`, `ResearchCard`, `NativeChrome`/`NativeTabs`, tokens và template web hiện hành. Bản gốc cũng render qua cùng bundle với hai cờ proposal tắt.
- Hai biến thể được tạo bằng transform **trong bộ nhớ**, ghi bundle `home.js` riêng trong thư mục output này. Không ghi vào source hoặc cấu hình app.
- Account/API/tracking/haptic và dữ liệu kỷ lục được thay bằng adapter giả cho preview. Không dùng dữ liệu người chơi thật.
- Source hashes và đường dẫn trong `source-manifest.json`; Home vẫn có SHA256 `a544d6bbb2e4a3e2567d57893c45f216a15fe9be09d4d6de82de0d9719a3a0b6`.
- Build lại: `node outputs/impeccable-home-preview-2026-10-29/build.cjs` từ hub. Serve thư mục này bằng `python3 -m http.server 8098 --bind 127.0.0.1`.

## Kiểm tra

- Đã xem trực quan bản cạnh nhau ở 390×844 và 320×568.
- Đã thử mở/đóng hướng dẫn; bật riêng từng đề xuất.
- Đã đo nền Góp ý ở biến thể help-only = `rgb(255, 228, 92)`, bóng lệch gốc; quiet-only = trắng và `box-shadow: none`. Quiet-only không có nhãn Cách chơi mới.
- Đã thử cuộn tới Góc luyện tập/Góp ý ở màn thấp.
- Impeccable source detector đối với trang so sánh HTML trả `[]`; không dùng kết quả đó để xác nhận native UI hoặc accessibility iOS.
- Git checkout app vẫn chỉ có `.impeccable/` untracked từ lần critique trước; không có source/config diff.

Ảnh: `comparison-390.png`, `comparison-320.png`, `comparison-help-320.png`, `comparison-320-scrolled.png`.

Giới hạn: render React Native Web, không phải screenshot iOS; insets đều bằng 0, chưa kiểm nghiệm safe area, Dynamic Type, VoiceOver hoặc thao tác máy thật. Preview thêm thanh tab component thật vào fixture để so bố cục, không thay đổi tab trong app. Không push, build binary, deploy hoặc đóng backlog critique của source app.

## Vận hành preview

Server phiên này: PTY session `87056`, cổng `8098`, bind `127.0.0.1`. Giữ chạy để Huy xem; dừng bằng gửi Ctrl-C vào phiên đó. Tab browser được giữ làm đầu ra cho lượt này.

Cập nhật phần trình bày so sánh: đưa hai vùng Cách chơi và Góp ý trước/sau lên đầu trang bằng khung cắt trực tiếp từ cùng component render. Bản Home và các đề xuất không đổi; ảnh kiểm tra `differences-focused.png`. Trên cửa sổ hẹp, từng cặp xếp trên/dưới có nhãn rõ.

# Phát hành app trước phần luyện tập mới

Ngày: 23/10/2026, giờ Việt Nam. Trạng thái: Đã chốt.

Nguồn: Huy yêu cầu trong chat hiện tại: hoàn thiện app để đưa lên App Store, cập nhật những phần đã chốt trên web vào app trước; phần luyện tập đang hoàn thiện sẽ cập nhật sau để phát hành nhanh hơn.

Quyết định này thay thứ tự cũ “chờ hoàn thiện web/luyện rồi gom một đợt app”. Không thay các rule luyện đã chốt hoặc đồng nghĩa các proposal cơ chế đã được duyệt.

Bản app đợt này lấy source build 17 (2916751, binary source 2ec1ca8) làm nền để giữ sửa ổn định, âm/nhạc, bút iPad 1500ms, Universal Links, chia sẻ ảnh, song ngữ, an toàn người chơi và hỗ trợ. Ghép các sửa tài khoản/kết nối từ web bb8b6f8, ac41f57, 387c193 và góp ý sau A từ a681f7c. Web main đã fetch lại, vẫn là a681f7c.

Hoãn cả góc luyện/review v1 trên main lẫn engine/UI luyện mới ở staging; chưa đưa các entry luyện chưa hoàn thiện vào binary này. Giữ nguyên các chế độ, luật s7/b8/t4/vs7/g3 và cơ chế phân nhánh server hiện tại.

Checkout làm việc: game-ios/, nhánh codex/app-store-web-parity-20261023. Đây là repo riêng, không đổi checkout của chat phát hành cũ, không merge app lên web main. Trạng thái build/TestFlight/App Review phải lấy từ bằng chứng mới trong docs/engineering/releases.md.

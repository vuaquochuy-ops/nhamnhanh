# Ảnh bảng xếp hạng huang để làm content

Đã xuất 3 ảnh riêng và 1 ảnh ghép theo yêu cầu Huy ngày 02/11/2026. Chỉ tạo tài sản local, không đổi điểm/BXH production hoặc khôi phục dữ liệu server.

Nguồn: snapshot lịch sử **01/11/2026 16:35:24 VN**, event server nhận cuối **16:35:20 VN**, trước khi gỡ thành tích. Đã thử kéo snapshot mới nhưng CLI báo không tải được; không coi dữ liệu này là BXH hiện tại.

| Bảng lịch sử | Thành tích huang | Hạng trong snapshot |
| --- | --- | --- |
| Cháy Não, gộp phiên bản | 467.182 điểm | 1 / 481 tài khoản |
| Nước Rút, BXH cũ chỉ ván ranked | 4,380 giây, bậc 1 | 1 / 490 tài khoản |
| Leo Tháp / Leo Tới Nóc, t4 | 3.852 điểm | 168 / 198 tài khoản |

Nước Rút 0,631 giây bậc 3 có trong lịch sử nhưng ranked=0 ở cơ chế lúc đó; không dùng thay kỷ lục BXH cũ. Cháy Não 468.941/468.690 là play quit; không dùng thay ván 467.182 đã lưu.

Render component LeaderboardScreen từ commit `8647a26` trong fixture local `work/huang-content-20261102/`; dependencies/theme/i18n từ checkout staging `587cf55670e46a4b978b6eaaead2188dafcd2509`. Không sửa checkout game. Bản dựng đổi nhãn cá nhân thành “KỶ LỤC CỦA huang”, chỉ hiển thị top 3 và hàng huang ở Leo Tháp. Không tái tạo mọi hàng đã lược bớt. Tên người khác đã che; điểm top 3/hạng tính lại từ snapshot. Footer ghi ảnh tái tạo. Giữ nhãn “Leo Tới Nóc” của code.

Đã xem ảnh ghép và đối chiếu DOM: tên, điểm, thời gian, hạng, footer. QA ảnh local; không phải QA game production/máy thật.

File: huang-chay-nao.jpg (430×1244), huang-nuoc-rut.jpg (430×1244), huang-leo-thap.jpg (430×1394), huang-ba-che-do.jpg (1290×1394), ZIP chứa cả bốn ảnh.

Không dùng ImageGen vì đã có component game gốc để render chính xác chữ/số. Không commit/push/deploy/đăng content. Raw snapshot và bản chứng cứ gốc chỉ ở work riêng, không đưa vào bộ ảnh.

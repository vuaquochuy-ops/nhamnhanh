# Đợt refine UI app 27–28/10 — tổng hợp

**Trạng thái hiện hành, đối chiếu lại 29/10:** cả 6 phần UI đã có trong source app `091a4f3`, gồm ba sửa audit và loại fixture khỏi Release. Xcode Release từ source này đã được **cài thành công lên iPhone 13 Pro Max ngày 28/10**, phiên bản 1.0.0/local19. [Bằng chứng cài bản mới](ios-device-update-2026-10-28/README.md). Có thể QA trực tiếp trên UI mới của bản cài này; không cần đợi upload TestFlight. Chưa xác minh lại app đang cài trên máy hôm nay hoặc có cùng bản trên iPad; nghiệm thu từng luồng/máy thật còn pending. Apple chưa nhận bản mới; IPA19 ngày27 là source/UI cũ. Không dùng riêng số19 để phân biệt hai binary. Các dòng “chưa build/cài” bên dưới là lịch sử trước lần cài mới.

Tất cả đã được Huy chốt thiết kế. **Mốc triển khai source ban đầu ngày28/10: đủ6phần trên nhánh `claude/app-home-b-20261028`** (checkout `work/app-home-b-20261028`, từ `d797257`). Source/bản cài hiện hành sau sửa audit xem trạng thái phía trên; việc đã cài không thay thế nghiệm thu máy thật. Nền so sánh: checkout `work/ios-local-device-20261027`, HEAD `d797257`.

| Phần | Quyết định | Prototype / ghi chú |
|---|---|---|
| 1. Home | [Phương án B: chơi tiếp một chạm](../docs/decisions/2026-10-27-app-home-option-b.md) | [home-option-b-2026-10-27](home-option-b-2026-10-27/README.md) |
| 2. Luồng luyện tập | [P1: giữ 9 màn, bám logic web](../docs/decisions/2026-10-27-app-practice-p1-refine.md) | [practice-flow-refine-2026-10-27](practice-flow-refine-2026-10-27/README.md) (prototype-p1.html) |
| 3. Tab Cùng bạn | [Nhập mã trước](../docs/decisions/2026-10-27-app-friends-tab-code-first.md) | [friends-tab-refine-2026-10-27](friends-tab-refine-2026-10-27/README.md) |
| 4. Tab Ngôi đền | [Giữ bố cục, sửa 4 điểm](../docs/decisions/2026-10-28-app-temple-four-fixes.md) | [temple-tab-refine-2026-10-27](temple-tab-refine-2026-10-27/README.md) |
| 5. Màn kết quả | [Một khuôn cho 3 chế độ](../docs/decisions/2026-10-28-app-result-one-layout.md) | [result-screen-refine-2026-10-28](result-screen-refine-2026-10-28/README.md) |
| 6. Tài khoản | [Gom nhóm](../docs/decisions/2026-10-28-app-account-grouped.md) | [account-refine-2026-10-28](account-refine-2026-10-28/README.md) |

Màn chơi không nằm trong đợt này (đã chốt giữ nguyên).

## Quy tắc chung (theo quyết định P1)
Thanh trên 44pt ghi tên màn trước; một nút vàng ghim đáy, nút phụ chữ xám/nút trắng; thẻ trắng viền mực bóng lệch 3, chọn vàng nhạt, đạt xanh nhạt ✓; nhãn vàng/xanh/xám = đang làm/đạt/chưa; màu chế độ Nước Rút xanh dương, Cháy Não đỏ, Leo Tháp tím; tiêu đề màn gốc gạch dạ quang; phép tính/ô đáp án/bàn phím giữ tỷ lệ màn chơi. Ngoại lệ: Ngôi đền giữ nền đêm.

## Việc cần làm khi triển khai (đã ghi trong từng README)
- Home: gợi ý luyện dùng chung selector; Apple Pencil giữ dưới nút chơi; quyết giữ/bỏ lối tắt "⌨ Bàn phím · ♪ Âm thanh" ở chân trang vì Tài khoản đã có đủ cài đặt.
- Luyện tập: đối chiếu web cho mô hình mức 1, xáo câu tự làm, hiển thị mốc 2,808 → 2,8.
- Cùng bạn: đường vào phòng theo dải mã (client hoặc server trả loại phòng); câu mô tả 1v1 theo luật vs6.
- Kết quả: ánh xạ skill trong `r.log` → khóa học luyện; duyệt câu tiêu đề mới cho Cháy Não/Leo Tháp.
- Tài khoản: nối mục Góp ý vào luồng góp ý chủ động.
- Sự cố khi quan sát: có thể có một lần thi khách C3 0/20 ghi lên production tối 27/10 ([chi tiết](practice-flow-refine-2026-10-27/README.md)).

## Triển khai code (28/10)
Commit trên `claude/app-home-b-20261028` (từ `d797257`):
- `b540efd` Home B (`NativeHomeScreen`), màn thử dev `?homeFixture=1`.
- `840a4ed` Cùng bạn: ô mã 6 số; `VersusFlow` nhận `joinCode`, nhóm dùng `inviteCode`; `NativeButton light`.
- `955cdcd` Ngôi đền: thứ tự/màu tab, thanh ghim, khối khoảng cách, nút ⓘ.
- `db47b67` + `af17577` Tài khoản gom nhóm; giữ cài đặt khi mất mạng/hồ sơ đã lưu.
- `d2b52da` Kết quả: khuôn native cho 3 chế độ, thẻ Vướng ở N câu (đọc `r.log`, mở Góc luyện tập theo selector; chưa ghi tên dạng vì chưa có ánh xạ skill→khóa học trên client).
- `c294c04` + `eada6d9` Luyện tập P1 (trình bày): não lắc lư, lọc theo phép tính, chuẩn bị một nút chính, bỏ nút trùng, mốc hiển thị một chữ số lẻ làm tròn xuống. Thư viện app khác web `9b251fa` ở các phần này; mốc so bản Việt của `test:practice-localization` chuyển sang `c294c04`.

Kiểm thử: `scripts/test-all.py` (server + DB tạm) 117/117 suite PASS trên `eada6d9`; sau đó `af17577` chạy lại tsc, test:i18n-ui, test:copy PASS.

Giới hạn: Ngôi đền và Kết quả native chưa xem trực quan (cần API/Platform native); luyện tập chỉ kiểm bằng SSR/test; chưa Simulator/máy thật; Apple Pencil, âm, rung không thử.

## Cài lên iPhone bằng Xcode (28/10)
Huy hết lượt Expo, thử bằng Xcode. Đã build Release từ `af17577` (nhánh `claude/app-home-b-20261028`) và cài thẳng lên iPhone 13 Pro Max (UDID 00008110-000E504201A0401E) qua `devicectl`; app mở và tiến trình còn chạy sau khi launch. Không dùng EAS, không upload TestFlight/App Store.
- Project iOS (`ios/`, bị ignore) chép từ `work/ios-local-device-20261027` gồm Pods và `ios/build/generated`, đổi đường dẫn tuyệt đối sang checkout mới; chỉ JS thay đổi nên native giữ nguyên. Workspace mở trong Xcode: `work/app-home-b-20261028/ios/NhmNhanh.xcworkspace`.
- Lệnh: `xcodebuild -workspace ios/NhmNhanh.xcworkspace -scheme NhmNhanh -configuration Release -destination id=<iPhone> -derivedDataPath work/DerivedData -allowProvisioningUpdates build` với DEVELOPER_DIR Xcode, NODE_BINARY, EXPO_PUBLIC_SERVER_URL/SITE_URL production. Log `work/device-build.log`.
- Info.plist 1.0.0 (19), bundle com.nhamnhanh.app, ký Apple Development; số build trùng candidate19 nhưng đây là bản cài local, không dùng để nộp.
- Đã xác nhận chữ mới có trong bundle (Hermes và DOM luyện tập). Chưa nghiệm thu từng màn trên máy; Huy cần tự thử Home, Cùng bạn, Ngôi đền, Kết quả, Tài khoản, Luyện tập.

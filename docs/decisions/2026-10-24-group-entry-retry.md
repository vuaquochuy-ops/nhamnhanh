# Đua nhóm: tự retry và nhận yêu cầu vào phòng trước khi kết nối xong

- Ngày: 24/10/2026, giờ Việt Nam.
- Trạng thái: **Huy đã yêu cầu; đã phát hành webproduction `a500a2f` ngày24/10; chưa native release.**
- Phạm vi: kết nối và thao tác vào phòng Đua nhóm; không đổi luật, điểm, đồng hồ hoặc grace trong trận.
- Nguồn: Huy trong chat hiện tại, sau khi xác nhận kết quả [audit](../../outputs/group-entry-audit-2026-10-24/REVIEW.md): “Sửa đi, cho tự retry kết nối và bấm vào phòng ngay khi nhập đủ mã, kết nối xong thì tự vào, không bắt người chơi bấm lại.”

## Quyết định

Vào phòng không bị khóa vì kết nối chưa sẵn sàng. Khi tên và mã hợp lệ, bấm một lần là ghi nhận yêu cầu; hệ thống tự kết nối/thử lại và tự join sau khi danh tính được server xác nhận. Người chơi có thể hủy. Chưa có phòng vẫn tự retry khi lỗi transport; không đòi bấm Kết nối lại rồi bấm Vào phòng riêng.

Chi tiết runtime do [GROUP_CONNECTION.md trong source](../../game/docs/GROUP_CONNECTION.md) sở hữu. Giới hạn3lần retry, backoff1/2/3giây và deadline6giây là lựa chọn kỹ thuật của implementation hiện tại, không phải ngưỡng hiệu quả sản phẩm Huy yêu cầu. Sau giới hạn giữ tên/mã/yêu cầu để thử lại hoặc hủy; lỗi phòng/quyền không bị retry mù.

## Lý do và thay thế

Audit trực tiếp tái hiện nút bị khóa và lỗi kết nối đầu cần retry thủ công; sau hồi phục vẫn hiện lỗi đỏ cũ. Quyết định này duyệt thực hiện phần pending join/retry trong báo cáo Draft; không tự duyệt các đề xuất redesign link mời hoặc tự replay tạo phòng.

## Trạng thái và tiếp tục

Checkout `game/`, branch `codex/group-entry-retry`, commit `51ea209` trên nền main `a681f7c`. Bản web local đã thử mạng mô phỏng lỗi→retry→tự vào và Hủy; hook/component20journeys, TypeScript/build và hồi quy nhóm/safety qua. [Báo cáo triển khai](../../outputs/group-entry-fix-2026-10-24/README.md).

Chưa đưa lên production/staging, chưa ghép game-ios hoặc phát hành binary. Không coi kết quả local là đã sửa bản người chơi đang dùng.

## Phát hành24/10

Theo yêu cầu tiếp theo của Huy,51ea209 rebase trên mainbf9a797 thànha500a2f; đãpushmain/Vercel+RailwaySUCCESS vàHTTPSxácminh.78suitequa; postdeploybrowserpartial vìCUAdisabled, cònđỉnh eventloop38,2stíchlũychưarõnguyênnhân. [Release](../../outputs/group-production-2026-10-24/RELEASE.md). Cácmốcchưadeployởtrên là lịch sửtrướclệnhpháthành.

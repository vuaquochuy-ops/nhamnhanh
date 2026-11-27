# Link theo dõi có điểm đến Cháy Não

**Trạng thái:** Huy duyệt triển khai (13/11/2026, chat) và yêu cầu deploy production lúc 1h sáng. **Đã deploy production 14/11 01:07:47 VN, main `e708d44`**, server lên lại 01:14:11, QA live qua ([chi tiết](../engineering/releases.md)). Link Cháy Não thật chưa tạo; Huy tạo ở trang admin.

## Quyết định
- Thêm điểm đến `blitz` (Cháy Não — vào chơi ngay) cho link `/r/<mã>` bên cạnh `menu` và `sprint`.
- Mục đích: thử đưa người mới từ nguồn phân phối (Threads…) vào chế độ không thể "bỏ dở vì chưa đủ 20 câu", thay vì Nước Rút. Đây là bước đầu của thí nghiệm ván đầu dễ hơn, chưa phải quyết định đổi luồng người mới.

## Lý do (số liệu snapshot 13/11 14:40:51 VN)
- Web: 16,7% người mới không xong ván nào ngày đầu (D1 2,6%); 84% trong nhóm này bắt đầu bằng Nước Rút; ~52% ván bỏ dở kết thúc ngay sau một câu sai. [Báo cáo](../../outputs/behavior-dropoff-2026-11-13/README.md).
- D1 theo ván đầu: Cháy Não 15,4% so với Nước Rút 6,8% — người tự chọn, chưa chứng minh nhân quả.

## Thay đổi code (repo game)
- `server/research.ts`: cho phép `blitz`; bảng `research_links` có CHECK cũ chỉ nhận `menu/sprint` nên dựng lại bảng một lần lúc khởi động (giữ nguyên dòng, trong transaction); redirect gắn `mode=blitz`.
- `src/engine/research.ts` + `App.tsx`: web nhận `mode=blitz` và vào thẳng Cháy Não qua luồng ticket/lưu ván chuẩn.
- `server/researchAdmin.ts`: thêm lựa chọn điểm đến.
- Test: `server/researchtest.ts` (nâng cấp bảng kiểu production, redirect, `readEntryMode`).
- App native bản cũ bỏ qua `mode=blitz` và về màn chính (không lỗi).

## Giới hạn / việc tiếp
- Chưa có A/B: hai link khác bài đăng/đối tượng không so sánh sạch được. Cần chia ngẫu nhiên nếu muốn kết luận.
- Đo bằng link riêng + báo cáo nguồn: tỷ lệ xong ván 1, chơi tới ván 3, D1/D7 đủ cửa sổ; theo dõi quay sang Nước Rút.
- Rollback: `git revert` commit; bảng link đã dựng lại vẫn tương thích code cũ (link `blitz` cũ sẽ về màn chính).

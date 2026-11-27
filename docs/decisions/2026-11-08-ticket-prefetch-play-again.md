# Xin vé sẵn cho "Chơi lại" (08/11/2026)

Trạng thái: **Đã chốt hướng (Huy), đang staging, chưa production.**

- Nguồn: Huy chọn "Cách 1 — xin vé sẵn cho nút Chơi lại" trong chat 08/11, yêu cầu "xử lý kỹ phần bỏ vé". Huy không muốn nâng hạn chờ vé lên 5 giây.
- Lý do: API web qua Vercel chậm → ~3,3% lượt Nước Rút web không lấy kịp vé trong 2,5 giây (không xếp hạng/NQ/lên bậc). ~62% lượt đến từ nút Chơi lại. Bối cảnh: [báo cáo](../../outputs/vercel-latency-2026-11-08/README.md).
- Quy tắc: tổng chờ vẫn ≤2,5 giây. Vé xin sẵn chỉ dùng khi cùng người, chế độ, luật, phiên bản chinh phục; Nước Rút chỉ xin sau khi server lưu xong ván trước và kiểm bậc. Bỏ vé khi đổi tài khoản/phiên, rời màn chơi–kết quả, ván Nước Rút có vé kết thúc, hàng đợi gửi xong, quá 10 phút, vé lệch. Lỗi → xin vé như cũ. Không áp cho thách đấu và app iOS.
- Chưa làm: Cách 2 (xin vé lúc đếm ngược cho Home/link) và Cách 3 (`api.nhamnhanh.com` thẳng Railway).
- Code: nhánh `claude/ticket-prefetch-20261108` (`733f8de`), staging `de5d408`.

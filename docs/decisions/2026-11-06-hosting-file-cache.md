# Vòng đời cache tệp và dữ liệu tạm · 06/11/2026

Nguồn: Huy duyệt tối ưu bill và tiếp tục cùng yêu cầu bảo toàn funnel/số liệu mới. Counter live sau đợt báo cáo cho thấy RAM nền phần lớn thuộc file cache. Triển khai tiếp dựa trên số đo; không giảm lịch sử hoặc hạ hard limit.

- Backup parent sở hữu scratch, dọn sau worker close cả thành công/lỗi/timeout; deadline600s cho DB hiện tại. Giữ daily/retention3/consistent snapshot/checks.
- Native Linux hint chỉ nhả cache của completed gzip backup, không raw DB/WAL. fsync trước advisory, giới hạn file/hardlink/symlink/partial và thời gian; thiếu/helper lỗi không phá backup hợp lệ. Có counters tổng hợp và test restore/hash trên Linux.
- Analytics plain temp bỏ sau gzip thành công, trước download; gzip giữ tới stream close. Privacy allowlist, read key, protocol, cutoff/counts và raw source giữ nguyên.
- Không gọi %RSS local hoặc byte cache nhả một lần là %giảm bill. Đọc usage24–48h; chưa cam kết$20–25. Không coi đây là tổng hợp tăng dần lịch sử.

Rule chi tiết sở hữu bởi [HOSTING_MEMORY](../../work/report-cost-20261106/docs/HOSTING_MEMORY.md). Đã production `bb13658` (gồm backup `9fc984b`), staging `e67b08f`; runtime/DB/backup khỏe 06/11 22:56:57 VN. Backup thực tế nhả khoảng 1,26 GB cache về 0; analytics lifecycle/HTTP/Linux qua. Trade-off: tải lại backup có thể phải đọc disk; staging mở đầu chậm khi thức dậy; automatic report 30 phút, manual vẫn yêu cầu snapshot mới. Chưa đo savings bằng tiền hoặc quan sát daily backup kế tiếp. [Tổng hợp](../../outputs/hosting-cost-2026-11-06/README.md) · [Backup evidence](../../outputs/backup-cache-2026-11-06/README.md) · [Analytics evidence](../../outputs/export-temp-2026-11-06/README.md).

# 04/11 — Luồng chuyển Threads → Safari và Safari → icon mang theo đăng nhập

Trạng thái: **Huy chốt và cho phát hành thẳng production. Đã main/production `fd623f4`, API ready 04/11 23:28:44 VN; QA API/tracking PASS; theo dõi 15 phút hoàn tất 23:43:56 VN, không có mẫu health lỗi sau phục hồi. Máy thật Pending.** [Bằng chứng](../../outputs/handoff-login-2026-11-04/PRODUCTION_STATUS.md).

## Bối cảnh
Ở production `98b7ff0`, hai luồng chuyển chỉ mang **tiến trình khách**. Phiên đăng nhập không được mang theo:
- **Threads → Safari:** server cố ý bỏ phiên tài khoản (`server/accounts.ts`, `escape/create`). Người đã đăng nhập sang Safari sẽ thành khách và phải đăng nhập lại.
- **Safari → icon:** theo R6 (Huy duyệt 02/11, [UX_SPEC](../../outputs/homescreen-icon-2026-11-02/UX_SPEC.md) mục R6), mã icon sống 30 ngày và chỉ mang tên đăng nhập để điền sẵn. Lần đầu mở icon hiện thẻ "Đăng nhập để mở kỷ lục của bạn".

Ngày 04/11, khi bàn kế hoạch hợp nhất domain `nhamnhanh.com`, Huy chốt người chơi đã đăng nhập không nên phải đăng nhập lại. Huy xác định rủi ro bảo mật của một mã ngắn hạn là chấp nhận được: "không cần sợ risk cao đến thế", "để 5-10p cho thoải mái". Huy muốn áp ngay cho hai luồng hiện có, trước việc đổi domain.

## Quyết định
1. Người đã đăng nhập ở nơi đi thì **tự đăng nhập luôn ở nơi đến**, trong cả hai luồng Threads → Safari và Safari → icon.
2. **Phần đăng nhập có hạn 10 phút**, tính từ lần tạo hoặc làm mới mã gần nhất ở nơi đi. Phần tiến trình khách giữ hạn cũ: 15 phút cho Safari, 30 ngày cho icon.
3. Quá 10 phút, hoặc không mang được đăng nhập, thì quay về cách hiện tại:
   - Safari: chơi như khách, tự đăng nhập khi muốn.
   - Icon: thẻ R6 với tên điền sẵn và nút "Để sau, chơi khách".
4. **Không bao giờ chặn người chơi.** Lỗi mang đăng nhập không được làm hỏng phần chuyển tiến trình hay giữ người chơi ở màn chờ.
5. Các rào an toàn tối thiểu (nhẹ, không thêm bước cho người chơi):
   - Nơi đến được cấp **phiên mới**, không chép mã phiên của nơi đi.
   - Mã dùng một lần.
   - Chỉ mang đăng nhập nếu phiên ở nơi đi **vẫn còn hiệu lực** lúc dùng mã (chưa đăng xuất, chưa đổi mật khẩu, tài khoản chưa xóa).
   - Nơi đến đang đăng nhập một tài khoản khác thì giữ tài khoản ở nơi đến.
6. Thay thế phần "không mang phiên tài khoản" trong R6 và trong luồng Safari. Các phần khác của R4/R6 giữ nguyên, ví dụ không xóa dữ liệu nơi đi.

## Đánh đổi
- Link hoặc mã lọt ra ngoài trong 10 phút đầu thì người khác có thể vào tài khoản. Mã dùng một lần và hết hạn nhanh nên rủi ro thấp; Huy chấp nhận.
- Người thêm icon rồi để quá 10 phút mới mở vẫn phải đăng nhập như cũ.

## Liên quan
Cơ chế này sẽ được dùng lại khi hợp nhất domain `nham-nhanh.vercel.app` → `nhamnhanh.com`. Kế hoạch domain vẫn là Draft: chưa chốt domain chính, thời điểm, hay gộp cùng app 1.0.1. Nguyên tắc Huy đã nêu cho domain: mang đăng nhập, mã 5–10 phút, không chặn người chơi, lỗi thì chơi tiếp rồi tự đồng bộ sau.

## Bổ sung giảm gián đoạn · Huy chốt trong chat triển khai 04/11

Huy chọn dùng backup tự động khi Railway khởi động sau khi backup thủ công timeout, đồng thời yêu cầu giảm gián đoạn. Đã nén gzip level 1, giữ snapshot/kiểm tra toàn vẹn trước migration/listen, không đổi cấu hình/hạ tầng. Railway volume không cho hai deployment cùng mount; đã giải thích trước push rằng không bảo đảm zero-downtime. Rollout thực vẫn có timeout/502 từ mẫu 23:25:52 đến 23:28:33, first healthy 23:28:44; không suy benchmark nén local thành bằng chứng hết gián đoạn. Chi tiết và giới hạn nằm trong báo cáo phát hành.

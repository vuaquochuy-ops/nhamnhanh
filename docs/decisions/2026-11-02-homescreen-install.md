# 02/11 — Thêm vào màn hình chính

Cập nhật 03/11: **đã phát hành web production `cf375ab` theo lệnh mới của Huy**. [Quyền phát hành và QA](2026-11-03-web-auth-escape-homescreen-production.md). Các trạng thái chỉ staging bên dưới giữ để truy vết.

Trạng thái: **Đã implement/push, đang QA staging; chưa production/nghiệm thu máy thật đầy đủ.** Spec: [UX_SPEC](../../outputs/homescreen-icon-2026-11-02/UX_SPEC.md), kế hoạch: [CODEX_PLAN](../../outputs/homescreen-icon-2026-11-02/CODEX_PLAN.md), prototype https://claude.ai/artifact/FFb4hEYTZ5De3atpRdBKty.

## Lý do
Huy quan sát phần lớn người chơi không biết có thể thêm web vào màn hình chính; chi phí thấp nên đẩy luôn, không cần khảo sát trước. 62% lượt quay lại là mở lại tab/link cũ ([reentry.py](../../outputs/product-health-2026-11-02/README.md)). Icon hiện ra chữ "N" vì web chưa có `apple-touch-icon`.

## Quyết định
1. Huy quyết UI/UX chi tiết; Codex chỉ triển khai code theo spec.
2. Từ Threads sang Safari: chỉ báo đã chuyển; mời thêm vào màn hình chính sau **2 ván solo trên Safari**. Mở thẳng Safari/Chrome: sau ván 2.
3. Thẻ nhỏ một dòng ở màn Home (vị trí cũ, dưới tên game) khi chưa thêm; ✕ là **ẩn luôn**.
4. Android dùng hộp cài của Chrome khi có; iPhone hướng dẫn 2 bước có hình và nhãn chỉ nút.
5. Mở từ icon phải còn kỷ lục: mã riêng dùng 1 lần, hạn 30 ngày, lưu bền, trỏ tới bản chụp mới nhất. Lỗi hiếm (dữ liệu vẫn trong Safari): hướng dẫn xóa icon và thêm lại từ Safari; không dùng nhập mã.
7. Không mất dữ liệu im lặng; không xóa dữ liệu nguồn (spec mục 14).
6. Huy đăng bài Threads hướng dẫn sau khi bản sửa icon lên production.

## Bổ sung đã duyệt trong chat ngày 02/11

- C5 loading/retry tối đa3 lần ~5giây; lỗi mạng có Thử lại/online tự thử; >1,2MB chỉ Đăng nhập. Refresh sau ván lỗi giữ snapshot cũ, im lặng và ghi snapshot_refresh_failed. Copy theo UX_SPEC.
- Mã30 ngày, dùng1 lần, SQLite lưu digest chứ không cookie thô. Mã mới không thu hồi mã cũ chưa dùng; snapshot chung mới nhất theo chủ khách. Xóa khi không còn mã chưa dùng/còn hạn.
- C8 lỗi chỉ cách xóa icon/thêm lại từ Safari; Account luôn có mục Thêm dù đã ẩn Home. Không nhập mã.
- R6 chỉ mang tên điền sẵn và cờ từng đăng nhập, không session/auto-login. Icon mở form đăng nhập ngay, có chơi khách; đăng nhập xong C8 thành công. KhôngPB dùng “Chào lại!” / “Welcome back!”.
- Version Safari16–25 dùng kiểu iOS18; ≥26/không rõ dùng hướng dẫn chung hai hình, C6 giữa mép dưới. Vì Safari26 trên máy thật có thanh Share ở giữa, không suy ra bố cục từ UA.
- Huy duyệt thử manifest không start_url trước. Nếu không tin cậy: Safari iOS tải lại đúng1 lần sau mã/snapshot/kết quả đã lưu, về Home tự mở C5; Android không tải lại. Feature3f00aa2/staging587cf55 implement fallback; QA3 và QA4 đã PASS PB/bậc trên iPhone13ProMax/iOS26.5. QA4 chờ mã2h54 rồi dùng thành công và mở lạiẩnC8. Chưa full Threads/Android/video. Video Huy 18:58 cho thấy bản không tải lại redeem410; một lần cũ200 không đủ nghiệm thu. Giải thích Safari giữ URL đầu document là suy luận từ thử nghiệm/log, chưa khẳng định nội bộ iOS.
- Huy tự quay video; không dùng lệnh chụp/quay màn hình macOS thay công cụ UI.

Bằng chứng, nhánh/commit và điểm tiếp tục: [IMPLEMENTATION_STATUS](../../outputs/homescreen-icon-2026-11-02/IMPLEMENTATION_STATUS.md).

## Còn mở
- Ảnh chụp máy thật: menu Threads, thanh Safari iOS 26, bảng Chia sẻ, menu Chrome.
- ✕ đã chốt tắt luôn thẻ và bảng mời; mục Tài khoản vẫn mở C5. 03/11 Huy chốt mục Tài khoản giữ dạng nút to, có icon game bên trái chữ.
- Copy EN.

## Bằng chứng staging mới nhất

03/11: Huy yêu cầu Codex tự QA/quay toàn luồng trên Android giả lập và iPhone thật, sau đó chỉ định cho phép dùng ADB để chạm/gõ/quay riêng giả lập. Yêu cầu này thay lựa chọn tự quay ngày02/11. [Video/bằng chứng/giới hạn](../../outputs/homescreen-icon-2026-11-02/qa/video-2026-11-03/README.md). iPhone có video liên tục10phút: PB149 → Threads sao chép link → Safari → C5/tải lại1lần → QA6/PB149/bậc2/PB37,29s PASS. Menu native qua Mirroring vẫn chưa chuyển được. Pixel8/Android16/Chrome133 có video7phút: 2ván→C3→Install→icon/PB29/bậc1 PASS; mở lạnh lần2 C8ẩn. Huy chọn hoãn đăng nhập Threads giả lập, nên chưa thử chặng AndroidThreads. Không mở rộng phạm vi production/native; chưa đổi rule/copy, chưa nghiệm thu toàn bộ.

23:00VN: iPhone13ProMax/iOS26.5 đã đi trọn Threads→Safari→iconQA5, PBblitz29/sprint155400ms/bậc1 giữ đúng; escape và homescreen redeem200. Huy bấm menu ngoàiapp trực tiếp. Safari reload1lần là cách đã thử được; khôngstart_url đơnthuần thấtbại ởvideo trước. Android/video/historycountUI và EN còn mở, chưa production/nghiệmthu toànbộ. Xem báo cáo và gallery liên kết trên.

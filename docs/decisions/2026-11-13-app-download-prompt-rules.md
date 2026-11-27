# Luật mới cho lời mời tải app iOS · 13/11/2026

- **Cập nhật QA/UAT 14/11:** [bản kiểm lại production có 26 ảnh mới](../../outputs/production-uat-rerun-2026-11-14/README.md); giới hạn máy thật/canvas và đề xuất P3 được ghi riêng, không đổi luật đã chốt.

- Trạng thái: **Đã production `4c97068` ngày 14/11 theo xác nhận phạm vi của Huy**, sau mốc staging `e237801`. Source port từ `3922045`; 173/173 suite và HTTP/artifact, backend/protocol live qua. UAT Chrome riêng đã qua trong lượt kiểm lại theo Huy cho phép, có ảnh mới; chưa máy thật, chưa so pixel canvas, chưa đối chiếu DB tracking từng ca. [Release/giới hạn](../../outputs/app-prompt-production-2026-11-14/README.md) · [Ma trận UAT](../../outputs/production-uat-2026-11-14/README.md).
- Thay một phần [quyết định 10/11](2026-11-10-app-download-popup-policy.md): "Để sau" không còn chặn vĩnh viễn; người mới trên trình duyệt thường thấy popup sau ván 1 (trước là ván 2).
- Luật đầy đủ: [APP_PROMPT_RULES.md](../../outputs/growth-retention-2026-11-13/APP_PROMPT_RULES.md). Thiết kế/chữ: [canvas](https://claude.ai/artifact/XivpZmdfupRzj5QEaNk345). Giao Codex: [PROMPT_APP_PROMPT.md](../../outputs/growth-retention-2026-11-13/PROMPT_APP_PROMPT.md).

## Lý do
Snapshot 13/11 14:40:51 VN: người dùng app (native) D1 ~42% so với web ~12%; cùng độ sâu chơi, web 15–18% so với native 47%. Từ khi popup lên production (10/11 01:20) chỉ 29% lượt iPhone đủ điều kiện thấy popup: 28% mất vì chỉ chơi Nhóm/1v1 (không có popup), 11% vì "Để sau" vĩnh viễn, phần còn lại chưa rõ (bản web cũ, thiếu sự kiện). iPhone dùng Chrome/trình duyệt khác chưa bao giờ được mời. [Số liệu](../../outputs/growth-retention-2026-11-13/aggregate_app_prompt_why.json).

## Huy chốt
1. Mời mọi trình duyệt trên iPhone/iPad và mọi app nhúng iOS; không mời Android, máy tính, người mở bằng icon.
2. Người mới (kể cả đến từ link phân phối): popup sau ván xong đầu tiên; không popup đầu vào.
3. Người quay lại: popup ngay ở Home; nếu link đưa thẳng vào ván/phòng thì sau ván đầu.
4. "Để sau": không tự hiện lại cả ngày đó; lần vào sau hiện ở Home. 3 lần liên tiếp → 3 ngày một lần.
5. Đã bấm "Tải app" mà quay lại web: nghỉ 2 ngày. Thẻ Home bấm ✕: ẩn 3 ngày.
6. Thêm lời mời ở kết quả Nhóm/1v1. Lời mời tải app ưu tiên số 1.
7. Chữ hướng "app xịn", nút giữ "Tải app miễn phí".
8. Không thêm Smart App Banner của Apple.
9. Kiểm tra bản web cũ trong bộ nhớ đệm và phần Safari chưa rõ; ghi lý do không hiện để đo đích ≥95%.

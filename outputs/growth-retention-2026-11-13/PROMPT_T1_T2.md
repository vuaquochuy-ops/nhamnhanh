# PROMPT cho Codex: T1 (lời mời "đường về") + T2 (sửa lỗi phòng 1v1) · Draft, chờ Huy duyệt

> 13/11: **phần T1 đã được thay bằng [PROMPT_APP_PROMPT.md](PROMPT_APP_PROMPT.md)** (luật Huy chốt). Phần T2 đã được thay bằng [PROMPT_VERSUS_JOIN.md](PROMPT_VERSUS_JOIN.md). File này chỉ còn để truy vết.

Đọc trước: `CURRENT.md`, `outputs/growth-retention-2026-11-13/README.md`, `docs/design/README.md`, `docs/decisions/2026-11-10-app-download-popup-policy.md`, `docs/decisions/2026-11-02-inapp-browser-escape.md`, `docs/analytics/README.md`.

## Quy tắc
- Chỉ làm trên nhánh mới từ **main hiện hành** (kiểm tra HEAD/working tree trước), worktree riêng. Không đụng nhánh `claude/analytics-timeout-20261112` hay checkout của chat khác. Không merge, không deploy production/TestFlight/App Review. Lên staging được (staging dùng DB riêng); production chỉ khi Huy duyệt và gom một lần/ngày giờ ít người.
- Giữ component và thiết kế đã duyệt (xem `docs/design/README.md`); không thêm kiểu popup mới. Không dùng ngưỡng benchmark của chế độ khác.
- Tracking thêm theo schema `engagement-v1` hiện có, giữ tương thích; không ghi dữ liệu cá nhân.

## T2 (làm trước, nhỏ): lỗi vào phòng 1v1 qua link
Dữ liệu 04–11/11: 94/356 người tới link 1v1 gặp `invite_join_failed`: `not_found` 110 lượt, `full` 58, `same_owner` 27, `expired` 25 (trường `inviteError`).
1. Tìm đường code phát `invite_join_failed` và màn lỗi hiện tại.
2. `same_owner`: người mở link của chính phòng mình → đưa về phòng/chỗ ngồi của mình, không báo lỗi.
3. `not_found`/`expired`/`full`: thay màn lỗi bằng lựa chọn dùng nút hiện có: "Tạo phòng mới" (mời lại) và "Chơi Nước Rút một mình"; ghi sự kiện cho lựa chọn đã bấm (ví dụ `invite_recover_create`, `invite_recover_solo`) kèm `inviteError`.
4. Chỉ rõ trong báo cáo: phòng chờ nằm trong RAM nên mất khi deploy (CURRENT 10–12/11); đề xuất giảm thiểu nếu có cách rẻ, **không** tự đổi kiến trúc.
5. Test: thêm test cho từng `inviteError`; chạy TS app/server + suite liên quan; kiểm trình duyệt staging 390 px với 3 tình huống (phòng mất, phòng đầy, tự mở link).

## T1: lời mời "đường về" gom một mối
Mục tiêu: người chơi web mobile thấy **một** lời mời mở app/thêm icon vào đúng lúc vừa thắng, thay vì mỗi cơ chế tự hiện riêng.
1. Lập bảng hiện trạng các popup/thẻ/thanh liên quan: app popup (in-app sau ván 1, Safari sau ván 2), homescreen card/sheet/app_bar, khảo sát (ngân sách), escape prompt. Ghi điều kiện, tần suất, khóa lưu "Để sau". Chỉ báo cáo, chưa sửa.
2. Đề xuất (trong PR/ghi chú, trước khi code) một quy tắc gom: tối đa một lời mời về app/icon mỗi ngày VN; hiện sau ván hoàn thành thứ 2 hoặc phá kỷ lục cá nhân (cái nào tới trước); không chồng khảo sát/escape; giữ nguyên chính sách đã chốt 10/11 cho Threads/in-app (sau ván đầu) nếu Huy không đổi. **Dừng ở đây và hỏi Huy nếu quy tắc gom xung đột với quyết định 10/11.**
3. Sau khi Huy duyệt: implement bằng component hiện có, thêm sự kiện: `return_invite_eligible`, `return_invite_shown`, `return_invite_action` (`app_store`/`add_icon`/`later`), kèm `inApp`, `browserContext`, số ván xong ngày đó.
4. Test: logic ngân sách/ưu tiên (unit), kiểm trình duyệt mô phỏng iPhone (Safari, in-app Threads UA) và Android Chrome trên staging; xác nhận không chồng popup và "Để sau" giữ đúng.

## Báo cáo cuối (bắt buộc)
Commit/nhánh, kiểm thử đã chạy (và cái chưa chạy), ảnh/log staging, giới hạn (chưa máy thật nếu chưa thử), rollback. Cập nhật `CURRENT.md` một dòng. Không tự đẩy production.

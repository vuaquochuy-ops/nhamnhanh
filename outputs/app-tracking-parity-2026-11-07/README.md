# Tracking app native so với web — 07/11/2026 (Draft)

**Dữ liệu cũ:** snapshot 06/11 22:41:58 VN (lastReceived 22:41:56 VN). Lần kéo mới 07/11 dừng vì ổ còn 8 GB < 12 GB. Cửa sổ: sự kiện server nhận từ 31/10 00:00 VN. Đơn vị: dòng `research_events` và visitor (bản cài/trình duyệt, không phải người). Không có visitor native nào bị gắn cờ test, nhưng bản 1.0.1 mới ở TestFlight/máy nội bộ nên gần như chắc chắn là người thử.

App: `data.browser='native'`; bản app theo `data.app` (`2026-10-20-practice-measure-v1` = App Store 1.0 (21); `2026-11-04-app-1.0.1` = 1.0.1). Mỗi visitor native được gán bản cao nhất đã gửi.

| | Web | App 1.0 | App 1.0.1 |
|---|---|---|---|
| Visitor (31/10–06/11) | ~8.800 | 8 | 12 |

Toàn bộ lịch sử chỉ có 45 visitor native.

## Kết quả theo loại sự kiện
- Chơi cơ bản (visit, screen_view, mode_select, start, first_input, finish, result_view, result_action, quit, combo, heartbeat, session_end, mastery_view, tower_save, auth_flow, layout): **cả hai bản app đều có**.
- Có ở 1.0.1, **không có ở 1.0** (khớp code): library_flow, group_flow, room_view, room_join, versus_invite, prompt_suppressed, mastery_promote, share. 1.0 có practice_flow.
- Khảo sát (survey_*): sự kiện do server ghi, không mang trường browser, nên không tách theo nền tảng được. Tuy vậy visitor native có 19 bản ghi `research_surveys` và 30 bản ghi `research_return_surveys`, nghĩa là khảo sát trong app có chạy.
- **client_error: app không bao giờ gửi.** Code chỉ nghe lỗi `window.error` trên web (`src/account/track.ts` ~dòng 378 nhánh app); app native không có hook lỗi tương đương. Lỗi/crash trong app không được đếm.
- escape_flow, homescreen_flow, page_exit: chỉ dành cho web, app không cần.

## Giới hạn
Mẫu app rất nhỏ (8–12 visitor), nên chỉ đủ để kiểm "có hay không" từng loại, không đủ để so tỉ lệ. Loại sự kiện hiếm có thể vắng mặt vì chưa ai làm hành động đó, không hẳn do thiếu tracking. Cần chạy lại khi 1.0.1 lên App Store và kéo được snapshot mới.

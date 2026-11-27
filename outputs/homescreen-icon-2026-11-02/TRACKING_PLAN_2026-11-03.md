# Đề xuất tracking: chuyển Safari/Chrome và thêm vào màn hình chính · 03/11/2026

Trạng thái: **Draft, Claude đề xuất, chờ Huy duyệt.** Đối chiếu code release `cf375ab` (16:04 VN). Quyết định liên quan: [lược bớt lời mời](../../docs/decisions/2026-11-03-homescreen-trim-prompts.md).

> **Kiểm production lúc 16:08 VN:** www.nhamnhanh.com vẫn phục vụ bundle `index-ae5c0449…`. Bundle này không có code màn hình chính. `apple-touch-icon.png` và `manifest.webmanifest` trả 404. Remote `origin/main` vẫn là `a8a0a02`, không chứa `cf375ab`. Có thể deploy web chưa xong hoặc chưa chạy. Codex cần xác nhận release trước khi làm tracking.

## 1. Hiện đang đo được gì (cf375ab)

- Event `homescreen_flow` có các action: card_eligible, card_shown/add/close, sheet_shown/add/later, guide_open (kèm guideKind, source), guide_done, install_prompt/accepted/dismissed, installed, standalone_first_open, standalone_restore_ok/failed (kèm restoreReason), snapshot_refresh_failed.
- Event `escape_flow` có các action: auto_attempt/fallback, prompt_shown/later/copy, chip_click, handoff_created/redeemed/failed/expired. Đi kèm escapeCompleted, escapePb, sourceInApp, escapeElapsedMs.
- Mọi event mang `displayMode`, `browser`, `app`. Hai event trên mang thêm `homescreenRules:'v2'`.
- Server nhận cả hai loại event và có whitelist field.

## 2. Thiếu gì

| # | Câu hỏi Huy cần trả lời | Vì sao chưa trả lời được |
|---|---|---|
| G1 | Mỗi ngày bao nhiêu người thấy, bấm, cài; tách nhóm từ app và nhóm mở thẳng | **Trang số liệu chưa có mục nào** cho hai event này, phải tự truy vấn raw |
| G2 | Nhóm từ app khác nhóm mở thẳng ra sao | Event không mang cờ `fromApp`. Không biết C3 bị bỏ qua vì rule T1 bao nhiêu lần |
| G3 | Người chơi bỏ cuộc ở bước nào trong hướng dẫn | Không đo: chuẩn bị xong hay lỗi, bấm Thử lại, đóng bảng, Safari tải lại trang, mở lại bảng sau tải lại |
| G4 | Người chơi có thật sự mở bảng Chia sẻ không | Nhãn chỉ nút (C6) ẩn vì lý do gì không được ghi. Trang bị ẩn ngay sau đó là dấu hiệu tốt nhất cho việc đã mở Chia sẻ |
| G5 | Nút ở Tài khoản có ai thấy không | Chỉ có `guide_open` source=account khi bấm, không có lượt thấy |
| G6 | Thẻ "Chào lại", form đăng nhập R6, thẻ lỗi C8 hoạt động thế nào | Không có shown/hidden; R6 không có shown/Để sau; nút ở thẻ lỗi không được đo |
| G7 | Màn lỗi khi link chuyển hết hạn (B2) xảy ra bao nhiêu | Không có shown/Thử lại/Tiếp tục chơi; nút vàng ở màn kết quả không có lượt thấy |
| G8 | Thực tế bao nhiêu người cài trên iPhone | Event từ client có thể mất (icon mở lần đầu, mạng chập). Server có dữ liệu tạo/dùng mã nhưng chưa đưa ra báo cáo |
| G9 | Người cài có quay lại nhiều hơn không | `displayMode` đã có nhưng chưa có báo cáo quay lại theo standalone/browser |

## 3. Đề xuất

### P0 · Bắt buộc để đánh giá rule v2

**P0-1 · Thêm field vào mọi event `homescreen_flow` và `escape_flow`** (thêm cả vào whitelist server):

| Field | Giá trị | Ý nghĩa |
|---|---|---|
| `fromApp` | 0/1 | Trình duyệt này đã nhận kỷ lục qua link chuyển. Lấy từ state hiện có |
| `browserContext` | inapp-ios, inapp-android, safari, chrome-android, standalone, other | Lấy từ `browserContext()`; rõ hơn `browser` cũ, không thay `browser` |
| `hsRounds` | 0, 1, 2, 3-4, 5+ | Số ván solo trên trình duyệt này, chia theo nhóm, không ghi số thô |

**P0-2 · Action mới cho `homescreen_flow`** (thêm vào `HOMESCREEN_ACTIONS`):

| Action | Khi nào | Field thêm |
|---|---|---|
| `sheet_suppressed` | Lần đầu C3 đủ điều kiện ván nhưng bị chặn vì rule. Ghi 1 lần mỗi trình duyệt | `skipReason`: from_app, prompted, closed |
| `guide_ready` | Bảng hướng dẫn chuẩn bị mã xong | `source` |
| `guide_prepare_failed` | Hiện lỗi chuẩn bị | `restoreReason`: network, payload |
| `guide_retry` | Bấm "Thử lại" trong bảng hướng dẫn | |
| `guide_close` | Đóng bảng mà chưa bấm "Đã hiểu" | `guideStage`: loading, ready, error, payload |
| `guide_reload` | Safari tải lại trang để gắn mã | `source` |
| `guide_resumed` | Bảng tự mở lại sau khi tải lại | `source` |
| `hint_hidden` | Nhãn chỉ nút ẩn | `hintReason`: hidden, blur, tap, timeout |

**P0-3 · Mục mới trong trang số liệu admin: "Chuyển trình duyệt & màn hình chính".**
- Chọn theo ngày, giờ VN, có cờ loại test như các mục khác.
- Đếm theo **thiết bị** (visitor) và theo **lượt** (event).
- Bảng 1, chuyển từ app:
  - Popup hiện → Để sau / Sao chép link → mã tạo → mã dùng (redeemed) → hết hạn/lỗi.
  - Tách theo `sourceInApp`.
  - Tách Android tự chuyển (auto_attempt → redeemed) với popup.
- Bảng 2, thêm màn hình chính, tách `fromApp` 0/1 và iPhone/Android:
  - card_eligible → card_shown → card_add.
  - sheet_shown → sheet_add.
  - guide_open (theo source) → guide_ready → guide_done → hint_hidden=hidden → standalone_first_open → restore_ok.
  - Kèm card_close, sheet_suppressed theo lý do, restore_failed theo lý do.
- Bảng 3, số liệu từ server, không phụ thuộc client (G8): số mã màn hình chính được tạo, đã dùng, hết hạn, dùng lại bị từ chối (410). Số mã chuyển từ app được tạo, đã dùng, hết hạn.
- Chỉ đọc, không đổi công thức các mục khác. Tính theo cách cache/report hiện có, không làm báo cáo chậm thêm đáng kể. Codex đo thời gian trước và sau.

### P1 · Nên có

| Action | Event | Khi nào |
|---|---|---|
| `account_entry_shown` | homescreen_flow | Nút ở Tài khoản hiện, 1 lần mỗi lần mở trang |
| `welcome_shown` | homescreen_flow | Thẻ C8 hiện; `restoreReason` nếu lỗi |
| `welcome_login_shown` / `welcome_login_later` | homescreen_flow | Form R6 hiện / bấm "Để sau, chơi khách" |
| `welcome_error_continue` / `welcome_error_login` | homescreen_flow | Nút trên thẻ lỗi C8 |
| `chip_shown` | escape_flow | Nút vàng ở màn kết quả hiện, 1 lần mỗi màn kết quả |
| `arrival_error_shown` / `arrival_retry` / `arrival_continue` | escape_flow | Màn lỗi B2 và hai nút |

**P1 · Báo cáo quay lại:** trong mục trên, thêm số thiết bị có ván chơi ở `displayMode=standalone` sau ngày cài, D1 và D7. So với nhóm cùng `card_shown` mà chưa cài. Ghi rõ đây là so sánh quan sát, không phải nhân quả.

### Không làm

- Không ghi URL, mã chuyển, UA đầy đủ, tên đăng nhập vào event.
- Không đổi tên action cũ. Không đổi rule hiển thị.
- Không backfill dữ liệu cũ.

## 4. Kiểm thử Codex cần chạy

- Unit cho các field mới (fromApp, browserContext, hsRounds) và từng action mới bắn đúng lúc, đúng một lần khi có quy định 1 lần.
- Server: whitelist giữ field hợp lệ, bỏ giá trị lạ.
- Report fixture có số liệu biết trước, đếm thiết bị và lượt đúng, cờ test loại đúng.
- TS app/server, export, các suite homescreen/escape/report hiện có. Ghi lỗi baseline cũ và lỗi mới.
- Staging trước, kiểm event thật đi vào DB staging. Production chỉ khi Huy ra lệnh riêng.

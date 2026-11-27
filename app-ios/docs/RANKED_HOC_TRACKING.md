# Đo Đấu hạng + Học Hành (ranked-hoc-measure-v1)

- Ngày: 17/11/2026. Huy duyệt "Duyệt, làm hết" theo bản rà soát `outputs/staging-qa-2026-11-16/tracking-audit.md` (hub).
- Nhãn app mới: `2026-11-17-ranked-hoc-tracking`. Server vẫn nhận `2026-11-13-app-prompt-v3` và mọi nhãn cũ.
- Danh sách sự kiện, giá trị hợp lệ và bộ lọc server dùng chung: `src/engine/rankedHocMeasure.ts`.
- Không ghi tên, mã phòng, phép tính hay số đã gõ. Mọi trường là số đếm, cờ 0/1 hoặc giá trị trong danh sách cố định.
- Server bỏ trường sai và giữ phần còn lại của sự kiện, nên một giá trị lạ không chặn cả gói 40 sự kiện.
- Kiểm thử: `cd server && npm run test:ranked-hoc-measure`. Bài này đưa 35 sự kiện đúng dạng thật qua `ingestEvents` và hai báo cáo admin.

## Sửa dữ liệu đang ghi sai

| Trước | Sau |
|---|---|
| Server cắt `rankedDifficulty` của 6/7 bộ đề vì tên bộ đề mới chưa có trong danh sách hợp lệ | Nhận tên bộ đề mới. Thêm `rankedPool` (mã bộ đề) và `rankedPoolVersion` |
| `screen`/`origin` = `ranked`, `hoc-hanh` bị xoá khỏi sự kiện | Đã thêm vào danh sách hợp lệ |
| Sự kiện server Đấu hạng không gắn tài khoản và luôn ghi thiết bị là máy tính | Gắn `account`. Client gửi `device` khi vào hàng chờ. Thêm nhãn `app` |
| `score` Học Hành bị làm tròn (8,5 thành 9) | Thêm `score2` = điểm × 2, là số nguyên |
| `rankedReason='account_deleted'` bị cắt | Đã nhận |
| Học Hành không tính vào D1/D7 chung, không vào phễu lần chơi đầu | Báo cáo engagement tính `hoc_hanh_start` là một lần chơi. `GAME_SCREENS` có thêm `ranked` và `hoc-hanh` |
| Không sự kiện nào có ngôn ngữ | Mọi sự kiện client có `lang` (`vi`/`en`) |

## Đấu hạng

### Server ghi

| Sự kiện | Khi nào | Trường mới |
|---|---|---|
| `ranked_queue_join` | Vào hàng chờ | `rankedRequeue` = 1 khi được tự đưa lại hàng chờ vì đối thủ rời màn "Đã tìm thấy" |
| `ranked_queue_cancel` | Rời hàng chờ | `rankedCancelVia` = `button` / `disconnect` / `found_leave`. Trước đây chỉ ghi khi bấm nút Huỷ |
| `ranked_lock` | Huỷ lần thứ 3 trong 10 phút | `rankedCancelVia` |
| `ranked_queue_blocked` (mới) | Bị từ chối vào hàng chờ | `rankedBlock` = `session` / `other_window` / `other_queue` / `restricted` / `locked` / `name` |
| `ranked_match_aborted` (mới) | Trận vỡ trong 3 giây ở màn "Đã tìm thấy" | `rankedRole` = `left` / `left_by_other`, `rankedWaitMs`, `bot` |
| `ranked_match_found` | Ghép được trận | `rankedPool`, `rankedPoolVersion` |
| `ranked_match_end` | Hết trận | `rankedMatch` (mã trận), `ms`, `correct`, `wrong`, `rankedSkipped`, `rankedBestCombo`, `rankedMeanMs`, `rankedPool` |
| `ranked_rematch` (mới) | Thách lại | `rankedAction` = `sent` / `accepted` / `room` / `expired` |

Không có sự kiện riêng cho việc gộp lịch sử khách vào tài khoản. Admin đếm số này trực tiếp từ bảng `ranked_claims`.

### Máy người chơi ghi

| Sự kiện | Khi nào | Trường |
|---|---|---|
| `ranked_view` | Mỗi lần đổi trang: sảnh, các bậc, lịch sử, bảng | `rankedPage`. Lần đầu có thêm `rankedOrigin` = `menu` / `versus` / `leaderboard` / `resume` |
| `ranked_search_tap` | Bấm Tìm trận | `rankedBlock: 'name'` khi chưa nhập tên |
| `ranked_found_view` | Màn "Đã tìm thấy" hiện | `bot`, `rankedGap`, `rankedDifficulty` |
| `ranked_result_view` | Màn kết quả hiện | `rankedMatch`, `rankedResult`, `bot`, `rankedPromoted`, `rankedPlacedNow`, `fromHistory`. `rankedOrigin` = `resume` khi mở sau tải lại |
| `ranked_result_action` | Bấm nút sau trận | Thêm `rankedMatch`, `bot`, `rankedResult`. Riêng nút luyện có `skill` và `practiceVisit` |
| `ranked_reveal` | Màn lên bậc/xếp lớp | `rankedAction` = `shown` / `continue`, `rankedAfterTier`, `rankedViewMs` |
| `ranked_review` | Lọc câu Sai/Chậm/Tất cả, luyện một câu, luyện dạng yếu | `rankedAction`, `rankedFilter`, `skill`, `rankedMatch` |
| `ranked_history_more` | Bấm "Xem thêm" ở lịch sử | `rankedHistoryRows` |
| `ranked_rules` | Mở/đóng ⓘ luật | `rankedAction` = `open` / `close` |
| `ranked_guest_card` | Thẻ khách hiện; bấm Tạo tài khoản hoặc Đăng nhập | `rankedAction`, `rankedSurface` = `hub` / `result` / `board` |
| `ranked_resume` | Tải lại giữa trận rồi mở kết quả | `rankedResume` = `found` / `missing`, `rankedTries` |
| `ranked_forfeit` | Hộp "Rời trận sẽ tính thua" | `rankedAction` = `open` / `stay` / `leave` |
| `leaderboard_tab` | Đổi tab ở Bảng xếp hạng | `leaderboardTab` = chế độ hoặc `ranked` |

Nối Đấu hạng với luyện tập: nút "Luyện" sau trận ghi `practiceVisit`. Mã này trùng với `visit` của các sự kiện luyện tập. Nguồn luyện vẫn ghi là `internal` để không đổi danh sách nguồn của luyện tập.

## Học Hành

| Sự kiện | Trường mới |
|---|---|
| `hoc_hanh_open` | `hocOrigin` = `home_tile` / `desktop_nav` |
| `hoc_hanh_card` | `hocVia` = `tap` / `key` (phím ↑/↓/Esc). `hocAction` = `detail` / `collapse` cho nút Chi tiết/Thu gọn |
| `hoc_hanh_howto` | `hocAction` = `open` / `step` / `complete` / `play` / `close`, `step`, `steps`, `viewMs` |
| `hoc_hanh_finish` | `score2`, `timeout` (số câu hết giờ), `answered`, `hocReceipt` = `live` / `retry`. `attemptNo` lấy theo đúng vé đã nộp. Lượt gửi bù sau mất mạng nay cũng được ghi |
| `hoc_hanh_view` (mới) | `hocView` = `map` / `howto` / `replay` / `result` / `award`. Lần mở bản đồ đầu có `loadMs`; lỗi tải có `hocError: 1` |
| `hoc_hanh_replay` (mới) | `hocAction` = `best` / `recent` / `all` / `replay`, `hocWhich` |
| `hoc_hanh_result` (mới) | `hocAction` = `shown` / `next` / `replay` / `map` / `retry`, `result`, `score2` |
| `hoc_hanh_save` (mới) | `hocAction` = `saved` / `failed`, `tries`, `waitMs` |
| `hoc_hanh_award` (mới) | `grade`, `hocAction` = `shown` / `continue` / `login`, `auth` |

Không có sự kiện riêng cho việc gộp tiến trình khách vào tài khoản (`claimHocHanh`). Tiến trình nằm trong bảng `hoc_hanh_progress`.

## Admin

- Tab 1v1 có thêm hai bảng:
  - **Đấu hạng · hành vi (tracking từ 17/11)**:
    - lượt bấm và lượt vào chờ;
    - lượt bị từ chối;
    - % lượt tìm gặp người thật, tính trên lượt vào chờ;
    - huỷ chờ theo đường và thời gian chờ;
    - số lần khoá;
    - trận vỡ;
    - lý do kết thúc, lên/xuống bậc, phân bố bậc, thiết bị;
    - tỷ lệ từng nút sau trận trên số lần thấy kết quả;
    - trang, nguồn, luật, thẻ khách, thách lại, rời trận, tải lại.
  - **Đấu hạng · quay lại theo thiết bị**: D1/D7, quay lại chơi và quay lại Đấu hạng.
- Bảng số trận theo ngày (`byDay`) trước đây đã tính nhưng không hiện, nay đã hiện.
- Tab Học Hành có thêm bảng **Học Hành · hành vi**:
  - tỷ lệ hết giờ;
  - kết quả gửi bù;
  - mở thẻ, cách làm (mở/làm xong);
  - xem lại, màn kết quả, giấy khen;
  - lưu điểm, tải bản đồ;
  - nguồn mở, ngôn ngữ.
- Các cột mới chỉ có dữ liệu từ khi bản có nhãn `2026-11-17-ranked-hoc-tracking` chạy. Trước mốc đó để trống, không coi là 0.

## Giới hạn đã biết

- Phòng thách lại sau Đấu hạng vẫn dùng luật `vs6`, arm `legacy`. Vì vậy các trận này vẫn nằm trong báo cáo 1v1 thường. Muốn tách được thì dựa vào `ranked_rematch` `room`.
- D1/D7 engagement chung giờ tính cả `hoc_hanh_start`. Số đã chốt trước đây có thể nhích nhẹ ở các ngày đã có Học Hành.
- Lượt gửi bù có thể bị ghi hai lần nếu cùng lúc vừa gửi bù ở Home vừa gửi trực tiếp ở màn kết quả. Trường hợp này hiếm. Bảng `hoc_hanh_attempts` vẫn là nguồn sự thật.
- `device` của sự kiện server là loại thiết bị client tự báo khi vào hàng chờ. Client cũ không gửi, nên vẫn ghi mặc định là máy tính.

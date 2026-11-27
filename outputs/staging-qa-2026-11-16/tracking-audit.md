# Audit tracking: Đấu hạng + Học Hành

- Ngày: 17/11/2026. Chỉ đọc code, không sửa code, không kéo dữ liệu thật.
- Code: `work/web-production-20261116`, HEAD `7037283` (production main vừa deploy).
- Nguồn spec: `docs/product/ranked-versus-draft.md` §10, `docs/product/hoc-hanh-spec.md` §8, quy ước trong `CLAUDE.md` + `docs/PRACTICE_TRACKING.md` của worktree (không ghi số đã gõ/phím, chống trùng, mã ván, nhãn schema/app, giữ nhãn cũ).
- Trạng thái mọi đề xuất bên dưới: **Draft**, chưa được Huy duyệt.
- **Cập nhật 17/11 ~05:50:**
  - Huy duyệt "Duyệt, làm hết".
  - Đã triển khai trên staging `b4704b9`, chưa lên production. Mô tả đầy đủ: `docs/RANKED_HOC_TRACKING.md` trong game.
  - Hai mục làm khác đề xuất: R19 và H15 (gộp lịch sử/tiến trình khách) đọc từ bảng dữ liệu, không thêm sự kiện riêng; R14 chưa tách phòng thách lại khỏi báo cáo 1v1.

## 0. Tóm tắt dễ hiểu

1. Đã có: 5 sự kiện Đấu hạng (4 do server ghi, 1 do máy người chơi) và 5 sự kiện Học Hành. Server nhận đủ cả 10 loại, **không có loại nào bị từ chối cả gói**.
2. Nhưng có **dữ liệu bị server lặng lẽ cắt bỏ hoặc ghi sai** (mục 3): độ khó trận đấu hạng gần như luôn mất, tên màn `ranked`/`hoc-hanh` bị xoá khỏi mọi sự kiện, điểm Học Hành bị làm tròn (8,5 → 9), sự kiện server không gắn tài khoản và ghi sai thiết bị.
3. Đấu hạng và Học Hành **không được tính vào phễu lần chơi đầu (activation)** và D1/D7 chung, vì hai màn này không nằm trong danh sách "màn game".
4. Admin đã có khối "Đấu hạng" (trong tab 1v1) và khối "Học Hành" riêng. Khối Đấu hạng chỉ đọc bảng trận, **không dùng tới các sự kiện tracking** (huỷ chờ, khoá, nút sau trận…), thiếu D1/D7 và nhiều chỉ số trong spec.
5. Nhiều thao tác trên giao diện mới chưa đo (xem mục 2).

## 1. Sự kiện đang có

Cột "Server nhận": loại sự kiện có trong `ENGAGEMENT_EVENTS` (`src/engine/engagement.ts:7`), được `server/research.ts:119` chấp nhận; trường được giữ theo lọc ở `server/research.ts:142-157`.

### 1.1 Đấu hạng

| Sự kiện | Bắn ở đâu | Trường | Server nhận? | Admin đọc? |
|---|---|---|---|---|
| `ranked_queue_join` | Server `server/index.ts:644` (trong `rankedJoin`) | `rankedRating`, `rankedRD`, `rankedPlacement`, `auth`, `rankedSource:'server'` | Có, đủ trường | Không |
| `ranked_queue_cancel` | Server `server/index.ts:652` (chỉ khi bấm Huỷ lúc đang chờ) | `rankedWaitMs` | Có | Không |
| `ranked_lock` | Server `server/index.ts:653` (huỷ lần 3 trong 10 phút) | `rankedCancelCount:3` | Có | Không |
| `ranked_match_found` | Server `server/index.ts:679` (mỗi người thật trong trận) | `bot`, `rankedWaitMs`, `rankedGap`, `rankedDifficulty` | Có, **nhưng `rankedDifficulty` bị cắt** (mục 3) | Không |
| `ranked_match_end` | Server `server/index.ts:686` (`finishRanked`) | `bot`, `rated`, `rankedBefore/After`, `rankedBeforeTier/AfterTier`, `rankedPromoted/Demoted/PlacedNow`, `rankedResult`, `rankedReason` | Có; `rankedReason='account_deleted'` bị cắt | Không |
| `ranked_result_action` | Client `src/screens/ranked/RankedFlow.tsx:103` (gọi ở dòng 110, 135, 148) | `rankedAction` = search_again / rematch / history / hub / practice | Có | Không |
| `start`/`play_ready`/`first_input`/`first_submit`/`heartbeat`/`finish`/`quit`/`page_exit` (mode `versus`, `rules:'vs6-pool'`) | Client `src/net/useVersus.ts:129` (`beginPlay`), kết thúc ở 225-238, 278, 385, 406 | Bộ đo ván chuẩn: thời gian, câu theo kỹ năng/độ khó, combo, activeMs… | Có | Báo cáo 1v1 **loại** luật `vs6-pool` (`server/versusMetrics.ts:7`) → không ai đọc |

Dữ liệu sự thật (không phải tracking): bảng `ranked_matches`, `ranked_answers`, `ranked_ratings` (`server/ranked/store.ts`). `server/ranked/report.ts` chỉ đọc `ranked_matches`.

### 1.2 Học Hành

| Sự kiện | Bắn ở đâu | Trường | Server nhận? | Admin đọc? |
|---|---|---|---|---|
| `hoc_hanh_open` | Client `App.tsx:545` (ô Home), `App.tsx:630` (thanh bên máy tính) | Không có trường riêng (không biết mở từ đâu) | Có | Có — bước "Mở Học Hành" trong phễu (`server/hocHanh/report.ts:43`) |
| `hoc_hanh_card` | Client `src/hocHanh/Screen.tsx:31` (`choose`: chạm màn trên bản đồ, **cả phím ↑/↓/Esc trên máy tính**) | `levelNo`, `kind`, `nacId`, `configVersion` | Có | Không |
| `hoc_hanh_howto` | Client `src/hocHanh/Screen.tsx:61` (bấm "Xem cách làm") | như trên | Có | Có — cột "Thiết bị mở cách làm" (`report.ts:20`) |
| `hoc_hanh_start` | Client `src/hocHanh/useAttempt.ts:42` (hết đếm ngược) | `levelNo`, `kind`, `nacId`, `ticketId`, `configVersion`, `attemptNo` | Có | Gián tiếp — dùng để lọc theo nguồn và tính "quay lại" (`report.ts:14, 42`) |
| `hoc_hanh_finish` | Client `src/hocHanh/Screen.tsx:39` (chỉ khi **server trả biên nhận**) | `levelNo`, `ticketId`, `attemptNo`, `result`, `n`, `counted`, `wrong`, `skip`, `late`, `score`, `passedBefore` | Có; **`score` bị làm tròn** | Không (báo cáo đọc bảng `hoc_hanh_attempts`) |

Dữ liệu sự thật: `hoc_hanh_attempts` (mỗi lượt, kết quả, điểm, thiết bị), `hoc_hanh_progress`, `hoc_hanh_state` (`server/hocHanh/store.ts`). Học Hành **không dùng `beginPlay`**, nên không có `start/finish/heartbeat/first_input/activeMs` chuẩn.

## 2. Còn thiếu (so với spec và giao diện hiện có)

Mọi đề xuất: gửi qua `trackEngagement` (client) hoặc `rankedTelemetry` (server), không chứa tên, mã phòng, số đã gõ, phép tính. Cần thêm trường vào allowlist `server/research.ts` và **thêm nhãn app mới** (`APP_VERSION` hiện vẫn là `2026-11-13-app-prompt-v3`, chưa đổi khi ra Đấu hạng/Học Hành), giữ mọi nhãn cũ.

### 2.1 Đấu hạng — lỗ hổng trong đo hiện có (nên sửa trước)

| # | Thiếu | Vì sao quan trọng | Đề xuất |
|---|---|---|---|
| R1 | Huỷ chờ do **đóng tab / mất mạng** không ghi (`rankedDisconnect`, `server/index.ts:656`, gọi từ 125, 285) | Tỷ lệ bỏ hàng chờ và thời gian chờ chịu được bị đếm thiếu — chính là chỉ số "huỷ chờ sau bao lâu" của spec §10 | Ghi `ranked_queue_cancel` với `rankedCancelVia: 'button'|'disconnect'|'found_leave'`; ghi `ranked_lock` cả ở đường này |
| R2 | Rời trong 3 giây "Đã tìm thấy" (`server/index.ts:649`) không ghi; đối thủ bị đưa lại hàng chờ → **thêm một `ranked_queue_join`** (`index.ts:663`) | Đếm trùng lượt vào chờ, không biết bao nhiêu trận vỡ trước khi bắt đầu | `ranked_match_aborted` (`rankedWaitMs`, `bot`, `rankedRole:'left'|'left_by_other'`); thêm `rankedRequeue:1` cho lần vào lại |
| R3 | Bị từ chối vào hàng chờ (đang khoá, mở cửa sổ khác, bị hạn chế, hết phiên — `index.ts:635-642`) không ghi | Không biết bao nhiêu người bấm "Tìm trận" mà không vào được | `ranked_queue_blocked` với `rankedBlock: 'locked'|'other_window'|'restricted'|'session'|'name'` |
| R4 | Sự kiện server **không có mã trận** | Không nối được `ranked_match_end` với `ranked_matches`, với ván client, với nút sau trận | Thêm `rankedMatch` (UUID, regex riêng) vào found/end/result_action; client lấy từ `v.currentResultId()` / `result.id` |
| R5 | `ranked_result_action` không có mã trận, không biết đối thủ là Máy | "Thách lại" với Máy là giả lập (`RankedFlow.tsx:135-139`) nhưng đếm như thật | Thêm `rankedMatch`, `bot`, `rankedResult` |
| R6 | `ranked_match_end` thiếu thời lượng, số câu đúng/sai, bộ đề | Khó chỉnh độ dài trận và độ khó theo bậc | Thêm `ms`, `correct`, `wrong`, `rankedPool` (id), `rankedPoolVersion` |

### 2.2 Đấu hạng — giao diện chưa đo

| # | Thao tác | Vì sao quan trọng | Sự kiện đề xuất (trường) | Bắn ở đâu |
|---|---|---|---|---|
| R7 | Mở sảnh Đấu hạng, đến từ đâu | Phễu: mở sảnh → bấm Tìm trận → vào trận | `ranked_view` (`rankedPage:'hub'|'tiers'|'history'|'board'|'match'`, `origin:'menu'|'versus'|'leaderboard'|'resume'`) | `RankedFlow` khi đổi `page`/`detail` |
| R8 | Bấm "Tìm trận" ở client (kể cả bị chặn vì chưa nhập tên/đang khoá) | So bấm vs server nhận; lỗi tên khách | `ranked_search_tap` (`rankedBlocked:'name'|'locked'|'offline'|none`) | `search()` `RankedFlow.tsx:104` |
| R9 | Màn "Đã tìm thấy" đã hiện | Biết có ai thấy thẻ đối thủ rồi mới rời | `ranked_found_view` (`bot`, `rankedGap`) | khi `found` hiện |
| R10 | Màn kết quả đã hiện (không có `result_view` cho Đấu hạng) | Mẫu số cho "Tìm trận tiếp", "Thách lại", "Luyện" | `ranked_result_view` (`rankedMatch`, `rankedResult`, `rankedPromoted`, `rankedPlacedNow`, `fromHistory:0/1`) | effect `seenResult` `RankedFlow.tsx:85` |
| R11 | Màn lên bậc / xếp lớp (LevelReveal) hiện và bấm "Tiếp tục" | Đo khoảnh khắc thưởng; người có bỏ qua không | `ranked_reveal` (`action:'shown'|'continue'`, `rankedAfterTier`, `ms` xem) | `LevelReveal` `RankedResultView.tsx:121-138` |
| R12 | Lọc câu Sai/Chậm/Tất cả, bấm luyện **một câu** hoặc "Luyện dạng yếu" | Biết người có xem lại câu sai không | `ranked_review` (`filter`, `action:'practice_question'|'practice_weak'`, `skill`) | `RankedResultView.tsx:107, 109, 116` |
| R13 | Luyện từ kết quả: practice nhận `measureSource:'internal'`, không nối trận (`App.tsx:539`) | Không đo được "đấu hạng → luyện → quay lại đấu" | Truyền `measureSource:'ranked'` + `sourcePlay`/`rankedMatch` vào practice_flow | `App.tsx:539` |
| R14 | Thách lại người thật: gửi, được đồng ý, phòng bạn bè tạo | Phòng thách lại dùng luật `vs6`, arm `legacy` (`index.ts:629`) → lẫn vào báo cáo 1v1 thường | `ranked_rematch` (`action:'sent'|'accepted'|'room'|'expired'`) server-side; gắn `origin:'ranked_rematch'` cho phòng | `rankedRematch` `index.ts:623-632` |
| R15 | Các bậc, Lịch sử ("Xem thêm"), mở trận cũ, Phong độ | Biết trang nào được dùng để giữ/bỏ | Gộp vào `ranked_view` (R7) + `ranked_history_more` | `RankedFlow.tsx:150-151`, `RankedHub.tsx` |
| R16 | Nút ⓘ luật | Người mới có đọc luật không | `ranked_rules` (`action:'open'|'close'`) | `RankedFlow.tsx` nút info |
| R17 | Thẻ khách "Tạo tài khoản"/"Đăng nhập" (`RankedGuestCard.tsx:15-16`), tab Đấu hạng ở Bảng xếp hạng | Đo chuyển khách → tài khoản do Đấu hạng; `auth_flow open` hiện không có nguồn | `ranked_guest_card` (`action:'shown'|'register'|'login'`, `surface:'hub'|'result'|'board'`); `leaderboard_tab` (`tab:'ranked'`) | GuestCard, `LeaderboardScreen.tsx:127` |
| R18 | Tải lại giữa trận rồi mở lại kết quả (`rankedResume`, `RankedFlow.tsx:72-74`) | Biết reload giữa trận nhiều không (đang bị tính thua) | `ranked_resume` (`status:'found'|'missing'`, số lần thử) | effect resume |
| R19 | Gộp lịch sử khách vào tài khoản (`ranked_claims`, `store.ts:89-105`) | Đo người giữ điểm khi đăng ký | `ranked_claim` server-side (`matches` đã gộp) | `claimRanked` |
| R20 | Rời trận (hộp "Rời trận sẽ tính thua") | Có `quit` ván, nhưng không biết bấm "Tiếp tục đấu" bao nhiêu | `ranked_forfeit` (`action:'open'|'stay'|'leave'`) | modal `exitConfirm` |

### 2.3 Học Hành — lỗ hổng trong đo hiện có

| # | Thiếu | Vì sao | Đề xuất |
|---|---|---|---|
| H1 | `hoc_hanh_finish` chỉ ghi khi biên nhận về **trong lúc còn mở Học Hành**. Lượt gửi bù khi vào lại (`retryPending`, `src/hocHanh/client.ts:23`, gọi ở `Screen.tsx:28`) **không ghi** | Mất finish đúng các lượt mất mạng | Ghi `hoc_hanh_finish` cho mọi receipt của `retryPending`, thêm `late:1`/`receiptVia:'retry'` |
| H2 | Hết giờ bị gộp vào `wrong` (`src/hocHanh/attempt.ts:42`) | Không tách "không kịp" với "sai" — quan trọng để chỉnh ngân sách giây | Thêm `timeout` (đếm) vào Score/receipt và finish |
| H3 | `score` bị làm tròn (mục 3) | Phân biệt 8,5 với 9 (ngưỡng mastery 8 vs ≥9) | Gửi `score2 = score*2` (số nguyên) |
| H4 | `hoc_hanh_open` không có nguồn | Không biết ô Home hay thanh bên kéo người | Thêm `origin:'home_tile'|'desktop_nav'` |
| H5 | `hoc_hanh_card` bắn cả khi bấm phím ↑/↓ | Số "mở thẻ" bị thổi phồng trên máy tính | Thêm `via:'tap'|'key'`, hoặc chỉ ghi khi dừng lại |
| H6 | `attemptNo` lấy từ `ticket` hiện tại; khi Chơi lại có thể lệch vé | Sai "số lượt tới khi qua" nếu đọc từ sự kiện | Lấy `attemptNo` theo `submission.ticketId` |

### 2.4 Học Hành — giao diện chưa đo

| # | Thao tác | Vì sao | Sự kiện đề xuất (trường) | Bắn ở đâu |
|---|---|---|---|---|
| H7 | Bản đồ đã hiện (lần đầu, quay lại), chuyển lớp cũ (gói lớp) | Biết bản đồ có tải được/chậm không; người có xem lớp cũ | `hoc_hanh_view` (`view:'map'|'howto'|'replay'|'result'|'award'`, `levelNo`, `loadMs`, `error:0/1`) | `Screen.tsx` theo `view`, `load()` |
| H8 | Thẻ màn "Chi tiết"/"Thu gọn" | Đọc chi tiết có giúp qua màn | `hoc_hanh_card` thêm `action:'detail'|'collapse'` | `LevelCard.tsx:22, 25` |
| H9 | Xem cách làm: số bước đã làm, làm xong, bấm Chơi từ đó, đóng giữa chừng | Biết hướng dẫn có được làm hết và có giúp qua màn | `hoc_hanh_howto` thêm `action:'step'|'complete'|'play'|'close'`, `step`, `steps`, `ms` (không ghi số gõ) | `Howto.tsx` |
| H10 | Xem lại (Replay): mở, chọn Tốt nhất/Gần nhất, "Xem cả N câu", "Chơi lại màn" | Xem lại có dẫn tới chơi lại/qua màn | `hoc_hanh_replay` (`action`, `which`, `levelNo`) | `Replay.tsx:18-29`, `Screen.tsx:61` |
| H11 | Kết quả: hiện điểm, "chạm để đi tiếp", Chơi lại, Về bản đồ, Thử lại gửi | Đo nhịp sau lượt | `hoc_hanh_result` (`action:'shown'|'next'|'replay'|'map'|'retry'`, `result`) | `Outcome.tsx:25-33` |
| H12 | Chơi lại giữa lượt / Thoát / Ẩn tab: có trong `result` của finish nhưng chỉ khi gửi được | Có H1 là đủ; thêm `answered` (số câu đã làm khi dừng) | thêm `answered` vào finish | `useAttempt.ts` |
| H13 | Mất mạng: "Chưa lưu được", số lần thử, thời gian tới khi có biên nhận | Đo độ tin cậy lưu điểm | `hoc_hanh_save` (`status:'failed'|'retry'|'saved'`, `tries`, `waitMs`) | `submit()` `Screen.tsx:34-41`, effect retry dòng 52 |
| H14 | Giấy khen: hiện, Tiếp tục, "Đăng nhập để ghi tên" | Khoảnh khắc thưởng + chuyển khách → tài khoản | `hoc_hanh_award` (`grade`, `action:'shown'|'continue'|'login'`, `auth`) | `Award.tsx:27-28`, `Map.tsx:52` |
| H15 | Khách → tài khoản: gộp tiến trình (`claimHocHanh`, `server/hocHanh/store.ts:72-82`) | Biết bao nhiêu người giữ được tiến trình | `hoc_hanh_claim` server-side (`levels` đã gộp) | store claim |
| H16 | Ngôn ngữ Anh/Việt | **Không sự kiện nào trong toàn app gửi ngôn ngữ** (`track.ts` envelope không có) | Thêm `lang:'vi'|'en'` vào envelope `enqueue` (`src/account/track.ts`), allowlist `['vi','en']` | `track.ts` |

### 2.5 Chung cho cả hai

| # | Thiếu | Vì sao | Đề xuất |
|---|---|---|---|
| G1 | `ranked` và `hoc-hanh` không có trong `GAME_SCREENS` (`src/engine/activation.ts:4`) | Người mới mà ván đầu là Đấu hạng/Học Hành **không vào phễu activation**; `game_visit`/`game_interaction` không bắn | Thêm hai màn vào `GAME_SCREENS` (nhãn activation mới, không đổi số cũ) |
| G2 | D1/D7 của báo cáo chung chỉ tính `first_input`/`finish`; Học Hành không có hai sự kiện đó | Người chỉ chơi Học Hành bị coi là "không quay lại" ở báo cáo engagement | Hoặc cho Học Hành `first_input` theo ticket, hoặc báo cáo chung tính thêm `hoc_hanh_start` |
| G3 | Ván Đấu hạng nằm chung `mode:'versus'` ở báo cáo engagement theo chế độ | Lẫn 1v1 bạn bè và xếp hạng | Báo cáo tách theo `rules` (`vs6-pool`) |

## 3. Dữ liệu bị server cắt hoặc ghi sai (âm thầm)

Không có sự kiện nào bị từ chối cả gói (mọi loại đều trong `ENGAGEMENT_EVENTS`, mode chỉ là `versus` hoặc trống, không thiếu `play`). Nhưng:

| Mức | Vấn đề | Chỗ | Hậu quả |
|---|---|---|---|
| **Cao** | `rankedDifficulty` gửi tên bộ đề mới (`Lớp 1–3`, `Lớp 4–6`, `Lớp 7–8`, `Lớp 9–10`, `Lớp 11–12`, `Đại học`, `Học hàm + Thiên tài` — `src/engine/rankedPools.ts:10-16`), allowlist vẫn là tên cũ (`Tiểu học / THCS`, `THPT`, `Đại học`, `Học hàm` — `server/research.ts:149`) | `index.ts:679` | Chỉ trận `Đại học` giữ được; **6/7 bộ đề mất trường độ khó** |
| **Cao** | Giá trị `screen`/`origin` = `ranked`, `hoc-hanh` không có trong allowlist (`research.ts` khối `allowed`, mục `screen`, `origin`) | `trackScreen` `App.tsx:216`; mọi sự kiện trên hai màn này mang `screen` theo màn đang mở | `screen_view` của hai màn lưu **không có tên màn**; mọi sự kiện Đấu hạng/Học Hành phía client mất `screen`; báo cáo "màn cuối trước khi đóng" gộp vào ô trống |
| **Cao** | Sự kiện server (`rankedTelemetry`, `index.ts:621`) không truyền `account` → server đặt `user_id = null` (`research.ts:265`); `device` không truyền → mặc định `desktop` | `index.ts:621` | Không tách tài khoản/khách cho queue/found/end (trừ `auth` ở queue_join); **mọi sự kiện server ranked bị ghi là desktop** |
| Trung bình | `score` Học Hành là bội số 0,5 (`scoreFor`, `src/hocHanh/config.ts:9`) nhưng `number()` làm tròn (`research.ts:43, 136`) | `Screen.tsx:39` | 8,5 lưu thành 9 trong sự kiện (bảng attempts vẫn đúng) |
| Thấp | `rankedReason='account_deleted'` không trong allowlist | `research.ts:148` | Mất lý do kết thúc khi xoá tài khoản |
| Thấp | Sự kiện server không có `app`, `browser`, `lang`, `source` | `index.ts:621` | Không lọc được theo bản app |

Rủi ro chung đáng biết: `ingestEvents` từ chối **cả gói 40 sự kiện** nếu một sự kiện sai, và client giữ nguyên gói khi lỗi 400 (`src/account/track.ts` `flushTracking`) → một sự kiện sai định dạng sẽ chặn hàng đợi tới 7 ngày. Hiện không thấy sự kiện nào sai; mọi sự kiện mới phải test qua `ingestEvents` trước khi phát hành.

## 4. Admin

### Đấu hạng (`server/ranked/report.ts`, hiện ở tab 1v1 `server/researchAdmin.ts:177`)
Có: số trận, người thật vs Máy, % gặp người thật, chờ trung vị, số danh tính, số đã xếp lớp, trận/phiên trung vị, tỷ lệ thắng Máy theo dải điểm. `byDay` có tính nhưng **không hiển thị**.

Thiếu so với spec §10:
- % **lượt tìm** gặp người thật (hiện tính theo trận, không theo lượt vào chờ).
- Huỷ chờ: số lượt, sau bao lâu, khoá — sự kiện đã có nhưng báo cáo không đọc.
- Số trận xếp hạng/ngày (đã tính, chưa hiển thị).
- % người **xong 3 trận xếp lớp** trên số người bắt đầu (hiện chỉ "đã xếp lớp").
- D1/D7 của người chơi Đấu hạng.
- Thêm cho tối ưu: phân bố bậc, lên/xuống bậc, lý do kết thúc (rời/mất mạng), tỷ lệ "Tìm trận tiếp"/"Thách lại"/"Luyện" sau trận, chuyển khách → tài khoản. Lọc test chỉ theo owner, chưa theo thiết bị.

### Học Hành (`server/hocHanh/report.ts`, tab riêng `researchAdmin.ts:190-200`)
Có gần đủ §8.2: theo màn/loại, tỷ lệ qua mỗi lượt, lượt trung vị tới qua, qua ngay lượt đầu, dừng 7 ngày, thời gian trung vị, thoát/ẩn/chưa nộp, mở cách làm, chuyển giao nấc (8 vs ≥9), phễu theo lớp, D1/D7 so sánh.

Thiếu: tỷ lệ hết giờ (H2), làm hết hướng dẫn (H9), xem lại → chơi lại (H10), giấy khen → đăng nhập (H14), độ tin cậy lưu điểm (H13), tách tiếng Anh/Việt (H16), nguồn mở (H4). Chỉ số "tỷ lệ mở Xem cách làm" đang đếm thiết bị, chưa có mẫu số người đã mở thẻ màn.

## 5. Ghi chú quyền riêng tư (không phải tracking)

- `ranked_answers` đúng spec, không lưu số đã gõ. Nhưng `ranked_matches.detail` lưu cả câu, đáp án và **số đã gõ** (để màn xem lại câu sai) qua `{...q}` (`server/ranked/store.ts:193`, nguồn `recordRankedAnswer` `index.ts:667`). Là dữ liệu chơi, không vào research_events; spec §10 chỉ nói về `ranked_answers`.
- `hoc_hanh_attempts.replay` lưu số đã gõ để màn Xem lại; báo cáo không đọc (`report.ts:7`).

## 6. Thứ tự đề xuất (Draft, chờ Huy duyệt)

1. Sửa dữ liệu đang mất: allowlist `rankedDifficulty` (gửi id bộ đề), `screen`/`origin` thêm `ranked`/`hoc-hanh`, `account`+`device` cho sự kiện server, `score2`.
2. Bịt lỗ đếm sai: R1, R2, R4, H1, H2, G1.
3. Đo giao diện chính: R7, R10, R11, R12, R17, H7, H9, H11, H14, H16.
4. Bổ sung admin: hiển thị huỷ chờ/khoá/nút sau trận/D1-D7 Đấu hạng; thêm cột hết giờ, hướng dẫn, giấy khen cho Học Hành.

Mỗi đợt: nhãn app mới, giữ nhãn cũ, test `ingestEvents` với sự kiện thật, chạy trên staging trước. Không deploy production khi chưa được duyệt.

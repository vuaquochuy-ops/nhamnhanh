# Học Hành: đợt 1 lên staging (16/11/2026)

> Trạng thái: **đã deploy staging `b819d91`** (lần 1 `6b2eb97` push 16:57:18 VN, khớp 16:58:36; lần 2 đồng bộ 39 ví dụ Xem cách làm đã duyệt, push 17:07:04, khớp bundle `index-c87701cb…` lúc 17:08:33 VN). **Chưa production, chưa native, chưa máy thật.** Production chỉ khi Huy thử staging và duyệt.

Thử tại [staging.nhamnhanh.com](https://staging.nhamnhanh.com) → ô **Học Hành** trên Home (hoặc mục Học Hành trên thanh menu máy tính).

Codex bắt đầu theo [PROMPT](PROMPT.md) rồi dừng vì hết credit. Claude Code làm tiếp từ worktree của Codex: sửa lỗi QA, thêm test cỡ chữ, chạy toàn bộ test, port sang staging.

## Nhánh và commit

| Mục | Giá trị |
|---|---|
| Nhánh tính năng | `codex/hoc-hanh-20261116` · **`80f6aed`** + **`581208c`** (đồng bộ ví dụ đã duyệt) · nền `origin/main` `4c97068` |
| Worktree tính năng | `~/.codex/worktrees/hoc-hanh-20261116/game` |
| Nhánh port staging | `codex/hoc-hanh-staging-20261116` · **`6b2eb97`** + **`b819d91`** · nền staging `462b434` |
| Worktree port | `~/.codex/worktrees/hoc-hanh-staging-20261116/game` |
| Staging trước khi port | `462b434` (gồm Đấu hạng 1.1, 2 commit giao diện Đấu hạng và Home sắp lại có khe Học Hành) |
| Main / production | Không đổi, vẫn `4c97068`. Không native, không TestFlight. |

## Đã làm

- Chế độ Học Hành sau cờ `HOC_HANH_ENABLED` (server) / `EXPO_PUBLIC_HOC_HANH_ENABLED` (client), chỉ bật trên staging; cờ tắt thì Home như cũ. Client chỉ bật trên web.
- Bộ sinh câu 145 nấc (`src/hocHanh/pools.ts`), kho lớn sinh lười theo chỉ số để điện thoại không giữ cả kho trong RAM. Số câu thật: [`pool-sizes.json`](pool-sizes.json) (12 nấc kho < 8 câu chơi 8 câu có lặp; 15 nấc kho 8–19 câu; không nấc nào lệch `poolEstimate` quá 50%).
- Server: vé khóa cấu hình theo `version`, chấm lại toàn bộ từ seed, kiểm thời gian (≥150 ms/câu, tăng dần, không vượt giờ server), nộp lại không tính đôi, gộp tiến độ khách vào tài khoản (đăng nhập, chuyển trình duyệt, icon màn hình chính). Bảng `hoc_hanh_attempts`, `hoc_hanh_progress`, `hoc_hanh_state`. Không ghi NQ, `skill_stats`, bảng xếp hạng, Nước Rút hay thư viện luyện tập.
- Web: bản đồ bậc thang thẻ, thẻ màn, màn chơi (dùng lại `QuestionBoard`, `NumPad`, thanh tốc độ; thanh 20 ô có mốc 8·9·10), điểm viết tay, "Đang lưu…", "Chưa lưu được" + tự gửi lại (kể cả sau khi tải lại trang), giấy khen, Xem lại, Xem cách làm (bàn phím game), bố cục máy tính ≥1024px với phím Enter/↑↓/Esc, 5 sự kiện tracking, khối admin.

### Claude sửa thêm sau Codex (16/11)

- Lỗi "Unexpected text node" (chuỗi rỗng render trong View) ở màn Học Hành.
- Ẩn dòng độ khó "Dễ ●○○○○" trên màn chơi (mẫu không có).
- Bản đồ mở ra nháy "Thiên tài" rồi mới cuộn tới màn đang học: lần đầu cuộn ngay, không hiệu ứng.
- Chữ "/10" bị font có chân và đè lên vòng tròn với điểm 2 chữ số ("9,5").
- Hộp "Chưa lưu được" hiện cả khi mạng chỉ chậm (3,8 s): nay chỉ hiện khi lỗi thật hoặc chờ quá 8 s. Thêm nút "Về bản đồ" trong hộp này để không bị kẹt khi mất mạng lâu.
- Nút "Chơi lại màn N" hiện cả khi màn chưa đạt: nay chỉ ghi "Chơi lại" khi đã đạt (đúng mẫu).
- Xem lại: thời gian làm tròn 1 chữ số lẻ; câu gợi ý bỏ đoạn "0 câu chậm".
- Test cỡ chữ thành test thật (`test:hoc-hanh-fit`), quét toàn bộ kho ≤ 1 triệu câu và lấy mẫu 20.000 câu với kho lớn hơn.
- Test đóng gói server hỗ trợ COPY cả thư mục; icon bỏ `Polyline` (mock test không có).

## Ô Học Hành trên Home theo mẫu (16/11 tối)

Ô cũ chỉ ghi "Học Hành · Lớp 1 · Màn 2". Sửa theo mẫu đã duyệt (W0 điện thoại, B máy tính trong `outputs/home-redesign-2026-11-16/mau/`, cùng kiểu với `ui.html`): nhãn nhỏ "HỌC HÀNH", lớp chữ to (22pt điện thoại, 28pt máy tính), dòng "Màn N · loại màn", thanh tiến độ lớp, nút tròn nền mực mũi tên vàng ở góc phải trên. Server trả thêm `levelTitle` trong tiến độ; ô tự lấy tiến độ mới từ server khi mở Home thay vì chờ người chơi mở bản đồ.

- Commit nguồn `8ae16f8` (nhánh `codex/hoc-hanh-20261116`, đã push). Commit staging `a8229ea` (FF `f0ab4cf→a8229ea`, push 21:07:07 VN, bundle `index-ff1e7f6f…` khớp lúc 21:08:32 VN). Trên staging thật ô hiện tiến độ thật của tài khoản QA: [ảnh](images/home-tile-390-staging.jpg).
- Kiểm thử: TS app/server, copy 0 thiếu, 1.264 render VI/EN, test Học Hành; toàn bộ suite staging **178/178**.
- Ảnh so sánh (trái app, phải mẫu): [điện thoại app](images/home-tile-390-app.jpg) · [điện thoại mẫu W0](images/home-tile-390-mau.jpg) · [máy tính app](images/home-tile-1280-app.jpg) · [máy tính mẫu B](images/home-tile-1280-mau.jpg).
- Lưu ý khi build local: cache Metro có thể gắn cờ Học Hành thành tắt; dùng `expo export --clear`. Railway build sạch nên không bị.

## Kiểm thử thật (16/11)

| Kiểm tra | Kết quả |
|---|---|
| Bộ sinh câu + chấm + server (`test:hoc-hanh`) | PASS: 145 nấc, kiểm lại độc lập 106.326 đáp án, 10.380 vé dựng đề xác định, 16 ca server (màn chưa mở, nộp lại, đáp án giả, thời gian bất hợp lý, gộp khách, khóa cấu hình) |
| HTTP (`test:hoc-hanh-net`) | PASS: cờ, màn khóa, giờ server, xem lại, chỉ chủ lượt, nộp lại, khách → đăng ký giữ tiến độ |
| Cỡ chữ câu dài nhất (`test:hoc-hanh-fit`) | PASS: quét 1.866.401 câu; 7 lượt đo co nhẹ dưới 40pt, đều nằm trong danh sách spec §5.4 cho phép (P7, X5a, T1.1, B_TG.1–3), cộng **X8.2** (xem mục chờ Huy) |
| Toàn bộ suite nhánh tính năng (main) | 173/176 + `test:copy` sửa xong chạy lại PASS. 2 lỗi còn lại `test:training-net`, `test:training-library-v2-net` cũng lỗi y hệt trên `origin/main` `4c97068` (cần server staging), không do Học Hành |
| Toàn bộ suite nhánh staging `6b2eb97` | **178/178 PASS** |
| TypeScript app + server | Sạch ở cả hai nhánh |
| Xuất web | Staging và production đều PASS; Học Hành nằm trong chunk tải riêng (`Screen-…js`, `Replay-…js`) |
| Đóng gói Docker (`test:server-package`) | PASS cả `Dockerfile` và `Dockerfile.staging` |
| Bản dịch | 0 chuỗi thiếu; staging: 158 chuỗi mới chuyển vào `imported.json` (8 chuỗi đã có sẵn) |
| Deploy staging | Railway lên lúc 16:58:36 VN; bundle `index-73a36cdc…` khớp bản build; `/health` ready + writable, error null; `/api/hoc-hanh` trả config `hoc-hanh-draft-20261116g`, 145 nấc, 346 màn |

### QA trên trình duyệt

Bản local (DB tạm, chế độ staging), Chrome giả lập 390×844, 360×740 và 1280×800:
- Chơi trọn màn 1–4 và 14; lượt trượt ≥5 câu: nút đổi "Đã trượt · Chơi lại", vẫn chạy đủ 20 câu, ra Chưa đạt (6/10) với nút Chơi lại / Bản đồ.
- Câu hết giờ tự chuyển (NGU), câu sai hiện đáp án.
- Đạt: điểm viết tay → bản đồ → thẻ màn kế tự mở (khoảng 4,8 s). Đạt màn 14 hiện giấy khen "Khách", "Học sinh Giỏi", điểm TB 9,3 → Tiếp tục sang Lớp 2.
- Mạng chậm 6 s: "Đang lưu…", sau đó lưu được. Mất mạng khi nộp: hộp "Chưa lưu được" + Thử lại + Về bản đồ; tải lại trang → kết quả tự gửi lại, mở màn kế.
- Ẩn tab giữa lượt (giả lập khóa máy) → lượt bị hủy, thông báo "Lượt vừa rồi đã dừng vì bạn rời màn hình".
- Xem cách làm nhập bằng bàn phím game; Xem lại màn 14 (thẻ Tốt nhất/Gần nhất, gợi ý lên 10, danh sách câu mất điểm).
- 360×740: màn chơi vừa khít, không cuộn trang, bàn phím số không bị che.
- Máy tính: cột trái + bản đồ một cột, ↓/Esc/Enter chạy đúng, gõ số bằng bàn phím máy tính.
- Dòng nhãn nhỏ: màn 180 hiện "Từ 15:02 đến 18:13 là bao nhiêu phút?" trên câu "15:02 → 18:13".

Trên staging thật (tài khoản QA có sẵn "QA Domain 1107"): Home điện thoại và máy tính có ô Học Hành 3/4 + Luyện tập 1/4; menu máy tính Chơi | Học Hành | Đối đầu | Ngôi đền; chơi trọn màn 1, server xác nhận 8,5 và mở màn 2.

Ảnh staging: [Home 390](images/staging-home-390.jpg) · [Bản đồ 390](images/staging-map-390.jpg) · [Đang chơi 390](images/staging-play-390.jpg) · [Sau khi đạt 390](images/staging-after-pass-390.jpg) · [Home 1280](images/staging-home-1280.jpg) · [Bản đồ 1280](images/staging-map-1280.jpg)

## Giới hạn, chưa làm

- **Chưa thử máy thật**: Safari iPhone, Chrome Android, trình duyệt trong Messenger/Zalo, khóa máy thật, âm thanh và rung thật. Mới giả lập trên Chrome.
- Chưa thử trên staging thật: khách → đăng nhập (đã qua ở test HTTP local, chưa tạo tài khoản mới trên staging), mất mạng khi nộp (đã thử ở bản local).
- Ảnh hiệu ứng sau ván (nét bút, bay điểm) chưa so sánh từng khung với mẫu; mới xem nhịp và thời gian.
- Âm thanh vẫn là tiếng tổng hợp tạm (chờ file thật).
- Dữ liệu QA: lượt chơi trên staging của tài khoản "QA Domain 1107" và một khách tạo bởi lệnh `curl` kiểm API, cần loại khi phân tích (staging là DB riêng).

## Chờ Huy

1. **X8.2** "√100 + 10² − 100" co còn 38,2pt trên iPhone 375 (thấp hơn bậc 40pt khoảng 4,5%). Nấc này không có trong danh sách co nhẹ của spec §5.4. Test tạm cho phép; cần Huy chọn giữ nguyên hay thu hẹp phạm vi số. **→ Huy chọn A: giữ nguyên (16/11 ~21:20).**
2. ~~39 ví dụ "Xem cách làm"~~: Huy đã duyệt 16/11; staging `b819d91` dùng bản đã duyệt (chỉ đổi trường trạng thái, nội dung không đổi).
3. Số câu thật từng nấc ở [`pool-sizes.json`](pool-sizes.json) để Claude chỉnh `poolEstimate` trong config.
4. Thử staging trên máy thật rồi mới quyết production (gom vào đợt đẩy production một lần/ngày).

## Tiếp tục

- Sửa tiếp: làm ở nhánh `codex/hoc-hanh-20261116`, rồi cherry-pick sang `codex/hoc-hanh-staging-20261116` và push fast-forward lên `codex/practice-staging-20261022`. Trên staging, Home dùng khe `learn` của `HomePracticeRow` (đã có từ `462b434`), bản dịch nằm ở `src/i18n/messages/imported.json` (mã `game.` + 16 ký tự đầu sha256 của câu tiếng Việt).
- Production: lấy commit nhánh tính năng (không lấy config staging), cờ `HOC_HANH_ENABLED` vẫn tắt cho tới khi Huy duyệt bật.

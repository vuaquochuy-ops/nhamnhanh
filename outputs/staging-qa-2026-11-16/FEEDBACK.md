# Feedback QA staging 16/11/2026

Checklist: [CHECKLIST.md](CHECKLIST.md). Staging: https://staging.nhamnhanh.com, nhánh `codex/practice-staging-20261022`.

- Worktree sửa: `work/staging-qa-20261116`, nhánh `claude/staging-qa-20261116` (theo dõi `gh/codex/practice-staging-20261022`), `node_modules` symlink sang `work/web-production-20261116`.
- Lúc bắt đầu (16/11 ~22:40 VN) staging là `15fa51f` = QA bản `a8229ea` + 2 commit Máy Đấu hạng của chat dau-hang (`ce6cf1d`, `15fa51f`). Bundle web vẫn `index-ff1e7f6f…` (2 commit Máy chỉ đổi server).
- Feedback về độ khó/tên Máy Đấu hạng: không sửa ở đây, ghi lại và chuyển chat Đấu hạng.
- Cherry-pick sang `claude/web-production-20261116` / `claude/app-1.0.2-20261116`: **chỉ khi Huy đồng ý**. Staging dùng `CopyMessage` + `imported.json`; production/app dùng chữ trực tiếp + `en.json`, nên port phải đổi cách viết chữ.

Trạng thái: Mở · Đang sửa · Đã lên staging (chờ Huy thử lại) · Huy xác nhận · Không phải lỗi · Chuyển chat khác.

| Mã | Mô tả (Huy báo) | Nguyên nhân | Commit staging | Port web prod | Port app 1.0.2 | Trạng thái |
|---|---|---|---|---|---|---|
| HH-19 | Máy tính: màn chơi Học Hành y nguyên bản điện thoại (cột hẹp + bàn phím số trên màn), Huy muốn thiết kế lại | `src/hocHanh/Play.tsx` chỉ giới hạn rộng 650px, không dùng bố cục 3 cột `desktopSoloLayout` như Cháy Não/Luyện tập | `1d61582` (file mới `src/hocHanh/PlayDesktop.tsx` + nhánh ≥1024px trong `Play.tsx`) | Chưa (chờ Huy) | Không cần (chỉ web máy tính; app dùng bản điện thoại) | Đã lên staging, chờ Huy thử lại |

### HH-19 chi tiết
- Huy chọn phương án A ([mockup](hh-desktop-play-options.html)): giống Cháy Não/Luyện tập máy tính. Cột trái: thời gian còn lại của câu + vạch, Câu x/20, Đúng, Trượt x/5 (sau khi trượt chỉ hiện số), 20 ô xếp 5×4 với mốc 8 đạt/9/10 dưới hàng cuối. Giữa: câu hỏi cỡ chuẩn máy tính (`questionScale`). Phải (≥1100px): "Vừa trả lời" ✓/✗/↷ kèm "bỏ qua"/"hết giờ". Đáy: chú thích phím 0–9 / delete / Space / Tab. Không còn bàn phím số trên màn; nút "Đã trượt · Chơi lại" đỏ ở góc phải trên.
- Đã bỏ chế độ `stableLayout` cho máy tính (làm câu hỏi tràn xuống đè chú thích phím ở 1024×768) và chữ "Đáp án" chồng lên băng phản hồi có sẵn.
- Kiểm thử: TS app/server sạch; `test:copy` 0 chuỗi thiếu; `test:hoc-hanh`, `test:hoc-hanh-fit` PASS; `test-all` 176/178 (lượt đầu 8 test mạng lỗi do trùng cổng 39159 với chat khác, chạy lại riêng trên cổng 39261: 6 PASS, còn 2 lỗi môi trường đã biết `training-net`, `training-library-v2-net`).
- Chơi thử bản local (server tạm, DB tạm) ở 1024×768, 1280×800 và 375×812 (điện thoại không đổi): [1280](images/hh19-local-1280.png) · [1024](images/hh19-local-1024.jpg).
- Port sang production: file `PlayDesktop.tsx` dùng `CopyMessage` id `game.*` và chuỗi tự dịch qua `imported.json` (`Còn lại`, `Mốc câu này`, `Câu`, `Đúng`, `Trượt`, `bỏ qua`, `hết giờ`, `Màn`) — production cần đổi sang chữ trực tiếp + `en.json`.
- Push staging `15fa51f→1d61582` lúc 23:28:24 VN; bundle mới `index-cbb09c01…` lúc 23:29:31; `/health` ok, DB ready + writable, error null. Kiểm trên staging thật 1280×800 (tài khoản QA Domain 1107, màn 2, 15 câu: ô 5×3, mốc đúng chỗ), đã Thoát lượt thử: [ảnh](images/hh19-staging-1280.png).

## Đợt 2 (17/11 ~00:00 VN) — đề xuất, CHƯA code, chờ Huy chọn

Trang phương án: [dot2-phuong-an.html](dot2-phuong-an.html). Ảnh Huy gửi nằm ở thư mục tạm của chat gốc (không chép vào repo).

| # | Mục | Nguyên nhân (tóm tắt) | Đề xuất | Trạng thái |
|---|---|---|---|---|
| 1 | MT nền bản đồ trùng nền trang | `Map.tsx:36` GridPaper giống nền trang | A: bản đồ là thẻ trắng viền mực | Chờ Huy |
| 2 | MT menu trên | `e6f8ade` gộp menu thành Chơi/Đối đầu/Ngôi đền, bỏ Đua nhóm (`layout.tsx:81-96`); production main `4c97068` vẫn là Chơi đơn/Đấu 1v1/Đua nhóm/Bảng xếp hạng | A: menu cũ + Học Hành + Đấu hạng | Chờ Huy (+ tên mục cuối) |
| 3 | Tiếng Anh sót | `server/hocHanh/config.json` chỉ tiếng Việt (201 tên, 145 ví dụ, 7 loại màn, cấp); câu ghép `LevelCard.tsx:10,19`, `Map.tsx:34,49`, `HocHanhEntry.tsx:31`, `awards.ts:4` | Dịch dữ liệu + sửa câu ghép, Huy duyệt bảng Việt–Anh | Chờ Huy |
| 4 | Chơi lại + 3-2-1 giật | `Screen.tsx:39` về bản đồ rồi chờ mạng; `Countdown.tsx:17` Animated spring chạy JS, lớp phủ 0.85, vẽ lại cả màn mỗi nhịp; Học Hành bíp 2 lần (`useAttempt.ts:37` + `Countdown.tsx:14`) | Chơi lại tại chỗ + đề lấy sẵn, bỏ dòng luật lúc đếm, đếm ngược bằng hoạt ảnh trình duyệt (mọi chế độ) | Chờ Huy |
| 4b | "MT: Trong màn chơi" | Chưa rõ | Hỏi lại Huy | Chờ Huy làm rõ |
| 5 | ĐT bản đồ chật | Đầu trang ~175px + thẻ màn ~300px + dải thông báo ~40px → bản đồ ~200px | A: bản đồ chính, thẻ màn thu thành thanh dưới + "Chi tiết" | Chờ Huy |
| 6 | ĐT bàn phím che Bỏ qua | `Play.tsx:26` stableLayout + minimumBoardHeight 220, skip ngoài ngân sách `fixedBoardLayout`; `Remaining` ngoài khung | Dùng bố cục chơi đơn Cháy Não, bỏ "còn x s" | Gộp mục 8 |
| 7 | ĐT thẻ Đấu hạng nhỏ | `RankedEntry compact` tiêu đề 22 vs 30 (`MenuScreen.tsx:274-288`), margin 12 vs 24, radius 14 vs 16 | A: bằng hai thẻ kia | Chờ Huy |
| 8 | Lõi chơi khác chế độ thường | combo=0, không HeatBackground/answerFeedback/failureFeedback, phủ đỏ + dừng 420ms (`useAttempt.ts`), stableLayout | A: dùng nguyên lõi Cháy Não (combo chỉ cảm giác, không đổi luật) | Chờ Huy |
| + | Huy hiệu "Cử nhân" bị cắt (Đấu hạng) | ô chữ dưới huy hiệu rộng cố định | Cho xuống 2 dòng/nhỏ lại | Sửa cùng đợt |

### Đợt 2 — Huy chọn (17/11)
1 A (bản đồ thẻ trắng) · 2 menu cũ "Chơi đơn · Đấu 1v1 · Đua nhóm · Bảng xếp hạng" + chỉ thêm Đấu hạng, **bỏ Học Hành khỏi menu** (vào từ ô trang chính) · 3 muốn phương án đa ngôn ngữ tổng thể (thêm ngôn ngữ sau này) — viết đề xuất trước · 4 như đề xuất · 5 A · 6 đồng ý · 7 A · 8 lõi Cháy Não nhưng **giữ nguyên khung 20 ô như hiện tại** · Mới (9): chuyển câu Học Hành trên web (ĐT + MT) bị giật "kéo lên kéo xuống".

### Đợt 2 — đã làm (staging `1d61582→e6b918f`, push 00:31:38 VN 17/11)

| # | Đã sửa | Commit | Port web prod | Port app 1.0.2 | Trạng thái |
|---|---|---|---|---|---|
| 8 | Lõi Cháy Não/Leo Tháp: combo + nền nóng + tem combo + âm đúng/sai/đứt chuỗi (`answerFeedback`/`failureFeedback`), sai/hết giờ sang câu ngay với băng phản hồi, bỏ phủ đỏ; giữ khung 20 ô. Combo không đổi luật/điểm (server vẫn chấm như cũ: lượt thử local `fail 5.5` được nhận) | `229b326` | Chờ Huy | Cần (màn chơi app) | Lên staging, chờ Huy thử |
| 9 (mới) | Giật "kéo lên kéo xuống": nút Bỏ qua bị ẩn/hiện mỗi lần chuyển câu (`onSkip={playing?…}`) làm phép tính nhảy; nay luôn hiện. Đo local: vị trí phép tính không đổi qua 6–7 lần chuyển câu (cả sai) ở 390 và 1280 | `229b326` | Chờ Huy | Cần | Lên staging |
| 6 | Bỏ bố cục cố định 1v1 trên điện thoại → Bỏ qua nằm trên bàn phím (390×844: nút 497–528, bàn phím từ 556); bỏ dòng "còn x s" | `229b326` | Chờ Huy | Cần | Lên staging |
| 4 | Chơi lại tại chỗ (hiện số 3 ngay trong lúc lấy đề, đếm tiếp); bỏ dòng luật dưới số đếm; Countdown web nảy bằng Web Animations, Học Hành hết bíp đôi | `229b326` | Chờ Huy | Cần (Countdown chung) | Lên staging |
| 5 | Bản đồ ĐT: đầu trang 1 dòng (cấp học gập ▾), thẻ màn thành thanh dưới (tên, số câu/giây, Chi tiết, Chơi), thông báo lượt dừng tự tắt 5s | `e6b918f` | Chờ Huy | Cần | Lên staging |
| 2 | Menu MT: Chơi đơn · Đấu hạng · Đấu 1v1 · Đua nhóm · Bảng xếp hạng (bỏ Học Hành khỏi menu); trang 1v1 tên "Đấu 1v1", bỏ thẻ Đấu hạng trùng; link Đấu hạng "← Về màn hình chính" | `e6b918f` | Chờ Huy | Không (chỉ web MT) | Lên staging |
| 7 | Thẻ Đấu hạng Home ĐT cùng cỡ 1v1/Đua nhóm (tiêu đề 30, bo 16, đệm 16/18, cách 24); cả ba thẻ cao tối thiểu 112 | `e6b918f` + `37ec767` | Chờ Huy | Cần | Lên staging |
| 1 | Bản đồ MT là thẻ trắng viền mực + bóng | `e6b918f` | Chờ Huy | Không | Lên staging |
| + | Dải huy hiệu Đấu hạng MT xếp nhiều hàng (trước đây cuộn ngang ẩn, cắt "Cử nhân") | `e6b918f` | Chờ Huy | Không | Lên staging |
| 3 | Đa ngôn ngữ: viết phương án tổng thể [da-ngon-ngu-phuong-an.html](da-ngon-ngu-phuong-an.html) — chưa làm, chờ Huy duyệt | — | — | — | Chờ Huy |
| 4b | "MT: Trong màn chơi" | — | — | — | Chờ Huy làm rõ |

Kiểm thử: TS app/server sạch; `test:copy` 0 thiếu (thêm "Các cấp học"); `test:hoc-hanh` PASS; `test-all` 176/178 (2 lỗi môi trường đã biết). Ảnh local: [ĐT combo](images/dot2-hh-390-combo.jpg) · [bản đồ ĐT](images/dot2-map-390.jpg) · [bản đồ MT](images/dot2-map-1280.png) · [MT sai](images/dot2-hh-1280-sai.png) · [Home ĐT Đối đầu](images/dot2-home-390-doidau.jpg). Chưa thử máy thật.
Port: các chuỗi mới dùng bộ dịch staging (`imported.json`); production/app cần đổi sang chữ trực tiếp + `en.json`.

Push tiếp `e6b918f→37ec767` 00:33:55 (ba thẻ Đối đầu cùng chiều cao tối thiểu; `test:ranked`, `test:homescreen-client` PASS). Staging `e6b918f` deploy 00:32:53; `37ec767` bundle `index-2b2a0dcc…` 00:35:01, `/health` ok/ready/writable; trên staging thật ba thẻ Đối đầu đều cao 112.

## Chat 2 (17/11, song song chat 1) — worktree `work/staging-qa2-20261117`, nhánh `claude/staging-qa2-20261117`

Trang phương án: [chat2-phuong-an.html](chat2-phuong-an.html). Ảnh Huy gửi ở thư mục tạm của chat 2 (không chép vào repo).

| # | Mục | Nguyên nhân | Đề xuất / đã sửa | Commit staging | Port prod | Port app | Trạng thái |
|---|---|---|---|---|---|---|---|
| c2-1 | HH-13 Xem cách làm xấu; MT bê nguyên ĐT | `src/hocHanh/Howto.tsx` không theo mẫu đã duyệt `ui.html` (thẻ trượt, ví dụ lớn, mẹo tô vàng, ô điền từng bước); nhãn bước lặp; MT không có bố cục riêng. Lỗi nội dung: dạng cũ mượn bài thư viện theo nhóm cha → C1.1 "tổng không quá 10" ra ví dụ 8 + 7 | A: đúng mẫu đã duyệt (ĐT thẻ trượt, MT hộp giữa gõ phím) · B: trang riêng làm đẹp | `f42d5b5` | Chờ Huy | Không (web) | Huy chọn 1A; lên staging, chờ Huy thử lại |
| c2-2 | ĐH-02 Màn chờ tìm trận xấu/chán | Chỉ đồng hồ + 2 dòng chữ (`RankedFlow.tsx` nhánh `rankedQueue`); mockup cũng chưa thiết kế | A: "Lên sàn đấu" (cảnh bậc, huy hiệu VS ô ? quay avatar, đồng hồ vòng, mẹo nhẩm) · B: radar | `f42d5b5` | Chờ Huy | Cần (sảnh app) | Huy chọn 2A; lên staging, chờ Huy thử lại |
| c2-3 | ĐH-08/11 Xuống lớp không biết thắng/thua | `heading` thay THẮNG/THUA bằng XUỐNG LỚP/LÊN LỚP/ĐÃ XẾP LỚP (đúng spec §9.5); không có tỉ số | A: dấu luôn THẮNG/THUA + chip ▼/▲/✓ + dòng tỉ số · B: hai con dấu | `f42d5b5` | Chờ Huy | Cần | Huy chọn 3B; lên staging, chờ Huy thử lại |
| c2-4 | ĐH-07 Tải lại giữa trận ra Home | Server đã ghi thua (disconnect); web không nhớ đang đấu hạng | Lưu mã trận trong sessionStorage 30 phút; tải lại → mở Đấu hạng + kết quả trận đó qua `/api/ranked/match`; xoá khi hết trận/bỏ cuộc | `07f34d6` | Chờ Huy | Không (web) | Huy chọn đã sửa; lên staging, chờ Huy thử lại |
| c2-5 | ĐH-12 Trận gần đây chỉ 3; "không có Phong độ" | MT cắt cứng 3 trận (ĐT 5); Phong độ bỏ trận xếp lớp nên tài khoản mới ít ô; màn kết quả không có Phong độ (checklist ĐH-08 ghi có) | A: 10 trận, Phong độ đủ 10 ô (ô trống), thêm vào kết quả · B: 5 trận | `f42d5b5` | Chờ Huy | Cần | Huy chọn 5A; lên staging, chờ Huy thử lại |
| c2-6 | Nút quay lại toàn về Home | `RankedFlow` onExit→menu ở mọi trang con; trang con không vào lịch sử trình duyệt; Ngôi đền luôn về menu; Luyện từ kết quả về sảnh | Luật chung: ← về đúng màn vừa đến, ghi tên đích (bảng trong trang phương án). Chạm cùng dòng nút mà chat 1 đổi ở `e6b918f` → làm trên bản đó | `f42d5b5` | Chờ Huy | Không (web) | Huy chọn OK luật chung; lên staging, chờ Huy thử lại |
| c2-7 | ĐH-15 Lời mời tạo tài khoản xấu | Thẻ tối 1 dòng + link nhỏ, không có Đăng nhập | A: thẻ "điểm đang giữ tạm" viền vàng + Đăng nhập · B: dải nhắc | `f42d5b5` | Chờ Huy | Cần | Huy chọn 7A; lên staging, chờ Huy thử lại |

### Ghi chú cho chat mới "đếm ngược 1-2-3 mọi chế độ" (việc này KHÔNG làm ở chat QA)
- Bản sửa đã lên staging: commit `229b326` (staging từ `e6b918f`, hiện ở `37ec767`), file `src/components/Countdown.tsx` + `src/hocHanh/useAttempt.ts`.
- Cơ chế: trên web, số đếm nảy bằng Web Animations (`useWebMotion`, keyframes scale 1.6 → 0.94 → 1.03 → 1, 420 ms, `essential=true`, `will-change: transform`) thay `Animated.spring` chạy từng khung bằng JavaScript; native giữ `Animated.spring`. Thêm prop `quiet` (không bíp/rung) dùng cho số 3 tạm lúc Học Hành chơi lại. Học Hành bỏ `play('count')` trùng trong `useAttempt.ts` (trước kêu hai lần mỗi số).
- Vì `Countdown` là component chung, `229b326` đã đổi luôn cho mọi màn dùng nó: `GameScreen` + `DesktopGame` (Cháy Não, Nước Rút, Leo Tháp), `GroupScreen` (Đua nhóm), `versus/CombatGame` + `LegacyVersusGameView` (1v1, Đấu hạng nếu dùng các view này), Học Hành. Chưa kiểm: Luyện tập (`src/training/library/*` có hiệu ứng riêng), `RankedFlow`; nguyên nhân giật còn lại có thể là cả màn vẽ lại mỗi nhịp đếm (`useGame.ts` setInterval 1000 + setCountdown ở hook cha) và lớp phủ mờ 0.85 toàn màn — chưa xử lý.
- Chưa có commit/nhánh dở nào cho việc này.

### Mục 3 — Đa ngôn ngữ bước 1 (Huy duyệt 17/11): staging `07f34d6→83d82bb`, push 01:00:50 VN
- Cấu trúc: `src/i18n/content/hoc-hanh.en.json` + `src/i18n/content/index.ts` (đăng ký ngôn ngữ) + `src/hocHanh/i18n` (`hocHanhText(locale)`), khoá theo mã nấc/số màn/mã loại màn/mã cấp học/số lớp; Xem cách làm: bộ Học Hành → bộ Luyện tập → bộ chung. Logic vẫn dùng dữ liệu gốc tiếng Việt.
- Bỏ câu ghép: bản đồ, thẻ màn, bảng trái máy tính, ô Home, tiêu đề màn chơi, nhãn câu hỏi, Xem cách làm, Xem lại, giấy khen (37 câu giao diện mới trong `imported.json`).
- Dịch: 145 nấc, 28 ví dụ có chữ, 7 nhãn câu, 56 màn kiểm tra/thi, 326 câu hướng dẫn; 96 câu hướng dẫn dùng lại bộ Luyện tập. Bảng duyệt: [hoc-hanh-viet-anh.html](hoc-hanh-viet-anh.html) (630 dòng).
- Test mới `test:hoc-hanh-i18n`: mọi ngôn ngữ đã đăng ký không còn chữ tiếng Việt (24.427 chỗ). `test:copy` 0 thiếu; `test:i18n-ui` 1.264 render PASS; `test-all` 172/178 lượt đầu do trùng cổng, chạy lại riêng: chỉ còn 2 lỗi môi trường đã biết.
- Kiểm tay local tiếng Anh: bản đồ + bảng trái máy tính 1280, See how, bản đồ điện thoại 390 — không còn chữ Việt (trừ tên riêng "Nhẩm Nhanh", "Học Hành" giữ như bộ dịch cũ).
- Quyết định: `docs/decisions/2026-11-17-da-ngon-ngu.md`. Port production/app: cần mang cả `src/i18n/content`, `src/hocHanh/i18n`, test; production/app viết chữ kiểu khác nên phải chuyển câu giao diện mới sang `en.json`.
- staging 83d82bb bundle index-b934f35c… 01:02:07, /health ok; chuỗi 'Add 1-digit numbers, sum up to 10' có trong bundle staging.

### Rà tiếng Anh toàn bộ (Huy 17/11, sau ảnh "Đang xếp lớp · 1/3 trận" / "tạm tính") — staging `614b53a` (rebase của `269fb7e` lên `f42d5b5` của chat 2), push 01:41:55 VN
- Cách rà: bản local (server tạm) bật English, đi từng màn và quét chữ hiện + nhãn đọc màn hình còn dấu tiếng Việt (bỏ qua tên riêng Nhẩm Nhanh/Học Hành và tên người chơi). Máy tính 1280: Home, Học Hành (bản đồ/See how/chơi), Đấu hạng (hub, bậc, tìm trận, trận với Máy, kết quả), 1v1 (sảnh, tạo phòng), Đua nhóm (tạo phòng), Cháy Não/Nước Rút/Leo Tháp (chơi + kết quả), Luyện tập (hub), Bảng xếp hạng, Đăng ký/Tài khoản. Điện thoại 390: Home, Học Hành, Đấu hạng hub/bậc.
- Nguyên nhân chung: câu lồng câu (vd "1672 điểm · " + "Đang xếp lớp · 1/3 trận") hoặc mảnh không đi qua bộ dịch (View/Pressable lấy thẳng từ react-native nên nhãn đọc màn hình không dịch; `Text verbatim` cho tên bậc).
- Đã sửa: Đấu hạng (dòng điểm/bậc/tạm tính/hạng, tên bậc, "Tới …", nhãn, huy hiệu THIÊN TÀI), băng "BỎ QUA +3s" (trước dịch sai thành "TỎ QUA"), "ĐỨT ×N", "Thần đồng!/Học sinh cấp 2!", "(x sai, y bỏ qua)", "còn N câu đúng liên tiếp", nhãn Bỏ qua "phạt mất combo", tên mặc định "Người chơi" → "Player", Luyện tập "x/y câu sai hoặc bỏ qua…" + nhãn "Luyện …".
- Đã thử sửa chung trong bộ dịch (dịch luôn phần lồng bên trong) nhưng `test:i18n` bắt lỗi: dịch nhầm tên người chơi (tên "Nước Rút" thành "Sprint"). Đã bỏ, để bước 2 của phương án đa ngôn ngữ (câu có mã) giải quyết tận gốc.
- Quét lại sau sửa (Leo Tháp chơi + kết quả, Đấu hạng hub): không còn chữ Việt. Test: `test:i18n`, `test:i18n-ui`, `test:copy`, `test:practice-localization`, `test:group-copy`, `test:hoc-hanh-i18n`, `test:ranked`, `test:versus-client`, `test:homescreen-client` PASS.
- Chưa rà: màn đã đăng nhập (Tài khoản có tên, lịch sử), Ngôi đền chi tiết, khảo sát/góp ý, giấy khen lớp cao, trận 1v1/Đua nhóm có người thật.

### Chat 2 — đẩy staging
- `07f34d6` (mục 4) push 00:59:03 VN 17/11; bundle staging có `ranked:live:v1`, `/health` ok.
- `f42d5b5` (mục 1, 2, 3, 5, 6, 7, rebase trên `83d82bb` i18n của chat 1; Xem cách làm giữ bộ chữ Học Hành của chat 1) push 01:29:47 VN; bundle mới có thẻ khách, `/health` ok/ready/writable. Test: TS app/server sạch, `test:copy` 0 thiếu, `test:hoc-hanh-i18n` PASS, `test-all` 177/179 (2 lỗi môi trường đã biết). Thử local: Xem cách làm ĐT (thẻ trượt + bàn phím game) và MT (hộp giữa, gõ phím, Enter, Esc); màn chờ 2A; hai con dấu THUA + ĐÃ XẾP LỚP; Back trình duyệt từ trang con về sảnh. Quyết định: [docs/decisions/2026-11-17-ranked-result-stamps-nav.md](../../docs/decisions/2026-11-17-ranked-result-stamps-nav.md).
- Lưu ý kiểm thử: build local dùng chung bộ nhớ đệm Metro nên lần trước có lúc gọi nhầm API cổng 3851 (server của chat 1); từ nay export với `--clear`.

### Chat 2 — rà thiết kế đã duyệt (Huy: "sửa hết lệch lớn", rồi "sửa cả lệch nhỏ")
Báo cáo rà: [audit-thiet-ke-chat2.md](audit-thiet-ke-chat2.md). Huy OK hướng: chỗ Huy vừa chọn khác mẫu thì giữ lựa chọn mới (2A, 3B, 7A, Phong độ ở kết quả); "Trận gần đây" theo kiểu dòng của mẫu, MT 10 trận, ĐT chip; thêm ⓘ luật; thẻ tới bậc kế in huy hiệu **bậc kế** như mockup.

| Màn | Đã sửa theo mockup | Commit |
|---|---|---|
| Sảnh ĐT/MT | Cảnh + chữ ĐẤU HẠNG + huy hiệu 136/180 + chip "tạm tính" + điểm vàng; thẻ tới bậc kế (huy hiệu bậc kế, thanh vàng); thẻ xếp lớp 3 ô; Phong độ (nhãn hoa, ô đều, vạch ngăn); trận gần đây (ĐT chip ±, MT 10 dòng có huy hiệu + tỉ số); dãy bậc đánh dấu bậc mình + tự cuộn; Top đấu hạng có huy hiệu; thẻ Luật (MT); Tìm trận ghim đáy (ĐT) / cột 260 (MT); ⓘ luật | `57586b2` |
| Tìm thấy đối thủ | Không cảnh sảnh, huy hiệu trượt vào, VS, chip Thắng +/Thua −/Đề, số 3-2-1 to, bỏ Hủy | `57586b2` |
| Trong trận | Huy hiệu cạnh tên cả hai bên (luật `vs6-pool` lẫn `vs6-tier`), ĐT và MT | `57586b2` |
| Kết quả | Con dấu mực SVG (khung đôi, loang, Lora); thua: cảnh xám tối + dấu tối; câu nói về trận; thẻ điểm chạy sau 0,5 s + chip ± + thanh gọn; tổng kết hai bên có huy hiệu; câu đã làm có số đếm, tên dạng tiếng Việt, gạch số sai, nút luyện chung; nút ghim đáy; màn lộ bậc "XẾP LỚP XONG · W THẮNG, L THUA", levelup trễ 0,1 s | `57586b2` |
| Các bậc / Lịch sử / Ngôi đền | Chia nhóm + chip "Còn N điểm", lưới MT; gom theo ngày + ô Thắng/Thua + tỉ số + bảng 8 cột MT; tab gạch chân, dòng mình ghim đáy, bảng MT | `57586b2` |
| Chung | Bảng màu nhóm = token mockup; font Lora; server gửi điểm/bậc đối thủ (`withOpp`) | `57586b2` |
| Học Hành | Xem cách làm: bút dạ quang, dòng nguồn, ô nhập đúng chỗ □; câu nhắc "Chưa đạt 2 lần rồi…"; nút Xem cách làm cạnh Chơi trên MT; huy hiệu Home 52 | `f42d5b5`, `57586b2` |

- `test-all` trước rebase 177/179 (2 lỗi môi trường đã biết `training-net`, `training-library-v2-net`); sau rebase chạy lại test liên quan + TS PASS. RankedFlow lấy bản chat 2 rồi áp lại phần chữ; từ giờ `src/screens/ranked/*` do chat 2 sửa. Màn mới của chat 2 (`RankedQueue`, `RankedGuestCard`) chưa được quét tiếng Anh.
- staging `614b53a` bundle `index-7661c5c9…` 01:42:55, /health ok/ready/writable; khoá mới có trong bundle.
- Push `614b53a→57586b2` 01:50:28 VN 17/11 (rebase lên `614b53a` English sweep của chat 1; giữ bản viết lại RankedFlow/RankedForm của chat 2 và áp lại ý của chat 1: Pressable/View từ `i18n/ui`, `tr()` cho tên bậc, `tr('Người chơi')`). Test: TS app/server sạch, `test:copy` 0 thiếu, `test-all` 177/179 (2 lỗi môi trường đã biết). Thử local (build `--clear`, server + DB riêng cổng 3852): sảnh ĐT/MT, Các bậc, Lịch sử, tìm trận → Tìm thấy đối thủ → trong trận (huy hiệu cạnh tên) → kết quả thua xếp lớp 1/3 ĐT/MT. Chưa thử: màn lộ bậc thật sau trận xếp lớp 3, bảng Ngôi đền có người (DB local trống), máy thật.

### Chuyển từ chat app 1.0.2 (17/11) — 3 chỗ Học Hành app đã sửa, web cần làm giống (CHƯA sửa web, chờ Huy duyệt)
Nguồn: `outputs/app-1.0.2-2026-11-16/FEEDBACK-APP.md`, nhánh `claude/app-1.0.2-20261116` `24e38f6` + `ccc12a9` (local).
1. Dòng "Ví dụ đang thử trên staging." trong Xem cách làm chỉ hiện khi `EXPO_PUBLIC_APP_ENV=staging` (Huy chọn 17/11). Web staging hiện đúng → **không cần sửa staging**; khi port lên production phải chặn (app làm bằng hằng `hocHanhStagingBuild` trong `featureFlag.ts`, `ccc12a9`).
2. Bản tiếng Anh: tên cấp học ngắn dưới bản đồ điện thoại bị cắt ("Primary…", "Middle s…", "High sch…"). Đề xuất như app: thêm `stageShort` trong `src/i18n/content/hoc-hanh.en.json`: tieu_hoc "Primary", thcs "Middle", thpt "High".
3. Bản tiếng Anh: số thập phân hiện dấu phẩy ("4,2s") vì `fmt` (`src/hocHanh/ui.tsx`) luôn đổi "." thành ",". Đề xuất như app: tiếng Việt dấu phẩy, tiếng Anh dấu chấm.
Trạng thái: Huy đồng ý 17/11 → mục 2 + 3 sửa ở staging `57586b2→b7b1463` (push 02:23:36 VN): `stageShort` Primary/Middle/High trong `hoc-hanh.en.json`; `fmt` (`src/hocHanh/ui.tsx`) dấu chấm khi tiếng Anh. TS + `test:hoc-hanh`, `test:hoc-hanh-i18n`, `test:copy`, `test:i18n-ui` PASS. Mục 1 chỉ áp khi port production.
- staging `b7b1463` bundle `index-7a31c82a…` 02:24:44, /health ok/ready/writable.

### Chat 2 — 4 lỗi tiếng Anh Đấu hạng web (chat app 1.0.2 báo, app đã sửa ở `4da0988`) — chờ Huy duyệt
| # | Lỗi | Nguyên nhân (đã xác nhận trên `fabadcc`) | Cách sửa đề xuất | Trạng thái |
|---|---|---|---|---|
| E1 | Câu dưới con dấu luôn tiếng Việt ("X nhanh hơn 14 câu. Gỡ lại ngay?") | `RankedResultView.tsx:54` bọc câu bằng `Text verbatim` nên không qua bộ dịch | Dịch cả câu bằng `tr('{0} nhanh hơn {1} câu. Gỡ lại ngay?',…)` (các câu khác tương tự), chỉ giữ nguyên tên người chơi | Đã sửa `bb70f13`, lên staging |
| E2 | "Thua X 0 – 14 câu đúng" còn chữ "Thua" | Thiếu khoá "Thua" (có "Thắng", "Hòa") | Thêm "Thua" → "Loss" | Đã sửa `bb70f13`, lên staging |
| E3 | Ô Phong độ vẫn T/B/H khi English | Chữ ô ghi cứng trong `RankedForm.tsx` | English dùng W/L/D | Đã sửa `bb70f13`, lên staging |
| E4 | Chip "Questions Lớp 7–8" | Tên rổ đề (`difficulty`) từ server là chữ Việt, ghép thẳng | Dịch tên rổ qua bộ dịch, thêm khoá "Lớp {0}–{1}" → "Grades {0}–{1}" | Đã sửa `bb70f13`, lên staging |

### QA cuối của Huy (17/11, sau `fabadcc`) — chat 2 tìm nguyên nhân, chờ Huy duyệt
| # | Huy báo | Nguyên nhân | Cách sửa đề xuất | Thuộc | Trạng thái |
|---|---|---|---|---|---|
| F1 | Học Hành hết giờ không có chữ NGU rơi | NGU của thanh tốc độ bắn đúng lúc hết 100% thời gian; Học Hành sang câu ngay lúc đó nên hiệu ứng bị xoá theo câu cũ (`QuestionBoard` `clearKey`/`questionKey`). Cháy Não không sang câu khi hết thanh nên vẫn thấy | Như Đua nhóm: lớp NGU riêng ngoài khung câu (`GroupTimeoutSmash`), bật theo phản hồi "hết giờ" của Học Hành; tắt NGU trong khung câu để không kêu đôi | Học Hành chơi (chat 1 làm `229b326`) | Huy chọn A (như app): NGU! nhỏ nảy trong băng phản hồi ~0,6 s — `2d20244`, lên staging |
| F2 | Bấm Chơi lại màn bị nhảy một tích tắc | Lúc lấy đề mới, `Screen.tsx` thay cả màn chơi bằng trang trống + số 3 rồi dựng lại màn chơi | Giữ nguyên khung màn chơi, chỉ phủ số đếm lên trên trong lúc lấy đề | chat 1 (`229b326`) | Đã sửa `bb70f13`, lên staging |
| F3 | Mất mạng câu cuối, có mạng lại không tự cập nhật | Kết quả gửi lại thành công nhưng bản đồ chỉ cập nhật khi rời màn kết quả lúc đã có biên nhận; nếu đã về bản đồ trước đó thì tiến độ không đổi tới khi tải lại | Biên nhận về lúc nào cũng cập nhật tiến độ bản đồ (và màn kết quả nếu đang mở) | Học Hành gốc | Đã sửa `bb70f13` (thêm hạn gửi 8 s), lên staging |
| F4 | Màn "Xếp lớp xong" bấm Tiếp tục không đóng | Nút Tiếp tục nằm trong khung hiệu ứng `WebMotionView` vốn đặt `pointerEvents="none"`, nên không bấm được (đã tái hiện local) | Cho khung hiệu ứng nhận chạm ở chỗ có nút | chat 2 (`57586b2`) | Đã sửa `bb70f13`, lên staging |
| F5 | Bảng xếp hạng ↔ Đấu hạng nhảy sang trang khác | Tab Đấu hạng mở trang Ngôi đền riêng trong khu Đấu hạng; bấm tab NQ… lại quay về trang Bảng xếp hạng | Đấu hạng thành một tab ngay trong trang Bảng xếp hạng: giữ đầu trang, hàng tab, bố cục; chỉ khi chọn Đấu hạng thì nền tối + huy hiệu bậc | chat 2 | Đã sửa `bb70f13`, lên staging |

- Push `fabadcc→2d20244` 04:13:28 VN 17/11 (`bb70f13` F2–F5 + E1–E4, `2d20244` NGU! nhanh). Test: TS app/server sạch, `test:copy` 0 thiếu, `test:ranked`/`test:hoc-hanh`/`test:hoc-hanh-i18n` PASS; `test-all` 173/179 vì hai lượt chạy chồng cùng server thử (409/429), chạy lại riêng 4 bài trên server sạch đều PASS → còn 2 lỗi môi trường đã biết. Thử local: tab Đấu hạng trong trang Bảng xếp hạng (MT/ĐT), chuyển qua lại tab không đổi trang; NGU! nảy khi hết giờ. Chưa thử local: nút Tiếp tục màn lộ bậc sau sửa (Huy đang dùng khung trình duyệt), F2/F3 bằng tay.
- Push `2d20244→7d88ec7` 04:18:00 VN 17/11: màn chờ Đấu hạng dịch dòng "… điểm · Xếp lớp" và tên mặc định "Bạn" (R-10). `test:copy`, `test:i18n-ui` PASS.

### Chat 2 · Tracking Đấu hạng + Học Hành (17/11 ~05:50)
- Huy yêu cầu: "track toàn bộ đầy đủ … cả phần đấu hạng và học hành". Huy duyệt bản rà soát: "Duyệt, làm hết".
- Đã push staging `b4704b9` (fast-forward từ `f119a90`). Chưa lên production.
- Kiểm thử:
  - tsc;
  - `test:ranked-hoc-measure` mới;
  - test-all cổng riêng: chỉ còn 2 lỗi môi trường đã biết;
  - thử thật ở máy: Đấu hạng tìm/huỷ/ghép Máy/rời trận/luật; Học Hành mở/chi tiết/cách làm/lượt chơi; admin.
- Chi tiết: `docs/RANKED_HOC_TRACKING.md` trong game.

## Chat 3 (17/11) — worktree `work/staging-qa3-20261117`, nhánh `claude/staging-qa3-20261117`

| Mã | Mô tả (Huy báo) | Nguyên nhân | Commit staging | Port web prod | Port app 1.0.2 | Trạng thái |
|---|---|---|---|---|---|---|
| c3-1 | Vào Đấu hạng / Học Hành phải chờ mấy giây | Chờ nối đuôi. Học Hành: tải gói màn (29KB) → rồi mới tải cấu hình 346 màn (137KB, không nén, `no-store`, lần nào vào cũng tải lại). Đấu hạng: `versus/identity` → mở socket → chỉ khi `online` mới gọi profile/history/board; lúc chờ nháy "Đang kết nối… Thử lại". Đo staging MT: HH 0,78 s, ĐH 1,47 s | Bước 1 `a83e002`, bước 2 `7588bf9` (cả hai đã lên) | Chờ Huy | Cần xem (app có Học Hành/Đấu hạng native riêng; chưa kiểm app có chờ nối đuôi giống web không) | Lên staging, chờ Huy thử |

### c3-1 chi tiết
- Huy chọn phương án A, làm 2 bước (17/11).
- Bước 1 `a83e002`:
  - Server `GET hoc-hanh?config=1&have=<phiên bản>`: máy đã có đúng phiên bản thì chỉ gửi tiến độ (~0,8KB). Client cũ vẫn nhận đủ như trước.
  - Client nhớ cấu hình ở `hoc-hanh:config:v1`. Cấu hình không phải dữ liệu cá nhân nên giữ qua đăng xuất.
  - Đấu hạng gọi profile/history/board ngay khi mở, không chờ socket. Khách chưa có cookie bị 401 thì gọi lại khi đã kết nối (như cũ).
  - Tài khoản đã đăng nhập: nhớ sảnh ở `ranked:hub:v1:u:<id>`, hiện ngay rồi cập nhật ngầm. Đăng xuất/xoá tài khoản thì xoá sạch (`clearSession`). Khách chỉ nhớ trong RAM.
  - "Đang kết nối…" chỉ hiện khi kết nối lâu hơn 3 s; nút Tìm trận vẫn khoá tới khi online.
  - Màn Học Hành đã tải gói thì dựng thẳng, không qua Suspense (`lazyScreen.ts`).
- Bước 2 `7588bf9` (chờ Huy):
  - Home rảnh 1,5 s thì tải sẵn gói + dữ liệu Học Hành, và sảnh Đấu hạng.
  - Đấu hạng chỉ gọi GET, chờ phiên xác nhận, không gọi `versus/identity` nên không tạo khách mới. Khách chưa từng đấu: 401 một lần thì thôi cả phiên. Mỗi chủ tối đa 1 lần/phút.
- Đo trên staging thật sau bước 1 (MT, tài khoản QA Domain):
  - Học Hành lần sau: 0,78 → 0,55 s, cấu hình 137KB → 0,8KB.
  - Đấu hạng lần đầu: 1,47 → 0,39 s, hết nháy "Đang kết nối".
  - Đấu hạng khi đã nhớ: 0,15 s.
- Đo local với bước 2: Học Hành ~0,09–0,17 s (vào thẳng bản đồ), Đấu hạng hiện ngay khung đầu. Thử điện thoại 375 local: sảnh hiện ngay, Tìm trận bật khi online. Đăng xuất xoá `ranked:hub`.
- Test:
  - TS app/server sạch.
  - `test:hoc-hanh`, `test:hoc-hanh-i18n`, `test:ranked`, `test:ranked-hoc-measure`, `test:homescreen-client`, `test:account-session-client`, `test:copy`, `test:i18n-ui`, `test:accounts` PASS.
  - `test-all`: còn 2 lỗi môi trường đã biết (`training-net`, `training-library-v2-net`). 4 bài lỗi do trùng cổng 39159, chạy lại riêng đều PASS.
- Đo lường: `hoc_hanh_view.loadMs` = 1 khi bản đồ hiện ngay từ bản tải sẵn.
- Push `10db5cf→a83e002` 05:54:43 VN; bundle `index-910f1e87…` 05:56:01, `/health` ok/writable.
- Port production: cần cả server (`have=`) lẫn client. Không có chữ mới.
- Huy duyệt đẩy bước 2 (17/11): push `a83e002→7588bf9` 06:04:50 VN; bundle `index-0ad2dc67…` 06:06:03, `/health` ok/writable. Trên staging thật (MT, QA Domain, đã xoá bộ nhớ sảnh để thử riêng phần tải sẵn): Home tự tải sẵn; bấm Học Hành → bản đồ ~0,1 s (không còn "Đang mở…"); bấm Đấu hạng → sảnh ~0,14 s.
- 17/11 06:17: Huy duyệt "Lên production ngay". Production `24983c1` đã chạy. Server không phản hồi khoảng 11 phút khi deploy (06:05–06:17).

### Chat 2 · Web giống app QA 39 (17/11 ~19:13), Huy: "Sửa 1–4"
- Đã push staging `f1958e0`. Web có bản mới lúc 19:13, health ready/writable. Chưa lên production.
- Sửa:
  1. Rời trận Đấu hạng ra màn THUA: đã có sẵn trên staging từ `85afcb4`/`e74f037` (chat khác làm). Tôi thử lại 3 lần, đều ra màn THUA.
  2. Học Hành Chơi lại: ẩn khu phép tính lúc đếm và lúc lấy đề mới, cả điện thoại lẫn máy tính.
  3. Leo Tháp: hết giờ có chữ NGU rơi to (76px, khoảng 1,5 giây). Đã thử trên điện thoại và máy tính.
  4. Tiếng Anh Đấu hạng:
     - "points (estimated)";
     - "Best" chỉ hiện khi có bậc;
     - tab Wrong/Slow/All;
     - thẻ điểm: tên bậc một dòng, "just placed · provisional" dòng dưới;
     - "(you) · estimated".
- Kiểm thử:
  - tsc, test:copy, i18n;
  - test-all: 182 PASS. `tower-screen-qa` đã sửa phần giả lập và chạy lại PASS. Còn 2 lỗi môi trường đã biết.
  - Thử ở máy bằng tiếng Anh: không còn chữ Việt ở sảnh và màn kết quả.
- Chưa làm: mục 5 (Xem lại các câu) và mục 6 (AASA), chờ Huy. Bỏ cuộc 1v1 bạn bè (app b360938) cũng chưa làm.

### Chat 3 — c3-2 Khoá tạm tài khoản + khiếu nại (17/11, từ chat chính)
- Nguồn: nhánh local `codex/fairplay-appeals-20261117` (`9fa5801`, `3ae7e3d`, trên main `3174e79`; trong `game/.git`, đang checkout ở `work/web-production-20261116`). Doc: `docs/FAIRPLAY_TEMPORARY_LOCK.md`.
- Port sang staging, chỉ trên máy: worktree `work/staging-fairplay-20261117`, nhánh `claude/staging-fairplay-20261117` = `bf987d7` + `c0efe7d` trên staging `f1958e0`. 21 câu tiếng Anh mới chuyển từ `en.json` sang `imported.json` (id `game.`+sha256[:16]).
- **Không đẩy staging, không đẩy nhánh nguồn lên GitHub.** Lệnh push staging bị hệ thống chặn (doc có "Release hold"); Huy 17/11: "không cần, test kỹ nó work là được".
- Test:
  - TS app/server sạch. `test:fairplay`, `test:fairplay-client`, `test:fairplay-leaderboards`, `test:copy`, `test:i18n-ui`, `test:account-session-client`, `test:ranked`, `test:accounts`, `test:safety`, `test:sprint-leaderboard` PASS.
  - `test-all` 186 PASS, còn 2 lỗi môi trường đã biết.
- Thử tay bản staging trên máy (server + DB tạm, mã admin thử, tài khoản thử tạo mới), chơi 1 ván Nước Rút → hạng 1 trên bảng:
  1. Khoá (`POST /api/admin/fairplay/lock`, khoá lần 2 trả cùng mã vụ) → tài khoản biến khỏi bảng Nước Rút (tổng + bậc 1).
  2. Người chơi thấy hộp "Tài khoản tạm khoá" + lý do + Khiếu nại/Đăng xuất.
  3. POST `/api/start`, `/api/hoc-hanh` (riêng staging), `/api/versus/identity`, `/api/training` đều trả 423 `FAIRPLAY_LOCKED`.
  4. Gửi khiếu nại qua giao diện → "Đã nhận khiếu nại"; admin thấy `appealed` + nội dung; bảng vẫn ẩn.
  5. Mở khoá (`resolve unlock`) → hiện lại hạng 1, đúng thành tích cũ; người chơi thấy "Tài khoản đã được mở khoá" + phản hồi; bấm Tiếp tục rồi tải lại không hiện nữa; `/api/start` 200.
  - Các khoá dịch của hộp thông báo có đủ trong bộ dịch staging.
- Chưa thử: bảng Đấu hạng/Ngôi đền với người bị khoá (DB local chưa có trận Đấu hạng; `test:fairplay-leaderboards` đã phủ), nhánh "giữ khoá" (uphold) bằng tay, socket 1v1/nhóm đang mở, giao diện tiếng Anh bằng mắt, điện thoại.
- App: hộp thông báo ở `src/safety/FairPlayNotice.tsx` + `fairPlayNoticeControl.ts`; API `/api/fairplay`, `/api/fairplay/appeal`, `/api/fairplay/ack`, mã lỗi 423 `FAIRPLAY_LOCKED` (`src/account/api.ts` `onFairPlayLockDetected`). App 1.0.2 cần port nếu đi cùng đợt.

### Chat 2 · Bỏ cuộc 1v1 bạn bè + Xem lại các câu (17/11 tối)
- Phê duyệt:
  - Huy duyệt qua chat chính, chuyển tới chat này: làm hai việc cho web giống app.
  - Huy xem UI trước, rồi chốt: "Duyệt, gộp 1 nút".
- Staging `7bb3063`, push fast-forward từ `f1958e0`. Web có bản mới, health ready/writable.
- Gồm:
  - bỏ cuộc 1v1 bạn bè: hỏi trước → "Đang ghi kết quả…" → màn kết quả trong phòng cũ, có Gỡ lại (giống app `b360938`);
  - trang Xem lại các câu cho Nước Rút / Cháy Não / Leo Tháp (giống app `72ba1cf` + `bc26dbf`);
  - bỏ nút cũ "Xem lại bài vừa chơi";
  - máy tính: trang xem lại là một cột giữa.
- Kiểm thử:
  - tsc, test:copy;
  - test-all: 182 PASS. `versus-invite-client` đã sửa phần giả lập và chạy lại PASS. Còn 2 lỗi môi trường đã biết.
  - Thử ở máy với hai người chơi (hai địa chỉ khác nhau): bỏ cuộc → kết quả → hai bên đều thấy màn kết quả.
  - Xem lại các câu: thử điện thoại + máy tính, tiếng Việt + tiếng Anh.
- **Nhánh production chuẩn bị sẵn:** `claude/web-qa39-prod-20261117`, từ `origin/main` `3174e79`. CHƯA merge `main`, CHƯA deploy.
  - `ad569f1`, `e1f19d7`: Rời trận Đấu hạng ra màn THUA;
  - `022f9be`: port `f1958e0`;
  - `7193d7c`: port `7bb3063`;
  - `9613f47`: thêm 11 câu tiếng Anh vào `src/i18n/en.json`.
- Checklist: [CHECKLIST-QA39-WEB.md](CHECKLIST-QA39-WEB.md), mục 5–6.
- **Cập nhật 17/11 tối:**
  - Huy: "đẩy lên staging đi".
  - Rebase lên `7bb3063` (chat 2: Bỏ cuộc 1v1 + Xem lại các câu). Gộp câu dịch `imported.json` của hai bên. Ra `99f835d` + `9c24fcb`.
  - `test-all` 186 PASS, còn 2 lỗi môi trường cũ.
  - Push 20:08:40 → Railway staging **Deployment failed** (không đọc được log vì chưa đăng nhập Railway). `boot.ts` chạy thử trên máy với DB tạo từ bản cũ vẫn lên bình thường.
  - Đẩy commit rỗng `5fdda49` lúc 20:22:34 để build lại → Success 20:23:40. Bundle `index-35a8cfb5…` có `fairplay/appeal`, `/health` ok/writable. Tài khoản QA Domain: `/api/fairplay` = `{locked:false}`, không hiện thông báo.
- Nhánh production `claude/web-qa39-prod-20261117` (theo Huy "Triển khai cùng đợt này", qua chat chính):
  - Cherry-pick → `575ad7f` + `1fd0184` trên `9613f47`, worktree `work/web-qa39-prod-fairplay`. Gộp `en.json` của hai bên, không trùng khoá.
  - `test:copy` 2586 khoá, 0 thiếu. TS sạch. Test fairplay/leaderboard/ranked/accounts/safety/i18n PASS. `test-all` 186 PASS + 2 lỗi môi trường cũ.
  - Huy: "Cho đẩy nhánh production lên GitHub" → push FF `9613f47→1fd0184`. Không merge `main`, không deploy.
  - Nhánh nguồn `codex/fairplay-appeals-20261117` KHÔNG push (Huy chỉ nói nhánh production; nội dung đã nằm trong `575ad7f`/`1fd0184`).
  - App 1.0.2 đã có màn khoá tạm từ trước: `ccb68b4` (chat app, 19:27), TS + `test:fairplay-client` + `test:copy` PASS khi kiểm lại.
- Checklist Huy test trên staging (cần quyền admin staging, tài khoản QA, không khoá người thật):
  1. Khoá tài khoản QA: admin `POST /api/admin/fairplay/lock` `{account, reason ≥10 ký tự, confirmation:"KHOA TAM"}`.
  2. Tải lại trang bằng tài khoản đó → hộp "Tài khoản tạm khoá" + lý do; bấm chơi bất kỳ chế độ nào đều bị chặn.
  3. Tên biến khỏi Nước Rút / Ngôi đền / Đấu hạng.
  4. Gửi khiếu nại → "Đã nhận khiếu nại"; admin thấy trong mục an toàn/hỗ trợ.
  5. Mở khoá kèm lời phản hồi → hiện lại trên bảng, người chơi thấy "Tài khoản đã được mở khoá" + phản hồi, chơi lại được.

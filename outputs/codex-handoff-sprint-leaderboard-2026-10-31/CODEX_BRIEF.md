# Bàn giao Codex — Ngôi đền não to: Nước Rút xếp hạng theo bậc

31/10/2026 VN. Người gom: Claude (chỉ thiết kế/prototype, không code). Chủ sản phẩm: Huy. **Huy đã chốt hướng và yêu cầu gom để Codex triển khai.**

## 0. Hiện trạng (cập nhật 1/11)
- Màn kết quả Nước Rút, hiệu ứng 67 và màn kết quả Cháy Não/Leo Tháp **đã lên production**; `origin/main` lúc cập nhật là **`8647a26`** (CURRENT.md 01/11 15:16 VN). Bảng xếp hạng theo bậc **chưa bắt đầu** (chưa có nhánh).
- Bắt đầu từ `origin/main` mới nhất (fetch trước, `8647a26` hoặc mới hơn), nhánh mới (ví dụ `codex/sprint-leaderboard-tiers`). Không mang cấu hình staging vào nhánh tính năng.
- Chỉ web. Native (`NativeTempleScreen`) để sau.
- **Staging trước để Huy xem; production chỉ khi Huy ra lệnh riêng.**

## 1. Vấn đề
Đền hiện chỉ xếp Nước Rút **Bậc 1** (`server/leaderboard.ts` `modeLeaderboard`: bảng `runs`, `ranked=1`; ticket bậc > 1 là `ranked=0`) và gộp kỷ lục mọi luật cũ. Người chơi Bậc 2–5 không có chỗ đứng (snapshot 31/10: PB/owner bậc 1–5 ≈ 2.526/312/131/66/20).

## 2. Thiết kế đã chốt (Huy 31/10)
Prototype: [index.html](index.html) (chọn Đề xuất/Hiện tại, Máy tính/Điện thoại, người xem Bậc 1/3/5/khách). Ghi chú: [README.md](README.md).

1. **Hàng chip dưới tab Nước Rút:** `Tổng · Bậc 1 · Bậc 2 · Bậc 3 · Bậc 4 · Bậc 5`, mỗi chip ghi số người; chip bậc của người xem có chữ “bạn”. Điện thoại: 6 chip vừa một hàng.
2. **Tab Tổng:** bậc cao nhất **có thời gian** xếp trước; cùng bậc thì kỷ lục ở bậc đó nhanh hơn xếp trước. Mỗi dòng, bục và thẻ có **huy hiệu B1–B5** đứng trước thời gian.
3. **Tab Bậc N:** chỉ so kỷ lục người cùng bậc (cùng bộ đề).
4. **Chỉ kỷ lục bộ đề hiện hành** (`MASTERY_VERSION`, hiện `sprint-mastery-v3`), mỗi người một kỷ lục mỗi bậc. **Không gộp bản cũ**; bỏ chọn “Phiên bản” cho Nước Rút (Cháy Não/Leo Tháp giữ như cũ).
5. **Chỉ tài khoản** (như bảng hiện tại). Khách thấy thẻ mời đăng ký như hiện nay. Câu vị trí ở màn kết quả tính cả khách nên % có thể lệch thứ hạng đền — chấp nhận.
6. **Vào đền là thấy ngay bậc đang xếp hạng:** Nước Rút mở sẵn tab bậc hiện tại của người xem (bậc mastery hiện tại; nếu bậc đó chưa có thời gian thì bậc cao nhất có thời gian; chưa có gì thì Bậc 1). Mở đền từ màn kết quả/Home Nước Rút thì chọn sẵn chế độ Nước Rút. Hạng hiển thị ngay từ dữ liệu đã có (cache/hồ sơ), làm mới nền — không để thẻ trống chờ tải.
7. **Thẻ “Bộ não của bạn”:** dòng nhãn ghi “ĐANG XẾP HẠNG Ở BẬC N”; điểm lớn = huy hiệu bậc + thời gian; dòng hạng “Hạng #59 / 132 · Bậc 3” (hoặc “· Tổng”). **Mục tiêu = mốc top gần nhất phía trên:** “Nhanh hơn **x giây** để vào **Top N**” với mốc 3000/2000/1500/1000/500/200/100/50/20/10/3, rồi “lên **#1**”; đang #1: “Bạn đang đứng đầu Bậc N. Giữ ngôi đi!” (Tổng: “…đứng đầu đền…”). Tab Tổng: nếu người ở mốc đó thuộc bậc cao hơn mình → “Lên **Bậc N+1** là nhảy lên khoảng **hạng #…** (vượt … người)”. Xem tab bậc cao hơn mình: “Đạt chuẩn ở Bậc N để mở Bậc N+1…”. x = (kỷ lục mình − kỷ lục người ở mốc) + 0,01 s, làm tròn 2 chữ số, dấu phẩy ở tiếng Việt.
8. **Gần bạn:** khi ngoài top 12 hiển thị, sau “⋯” có mục **GẦN BẠN**: 2 người ngay trên, bạn (tô vàng), 2 người ngay dưới.
9. **Vương miện top 1:** emoji **👑** thay ký tự ♛.
10. Giữ toàn bộ bố cục đền hiện tại (`src/screens/LeaderboardScreen.tsx`): đầu đền, tab chế độ, thẻ, bục 3 người, “Những bộ não đáng gờm”, PlayerSafety, TempleArrival.

## 3. Gợi ý kỹ thuật
- **Nguồn dữ liệu:** `sprint_mastery_attempts` (`status='finished'`, `duration>0`, `version=MASTERY_VERSION`, owner `u:<userId>`), join `users` lấy tên. Bậc 1 cũng lấy từ đây (để chỉ bộ đề hiện hành). Đã có chỉ mục phủ `sprint_mastery_field(version,tier,status,owner,duration)` từ đợt kết quả. Xác minh lại số ván (`plays`) lấy từ đâu cho khớp với dòng “@user · n ván”.
- **API:** `GET /api/leaderboard?mode=sprint&tier=all|1..5`. Trả `rows` (top 50, kèm `tier` mỗi dòng ở Tổng), `total`, `counts` theo bậc (cho chip), `me` = `{tier, value, plays, rank, goal:{bracket, value} | {tierUp:{tier, landingRank}} | null, near:[2 trên, 2 dưới]}`. Khách: không `me`. Giữ tương thích client cũ: không có `tier` thì trả như bảng Bậc 1 hiện hành (hoặc báo rõ thay đổi nếu chọn cắt bảng gộp luật cũ).
- **Hiệu năng:** vài nghìn tài khoản; tính bằng SQL có chỉ mục mỗi request hoặc cache ngắn (≤ 30 s) **xóa khi `finishMastery` ghi kỷ lục mới**, để lời chào “VÃI! KỶ LỤC MỚI” thấy đúng hạng mới. Không quét toàn bảng nhiều lần mỗi request (gộp tính `rank`/`near`/`goal` từ một danh sách đã sắp).
- **Ranking:** cùng thời gian dùng `RANK()` như bảng hiện tại (đồng hạng), thứ tự phụ theo username.
- **Lời chào kỷ lục mới:** hiện chỉ tạo cho Bậc 1 (`newTempleRecord` bỏ bậc > 1). Đề xuất mở cho Bậc 2–5, mở đúng tab bậc vừa phá kỷ lục — nếu thấy rủi ro, giữ như cũ và ghi rõ.
- **Copy mới** phải có khóa `en.json` (Tổng → “Overall”, Bậc N → “Tier N”, mốc → “x s faster to reach Top N”, “GẦN BẠN” → “AROUND YOU”…); chạy `test:i18n`/`test:copy` (ghi rõ các key training thiếu sẵn trên main).

## 4. Kiểm thử
- Server test (DB tạm): xếp Tổng (bậc > rồi thời gian), từng bậc, chỉ v3, chỉ tài khoản (bỏ `g:`), đồng hạng, `counts`, `me.rank/near/goal` ở các mốc (giữa bảng, sát mốc, #1, ngoài top, tier-up ở Tổng), người mới lên bậc chưa có thời gian, cache bị xóa sau kỷ lục mới.
- Client: tab mặc định đúng bậc; thẻ hiện ngay từ cache; chip 6 nút vừa 375 px không tràn; 👑; EN.
- Hồi quy `python3 scripts/test-all.py` + `tsc` app/server; browser desktop 1280 + mobile 375 trên staging với dữ liệu giả nhiều bậc.
- Ghi commit/staging/QA/giới hạn vào CURRENT.md hub. Production chỉ khi Huy ra lệnh.

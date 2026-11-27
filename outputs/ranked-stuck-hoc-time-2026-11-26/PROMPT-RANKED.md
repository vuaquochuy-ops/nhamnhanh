# PROMPT cho Codex — Đấu hạng: sửa gốc lỗi kẹt hàng chờ (Huy duyệt 26/11/2026)

Dán nguyên văn cho Codex.

---

Bạn làm việc trong repo game Nhẩm Nhanh, remote `gh`. Đọc trước:
- `outputs/ranked-stuck-hoc-time-2026-11-26/README.md` và `ROOT-CAUSE-RANKED.md` trong hub: hiện tượng, số liệu, nguyên nhân gốc.
- Quyết định: `docs/decisions/2026-11-26-ranked-bot-name-scope.md`.

## Hiện tượng và nguyên nhân (tóm tắt)

Từ 21/11, khoảng 12% lượt tìm trận Đấu hạng bị treo vô hạn, không bao giờ gặp Máy. Lỗi chỉ xảy ra với người đã gặp khoảng ≥12 Máy trong 7 ngày.

`chooseBot` (`server/ranked/bot.ts:64`) loại mọi Máy có tên trùng **hoặc gần trùng** (lệch 1–2 chữ) với **toàn bộ** tên thật từng có. Với kho tên production, chỉ còn khoảng 12/12.000 Máy hợp lệ. Hết Máy thì hàm trả `null`, vòng lặp `rankedTick` (`server/index.ts:725`) `continue` mà không báo gì. Ngoài ra, mỗi giây vòng lặp duyệt lại 12.000 Máy, có so tên và chạy SQL quét bảng, trên luồng chính.

## Luật Huy chốt 26/11

- Tên Máy **trùng hẳn** (khoá `nameKey`: bỏ dấu, viết thường, bỏ khoảng trắng/./_/-) với **bất kỳ** tên thật nào thì vẫn loại, như spec §7.4.
- **Gần trùng** (`nearLimit` hiện có: lệch 1 chữ nếu tên ≤5 chữ cái, 2 chữ nếu dài hơn) **chỉ so với**:
  1. tên trong bảng xếp hạng Đấu hạng đang hiển thị (top 50 của `rankedBoard`);
  2. tên các **đối thủ người thật** người chơi đã từng gặp (Đấu hạng `bot=0` và 1v1 thường);
  3. tên của chính người chơi.
- Luật "không gặp lại Máy trong 7 ngày" đổi từ **chặn** thành **ưu tiên**:
  1. Máy hợp lệ chưa gặp trong 7 ngày;
  2. hết loại 1 → Máy hợp lệ đã gặp **lâu nhất**;
  3. không có Máy hợp lệ nào (lỗi) → Máy ít vi phạm nhất, kèm log lỗi.

  Không bao giờ để người chơi chờ quá thời điểm ghép Máy.

## Việc cần làm

0. **Đo trước khi sửa** (chỉ đọc, trên production, chỉ xuất số, không xuất tên nào): đếm số Máy hợp lệ theo (a) luật hiện tại, (b) chỉ trùng hẳn, (c) chỉ trùng hẳn + gần trùng với top 50. Báo ba số. Nếu (a) xa con số 12 thì dừng và báo lại trước khi làm tiếp.
1. Worktree/nhánh mới `codex/ranked-bot-fallback-20261126` từ `gh/main` mới nhất (production `0152d0f`). Không dùng checkout của chat khác.
2. `server/ranked/bot.ts` + `botNames.ts`:
   - **Danh sách toàn cục dựng sẵn:** tập Máy không trùng hẳn tên thật nào, cộng tập khoá gần-trùng với top 50. Dựng lại mỗi 10 phút và ngay khi `invalidateRealNames()` được gọi (đổi tên, tạo tài khoản: kiểm tra các nơi tạo tài khoản/đặt tên khách đã gọi hàm này chưa, thiếu thì thêm). Bỏ hai truy vấn SQL theo từng Máy trong vòng lặp (`users`, `versus_matches`); trùng hẳn đã nằm trong danh sách dựng sẵn.
   - **Phần theo người chơi:** lấy tên đối thủ người thật của owner (có giới hạn hợp lý, ví dụ 500 trận gần nhất) và tên chính họ. Loại Máy gần trùng với các tên này. Có thể cache theo owner vài phút.
   - Chọn theo 3 bậc ưu tiên ở trên. Trả về cả bậc đã dùng.
   - Mục tiêu hiệu năng: `chooseBot` < 5 ms với 12.000 Máy và kho 20.000 tên thật.
3. `server/index.ts` `rankedTick`: không còn nhánh `continue` khi không có Máy. Ghi telemetry `ranked_bot_fallback` (bậc 2/3) và log khi một entry chờ quá `botAt + 10 s`.
4. `/health` → `reports`/`ranked`: thêm số Máy hợp lệ toàn cục, thời điểm dựng gần nhất, số lần dùng bậc 2/3 từ khi khởi động. Không đưa tên vào health.
5. Test (`server/rankedtest.ts` và test mới):
   - Kho 20.000 tên giả lập kiểu Việt (ngắn, phổ biến) → số Máy hợp lệ toàn cục ≥ 2.000.
   - Owner đã gặp 200 Máy trong 7 ngày → vẫn được ghép Máy trong `botAt + 1 s`.
   - Tên trùng hẳn tên thật bất kỳ → không bao giờ được chọn.
   - Tên gần trùng top 50 / đối thủ đã gặp / chính mình → không được chọn. Tên chỉ gần trùng người lạ → được chọn.
   - Giữ hoặc cập nhật đúng ý các assert hiện có ở dòng 149–150.
   - Đo thời gian `chooseBot`.
   - Chạy `scripts/test-all.py` trên **cổng khác 39159**, cùng TypeScript server/app.
6. Commit tiếng Việt, ghi "Huy duyệt 26/11: gần trùng chỉ so BXH + đối thủ; 7 ngày thành ưu tiên".
7. Đưa lên **staging** (DB/backend riêng). Kiểm: tài khoản thử đã đấu ≥15 trận Máy liên tiếp vẫn ghép được sau ~13 s mỗi lần; `/health` staging hiện số Máy hợp lệ.
8. **Không push main, không deploy production.** Huy gom đợt production tối nay và tự ra lệnh.

## Báo lại

Ba số đo ở bước 0, nhánh/commit, kết quả test, số Máy hợp lệ trên staging, thời gian `chooseBot`, và mọi điểm lệch so với PROMPT.

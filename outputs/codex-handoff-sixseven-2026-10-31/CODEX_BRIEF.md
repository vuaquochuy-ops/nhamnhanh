# Bàn giao Codex — hiệu ứng “67” (T8) cho kết quả Nước Rút

31/10/2026 VN. Người gom: Claude. Chủ sản phẩm: Huy. **Huy yêu cầu gom lại để Codex triển khai.**

## 1. Hiện trạng (đã kiểm tra lúc gom)
- T1–T7 của [CODEX_PLAN](../sprint-web-result-claude-2026-10-31/CODEX_PLAN.md) đã được Codex làm xong và đưa lên staging: [release](../sprint-result-complete-2026-10-31/README.md). Huy đã xem bản staging trước đó và OK.
- Worktree `work/sprint-result-20261031` (sạch lúc gom).
  - Nhánh tính năng (dùng cho production sau này): `codex/sprint-result-complete-20261031`, HEAD `e9a3355` (= `c2e6ebf` → `a142936` → `d77dcf9` → `e9a3355`). **Không chứa** cấu hình staging.
  - Nhánh staging: `codex/sprint-result-staging-complete-20261031` = `9ee74da`, đã push FF lên `codex/practice-staging-20261022` (Railway SUCCESS 21:42:25 VN). Các merge staging **không bao giờ** được đưa vào main.
- **Chưa production, chưa native.** Production cần lệnh riêng của Huy.

## 2. Việc cần làm: T8 — hiệu ứng “67”
Spec đầy đủ, đã được Huy duyệt hướng: [EASTER_EGG_67.md](EASTER_EGG_67.md). Prototype mẫu (hình, nhịp, âm F): [easter-egg-67.html](easter-egg-67.html) — mở trực tiếp bằng trình duyệt, chọn âm **F**.

Đã chốt với Huy (31/10):
1. **Kích hoạt:** trả lời **đúng** câu có đáp án đúng bằng 67 (lấy từ engine, không từ chuỗi gõ). Sai/bỏ qua không hiện.
2. **Phạm vi:** cả 3 chế độ chơi đơn trên web (Nước Rút, Cháy Não, Leo Tháp). Không 1v1/nhóm/luyện tập. Không native đợt này.
3. **Đồng hồ dừng + khóa phím ~1,5 s** trong khoảnh khắc 67; phím gõ lúc khóa bị bỏ; câu kế tiếp chỉ hiện sau hiệu ứng. Thời gian này không tính vào kết quả, kỷ lục, mốc chuẩn bậc, thời gian trả lời câu sau. Cháy Não: 60 s đếm ngược cũng dừng. Leo Tháp: đồng hồ câu kế tiếp bắt đầu sau hiệu ứng.
4. **Hình (bản 2):** phép tính mờ, nền vàng + tia sáng → 6 và 7 trên hai bàn tay ngửa nhún so le 3 nhịp → bay vào giữa đập thành con dấu đỏ “67” + băng “SIX SEVEN!” + giấy vụn, khung bảng rung nhẹ lúc đập → mờ đi. Điện thoại: 6/7 không được che câu/bàn phím. Giảm chuyển động: chỉ con dấu tĩnh ~0,9 s. Tự vẽ, không nhúng clip/ảnh meme.
5. **Âm F:** trap 808 “doot doot” tự tạo (stab hai nốt tối + 808 + clap + hi-hat dồn trước cú đập), **không đọc chữ**, không chép giai điệu/cắt âm từ bài gốc. Xuất thành file từ chính đoạn Web Audio `SOUNDS.trap` trong prototype, < 40 KB, chuẩn hóa âm lượng ngang bộ âm hiện có, hạ nhạc nền khi phát. Tôn trọng công tắc âm. Trùng mốc combo: tiếng combo ưu tiên, hình 67 vẫn hiện.
6. **Không giới hạn số lần/ván.** Mô phỏng engine `c2e6ebf` (4.000 ván/cấu hình): 4–11% ván có hiệu ứng (≈1 trên 9–24 ván), gần như không ván nào 2 lần. Ghi con số đo lại của bạn vào release.

## 3. Bất biến (không được phá)
- Không đổi luật, đề, điểm, combo, phạt, NQ, mastery, BXH, dữ liệu người chơi.
- **Replay server phải vẫn khớp:** `server/verifyRun.ts` chấm theo đồng hồ ván trong log; client phải loại khoảng dừng khỏi đồng hồ ván (`t`, `durationMs`) và chỉ bắt đầu câu sau khi hết hiệu ứng. Thêm test replay có câu 67 cho cả 3 chế độ. Nếu thấy cần nhãn luật mới thì **hỏi Huy**, không tự đổi.
- Màn kết quả mới (T1–T7) giữ nguyên hành vi đã duyệt; không làm chậm màn kết quả.
- Không push main/deploy production nếu Huy chưa ra lệnh riêng.

## 4. Ngân sách hiệu năng (bắt buộc)
Prototype đo (Mac + Chrome headless CPU 4×/6×): ~60 fps, 0 khung > 50 ms; kích hoạt 5,5–20 ms ở CPU chậm. Bản thật phải đạt:
- Không khung nào > 50 ms trong hiệu ứng, đo với CPU throttling 6× ở 375 px **và trên một iPhone thật** (Safari).
- Kích hoạt ≤ 8 ms máy thường (≤ 20 ms ở CPU 6×): **tạo sẵn node giấy vụn/hình khi vào ván**, không tạo/giải mã nặng lúc kích hoạt.
- Âm tải + decode lúc rảnh sau khi vào ván; chưa sẵn thì bỏ âm lần đó, **không chờ**.
- Kết thúc theo thời gian thực (~1,5 s) kể cả tab ẩn/máy chậm, không đợi hoạt ảnh xong.
- Chỉ transform/opacity (`useWebMotion` trên web, Animated native driver); tia sáng vẽ sẵn xoay bằng transform. Không đạt trên máy yếu → bỏ tia sáng trước, rồi giảm giấy vụn.
- Ván không có câu 67 không tốn gì (không chạy component/không nghe khung hình).

## 5. Gợi ý code
- Điểm móc: `src/engine/useGame.ts` (nơi gọi `answerFeedback`, có kết quả đúng/sai và đồng hồ ván), lớp hiệu ứng cạnh `ComboFeedback` trong `src/components/QuestionBoard.tsx`. Component mới ví dụ `src/components/SixSeven.tsx`, âm trong `src/audio/`.
- Tracking: đếm `egg67` (số lần hiện) và số phím bị bỏ lúc khóa trong tổng hợp cuối ván (`FeelMetrics`/engagement); không gửi sự kiện mỗi câu. Giữ mọi nhãn app cũ khi đổi `APP_VERSION`.
- Copy “SIX SEVEN!” giữ nguyên ở cả VI/EN; thêm khóa `en.json` nếu checker đòi.

## 6. Kiểm thử và phát hành
- Unit: kích hoạt đúng/sai/bỏ, đáp án 670/−67/6,7 không kích hoạt; khóa phím; đồng hồ dừng; replay 3 chế độ.
- Hồi quy đầy đủ `python3 scripts/test-all.py` (ghi rõ các FAIL có sẵn trên main), `tsc` app + server.
- Browser desktop 1280 + mobile 375: không che câu/bàn phím, giảm chuyển động, tắt âm, trùng mốc combo, EN.
- Làm trên nhánh tính năng (nối tiếp `codex/sprint-result-complete-20261031` hoặc nhánh mới từ đó), đưa lên **staging** trước (FF, giữ cấu hình staging riêng) để Huy chơi thử; production chỉ khi Huy ra lệnh, kéo baseline mới trước khi bật.
- Cập nhật CURRENT.md hub: commit, staging, QA thật, giới hạn.

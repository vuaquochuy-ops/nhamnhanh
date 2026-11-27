# Trứng phục sinh “67” — spec cho Codex

**Trạng thái 31/10: Huy đã duyệt hướng để triển khai** — prototype bản 2 (đồng hồ dừng + khóa phím ~1,5 s, hình 6/7 → con dấu 67), âm **F** (trap 808 “doot doot”, không đọc chữ), 3 chế độ chơi đơn web, không giới hạn số lần/ván. Production vẫn cần lệnh riêng.

31/10/2026 VN. Ý tưởng của Huy: câu nào có đáp án là 67 thì hiện hiệu ứng “67” vui, kiểu meme video. Claude viết spec, **chưa code**. Tách riêng khỏi [CODEX_PLAN](CODEX_PLAN.md); làm sau T1–T7 hoặc song song nếu không đụng file chung. Prototype để Huy xem cảm giác: [easter-egg-67.html](easter-egg-67.html) — Codex bám nhịp/hình/âm của prototype khi Huy duyệt.

## Hành vi (bản 2, theo phản hồi Huy 31/10)
- **Kích hoạt:** người chơi trả lời **đúng** một câu có đáp án đúng bằng `67`. Sai/bỏ qua không hiện.
- **Đồng hồ dừng (Huy yêu cầu):** suốt “khoảnh khắc 67” (~1,5 s) đồng hồ ván **không chạy**, phím **tạm khóa** (phím gõ lúc này bị bỏ, không dồn sang câu sau). Hết hiệu ứng mới hiện câu kế tiếp và đồng hồ chạy lại. Thời gian hiệu ứng không tính vào kết quả, mốc chuẩn bậc, kỷ lục hay thời gian trả lời câu kế tiếp.
- **Hình (nhịp ~1,5 s):** phép tính mờ đi, nền vàng + tia sáng quay → **6** và **7** bật ra hai bên trên hai “bàn tay ngửa” → nhún so le 3 nhịp theo nhạc → bay vào giữa, đập thành con dấu bút đỏ **“67”** + băng mực **“SIX SEVEN!”** + giấy vụn, khung bảng rung nhẹ đúng nhịp đập (phím đang khóa nên không ảnh hưởng nhập) → mờ đi. Điện thoại dùng cỡ nhỏ hơn. Tự vẽ, không nhúng clip/ảnh meme.
- **Âm:** Huy muốn âm mang chất beat meme six seven nhưng **không đọc chữ** (31/10). Prototype có F “Trap 808 doot doot” và G “Trap 808 + hi-hat dồn + bass trượt” (bass 808 rền/trượt, stab hai nốt tối, clap, hi-hat dồn trước cú đập), kèm A/B/C cũ — khớp 3 nhịp nhún + tiếng đập. Tự tạo, không chép giai điệu hay cắt âm từ bài/clip gốc. **Huy chọn F (31/10).** Bản thật: xuất F thành một file âm (render từ chính đoạn Web Audio của prototype), < 40 KB, chuẩn hóa âm lượng, hạ nhạc nền (duck) trong lúc phát, nạp lười (chỉ tải khi gặp câu 67 đầu tiên hoặc preload sau khi vào ván, không chặn tải trang). Bản thật xuất thành file âm (< 40 KB) từ kiểu Huy chọn. Tôn trọng công tắc âm. Trùng mốc combo: tiếng combo ưu tiên, hình 67 vẫn hiện.
- **Giảm chuyển động:** chỉ con dấu “67” + băng chữ hiện tĩnh rồi mờ (~0,9 s), đồng hồ vẫn dừng trong thời gian đó.
- **Tần suất:** mỗi lần gặp đều hiện (câu đáp án 67 hiếm).

## Tác động kỹ thuật của việc dừng đồng hồ
- Server (`server/verifyRun.ts`) kiểm tra theo **đồng hồ ván** trong log (`t`, `durationMs` khớp câu cuối + phạt; Cháy Não `durationMs=60000`), không so giờ thực. Vì vậy nếu client loại thời gian tạm dừng khỏi đồng hồ ván và câu kế tiếp chỉ bắt đầu sau khi hết hiệu ứng, **replay server vẫn khớp, không cần đổi cách chấm**. Codex phải xác minh lại bằng test replay (Nước Rút/Cháy Não/Leo Tháp) có câu 67.
- Cháy Não: 60 s đếm ngược dừng trong khoảnh khắc 67 (người chơi được trọn 60 s chơi thật).
- Leo Tháp: đồng hồ từng câu của câu kế tiếp bắt đầu sau hiệu ứng; tim không bị trừ trong lúc dừng.
- Ghi nhận thời gian xem màn hình/`inputActiveMs` vẫn tính bình thường (đó là thời gian người thật nhìn, không phải đồng hồ ván).
- Có thể coi là thay đổi luật thời gian: nếu Codex thấy cần nhãn luật mới (ví dụ để tách thống kê), phải hỏi Huy; mặc định không đổi nhãn luật vì thời gian ván không đổi ý nghĩa.

## Giữ trải nghiệm (bắt buộc)
- **Tần suất — đã kiểm tra bằng mô phỏng (31/10):** engine thật ở `c2e6ebf` (`createRun`/`createTower`, luật hiện hành s7/b8/t4, mastery v3), 4.000 ván mỗi cấu hình, trả lời đúng/sai ngẫu nhiên theo tỷ lệ sai cố định. Tỷ lệ **ván có ít nhất một lần hiện hiệu ứng** (trả lời đúng câu đáp án 67):

| Chế độ | Giả định | Ván có hiệu ứng | ≈ 1 trên |
| --- | --- | --- | --- |
| Nước Rút Bậc 1 | sai 0% / 20% | 7,1% / 4,8% | 14 / 21 ván |
| Nước Rút Bậc 2 | sai 0% / 20% | 7,4% / 7,7% | 13 ván |
| Nước Rút Bậc 3 | sai 0% / 20% | 9,4% / 8,3% | 11–12 ván |
| Nước Rút Bậc 4 | sai 0% / 20% | 9,2% / 8,4% | 11–12 ván |
| Nước Rút Bậc 5 | sai 0% / 20% | 5,2% / 4,6% | 19–22 ván |
| Cháy Não | 20 / 35 câu mỗi ván, sai 15% | 5,6% / 11,1% | 18 / 9 ván |
| Leo Tháp | sai 10% (~68 câu) / 20% (~20 câu) | 10,8% / 4,1% | 9 / 24 ván |

Số lần hiện trên mỗi ván gần bằng tỷ lệ ván có hiện → hầu như không có ván nào hiện 2 lần. **Khớp với trí nhớ của Huy (~mười mấy ván mới gặp 1 lần)** → **không giới hạn số lần mỗi ván**. Giới hạn: mô phỏng không theo thời gian trả lời thật hay hành vi người thật; Cháy Não/Leo Tháp phụ thuộc số câu mỗi ván. Script: scratchpad `sim67/sim.ts` (không commit).
- Không làm chậm vào ván/tải trang: âm và component nạp lười; hình chỉ dùng transform/opacity (Web Animations), tia sáng có thể bỏ trên máy yếu nếu đo thấy rơi khung.
- Khóa phím chỉ trong khoảnh khắc 67; không ảnh hưởng điểm, thời gian, kỷ lục, mốc chuẩn bậc, NQ.
- Tắt âm thì không phát; giảm chuyển động thì bản tĩnh ngắn.
- Đo sau khi bật: tỷ lệ bỏ ván ngay sau khoảnh khắc 67 và phím bị bỏ trong lúc khóa (đếm tổng hợp cuối ván), để biết có gây khó chịu không.

## Ngân sách hiệu năng (bắt buộc, Huy lo lag 31/10)
Đo prototype trên Mac (browser pane, 31/10): khung hình đều 16,6 ms (60 fps) cả lúc thường và trong hiệu ứng, khung dài nhất 17,7 ms, **0 khung > 33 ms**, desktop và mobile; xử lý phím kích hoạt 1,9–4,6 ms. Đây là máy mạnh, chưa phải điện thoại yếu.
**Đo thêm với CPU bị hạ tốc (Huy yêu cầu thử máy yếu, 31/10):** Chrome headless qua DevTools Protocol, `Emulation.setCPUThrottlingRate` 4× và 6×, khung 1280 và 390, profile tạm:

| CPU | Khung | fps trong hiệu ứng | Khung dài nhất | Khung > 33 ms | Khung > 50 ms | Kích hoạt | Mở khóa sau |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 4× chậm | máy tính | 59,9 | 33,4 ms | 1 | 0 | 12,6 ms | 1,60 s |
| 4× chậm | điện thoại | 60,2 | 16,8 ms | 0 | 0 | 5,5 ms | 1,61 s |
| 6× chậm | máy tính | 60,9 | 16,8 ms | 0 | 0 | 20,1 ms | 1,61 s |
| 6× chậm | điện thoại | 60,4 | 16,8 ms | 0 | 0 | 7,9 ms | 1,61 s |

Kết luận: chuyển động không giật kể cả CPU chậm 6× (vì chỉ dùng transform/opacity, trình duyệt giao cho bộ xử lý đồ họa). Điểm tốn nhất là **lúc kích hoạt** trên khung máy tính (tạo 22 mảnh giấy + đăng ký hoạt ảnh: 12–20 ms khi CPU chậm) — xảy ra đúng lúc đồng hồ đã dừng nên không ảnh hưởng thời gian, nhưng bản thật nên **tạo sẵn các mảnh giấy một lần khi vào ván** và tái dùng để kích hoạt < 8 ms. Mở khóa đúng ~1,5 s (sai số do bước kiểm tra 25 ms). Giới hạn: hạ tốc CPU không mô phỏng GPU yếu và Safari iOS → vẫn phải thử iPhone thật; lớp tia sáng (mask) là nghi vấn đầu tiên nếu máy thật giật.
Script đo: scratchpad `perf67/run.cjs` (không commit).

Bản thật phải đạt:
- **Không khung nào > 50 ms** trong khoảnh khắc 67, đo với Chrome DevTools CPU throttling 6× ở khung 375 và trên một iPhone thật; trung bình ≥ 50 fps.
- **Kích hoạt ≤ 8 ms** (máy thường) và ≤ 20 ms khi CPU chậm 6× từ lúc chấm đúng tới lúc bắt đầu hiệu ứng; tạo sẵn node giấy vụn/hình khi vào ván, không tạo/giải mã gì nặng ở thời điểm này.
- **Âm giải mã sẵn:** tải + decode file âm F ở thời điểm rảnh sau khi ván bắt đầu (hoặc lúc vào màn chơi), không phải lúc gặp câu 67; nếu chưa sẵn thì bỏ âm lần đó, **không chờ**.
- **Không chờ thêm:** câu kế tiếp hiện đúng lúc hết hiệu ứng (~1,5 s, đồng hồ đã dừng); nếu tab bị ẩn/máy chậm, mốc kết thúc theo thời gian thực, không theo việc hoạt ảnh xong.
- Chỉ animate transform/opacity; tia sáng dùng ảnh/SVG vẽ sẵn xoay bằng transform (không mask/gradient tính lại mỗi khung); giấy vụn ≤ 22 phần tử; dọn hết node khi xong.
- Nếu đo không đạt trên máy yếu: bỏ tia sáng trước, rồi giảm giấy vụn; giữ 6/7 + con dấu.
- Ván không có câu 67 phải **không tốn gì**: component/âm không chạy, không lắng nghe khung hình.

## Gợi ý triển khai
- Điểm móc: nơi đã biết kết quả câu đúng ở chơi đơn — `src/engine/useGame.ts` (gọi `answerFeedback`) và lớp hiệu ứng cạnh `ComboFeedback` trong `src/components/QuestionBoard.tsx`. Đáp án đúng lấy từ câu hiện tại của engine, **không** từ chuỗi người chơi gõ.
- Hoạt ảnh theo quy ước hiệu năng Safari của repo: `useWebMotion` (Web Animations, transform/opacity), hủy khi đổi câu/unmount; native giữ Animated native driver. Không cập nhật style bằng JavaScript từng khung.
- Component mới, ví dụ `src/components/SixSeven.tsx`; âm mới trong `src/audio/`.
- Copy mới (“SIX SEVEN!”) giữ nguyên ở cả tiếng Việt và tiếng Anh; vẫn thêm khóa vào `en.json` nếu checker yêu cầu.
- Tracking (để biết có ai thấy): đếm số lần hiện trong tổng hợp cuối ván của `FeelMetrics`/engagement (`egg67`), **không** gửi sự kiện mỗi câu.

## Phạm vi (Huy chốt 31/10)
- **Cả 3 chế độ chơi đơn** (Nước Rút, Cháy Não, Leo Tháp) trên web.
- 1v1/Đua nhóm: để sau (có dự đoán/xác nhận server, dễ phát trùng hiệu ứng).
- Màn luyện tập: không (giữ luyện tập tập trung).

## Kiểm thử
- Unit: kích hoạt khi đúng và đáp án 67; không khi sai/bỏ/đáp án khác (ví dụ 670, 6,7, −67).
- Lấy mẫu engine nhiều seed để báo **tần suất thực** câu có đáp án 67 ở từng chế độ/bậc (để Huy biết có hiếm quá không).
- Browser desktop 1280 + mobile 375: hiệu ứng không đẩy bố cục; đồng hồ đứng yên trong lúc hiệu ứng; phím gõ lúc khóa bị bỏ; câu kế tiếp chỉ hiện sau hiệu ứng; giảm chuyển động; tắt âm; câu 67 trùng mốc combo.
- Replay server: ván có câu 67 ở cả 3 chế độ vẫn được chấm hợp lệ, thời gian không gồm khoảng dừng.
- Đo không làm chậm nhập (so trước/sau như các lần chỉnh FX trước).

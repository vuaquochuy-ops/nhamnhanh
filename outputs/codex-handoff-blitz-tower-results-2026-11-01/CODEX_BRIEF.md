# Bàn giao Codex — màn kết quả Cháy Não & Leo Tháp

1/11/2026 VN. Người gom: Claude (thiết kế/prototype, không code). Chủ sản phẩm: Huy. **Huy đã chốt hướng và yêu cầu gom để Codex triển khai.**

## 0. Thứ tự với việc đang chạy
- Lúc gom, Codex còn ở đợt Nước Rút + hiệu ứng 67 (worktree `work/sprint-result-20261031`, nhánh `codex/sixseven-staging-20261031`, HEAD `a2136b1`). **Xong và ghi CURRENT.md đợt đó trước.**
- Còn một gói đã giao: [bảng xếp hạng Nước Rút theo bậc](../codex-handoff-sprint-leaderboard-2026-10-31/CODEX_BRIEF.md). Gói này độc lập (đụng `ResultScreen`/`App`/ticket, không đụng `LeaderboardScreen`/`leaderboard.ts`); làm trước/sau tùy Codex, **không chạy hai nhánh cùng sửa một file**.
- Bắt đầu từ `origin/main` mới nhất sau khi đợt Nước Rút lên production; nhánh mới (ví dụ `codex/blitz-tower-results`). Chỉ web. Staging trước; production chỉ khi Huy ra lệnh riêng.

## 1. Mục tiêu
Áp **cùng khung màn kết quả Nước Rút đã duyệt và đang phát hành** cho Cháy Não (`blitz`) và Leo Tháp (`zen`, luật `t4`). Khung:
1. **Ván này thế nào:** số lớn + **một** con dấu kỷ lục (không còn dòng “Kỷ lục của bạn”); phạt ghi ở nhãn.
2. **Mình đang ở đâu:** danh hiệu/tầng + **câu khịa thay dòng mô tả** + câu vị trí “Bạn kém hơn X% / hơn Y% người chơi <chế độ>” với thanh ghim “Bạn” (đầu trái “Never Give Up nhất”).
3. **Gỡ bằng cách nào:** **hai ô mục tiêu** sát nút Chơi lại; ô cần ít câu đúng hơn được tô vàng.
4. NQ (một dòng trong bảng chỉ số, không Top%), tốc độ từng câu, chỉ số, lưu ván (dòng gọn; lỗi lưu vẫn lên mặt chính), Luyện/Xem lại/Khoe xuống **Chi tiết ván**. Nút Khoe lên mặt chính theo luật ở dưới.

Prototype: [index.html](index.html) (chọn chế độ, ván mẫu, So sánh/Đề xuất/Hiện tại, Máy tính/Điện thoại). Ghi chú + quyết định: [README.md](README.md).

## 2. Cháy Não (đã chốt)
- Dòng mode: “Cháy Não · 60 giây”. Số lớn **Điểm**; nhãn “Điểm · đã trừ 120 (3 sai)” khi có phạt.
- Con dấu: “Kỷ lục đầu tiên của bạn” / “Kỷ lục mới — cũ là 3.920” / “Kỷ lục 3.920 · kém 910”.
- **Danh hiệu lớp giữ** (`titleFor` đã chạy cho blitz). **Câu khịa dùng nguyên bộ + thứ tự ưu tiên của Nước Rút** (`roastFor` trong `src/engine/sprintResult.ts`), chỉ đổi câu “kém hơn ván trước” thành **“Ủa, *cháy ngược à?*”**. Lịch sử (số ván, điểm ván trước, chuỗi không cải thiện) lưu **riêng theo chế độ**.
- Vị trí: kỷ lục **điểm** mỗi người, luật hiện hành (`RULESET.blitz`); đầu phải thanh “điểm cao nhất”.
- **Mục tiêu nói bằng số câu** (Huy chốt 1/11):
  - Ô 1 **Lên lớp**: “Đúng thêm **~k câu** → **lớp N**” (Thủ khoa/Thần đồng/Máy tính người dùng tên danh hiệu; đỉnh thang: “Đỉnh thang rồi. Còn mỗi kỷ lục.”). k = số câu đúng thêm nhỏ nhất (mỗi câu mang trọng số trung bình của câu đúng trong ván, thời gian cố định 60 s, giữ số sai) để `computeRating` đạt ngưỡng lớp kế. Làm tròn lên.
  - Ô 2 **Phá kỷ lục**: “Thêm **N điểm** (~k câu đúng)”, k = ⌈N / điểm trung bình mỗi câu đúng của ván⌉. Vừa lập kỷ lục: “**<điểm>** · vừa lập, giữ nhé”.
- Khoe lên mặt chính khi **vừa lên lớp** hoặc **hơn ≥ 90%**.

## 3. Leo Tháp (đã chốt)
- **Giữ Điểm làm số lớn** (Huy chốt). Nhãn “Điểm · hạ N trùm”. Con dấu kỷ lục theo điểm. Ngay dưới: “Hết 3 tim vì **2 sai + 1 lần NGU**” (từ `r.wrong`, `r.skipped` nếu có, `r.zen.timedOut`).
- Ô danh hiệu đổi nhãn thành **“LEO TỚI”**: **Tầng N** (gạch vàng; **từ tầng 10 là con dấu đỏ** như danh hiệu elite) + tên tầng nhỏ bên cạnh (`floorName`, ví dụ “Đỉnh trí tuệ”, “Huyền thoại +2”).
- **Câu khịa riêng (Huy duyệt):**

| Tình huống | Câu (phần sau dấu chấm/phẩy tô đỏ) |
| --- | --- |
| Tầng 1, ván đầu | Mới ra khỏi lớp học *đã hết hơi.* |
| Tầng 2, ván đầu | Mới tới thư viện *đã hết hơi.* |
| Tầng 1–2, từ ván 2 | Hệ Never Give Up. *Ngã nhiều, vẫn leo.* |
| Tầng 3–4 | Leo được nửa cầu thang. *Thở đi rồi leo tiếp.* |
| Tầng 5–6 | Cao rồi đấy. *Đừng nhìn xuống.* |
| Tầng 7–9 | Gió trên này mạnh. *Giữ tim cho chắc.* |
| Tầng ≥ 10 | Tháp này *nhỏ quá rồi.* |
| Kỷ lục mới (tầng < 10) | Leo cao hơn rồi. *Nóc vẫn còn xa.* |
| Kém ván trước | Ủa, *tháp thấp đi à?* |
| Mất tim vì NGU, 0 sai | Không sai câu nào. *Chỉ đứng hình đến chết.* |
| 5 ván liền không cải thiện | Quen tầng này quá *không nỡ leo à?* |

  Ưu tiên: tầng ≥ 10 luôn câu riêng → (từ ván 2) NGU → kỷ lục mới → kém ván trước → 5 ván không cải thiện → câu theo tầng. Ván đầu chỉ câu theo tầng. “Ván đầu/từ ván 2” và “kỷ lục mới” chỉ tính ván cùng luật `t4`.
- Vị trí: kỷ lục **điểm** mỗi người, luật `t4`; đầu phải thanh “lên nóc”.
- Mục tiêu:
  - Ô 1 **Lên tầng N+1**: “Còn **k câu**, câu cuối là **trùm 👑**” (k = số câu còn lại của tầng hiện tại theo engine `t4`; xác minh từ `climb`/`towerQuestion`, hiện 9 câu/tầng, câu thứ 9 là trùm).
  - Ô 2 **Phá kỷ lục**: “Thêm **N điểm** (~k câu đúng)” như Cháy Não; vừa lập kỷ lục: “**<điểm> điểm** · vừa lập, giữ nhé”.
- Khoe lên mặt chính khi **kỷ lục mới (không phải lần đầu)** hoặc **hơn ≥ 90%**.

## 4. Bất biến
- **Không làm chậm màn kết quả:** không `await` gọi mạng trước khi hiện. Dùng đúng cơ chế đã làm cho Nước Rút: phân phối kỷ lục tính sẵn ở server, **gửi kèm ticket trước ván**, nhớ bản gần nhất trên máy, có snapshot đóng gói cho lần đầu offline. Đo phím cuối → màn kết quả (Nước Rút: 29–44 ms) và không được tăng đáng kể.
- **Không bao giờ ẩn vị trí:** cùng rule Nước Rút (≥ 20 người nói %, tối đa 99%; 1–19 người đếm người; nhanh nhất/cao nhất “Chưa ai ở <chế độ> hơn bạn.”; chưa có ai “Bạn là người đầu tiên…”). Câu mới cần bản EN.
- **Population làm y như Nước Rút (Huy chốt 1/11):** câu vị trí ở màn kết quả so với **kỷ lục mỗi người, gồm cả khách lẫn tài khoản**, luật hiện hành, loại tài khoản test, không so với kỷ lục cũ của chính mình. (Bảng xếp hạng đền vẫn chỉ tài khoản — việc khác.) Nguồn gợi ý: `runs` cho tài khoản, kết quả ván khách đã chấm (`guest_tickets.result`) cho khách; ván khách đã nhận vào tài khoản không được đếm hai lần. Nếu nguồn ván khách thiếu cho chế độ nào, **báo Huy trước**, không tự chuyển sang chỉ tài khoản.
- Không đổi luật, đề, điểm, NQ, BXH, dữ liệu người chơi. Thách đấu/thách thức giữ bố cục cũ như Nước Rút.
- Hiệu ứng 67 (đồng hồ dừng) và hiệu ứng ăn mừng/kỷ lục hiện có giữ nguyên.

## 5. Gợi ý code
- Tổng quát hóa phần đã có cho Nước Rút thay vì nhân bản: `src/engine/sprintField.ts` (vị trí theo phân phối; thêm chiều “cao hơn là tốt”), `sprintResult.ts` (`roastFor`/`goalsFor` theo chế độ), `sprintHistoryStore.ts` (khóa theo chế độ), `server/sprintField.ts` (phân phối theo mode/rules, cache nền 10 phút, chỉ mục phù hợp cho `runs`).
- `ResultScreen.tsx`: nhánh bố cục mới áp cho `blitz`/`zen` không thách đấu, dùng chung component với Nước Rút.
- Tracking: mở rộng `result_view` như đợt Nước Rút (`resultLayout`, `positionKind`, `roastId`, `goalNear`, `shareUp`, `fieldSource`, `insightMs`) cho 2 chế độ; giữ nhãn app cũ.

## 6. Kiểm thử
- Unit: `roastFor` Leo Tháp đủ 11 ca + ưu tiên; ước tính k câu (Cháy Não lên lớp, phá kỷ lục, Leo Tháp tầng kế) với ván mẫu; vị trí “cao hơn là tốt” (đồng điểm không tính hơn, làm tròn, 1–19 người, cao nhất, người đầu tiên); snapshot offline.
- Server: phân phối theo mode/rules, loại test, không gồm chính mình, cache không chặn ticket.
- Hồi quy `python3 scripts/test-all.py` (ghi rõ FAIL có sẵn trên main), `tsc` app/server, `test:copy`/`test:i18n`.
- Browser staging desktop 1280 + mobile 375 cho cả hai chế độ: ván đầu, kém ván trước, kỷ lục mới, lên lớp (Cháy Não), tầng ≥ 10 và thua vì NGU (Leo Tháp), khách, mất mạng; tiếng Anh; không tràn ngang; đo thời gian tới màn kết quả.
- Ghi commit/staging/QA/giới hạn vào CURRENT.md hub.

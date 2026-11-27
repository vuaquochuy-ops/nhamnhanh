# Luyện tập production: trả lời tức thì, nhịp tự làm, đếm ngược, âm đạt — 27/10/2026 (Claude)

Yêu cầu Huy (27/10): sửa thẳng production, không qua staging.
- Phản hồi sau khi nhập đáp án chậm (hướng dẫn, tập làm, tự làm).
- Đúng hay sai đều sang câu tiếp ngay; có lựa chọn kết thúc bài.
- Vào bài tự làm thì đếm ngược 3-2-1 như các chế độ chơi, bỏ nút "Sẵn sàng".
- Không có âm thanh khi đạt bài.

## Đã phát hành
- Commit `e47b271` trên main (rebase trên `d267fb4` của luồng lịch sử/Tower), push fast-forward.
- Worktree `work/practice-prod-fixes-20261027`, nhánh `claude/practice-prod-fixes-20261027`.
- Railway deployment `fbf5510e` (service game production) build từ e47b271; Vercel deploy theo main.
- Không đụng staging, native, volume, dữ liệu.

## Thay đổi
- **Nguyên nhân chậm:** mỗi bước chờ một vòng gửi tới server rồi mới hiện kết quả, và sau mỗi câu còn tải lại hub. Local đo khoảng 20 ms mỗi câu, nên độ trễ là do mạng.
- **Áp dụng tức thì (`backend.jsx`):**
  - Các bước tính được bằng engine dùng chung được áp ngay trên máy: SUBMIT, CHOOSE, NEXT, EXAM_NEXT, BEGIN, TIMEOUT, FINISH, HINT ngoài lúc tự làm đang chạy, MICRO, EXPAND, DIRECT, EXPLORE_MODEL.
  - Âm thanh và rung phát ngay khi áp bước.
  - Server nhận các bước theo đúng thứ tự. Khi có nhiều bước đang chờ, chúng gửi chung một request `BATCH` (tối đa 24) và server xử lý trong một transaction: hoặc nhận hết, hoặc không nhận bước nào.
  - Server vẫn là nguồn chuẩn: kiểm revision/epoch/token và thời gian như cũ. Nếu trạng thái server khác máy thì lấy theo server.
  - START, RESUME_RUN, PREP, REPAIR và PAUSE vẫn chờ server trả lời. Hub chỉ tải lại khi rời màn chơi.
- **Nhịp tự làm:**
  - Câu đúng sang câu tiếp sau 250 ms, câu sai sau 450 ms. Phần tập làm có hướng dẫn giữ 800 ms để kịp đọc lời khen.
  - Bỏ nút "Dừng lại xem cách làm" vì phần xem lại lỗi đã có ở màn kết quả.
- **Kết thúc bài:**
  - Header thêm nút "Kết thúc", bấm hai lần ("Chắc chắn kết thúc?") để tránh bấm nhầm.
  - Engine có action `FINISH` mới (hai bản engine vẫn giống hệt nhau). Kết thúc sớm giữ các câu đã làm để xem lại và **không bao giờ tính đạt**.
  - Màn kết quả ghi "Kết thúc sớm sau x/n câu".
- **Đếm ngược:** dùng `Countdown` của game, có tiếng count và rung, rồi phát âm `go` và BEGIN. Nếu trang đang ẩn thì không tự bắt đầu; nút "Bắt đầu câu" chỉ còn là đường dự phòng.
- **Âm đạt:**
  - Trên local âm `win` vẫn phát, nên chưa tái hiện được lỗi production.
  - Âm đạt được chuyển sang phát ngay khi câu cuối làm bài đạt (lúc áp bước), không còn phụ thuộc màn kết quả mount sau phản hồi mạng. Celebration không phát kèn lần hai.
- **TIMEOUT:** server cho cùng độ lệch 2 giây như SUBMIT, vì đồng hồ của máy bắt đầu sớm hơn lúc server nhận BEGIN. Client có thêm cơ chế tự thử lại khi gặp 409.

## Kiểm thử
- **Typecheck và build:** app và server tsc qua; expo export web qua.
- **Test server:**
  - v2 18 nhóm, logic-fixes 8, policy 11, policy-ui SSR 27, context 12, target 8, evidence 9, history 22.
  - training-production chạy boot production trên DB tạm: 107 HTTP request.
  - Test mới `test:training-library-batch` (3 nhóm): batch cho kết quả giống gửi từng bước và giống dự đoán của client; batch lỗi không để lại gì; FINISH không cấp đạt; TIMEOUT trong cửa sổ 2 giây.
- **Browser local** (390×844 và 1440×900, mỗi request training thêm 450 ms để giả lập độ trễ):
  - Phản hồi sau khi gõ khoảng 5 ms; sang câu tiếp khoảng 220 ms (đúng) và 420 ms (sai).
  - S1 đạt 9/10, server xác nhận, âm `win` phát.
  - Kết thúc sớm cho 2/10, TRƯỢT.
  - Tập làm 8 câu: bước được nhận khoảng 6 ms, tự chuyển câu sau 800 ms.
  - Không có lỗi 409 hay banner lỗi.

## Giới hạn
- Chưa thử trên iPhone hay mạng thật.
- Âm đạt trên production chưa tái hiện được, nên chưa xác nhận nguyên nhân gốc.
- Nếu độ trễ server vượt khoảng 2 giây, câu trả lời có thể bị tính là gián đoạn như trước đây.

## Rollback
Redeploy Railway `c361901d` (d267fb4) và revert e47b271 trên main.

## Kiểm tra production sau deploy (27/10, khoảng 00:20 VN)
- Railway `fbf5510e` SUCCESS lúc 00:15:23 VN.
- Bundle Vercel `index-282ebd7a…` đã có code mới (endedEarly, lp-finish, playGo).
- Kiểm tra bằng guest mới tại https://nham-nhanh.vercel.app, khung 375×812, dạng S1:
  - Đếm ngược hiện sau khi START; câu 1 bắt đầu sau khoảng 3,5 giây.
  - Mỗi vòng gửi tới server mất 456–846 ms thật; đây chính là độ trễ trước đây người chơi phải chờ.
  - Phản hồi sau khi gõ 6 ms; sang câu tiếp 213–218 ms (đúng) và 415 ms (sai).
  - Request BATCH `SUBMIT+EXAM_NEXT+BEGIN` trả 200.
  - Kết thúc sớm: "Kết thúc sớm sau 4/10 câu", 3/10, TRƯỢT; không có banner lỗi.
- Chưa thử iPhone thật và âm đạt trên production; lần thử này kết thúc sớm nên không đạt.

## Vòng 2 — `ed6351d` (27/10, theo phản hồi Huy từ iPhone)
- **Không thấy nút thoát khi đang làm (ảnh C3 câu 5/10):**
  - Trên Safari iPhone trang có thể cuộn nhẹ và đẩy header ra khỏi màn; local 390×844 không tái hiện được.
  - Sửa: player cố định vào khung nhìn (`position:fixed; inset:0`). Khi đang làm, nút hiện rõ "← Thoát" (14 px, đậm).
- **Thanh thời gian giật (cảm giác 10 fps):**
  - Trước đây mỗi 40 ms set state width, nên cả CoursePlayer render lại.
  - Nay vẽ mỗi frame qua biến CSS `--lp-left` (transform scaleX), React chỉ render khi đổi mốc Thần đồng/Cấp 3/Cấp 2. Interval 250 ms dự phòng TIMEOUT khi tab ẩn.
  - Đo local: 46 giá trị khác nhau trong 600 ms.
- **Hiệu ứng đạt bài:**
  - Kèn `win` phát ngay khi câu cuối làm bài đạt.
  - 0,7 s sau, con dấu đỏ "ĐẠT! · QUA BÀI TỰ LÀM" dập xuống, dùng RecordSlam của game: âm levelup khi rơi, âm stamp và rung khi chạm, vòng sóng, pháo giấy; thẻ kết quả rung một nhịp.
  - Từ 1,4 s: 10 quả pháo hoa hai lớp màu, mỗi lần nổ có tiếng chuông.
  - Chỉ chạy khi vừa đạt, mở lại trang không chạy lại.
  - RecordSlam web nhận thêm chữ và âm tùy chọn; mặc định VÃI!/KỶ LỤC MỚI của game không đổi.
- **Kiểm thử:**
  - tsc, v2, logic, batch, policy-ui, context và export đều qua.
  - `test:tower-screen-qa` lỗi `process is not defined` y hệt trên main sạch d267fb4/e47b271, nên đây là lỗi có sẵn, không do bản này.
- **Chưa xác nhận:** cảm nhận trên iPhone thật.

## Vòng 3 — `9b251fa` (27/10): bỏ hẳn nút "Bắt đầu câu"
- **Huy hỏi vì sao vẫn còn nút "Bắt đầu câu 2".** Bản trước chỉ cho bài tự sang câu tiếp. Nút cũ vẫn để làm dự phòng và hiện lại khi bị chặn: mạng lỗi, vừa quay lại app, hoặc câu trước bị đánh dấu gián đoạn.
- **Sửa:**
  - Xoá hẳn màn "Sẵn sàng? / Bắt đầu câu x".
  - Câu sau luôn tự bắt đầu, kể cả sau gián đoạn. Bài chỉ chờ khi trang đang ẩn, đang mở Trợ giúp, hoặc đang kết nối lại; xong là tự chạy tiếp.
  - Câu bị tạm dừng (chuyển app hoặc xem cách làm) tự đếm ngược 3-2-1 rồi chạy tiếp, không còn nút "Tiếp tục".
- **Dựa trên `925bc22`:** bản này là của luồng khác, đã có tự thử lại khi mạng lỗi (2 lần) và khôi phục phiên. Mình không làm lại phần đó.
- **Kiểm tra local (390×844, mạng chậm 450 ms):**
  - Mở bài dở thì tự chạy.
  - Ẩn app rồi quay lại: đếm 3-2-1 rồi chạy tiếp.
  - Xem cách làm rồi đóng: đếm 3-2-1 rồi chạy tiếp.
  - Mất mạng 3 lần liên tiếp: hiện "Đang kết nối lại…", sau đó báo lỗi; bấm "Thử lại" thì tự chạy tiếp, không còn nút nào.
- **Test:** tsc, v2, batch, policy-ui, logic, connection-client 16 nhóm, connection-net 12 request đều qua.
- **Còn lại (mục 3 trong AUDIT):** sau "Thử lại", câu vừa trả lời lúc mất mạng vẫn bị lùi về.

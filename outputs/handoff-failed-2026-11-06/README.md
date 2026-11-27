# Điều tra `handoff_failed` (chuyển Safari/Chrome) — Draft

06/11 VN. Snapshot **13:42:17 VN** (lastReceived 13:42:16 VN). Lượt kéo mới bị máy chủ báo bận nên dùng snapshot này. Đơn vị: visitor (thiết bị/trình duyệt), sự kiện `escape_flow`. Chưa áp cờ test (research_flags chỉ 3 dòng).
Code đối chiếu: production `e55c872` (`src/account/browserEscape.ts`, `src/components/BrowserEscapeResult.tsx`, `server/accounts.ts`, `server/escapeHandoff.ts`).

## Số liệu
- Sự kiện lỗi không ghi lý do (không có mã HTTP/timeout). Nguyên nhân dưới đây là suy luận từ vị trí + thời điểm lỗi.
- 999 sự kiện lỗi / 348 visitor. Mẫu số đúng: 1.290 visitor đã thử tạo link (1.143 tạo được + 147 chưa bao giờ tạo được).
  - 27% visitor gặp ít nhất 1 lỗi; **11% (147) không bao giờ có link**; 201 người lỗi rồi sau đó vẫn tạo được.
- Lỗi ở bước **tạo link trong app (Threads/Facebook/Zalo)**: 992/999. Bước mở link ở Safari chỉ 7.
- **Màn hình kết quả sau ván**: 879/999 sự kiện; tỷ lệ visitor lỗi ~47% (263 lỗi / 560 tạo được, bản homescreen-v2). Lúc vừa mở trang (Android tự chuyển Chrome): 9 lỗi / 354 tạo được.
- Không phải server sập: lỗi rải theo lưu lượng (quanh mỗi lỗi ±60s: 2,6 lỗi khác vs 5 lần tạo; quanh lần tạo: 2,1 vs 6,2), không có phút dồn cục; tỷ lệ ổn định qua 03–06/11 và 4 bản app.
- Tỷ lệ lỗi tăng theo số lần thử của chính visitor trong 10 phút trước: 0 lần 19% · 1–2 lần 35% · 3–5 lần 47% · 6+ 45%.
- Lặp lỗi trên cùng trang: 192 trang lỗi ≥2 lần (tối đa 14). 393/529 trang lỗi trước khi có lần tạo thành công.
- Theo nguồn: Zalo 39%, Facebook 27%, Threads 25%.
- Hậu quả (tương quan): visitor từng lỗi chỉ 27/348 (8%) được dùng link ở trình duyệt đích; visitor không lỗi 378/942 (40%).

## Nguyên nhân khả dĩ (code), xếp theo mức khớp dữ liệu
1. **Timeout 2,5 giây** cho `escape/create` (API khác mặc định 15s, redeem 5s). Ở màn kết quả, request chạy ngay khi ván vừa lưu, cùng lúc gửi telemetry/lưu ván, và gửi kèm snapshot tiến độ (ghost, lịch sử) lớn dần theo số ván. Mạng di động + trình duyệt trong app → dễ quá 2,5s. Khớp: màn kết quả lỗi nhiều, lúc mở trang (snapshot gần rỗng) hầu như không lỗi; lỗi tăng theo số ván.
2. **Giới hạn 60 lần tạo/10 phút theo IP** (`x-forwarded-for`). Mỗi ván mới tạo link mới + tự làm mới 10 phút; nhà mạng VN dùng chung IP (CGNAT) → 429. Khớp phần tăng theo số lần thử; không giải thích được tỷ lệ cao vào ngày ít người (05/11).
3. Snapshot > 1,2 MB → server từ chối (`handoff_payload`). Chỉ người chơi rất nhiều; chưa đo được kích thước.
4. Tự làm mới 10 phút khi tab trong app ở nền → lỗi mạng, cộng thêm sự kiện lỗi (thổi phồng số sự kiện, ít ảnh hưởng số người).

## Chưa xác minh
- Log Railway cho `/api/escape/create` (429/500/thời gian xử lý) — sẽ phân biệt ngay giữa 1, 2, 3.
- Kích thước snapshot thực tế trên máy người chơi.

## Đề xuất (chưa duyệt, chưa code)
1. Ghi lý do vào `handoff_failed`: mã HTTP / timeout / số byte snapshot / ms chờ.
2. Nâng timeout create lên ~10s, tự thử lại 1 lần.
3. Dùng lại link còn hạn thay vì tạo mới mỗi ván; không tự làm mới khi tab ở nền.
4. Giới hạn tạo link theo guest/visitor thay vì chỉ theo IP.

Mã tái tính: `fail.py`, `fail2.py`, `fail3.py` (đọc read-only `work/analytics/latest.sqlite`).

## Lượt 2 — Root cause: timeout 2,5 giây (đã kiểm chứng trên dữ liệu)
Root cause: `prepareEscape` gọi `escape/create` với `timeoutMs:2500` (`src/account/browserEscape.ts:42`). Ở màn kết quả trong app Threads/Facebook/Zalo, một vòng gửi→server ghi→trả về thường vượt 2,5s trên mạng di động. Hết giờ thì app tự hủy và ghi `handoff_failed` (server có thể đã tạo mã). Không tự thử lại: lần sau là 10 phút hoặc khi người chơi bấm Sao chép.

Bằng chứng:
- Thời điểm so với lúc vào màn kết quả: tạo thành công p50 2,8s (p90 4,1s); lỗi p50 4,6s, tập trung 4–5s (444/835 trong giây thứ 4). Lỗi đến muộn hơn thành công ~2s → là hết giờ chờ, không phải bị từ chối nhanh (429/payload sẽ trả về sớm).
- Liều–đáp ứng theo tốc độ mạng cùng lúc (độ trễ sự kiện result_view tới server): <0,5s lỗi 4% · 0,5–1s 27% · 1–1,5s 44% · 1,5–2,5s 65% · 2,5–5s 73%.
- Không do tải server: tỷ lệ lỗi 34% khi toàn hệ thống <10 ván/2 phút, 42% ở 10–29, 34% ở 30–59.
- Trang chỉ có lỗi: 0/342 trang popup tự hiện (code chặn popup khi chưa có link còn hạn), so với 67/1.562 trang có link.
Loại trừ: server sập, quá tải, 429 theo IP (phản hồi nhanh, không khớp thời điểm), mở link ở Safari (7 lỗi), snapshot quá lớn (ghost/lịch sử nhỏ; sẽ lỗi nhanh).
Chưa xác minh: log Railway; số mã server đã tạo nhưng client đã hủy.

## Lượt 3 — Bản sửa (production `6876e0b` từ 06/11 16:45 VN)
Huy yêu cầu sửa trực tiếp (06/11). Worktree `work/handoff-timeout-20261106`, nhánh `codex/handoff-timeout-20261106`, nền production `e55c872`.
- Màn kết quả + ghi chú Safari nhóm/1v1 (`method='prompt'`): chờ tạo mã **12 giây**, hết giờ/mất kết nối/lỗi 5xx thì **thử lại ngay 1 lần** với cùng dữ liệu. 429/4xx không thử lại.
- Android tự chuyển Chrome lúc mở trang (`method='auto'`): giữ 2,5 giây, không thử lại.
- `handoff_failed` thêm `escapeFailure` (timeout/network/busy/server/rejected/other), `escapeWaitMs`, `escapeTries`; server whitelist mới, chuỗi tự do bị bỏ.
- APP_VERSION `2026-11-06-handoff-timeout-v1` (server vẫn nhận `2026-11-04-group-lobby`).
- Commit local `6876e0b`. Kiểm thử: TS app/server, export web, full suite 155 PASS; 2 suite training-net lỗi lần đầu vì worktree chưa có `dist`, chạy lại sau export PASS. Chưa push/deploy, chưa thử Threads/Zalo thật. `handoff_failed` ở luồng Android tự chuyển giờ ghi `escapeMethod=auto` (trước bị ghi nhầm `prompt`).
- Đo sau phát hành: so tỷ lệ visitor có `handoff_failed` ở màn kết quả theo app version; kỳ vọng giảm rõ, đọc `escapeFailure` để xem phần còn lại.

## Lượt 4 — Phát hành production và QA (06/11)
- Huy yêu cầu triển khai production + QA. Push main fast-forward `e55c872`→`6876e0b` lúc 16:40:53 VN. GitHub status Vercel và Railway success.
- Railway: 502 trong lúc khởi động (~16:41–16:45, giống các lần trước), health ready+writable/error=null từ 16:45:00; 6 mẫu lúc 17:07–17:08 đều 200 ~0,14s. Backup khởi động 16:44:54. Deploy xoá mã chuyển đang giữ trong RAM (người đang chuyển đúng lúc đó gặp hết hạn).
- Web: bundle `index-d4544365…` và index.html khớp từng byte bản export local cùng lệnh build Vercel + `EXPO_PUBLIC_SERVER_URL` production; bundle chứa APP_VERSION mới, timeout 12000, `escapeFailure`.
- HTTP production 17:05:09: create 718 ms (từ Mac, mạng cố định; snapshot 484 byte), redeem 491 ms trả đúng snapshot/mode/pb/sourceInApp/escapeMethod, dùng lại → 410. Gửi 1 sự kiện `handoff_failed` QA có `escapeFailure=timeout` → 200.
- Trình duyệt (built-in, UA thường): trang chủ desktop và 375×812 tải bundle mới, không lỗi console. Không giả lập được UA Threads/Zalo nên luồng trong app được bao bởi test client (12s, thử lại, lý do lỗi, Android 2,5s).
- Chưa xác minh: đọc lại trường lý do đã lưu trong DB (pull analytics 17:07 báo máy chủ bận xuất); thử trên Threads/Zalo/Facebook thật; tỷ lệ lỗi sau phát hành (đợi đủ dữ liệu theo app `2026-11-06-handoff-timeout-v1`).
- Dữ liệu QA: 1 capsule + 1 redemption + 1 sự kiện handoff_failed giả, 2 visitor QA ghi ở `work/analytics/qa-test-identities.txt` (ngoài Git); loại khi phân tích.

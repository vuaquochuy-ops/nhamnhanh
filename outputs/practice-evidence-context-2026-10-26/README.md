# Sửa audit lỗi 2/3: cùng bằng chứng chọn bài và lưu origin phiên ở server

Ngày 26/10/2026. **Đã triển khai local, commit `041e7a99bcab796594f03b538cd50f9f74e4a160`, chưa push/deploy.** Huy duyệt sau khi review nguyên nhân và phương án hai lỗi. Giữ UX, nội dung và điều kiện đạt đã chốt.

Checkout `work/practice-target-identity-20261026`, nhánh `codex/practice-target-identity-20261026`, working tree sạch. Nền `e97555c` đã sửa lỗi 1 D4→inverse→X4, trên staging `3f68a6e`. Nhánh local hiện chứa cả ba sửa lỗi; staging đang chạy không tự thay đổi theo commit local này. Không sửa checkout Claude hoặc main/native.

## Lỗi 2 — một tập bằng chứng xuyên suốt

Sprint/Blitz selector thu `SelectionEvidence` nội bộ từ chính các quan sát đã qua rule/cấp/window/cutoff/dedup/timing của mình. `withMethod` chỉ vote method/course từ tập đó, bỏ truy vấn lịch sử thứ hai. Giữ điều kiện chọn và xếp hạng hiện hành của từng mode.

Sprint dùng lỗi hợp lệ hoặc câu đúng có timing vượt benchmark đã hiệu chỉnh của nhu cầu tốc độ. Blitz dùng tín hiệu A/T thực sự thắng khi tạo nhu cầu; dữ liệu credit để chọn chặng học vẫn tách riêng. Vì vậy một mục tiêu tốc độ chưa đủ credit học không bị chuyển sang chọn bài từ lỗi ngoài phạm vi. Không đổi công thức A/T, ngưỡng 0,05, policy đã chốt hoặc các phần còn Draft.

Khi đã thử resolve mà không có course tương thích, `libraryCourseId:null` giữ nhu cầu ở unavailable, không quay về một bài source đoán. Không gửi các routing rows bổ sung ra public suggestion payload. Luyện tự do vẫn không dùng log để chọn đường.

## Lỗi 3 — server quản lý origin, chuyển chặng không xóa context

- Bấm gợi ý gửi intent guided một lần khi OPEN; server kiểm tra mục tiêu thật và lưu origin/mode/target. Snapshot trả origin. React không còn giữ guided state làm căn cứ cho mọi START.
- Plain OPEN/reload và START chặng tiếp theo giữ origin hiện hữu. Tiếp tục phiên cũ không yêu cầu mục tiêu phải tiếp tục nằm trong top gợi ý ở mỗi chặng.
- Chọn từ catalog/next-course chỉ đánh dấu *lần bắt đầu mới* là free. Xem/tiếp tục bài đã lưu giữ context; RESUME_RUN hoặc tiếp tục làm trong run đang hiển thị bỏ cờ free còn chờ. START lượt mới từ catalog mới xóa context. Intent không bị mất khi reload sau OPEN.
- Guided origin có assessment identity ở server. START exam bind identity hiện tại; gắn mục tiêu vào một bài tự làm đã trả lời dở hoặc kết quả cũ không được dùng các câu cũ để đóng mục tiêu. Cùng mục tiêu chưa xong được tiếp tục; mục tiêu khơi lại sau cutoff cần lần đánh giá mới.
- Entry đổi origin tăng revision, giữ chặn tab cũ. Claim giữ origin với epoch/owner rules hiện có. Timing gián đoạn/trợ giúp và pass không đổi.
- Context cũ còn hợp lệ được giữ/nâng khi chuyển chặng. Phiên đã mất context không bị đoán lại chỉ vì có gợi ý cùng course; tiến độ/master thực sự đã đạt vẫn giữ.

## UX và nội dung

Không thêm màn hình, nút, copy hoặc thay CSS/layout. `App.jsx` chỉ bổ sung callback intent vào các nút/link sẵn có; `backend.jsx` đổi phối hợp request/state. Thư viện 83 mục/2.932 fact, engine/lesson programs, số câu, d, timing, pass và 12 miền pending giữ. Hash kho vẫn `fcfefb55…f32`, xem [build.json](build.json). Bundle web mới `index-07b3260148b22062c875411775e4186e.js` vì handler đổi; không dùng bundle giống nhau làm chứng cứ UX ở lượt này.

## Kiểm thử cuối

Các kiểm tra cuối dưới đây đã qua (exit 0), dùng database memory/tạm và dữ liệu giả:

| Phạm vi | Bằng chứng |
|---|---|
| Routing evidence | [9 nhóm](evidence.log): old rules, tier, window, canonical corrected/dedup, course cutoff, Blitz rules, per-question timing/dominant signal, Sprint clock, unresolved mapping |
| Origin/context | [12 nhóm](context.log): ba chặng+JSON/reload, active exam gián đoạn, catalog/resume/free, implicit resume, missing/valid legacy context, free exam không được claim hồi tố, reactivation, stale tab/mode, account claim, transactional API/idempotency/owner |
| HTTP mới | [134 requests](context-net.log): log cũ không chi phối 75%, guided OPEN retry, reload/chuyển chặng, pass đóng mục tiêu, evidence mới mở lại, free pass không cutoff, tab cũ/owner riêng |
| Library v2 / logic 1-2-4 / lỗi 1 | [18 nhóm v2](v2.log), [8 nhóm logic](logic.log), [8 nhóm source/target](target.log) |
| Selectors / legacy | [27 nhóm training](training.log), [explanation parity](explanations.log), [13 nhóm Blitz](blitz.log), [Tower](tower.log) |
| Operations/goals | [130.000 source questions/148 journeys](operations.log), [11.692 comparisons/54 selector journeys](goals.log) |
| HTTP / fixture / package | [71 requests v2](v2-net.log), [Tower HTTP](tower-net.log), [private fixture HTTP/isolation](fixtures.log), [117 runtime dependencies/minimal boot](package.log) |
| Build | TypeScript [app](app-ts.log)/[server](server-ts.log), [Expo export](export.log), `git diff --check` qua |

Một số npm scripts dùng tsx CLI bị sandbox chặn IPC; chạy cùng test qua `node --import tsx`. Các test cần cổng localhost chạy với quyền mở server tạm. Test HTTP mới ban đầu gặp rào chắn tên database staging và đã sửa setup theo rào chắn đó; không nới gate. Tất cả log kiểm thử cuối đã qua.

## Browser QA local

Chỉ server local `localhost:59879`, SQLite tạm dưới `/tmp/nham-context-ui.*`, một guest QA riêng. Đã dừng server và đóng tab thử khi xong. Không có request mutation staging/production, không dùng dữ liệu người chơi thật.

1. Seed hai lỗi 75% hợp lệ và 20 lỗi 25% luật cũ: Home hiển thị đúng bài 75%, link P2-75.
2. Bấm gợi ý, bắt đầu Tập làm, nhập đúng `260 ÷ 2 = 130`.
3. Reload toàn trang, mở lại Góc luyện tập: bước 130 vẫn giữ.
4. Về lộ trình, bắt đầu Tự làm: server giữ cùng context ID/mode sprint/target P2-75 và bind assessment.
5. Quay về catalog, tìm P2-75, mở và START exam mới: context được xóa, origin free, không bind mục tiêu cũ.

Đối chiếu server ở từng mốc: [browser-context.json](browser-context.json), script đọc chỉ QA DB [qa-snapshot.py](qa-snapshot.py). Chưa có iPhone/Safari/Android/audio hoặc nghiệm thu live sau phát hành.

![Gợi ý đúng 75% từ lịch sử giả](home-75.png)

![Tự làm sau reload](exam-after-reload.png)

Tiếp tục: nếu phát hành, fetch/ghép đúng staging mới nhất rồi kiểm chứng release riêng. Ba lỗi audit đã có sửa local, nhưng các phần production integration, 12 miền pending, policy Blitz và nghiệm thu máy thật trong [audit production](../practice-production-readiness-2026-10-26/REVIEW.md) vẫn còn.

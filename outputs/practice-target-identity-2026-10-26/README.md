# Sửa định danh mục tiêu Tower → thư viện luyện tập

Ngày 26/10/2026. Huy duyệt phương án sửa lỗi 1 trong audit production và yêu cầu giữ UX đã chốt. **Đã triển khai local và commit, chưa push/deploy.**

- Checkout: `work/practice-target-identity-20261026`, nhánh `codex/practice-target-identity-20261026`, HEAD `e97555ca90a67d0d05bb8830d1c59b7b5d6fbdb2`, working tree sạch.
- Nền: staging `3f68a6e7f64549cff701f59415e74a4917968199`, đã fetch trước khi sửa; không dùng/sửa checkout Claude đang làm việc riêng.
- Scope chỉ lỗi nhầm source D4 với target X4; audit lỗi 2 (method vote với log luật cũ), lỗi 3 (reload/chuyển chặng mất guided context), 12 miền pending và policy Blitz chưa đổi.

## Hành vi đã sửa

Selector Tower giữ `operationSourceSkill=D4` để truy vết nhưng truyền thêm `operationTargetSkill=X4` khi câu đã biến thành tìm thừa số. Resolver thư viện lưu target gồm source, skill cần luyện, course, method và Tower scope. Mở bài và lọc bằng chứng sau khi đạt dùng target course X4; giữ ranh giới mode/scope/thời điểm.

`? × 3 = 72` từ nguồn D4 mở bài X4. Bài chia trực tiếp vẫn mở D4. Prompt tìm thừa số không thể fallback sang bài chia dù chỉ có một candidate. Câu ngoài miền X4 hoặc course/method không tương thích không được ánh xạ sai để lấp chỗ.

Đạt D4 không đóng nhu cầu X4. Đạt X4 theo gợi ý đóng đúng scope; ván bắt đầu sau thời điểm đạt có thể khơi lại nhu cầu. Cutoff D4 sai từ phiên bản trước không còn che bằng chứng inverse X4. Phiên cũ đang làm D4 vẫn được hoàn thành và giữ master thực sự đạt ở D4, nhưng context inverse sai không được ghi cutoff mới. Không reset dữ liệu hoặc chuyển master D4 thành X4.

Không sửa component/UI/CSS, nội dung, kho đề, bộ sinh game, engine học, thời gian, điều kiện đạt, số câu hoặc ba phần học/tập/tự làm. **Export web tạo đúng tên bundle `index-a2a43f6ff311cf5a3468e3144e08cc63.js` như nền staging đã audit**; xem [build metadata](build.json). Các file runtime frontend không thay đổi, hai file phía client chỉ thêm type metadata.

## Kiểm chứng

Tất cả kiểm tra cuối dưới đây exit 0, dùng dữ liệu giả và database memory/tạm:

| Kiểm tra | Kết quả |
|---|---|
| `test:training-library-target` | [8 nhóm mới](target.log): real selector→library API, source/target, route, chặn guided D4 sai, pass D4 không đóng X4, cutoff cũ, mode/scope/new evidence, pass X4/reactivation, legacy session, direct D4 và mapping 2.932 fact |
| `test:training-library-v2` | [18 nhóm qua](v2.log), giữ 83 mục/2.932 fact/12 pending và pure engine/client parity |
| `test:training-library-logic-fixes` | [8 nhóm qua](logic.log), giữ các sửa 1/2/4 trước đó |
| `test:training-tower`, `test:training-blitz` | [Tower qua](tower.log), [13 nhóm Blitz qua](blitz.log) |
| `test:training-operations` | [130.000 source questions, 148 journeys, 452 entries qua](operations.log) |
| `test:training-operation-goals` | [74 methods/60 items, 11.692 comparisons, 54 selector journeys qua](goals.log) |
| `test:training-tower-net` | [HTTP/replay/owner isolation/partial evidence qua](tower-net.log) |
| `test:training-library-v2-net` | [71 HTTP commands qua](v2-net.log), gồm scoring, persistence, idempotency, ownership và static web |
| TypeScript app/server | [App](app-ts.log) / [server](server-ts.log) qua |
| Expo web export | [Qua](export.log) |
| Staging Docker COPY/package boot | [117 runtime dependencies và server boot qua](package.log) |
| `git diff --check` | Qua |

Hai lần chạy HTTP/package ban đầu bị sandbox chặn mở cổng localhost (`listen EPERM`), log giữ ở `*-sandbox.log`; đã chạy lại với quyền mở cổng local và qua. Không phải lỗi code. Không đọc/sửa dữ liệu người chơi thật, không gọi API mutation live, không có browser/máy thật mới. Không tuyên bố đã sửa reload issue 3 chỉ từ kiểm tra persistence hiện hữu.

Tiếp tục: review/phát hành đúng commit này hoặc ghép lên staging mới nhất khi được yêu cầu; chưa có thay đổi trên staging đang chạy hay production. Các vấn đề audit còn lại nằm trong [báo cáo production](../practice-production-readiness-2026-10-26/REVIEW.md).

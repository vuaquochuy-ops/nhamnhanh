# Sửa chấm/nhật ký luyện — 27/10/2026

**Đã push main và deploy production `eb1989d`.** Huy xác nhận rõ “Cho phép push main và deploy production” cho đúng release này sau câu hỏi approval. Push fast-forward9755d0c→eb1989d thành công; chặn automatic approval review ban đầu đã giải quyết. VercelSUCCESS14:19:47VN/RailwaySUCCESS14:20:11VN; **liveQA14:22:25VN PASS**, đúng bundle/hash và12request qua domain web.

- Vercel: `C8oh5KJZ7s7n9vGnprZnLg4bHiq3`, [deployment](https://vercel.com/huys-projects-aeb16828/nham-nhanh/C8oh5KJZ7s7n9vGnprZnLg4bHiq3).
- Railway game production: `09e1ae83-d3b0-47ba-9c36-95e3a2383c27`, project5421b64d/service8ed91cc7/environment0d13a721 đúng môi trường main, [deployment](https://railway.com/project/5421b64d-f4b2-4d31-b03a-1f8ddf87ea05/service/8ed91cc7-20d5-47a5-9285-aea52533b4b6?id=09e1ae83-d3b0-47ba-9c36-95e3a2383c27&environmentId=0d13a721-4d3d-4474-be69-abc11739f754).
- [GitHub status đúng source](github-final.json).

- Commit `eb1989d3343e68e3e7d3f5b1bb46c01cfee44a6c`, nhánh `codex/practice-journal-sync-20261027`, checkout `work/practice-journal-sync-20261027`, sạch; nền main9755d0c. Không sửa checkout app/Claude/staging.
- [Quyết định Huy](../../docs/decisions/2026-10-27-practice-journal-confirmation.md): giữ250/450ms, chấm tại máy, gửi nhật ký nền, server xác nhận tiến độ/lần thi hiện tại.
- Sửa server clock theo BEGIN trong journal; giữ revision/epoch/token, seq liên tục, timeline tăng và bị chặn nếu vượt thời gian thực bất hợp lý. BATCH tối đa24, một transaction. Không nới cửa sổ2s từng câu; hỗ trợ1ms làm tròn timestamp. Phiên cũ giữ giao thức cũ; cần tải lại web để dùng client mới.
- Client rebase đầy đủ state/dòng chấm trên receipt, giữ chữ đang gõ cùng bước; completion lấy từ server. Retry giữ log các câu làm sau lô lỗi, cùng requestId khi mất phản hồi. Kết quả cuối/dấu đạt/âm thắng chờ receipt lần thi hiện tại; dùng chuyển cảnh câu cuối cũ, có thể kéo dài nếu mạng quá chậm.
- Không đổi bank2932/83mục, engine/rule, benchmark, selector, gợi ý, nhịp250/450/800, countdown, components/CSS. Không thêm thao tác UI.

## Kiểm thử

- **38/38 nhóm liên quan qua**: toàn bộ training suites, server package/runtime, connection timing; [danh sách](qa-tests.json). Lượt đầu sandbox không cho mở cổng (EPERM), đã chạy lại localhost ngoài sandbox và toàn bộ qua, không phải lỗi ứng dụng.
- Server journal:6 nhóm, mọi83dạng/full exam dồn nhiều BATCH,2.3s/tối đa24, timeoutchungBEGIN, replayidempotent, saiidentity/seq/token/time rollback, quantization1ms, pause/resume vàreloadđổiclock.
- Hook thật+LibraryConnection+productionhandler/SQLite tạm:6 ca —20câu chấm ngay/>24event chờ; chưa nhậnreceipt cuối thì0âmwin/chưaMaster; receipt20/20→1âmwin; server17/20dùMastercũ vẫn17/20/0win; BATCHtimeouttiếp được;3lần mấtresponse saucommit rồiretry khôngmấtcâu/khôngđếmđôi; giữchữđanggõ; reloadtrởlạivẫninterruptedđúngluật.
- HTTP production-mode thật, DBtạm:17request, gồmlegacy vàjournal BEGIN/SUBMIT2.3s,BEGIN/TIMEOUTcùngBATCH vàmấtresponse503saucommit. [Log](qa-test-training-connection-net.log).
- TypeScript app+server qua. Web productionexport qua; [bundle/hash](build.json), [log](export.log). UIpolicy27kiểmtraqua. Không chạy lại 5 suite baseline không liên quan đã biết; không tuyênbốtoànrepohếtlỗi.

## Giới hạn và tiếp tục

Chưa browser/iPhone/máy thật; không coi headless là nghiệm thu thiết bị. Queue ở bộ nhớ của phiên player, không bổ sung offline persistence: đóng/reload khôi phục phần server xác nhận và áp rule gián đoạn như trước. Không sửa hồi tố lịch sử/progress thật; không truy cập raw playerdata trong đợtfix.

App local `game-ios` còn cần ghép commit chung và kiểm thử trước TestFlight; không tự đổi source chat khác, không build/upload binary hoặc deploy backend fixture app.

## Xác minh production

[Live QA](live-qa.json), [script tái hiện](verify-live.py), hoàn tất **14:22:25 VN**:

- Web tải đúng `index-c78d3d2db8c76ef6177c5febfbcf4646.js`, SHA256 `c3f30f5b8870b6c7e92b69db9132ca40524591c3eee836fddd21db490aea21d7`, trùng build local của eb1989d.
- Backend production health200, storage/database ready; 1v1 giữvs6/experimentnull.
-12request qua domain web/backend, chỉ guest QA mới tách biệt: journal OPEN/START; BEGIN+SUBMIT2300ms cùngBATCH đủ chuẩn; replay cùngid/body không đếm đôi; BEGIN+TIMEOUT cùngBATCH lưu hàng/tiếp câu được; FINISH sớm không Master; reload đổi journal và giữ hai hàng; guest khác không kế thừa tiến độ. Cookie chỉ ở bộ nhớ script, không ghi file/log; không dùng tài khoản người chơi thật hoặc tạo ván xếp hạng/Master.
- Không sửa hồi tố progress/history thật, không reset volume/database hoặc fixture. Không sửa native/staging/checkout khác.

Huy tải lại web để nhận client mới. App source9fb7630 vẫn cần tích hợp/test fix chung trước TestFlight; không tự upload/build/deploy fixture backend app.

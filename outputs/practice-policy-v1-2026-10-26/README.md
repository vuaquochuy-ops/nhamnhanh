# Triển khai policy miền nhỏ và chọn gợi ý Cháy Não V1

Ngày 26/10/2026. Huy đã duyệt đúng phương án đã trình bày. **Đã triển khai và commit local `83bdd5e`; chưa push/deploy.**

Checkout `work/practice-policy-v1-20261026`, nhánh `codex/practice-policy-v1-20261026`, working tree sạch. Fetch đầu công việc thấy staging mới `7bc8850` (review game Claude); tạo checkout từ đúngref, ghép hai commit sửa ba lỗi audit thành `ac33a81` và `e99a37a`, rồi thêm policy83bdd5e. Không sửa checkout Claude, main/native hoặc checkout audit baseline.

## Kết quả

- **12 miền nhỏ có ngưỡng đạt rõ:** theo bảng [policy đã chốt](../../docs/product/practice-production-policy-draft.md), min=ceil(90% N) riêng cho danh sách này. Hỏi hết miền, mỗi fact một lần, xáo; giữ mốc thời gian/trợ giúp/gián đoạn. Master đủ83mục thay71.
- Bài ROOT13-19 mới đạt7/7 được cấp master và đóng đúng mục tiêu; game evidence mới sau đó có thể gợi ý lại. Bài tự luyện có thể nhận master nhưng không đóng mục tiêu.
- **Không hồi tố:** exam cũ thiếu assessment snapshot giữ pending-v0 khi tiếp tục hoặc xem kết quả. Mỗi START exam mới snapshot rule hiện hành. Giữ learn/practice/questions/accepted values/kết quả/master hợp lệ khác; không reset toàn bộ. Claim giữ provenance của small master; không nhập pass legacy/groupped thành small pass. Kết quả đã hoàn tất không thể được EXAM_NEXT lại để kéo dài cutoff.
- **Kho câu bất biến:** JSON gốc SHA256 `fcfefb55a3b442381e51ee24ae94de69bdcc75a97c7433e92cffedba90b18f32`,83course/2.932fact không đổi. `assessment-policy.js` overlay dùng chung client/server; small policy và cutoff có version riêng, khóa nội dung cũ/ordinary keys giữ.
- **Cháy Não:** giữ số học hiện có T dạngdiệntích, max(A,T),0,05 và tie-break; khóa `blitz-balanced-selection-v1`, marker trong suggestion. Đây là chọn gợi ý luyện, không đổi điểm/thanh trong trận hoặc pass v2 thường20/18. T/max không còn Draft sau approvalHuy.
- **UX:** không thêm màn hình/nút/CSS hoặc đổi mô hình/lịch học. Các thành phần hiện có tự hiện đúng N/min và mẫu số83. Phiên cũ tiếp tục hiện rule cũ. Hai file engine/policy có bản client/server byte-identical.

## Kiểm thử cuối đã qua

| Kiểm tra | Kết quả |
|---|---|
| Policy | [11nhóm](policy.log): đủ12min,fullcoverage/pass/fail từngngưỡng,khôngkếtthúcsớm,timing/help/interrupt,legacy pending/result/claim,exactcutoff/replay,newBlitzevidence, V1 numeric/ranking |
| Policy HTTP | [41requests](policy-net.log): pending exam làm dở3/7 được giữ, xong7/7khônghồitố; STARTmớithật7/7 cấpMaster/đónggoal; thresholdclientbịbỏ; passkhácgiữ; replaykhôngrefreshcutoff; newevidencereactivate/ownerisolation |
| UI render tĩnh | [27checks](policy-ui.log):Master83,prep đủ12N/min,resultmớiMaster,resultcũkhôngMaster. DùngsharedReactcomponent vàserver snapshotgiả; khôngthaycho browserQA |
| Library v2 | [18nhóm](v2.log),pendingruntime0 vàfullparity |
| Các sửa trước | [8target](target.log),[12context](context.log),[9evidence](evidence.log),[8logic](logic.log) |
| Selectors/operation | [27training](training.log),[explanations](explanations.log),[13Blitz](blitz.log),[Tower](tower.log),[130.000questions/148journeys](operations.log),[11.692comparisons/54journeys](goals.log) |
| Hồi quy HTTP | [134context](context-net.log),[71v2](v2-net.log),[fixtureHTTP/isolation](fixtures.log) |
| Build | [AppTS](app-ts.log),[serverTS](server-ts.log),[Expoexport](export.log),[package118dependencies/minimalboot](package.log),gitdiffcheck |

Tất cả dùng dữ liệu giả/DBmemory/tạm, không đọc playerdata thật hoặc mutationlive. [Metadata build](build.json), bundle `index-5b70cc68377aec22646a470ad615aaa0.js`. Log `v2-initial.log` là assertion pending12 lịch sử trước khi cập nhật test theo ngưỡng đã duyệt; kiểm tra cuối là v2.log pending0.

## Giới hạn và phát hành

HTTPvàpackage đã mở server tạm kiểm thử thành công trước khi reviewerhếtquota. Bước mở server mới đểbrowserQA sau đó không được thực thi vì automaticapprovalreview thất bại do usage limit; không có kết luận thao tác không an toàn, không bypass/đổi kênh để mở server. Đã hoàn tất static sharedUIrender và các phần không cần escalation; chưa có ảnhbrowser/phone/Safari/Android/audio mới của policy này. Không xin duyệt policy lại vì Huy đã duyệt; hạn chế còn lại là môi trường kiểmthử.

Chưa push/deploy staging hoặcproduction. Activationclient/server/evidence, tíchhợpmain/hostingproduction và nghiệmthumáythật vẫn còn việc riêng; chốtpolicy không đồng nghĩa đã phát hành. Tiếp tục từ83bdd5e hoặc descendant, fetchstagingmới nhất trước khi phát hành.

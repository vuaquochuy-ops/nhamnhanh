# Màn kết quả Cháy Não và Leo Tháp · staging

Huy yêu cầu triển khai theo brief đã chốt ngày 01/11, sau đợt production Nước Rút + 67. **Đã triển khai và đưa lên [staging](https://nham-practice-web-staging.up.railway.app/); chưa phát hành production.** Tải lại trang rồi chơi Cháy Não hoặc Leo Tới Nóc để xem kết quả.

## Source và môi trường

- Bắt đầu từ `origin/main` mới fetch: `43f7cb7` (đã production Nước Rút + 67).
- Nhánh tính năng `codex/blitz-tower-results-20261101`: **8647a26ff0ade8978c9b8b9c6ecfa1dcb3552096**.
- Nhánh tích hợp `codex/blitz-tower-results-staging-20261101`, remote `codex/practice-staging-20261022`: **d5d24e8d04e827fb949a4b69cc3e4ecbbc432514**. Checkout `work/sprint-result-20261031` sạch.
- Railway deployment **0fbeb594-9ae9-4fcb-a2c7-0e2bfbd7df2b**, SUCCESS **01/11 12:52:55 VN**. [Deployment](https://railway.com/project/f073a444-de24-4a9f-94c2-767a78998a37/service/d5fd6add-332e-4b14-820c-c730121a0581?id=0fbeb594-9ae9-4fcb-a2c7-0e2bfbd7df2b&environmentId=21495f15-dac7-418e-b4cf-dd67181500ce).
- Cấu hình staging vẫn tách riêng; Vercel status của staging là luồng bỏ qua build, không phải phát hành production. Không sửa `LeaderboardScreen`/`leaderboard.ts`, không có nhánh BXH đang làm song song lúc bắt đầu.
- [Release verification](release-verification.json) ghi bundle/hash khớp byte export sạch, health `environment=staging`, database ready/writable. Main giữ `43f7cb7`; không native/TestFlight.

## Đã triển khai

Hai chế độ dùng chung body/footer kết quả Nước Rút: điểm lớn và một dấu kỷ lục, danh hiệu/tầng và câu khịa, vị trí cùng thanh ghim, hai mục tiêu sát Chơi lại. NQ là một dòng ở Chi tiết, các hành động phụ/lưu ván xuống dưới; lỗi lưu và cảnh báo chờ đồng bộ do mất mạng vẫn nằm trước Chi tiết.

Cháy Não giữ danh hiệu lớp và ngân hàng/thứ tự câu Nước Rút, riêng “Ủa, cháy ngược à?”. Mục tiêu lên lớp là số câu đúng thêm nhỏ nhất ở 60 giây, giữ số sai và trọng số trung bình câu đúng. Phá kỷ lục là thêm điểm và số câu đúng ước tính. Ván chưa đủ 4 câu đúng vẫn chưa được xếp lớp, không tự đổi luật danh hiệu; trường hợp 0 câu dùng trọng số câu đầu cho mục tiêu lên lớp, chưa bịa điểm/câu cho mục tiêu kỷ lục.

Leo Tháp giữ Điểm, “Leo tới · Tầng N” và `floorName`, dấu đỏ từ tầng 10, đủ 11 câu khịa với ưu tiên đã chốt. Mục tiêu tầng kế khớp engine 9 câu/tầng, câu cuối trùm. `wrong` có gồm timeout nên phần hiển thị trừ `zen.timedOut` trước khi ghi số sai, tránh đếm đôi; vẫn giữ luật mất/hồi tim hiện hành. Nếu người chơi kết thúc khi còn tim thì không ghi “Hết 3 tim”.

Phân phối theo luật `b8`/`t4`, mỗi owner một kỷ lục điểm: `runs` tài khoản cộng `guest_tickets.result` khách chưa nhận vào tài khoản; loại tài khoản test, chính mình và alias khách của mình trong cache. Ván khách đã claim không đếm hai lần. Ticket chỉ đính kèm bản tính sẵn; cache 10 phút làm mới ngoài request. Không thay bảng xếp hạng đền, luật/đề/điểm/NQ/replay hoặc dữ liệu lịch sử. Thách đấu giữ bố cục cũ. 67 và hiệu ứng kỷ lục giữ nguyên.

Lịch sử và mốc lớp tách theo owner/mode/luật. Đọc lịch sử/cache trước đếm ngược; phần insight mới lúc kết thúc không await/mạng. Bản offline đóng gói là phân vị tổng hợp có ngày, không ID. [Provenance](snapshot-provenance.json): snapshot **00:59:50 VN**, event mới nhất **00:59:48 VN**, 1.418 owner Cháy Não và 586 owner Leo Tháp, có cả tài khoản và khách. Owner không đồng nghĩa người duy nhất; snapshot không có cờ test không chứng minh mọi ván là người thật. Không có ID để loại chính mình khỏi snapshot đóng gói khi offline; live ticket loại được chính xác, cùng giới hạn snapshot Nước Rút.

## Kiểm thử và bằng chứng

- TypeScript app/server, kiểm thử mới về 11 câu khịa/ưu tiên, mục tiêu tối thiểu, trùm engine thật, đồng điểm, share, cache offline, owner/mode/luật, SQL khách/tài khoản/test/claim/self: PASS.
- Existing Sprint result/client và sprint-entry client: PASS. Hồi quy toàn bộ: 127 PASS / 6 FAIL ban đầu; mock mới của preload trong sprint-entry đã cập nhật và PASS, versus-pairs-net SQLite lock chạy lại DB tạm riêng PASS. Còn **4 lỗi cũ**: tower-client (mock Platform), tower-screen-qa (mock process), practice-client (mock Platform), copy (442 chuỗi có sẵn). [Log](regression.log), [copy](copy.log).
- `test:i18n` PASS; render i18n 248 màn thực ở 4 cỡ PASS; export web production/staging PASS; Docker package PASS trong full run. [Verification](verification.json), [design detector](design-detector.json).
- Ma trận browser fixture component thật: **36/36 ở 375 và 1280**, thêm desktop 1469. Có VI/EN, ván đầu, kém ván trước, kỷ lục, lên lớp, tầng 12, NGU, stale, offline/rejected. Vị trí luôn hiện, không chuỗi VI còn sót trong EN, không tràn ngang. Các trạng thái hiếm là fixture giả, không gọi là đã chơi tới tầng 12 trên server. [Tầng 12 EN](fixture-tower-top-en-375.png), [lỗi lưu EN](fixture-tower-save-error-en-1280.png).
- Staging thật: Leo Tháp kết thúc/lưu khách thành công; dòng NGU và mixed sai/NGU đúng. Cháy Não **618 điểm, 11 đúng, 0 sai, lớp 7**, mục tiêu ~2 câu lên lớp 8; server giữ ván khách. Ván 0 câu hiển thị chưa đủ xếp lớp. [Ảnh ván đầu desktop](staging-blitz-first-1280.png).
- Ngắt mạng thật giữa ván Cháy Não 375 px: hết 60 giây vẫn hiện kết quả, vị trí và hai mục tiêu; nhật ký lưu local/chờ tự đồng bộ. QA phát hiện dòng chưa đủ câu bị cắt và cảnh báo chờ mạng nằm dưới Chi tiết, đã sửa trong **8647a26** và cập nhật staging; ma trận cuối bổ sung trạng thái 0 câu **40/40 PASS ở 375 px** ([ảnh](fixture-final-matrix-375.png)). [Ảnh trước sửa](staging-blitz-offline-375.png); không coi ảnh này là bằng chứng bố cục final.
- Độ trễ staging: Leo Tháp 375 phím số cuối → DOM **10,4 ms**, tới khung sau hai rAF **36 ms**; Cháy Não desktop hết giờ → DOM **12,8 ms**, hai rAF **30,9 ms**. [Số đo/phương pháp/giới hạn](latency.json), [bằng chứng console](staging-tower-latency.png). Mẫu đơn, không CPU throttling; hai rAF là proxy paint, không đo pixel quang học. Đo trước hai chỉnh copy/offline cuối, không có thay đổi luồng kết thúc sau đó.

## Giới hạn và tiếp tục

Chưa QA máy thật cho hai màn mới. Chưa login tài khoản thật; phần population/claim/test và lịch sử owner kiểm bằng DB tạm/unit, live dùng khách. Browser fixture tắt âm/celebration ngoài phạm vi; ván staging thật giữ các hiệu ứng. Có warning `useNativeDriver` vốn có trên web; khi Offline có lỗi mạng dự kiến. Không gọi console sạch trong lượt offline. Không điền khảo sát giả.

Bắt đầu ván khi đã mất mạng hoàn toàn vẫn phụ thuộc luồng hydrate/preload hiện có; lượt UI thử trước ván bị hướng sang trạng thái phục hồi luyện tập do thao tác focus, nên không coi đó là PASS chơi offline từ cold start. Snapshot/cache mất mạng của hai mode được unit kiểm độc lập. Kiểm chứng live nêu trên là **mất mạng giữa ván**.

Huy xem staging. Khi có lệnh production riêng: fetch main mới, dùng nhánh tính năng **8647a26** hoặc descendant; không merge nhánh staging/cấu hình staging vào main. Không làm gói BXH trong lượt này. Source chi tiết ở `docs/SOLO_RESULTS_WEB.md` trong checkout.

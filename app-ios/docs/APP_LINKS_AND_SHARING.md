# Universal Links và ảnh kết quả chơi đơn · 20/10/2026

## Phát hành tích hợp · 20/10/2026

Web/server đã live commit `c2057c4439228028f6df1ef90bb0a726d91badca`; Vercel/Railway deployment và hai CI thành công. AASA ở origin và CDN Apple đều HTTP200 với đúng application ID. Không dùng link người chơi thật để thử arrival.

Build11 `4a107f0f-9b7b-48c3-9ddf-3e9427490a70` lỗi signing vì profile cũ thiếu Associated Domains; không có binary/submission/upload11. Đã bật chỉ capability Associated Domains qua API Apple, giữ chứng chỉ hiện có và cập nhật profile EAS. Build12 **1.0.0 (12)** `c03802f6-6a5a-4106-ad56-551b4c9c357e` FINISHED từ source `64fecd03abfaa9bd250f75f792e69d440dafb0f2` (gồm sửa remount phòng khác). Đã tải IPA, đối chiếu CFBundleVersion12, application ID `FARB3T6LA6.com.nhamnhanh.app`, profile cho phép Associated Domains và entitlement ký `applinks:nham-nhanh.vercel.app`. Template AppDelegate SDK57 chuyển Universal Links sang RCTLinkingManager.

Submission duy nhất12 `64d8fe90-7b8a-4be4-ae06-4264a760300f` đang IN_QUEUE tại EAS; Apple chưa có12 ở lần đọc này. Không tạo submission khác, không upload lại11/12. Chat Viết ipad idle và lần phát hành trước là10. Cần chờ submission hiện có và đọc trạng thái Apple trước khi báo sẵn sàng cài.

69 suite hồi quy qua; sau sửa cuối chạy lại test app-links/activation-client và TypeScript. Export iOS/web qua. Mock/SVG QA và signed entitlement không thay QA cảm giác nhập/Pencil/âm thanh hoặc Universal Links trên phần cứng. Chưa gửi App Review.


Nhánh `codex/native-parity` lấy build10/Pencil v2 làm nền và ghép hai commit footer ngôn ngữ của web. Chat tiếng Anh (`01a15353-9362-79e2-93a8-162068245d64`) phụ trách lượt tích hợp này; trước build/submit phải đọc EAS/Apple và chat Viết ipad, dùng build ID cụ thể và chỉ một submission. Build10 không tự có capability mới.

## Link

`src/links/appLinks.ts` chỉ nhận HTTPS đúng origin `EXPO_PUBLIC_SITE_URL` (production `https://nham-nhanh.vercel.app`), không nhận userinfo/host khác/URL quá dài. Root `?group=123456` vào phòng nhóm; `?c=...` dùng decoder luật hiện hành, giữ seed/tên/ghost; `?mode=sprint` đi qua start ticket/mastery chuẩn. `#reset=<64 hex>` vào form đặt lại mật khẩu, server vẫn kiểm tra hết hạn/dùng một lần và người chơi tự nhập mật khẩu. Token chỉ ở bộ nhớ màn hình, không đưa vào storage/history/analytics hoặc resolver URL.

`/r/<code>` gọi GET `/api/link-entry/<code>`: server đọc cùng bảng link, trả search chứa ref/arrival thật và mode giống redirect web. GET tính một arrival, HEAD không tính; no-store, không trả URL tùy ý hay chuyển hướng ra host khác. Không tạo dữ liệu lượt chơi giả trên production để thử. Nguồn native chỉ dùng allowlist nguồn hiện có; nếu đang có ván, giữ nguồn cũ đến khi ghi quit/finish rồi mới áp nguồn mới.

`useAppLinks` nhận getInitialURL và sự kiện URL khi app đang mở, loại lặp trong 1,5 giây và chặn initial URL/resolver đến trễ ghi đè link mới. Chờ khôi phục phiên và yêu cầu bắt đầu ván đang chạy xong. Đang ở game/group/versus thì hỏi trước khi rời; từ chối giữ nguyên ván. Lỗi mạng/resolver có thử lại/đóng, không tự khởi động ván khác. Lượt Sprint qua link sau vẫn có thể bắt đầu đúng một lần.

`public/.well-known/apple-app-site-association` liên kết `FARB3T6LA6.com.nhamnhanh.app`; Apple Team lấy từ log signing build9/10 hiện có. `app.json` có Associated Domains và team tương ứng. AASA chỉ khớp các root query/fragment ở trên và `/r/*`; privacy/support/admin/API vẫn ở web. `vercel.json` phục vụ AASA với application/json, không redirect. Cần xác minh entitlement trong binary đã ký khi build mới hoàn thành; không suy introspection thành thiết bị đã chấp nhận liên kết.

Web tiếp tục chạy bình thường nếu chưa cài app. Safari có thể tiếp tục ở web khi điều hướng cùng domain hoặc người dùng đã chọn website. Universal Links phụ thuộc cache/CDN Apple và lựa chọn người dùng; không khẳng định mọi lần bấm trong mọi trình duyệt đều mở app. Dùng Notes/Messages/Mail với link HTTPS trực tiếp khi nghiệm thu.

## Ảnh kết quả

`SoloResultCard` là vector1080×1350 dùng cùng vật liệu xanh/ô li/mực, danh hiệu, kết quả, ba chỉ số, NQ và lời thách đấu như thẻ web. Dùng copy Anh/Việt đóng gói, không chụp màn hình tài khoản. Export SVG thành PNG chỉ khi bấm chia sẻ, không dựng cây ảnh trong lúc chơi/animation kết quả. Có chống bấm lặp, timeout5 giây, hủy khi unmount và chặn callback cũ.

iOS ghi PNG vào cache rồi mở Share với file ảnh, nội dung và link thách đấu. Xóa file sau hoàn tất/hủy/lỗi; không xin Photos permission hoặc tự lưu ảnh vào thư viện. Ứng dụng nhận có thể tự bỏ caption theo khả năng của nó. Android dùng share sheet ảnh và chỉ báo đã mở; bản Android chưa phát hành trong lượt này. Web tiếp tục dùng canvas/share/download gốc, không thay renderer web. Lỗi tạo ảnh báo thử lại, không giả là đã gửi ảnh.

## Kiểm chứng

Test mới: `test:app-links` (parser, cold/warm/race/dedupe/offline/unmount và guard App thật), `test:link-entry` (DB tạm, routing/attribution/HEAD và redirect web), `test:result-share` (file/ảnh+caption+link/hủy/lỗi/dọn cache và12 SVG thật), `test:result-image-hook` (mount theo yêu cầu, timeout, unmount, callback cũ, bấm lặp). TypeScript, introspection Associated Domains, hồi quy/export tích hợp chạy trước bản thử. Hai SVG mẫu đã raster hóa và xem để kiểm tra chữ dài/khung.

Cần nghiệm thu trên iPhone/iPad thật: cài binary có entitlement; bấm link từ Notes/Messages/Mail khi app tắt/đang mở/đang chơi, phòng không còn tồn tại, link thách đấu/đặt mật khẩu hết hạn, mất mạng và retry; ảnh thành tích ở Sprint/Blitz/Tower, Việt/Anh, Save Image/Messages/Zalo và hủy sheet. Test mock không chứng minh iOS mở đúng app hoặc mọi ứng dụng nhận giữ caption.

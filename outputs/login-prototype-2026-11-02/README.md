# Sửa đăng nhập, đăng ký và lấy lại tài khoản · 02/11/2026

03/11 — **Đã phát hành web production `cf375ab` theo lệnh mới của Huy**, cùng homescreen và lời mời v2, giữ config production. [Release, QA sau deploy và phần chưa thử](../homescreen-production-2026-11-03/README.md). Các mốc “chỉ staging/chưa production” dưới đây là lịch sử. Không đổi cấu hình mail production hoặc phát hành native.

**Đã implement, push feature và deploy staging; chưa production, chưa nghiệm thu máy thật.** [Mở game staging](https://nham-practice-web-staging.up.railway.app/). Trong game bấm Đăng nhập để mở form mới. [Danh sách chữ VI/EN chờ duyệt](EN_COPY.md). Prototype gốc vẫn là [index.html](index.html); bản game dùng component/theme/i18n thật.

## Source và phát hành

- Main production sau fetch: **fa5d0fa**, mới hơn fa013a9. Không dùng checkout `game/` cũ ed17e7f.
- Feature: **8e13d67772436f2410202ee918e2a2a6b5730e03**, nhánh **codex/auth-flow-fixes-20261102**, đã push. Triển khai chính ở 8319d0b; hai sửa L5 từ QA ở 1009657/8e13d67.
- Staging: **049e15b4f5b88092d5232c800a62995682ba4065**, nhánh auto-deploy `codex/practice-staging-20261022`. Railway **62f01c49 SUCCESS lúc 16:45:41 VN**. Tree so feature chỉ khác `railway.json` và `vercel.json` đúng staging. [Bằng chứng deploy](qa/staging-deployment.json), [bundle/health/mail](qa/staging-final-verification.json).
- Checkout `work/sprint-result-20261031`; tracked tree sạch sau commit, giữ `dist-escape/` untracked. Main không merge/push/deploy; không native build/TestFlight/App Review; không đổi domain.
- Không gộp nhánh escape vào auth. Runtime staging hiện là auth, thay preview escape cũ; feature escape **c6a9025 / codex/inapp-browser-escape-20261102** còn nguyên để tiếp tục riêng. L5 chỉ phối hợp qua overlay coordinator.
- [Chi tiết kiến trúc/giới hạn](../../work/sprint-result-20261031/docs/AUTH_FLOW_FIXES.md), [phương án và bằng chứng duyệt L3/L6](IMPLEMENTATION_PROPOSAL.md), [quyết định](../../docs/decisions/2026-11-02-auth-flow-fixes.md).

## Kết quả L1–L9

| Mục | Trạng thái | Thực hiện, lệch/giới hạn |
| --- | --- | --- |
| L1 | Đã code/QA browser + server | Người mới vào Tạo tài khoản; máy từng đăng nhập vào Chào lại với username server xác nhận. `nn-last-login` chỉ username/at, không mật khẩu/token. `email_taken` chỉ sau submit, nút mang email sang login và focus password. Không endpoint kiểm tra email lúc gõ. |
| L2 | Đã code/QA tự động + browser | Rule trim/lower khớp server; không sửa input lúc gõ, lỗi sau blur/submit; Hiện/Ẩn cùng ô; 401 chung, 2 lối ra, hai lần sai có gợi ý. Bộ gõ iOS/autofill thật chưa thử. |
| L3 | Đã duyệt/implement/deploy | Số mới 9–15 chữ số không bắt buộc, bảng riêng `recovery_phones`, exact admin lookup, cleanup đúng chủ khi xóa; migration chỉ thêm bảng/index, không backfill/đổi số cũ. Privacy VI/EN đã bổ sung theo duyệt. |
| L4 | Đã code/QA browser + server | Sau register có @username, consent email riêng và Chơi tiếp. Chỉ báo đã lưu PB khi profile server xác nhận; khi chưa sync xong báo tạo tài khoản/sync, tránh hứa lưu sai. Bản local khổ 375 đã xác nhận giữ PB 0:22.09 và chuyển 3 ván khách. Consent có auth và account guard, không gửi thư tự động. |
| L5 | Đã code/QA browser + component | Solo guest có PB mới + ít nhất 2 ván trong đời máy, tối đa 1 lần/ngày; đợi lưu kết quả và ít nhất 6 giây để hiệu ứng hẹn giờ kết thúc; nhường toàn ván khi Safari giữ overlay. Short survey probe chỉ trì hoãn. Browser 1280/375 đã thấy lời mời sau hiệu ứng. QA phát hiện claim sớm rồi ẩn mất và hai thẻ vàng cùng lúc: đã sửa/test. **Ảnh chụp lần cuối trước patch ẩn thẻ khảo sát**; browser bị tắt quyền trước khi chụp lại patch nhỏ này. Không runtime escape ghép vào để thử hai feature chung. |
| L6 | Đã code/server/fake-provider + gửi test thật | Email che bớt, link 1 lần, 30 phút, gửi lại sau 60 giây. `503 mail_unavailable` chung trước lookup. Hàng chờ tối đa 16, gửi tuần tự, cách ít nhất 500 ms, timeout 8 giây, retry tối đa 3 cùng key/body; quota/config không retry vô hạn; backoff ≥60 giây/Retry-After; aggregate circuit lưu qua restart. Key staging riêng đã cấu hình và thư test Resend báo Delivered. **Chưa xác nhận hộp thư Gmail/người thật hoặc root cause lịch sử production.** |
| L7 | Đã code/QA browser + server | Dùng endpoint/form cũ, username được trống, note<=200/chặn control/idempotent; admin hiển thị note, vẫn cần Huy xác minh trước cấp. Zalo cấu hình một chỗ, selectable/copy/fallback chọn chữ, không zalo://. Server tests giữ ID/PB/NQ và thu hồi phiên/link cũ khi cấp mật khẩu. |
| L8 | Đã code/test whitelist | `APP_VERSION=2026-11-02-auth-flow-v1`; auth_flow thêm open/switch/validation/choice/resend/support/zalo/account_prompt và flags; không giá trị tên/email/số/note/password. Field dùng flat camelCase `authDefault/authFrom/authReason/authField/authRule/authChoice/remembered/hasUsername/hasNote/hasPhone`, boolean 0/1, theo convention telemetry repo. |
| L9 | Tự động/browser đã làm; máy thật chưa | Full 140 suite: 136 PASS/4 FAIL cũ, các test ảnh hưởng chạy lại sau 2 patch L5 đều PASS; TypeScript app/server, web export, i18n 248 render và detector PASS. Browser 375/1280 VI/EN đã thử. Chưa iPhone Safari/Threads, Android Chrome thật; chưa phiên bản OS, IME/autofill thật. |

## Mail phải vận hành bền vững

[Kiểm tra tình trạng production hiện tại lúc17:00VN](MAIL_CURRENT_STATUS.md): chưa thấy lỗi mới trong log, health/DNS/providerstatus tốt; chưa đọc lại delivery theo key production vì browser bị tắt. Không phải test gửi production.

**Cập nhật 02/11 16:54 VN:** Huy đã cho phép đọc production; đã tìm được cụm 10 POST503 ngày14–15/10, phù hợp nhánh thiếu/rỗng cấu hình trước khi gọi provider. [Chẩn đoán chỉ đọc và giới hạn](MAIL_PRODUCTION_READONLY.md). Cả hai tên biến hiện đã khai báo; không đổi hay deploy production.

Đã xác nhận và sửa **nguyên nhân trên staging**: thiếu cả `RESEND_API_KEY` và `ACCOUNT_MAIL_FROM`. Huy duyệt tạo key riêng “Nhẩm Nhanh staging auth QA”, quyền Sending access chỉ cho domain **mail.nhamnhanh.com**, lưu vào Railway staging; sender **Nhẩm Nhanh staging <staging@mail.nhamnhanh.com>**. Không lấy/copy/thay key production, không đưa key vào Git/log/tài liệu hay chat. Hai biến được apply/redeploy riêng staging.

Resend UI: domain Verified, sending bật, DKIM/SPF Verified; gói Free tại lần kiểm tra có 92/3.000 tháng, 0/100 ngày, rate của team 10 request/giây. Bộ lọc Errors 15 ngày không có kết quả. [Quan sát đã bỏ thông tin riêng](qa/mail-operations-observation.json). Không kết luận các lỗi cũ là quota hoặc DNS; request chưa tới provider có thể không xuất hiện ở đây. Code fa5d0fa vốn đã trả 503 khi thiếu cấu hình (khác mô tả lịch sử trong plan); lỗi provider trước đây chỉ callback failed sau 200, thiếu state/diagnosis chung.

Một yêu cầu reset staging **được Huy cho phép** đến địa chỉ test chính thức `delivered@resend.dev` trả 200, Resend báo **Delivered** và lọc đúng key staging. [Bằng chứng](qa/staging-mail-test.json), [ảnh](qa/staging-resend-delivered.png). Không gửi đến người chơi hoặc email cá nhân để QA. Đây là test sink; chưa chứng minh vào Gmail/Spam/Promotions của hộp thư thật. Link staging đã sửa từ địa chỉ production cố định sang địa chỉ staging; không tin header Host.

Trang admin có mục **Thư khôi phục tài khoản → Tải trạng thái gửi mail**, endpoint auth `/api/admin/mail-status`: trạng thái cấu hình và khả dụng, thời điểm nhận/lỗi gần nhất, loại lỗi/HTTP, thời điểm thử lại, bộ đếm và lượng quota đã dùng. Chỉ aggregate, không người nhận/nội dung/token; lỗi structured log để operator truy. **Chưa cài alert tự động ra bên ngoài**, chưa webhook bounce/delivery. Resend quota dùng chung với thư khác; chưa đổi plan/phát sinh gói trả phí. Muốn bảo đảm dài hạn cần nghiệm thu hộp thư thật, theo dõi quota/delivery và quyết gói khi tải thực tế vượt hạn mức.

Queue chỉ ở RAM để không lưu token đặt lại mật khẩu hoặc nội dung thư rõ; restart có thể mất job đang chờ, người chơi gửi lại. Circuit aggregate lưu SQLite qua restart; một replica, chưa phối hợp đa process. Success API chỉ nhận yêu cầu; provider accepted không đồng nghĩa inbox delivered. Không cam kết mail 100% không bao giờ lỗi.

## Kiểm thử và lỗi cũ/mới

- [140 suite](qa/suite-results.json): **136 PASS, 4 FAIL**. Chạy mỗi suite mạng với backend/DB tạm riêng; lần thiếu fixture/rate-limit do dùng chung backend được chạy lại đúng fixture trước kết luận.
- Cả 4 lỗi có đối chứng **fa5d0fa**: [baseline](qa/baseline-results.json). `tower-client` và `practice-client`: mock thiếu Platform; `tower-screen-qa`: sandbox thiếu process; `copy`: main có 442 key chưa dịch, nhánh này có 441. Không phải lỗi mới; không sửa ngoài phạm vi.
- Các harness auth/i18n cũ cần cập nhật boundary/mocks do tách AuthPanel và thêm expo-clipboard; đã sửa và PASS, không bỏ kiểm tra 401/duplicate/identity-before-sync.
- Test mới: rule trường nhập, ghi nhớ và chọn form; component AuthPanel/AccountScreen/AccountRecordPrompt thật; HTTP/SQLite cho số điện thoại, consent, mail và whitelist; mail retry/queue. Whitelist kiểm tra bỏ thông tin riêng tư. [Mail](qa/account-mail.log), [prompt](qa/account-prompt.log), [auth](qa/auth-feedback-client.log), [i18n 248 render](qa/i18n-ui.log).
- Sau patch L5 cuối: auth-feedback, prompt, survey, solo-result, sprint-result, i18n UI, TypeScript app/server và export chạy lại PASS; full 140 suite trước các patch L5. Đây không phải kết quả chạy lại toàn bộ 140 suite tại HEAD cuối.
- Browser local đã thử đăng ký có/không có số điện thoại; giữ nguyên tên “Nguyễn Hữu An”; báo lỗi sau blur; hiện mật khẩu; email trùng và focus ô mật khẩu; nhớ username; sai mật khẩu 2 lần; mail 503 và khôi phục không nhớ tên; mã yêu cầu; gửi mail giả lập thành công và khóa gửi lại; consent; giữ PB và 3 ván khách; L5 không hiện ở ván đầu, hiện sau PB đủ điều kiện.
- Staging: khổ 375/1280, VI/EN, form đăng ký, số tùy chọn và hỗ trợ. Nút sao chép Zalo hiển thị Copied rồi dán ra **0868637997** ([ảnh](qa/staging-zalo-paste-proof.png)); clipboard value bị công cụ che nên lấy bằng chứng trực quan, không coi kết quả đọc bị che/rỗng là thất bại sản phẩm. API đăng ký với phone riêng tư, email_taken, 401 chung, 503 chung trước khi cấu hình mail,admin status được bảo vệ: PASS [API](qa/staging-api-before-mail.json); sau cấu hình mail test qua provider: PASS.
- **Lỗi mới phát hiện và đã sửa**: lời mời bị một lần kiểm tra điều kiện khảo sát tiêu thụ; lời mời claim sớm trước hiệu ứng hẹn giờ; hai thẻ vàng cạnh nhau ở khổ 375. Hai lỗi đầu đã browser+unit xác nhận sửa; patch ẩn thẻ khảo sát đã test/export, chưa chụp lại do browser control bị tắt quyền.
- Prototype file đã đọc đầy đủ source; mở file:// bị browser policy chặn, link Claude yêu cầu đăng nhập nên chưa bấm prototype. QA trên game thật là bằng chứng implement, không giả là đã bấm prototype.

## Còn cần Huy/điểm tiếp tục

1. Duyệt toàn bộ [copy VI/EN](EN_COPY.md) trong staging. Storage/đoạn privacy/L6 và key staging đã được đồng ý, không còn chờ quyết lại.
2. Máy thật staging: iPhone Safari, iPhone trong Threads, Android Chrome. Ghi phiên bản OS/Threads/browser; kiểm tra Telex/VNI không nhảy hoặc mất chữ, sao chép Zalo và autofill mật khẩu iOS. Chưa có kết quả, chưa ghi version giả. iPhone Mirroring trước đó yêu cầu mở khóa; không coi viewport desktop là máy thật.
3. Đã kiểm tra production chỉ đọc theo lệnh bổ sung của Huy. Cụm unavailable/503 nằm ở14–15/10 và do nhánh cấu hình mail chưa sẵn sàng; không xác định được biến nào thiếu từ lịch sử giá trị. Xem [chẩn đoán](MAIL_PRODUCTION_READONLY.md); không có thay đổi production.
4. Test một hộp thư thật do Huy chỉ định để kiểm tra Spam/Promotions và đặt lại mật khẩu. Khi đặt lại qua browser, Huy tự nhập mật khẩu; không dùng tài khoản người chơi.
5. Bật lại browser control khi muốn QA ảnh footer cuối và L5 phối hợp Safari sau một lệnh tích hợp riêng. Nhánh escape được giữ nguyên; staging auth không có bảng Safari để test hai tính năng cùng lúc.
6. Production/native/domain vẫn cần lệnh riêng, chưa làm. Theo dõi trước/sau chỉ dùng mốc giờ production tương lai, không lấy giờ staging làm mốc bật cho người chơi thật.

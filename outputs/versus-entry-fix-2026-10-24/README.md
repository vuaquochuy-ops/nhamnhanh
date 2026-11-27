# Sửa vào phòng 1v1 ·24/10/2026

Source `game/`, branch `codex/versus-entry-recovery`, commit cuối **ed17e7f58e05f56881340ee222d35a9875ab8328**, base a500a2f qua6f6e67f. Đã push main và online cả Vercel/backend, xác minh HTTPS23:43–23:44 VN. Xem RELEASE.md. Không thay checkout/binary native hoặc staging. [Quyết định](../../docs/decisions/2026-10-24-versus-entry-recovery.md), [contract](../../game/docs/VERSUS_CONNECTION.md).

## Người chơi nhận được

- Form luôn nhập được, đủ tên/mã6số bấm Vào phòng ngay, một yêu cầu tự tiếp tục sau kết nối; có Hủy và lỗi cụ thể. Hết retry tự động vẫn giữ yêu cầu để Thử lại kết nối, không cần nhập/bấm Vào phòng lại.
- Tự retry lần đầu và khi reconnect, deadline bao cả storage/HTTP/socket/hello_ack; socket và identity song song. Không chờ visitor storage vô hạn.
- Giữ chỗ trong phòng chờ60s, owner/capability đúng mới khôi phục, không đổi mã/nhân thành viên. Cả hai sẵn sàng lại sau phục hồi. Khi host tạm offline, bạn bè vẫn nhập mã vào chỗ còn lại được; không xóa phòng ngay.
- Create idempotent; ack bị mất khôi phục cùng phòng trước. Không chắc phiên cũ thì báo lỗi thay vì tự tạo thêm phòng. Intent mới ưu tiên phòng đã lưu; lỗi trong phòng hiển thị và tên đọc được trên màn320px.

Count­down/đang đấu vẫn theo luật disconnect cũ. Phòng chỉ RAM một replica, restart/deploy làm hết phiên; không giả vờ khôi phục ván. Bản native cũ không opt-in nên vẫn hành vi cũ, chưa phát hành binary.

## Kiểm chứng

- **80/80suite PASS** trên server/database tạm: `all-tests.log`. Bao gồm1v1 combat/history/pairs/leave, group, safety, account, tracking, package và localization.
- Sau lượt rà cuối có siết owner/safety khi resume, giữ intent sau hết budget, ưu tiên intent mới và tên ở màn nhỏ: chạy lại entry client **19 journeys**, entry network, client combat cũ, copy/i18n/UI248renders, TypeScript hai phía và export cuối. `entry-client.log`, `entry-net.log`, `build.log`. Không gọi80suite là chạy lại sau từng sửa nhỏ.
- Network test dùng server/DB/cổng riêng, grace700ms chỉ NODE_ENV=test; production60s. Hostdrop→guestjoin→hostresume, giữ chỗ/ID/mã, expiry/explicit leave, owner sai dù có token, takeover/lateclose, idempotentcreate, pre-entrysession và disconnect giữa trận đã qua.
- Browser local HTTP39271/socketproxy39272/backend39273, DB tạm, guest QA. Cố ý503 trong8s: đủ mã vẫn bấm được, một click→pending→tự vào2người sau mạng lên, **không bấm Thử lại/Vào phòng lần2**. Reload→home→mở1v1 phục hồi đúng phòng450325. Hủy→mạng phục hồi vẫn form/mã giữ; mã000000 hiển thị lỗi cụ thể. Không ready/chơi ván.
- Screenshot/UI:320×568, default320×730,844×390 và1280×720. Tên/nút đọc được; hướng dẫn cuộn trong phòng, Sẵn sàng/Rời phòng giữ ởfooter. `01-pending.png`, `02-auto-joined.png`, `03-reloaded.png`, `04-cancel-landscape.png`, `05-desktop.png`, `06-small.png`. 02 là lượt trước sửa wrap tên,03/05/06 là bản cuối có wrap.
- Lượt QA đầu export thiếu `--clear` giữ cấu hình serverUrl cache từ export trước nên không trỏ proxy QA. Đã phát hiện và bỏ kết luận từ lượt đó, build lại với clear đúng39272 rồi thử lại. Production build cuối clear riêng vớiWSSproduction; không chứa39272.
- Chưa thử iPhone/Safari thật, âm/rung/VoiceOver hoặc nativebinary. Không đọc playeranalytics/rawrecords hay sửa/resetDBproduction.

## Ảnh bản cuối

![Phục hồi cùng phòng sau reload](03-reloaded.png)

![Phòng trên màn nhỏ](06-small.png)

Bằng chứng production và giới hạn cập nhật tiếp trong `RELEASE.md`.

## Follow-up từ browser production

Sau6f6e67f, create và protocol recovery qua nhưng reload browser có ca bị từ chối trongvài giây, chưa hết60s. Bổ sung xử lý ranh giới identity: HTTP thất bại khi restore phải retry, không fallback làm đổi owner; session tạo từ anonymous fallback (owner=null, chưa có quyền account) được gắn danh tính xác minh lần đầu bằng đúng capability. Owner đã xác minh vẫn phải khớp; wrong-owner test giữ. Có fixturehook thứ19 và real-socket anonymous→verified, giữ safety subject và không grant account/API quyền bằng cache. Đây là ca phát hiện thêm trong QA, không kết luận toàn bộ rootcause tail hạ tầng đã giải quyết.

Kết thúc: đã chạy lại **80/80 trên bản cuối** (`all-tests-final.log`), không còn chỉ dựa lượt trước; HTTP/bundle cuối trùng byte, live protocol và browser reload phục hồi mã469410 qua. Đã rời phòng/đóngtab, khôi phục tên QA cũ, reset viewport, dừng server/proxy/host local, bỏ symlinkdependencies. File08 screenshot lấy ngay lúc viewport đổi nên artifact bị thu nhỏ; không dùng để nghiệm thu bố cục. DOMproduction và ảnhlocal03/05/06 là bằng chứng riêng tương ứng.

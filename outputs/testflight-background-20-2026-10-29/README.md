# TestFlight 1.0.0 (20) · đã sẵn sàng external testing

## Nguồn và kiểm thử

- Checkout `work/app-practice-key-fix-20261029`, nhánh `codex/testflight-20261029`, source binary `1ac2527` đã push lên GitHub; HEAD `ab6eed4` chỉ cập nhật tài liệu sau phát hành. Thay đổi chính ở `227bb1f`; `ad18b44` revert Draft chờ 2 phút cũ. `.easignore` loại `.impeccable/` của một chat khác khỏi archive EAS.
- Nước Rút/Cháy Não chuyển app sang nền thì bỏ ván và về Home. Leo Tháp có ít nhất một câu đúng thì tự chốt kết quả; chưa có thì về Home. Không có tự tiếp tục ván hay mốc hết hạn vài tiếng. Web và trạng thái `inactive` giữ hành vi trước đó.
- `server/gamebackgroundtest.cjs`, `server/towerclienttest.cjs`, TypeScript, iOS export và EAS archive inspect qua; archive khớp GameScreen source và không chứa `.impeccable/`. Chưa QA hành vi trên iPhone/iPad thật.

## Phát hành

- Expo team `huyinin219s-team`, project `nham-nhanh`, profile production dùng backend/site production hiện hành. EAS build `6ea50d47-3c4c-4141-869c-85f05d060807`: version 1.0.0 (20), source `1ac2527`, `FINISHED` lúc 15:25:48 VN 29/10.
- Một submission duy nhất `de753e69-ba10-4cd7-b74d-d54efcac6eee` cho đúng build 20: EAS `FINISHED`. Lần thử gắn `what-to-test` trước đó bị Expo Free từ chối trước khi tạo submission; đã xác nhận danh sách không có bản gửi trùng, sau đó gửi lại không kèm trường này.
- Apple build `93d63df0-a983-4446-844b-d2e564c33408` đã `VALID`, `IN_BETA_TESTING` nội bộ và external, chưa hết hạn. Đã cập nhật What to Test, thêm build 20 vào nhóm external **Bạn** (`d6fe775c-93f4-47df-81a6-4c516f812a4f`) và gửi beta review; Apple trả `APPROVED`. Kiểm tra lại độc lập lúc 15:38 VN: nhóm vẫn chứa build 20, public link bật tại https://testflight.apple.com/join/wSQ95nAs, EAS/Apple cũng báo external `IN_BETA_TESTING`. Người thử có thể cập nhật bản 20 qua TestFlight.
- Chưa gửi App Store public review, không deploy web/backend.

## Giới hạn cần QA

Khi iOS đóng hẳn tiến trình ngay sau khi vào nền, đường lưu Leo Tháp có thể chưa hoàn tất. Cần thử rời app/vào lại, force quit và chuyển tài khoản trên máy thật; đối chiếu trạng thái lưu ở màn kết quả/tài khoản. Trạng thái Apple xác nhận phân phối, chưa thay thế QA máy thật.

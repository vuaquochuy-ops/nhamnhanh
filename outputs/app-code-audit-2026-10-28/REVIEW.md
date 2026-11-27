# Audit code app UI mới — 28/10/2026

Source audit: **af175774e467ebc680276688ee6fd7266b18478e**, nhánh `claude/app-home-b-20261028`, checkout `work/app-home-b-20261028`, sạch khi bắt đầu/kết thúc. Đối chiếu16file thay đổi so với candidate nền `d797257` và đọc các boundary liên quan trong App/account/practice/room/share/native. Chạy code ở bản sao riêng `work/app-code-audit-20261028`, branch `codex/app-code-audit-20261028`; không sửa bản Huy đang thử, không cài lại/mở app trên điện thoại trong lúc audit.

**Kết luận:** tìm được **3 lỗi UI mức P2** tái hiện được và **1 điểm đóng gói mức P3**. Chưa tìm thấy lỗi mới làm sai chấm điểm, cấp Master trước xác nhận hoặc trộn dữ liệu tiến độ qua các hồi quy đã chạy. Điều này không phải chứng nhận toàn bộ app không còn lỗi; nghiệm thu cảm ứng/Pencil/cookie/âm/VoiceOver/FPS vẫn cần máy thật.

## 1. [P2] Gợi ý Home giữ nội dung của owner cũ khi phiên mới chưa sẵn sàng

Vị trí `src/native/NativeHomeScreen.tsx:35–48`, đặc biệt guard dòng39.

`useState` chỉ dùng owner để chọn giá trị khởi tạo ở lần mount. Khi đổi owner trên cùng Home, `value` vẫn là nội dung cũ; effect lại return ngay nếu `ready=false`, trước lệnh xóa state. `return value` không kiểm tra owner/ready. Cleanup chỉ chặn phản hồi muộn, không xóa giá trị đã render.

Tái hiện hook thật: accountA nhận “Nhân với11”; render accountB với session chưa ready hai lần vẫn trả đúng gợi ý củaA. Trường hợp đổi A→guest/đang xác minh hoặcB ở Home có thể giữ nội dung cũ đến khi API owner mới thành công. Không có bằng chứng lỗi này sửa hoặc làm lộ raw records củaB; đây là dữ liệu gợi ý hiển thị sai người.

Hướng sửa: gắn state với owner/generation và trả trạng thái trống/loading ngay khi owner không khớp hoặc phiên chưa ready; chỉ ghi cache từ request còn thuộc generation hợp lệ. Thêm test A→guest/B trong verifying/unavailable và response cũ về muộn.

## 2. [P2] English Home chưa dịch tên dạng trong gợi ý tải từ server

Vị trí `src/native/NativeHomeScreen.tsx:43,98`.

Server trả `directions[].skill` là tên tiếng Việt (đúng contract). UI gọi `t('Gợi ý cho bạn: {0}',{'0':suggestion})` nhưng slot này không thuộc danh sách slot được phép dịch của native core; giá trị được giữ nguyên như tên người dùng. Kết quả thực: **“Suggested for you: Nhân với 11”**, trong khi catalog luyện có **“Multiply by 11”**. SSR English đang có chỉ kiểm tra state trước khi API effect tải về nên không bắt được.

Hướng sửa: dịch riêng tên course qua catalog practice ở biên hiển thị, giữ nguyên courseID/prompt/protocol và tên người dùng. Test sau khi response có gợi ý, cả đổi Vi→En→Vi lẫn tên có số.

## 3. [P2] Màn chuẩn bị chọn một bước nhưng nút Tiếp tục thực hiện bước khác

Vị trí `src/training/library/App.jsx:282–292`.

`chosen=pick??recommended` quyết định radio được chọn, còn nút chính khi `hasSession && pick===null` lại gọi `RESUME_RUN` theo `s.phase`. Ví dụ học xong phần ví dụ, đang dở bài tự làm rồi quay về chuẩn bị: `recommended='practice'`, `s.phase='exam'`, `pick=null`. Màn đánh dấu **Tập làm**, nhưng bấm **Tiếp tục** mở **Tự làm**. Không làm sai điểm server, nhưng trái lựa chọn được trình bày và đặc biệt khó hiểu với người dùng trình đọc màn hình.

Hướng sửa: khi mặc định tiếp tục phiên đang dở, radio cũng chọn phase của phiên đó; khi người dùng chọn bước khác thì CTA/state chuyển cùng nhau. Giữ logic START/RESUME và tiến độ hiện có, thêm case saved learn/practice/exam với completion khác phase đang làm.

[Harness tái hiện ba lỗi bằng source thật](reproduce-ui.cjs), [kết quả](ui-reproductions.json). Đây là kiểm thử hook/biểu thức/render-copy host, không phải ảnh hoặc thao tác thiết bị.

## 4. [P3] Bản Release mới vẫn nhúng module màn hình fixture phát triển

Vị trí `index.ts:6–14`.

Chuyển guard `__DEV__` vào helper `devFixture(name)` khiến bundle Release đang cài chứa cả `HomeFixtures` và `ResultFixtures`; archive nền64927eb không chứa. Đã đối chiếu fileHermes thực: nền2.956.036bytes→UI mới2.991.141bytes (không quy toàn bộ35KB tăng thêm cho fixture). Guard production vẫn false; **không có bằng chứng người dùng mở được các màn fixture trong Release** hoặc xảy ra truy cập dữ liệu lạ.

Tuy nhiên candidate release verification hiện yêu cầu không có `ResultFixtures`, nên lấy bundle này đóng gói tiếp sẽ không qua điều kiện kiểm tra đó. Nên đưa guard compile-time trực tiếp quanh nhánh require/đăng ký fixture, rồi xác minh lại trên export/archive thật; không chỉ đổi string/function name để qua check. [Đối chiếu bundle](release-bundle-comparison.json).

## Kiểm thử đã chạy lại độc lập

- TypeScript app và server: **PASS**; `git diff --check` PASS.
- Full runner dùng đúng lệnh npm/node của repo, localhost và SQLite tạm: **117 suite,116 PASS,1 FAIL `test:hardening`**. Suite fail ở kiểm tra chờ server khởi động3giây (chưa chạy tới các assertion bảo vệ); rerun riêng vẫn fail, và chạy baseline sạch `d797257` cũng fail cùng assertion. Source hardening/index/accounts không đổi trong diff UI; không quy đây là regression UI, không báo117/117PASS. [Toàn log](full-suite.log), [tóm tắt](test-summary.json), [baseline](hardening-baseline.log).
- Pass gồm native-client/audio/stability/pad/parity/effects/result-motion, tài khoản/xóa/khôi phục/language/copy, vào phòng1v1/nhóm/reconnect/storage, practice bridge/screen, training policy/history/journal và native return-to-game.
- Practice localization: **8.180 render English,8.179 đối chiếu Việt,7.432 transitions**, không leftover trong tập hiện có. Test này không bao phủ gợi ý Home tải qua effect, không chứng minh pixel/VoiceOver hay bất kỳ state nào ngoài tập fixture.
- Test journal client: **9 ca PASS**, gồm chờ hết journal trước PREP/return, mất response replay đúng1lần, owner/course đổi và receipt về muộn. Các test network khác dùng server/SQLite tạm.
- Rerun riêng native navigation và result-motion PASS. Không chạy gameplay thực trên production/không tạo account/ván/phòng thật/không kéo dữ liệu player trong audit.

Các lỗi chạy đầu tiên do server dependency symlink trỏ checkout cũ đã mất, thiếu thư mục output của bản sao audit và tsxCLI bị sandbox chặn IPC đã được giải quyết **chỉ trong môi trường audit**, không đổi source; typecheck/targeted tests được chạy lại và kết quả cuối đã ghi riêng. [Targeted tests](targeted-tests.json).

## Phạm vi và phần còn mở

Đã rà toàn bộ delta UI và các boundary thực thi quan trọng, không tự chứng nhận mọi dòng source lịch sử/dependency bên thứ ba. Backend trong nhánh app là fixture giữ phiên bản cũ; các tối ưu SQL/admin report production được theo dõi riêng, không deploy nhánh app để đồng bộ.

Hai khoảng thiếu đã có trong bàn giao UI cần tiếp tục nghiệm thu: thẻ “Vướng ở N câu” mở Góc luyện dùng selector chung, chưa mang courseID từ từng câu/có tên dạng cụ thể; và việc tạo phòng vẫn qua lobby có bước nhập tên. Không tự đổi các quyết định UX này trong audit. Bản IPA19 tạo27/10 không chứa UIaf17577; cần archive/export mới sau khi chốt sửa. Bản cài UI hiện cũng có số19 nhưng là development install, không chứng minh upload TestFlight.

Chưa sửa3lỗi hoặc đóng gói lại trong lượt này; source app Huy đang test giữ nguyên. Đề xuất xử lý owner guard trước, sau đó đồng bộ bước/CTA và dịch tên, cuối cùng loại fixture khỏi release; kiểm thử lại đúng ca tái hiện rồi tạo binary mới.

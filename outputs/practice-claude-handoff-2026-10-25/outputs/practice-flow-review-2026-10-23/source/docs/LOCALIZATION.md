# Ngôn ngữ Anh / Việt · source 19/10/2026

## Trải nghiệm đã chốt

Mặc định **Tiếng Việt** trên cả web và app, bất kể ngôn ngữ thiết bị, app hoặc trình duyệt. Không có màn chọn ngôn ngữ lúc mở game. Đây là quyết định mới nhất của chủ game, thay yêu cầu tự chọn theo thiết bị/trình duyệt trước đó.

**Tài khoản → Ngôn ngữ** là một hàng thu gọn với hai lựa chọn: Tiếng Việt / English. Người chơi đổi sang English một lần thì lựa chọn được ghi nhớ; chọn Tiếng Việt để đổi lại. Không có tùy chọn Theo thiết bị. Tên thương hiệu Nhẩm Nhanh giữ nguyên; tên chế độ Anh là Sprint, Brain Burn và Tower Climb.

Khách lưu lựa chọn trên thiết bị. Tài khoản có lựa chọn riêng, đồng bộ giữa các thiết bị. Đăng ký giữ lựa chọn của khách. Đăng xuất trả về lựa chọn khách. Preference chưa có hoặc `auto` từ source cũ đều dùng tiếng Việt; lựa chọn English đã lưu vẫn giữ. Server chuyển hàng auto cũ về vi khi khởi động và chuẩn hóa request auto cũ về vi để tương thích. Cache từng tài khoản và lựa chọn chưa gửi được tách theo ID; retry nền không chặn lưu nhật ký ván. Revision chặn hồ sơ/đọc storage đến trễ ghi đè lựa chọn mới. POST kèm chủ tài khoản dự kiến để không ghi nhầm khi đổi phiên; xóa tài khoản dọn cả preference server và cache.

## Cấu trúc và phạm vi

- `src/i18n/core.ts`: catalog đóng gói trong `en.json`, nội suy có định danh, mẫu copy động được kiểm soát, cache và số ít cho đơn vị. Bản Việt trả nguyên chuỗi, giữ xuống dòng/khoảng trắng. Không dùng dịch máy hoặc gửi nội dung tới dịch vụ dịch. Các ô tên/email/mã phòng được giữ nguyên; chỉ hai ô lỗi/nhãn trường được đánh dấu rõ để dịch copy lồng.
- `store.ts`: lựa chọn thủ công, mặc định vi, cache và thông báo thay đổi qua external store. `ui.tsx` dịch Text/SVG Text, placeholder và trợ năng; không dịch giá trị TextInput. View/Pressable trang trí giữ host gốc; chỉ điều khiển có nhãn cần dịch mới dùng biên ngôn ngữ. Phím nhận chạm vẫn gọi handler gốc ngay lập tức.
- `format.ts`: định dạng số hiển thị theo ngôn ngữ, không sửa helper engine hay dữ liệu điểm. QuestionBoard đo câu đã dịch để co chữ đúng chiều rộng; phiên bản câu, đáp án và log vẫn dùng bản gốc. Chữ NGU tiếng Anh được co theo độ dài để giữ vùng tác động. Nhãn vùng viết Pencil đổi qua prop riêng, không reset nét/câu.
- `server/accounts.ts`: bảng thêm `account_preferences`, FK xóa theo users, default vi; `/api/me` thêm trường language tùy chọn và POST `/api/account-language` có xác thực/kiểm tra chủ/rate limit. Không sửa luật, protocol trận, cohort/A/B, schema sự kiện hoặc NQ. App cũ bỏ qua trường mới.
- Email khôi phục theo Accept-Language do client gửi. Trang hỗ trợ/quyền riêng tư có Anh/Việt và mặc định Việt; URL .en hoặc ?lang=en chọn Anh rõ ràng; link từ app truyền ngôn ngữ hiện tại. Thẻ chia sẻ và trợ năng được dịch; tên người chơi giữ nguyên.

Khi thêm copy, dùng biên ngôn ngữ hoặc `t` ở nơi tạo ảnh/chia sẻ; thêm bản Anh rồi chạy `node scripts/localization-copy.cjs --check`. Không dịch engine, đề gốc hoặc giá trị protocol. Kiểm kê hiện có không thiếu bản Anh (số khóa do test:copy báo). Tên, email, chữ nhập và nội dung tự do phải để `verbatim`; SVG con dùng TSpan gốc cho tên.

## Đối chiếu web / app build8

Đã fetch origin và đọc metadata GitHub deployments: web Production deployment `7168506639` và backend production `7168501281` đều success tại commit `7e48ca409269190991007f2ba9cfc96e52cad5b8` ngày19/10. Source app build8 là `5bf94f3`; `git rev-list --count 5bf94f3..origin/main` bằng0, commit production là tổ tiên của source app. Những commit sau build8 trước nhánh này chỉ sửa ghi chú phát hành, không thêm gameplay.

| Nội dung web hiện hành | Trạng thái app build8 |
| --- | --- |
| Leo Tháp t4, hợp đồng tầng/trùm, ván dài chia đoạn, tách kỷ lục cũ | Có client và header t4 |
| Đo lường tháp v2, nối receipt, cohort cố định | Có client; dùng backend đã phát hành |
| 1v1 vs6/vs7, thí nghiệm theo cặp, lịch sử | Có khả năng vs7; server vẫn chọn luật/nhánh, không tự đổi rollout |
| Tổng điểm nhóm, chốt buổi/ngai vàng, QR/link, chia sẻ ảnh vinh danh | Có source/native modules trong build8 |
| Âm, nhạc, combo/NGU/VÃI, hiệu ứng đấu máu | Đã bổ sung nhánh native và hồi quy; cảm giác máy thật chưa xác nhận đầy đủ |
| Sửa link quản trị, export phân tích chỉ đọc, báo cáo/heap | Chạy ở backend/admin chung, không đòi binary mới cho app |

**Các khoảng cách nền tảng còn lại:**

1. Thẻ kết quả **chơi đơn**: web tạo PNG, app hiện chia sẻ chữ + link trong `src/share/shareCard.ts`. Ảnh vinh danh **nhóm** đã có trên app. Lượt song ngữ dịch nội dung hiện có, chưa bổ sung renderer ảnh chơi đơn native.
2. Luồng mở link Nước Rút/thách đấu/đặt lại mật khẩu vẫn dựa vào URL trình duyệt. App có handler Linking cho mời nhóm, nhưng chưa có cấu hình Universal Links để các URL HTTPS hiện có mở thẳng toàn bộ luồng native. Có thể chơi/join bằng giao diện/mã phòng; không gọi toàn bộ deep links là ngang web.

Desktop, phím vật lý và lời nhắc cài web là khác biệt phù hợp nền tảng. Bút Pencil và khung native là phần thêm của app. Vì vậy **không có commit phát hành web bị bỏ sót**, nhưng không suy điều đó thành mọi cách chia sẻ/mở link đã giống nhau trên hai nền tảng.

## Kiểm chứng và phát hành

Sau quyết định mặc định Việt: chạy lại test:i18n (ma trận web/iOS và locale Việt/Anh/Pháp/Nhật, cache auto cũ, lựa chọn thủ công, trang tĩnh), test:copy (1.322 khóa, không thiếu), test:i18n-ui (168 màn), tài khoản/email khôi phục/xóa tài khoản/language-account trên server và DB tạm; TypeScript app/server qua. Không chạy lại toàn bộ 65 suite hoặc export sau thay đổi mặc định này; các kết quả toàn bộ/export bên dưới thuộc source song ngữ trước đó.

65 suite hồi quy qua trên SQLite/server tạm, gồm tài khoản/ngôn ngữ, email Anh qua máy chủ thư giả, âm/FX native, nhập hai ngón, Pencil, các mode và tracking. `test:i18n` kiểm tra mặc định Việt với mọi ngôn ngữ thiết bị/trình duyệt, đổi thủ công, tương thích auto cũ, cache/offline/tài khoản/phản hồi đến trễ, giữ dữ liệu nhập/tên và placeholders. `test:i18n-ui` dựng **168 màn** từ component thật Anh/Việt ở320×568/390×844/820×1180/1440×900, gồm Home, tài khoản, hành trình, đề, phím, kết quả, lobby/phòng/hướng dẫn 1v1, đấu máu, kết quả nhóm và SVG vinh danh. Host dựng giả không đo pixel/FPS/trợ năng trên thiết bị thật.

TypeScript app/server, Expo Doctor21/21, export web và Hermes iOS qua. Autolinking nhận ExpoLocalization57.0.2 và NhamPencil; Swift mới qua parse cú pháp, chưa có ký/biên dịch native mới cho source song ngữ. Không tạo dữ liệu chơi thử production.

**Đã phát hành web/backend song ngữ và upload TestFlight9**; đọc `LOCALIZATION_RELEASE.md` cho ID và trạng thái. Source native `codex/english` tách từ build8, signed build9 tại d24c0cd; web chỉ nhận localization trên baseline production, payload b0a9425. Backend preference API đã phát hành trước client. Build8 không tự có tiếng Anh; build9 thêm cấu hình en và nhãn Pencil. Chưa App Review. Dùng một đầu mối build/submit, kiểm tra submission/build ID hiện có trước gửi để tránh lặp như build8. Sau cài cần thử ngôn ngữ hệ thống Việt/Anh, locale khác, đổi thủ công, giữ lựa chọn khi đổi hệ thống/nền-hiện, chữ dài, VoiceOver, viết/gõ nhanh và toàn bộ cảm giác âm/FX trên iPhone/iPad thật. Metadata tiếng Anh trên App Store chưa được chỉnh.

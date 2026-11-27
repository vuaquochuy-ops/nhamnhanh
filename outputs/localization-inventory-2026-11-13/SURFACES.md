# Bản đồ nơi có chữ — phần 1

Đã rà source web `771986b`, native `e242378`, ngày 13/11/2026. Các đường dẫn bên dưới là đường dẫn trong từng checkout, không khẳng định mọi nhánh legacy đều đang được người chơi sử dụng. Mã nhóm là định hướng chia kho cho phần 2, chưa phải message ID đã áp dụng.

| Nhóm | Nội dung cần đưa vào kho | Nơi sở hữu nội dung chính | Cách hiển thị hiện tại / chú ý |
| --- | --- | --- | --- |
| Home/settings | Tên chế độ, nút, chọn âm/bàn phím/ngôn ngữ, mời tải app | `App.tsx`, `src/screens/MenuScreen.tsx`, `DesktopMenu.tsx`, `src/components/AppDownload.tsx`, `src/i18n/LanguageSettings.tsx`; native thêm `src/native/NativeHomeScreen.tsx`, `NativeChrome.tsx` | Text wrapper, catalog chung; lời mời tải app có rule mới chưa nằm trong baseline này |
| Gameplay | Tên bậc, luật, combo/feedback, trạng thái ván, dừng/chơi lại | `src/screens/GameScreen.tsx`, `DesktopGame.tsx`, `src/components/`, `src/engine/modes.ts`, `speed.ts`, `useGame.ts`, nội dung tower/skills | Có chữ tạo từ engine; chỉ tách phần trình bày, giữ ID/seed/giá trị/chấm điểm |
| Results/records | Kết quả, kỷ lục, NQ, xếp hạng, gợi ý hành động | `src/screens/ResultScreen.tsx`, `LeaderboardScreen.tsx`, `src/engine/`, `src/account/`; native thêm `NativeTempleScreen.tsx`, `NativeTempleStage.tsx` | Số/đơn vị, số nhiều, thứ hạng và câu động; thương hiệu/tên người chơi không là copy sản phẩm |
| Multiplayer | Mời, phòng chờ, ready, lỗi kết nối, luật, thắng/thua, vinh danh | `src/screens/versus/`, `GroupScreen.tsx`, `src/group/`, `server/groupServer.ts`, `server/versusHistory.ts` | React/SVG/chữ chia sẻ/API; mã phòng, tên và protocol được giữ nguyên |
| Account/safety | Đăng nhập/đăng ký, validation, cảnh báo, khôi phục, xóa tài khoản | `src/screens/AccountScreen.tsx`, `PasswordResetScreen.tsx`, `src/account/`, `src/engine/authPolicy.ts`, `accountRecovery.ts`, `server/accounts.ts`, `safety.ts`, `deleteAccount.ts` | Lỗi có thể bắt nguồn từ server; không đưa username, email, phone hoặc nội dung người dùng nhập vào kho |
| Practice navigation | Hub, lọc/tìm, khóa/mở, tiến độ, học/tập/thi, tiếp tục | `src/training/PracticeLibrary.web.tsx`, `src/training/library/App.jsx`, `src/training/catalog.json`; native thêm `NativePracticeScreen.tsx`, `PracticeDom.tsx`, các màn OperationPractice | Runtime luyện tập khác runtime UI, native có bridge và UI riêng; cần một hợp đồng ngôn ngữ |
| Practice lessons | Tên 83 course, intro, nhãn bước, lý do, lời dẫn, trạng thái/sai/gợi ý, sơ đồ | `src/training/library/learning-library.json`, các model JSX/lesson-program JS; bản sao `server/practiceLibrary/learning-library.json`; `server/training*.ts`, `server/training-content.json`, `training-paths.json` | Hai JSON learning-library giống byte trong mỗi baseline. Chữ lặp lại rất nhiều và câu có số cụ thể; số lần xuất hiện không bằng số message. Không tự thay mọi số bằng placeholder vì có số là nội dung cố định |
| Practice recommendations | Tên dạng, lý do đề xuất, câu dẫn mục tiêu/tốc độ | `server/training.ts`, `trainingBlitz.ts`, `trainingTower.ts`, `trainingOperations.ts`, `trainingNeed.ts`, client `src/training/` | Rà contract server → client; mã/lý do và tham số thay cho câu Việt ở đích kiến trúc |
| Sharing | Chữ chia sẻ, challenge, thẻ canvas, SVG vinh danh, link | `src/share/shareCard.ts`, `src/group/`, `src/screens/ChallengeScreen.tsx`; native thêm các renderer trong `src/share/` | Dịch tại lúc tạo nội dung/ảnh; snapshot locale cho tác vụ, giữ tên/link/kết quả |
| Native/Pencil | Hướng dẫn dùng Pencil, vùng viết, lỗi thiết bị, trợ năng, shell native | `src/pencil/PencilAnswer.tsx`, `PencilSettings.tsx`, `src/native/`, `modules/nham-pencil/ios/NhamPencilModule.swift`, `app.json` | Swift có nhãn mặc định English, nhưng React đã truyền `canvasLabel={t(...)}`: đây là điểm cần bao phủ, chưa phải bằng chứng nhãn đang sai trên máy. CFBundleLocalizations chỉ vi/en |
| Email/recovery | Subject/body email, màn reset, phản hồi gửi thư | `server/recovery.ts`, `accountMailService.ts`, `mail.ts`, `passwordReset.ts` | Nhánh email Việt/Anh riêng; nội dung có username/link/token phải truyền tham số an toàn, không dịch dữ liệu |
| Static web/legal | Loading trước JS, SEO title/description, about/how-to-play/download/leaderboard, support/privacy, form lỗi | `public/index.html`, `public/about/`, `how-to-play/`, `download/`, `leaderboard/`, `support*.html`, `privacy*.html`, `support-form.js`, `legal-language.js`, manifests | Ngoài React, không tự đổi theo store UI. VI/EN support/privacy là trang riêng; bốn trang SEO trong baseline web cần quy hoạch locale. JSON-LD và meta cần riêng scope, không chỉ text nhìn thấy |
| Assets | Chữ nằm trong PNG/JPG, screenshot, ảnh OG; âm có lời nếu có | `public/og-image.png`, `public/seo-assets/`, `public/practice-v2-assets/assets/`, `assets/` | Registry ở `assets-review.json`. Xem trực tiếp xác nhận OG và power-square có chữ Việt; không được gọi mọi file là đang active. OG được 5 trang HTML tham chiếu; chưa thấy chuỗi power-square/practice-v2-assets trong source/text đã git-grep, cần kiểm dynamic/reference trước khi đưa vào phạm vi thay asset |
| Internal tools | Admin, reports, logs, diagnostics | `server/*Admin.ts`, `*Report.ts`, analytics, stats, scripts/dev/tests | Có trong manifest và candidate để không mất dấu; không trộn vào số lượng copy người chơi. Rà nhánh API trong file hỗn hợp như accounts/index trước khi tách |

## Phân loại dữ liệu trước khi chuyển

| Loại | Xử lý ở phần tiếp theo |
| --- | --- |
| Câu/nhãn của sản phẩm | Message ID có ngữ cảnh, catalog Việt/Anh |
| Câu có giá trị runtime | Message nguyên câu + tham số có tên và kiểu |
| Nội dung course/bước | Content ID + message ID + dữ liệu mô hình/toán |
| Tên người chơi, email, mã phòng, chữ người dùng nhập | Verbatim, không đưa vào dịch; escape đúng renderer |
| Giá trị toán/seed/đáp án/dữ liệu log/protocol | Giữ dữ liệu chuẩn; định dạng hiển thị qua API riêng |
| Nhẩm Nhanh, URL, biểu tượng và ký hiệu toán | Ngoại lệ có chủ đích; không tự xem là thiếu dịch |
| Text trong ảnh | Xác định ảnh đang được dùng; tách chữ khỏi ảnh hoặc tạo variant theo locale |
| Copy admin/log và mã kỹ thuật | Ngoài phạm vi người chơi hoặc cần rà đường đi; không tính tự động là message |
| UI thuộc hệ điều hành/bảng chia sẻ bên thứ ba | OS/app khác sở hữu; cấu hình locale native và kiểm thử hành vi, không hứa kho của game dịch được toàn bộ |

## Điểm đã xác nhận cần giải quyết khi gom kho

- Kho chung web có 2.646 key, native có 2.757; 15 key chỉ có web và 126 key chỉ có native. Phần key trùng có cùng bản Anh. Đây là lệch phạm vi/phiên bản, không tự là lỗi; giữ những khác biệt nền tảng có chủ đích.
- Kho luyện tập web 1.327, native 1.329; hai key chỉ có native. Key trùng có cùng bản Anh.
- Trong cùng một baseline, kho chung và kho luyện tập có các key trùng nhưng bản Anh khác: web 31, native 32. Ví dụ `Lượt` → `Game` / `Run`, `Tiếp tục` → `Resume` / `Continue`. Có thể là khác ngữ cảnh hợp lệ; phải tách ID theo nghĩa hoặc thống nhất glossary sau review, không tự ghi đè một bản lên bản kia.
- Bộ dò câu và bộ luyện tập fallback về chữ gốc; các template ghép câu, các nhãn ASCII như NGU/Sai, metadata HTML và label Swift cần được kiểm kê ngoài cách dò dấu Việt hiện có.
- Hai bản learning-library JSON mỗi baseline cùng Git blob, mỗi bản chứa 83 course; không lập dự toán bằng cách cộng hai bản sao và mọi nhãn lặp lại.

## Giới hạn và phần tiếp nối

Đây là kiểm kê source và bản đồ bề mặt. Candidate không đồng nghĩa câu cần dịch hoặc câu chưa được dịch. Các đường legacy/dead code, biểu thức tạo chữ tùy runtime, ảnh/âm và các chuỗi từ thư viện/OS cần review tương ứng. Chưa mở game hoặc thử máy thật; không có kết quả QA runtime mới.

Phần 2 bắt đầu bằng hợp đồng message và registry locale, dùng những nhóm trên làm phạm vi migration; chọn mẫu pilot Home/account + một bước luyện tập có câu động để kiểm chứng trước. Không cần chốt hết bản dịch ngôn ngữ mới để làm nền tảng. Kiến trúc FormatJS/ICU và danh sách locale vẫn theo đề xuất trước, chưa coi việc kiểm kê là quyết định dependency hoặc phê duyệt release.

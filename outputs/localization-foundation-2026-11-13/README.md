# Phần 2 — Kho nội dung Việt/Anh dùng chung

Bản thử nghiệm chạy trong mã ứng dụng ở hai nhánh local ngày 13/11/2026. [Kiểm kê phần 1](../localization-inventory-2026-11-13/README.md) xác định phạm vi chuyển đổi.

| Bề mặt | Checkout | Nhánh và commit | Nền |
| --- | --- | --- | --- |
| Web | `work/localization-web-20261113` | `codex/localization-web-20261113` · `daf60f8` | `771986b` |
| App | `work/localization-app-20261113` | `codex/localization-app-20261113` · `318df5e` | `e242378` |

Hai nhánh có cùng nội dung trong `src/i18n/messages/`. Khi cập nhật hợp đồng hoặc catalog, áp dụng cùng diff sang nhánh kia và so sánh thư mục trước khi ghép. Mỗi nền tảng đóng gói kho từ source của bản phát hành để dùng offline.

- `locales.ts` khai báo mã, tên bản ngữ, vùng định dạng và hướng chữ. Bộ chọn đọc danh sách từ đây.
- `contract.ts` khai báo mã câu, ngữ cảnh và kiểu tham số. `message(locale, id, args)` nhận locale tường minh.
- `scripts/check-message-catalogs.cjs` kiểm file theo locale, mã câu, câu rỗng, tham số và cú pháp placeholder. Suite `test:copy` hiện có gọi thêm kiểm tra này.
- Thử nghiệm ba câu tại entry point thật. Dòng báo đồng bộ lựa chọn khi có mạng và nút “Tiếp tục ví dụ” / “Tiếp tục câu 3/8” lấy chữ từ kho. Số câu và tổng số lấy từ phiên luyện tập.

```ts
message('en', 'practice.resumeQuestion', { current: 3, total: 8 });
// Continue question 3/8
```

Môi trường không phân giải được npm registry. Phần này dùng mẫu chữ và tham số có tên. Tích hợp FormatJS/ICU, kiểm số nhiều và Hermes là phần tiếp theo trước khi đưa vào các câu có cấu trúc phức tạp. [FormatJS Intl MessageFormat](https://formatjs.github.io/docs/intl-messageformat/).

| Kiểm tra local | Web | App |
| --- | --- | --- |
| TypeScript (`tsc --noEmit --types node`) | Pass | Pass |
| `test:copy`, `test:i18n`, `test:i18n-ui` | Pass | Pass |
| Render giao diện Việt/Anh trong test | 1.256 | 1.256 |
| `test:practice-localization` | 8.180 render tiếng Anh, 8.677 đối chiếu tiếng Việt | 8.429 render tiếng Anh, 8.681 đối chiếu tiếng Việt |
| Thử xóa mã và đổi tên tham số trong catalog | Hai lỗi đều bị chặn | Hai lỗi đều bị chặn |
| So sánh thư mục kho chung giữa hai nhánh | Trùng byte | Trùng byte |

Phạm vi xác minh là source, kiểu dữ liệu và render test. QA trình duyệt, thiết bị thật và phát hành còn ở các phần sau.

Phần 3 sẽ chuyển Việt/Anh sang mã câu theo từng nhóm trong kiểm kê. Trước khi ghép, đối chiếu các nhánh phát hành hiện hành để lấy thêm những câu đã thay đổi từ hai commit nền.

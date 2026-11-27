# Kiểm kê nội dung đa ngôn ngữ — phần 1

Hoàn thành kiểm kê source ngày **13/11/2026, khoảng 23:17 VN**, theo yêu cầu Huy triển khai từng phần. Chỉ tạo công cụ đọc source và kết quả local; chưa chuyển application code sang kiến trúc mới hoặc phát hành. Danh sách ngôn ngữ mới chưa chốt.

## Kết quả cần dùng

Đọc [SURFACES.md](SURFACES.md) trước: bản đồ **14 nhóm bề mặt**, nơi sở hữu chữ, các lớp dịch hiện tại, nội dung cần bảo toàn và phần cần rà khi chuyển sang kho chung. Đây là đầu vào cho phần 2.

Ba phát hiện chính:

1. Có **hai kho dịch** cho UI và luyện tập. Một số key trùng có bản Anh khác nhau: 31 trên web, 32 trên native. Cần rà ngữ cảnh, không tự coi mọi khác biệt là lỗi.
2. Catalog web/native lệch phạm vi: kho UI 2.646/2.757 key, kho luyện tập 1.327/1.329 key. Các key chung giữa hai nền tảng có cùng bản Anh. Không tự merge các nhánh để làm bằng nhau.
3. Chữ nằm ngoài React/catalog: API, email, HTML/meta, canvas/SVG, Swift và ảnh. Xem trực tiếp `og-image.png` và `power-square.png` xác nhận có chữ Việt trong bitmap. OG có reference HTML; ảnh power-square được ghi là asset cần xác định có dùng, không khẳng định đang active.

## Baseline và đơn vị đếm

| | Web | Native |
| --- | --- | --- |
| Checkout | `work/production-batch-20261110` | `work/app-1.0.1-20261104` |
| Branch | `codex/production-batch-20261110` | `codex/app-font-fit-20261106` |
| Commit | `771986b989a69d93d165622021e7409914a7fae4` | `e242378a9f8db6ded647ee79d58162e9b24e5027` |
| Trạng thái khi đọc/validate | Sạch | Sạch |
| File text được đưa vào scanner | 444 | 512 |
| File có candidate | 279 | 307 |
| Candidate theo file/loại/text | 9.003 | 9.239 |
| Chuỗi candidate khác nhau sau chuẩn hóa khoảng trắng | 6.021 | 6.080 |
| Lần xuất hiện candidate | 46.563 | 46.792 |
| Asset nhị phân đăng ký để review | 75 | 69 |

**Candidate là nội dung cần phân loại, không phải số message cuối cùng, số câu chưa dịch hoặc số lỗi.** Một câu có thể lặp ở nhiều file, nhiều vị trí, cả JSX và template thành phần. Chuỗi kỹ thuật/SQL/log có thể vào nhóm cần review. Bộ kiểm kê ghi chúng để tránh mất dấu, chưa gán thành copy sản phẩm.

Hai file learning-library JSON client/server cùng Git blob trong mỗi baseline, chứa 83 course. Nhãn bước lặp hàng nghìn lần và có câu có số cụ thể; không cộng chúng để suy ra khối lượng dịch. Các baseline là source release được chỉ định, không phải kiểm tra live mới; native snapshot vẫn chứa cả mã server/web của nhánh đó nên không được cộng hai cột thành quy mô ứng dụng.

## Các file bàn giao

| File | Nội dung |
| --- | --- |
| `SURFACES.md` | Phạm vi đã đọc và kế hoạch phân loại/chuyển từng nhóm |
| `web-candidates.json`, `native-candidates.json` | Candidate, file/dòng hoặc JSON pointer, ngữ cảnh/loại, số lần xuất hiện, tối đa 8 vị trí mẫu, key Anh khớp chính xác nếu có |
| `catalogs.json` | Toàn bộ key + bản Anh của hai catalog, tách theo baseline |
| `catalog-diff.json` | Key riêng web/native và khác biệt bản Anh giữa nền tảng |
| `catalog-overlap.json` | Key trùng giữa hai kho trong cùng baseline, kèm bản Anh khác nhau |
| `files.json` | Mọi file tracked của hai commit, Git blob và lý do quét/loại/để review |
| `assets-review.json` | Asset nhị phân và trạng thái cần kiểm tra text nhúng; chưa là kết quả OCR |
| `summary.json` | Metadata, thời gian VN, hash TypeScript parser và các số tổng hợp |
| `validation.json` | Kết quả kiểm chứng dữ liệu xuất và các dạng cú pháp quan trọng |
| `build-inventory.py`, `extract-ast.cjs` | Công cụ tái tạo, chỉ đọc Git blob và parse source; không execute game |
| `validate-inventory.py` | Kiểm provenance, counters, catalog export, các bề mặt quan trọng và fixture cú pháp |

AST parser xử lý TS/TSX/JS/JSX và script trong HTML; JSON duyệt theo pointer; HTML/SVG dùng HTMLParser để lấy text/attribute/meta; Swift/CSS dùng scanner giới hạn. Template/concatenation dùng placeholder `arg0`, `arg1` để ghi dấu nguồn, chưa phải tên tham số semantic được duyệt. Chưa dùng số chuẩn hóa làm message key.

`englishExactCatalogs` chỉ cho biết key chính xác tồn tại. Không khớp có thể do regex/composition/uppercase hiện tại vẫn dịch được; **không được gọi những hàng này là thiếu bản Anh**. Key tồn tại cũng chưa chứng minh màn hiển thị đúng khi chạy.

## Kiểm chứng đã chạy

`python3 outputs/localization-inventory-2026-11-13/validate-inventory.py` → **PASS**:

- Mọi file/blob trong manifest khớp hai commit, checkout nguồn vẫn sạch.
- Catalog xuất ra khớp đầy đủ key/value với Git; các tổng đếm và candidate ID nhất quán.
- Có ghi nhận chữ không dấu như NGU, JSX text, trợ năng, template/concatenation, HTML, nội dung course JSON lặp và nhãn Swift.
- Fixture xác nhận parser tách tham số, giữ nhãn trợ năng và không lấy đường import làm copy.

Chưa chạy game/browser/native, không kiểm ngữ nghĩa mọi bản dịch, chưa QA hình ảnh/âm toàn bộ hoặc xác nhận mọi candidate đều reachable. Ảnh/âm, nhánh legacy, nội dung tạo tùy runtime và UI hệ điều hành có backlog riêng trong SURFACES. Không có truy vấn dữ liệu người chơi, bản ghi thật hoặc credential trong đầu vào.

## Tái tạo và tiếp tục

Từ thư mục hub:

```sh
python3 outputs/localization-inventory-2026-11-13/build-inventory.py
python3 outputs/localization-inventory-2026-11-13/validate-inventory.py
```

Công cụ yêu cầu HEAD của hai checkout đúng baseline; nếu đã đổi, phải đánh giá/chọn baseline mới thay vì âm thầm ghi lại số. TypeScript dùng dependency local có sẵn và ghi hash parser; không cài package/mạng. File nguồn đọc từ Git blob nên không lấy thay đổi chưa commit của chat khác. `generatedAt` thay đổi khi chạy lại; dữ liệu khác giữ ổn định khi source/parser không đổi.

**Tiếp theo: phần 2 — tạo kho chung và hợp đồng message**, dựa trên bản đồ này; chưa chuyển toàn bộ nội dung hoặc chọn ngôn ngữ mới trong phần 1. Mỗi tính năng mới nhập từ nhánh khác cần chạy kiểm kê bổ sung trước khi migration, đặc biệt rule mời tải app mới và link Cháy Não đang ở nhánh riêng.

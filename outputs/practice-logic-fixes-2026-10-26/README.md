# Sửa logic luyện tập — audit 1, 2, 4

26/10/2026, giờ Việt Nam. Huy duyệt sửa ba điểm sau [audit](../practice-logic-audit-2026-10-26/REVIEW.md). [Quyết định/phạm vi](../../docs/decisions/2026-10-26-practice-logic-fixes-124.md).

**Đã push và deploy staging SUCCESS 18:47:45 VN ngày26/10; HTTPS xác minh18:48:12 VN.** [Release](release.md), [kiểm tra live](live.json).

- Checkout: `work/practice-logic-fixes-20261026`.
- Nhánh: `codex/practice-logic-fixes-20261026`.
- HEAD: `2810f7bc094ab2db7a29be5e798aab0a80853a5c`.
- Nền: `2fcd9dc` của luồng giao diện song song. Tách ban đầu từ staging audit `9ff8133`; sau khi luồng UI commit, rebase ba bản sửa lên nền mới. Không sửa/reset checkout của họ.
- Working tree game sạch sau commit. Hub còn các sửa của nhiều luồng, không blanket add/commit.

## Kết quả

1. Nhóm D4/D4a/D5/D6/D7 nhận bội bằng tổng và hoàn thành ngay với thương tương ứng. Ví dụ chọn `21×30=630` → `630÷21=30`; nhập 960 ở bước bội của `960÷20` →48. Bỏ tác vụ dư0/chia0/cộng0, thanh dùng đủ một phần, lịch sử không có bước chưa điền. Bội nhỏ vẫn đi theo phép trừ/chia/ghép đúng; bội0/vượt tổng/không chia hết vẫn bị từ chối. Không đổi D3.
2. Ô nhập bội có số ô cố định theo số chữ số của tổng; 240 có3ô. Nhập150 không sinh ô thứ4; nhập15 vẫn được Kiểm tra và chấp nhận. Giữ tự chấm các tác vụ có một đáp án.
3. Server chọn bộ mới cho mỗi START Tập/Tự làm từ toàn kho đúng mục: chưa gặp trước, lâu chưa gặp sau, xáo thứ tự và không trùng fact. Danh sách nằm trong phiên (`questionOrder`); reload/tiếp tục/giúp/sai không bốc lại đề. Chỉ đánh dấu câu thực sự đã hiện, không tính cả bộ đã dự trữ là đã gặp. Mẫu Hiểu cách làm giữ để khớp prep.

Giữ 83 mục/2.932 fact/hash ngân hàng, số câu mỗi phần, d/target/benchmark/pass và12miền pending. Lịch sử cấp đề chỉ thuộc chính mục luyện của owner, không dùng log game/M/probe để chọn đường tự luyện. Phiên cũ không có list khóa giữ chỉ số cũ tới lượt mới, không reset tiến độ; lịch sử hiện còn trong phiên được tận dụng khi nâng cấp. Account claim gộp lần gặp. Client gửi list/history giả không ảnh hưởng server.

## Kiểm tra

| Kiểm tra | Kết quả |
|---|---|
| App/server TypeScript | Qua, [log](typecheck.log) |
| Expo staging export | Qua; bundle `index-07928768aefc0ede18d0521ecd719079.js`, CSS `scoped-592289770aa8dbb2a1c1cbd2677038da.css`, [log](build.log) |
| 8 nhóm mới | Qua: 210 câu chia×3 mức, 6 nút bằng tổng, bội sai/nhỏ, ô cố định/đáp án ngắn; mọi kho83 mục đến lượt; ưu tiên gặp, list giả, pin/phiên cũ/JSON/transaction/idempotency/claim, [log](logic-tests.log) |
| 18 nhóm v2 | Qua, giữ18/20/17/20/timing/12pending/owner/selector, [log](v2-tests.log) |
| HTTP thật với SQLite tạm | Qua71request, gồm serving bundle cuối, [log](http-tests.log) |
| Toàn bộ fact/solver | 2.932 đáp án tính lại độc lập, 13.324 đường/34.266 trạng thái, không thấy sai số học hoặc dead-end trong mẫu, [log](all-facts.log), [JSON](results.json) |
| Các bộ hồi quy selector/operation | Goal74method/60item/11.692so sánh +54journey, flow, Tower và13nhóm Blitz qua; log riêng trong thư mục |
| Docker staging package | Qua117dependency/minimal boot, [log](package-tests.log) |
| Copy/localization | **Không qua do lỗi đã có trên nền**: 1.794keys/443untranslated và10file chưa qua biên ngôn ngữ. Chạy cả trên checkoutUI `2fcd9dc` cho cùng nội dung lỗi, không do ba bản sửa này. [Hiện tại](copy-tests.log), [baseline](copy-baseline.log). Chưa sửa bản dịch ngoài phạm vi. |

Browser kiểm tra trên **local staging/database tạm riêng**, guest tổng hợp, desktop1280×720:

`results.json` kiểm toàn kho/solver, còn `legacyDefaultIndices` chỉ mô tả các danh sách tĩnh dùng để tiếp tục phiên cũ. Độ phủ bộ chọn server mới được kiểm riêng ở nhóm “all83 course pools are reachable” trong logic-tests; không lấy độ phủ danh sách cũ làm kết luận cho lượt mới.

- Chọn630 hoàn tất ngay với30, không hỏi phần còn lại0, không tăng lỗi; [ảnh](630-complete.png).
- Nhập150 có đúng3ô và bấm Kiểm tra chuyển sang240−150; [ảnh](240-three-slots.png).
- Khởi động hai lượt Tập mới thấy câu đầu570÷19 rồi703÷19; [bằng chứng](browser-retry.json). Bộ test còn kiểm toàn bộ list/mọi kho, không chỉ hai câu đầu.
- Fixture cục bộ chuẩn bị đúng câu cần kiểm để không dựa vào bốc ngẫu nhiên. `browser-fixture.mjs` chỉ ghi database tạm có đúng một guestQA và không nằm trong ứng dụng/Docker.

Không đụng database/fixture dùng chung, tài khoản Huy, production hoặc native. Chưa thử iPhone/Safari/máy thật, âm thanh hoặc toàn bộ83màn trực quan. Browser là kiểm tích hợp mẫu; mô phỏng và test không thay nghiệm thu thiết bị.

## Tiếp tục

Ba bản sửa đang chạy tại [staging](https://nham-practice-web-staging.up.railway.app), commit2810f7b. Huy có thể tải lại và thử; audit3 và5 vẫn chưa triển khai. Nếu phát hành tiếp, kiểm tra ref staging mới để giữ thay đổi song song. Preview `http://127.0.0.1:59876`/database tạm trong `/private/tmp` là môi trường riêng với staging online.

Lệnh kiểm tra chính từ checkout:

```sh
cd server
npm run test:training-library-logic-fixes
npm run test:training-library-v2
npm run test:training-library-v2-net
TEST_PACKAGE_DOCKERFILE=Dockerfile.staging node serverpackagetest.cjs
```

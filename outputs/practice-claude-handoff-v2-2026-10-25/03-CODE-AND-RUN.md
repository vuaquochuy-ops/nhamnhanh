# Source và chạy gói v2

Tính mọi đường dẫn từ thư mục gốc gói đã giải nén. Prototype mới nhất ở `outputs/practice-four-prototype-2026-10-24/`; tênfour là lịch sử, hiện có83 mục. Không sửa `reference/claude-motion-v1/source-candidate/` rồi tưởng đó là source hiện hành.

## Chạy

```sh
cd outputs/practice-four-prototype-2026-10-24
npm ci
npm run dev -- --host 127.0.0.1 --port 65437 --strictPort
```

Mở `http://127.0.0.1:65437/library.html`. Port 65436 đang phục vụ bản gốc trên máyHuy; dùng65437 cho bảnClaude riêng, không kill server cũ hoặc ghi đè browserstorage. Máy khác có thể chọn port trống; ghi origin/port thực tế trong report. Gói không mang theo notes/phiên sống; không importfeedback17:13 vào notes như trạng thái hiện hành.

`/` là bốn mẫu cũ, `/three-part.html` là pilot trước. Route chính để polish là `/library.html`. Thử ngay `#C6`, `#X5a-add`, `#X5a-sub`, `#T1-times25-root`, `#T1-square-product`, `#SQ13-19`, `#D7`, sau đó đại diện các họ khác. Fixture `tests/qa/division-anchor.html?course=T1-square-product&step=3` và `tests/qa/add-sub.html` dùngpersist=false.

## Bản đồ code

| File trong prototype | Vai trò |
|---|---|
| src/library/App.jsx | Catalog/prep/player/keypad/timer/storage/review/results; có nhãn mới ở catalog |
| src/library/engine.js | Reducer, taskgraph, supportlevels, chấm/restore; các adapter mới được gọi ở đây |
| src/library/ProgressiveModels.jsx, ReviewedModels.jsx | Entry render mô hình hiện hành |
| src/library/progressive-state.js, visual-models.js | Acceptedslots, preview, họ và reviewVersion |
| src/library/coordinated-program.js, CoordinatedStages.jsx | X5a/T1 mới, nhóm chặng/legacycompat |
| src/library/square-program.js, SquareArea.jsx | Bốn mảnh/hai dải riêng, dùng cảT1 |
| src/library/meaningful-products.js, ProductBranches.jsx | M8–M12/tích có ý nghĩa |
| src/library/division-choices.js | D3/thử bội/mốc gần tổng và ba lựa chọn |
| src/library/PowerModels.jsx, power-program.js | S3gấpđôi/S5một tầng×số tầng, giữ phiêncũ |
| src/library/MultiplicationArray.jsx, DivisionGroups.jsx | LướiM1/M2/S1, cụmD1/D2 |
| src/library/AddSubSequence.jsx, ChainStages.jsx | C6/cộngtrừ theo phần và chặng |
| src/library/styles.css, visual-models.css | Layout/tokens/trạng thái; có CSS kế thừa từsrc/styles.css vàsrc/threepart |
| public/learning-library.json | Source83 mục/2932fact; giữ nguyên khipolish |
| .openai/hosting.json, worker/index.js, scripts/prepare-sites-build.mjs | Contract build cần giữ |

Compiler `outputs/practice-library-prototype-2026-10-25/compile-library.py` đã kèm dependencies nội dung đúng cấu trúc. Không chạy script build.py lịch sử đểrefresh kho. Vòngmotion thường không cần chạy compiler.

## Kiểm tra

Node/npm theo package-lock. Các testCJS dùngTypeScript theo đường tương đối `work/tower-practice-staging/node_modules/typescript`. Trên máy mới, chạy `npm ci` trong `work/tower-practice-staging/` rồi quay vềprototype; không cần chạy game/backend. Hoặc dùng cachedeps tương thích đã có và ghi rõ môi trường như VALIDATION.md.

Build trước testđónggói:

```sh
npm run build
node --test tests/*.test.mjs
```

Bộ kiểm tra150 hiện hành (bao gồm hồi quy2932 câu/83 mục/166route):

```sh
NHAM_PROGRESSIVE_OUTPUT=../../practice-c6-coordinated-2026-10-25/regression-checks.json node --test tests/library-coordinated-stages.cjs tests/library-progressive-all.cjs tests/library.test.mjs tests/library-square-parts.cjs tests/library-add-sub-sequence.cjs tests/library-power-models.cjs tests/library-visual-models.test.mjs tests/library-batch-two.test.mjs tests/sites-worker.test.mjs
```

Test có thể ghi report sangoutputs bên cạnh, nên giữ cấu trúc gói và dùng bản sao test nếu cần giữ snapshot bằng chứng. Một số testcũ mô tả riêng những scope trước đây; xem đúng version trước khi coi assertion cũ là yêu cầu sản phẩm. Không bỏ check hành vi để làmtestxanh.

Snapshot game `work/tower-practice-staging` là ReactNative/Expo khác runtimeReactDOM/Vite. Gói chỉ giữ tracked sourcec34b286; không có.git/credential/backenddata. Không copyJSX/CSS DOM thẳng sangReactNative và coi đã tích hợp.

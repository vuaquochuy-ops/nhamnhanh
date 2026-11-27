# Code, chạy local và kiểm tra

Tất cả đường dẫn dưới đây tính từ thư mục gốc gói đã giải nén. Source copy nguyên; không cần code ở đường dẫn Mac cũ để chạy frontend.

## Prototype mới nhất

```sh
cd outputs/practice-four-prototype-2026-10-24
npm ci
npm run dev -- --host 127.0.0.1 --port 65436 --strictPort
```

Mở `http://127.0.0.1:65436/library.html`. Thử nhanh `#M3`, `#M4`, `#M5-25`, `#M5-5`, `#M6`, `#M7`, `#M1`, `#C12-chain`, `#D6`, `#X2-add`, `#S3`, `#ROOT13-19`. Khi làm trên máy Huy, kiểm tra server65436 đang chạy trước khi khởi động; không kill tiến trình cũ chỉ để chạy bản sao. Trên máy khác, file ZIP không mang theo tiến trình/phiên trình duyệt cũ.

Các route:

| Route | Vai trò |
|---|---|
| `/library.html` | Thư viện mới83mục, nơi polish chính |
| `/three-part.html?course=D6&session=try&model=bar&review=ladder` | Pilot chia10câu để so nhịp |
| `/three-part.html?course=M4&session=try&model=bar&review=ladder` | Pilot concept10lần+1lần |
| `/three-part.html?course=X2-add&session=try&model=bar&review=ladder` | Pilot phối hợp |
| `/curriculum-review.html` | Nội dung/ghi chú review83bài cũ |
| `/` | Bốn mẫu ban đầu; không dùng thay library |

## File nên sửa/đọc

| File dưới prototype | Trách nhiệm |
|---|---|
| `src/library/App.jsx` | Catalog, prep, player, keypad, timer, lưu, review và kết quả |
| `src/library/styles.css`, `visual-models.css` | Bố cục và trạng thái mô hình |
| `src/styles.css`, `src/threepart/styles.css`, `src/threepart/pilots/styles.css` | CSS kế thừa; xem import ở main.jsx trước khi đổi token chung |
| `src/library/VisualModels.jsx` | Entry hiện tại, gọi `ProgressiveModel` |
| `src/library/ProgressiveModels.jsx` | Chọn renderer theo họ, giữ kết quả và render intro/runtime |
| `src/library/progressive-state.js`, `visual-models.js` | Mô hình state đã xác nhận, scope/reviewVersion |
| `src/library/ReviewedModels.jsx` và các component riêng | Các cấu trúc sửa theo phản hồi Huy |
| `src/library/engine.js`, `lesson-program.js` | Reducer, graph, node con, restore/chấm; đọc invariant trước khi đụng |
| `public/learning-library.json` | 83mục/2932câu, d/targetMs/assessment nguồn |
| `tests/` | Logic, state journeys, ReactSSR, route/hosting checks |
| `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs` | Hợp đồng đóng gói cũ; giữ để build không hỏng |

`outputs/practice-library-prototype-2026-10-25/compile-library.py` sinh learning-library từ curriculum/questions/learning-groups cùng gói. Không cần chạy compiler cho vòng CSS/motion. Không chạy lại `build.py` lịch sử để “refresh” vì có thể ghi đè nội dung đã review.

## Lưu dữ liệu

Phiên library: `nham-library-review-v1:<courseId>`; góp ý: `nham-library-feedback-v1`. Notes sống trong browser origin, không nằm trong source hoặc ZIP. File export17:13 ở `outputs/practice-feedback-2026-10-25/feedback-export.json` là snapshot phản hồi Huy, không phải bản notes đang sống mới nhất.

Giữ origin/port nếu muốn tiếp tục đúng dữ liệu tại máy Huy. Khi đổi renderer, version review thay đúng scope, giữ approval/ghi chú cũ để review lại; không tự đặt approved/resolved. Animation state nên tách khỏi evidence và reducer, không tạo completion hoặc result mới khi mount lại.

## Kiểm tra

Chạy trong prototype. Build trước vì test đóng gói kiểm tra các file trong dist/:

```sh
npm run build
node --test tests/*.test.mjs
npm run test:sites
```

Các test `.cjs` ReactSSR hiện dùng TypeScript từ `work/tower-practice-staging/node_modules/typescript` theo đường dẫn tương đối. Nếu chạy trên máy mới, trước tiên `npm ci` trong checkout game kèm gói (Node phù hợp với package-lock), rồi quay lại prototype:

```sh
node --test tests/library-m3-branches.cjs tests/library-m4-concept.cjs tests/library-m5-25-plan.cjs tests/library-m1-array.cjs tests/library-c1-counters.cjs tests/library-chain-stages.cjs tests/library-feedback-review.cjs tests/library-progressive-all.cjs
```

Một số test ghi báo cáo sang các thư mục `outputs/practice-*` bên cạnh. Giữ nguyên cấu trúc gói. Trạng thái kiểm tra lúc đóng gói nằm trong `VALIDATION.md`/`VALIDATION.json`; kết quả cũ trong docs không tự là test mới.

## Game thật để tham chiếu/tích hợp sau

Snapshot `work/tower-practice-staging/` là full tracked source commitc34b286, không có .git/dependencies/.env/database. Có package-lock app/server, toàn bộ scripts và component:

- `src/components/QuestionBoard.tsx`: gạch đáp án, tỷ lệ, thanh benchmark và feedback pop650ms hiện hành.
- `src/components/NumPad.tsx`, `src/theme.ts`: keypad/tokens game.
- `src/training/OperationPlay.tsx`, `OperationPrep.tsx`, `OperationHub.tsx`, `OperationReview.tsx`: flow operation đang có.
- `src/training/operationFlow.ts`, `operationTypes.ts`; `server/trainingOperation*.ts`, `server/training*.ts`: bài/session/selector/persistence.

Prototype là HTML/ReactDOM/Vite; game là Expo/ReactNativeWeb. Không copy JSX/CSS DOM thẳng vào React Native rồi coi đã tích hợp. Khi tích hợp, cần chuyển renderer/motion vào đúng component, version session, mapping83mục, completion/cutoff và backend staging. Gói không cấu hình credential hoặc bật backend tự động. Không chạy deploy scripts trong vòng polish.

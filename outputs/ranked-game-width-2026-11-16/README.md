# Đấu hạng desktop — thẳng hàng menu, chừa hai bên trống (16/11/2026)

Yêu cầu Huy: màn đang chơi không kéo ra mép; dải tranh vẫn trải ngang; hai bên để trống cho quảng cáo sau; UI đã chốt phải thẳng hàng. Huy cho lên staging ("Bạn tự lên staging"). **Đã deploy staging `4d95141` (16:23:21), rồi `c8fb4d1` sửa hộp Rời trận (16:29:52 VN). Chưa production/native.**

## Nhánh

| Vai trò | Nhánh / commit | Nền |
| --- | --- | --- |
| Staging port | `claude/ranked-game-width-20261116` / `4d95141` + `c8fb4d1` | staging `0a3413e` (Đấu hạng 1.1) |
| Nguồn cho production sau này | `claude/ranked-game-width-source-20261116` / `badb09d` + `d8dd747` | `codex/ranked-versus-update-20261116` `f1f41e8` |

Chỉ đổi `src/screens/ranked/RankedFlow.tsx` (+6/−5). Worktree port: `work/ranked-game-width-20261116`.

## Thay đổi

- Đang chơi trên desktop: khung `CONTENT_MAX_WIDTH` 1120 + padding 32 như màn 1v1 thường.
- Sảnh/kết quả/các bậc/lịch sử/bảng: khung nội dung cùng cột menu (trước rộng 1240/padding 28, lòi ~64px mỗi bên).
- Thanh "← Đối đầu · Đấu hạng · Ngôi đền": chữ thẳng logo; nền vẫn trải ngang.
- Không đổi cảnh SVG, màn lên lớp toàn màn hình, mobile, server, luật.

## Kiểm thử

- TypeScript app (cả nhánh port và nhánh nguồn): PASS.
- Full suite trên port `4d95141`, server/DB tạm port 39283: 173/175 lần đầu; `test:training-net` và `test:training-library-v2-net` thiếu bản web staging `dist` (môi trường, không do sửa). Dựng `dist` với `EXPO_PUBLIC_APP_ENV=staging` rồi chạy lại hai test: PASS → **175/175**.
- Deploy: push fast-forward `codex/practice-staging-20261022` `0a3413e → 4d95141` lúc 16:21:54. Bundle `index-91cce998…` live 16:23:21, SHA-256 khớp từng byte export local (`7b60648c…`). `/health`: staging, DB ready+writable, error=null.
- Đo trên staging thật, Chrome IAB 1920×1080, không cảm ứng: logo, "← Đối đầu", khung nội dung sảnh và kết quả đều 432→1488; màn chơi thẻ BẠN 432, ĐỐI THỦ kết thúc 1488; không cuộn ngang. Local (bản 1.1 + sửa): 1440 khung 192→1248; 375 giữ như cũ.
- QA tạo 1 trận xếp lớp với Máy bằng tài khoản QA sẵn có trong trình duyệt ("QA Domain 1107"); cần loại khi phân tích.

Ảnh staging: [sảnh](images/staging-1920-sanh.jpg) · [đang chơi](images/staging-1920-dang-choi.jpg) · [kết quả](images/staging-1920-ket-qua.jpg). Ảnh local trước/sau trong `images/`.

## Sửa hộp Rời trận (Huy: "ok sửa đi")

`c8fb4d1`/`d8dd747`: hộp "Rời trận sẽ tính thua" thêm `width:'100%', maxWidth:420, alignSelf:'center'` (trước kéo gần hết bề ngang desktop). TS + `test:ranked` PASS; không chạy lại full suite vì chỉ đổi một style. Bundle `index-475f0883…` live 16:29:52, SHA-256 khớp export (`c6050a52…`), health ready+writable. Staging 1440: hộp rộng 420, giữa màn (left 510); 375: 327 như cũ. [Desktop](images/staging-1440-hop-roi-tran-da-sua.jpg) · [Điện thoại](images/staging-375-hop-roi-tran.jpg). QA thêm 1 trận với Máy bằng "QA Domain 1107".

## Giới hạn / còn mở

- Chưa thử Safari, iPad ngang (cảm ứng dùng bố cục cũ, không có thanh menu) hay máy thật.
- Production: dùng `claude/ranked-game-width-source-20261116` (`badb09d` + `d8dd747`) (trên nguồn 1.1 `f1f41e8`) khi gom Đấu hạng lên main.

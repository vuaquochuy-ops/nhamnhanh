# Đổi nhãn điều hướng bảng xếp hạng web

Trạng thái: **đã production main `fa5d0fa`**, kiểm tra web/API sau phục hồi lúc 10:12–10:13 VN, 02/11/2026.

## Phạm vi Huy đã chốt

Trong chat ngày 02/11/2026, Huy yêu cầu đổi chữ “Ngôi đền não to” ở thanh điều hướng trên cùng thành “Bảng xếp hạng”, giữ mọi thứ sau khi mở bảng. Sau phần diễn giải gồm web desktop/mobile và không thay native, Huy xác nhận “Ok đúng rồi triển khai đi”.

## Source

Checkout `work/sprint-result-20261031`, nhánh `codex/web-leaderboard-nav-20261102`, commit `fa5d0fa34630f6068d508f4a37855081d345b643`, nền production/main `fa013a9b5ac044eee28938cc457d369102da7ff6` đã fetch mới. Working tree sạch. Không sửa checkout `game/` cũ hoặc staging/native.

Ba file: `src/components/layout.tsx` đổi nhãn desktop; `src/screens/MenuScreen.tsx` đổi nhãn mobile khi Platform.OS=web, native giữ tên cũ; `src/i18n/en.json` thêm “Bảng xếp hạng” → “Leaderboard”. Không đổi callback điều hướng, LeaderboardScreen, dữ liệu, luật hoặc cấu hình release.

## Kiểm tra

- App TypeScript, i18n, i18n UI (248 actual renders VI/EN), sprint-leaderboard-client, git diff check: PASS.
- Production web export với training library enabled: PASS; bundle `index-087879a27ef61e85f5c3bff21ad14d78.js`.
- Impeccable detector: không findings.
- Browser local 1280×800 và 375×812: nhãn mới hiện đủ; click desktop mở đúng màn có heading “Ngôi đền não to” và các tab hiện hành. Local static server không có API nên không claim dữ liệu live hoặc backend QA; chưa máy thật.

## Phát hành production

Huy đã xác nhận tiếp “ok triển khai đi” sau khi được giải thích push main tự deploy cả frontend và backend. Automatic approval review chấp thuận lần này; fetch mới xác nhận FF và chỉ push `HEAD:main`, không push nhánh extra. Main `fa013a9` → `fa5d0fa`; working tree sạch và HEAD=origin/main. Không đổi staging/native/config.

- [Vercel 5BU2Dd22](https://vercel.com/huys-projects-aeb16828/nham-nhanh/5BU2Dd22wWh7eXjPBtN5XBHbXpTS): SUCCESS.
- [Railway 8558aa80](https://railway.com/project/5421b64d-f4b2-4d31-b03a-1f8ddf87ea05/service/8ed91cc7-20d5-47a5-9285-aea52533b4b6?id=8558aa80-f9da-4deb-8f20-574b07cd077a&environmentId=0d13a721-4d3d-4474-be69-abc11739f754): SUCCESS. [Status](deployment-status.json).
- Web/bundle HTTP200, bundle `index-ae5c044966dfef2aeb9762cde7c73349.js`, SHA256 `ed7c44cacc051658768cbdb6d2da41775dc99a619b832ff2b9397cec15c314b6`. Khác hash export local; không claim byte-match local/cloud. [Xác minh](verification.json).
- Backend có 502 trong các mẫu 10:10:38–10:12:06 VN; lần đầu quan sát ready 10:12:24 VN. Không suy toàn bộ thời lượng outage từ khoảng lấy mẫu. Có gián đoạn server trong rollout; web HTML/bundle vẫn200 ở các mẫu. Không khẳng định không ảnh hưởng người chơi. [Monitor](rollout.ndjson).
- Health 10:12:24–10:12:40 VN: storageReady, database ready+writable, error null, freeBytes 4.596.273.152, backup thành công 475.513.880byte. [Health cuối](health-latest.json).

## QA production

Browser web 1280×800 và 375×812: nhãn “Bảng xếp hạng” hiện đủ; click mobile mở đúng màn “Ngôi đền não to”, desktop nav vẫn là nhãn mới; refresh sau ready tải dữ liệu. Không thay heading/tabs/bố cục phía trong. [Ảnh xác nhận](production-desktop.png) chỉ giữ vùng điều hướng/heading/tab, không đưa raw player records vào báo cáo.

Sáu API public Nước Rút (Tổng và Bậc1–5) qua domain web đều HTTP200/current `sprint-mastery-v3`, tier đúng; chỉ lưu mã/tổng số, không lưu raw rows. Không chơi ván, đăng nhập/reset tài khoản, thay dữ liệu hoặc QA máy thật trong lượt phát hành này. Kiểm thử local đã hoàn tất ở lượt sửa, source không đổi sau QA nên không chạy lại full suite.

Hoàn tất yêu cầu; lượt tiếp theo dùng main `fa5d0fa` hoặc descendant sau fetch. Rule/phạm vi tại [quyết định](../../docs/decisions/2026-11-02-web-leaderboard-navigation-label.md).

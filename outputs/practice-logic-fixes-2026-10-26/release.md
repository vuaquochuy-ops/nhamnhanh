# Phát hành staging — sửa audit 1, 2, 4

26/10/2026, giờ Việt Nam. Huy yêu cầu trực tiếp: “push lên stagging đi”.

- Commit: `2810f7bc094ab2db7a29be5e798aab0a80853a5c`.
- Checkout/nhánh: `work/practice-logic-fixes-20261026`, `codex/practice-logic-fixes-20261026`, sạch.
- Fetch xác minh remote staging ở `2fcd9dc`; push fast-forward `2fcd9dc..2810f7b` vào đúng `codex/practice-staging-20261022` lúc18:44–18:45 VN. Không force push; giữ giao diện mobile mới của luồng Claude.
- Railway: project `nham-practice-staging` (`f073a444-de24-4a9f-94c2-767a78998a37`), environment `staging` (`21495f15-dac7-418e-b4cf-dd67181500ce`), service `nham-practice-web` (`d5fd6add-332e-4b14-820c-c730121a0581`).
- Deployment: [`1ac9dec2-2ecb-405f-bfd8-37cb78f5d636`](https://railway.com/project/f073a444-de24-4a9f-94c2-767a78998a37/service/d5fd6add-332e-4b14-820c-c730121a0581?id=1ac9dec2-2ecb-405f-bfd8-37cb78f5d636&environmentId=21495f15-dac7-418e-b4cf-dd67181500ce).
- Trạng thái: **Railway SUCCESS 18:47:45 VN; HTTPS xác minh 18:48:12 VN**. [Trạng thái commit](deployment-status.json).

Phạm vi: bội bằng tổng hoàn tất ngay; ô nhập bội ổn định; bộ câu Tập/Tự làm chọn và xáo mới, lưu danh sách trong phiên. Kiểm tra trước phát hành, các giới hạn và lỗi bản dịch baseline ở [README](README.md). Audit3/5 chưa thay đổi.

Chưa sửa main/production/native, biến môi trường, volume, fixture dùng chung hoặc dữ liệu người chơi. Kiểm tra live chỉ dùng guest QA mới, các lệnh API bình thường; không chèn/reset dữ liệu fixture hoặc cấp master.

## Xác minh live

- Bundle live khớp build đã kiểm tra: `index-07928768aefc0ede18d0521ecd719079.js`.
- `/health` HTTP200, environment staging, database ready; [bằng chứng](health.json).
- 19 lệnh API trên guest QA mới: bộ10fact không trùng, START mới đổi đề; chọn21×30=630 hoàn thành ngay với30/không tăng lỗi/không tác vụ0; PREP→OPEN→RESUME giữ danh sách và accepted values. Không cấp master và guest khác giữ completion rỗng. [Kết quả live](live.json), [script](livecheck.mjs).
- Số ô nhập đã kiểm browser local và đối chiếu đúng client bundle live; chưa QA mới trên iPhone/Safari/âm thanh. Giữ giới hạn đã nêu, không gọi deploy là nghiệm thu máy thật.

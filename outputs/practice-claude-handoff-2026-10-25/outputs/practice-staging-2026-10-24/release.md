# Phát hành luyện tập mới lên staging —24/10/2026

Source19721112de73f42b200e8cc3a800c022dca3ecba, checkout work/practice-operation-v1, nhánh local codex/practice-operation-v1. Đã push FF489b0a8→1972111 lên codex/practice-staging-20261022. Railway deployment03274d75-fdec-401a-bd2d-9a2eaf299c1c đã SUCCESS01:09:22 VN ngày24/10; HTTPS kiểm tra xong01:11:09 VN. Dịch vụ nham-practice-staging/nham-practice-web, environment21495f15. URL https://nham-practice-web-staging.up.railway.app/ . Rollback cũ827d2a84 tại489b0a8; giữ volume staging.

## Phạm vi

Giữ các selector mục tiêu từ nguồn đã tích hợp; trainingBlitz.ts so với checkout game-staging chỉ khác export startedAt để tái dùng clock. Source path/bài/phân phối chính là chat hiện tại,60mục/74phươngpháp/226bước,20/18 strict từng câu và retry ngay. Bao gồm picker Figma, ví dụ số, geometry game/benchmark pop, home gợi ý trước, xem lại tổng hợp rồi mở chi tiết. Bỏ toàn bộ legacy UI và nút quay về nó; chỉnh công cụ fixture không còn mô tả8/7/mean như điều kiện bài mới. Không sửa selector, không xóa record/session cũ, không chuyển credit cũ thành hoàn thành mới. Main, production, iOS và checkout game-staging không thay đổi.

## Kiểm tra trước push

App/server TypeScript và Expo staging export PASS. Bundlef78a1895bd70ba525ef862087b7f98b1. Hub/picker/prep/review SSR PASS (không phải ảnh). Operation130000câu,148journeys/452entries và retry226entry×3=678attempts PASS.13 nhóm Blitz và27 nhóm legacy internal PASS; chúng kiểm tra tương thích/selector, không đưa policy8/7 lại vào UI mới. Một assertion idempotency trong test cũ so object JS có undefined với JSON lưu; sửa so đúng wire JSON, không đổi runtime selector. HTTP mới/fixture auth/case/generation/isolation và Docker staging105dependencies/startup PASS. Xem các *.log.

## Theo dõi deploy và kiểm tra sau

GitHub status context nham-practice-staging - nham-practice-web là nguồn trạng thái Railway; deployment-status.json giữ ID và URL. Không có Railway connector trong phiên này, dùng GitHub status và HTTPS trực tiếp. Script scripts/training/live-operations.mjs khóa cứng origin staging, tạo guest test mới; kiểm tra đúngbundle,health,Nhân11 ba bước strict18/20,review,retry,save/resume/idempotency,nhóm nhớlũythừa và các điểm vàoC2/P2/M5. Đã chạy live PASS; xem http-live.json và catalog-live.json.

fixtures-before.json là hash/count đọc hồ sơ đang chọn trước deploy. Tài khoản test chỉ được login/GET; không select/reset/import/start hồ sơ của Huy. Credentials không xuất vào báo cáo hoặc Git. Sau deploy đối chiếu hash và12hồsơ. Không có dữ liệu người chơi thô trong output.

Visual QA vẫn blocked bởi CUA; không claim desktop/mobile đã nghiệm thu. Đây là publish theo yêu cầu Huy để review. Chưa có kiểm tra máy thật/native.

## Kết quả sau deploy

- GitHub Railway status SUCCESS đúng service/environment và commit1972111; Vercel branch build “Canceled by Ignored Build Step”, không phát hành web production. Bundle phục vụ đúngf78a1895bd70ba525ef862087b7f98b1.
- Catalog live xác nhận65dạng nguồn→60mục/74phươngpháp/226bước. Nhân11 targets2100/3300/3900ms.
- Guest riêng đi trọn Nhân11 ba bước trong cùngsession, mỗi bước20câu/pass đúng18, không lộ review trước done; review20câu có cờ trợ giúp. Lưu/đọc lại/tiếp tục ở feedback, idempotency, retry ngay sau done PASS. Nhóm lũy thừa20/18 ởCháyNão PASS. C2,P2/20%,M5/×25 vào đúng policy20/18 và câu đầu chấm đúng. Không dùng hoặc ghi bài vào tài khoản Huy.
- fixtures-after.json xác nhận12hồsơ, hồ sơ chọn/generation, lịch sử cấu hình và tiến độ cũ khớp trước deploy. Lần sohash toànDTO đầu tiên khác vì view mới thêm targetGame/speedGoal mặc định; đã đối chiếu gitdiff và chuẩn hóa loại hai trường bổ sung, các trường cũ khớp đúnghash trước. Không restore/reset để làm hash khớp.
- Giới hạn: kiểm tra HTTPS/logic không phải browser visual QA. CUA vẫn blocked từ lần kiểm tra gần nhất; chưa có ảnh sau deploy, chưa thử máy thật. Backend compatibility record/engine cũ vẫn được giữ phục vụ selector/rollback; user UI không còn lối quay lại legacy player.

Điểm tiếp tục: Huy xem bản staging hiện tại; nếu chỉnh tiếp thì dùng work/practice-operation-v1/HEAD1972111, không quay về path hoặc cách chia bài8/7 cũ. Chỉ mục tiêu/rào cản giữ cơ chế chọn đã có. Không merge/deploy main hoặc native khi chưa có yêu cầu riêng.

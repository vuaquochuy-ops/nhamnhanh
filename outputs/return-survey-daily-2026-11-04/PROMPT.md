# Prompt cho Codex · Khảo sát quay lại tối đa 1 lần/ngày

Claude soạn ngày 04/11/2026 theo quyết định Huy chốt: [2026-11-04-return-survey-once-per-day](../../docs/decisions/2026-11-04-return-survey-once-per-day.md). Copy khối dưới gửi Codex.

```
Sửa rule khảo sát quay lại: mỗi người chơi được hỏi tối đa 1 lần mỗi ngày (giờ VN). Làm local + staging, KHÔNG production.

Đọc trước:
1. AGENTS.md, CURRENT.md, docs/engineering/source-map.md.
2. docs/decisions/2026-11-04-return-survey-once-per-day.md — rule đã chốt, là nguồn chính.
3. docs/decisions/2026-11-04-result-prompt-budget.md — rule G1/G2, phải giữ nguyên.

Nền code:
- Fetch rồi lấy origin/main mới nhất. Lúc soạn prompt là production 98b7ff0.
- Tạo nhánh mới codex/return-survey-daily-20261104 trong checkout mới dưới work/.
  Không sửa các checkout của chat khác.

Hiện trạng (đã đọc ở 98b7ff0):
- server/returnSurvey.ts, khoảng dòng 64–67: chỉ chặn mời khi đã submit, khi trùng play,
  hoặc khi trùng session/activation_session.
  Session là mã trong bộ nhớ trang (src/account/track.ts:69, đổi sau 30 phút không hoạt động),
  nên mỗi lần mở tab mới hoặc tải lại trang đều được mời lại. Bỏ qua không có tác dụng giữa các lần vào.
- Bảng research_return_surveys đã có cột return_day (ngày VN của ván xong), seen, skipped, submitted.

Việc cần làm (chỉ server, không cần sửa UI):
1. Trong returnSurveyAction, nhánh 'open': trước khi INSERT, không mời nếu history (visitor hoặc user_id đã gắn)
   đã có dòng return_day = today VÀ seen IS NOT NULL.
   - Chỉ tính lần đã hiện thật (seen). Dòng được claim nhưng chưa seen thì không chặn các lần vào sau trong ngày.
   - Giữ nguyên các điều kiện cũ: đã submit thì dừng hẳn; trùng play/session/activation không mời;
     bằng chứng chơi; có lần chơi từ ngày trước; suppressReason G2.
   - Trả {eligible:false, suppressReason:'seen_today'} để đo được số lần bị chặn bởi rule mới.
     Client đã gọi promptSuppressed khi có suppressReason. Mở rộng type Reason/union ở client
     (src/components/resultPromptBudget.ts, ReturnSurvey.tsx) để nhận 'seen_today'.
     Kiểm server/research.ts phần promptSuppressions có đếm được lý do mới.
   - So return_day theo cùng hàm vietnamDay đang dùng; ván qua nửa đêm VN thì tính sang ngày mới.
2. Không đổi schema. Không xóa hoặc sửa dữ liệu cũ.
3. Cập nhật CLAUDE.md mục "Khảo sát quay lại" cho đúng rule mới (thay câu "kể cả cùng ngày").

Kiểm thử (server/returnsurveytest.ts):
- Sửa ca hiện tại (khoảng dòng 43–50) đang khẳng định "Lần vào tiếp theo cùng ngày phải hỏi lại".
  Ca này phải đổi thành: cùng ngày, lần vào mới, sau khi đã seen+skip → eligible false, suppressReason 'seen_today'.
- Thêm các ca:
  a. Đã seen nhưng không skip/submit (đóng tab), lần vào mới cùng ngày → không mời.
  b. Claim nhưng chưa seen, lần vào mới cùng ngày → vẫn được mời.
  c. Hôm qua đã seen+skip, hôm nay chơi xong → được mời lại.
  d. Tài khoản: thiết bị A đã seen hôm nay, thiết bị B cùng user_id cùng ngày → không mời.
  e. Ván xong lúc 23:59 VN và 00:01 VN hôm sau → hai ngày khác nhau.
  f. Đã submit ngày trước → vẫn không bao giờ mời.
  g. Ca activation_session (khoảng dòng 53–57): rule mới chặn nếu cùng ngày đã seen. Sửa assertion và ghi lý do.
- Chạy: test:return-survey, test:survey, test:research, TS server + app, export web.
  Ghi suite nào fail và có trùng baseline hay không.

Staging:
- Deploy lên staging theo quy trình hiện hành (nhánh staging, giữ hai file cấu hình staging).
  Không merge staging vào main.
- QA trên staging bằng khách thử của staging, không dùng production:
  1 ván xong → popup hiện → Bỏ qua → mở tab mới chơi tiếp → không hiện.
  Đổi ngày bằng test server (không chỉnh giờ máy) để xác nhận hôm sau hiện lại.
- Ghi bundle staging, deployment ID, giờ VN.

Giới hạn:
- KHÔNG push main, KHÔNG deploy production. Production cần Huy ra lệnh riêng.
- Không tạo dữ liệu thử trên production, không đổi dữ liệu thật.

Kết quả:
- Ghi outputs/return-survey-daily-2026-11-04/STATUS.md: commit/nhánh, diff tóm tắt, test thực chạy,
  QA staging, giới hạn, điểm tiếp tục.
- Cập nhật CURRENT.md và docs/engineering/source-map.md.
```

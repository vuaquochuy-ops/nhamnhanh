# Audit sẵn sàng phát hành luyện tập

**Cập nhật phát hành 23:33 VN ngày 26/10:** ba lỗi audit và hai policy đã khép, tích hợp vào main `ca88ebc`, production web/backend đều SUCCESS. [Release và bằng chứng](../practice-production-release-2026-10-26/RELEASE.md): exact bundle khớp, 36 API requests qua domain web PASS gồm 7/7 Master và chia nhận tổng. Không còn dùng kết luận no-go của baseline 3f68a6e dưới đây để mô tả bản hiện hành. Chưa browser/máy thật mới vì Browser Use đang tắt; giới hạn copy English baseline còn ghi riêng.

**Cập nhật sau khi Huy duyệt policy:** cả12miền nhỏ và T/max(A,T) Blitz đã chốt và có code local83bdd5e trênstaging7bc8850 cộng3auditfix, xem [kếtquả](../practice-policy-v1-2026-10-26/README.md). Khôngcònchờduyệtlạihai policy; chưa push/deploy, activationproduction/main/hosting/máythật vẫn cần làm. Phần mô tả pending/Draft bên dưới là trạngthái tại commit3f68a6e đã audit.

**Cập nhật sau audit:** Huy đã duyệt và có bản sửa local cho [lỗi1 tại e97555c](../practice-target-identity-2026-10-26/README.md), [lỗi2/3 tại 041e7a9](../practice-evidence-context-2026-10-26/README.md). Chưa push/deploy; mô tả tái hiện dưới đây vẫn là bằng chứng cho staging3f68a6e đã audit. Các mục policy/production integration/nghiệm thu khác không tự hoàn tất theo sửa code local.

Ngày 26/10/2026. **Kết luận: chưa nên phát hành production ngay.** Phần số học/đường giải có độ phủ tốt; phần nối từ nhu cầu trong game sang bài luyện và ghi nhận hoàn thành còn lỗi tái hiện được. Đây là kết quả audit, không phải quyết định sửa hoặc phát hành.

## Phiên bản và phạm vi

- Audit checkout sạch, detached `work/practice-prod-audit-20261026`, HEAD `3f68a6e7f64549cff701f59415e74a4917968199`; chứa sửa logic 1/2/4 tại `2810f7b` và UI mới nhất của Claude. Không lấy thay đổi chưa commit trong checkout khác.
- Railway staging deployment `97ff7f1a-2db4-40f1-9a63-9e4898a7495e` SUCCESS 19:08:37 VN. HTTPS 19:19:58 VN trả đúng bundle `index-a2a43f6ff311cf5a3468e3144e08cc63.js`, health 200, staging/database ready. Kiểm tra lại remote sau audit vẫn là `3f68a6e`.
- Main được đối chiếu là `ed17e7f58e05f56881340ee222d35a9875ab8328`. Tại mốc này main có 4 commit riêng, staging có 37 commit riêng.
- Đọc code, chạy suite và probe dữ liệu giả trong SQLite memory. Không dùng dữ liệu người chơi thật; không ghi API production/staging trong lượt này. Production chỉ GET health/training để xác minh ranh giới phát hành.
- Không sửa application, push hoặc deploy. Chưa nghiệm thu lại toàn luồng bằng iPhone/Safari/Android/âm thanh trên máy thật.

## Các lỗi cần sửa trước phát hành

### P1 — Leo Tháp chọn tìm thừa số nhưng mở bài chia; học sai bài vẫn xóa nhu cầu

**Tái hiện:** một câu Tower hợp lệ `? × 3 = 72`, source gốc D4. Selector Tower đã đổi đúng sang operation X4 (tìm thừa số). Adapter thư viện lại dùng source D4, mở “Chia từng phần, thương hai chữ số”. Probe đi trọn bài D4, đạt 20/20: master D4 được cấp và gợi ý X4 biến mất.

**Nguyên nhân:** `server/trainingLibrary.ts:44–46` lấy `operationSourceSkill`/source gốc để định tuyến, làm mất ý nghĩa inverse đã được selector xử lý. Cần giữ task thực tế/mapping inverse xuyên suốt adapter, context và cutoff; unsupported phải báo thiếu thay vì rơi sang phép gốc. Đây là yêu cầu đã có trong `docs/TOWER_PRACTICE_TARGETS.md` của game và `docs/product/tower-target-selection-spec.md` của hub.

**Nghiệm thu:** mọi inverse được hỗ trợ mở đúng bài; đạt bài phép gốc không đóng nhu cầu inverse; chỉ kết quả đúng course/mode/scope mới đóng.

### P1 — Chọn phương pháp/miền tính cả ván luật cũ mà selector đã loại

**Tái hiện:** hai ván Sprint hiện hành có lỗi 75%; thêm một ván rules không tương thích chứa nhiều lỗi 25%. Selector gốc chọn đúng P2, ví dụ gần nhất `75% của 160`. Khâu `withMethod` lại vote ra `percent-25`, Home dẫn vào P2-25.

**Nguyên nhân:** `server/training.ts:384–397` đọc/vote lịch sử riêng, lọc mode nhưng không tái sử dụng đầy đủ tập bằng chứng hợp lệ của selector (rules/tier và điều kiện tương thích). Vì vậy skill đúng nhưng bài cụ thể sai.

**Nghiệm thu:** chọn skill và method/domain từ cùng tập bằng chứng đã lọc; thêm ván luật cũ/trùng/không tương thích không được đổi bài. Kiểm tra tương tự cả Sprint và Blitz.

### P1 — Reload rồi chuyển chặng làm mất liên kết mục tiêu

**Tái hiện:** chọn C6 từ gợi ý → luyện → reload → mở lại bài → bắt đầu Tự làm → đạt 20/20. Có master C6 nhưng không có goal cutoff. Control cùng chuỗi không reload có cutoff đúng.

**Nguyên nhân:** `src/training/library/backend.jsx:9,17,30` giữ lựa chọn guided trong React state; reload trở về null. `server/trainingLibrary.ts:111–118` xóa context mỗi START rồi chỉ khôi phục nếu client gửi guided. Hoàn thành chỉ ghi cutoff khi context còn tồn tại (`:147–148`). Tiến độ câu được lưu đúng nhưng ý nghĩa “luyện theo mục tiêu” bị mất ở bước chuyển chặng.

**Nghiệm thu:** lưu origin/context phía server và giữ qua OPEN/resume/reload/chuyển chặng; phân biệt một lần chủ động bắt đầu luyện tự do. Đạt bài theo mục tiêu đóng đúng nhu cầu; luyện tự do không tự tạo cutoff. Giữ kiểm tra ownership và stale revision hiện có.

## Rule và phạm vi sản phẩm còn phải chốt

### 12 miền nhỏ chưa có điều kiện đạt, nhưng vẫn xuất hiện thành mục tiêu

Giữ `minQualified:null`/pending hiện tại là đúng phạm vi đã chốt trước đây. Tuy nhiên nối gợi ý chưa xử lý trọn vẹn: probe Blitz thực sự gợi ý ROOT13-19; người học làm đúng/đủ thời gian 7/7 vẫn không được master và không có cutoff. Mục tiêu tiếp tục tồn tại.

Các miền: S1, S3, S5; SQ13-19, SQ20-29, SQ30-39, SQ40-50; ROOT6-12, ROOT13-19, ROOT20-25, ROOT26-35, ROOT36-50. Chi tiết số câu trong [pending-assessments.json](pending-assessments.json).

Trước release cần chọn một phạm vi rõ: chốt cách đánh giá riêng cho 12 miền, hoặc giữ chúng để luyện tự do và chưa hứa đóng mục tiêu. Không tự áp 18/20, 7/8 hay ceil(90% N) cho các miền này. Mẫu số master 71 hiện tại là chủ ý, không phải lỗi đếm.

### Cháy Não: code có, phê duyệt policy production chưa đầy đủ

Ngưỡng nhu cầu 0,05, cửa sổ năm ván và các phần đã chốt có record. Code hiện thực chỉ số tốc độ liên tục T và so `max(A,T)`; suite chạy qua. Tuy nhiên `docs/product/blitz-balanced-selection-proposal.md` và decision triển khai vẫn phân biệt công thức/so A–T với policy production đã duyệt. Yêu cầu triển khai trước đó cho phép code flow, không tự chứng minh hiệu quả hay chốt toàn bộ policy. Cần xác nhận phạm vi này trước release, đồng thời cập nhật các dòng “chưa code” đã lỗi thời trong tài liệu.

Tower V1.1 đã có policy: lỗi đủ ngưỡng trước, lấp chỗ bằng tốc độ đủ ngưỡng. Selector riêng qua kiểm tra; lỗi adapter inverse bên trên vẫn chặn luồng tích hợp.

Home có 0–6 hướng thật, tối đa hai mỗi mode, gộp tag khi cùng bài. Không cần nhét đủ sáu thẻ khi không có bằng chứng. Nominal coverage đã đủ, không có nghĩa mọi chuỗi lịch sử đã chọn đúng.

### Các điểm không phải lỗi số học nghiêm trọng

- F3/F5 của audit trước vẫn còn: lối tính thẳng bị giới hạn theo bước ở một số bài; 54 mục có tác vụ giống nhau giữa hai mức hỗ trợ đầu. Cần review sư phạm, không tự coi là đã sửa trong phạm vi 1/2/4.
- Copy checker còn 443 chuỗi chưa dịch (baseline đã có trước sửa 1/2/4). Nếu release hỗ trợ English, cần hoàn tất/kiểm tra toàn bộ thư viện mới; nếu chọn VN-only cần ghi rõ phạm vi.
- Native vẫn có đường luyện riêng; audit này không xác nhận phát hành native/TestFlight.

## Phần tích hợp production còn thiếu

1. **Bật đúng tính năng ở cả client/server và thu bằng chứng game.** `App.tsx:348` chỉ mở TrainingScreen khi `EXPO_PUBLIC_APP_ENV=staging`; production vẫn mở PracticeScreen cũ. Timing/partial evidence cũng còn staging-only (`:255,383`). `server/training.ts` còn gate init/record/API; `server/accounts.ts:275–278` chặn training/training-game ngoài staging. GET production lúc 19:44 VN trả health 200 nhưng training 404 — đúng trạng thái hiện tại, chưa có module mới trên production. Xem [production-readonly.json](production-readonly.json).
2. **Tách cờ phát hành khỏi môi trường thử.** Cần mở module, schema initialization, recording và API cho production bằng cấu hình rõ ràng; fixture/reset vẫn phải giữ riêng staging. Không dùng cách đổi APP_ENV production thành staging. Cần xác định giai đoạn bắt đầu tích lũy bằng chứng; code thu mới đang staging-only, chưa có bằng chứng backfill production đã triển khai.
3. **Tích hợp lên main mới nhất và giữ cấu hình hosting production.** Staging `vercel.json` chủ động bỏ build và không còn API rewrites; `Dockerfile.staging` build web cùng backend ở staging. Không thay production bằng nguyên nhánh/cấu hình staging. Giữ 4 commit main riêng về waiting-room/1v1/group retry/desktop khi tích hợp.
4. **Nghiệm thu bản tích hợp và rollback.** Chạy lại suite trên commit ứng viên production và thử chuỗi game → gợi ý đúng miền → học/tập/tự làm → đạt → về game → phát sinh bằng chứng mới → gợi ý lại; gồm guest/login/claim/reload, hai tab, mất mạng/thử lại và máy thật. Kiểm tra fixture không truy cập được ở production, API routing/build và rollback về bản đang chạy. Đây là việc còn làm, chưa phải bằng chứng đã deploy.

## Kiểm tra đã chạy

| Phạm vi | Kết quả tại 3f68a6e |
|---|---|
| Tính lại đáp án, duyệt đường giải | 83 mục, 2.932 fact, 13.324 route, 34.266 state, 128.860 node check; 0 failure |
| Mapping fact trong kho về course | 2.932/2.932 khớp |
| Nominal Blitz source/course | 65/65 source, 83/83 course có hướng đúng trong fixture tương ứng |
| Library v2 | 18 nhóm qua: scoring, timing, ownership, idempotency, stale state, pending, persistence… |
| Sửa 1/2/4 | 8 nhóm qua, gồm 210 câu chia ở ba mức, bội bằng tổng, ô nhập, kho/xáo/pin thứ tự |
| Blitz | 13 nhóm acceptance qua |
| Tower selector | Suite qua, gồm inverse ở tầng selector; không phát hiện lỗi adapter nếu chỉ chạy suite này |
| TypeScript app/server | Qua |
| Copy | Không qua: 443 untranslated |

Suite hiện hữu chưa bao phủ ba ca tích hợp lỗi ở trên. Probe bổ sung là bằng chứng tái hiện hành vi chưa đúng, không được gộp thành “tất cả kiểm tra đều pass”. Số học được mô phỏng không chứng minh hiệu quả sư phạm hay nghiệm thu màn hình/máy thật.

Bằng chứng: [probe code](probes.ts), [kết quả ngắn](probes.log), [kết quả đầy đủ](probes.json), [toàn kho](math.log), [v2](v2.log), [logic 1/2/4](logic.log), [Blitz](blitz.log), [Tower](tower.log), [copy](copy.log), [release status](staging-status.json), [live version](live-version.json). Chạy probe từ checkout audit với loader `server/node_modules/tsx/dist/loader.mjs`; dữ liệu chỉ ở memory. Các log suite dùng dependencies local đã có; không có browser/device acceptance mới.

## Thứ tự đề nghị

Sửa ba lỗi tích hợp P1 và bổ sung regression cho từng ca → chốt/xác định scope 12 miền nhỏ và policy Blitz → tích hợp production trên main mới nhất, tách feature/fixture gates → kiểm thử bản ứng viên và nghiệm thu máy thật → mới quyết định phát hành. Giữ các sửa 1/2/4 và UI đã duyệt.

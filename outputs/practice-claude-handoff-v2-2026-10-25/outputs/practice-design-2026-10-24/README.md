# Thiết kế luyện theo thao tác — 24/10/2026

Trạng thái: code local, commit `45981ff`, nhánh `codex/practice-operation-v1`, working tree sạch ở `work/practice-operation-v1`. Chưa push/deploy/native. Preview http://127.0.0.1:65335/ dùng database preview cũ, không reset hồ sơ. Smoke HTTP xác nhận health200 và bundle index-788a0eb70105f6b31a5b6f5bd7c9c973.js. Không coi smoke HTTP là kiểm tra UI.

## Phạm vi đã implement

- Hub gộp gợi ý theo dạng; tag Nước Rút/Cháy Não từ dữ liệu thật, một dạng chỉ một thẻ. Không tạo gợi ý Leo Tháp vì selector chưa có policy tương ứng. Dùng tên, ví dụ phép tính, lý do và CTA theo bố cục nguồn Huy chọn.
- Lộ trình/cách nhẩm chung; Nhân11 ba bước, chọn nhánh/điểm đầu tự do; hướng dẫn ban đầu không có lượt làm thử. Kho nhóm/65 nguồn giữ nguyên.
- Chơi bằng QuestionBoard/NumPad/PlaySurface/soloPlayLayout như game hiện tại, hardware input desktop, keypad mobile theo lựa chọn đã lưu. Không ô nhập trắng. Thanh có benchmark đúng câu; phản hồi dùng tierPop/TIER_OUT cũ, xanh khi đúng+kịp, đỏ khi sai/chậm, không xếp hạng. Âm/rung dùng hệ thống sẵn có. Không help/skip hoặc lời giải chen giữa lượt; tự chuyển sau phản hồi, làm đủ20.
- Kết quả18/20, phân biệt đúng chậm/gián đoạn/sai, mở từng câu để xem đáp án/cách làm sau bài, sang bước sau trong cùng lượt hoặc luyện lại ngay. Không cấp bù completion bước đã bỏ qua.
- Danh mục tự chọn giữ bố cục nhóm và thẻ có ví dụ của thiết kế cũ, dùng nội dung operation hiện tại. Không khôi phục gate accuracy/speed cũ đã được policy20/18 thay thế.
- Bài mới lưu repeatAllowed=true: cho gặp lại giữa lượt, ưu tiên chưa gặp/lâu chưa gặp, xáo bộ và đảo cộng/nhân tương đương khi phù hợp; canonical keys giữ20fact khác nhau trong bài, không đổi d/miền/quota/coverage nhóm. Lượt đã lưu trước thay đổi giữ contract cũ, không tự mở lại bài cũ theo rule mới.

## Bằng chứng kiểm thử

- App/server TypeScript: PASS.
- Web export: PASS, xem web-export.log.
- Operation suite:130.000câu nguồn,148hành trình hoàn chỉnh,452điểm vào, strict18/20, save/resume/legacy/claim PASS; xem unit.log.
- Retry:226điểm vào ×3lượt =678lượt, không chờ24h,20fact khác nhau mỗi bộ, fail→18/20pass, thứ tự bộ đổi, review chỉ khi xong, phiên cũ giữ rule PASS; xem retry.log.
- HTTP: PASS, owner/CSRF/revision/idempotency/save/resume, hoàn thành20câu lấy review20 và retry nhóm hữu hạn ngay. DB tạm, không ghi ranked.
- Legacy27nhóm acceptance: PASS. Docker105dependencies/package start: PASS. Hai bài HTTP/package cần quyền mở cổng local do sandbox EPERM; chạy lại ngoài sandbox qua. Không có lỗi assertion còn mở.

## Design QA còn bị chặn

[design-qa.md](../../work/practice-operation-v1/design-qa.md) ghi `final result: blocked`. Huy cho phép thử lại browser; CUA vẫn trả browsers rỗng và “Local browser use is disabled in Work settings”. Không dùng workaround. Chưa chụp implementation mới, chưa ghép ảnh nguồn/render cùng viewport để đánh giá, chưa tương tác UI/kiểm tra console/máy thật. Không gọi layout, font, responsive, animation hoặc toàn bộ UI đã nghiệm thu. Bộ ảnh AI chỉ là mục tiêu thiết kế, không dùng làm bằng chứng runtime.

Tiếp tục: khi browser truy cập được, chụp mobile390×844 và desktop cùng trạng thái, so từng ảnh với target đã lưu trong docs/design-references/, sửa P0/P1/P2 rồi mới ghi QApassed. Preview đang chạy để Huy xem thủ công. Không phát hành trước nghiệm thu hoặc chỉ dẫn phát hành rõ phạm vi.

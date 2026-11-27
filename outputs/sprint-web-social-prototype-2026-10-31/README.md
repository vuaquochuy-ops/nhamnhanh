# Prototype web · Danh hiệu → vị trí → chơi tiếp

31/10/2026 VN. **Draft để Huy thử; chưa duyệt thang mới hoặc release.** Huy yêu cầu prototype theo bản web sau khi chọn đào sâu hướng động lực lớp…/Thủ khoa/percentile. [Hướng sản phẩm và giới hạn](../../docs/decisions/2026-10-31-sprint-social-comparison-direction.md).

Inline:
`/Users/danghuy/.codex/visualizations/2026/10/31/01a190ce-9864-76e1-82e2-79ed07a2684f/nham-nhanh-web-rank-loop.html`

## Source và phạm vi

HTML mô phỏng riêng, không bundle React components hoặc chỉnh ứng dụng. Bám **web**, không dùng khung điện thoại app: DesktopShell thanh điều hướng, paper grid24/120px, cột kết quả Narrow max560px, màu mực/vàng/đỏ và nút tối của web.

Đối chiếu `work/admin-report-memory-20261030`, branch `codex/admin-report-memory-20261030`, HEAD `c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c`, working tree sạch lúc đọc. Source `ResultScreen.tsx`, `components/layout.tsx`, `engine/rank.ts`, `theme.ts`, `public/index.html`; ảnh web tham chiếu `outputs/web-production-qa-2026-10-28/01-home-private.png` (không đưa ảnh/record vào prototype). [Hash và fixture](source-manifest.json).

Hai bố cục cùng hành vi:

- **Danh hiệu trước:** Học sinh lớp6 là trọng tâm; vị trí tương đối và đích lớp7 ngay dưới.
- **Vị trí trước:** nhấn phần trăm thành tích đã vượt, danh hiệu là dòng kế. Thiếu đối chiếu thì về bố cục danh hiệu và thông báo chưa có nhóm; không dựng phần trăm giả.

## Hành vi và dữ liệu mẫu

- Mặc định ván đầu bậc1:1:22,50,20đúng/9sai; danhhiệulớp6, vượt15% nhóm mẫu. Mục tiêu kế lớp7, ước tính nhanh hơn3,8s nếu cùng độ đúng/độ khó.
- Chơi lại là ván mô phỏng rút gọn19câu đã đúng, còn một câu cuối. Web gõ đủ đáp án tự chấm, không nútOK. Có bàn phím số mở thêm cho cảm ứng. Sai đổi câu+2s, bỏ+3s; chỉ có dữ liệu giả trong state.
- Chọn kịch bản ván sau: nhanh hơn, tương đương, vẫn vướng hoặc nhanh/ít sai. Không tự đảm bảo chơi lại là tăng hạng.
- Nhanh hơn không lỗi thêm:1:16,80→lớp7,vượt26%, hiển thị15→26 và đíchlớp8.
- Ván kém:1:30,40/10sai→lớp5,vượt13%, nhưng danh hiệu cao nhất đã đạt vẫn lớp7 nếu vừa chơi qua lớp7.
- Thủ khoa:50,80s/2sai→Thủkhoa,vượt94% nhómmẫu; đóng dấu đỏ như web.
- Chưa có nhóm đối chiếu: không cópercentile hoặc thang so sánh; danh hiệu/đích chơi vẫn có.
- Ngôi đền mẫu: top3 và5vị trí quanh người chơi, cập nhật theo cùng chỉ số;100thành tíchmẫu+Bạn=101dòng. Ví dụ15%→hạng86/101,26%→75/101. Các nhãn “Thành tích mẫu…” không phải danh tính người thật.
- Home mô phỏng giữ danh hiệu cao nhất, đường quay lại kết quả, chơi NướcRút và Ngôiđền. Đấu1v1/Đuanhóm được disable, ngoài phạm vi bản thử.

## Tính nhất quán, không giả claim hiện hành

Tái dùng đúng **15 tên/ngưỡng** và công thức rank hiện hành: trọng số câu đúng/phút × accuracy². Fixture có20câu đúng, tổng trọng số40, thời gian/sai theo từng tình huống. Đã đối chiếu tự động toàn15tên/ngưỡng với source.

Percentile trong prototype lấy từ100chỉsố **tổng hợp tự dựng**, cố định giữa các lượt. Không phải dữ liệu người chơi, NQ, dân số học sinh hoặc benchmark đã hiệu chỉnh. Đây là proposed comparison sau từng ván, không giả rằng NQ hiện đã cho percentile sau một ván. Những giá trị15/26/13/94 được tính từ cùng bộ mẫu thay vì hardcode theo số lần bấm.

Ước tính thời gian tới danh hiệu kế giữ nguyên trọng số và độ đúng của ván vừa rồi; copy nêu rõ điều kiện này. Mởbậc2 vẫn có dòng riêng45s/2-trong-3; prototype không sửa luật này hoặc tự nhận đã implement mastery. Danh hiệu cao nhất giữ trong prototype không xác lập policy backend mới.

## QA thực tế

- In-app browser desktop1024px, web768px và320px; quan sát screenshot/DOM. Không tràn ngang:root992/736/288px tương ứng trong preview wrapper.
- Hai bố cục đều hiển thị; carousel chuyển cục bộ và giữ state của từng bố cục.
- Kết quả→Chơi lại→gõ4,5 cho27+18→tựchấm→lớp7/26%; Ngôiđềnhiện75/101 và rowBạnđúng.
- Chọn ván sau kém: lớp5/13%, danh hiệu cao nhấtlớp7 còn nguyên.
- Thủkhoa94% có stamp; thiếuđốichiếu không hiệnpercentile và có headingdanhhiệu làmfallback.
- Nhập00sai→đổi36+19/+2s; bỏ→42+18/+3s; nhập60→kếtquả1:21,80/10sai/phạt23s, vẫnlớp6/15%, khôngtựnânghạng.
- Đã sửa phản hồi widget-state tự ghi gây render lại/focus khi gõ: không publish từng phím, bỏ qua echo state do chính prototype vừa ghi; gõ từng phím qua browser đã xác nhận.
- Detector một lượt trả `[]`; syntax/offline check qua, fragment~26KB, khôngfetch/XHR/WebSocket. Console error ở lượt kiểm tra cuối `[]`.
- Đã reset viewport, đóng tab QA. Serverpreviewtạm đã tắt. Inline chạy độc lập.

Không query/pull player snapshot mới; không dùng raw record; không sửa game/mastery/NQ/threshold/production, khôngcommit/push/deploy. Chưa QA runtimeReact/native/máythật, chưa chứng minh tác dụng chơi tiếp/retention hoặc chuẩn so sánh ngoài nhóm mẫu.

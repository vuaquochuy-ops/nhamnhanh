# Sửa độ khớp thiết kế sau ảnh 00:26 — 24/10/2026

Commit local `0b3d94e`, nhánh codex/practice-operation-v1, working tree sạch. Preview http://127.0.0.1:65335/ phục vụ bundle index-356145571d1942c2d5c9ca84c2b6cecf.js, health200. Không sửa backend/rule20/18/benchmark hoặc reset dữ liệu; chưa push/deploy/native.

## Bằng chứng trước sửa

Huy cung cấp user-before.png. Đã mở ảnh và reference practice-flow.png trong checkout. Ảnh runtime có viewport khác thiết kế mobile, nên không tuyên bố so pixel1:1. Sai khác rõ: thiếu hierarchy thẻ có phép tính lớn ở trạng thái không gợi ý; khoảng rỗng lớn; bài lưu thành các form nút kéo dài trang.

## Sửa trong code

- OperationHub tách thành component riêng theo thẻ của mock: tên dạng/tag, biểu thức32px mobile38px desktop, lời dẫn ngắn, CTA48px; thẻ đầu nền vàng nhạt/CTA vàng.
- Không có gợi ý nhưng có bài lưu: một thẻ tiếp tục giàu nội dung, ưu tiên bài có nhiều tiến độ; các bài còn lại trong mục mở rộng. Không xóa bài lưu, không giả dữ liệu gợi ý hoặc mode tags.
- Có gợi ý: mỗi dạng một thẻ; các mode là tag nhỏ. Không diễn giải nhiều đoạn lý do kỹ thuật trên mỗi thẻ.
- Người mới không có gợi ý/bài lưu: một số lối vào từ thư viện được ghi TỰ CHỌN; không gắn bằng chứng cá nhân hoặc tag chế độ giả. Danh mục tự chọn đầy đủ giữ nguyên.
- Scope spacing/title/prep cho flow mới, bớt margin từ component legacy, nới khung ở viewport trung gian, thu bước chọn và caption. Công cụ test thu gọn.
- OperationPlay dùng useIsDesktop/useDesktopSize của màn chơi thật, cùng geometry/scale thay vì breakpoint riêng.

## Kiểm tra và giới hạn

TypeScript app/server và web export PASS. trainingoperationhubtest.cjs thực sự render OperationHub qua ReactDOMServer/ReactNativeWeb, kiểm tra ca ảnh0gợiý+3saved ở mobile/desktop branches, một thẻ resume thay ba form, archivecollapsed, gợi ý trùng dạng có2tag, người mới không bị gán evidence. hub-render.log có kết quả. Đây không phải test tương tác hoặc screenshot/layout.

CUA getState vẫn trả browsers[] và “Local browser use is disabled in Work settings”. Không dùng workaround. design-qa.md vẫn final result blocked: các sửa trong code cần post-fix capture và so cùng viewport trước khi nghiệm thu. Không tuyên bố đã khớp mock, chưa kiểm tra console/máy thật. User có thể reload preview để xem bản mới; vòng visualQA vẫn còn việc.

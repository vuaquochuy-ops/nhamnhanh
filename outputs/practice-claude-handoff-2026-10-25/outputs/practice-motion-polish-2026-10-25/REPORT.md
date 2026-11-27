# Vòng hiệu ứng luyện tập — lượt 1 (Claude, 25/10/2026)

Phạm vi: bản sao bàn giao `practice-claude-handoff-2026-10-25/outputs/practice-four-prototype-2026-10-24`, route `library.html`. Source gốc ở hub `outputs/practice-four-prototype-2026-10-24` và file ZIP **chưa đổi**. Chưa commit, push, deploy; chưa nối account/DB/selector.

## Đã triển khai (một lớp dùng chung cho cả 83 mục)

`src/library/motion.js` gồm hai hook. Hook chỉ đọc chuyển trạng thái **sau khi reducer đã commit**. Nó không gửi action, không đọc đáp án mong đợi, không đặt timer:

| Hiệu ứng | Hành vi | Thời lượng |
|---|---|---|
| Số đúng đi vào hình | Bản sao số người chơi vừa gõ bay từ gạch đáp án vào đúng `[data-model-node]` của bước vừa trả lời. Ô đích hiện lại khi bản sao tới nơi rồi “đặt xuống” (viền xanh nhẹ). Giá trị suy ra/cho sẵn chỉ hiện mờ dần tại chỗ, không bay, không trông như thao tác người chơi. | 380 ms |
| Trọng tâm chuyển sang việc kế | Thẻ/phần đang làm (`aria-current=step`, `as-part-active`, `chain-part-active`, `pr-active-cluster`, `rv-active`) nhận một vòng vàng nhạt, sau đó tắt. Câu hỏi chính trượt nhẹ lên. | 520 ms / 200 ms |
| Nhập sai | Ô nhập lệch ngang 4 px một lần, chữ số sai chuyển đỏ, hộp lỗi hiện dần. Câu, phần đúng, bố cục và phím giữ nguyên. Gõ số tiếp theo thì xoá số sai (hành vi reducer cũ). | 220 ms |
| Lỗi trên keypad | Màn thấp tự cuộn để cả hộp lỗi (không chỉ phép tính) nằm trên keypad. | — |
| Chuyển câu/phần, mở lại từng bước, đổi mức hỗ trợ | Nhóm câu đích + bước hiện lên nhẹ; mô hình hiện dần khi “Hiện lại từng bước” hoặc khi đổi mức. | 200 ms |
| Tự làm: pop phản hồi | Theo game (`useWebMotion TIER_OUT`): nhãn nghiêng −3° phía trên thanh thời gian, góc phải, đặt absolute nên không đẩy phép tính/numpad. Đúng+kịp xanh `#1E8C6E`; sai, chậm, hết giờ, có trợ giúp hoặc tạm dừng đỏ `#D6362F`. | 650 ms |
| Chống chạm kép | Nút dock vừa đổi vai (Kiểm tra → Câu tiếp theo/Xong ví dụ, Câu tiếp theo → Bắt đầu câu) bỏ qua lần bấm trong 380 ms. Chạm kép không bỏ qua phản hồi hoặc bắt đầu đồng hồ câu kế. | 380 ms |
| Cảm giác chạm mobile | `touch-action: manipulation` (không zoom khi chạm đúp nhanh như “11”), bỏ tap highlight/chọn chữ trên keypad/dock, phím nhấn 60 ms. | — |

Sửa bố cục: ở bài tự làm, dòng “Tự tính cả câu” trước đây đè lên thanh thời gian. Đã thêm `margin-bottom: 20px` cho timer trong `lib-player`.

Giảm chuyển động: CSS cũ `.sp-app *{animation:none}` vẫn áp dụng. Lớp motion tự kiểm tra `prefers-reduced-motion`, bỏ số bay/dịch chuyển và chỉ giữ cue opacity ≤160 ms. Pop bài tự làm đứng yên đến khi bấm câu tiếp theo.

## Source thay đổi

- `src/library/motion.js` (mới)
- `src/library/App.jsx`: import; `useStepMotion`; giữ entry/lỗi trên keypad bằng layout effect; `useArmedAction` cho 4 CTA dock; pop trong `timer-track`.
- `src/library/styles.css`: khối “Motion layer” ở cuối.
- `tests/library-motion.cjs` (mới, 4 test). `tests/qa/motion.html|jsx` là fixture QA không lưu dữ liệu (`?course=&phase=&index=&step=&begin=`).

Không đổi `engine.js`, `lesson-program.js`, `learning-library.json`, renderer mô hình, d/targetMs, 20/18, `minQualified=null`, khóa phiên/notes/reviewVersion. Vì renderer không đổi, `reviewVersion` không tăng.

## Kiểm tra

- `npm run build` qua; `node --test tests/*.test.mjs` 214/214; `npm run test:sites` 4/4; `node --test tests/*.cjs` 97/97 cũ + 4/4 mới. Một số test `.cjs` ghi lại JSON báo cáo trong các thư mục `outputs/practice-*` của bản sao, đúng như ghi chú trong 03-CODE-AND-RUN.
- Đã thử trực tiếp trong browser pane của Claude desktop (Chromium), viewport 390×844 và 320×568:
  - M3: bản sao số 60/9 bay vào thẻ Bước 1/2; có ảnh chụp lúc đang bay.
  - M3: nhập sai 7 → lệch ngang, chữ đỏ, hộp lỗi hiện; sửa 69 → đúng.
  - M3: chạm kép “Kiểm tra” không bấm luôn “Xong ví dụ”; bấm sau 450 ms thì sang màn tiếp.
  - Tự làm M3: pop xanh “Đúng, kịp!” nằm trên thanh thời gian.
  - C12-chain ở 320×568: hộp lỗi nằm trên keypad.
  - M4 với `matchMedia` reduced-motion giả lập: không tạo số bay, chỉ còn cue opacity.
  - M6, M5-25 và D6 tập câu 3: không lệch bố cục.
- Ảnh: `screens/before-*` và `screens/after-*`, cùng viewport.

## Chưa kiểm chứng

- Chưa thử iPhone/Safari thật. Chưa đo FPS/độ trễ chạm. Pane không giả lập được `prefers-reduced-motion` ở mức CSS; nhánh JS đã thử bằng `matchMedia` giả.
- Chưa thử desktop rộng, viewport ngang thấp (ví dụ 844×390), safe-area thật, chuyển tab giữa lúc số đang bay, hay đủ prep→exam→reload cho từng mẫu.
- Số bay chỉ chạy khi cả ô nhập và ô đích đang nằm trong vùng bài. Nếu một trong hai bị cuộn khuất, số chỉ hiện mờ dần tại chỗ.
- Thời lượng/easing ở bảng trên là đề xuất của lượt này, chưa được Huy duyệt.
- Fixture tự gửi phím bằng `KeyboardEvent` lên `window` sẽ làm handler cũ báo lỗi `e.target.matches` (window không có `matches`). Người dùng thật không gặp vì phím luôn nhắm vào phần tử; code cũ chưa sửa.

## Điểm tiếp tục

1. Huy xem số bay và pop trên máy thật, chốt nhịp (380/520/650 ms).
2. Nếu ổn: chuyển cùng hợp đồng sang game (`useWebMotion` + RN `Animated`) trong vòng tích hợp riêng.
3. Polish tiếp: C1 (chấm vàng vào khung), M1/M2 (ô lưới), lớp “giảm hỗ trợ”, và thử viewport ngang/desktop.

# App iOS — màn kết quả "Chấm bài" (1v1 + Đua nhóm) · 27/10/2026

Source local, **chưa push/build ký/TestFlight/App Review**; chưa chạy iOS Simulator (máy thiếu Xcode).

- Checkout `work/ios-result-cham-bai-20261027` (worktree của `work/ios-practice-journal-20261027`), nhánh `claude/ios-result-cham-bai-20261027`, commit `8f9db85` sạch trên app `ec5476f`. Checkout `game-ios`/`ios-practice-journal` không đổi.
- Nguồn thiết kế: web `a99651e` (production 27/10 14:58 VN), áp nguyên văn component/nội dung/âm; 12 key tiếng Anh gộp vào catalog app.
- Mới: `src/components/useNativeMotion.tsx` chạy từng khung web bằng `Animated` native driver cùng delay/duration (bóng thoại, chữ từng cụm, avatar gật, tỷ số/vương miện, thanh so kè, thanh điểm dài ra, hàng trượt, vương miện nhảy, tem bét, nhãn vượt). Giảm chuyển động: hiện trạng thái cuối.
- Kiểm thử: tsc app/server; 14 suite (i18n, i18n-ui, copy, versus-client, group-feedback/connection-client, group-throne, group-session, native-client/effects/parity/stability/audio) và test mới `test:native-result-motion` (7 kịch bản, có thử đột biến); `expo export --platform ios` có mã mới, không có fixture dev; web fixture 375px hiện đúng.
- Giới hạn: không có Simulator/máy thật nên chưa thấy pixel/FPS/âm/rung; test native dùng Animated giả. Thống kê 1v1 bỏ dòng đấu máu theo web.
- Chi tiết: [work/ios-result-cham-bai-20261027/docs/IOS_RESULT_CHAM_BAI_2026_10_27.md](../../work/ios-result-cham-bai-20261027/docs/IOS_RESULT_CHAM_BAI_2026_10_27.md).
- Tiếp: cài Xcode + Simulator → `npx expo run:ios` từ checkout này, xem 1v1 thắng/thua/hòa, nhóm 2/5/8, huỷ, Reduce Motion; ghép vào nhánh phát hành app khi Huy duyệt.

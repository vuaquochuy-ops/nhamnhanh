# Tích hợp Claude v2 vào staging web

Trạng thái: Huy đã yêu cầu phát hành staging ngày 26/10/2026; code commit `e0062e7d7eb96fd4c41b8411bc1689750da80d82`, nhánh local `codex/practice-claude-v2-staging`, đã push fast-forward vào `codex/practice-staging-20261022`. Trạng thái deploy/HTTPS được ghi riêng tại [release](../../outputs/practice-claude-staging-2026-10-26/release.md).

Nguồn: yêu cầu hiện tại của Huy kèm `nham-nhanh-claude-return-v2.zip`: đã thử nhiều vòng điện thoại; muốn màn chơi không cuộn theo Nước Rút, pop, đường đua 18, huy hiệu, hành trình master, home sáu hướng có tag, pháo hoa/kèn. Huy chỉ cho phép staging; yêu cầu dùng selector/completion server và motion/âm thanh game; giữ kho, d, benchmark/pass, `minQualified=null` của 12 miền nhỏ. Đọc “Tóm tắt bàn giao cho Codex” trong RETURN-REPORT trước tích hợp.

Triển khai trong phạm vi này:

- Giữ JSX/DOM mô hình đã duyệt trong module web của Expo, CSS có scope. Native vẫn dùng màn cũ; không nhận đây là port RN toàn bộ.
- Home dùng selector hiện hành tối đa hai hướng mỗi chế độ, gộp trùng theo đúng dạng/method/miền, giữ tag và lý do thật. Khi thiếu sáu hướng hợp lệ, hiện đúng 0–6 hướng, không bù dữ liệu mẫu hay thay thuật toán để đủ sáu. Đây là mặc định tích hợp bảo toàn selector cho điểm mở trong [quyết định home](2026-10-26-practice-home-six-directions.md), không coi là một policy selector mới được Huy duyệt.
- Master đọc completion server; đồng hồ, revision, idempotency, owner/fixture và claim được bảo vệ phía server. Chỉ nhập dấu đạt legacy khi một direct pass version hiện tại ánh xạ duy nhất vào một dạng đủ ngưỡng. Không mở rộng pass nhóm thành từng miền.
- Đường đua là minh họa tiến độ; đủ 18 vẫn phải hoàn thành toàn bài. Miền nhỏ tiếp tục không có dấu đạt và không vào mẫu số 71.
- Tái sử dụng animation adapter/TIER_OUT/Celebration/âm win/haptic/global mute của game. Không giữ bộ tổng hợp Web Audio hay setting tiếng riêng trong prototype.
- Tự chọn dạng không dùng log cá nhân để chọn đường; chỉ fresh pass của hướng được chọn thật mới đóng đúng nhu cầu/chế độ/scope. Không sửa/reset tiến độ cũ; màn cũ/hồ sơ test còn truy cập qua `?practiceLegacy=1`.

[Chi tiết runtime và kiểm thử](../../work/tower-practice-staging/docs/PRACTICE_LIBRARY_V2.md). Huy đã thử prototype trên điện thoại; bản tích hợp có browser local C6 trước khi Work tắt browser. Final HTTP/build/package không thay cho nghiệm thu Safari/Android/âm thanh máy thật. Không deploy production/native, không upload TestFlight/App Review.

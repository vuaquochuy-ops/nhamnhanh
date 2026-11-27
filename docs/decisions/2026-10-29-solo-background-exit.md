# Rời app trong ván solo

Ngày 29/10/2026, Huy chọn: nếu rời app trong Nước Rút hoặc Cháy Não thì quay lại phải chơi từ đầu. Huy hỏi quy tắc riêng hợp lý cho Leo Tháp. Đây là quyết định chốt cho Nước Rút/Cháy Não và đề xuất local cần Huy thử máy thật cho Leo Tháp.

Trên native, khi app chuyển sang `background`, Nước Rút/Cháy Não bỏ ván dở; Leo Tháp tự kết thúc, giữ tầng/điểm đã đạt nếu có ít nhất một câu đúng, còn chưa trả lời đúng thì bỏ ván. Chỉ `inactive` không đủ để kết thúc. Cách này tránh các ván dở kéo dài vô hạn và giữ công sức của một lượt Leo Tháp dài. TestFlight 19 không chứa thay đổi; build 20 đã lên external testing nhưng vẫn cần QA iPhone/iPad trước khi phát hành App Store.

Thay thế [Draft chờ 2 phút](2026-10-29-solo-background-stop-draft.md). Source và giới hạn kỹ thuật: [GAME_BACKGROUND_LIFECYCLE.md](../../work/app-practice-key-fix-20261029/docs/GAME_BACKGROUND_LIFECYCLE.md). Source đã lên TestFlight 1.0.0 (20) external ngày 29/10; vẫn cần QA máy thật.

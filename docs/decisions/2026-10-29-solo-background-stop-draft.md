# Draft · Tự dừng ván solo khi rời app lâu

**Đã bị thay thế ngày 29/10/2026.** Huy chọn rời app thì Nước Rút/Cháy Não chơi lại từ đầu và yêu cầu quy tắc riêng cho Leo Tháp. Đề xuất chờ 2 phút bên dưới đã revert bằng `ad18b44` và không còn trong source hiện hành. Xem [quyết định mới](2026-10-29-solo-background-exit.md).

Nguồn: phản hồi của Huy ngày 29/10 khi thử TestFlight 19. Huy thấy đồng hồ vẫn đếm và tiếng tắt khi rời app, nhưng đặt vấn đề ván có thể chạy vô hạn nếu không quay lại. Chưa có câu trả lời chốt con số thời gian hoặc nghiệm thu máy thật.

Đề xuất cục bộ để thử: Nước Rút và Leo Tháp rời app/tab từ 2 phút trở lên thì tự bỏ ván khi quay lại, hiện lý do ở màn chính. Ván dở không thành kết quả/kỷ lục; lượt Nước Rút đã bắt đầu tiếp tục tính là lượt chưa đạt theo rule 2/3 hiện hành. Dưới 2 phút thì tiếp tục theo thời gian thực. Cháy Não giữ giới hạn 60 giây. Không dùng timer chạy nền làm bằng chứng dừng vì iOS có thể đình chỉ JavaScript; so mốc thời gian khi foreground.

Lý do chọn 2 phút: đủ cho gián đoạn ngắn như chuyển app/trả lời tin nhắn, đồng thời chặn ván không hạn định bị bỏ qua lâu. Đây là con số triển khai thử do Codex đề xuất, chưa là rule sản phẩm đã duyệt. Cần Huy thử trên iPhone/iPad và xác nhận trước phát hành bản có thay đổi này.

Code local: `work/app-practice-key-fix-20261029`, nhánh `codex/testflight-20261029`, commit `e054d26` sau source TestFlight 19. Test logic/TypeScript/iOS export qua; chưa upload TestFlight, chưa deploy web/backend, chưa QA máy thật.

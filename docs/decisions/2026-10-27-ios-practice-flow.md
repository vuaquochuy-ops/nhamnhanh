# Phần 3 — nối luồng luyện tập với app

Trạng thái: **Huy đã cho phép tiếp tục từng phần; phần3 hoàn thành source local ngày27/10/2026**. Không thay đổi policy luyện tập hoặc cho phép phát hành binary trong phần này.

## Nguồn và phạm vi

Trong chat chuẩn bị AppStore, Huy yêu cầu “triển khai theo từng đợt… tự động”, tiếp tục phần2 rồi “Tiếp tục đi”. Tiếp tục app từ phần2 `51ec43b`, không dùng checkout native cũ ghi đè. Chi tiết implementation/kiểm thử/giới hạn ở [bàn giao phần3](../../game-ios/docs/IOS_PRACTICE_FLOW_2026_10_27.md).

- Home/kết quả ba chế độ vào library, quay lại kết quả hoặc chơi đúng chế độ gốc; đợi server xác nhận trước khi rời bài. Giữ kết quả cập nhật khi save receipt về muộn.
- Nối bằng chứng game theo sourceweb9b251fa; server xác minh owner/seed/đúng-sai, tách timing bị gián đoạn; không biến ván dở hoặc offline thành Master/kết quả xếp hạng.
- Kiểm thử HTTP với các phiên giả độc lập web/native trên database tạm: guest→account, tiếp tục bài, Master xác nhận, replay/conflict, đổi phiên và xóa account. Không gọi đó là thử xuyên thiết bị thật.
- Dùng lại schema tracking đã có, chỉ theo dõi luồng/aggregate từ phản hồi xác nhận; không ghi đáp án/nét viết, không thêm báo cáo phân tích hoặc khẳng định đo hiệu quả chuyển giao trước/sau.
- 113suite/TS/iOSexport/Swift qua;13filePencil và46WAV giữ byte native17. Kho/bộ chấm/mô hình/policy/CSS luyện giữ nguồn đã chốt.

## Giới hạn và bước tiếp

Nhánh `codex/ios-practice-flow-20261027`, checkout `game-ios/`; source commit được ghi trong CURRENT/source-map. Chưa push/deploy/buildký/TestFlight/AppReview/máythật/visualQA. Nội dung luyện tiếngAnh còn phần4; số1400copy/0thiếu chỉ thuộc biên native, không chứng minh DOM đã songngữ.

Production đã đổi1v1 vềvs6/legacy từ9755d0c ở luồng riêng; backend kèm checkoutapp là fixture luyện, không dùng để deploy đèmain. Phần4 cần rà hướng dẫn native1v1 theo [quyết định mới](2026-10-27-versus-retire-combat.md), English và nghiệmthu iPhone/iPad trước một TestFlightchung. Prototype “Chấm bài” chưa Huyduyệt, không nhập vào app.

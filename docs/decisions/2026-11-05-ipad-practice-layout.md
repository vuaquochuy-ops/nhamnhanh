# Luyện tập trên iPad: một cột phóng to (B)

Trạng thái: **Huy chốt B, sau đó chốt FIX-PLAN một cột đồng bộ. Source local `119cece`; iOS (32) đã cài/mở iPad, Android (10) đã build. QA tự động/ảnh đã có; nghiệm thu thao tác máy thật còn theo checklist.**

## Bối cảnh
Huy thử app 1.0.1 trên iPad ngày 05/11 và gửi ảnh màn làm bài trong thư viện luyện tập. Màn dùng nguyên giao diện điện thoại: cột hẹp ở giữa, phím nhỏ, hai bên trống. Huy nhận xét "trông rất buồn cười".

Nguyên nhân: `useGameGeometry` (thư viện) và `useIsDesktop` (native) chỉ phân biệt điện thoại dọc, điện thoại ngang và máy tính có chuột. iPad không đạt điều kiện nào ngoài điện thoại.

## Lựa chọn
Claude dựng prototype gồm 3 cách: Hiện tại, A (hai cột khi ngang), B (một cột to). Prototype: https://claude.ai/artifact/6ZMMdQrq1gcfEYkQFrtNWC.
- Claude đề xuất A.
- **Huy chọn B**: giữ đúng thứ tự và nội dung như điện thoại, chỉ cột rộng hơn, chữ và phím to theo màn, ở cả hai chiều.

## Phạm vi
- Mọi màn luyện tập: thư viện luyện tập (làm bài, chuẩn bị, trợ giúp, kết quả, danh sách), luyện phép tính native, luyện trong game.
- Nhận diện máy tính bảng: không có chuột và cạnh ngắn ≥ 700 pt.
- Không đổi câu chữ, màu, logic. Không đổi màn chơi chính. Điện thoại và máy tính giữ nguyên.
- Web iPad Safari dùng chung thư viện nên sẽ nhận bố cục này khi web được ghép sau.

Spec và prompt: [PLAN](../../outputs/ipad-practice-2026-11-05/PLAN.md).

Kiểm thử và giới hạn: [STATUS](../../outputs/ipad-practice-2026-11-05/STATUS.md). Lượt đầu từng bị guard 8 GiB chặn. Lượt cuối build thành công sau giải phóng dung lượng; xem trạng thái mới ở đầu STATUS. Không coi install/launch là Huy đã nghiệm thu luyện tập.

## Cập nhật 05/11: sửa lần 2, một cột đồng bộ
- Huy thử `374feaf` trên iPad Air 3: cỡ chữ/phím mỗi màn một kiểu, phím kẹt cỡ điện thoại, ngang mất phần hướng dẫn, màn chuẩn bị ba bề rộng. Lỗi ở cả dọc lẫn ngang.
- Claude đề xuất ngang hai cột; **Huy chọn giữ một cột cho cả ngang và dọc** để đồng bộ, và duyệt prototype https://claude.ai/artifact/RXkuNptP6M6tcZ91sRKiQo.
- Luật: cùng bề rộng cột và cùng cỡ chữ ở mọi màn và cả hai chiều; chỉ phím và phép tính đổi theo chiều cao; phép tính ≤ 2 lần chữ số trên phím; hướng dẫn luôn hiện, thiếu chỗ thì co cả khối. Chấp nhận iPad mini ngang chật (phím ~56 pt).
- Spec + prompt: [FIX-PLAN](../../outputs/ipad-practice-2026-11-05/FIX-PLAN.md).

## Lịch sử source lần 2 trước khi chốt
- Local `c967387` trên `codex/app-1.0.1-20261104` triển khai FIX-PLAN với một ngân sách cỡ chung, bỏ sticky44 trên tablet, giữ target/chip/model và selector CSS riêng tablet.
- Đã có ảnh simulator và kiểm DOM 6 cảnh; Air 3 là viewport đúng kích thước trong model simulator hỗ trợ, chưa gọi là máy Air 3 thật. Build/cài cuối và QA xoay còn đang làm; xem STATUS. Không push/upload/deploy.

## Kết quả triển khai lần 2
- `119cece` gồm `c967387` (ngân sách chung/giữ hướng dẫn) và bản chỉnh thẻ chọn phần theo cùng cột. 185 suite có PASS; TS/export ba nền tảng qua.
- iOS 1.0.1 (32) đã ký/cài/đọc lại/mở trên Air 3 lúc 18:49 VN; Android (10) đã build/verify.
- Ảnh/đo: [STATUS](../../outputs/ipad-practice-2026-11-05/STATUS.md), [trước/sau và ma trận](../../outputs/ipad-practice-2026-11-05/REVIEW.html). Air 3 là viewport fixture, không phải ảnh vật lý. Không push/upload/deploy.

- Chốt QA 19:02 VN: hai ca xoay DOM/native giữ input PASS; đối chứng phone cùng fixture qua (3 ảnh trùng pixel, SE library 6 pixel lệch ≤2/255). Chi tiết giới hạn ở STATUS.

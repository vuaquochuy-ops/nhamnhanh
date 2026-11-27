# Lượt thấy popup tải app · 10/11/2026

## Cập nhật 15:55 VN

Snapshot mới **15:55:37 ngày 10/11/2026**, sự kiện cuối nhận **15:55:35**, giờ Việt Nam. Export quick_check/counts qua, missing rỗng. Cùng phương pháp và 52 định danh QA/cờ test như mốc 12:02.

| Cửa sổ | Popup tự hiện | Visitor riêng | Trong app iOS | Safari |
| --- | ---: | ---: | ---: | ---: |
| Từ rollout 08/11 19:30:37 | 40 | 40 | 17 | 23 |
| Từ bản sửa 10/11 01:18:36 | 18 | 18 | 7 | 11 |

So lần trước: thêm **10 lượt tự hiện** (trong app +4, Safari +6). Cả popup mở tay: **44 lượt / 43 visitor**. Chi tiết sau bản sửa: Threads 2, Facebook 2, Zalo 2, iOS WebView khác 1; Safari 11. Snapshot tạm đã được xóa sau phân tích. [Tổng hợp mới](aggregate-1555.json), mã vẫn là [count.py](count.py).

## Mốc trước: 12:02 VN


Snapshot mới 12:02:45 VN; sự kiện cuối server nhận 12:02:43 VN. Export đầy đủ, missing rỗng, quick_check và manifest counts qua. Lần kéo đầu báo 503 bận; thử lại một lần sau 30 giây thành công. Không thay production.

| Cửa sổ | Popup tự hiện | Visitor riêng | Trong app iOS | Safari |
| --- | ---: | ---: | ---: | ---: |
| Từ rollout 08/11 19:30:37 | 30 | 30 | 13 | 17 |
| Từ bản sửa 10/11 01:18:36 | 8 | 8 | 3 | 5 |

Tổng cả popup người dùng chủ động mở: **34 lượt / 33 visitor**. Ngoài 30 lượt tự hiện có 1 lượt mở từ nút ở kết quả trong Threads và 3 lượt mở từ dải trên cùng của bản web đã thêm ra màn hình chính. Không tính lượt thấy thẻ/nút tải app ở Home hay Tài khoản.

Trong app iOS, tổng 13 lượt gồm Facebook 4, Threads 2, Zalo 6, Instagram 1. Sau bản sửa: Facebook, Threads, Zalo mỗi loại 1 lượt.

Đơn vị lượt = dòng tracking popup hiện được server nhận; visitor là mã trình duyệt/thiết bị, không phải số người xác minh. Chỉ hai host production `nhamnhanh.com`, `nham-nhanh.vercel.app`. Loại cờ test hiện hành và file QA private (52 định danh hợp nhất), cùng mọi candidate visitor từng gắn tài khoản test trong toàn lịch sử. Loại 12 dòng liên quan ở tập candidate gồm view/later/store. Có thể còn lượt thử chưa được đánh dấu; không bao gồm tracking chưa đồng bộ.

`app_prompt_shown/source=inapp` là tự hiện trong app; `source=result/browserContext=safari` là Safari tự hiện; `source=result/browserContext=inapp-ios` là mở bằng tay ở kết quả. `app_sheet_shown` là popup mở bằng tay. Phân loại đối chiếu code production `771986b`, không dùng riêng `source=result` để suy Safari.

[count.py](count.py) nhận đường dẫn snapshot và file QA private, mở SQLite read-only; [aggregate.json](aggregate.json) chỉ chứa tổng hợp/schema/manifest, không có ID người chơi. Snapshot tạm được xóa sau phân tích để tiết kiệm đĩa.

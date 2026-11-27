# Bấm nút sang App Store · 10/11/2026

Hai lần lấy snapshot mới trả HTTP 503 bận (có chờ 30 giây trước lần thử lại). Vì vậy số dưới đây dùng **snapshot đã xác minh 15:55:37 VN**, nhận sự kiện cuối **15:55:35 VN**, cùng ngày; không gọi là số mới sau mốc này.

Từ rollout 08/11 19:30:37: **16 lượt bấm / 15 visitor**.

| Vị trí bấm | Lượt | Visitor |
| --- | ---: | ---: |
| Popup sau ván chơi trong app iOS | 4 | 3 |
| Popup sau 2 ván trên Safari | 1 | 1 |
| Thẻ Home | 8 | 8 |
| Popup từ dải trên cùng ở web mở bằng icon | 2 | 2 |
| Tài khoản | 1 | 1 |

Riêng hai popup kết quả: **5 lượt / 4 visitor**. Tất cả popup kể cả icon: **7 lượt / 6 visitor**. Từ bản sửa 10/11 01:18:36: tổng **7 lượt / 7 visitor**, gồm hai popup kết quả **3 lượt / 3 visitor**, Home 4/4.

Đơn vị visitor là mã trình duyệt/thiết bị, không xác nhận người riêng biệt. Đếm `homescreen_flow/app_store_open`, sự kiện ghi lúc bấm nút rồi điều hướng, không xác nhận App Store tải xong hay cài đặt thành công. Bộ lọc production/test/52 định danh QA và lịch sử tài khoản giữ nguyên báo cáo popup.

[Nguồn tổng hợp đã xác minh](../app-popup-views-2026-11-10/aggregate-1555.json) · [Tổng hợp lượt bấm](aggregate.json). Tổng các visitor nhóm bằng tổng distinct visitor nên không có trùng giữa các nhóm ở snapshot này; có một visitor trong Threads bấm hai lần. `count.py` chuẩn bị cho snapshot mới, chưa chạy được ở yêu cầu này do cả hai lần kéo đều báo bận. Không thay production.

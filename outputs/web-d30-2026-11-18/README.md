# Web D30 — snapshot có sẵn 18/11/2026

**D30 = 12/3.104 thiết bị = 0,387% (~0,39%).** Khoảng 4/1.000 thiết bị quay lại chơi đúng ngày thứ 30 sau ngày chơi đầu.

Nguồn SQLite local chỉ đọc: snapshot **18/11/2026 16:19:16.376 VN**, nhận cuối **16:15:36.496 VN**, missing rỗng. Theo lệnh Huy dùng dữ liệu đang có, không kéo/xuất mới.

## Phạm vi và định nghĩa

- Cohort đủ ngày D30: bắt đầu **09–18/10/2026**, ngày quay lại đích **08–17/11/2026**. Cohort 19/10 có D30 hôm nay 18/11 chưa hết ngày, bị loại khỏi mẫu số.
- Neo vào ngày có chơi đầu tiên trong toàn lịch sử. Chơi = first_input hoặc hoc_hanh_start; quay lại đúng ngày VN D0+30, không phải quay lại bất kỳ ngày nào trong 30 ngày. Đối chiếu first_input-only cho kết quả D30 giống hệt.
- App là visitor có browser=native trong sự kiện lõi; web là phần còn lại. Áp research_flags.is_test và danh mục QA private: 209 định danh, loại 116 visitor hiện diện xuyên lịch sử.
- Đơn vị visitor/thiết bị, không phải người. Không nối web→app, reset ID hoặc mọi lần đổi browser/domain. Không có mặt đúng D30 không chứng minh đã bỏ vĩnh viễn. Có thể còn máy thử/TestFlight chưa gắn cờ.

## Cùng một nhóm 3.104 thiết bị

| Mốc | Quay lại / đủ cửa sổ | Tỷ lệ |
|---|---:|---:|
| D1 | 326/3104 | 10.50% |
| D7 | 69/3104 | 2.22% |
| D10 | 35/3104 | 1.13% |
| D30 | 12/3104 | 0.39% |

Không so trực tiếp D30 này với D10 web 0,73% vừa báo: D10 gộp có 12.730 thiết bị đến hết 07/11, khác nhóm D30 chỉ đến hết 18/10.

Cohort 14/10 chiếm 2.392/3.104 thiết bị (~77%), D30 riêng 9/2.392=0,376%; do đó số gộp bị chi phối mạnh bởi đợt này. Các thay đổi tháng 11 không có đủ cohort mới để đo D30 tác động của chúng; kết quả không phải một thử nghiệm nhân quả.

## Tái tính

`python3 -I outputs/web-d30-2026-11-18/analyze.py` từ hub → [aggregate.json](aggregate.json). Một lượt streaming research_events, kiểm cutoff occurred/received, schema manifest và tử số/mẫu số theo từng cohort. Check tổng cohort, ngày D30 đã hoàn tất đều PASS. Chỉ xuất aggregate, không ID/raw dữ liệu. Không sửa game, dữ liệu nguồn, commit, push hoặc deploy.

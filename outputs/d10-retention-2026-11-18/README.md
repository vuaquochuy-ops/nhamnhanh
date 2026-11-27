# D10 — snapshot có sẵn 18/11/2026

Theo yêu cầu Huy dùng dữ liệu cập nhật gần nhất đã hoàn tất, không kéo hay xuất snapshot mới. Nguồn `work/analytics/latest.sqlite` đọc mode=ro: snapshot **18/11 16:19:16.376 VN**, nhận cuối **16:15:36.496 VN**, missing rỗng.

D10 = thiết bị quay lại chơi **đúng ngày lịch VN thứ 10 sau ngày chơi đầu tiên** trong toàn lịch sử; chơi là first_input hoặc hoc_hanh_start như DAU vừa báo. Không phải quay lại bất kỳ lúc nào trong 10 ngày. Chỉ lấy cohort có ngày D10 đã kết thúc: D0 đến hết **07/11**, ngày quay lại đến hết 17/11. Cohort 08/11 có D10 hôm nay chưa được đưa vào mẫu số.

| Phạm vi cohort | App | Web |
|---|---:|---:|
| Toàn lịch sử đủ cửa sổ | **13/163 = 7,98%** | **93/12.730 = 0,73%** |
| Bắt đầu 01–07/11 | **13/146 = 8,90%** | **29/5.791 = 0,50%** |

Riêng app cohort **07/11: 12/135 = 8,89%**, là cohort lớn nhất đã đủ D10. 17 visitor app trong cohort trước tháng 11 được tách rõ trong aggregate; chưa chứng minh tất cả đều là bản public/người chơi thật.

Đợt app đông 14–15/11 **chưa có D10 hoàn chỉnh**: cohort 14/11 quay lại D10 vào 24/11, chỉ đủ ngày từ **25/11 00:00 VN**; cohort 15/11 từ **26/11 00:00 VN**. Không gọi D10 mẫu nhỏ hiện tại là retention của đợt tăng 14–15/11, hoặc trực tiếp so với D7 gộp có mẫu cohort khác.

Áp research_flags.is_test và danh mục QA private: 209 định danh, loại 116 visitor hiện diện xuyên toàn lịch sử. Đơn vị visitor/thiết bị, không phải người duy nhất. App/web phân theo browser=native trong sự kiện lõi; 0 visitor lẫn hai browser có khai báo. Có thể còn nội bộ/TestFlight chưa gắn cờ, thiếu browser lịch sử hoặc đổi/reset ID. Không nối người giữa web/app. Sự kiện chưa nhận trước cutoff không được quan sát.

Đối chiếu định nghĩa first_input-only cũ: các số D10 trên không đổi khi thêm hoc_hanh_start. Check tử số/mẫu số, tổng từng cohort và ngày đích đã hoàn tất đều PASS. Không sửa dữ liệu/game, commit, push hoặc deploy.

Tái tính: `python3 -I outputs/d10-retention-2026-11-18/analyze.py` từ hub → [aggregate.json](aggregate.json), chỉ số tổng hợp. Hub main 6e4ff540; giữ thay đổi đang có của chat khác.

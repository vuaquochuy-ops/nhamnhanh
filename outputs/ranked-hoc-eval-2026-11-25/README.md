# Đánh giá Đấu hạng và Học Hành (snapshot đã có, không kéo mới)

Snapshot **23/11/2026 23:45:20 VN**, nhận cuối **23:40:02 VN**. Cửa sổ **17/11 00:00 → 23/11 23:45 VN** (cả hai chế độ lên production 17/11 05:08 VN, tracking đầy đủ từ 17/11 06:17). Đơn vị: **thiết bị/visitor** (không phải người). Đã lọc cờ test + qa-test-identities + visitor gắn tài khoản QA (113 visitor). Chỉ số tổng hợp, không có bản ghi người chơi.

Mã: `extract.py` (tách sự kiện `ranked_*`/`hoc_hanh_*`), `profile.py` (hồ sơ thiết bị, chỉ ở scratch), `analyze.py`, `analyze2.py`. Kết quả: `results.json`, `results2.json`.

Thiết bị chơi trong cửa sổ: **3.859** (app 2.191, web 1.668); mỗi ngày 1.654 (17/11) giảm còn ~685 (22–23/11).

## Đấu hạng
- Phễu thiết bị: xem sảnh 830 → bấm Tìm trận 447 → vào hàng chờ 422 → xong ≥1 trận 360. Chạm tới ≈ 11% thiết bị chơi (app 5,5%, web 17,9%).
- 3.250 lượt kết thúc trận; **91% gặp Máy** (2.956), 9% người thật (294 lượt ≈ 147 trận). Người thật hiếm: 20–66 lượt/ngày.
- Trận/thiết bị (xong): trung vị 4, trung bình 8,2; 94 thiết bị 1 trận, 97 thiết bị ≥10 trận; 10% thiết bị nặng nhất = 45% số trận.
- Sau mỗi kết quả, 71% bấm "Tìm trận tiếp"; thách lại 5,6%; vào Luyện 2,6%.
- Thắng Máy 64,9% (1.876/2.892). Mục tiêu thiết kế 45–55% khi cùng điểm; số này chưa tách theo chênh điểm nên chưa kết luận Máy dễ.
- Hủy hàng chờ 9,9% (357/3.623), trung vị chờ lúc hủy 19,4 s; 8,8% trận kết thúc do mất kết nối; 113 lần rời trận (tính thua).
- Trận trung vị 98,9 s. 651 lượt lên bậc / 3.188 kết quả.
- Quay lại Đấu hạng sau ngày đầu: D1 24,9% (83/334), D3 9,2% (20/217). D7 chưa đo được (cửa sổ 7 ngày).
- Mỗi ngày ~76–97 thiết bị vào hàng chờ, gần như phẳng.

## Học Hành
- Phễu thiết bị: mở từ Home 875 → bắt đầu chơi 637 → xong ≥1 lượt 632 → qua ≥1 màn 608. Chạm tới 16,5% thiết bị chơi (app 14,3%, web 19,4%); thiết bị mới 14,8%. Tỷ lệ/ngày tăng từ 6% (17/11) lên ~18–21% (20–23/11).
- 18.654 lượt kết thúc (kể cả bỏ/chơi lại), gần bằng Nước Rút (19.488) trong cùng cửa sổ dù chỉ 16% thiết bị.
- Lượt/thiết bị: trung vị 11, trung bình 29,5; 190 thiết bị ≥25 lượt.
- Kết quả theo lượt: qua 50,2% (9.357), chơi lại giữa chừng 26,9%, bỏ 13,2%, trượt 7,2%, ẩn 2,5%. Qua theo loại: Thành thạo 72,3%, Tốc độ 41,6%, kiểm tra giữa kỳ 36,4%, cuối kỳ 33,1%.
- Qua ngay lần 1: 73,2%. Sau lần đầu trượt, 89,5% cuối cùng cũng qua màn đó (1.777/1.985).
- Màn xa nhất đã qua: trung vị 4; 311/632 thiết bị dừng ở màn ≤5; 225 thiết bị qua ≥10 màn; 98 qua ≥21. Xa nhất tới màn 257/346.
- Nghẽn rõ: **màn 4** (Tốc độ Bảng nhân 2–3, 1,6 s/câu) qua 26,7%/lượt, 5,2 lượt/thiết bị, 88 thiết bị dừng cuối cùng ở đó. **Màn 7** (kiểm tra giữa kỳ Lớp 1) qua 37,8%/lượt.
- Giấy khen: 463 lượt hiện, 21 bấm đăng nhập. Lưu điểm lỗi 2,1% (406/19.176). Xem cách làm: 97 thiết bị.
- Quay lại Học Hành sau ngày đầu: D1 24,9% (121/485), D3 5,4% (14/258). 466/637 thiết bị chỉ chơi 1 ngày.

## Ảnh hưởng tới quay lại (quan sát, không phải thí nghiệm)
Tỷ lệ chơi lại ngày kế tiếp, tính theo (thiết bị, ngày) 17–22/11; nhóm "đã dùng tính năng đó trong ngày" so nhóm không dùng.

| Nhóm | Đã dùng | Không dùng |
|---|---|---|
| Thiết bị mới, Học Hành, tất cả | 42,9% (67/156) | 20,0% (262/1.310) |
| — app / web | 57,4% / 31,8% | 36,1% / 11,2% |
| Thiết bị cũ, Học Hành | 45,9% (278/606) | 41,5% |
| Thiết bị mới, Đấu hạng | 26,9% (39/145) | 22,0% |
| Thiết bị cũ, Đấu hạng | 54,0% (210/389) | 41,0% |

Giới hạn: người chơi nhiều thì dễ cả dùng tính năng lẫn quay lại (chọn lọc); chưa có nhóm đối chứng ngẫu nhiên; D7 chưa đo được; nhóm mới dùng Đấu hạng chỉ 145 mẫu (khoảng tin cậy 20–35%).

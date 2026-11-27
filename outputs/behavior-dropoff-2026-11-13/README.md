# Hành vi chơi, bỏ và tiếp tục (Draft) · 13/11/2026

**Snapshot mới:** 13/11 14:40:51 VN, nhận cuối 14:40:49 (ZIP Huy xuất tay `work/analytics/nham-nhanh-analytics-2026-11-13-144051.zip`; manifest complete, SHA256 mọi chunk research_events/flags khớp, đủ 3.205.805 dòng research_events). Bản trước (11/11 14:13:51) chỉ còn `results-2026-11-11-old.json` để đối chiếu; kết luận không đổi.

- Mã: `analyze.py` (đọc SQLite có research_events + research_flags; bản lọc dựng từ ZIP vì ổ chỉ còn ~9 GB, không dựng lại SQLite đầy đủ). Số tổng hợp: `results.json` (không có ID).
- Phạm vi: người có first_input đầu tiên từ 14/10, loại research_flags + qa-test-identities (53 định danh). Đơn vị visitor (≠ người). Web 13.041, native 330 (native lẫn TestFlight/nội bộ, đọc riêng).
- D1/D7 theo ngày VN, chỉ cohort đã hết ngày. Tương quan, không phải nhân quả.
- Giới hạn: `quit` có thể là bấm chơi lại giữa ván, không chắc bỏ game; "không thao tác ở màn kết quả" = không có `result_action`, chưa chắc đã rời app.

## Số chính (web)

| Chỉ số | Giá trị |
| --- | --- |
| D1 / D7 | 8,6% (n=12.978) / 1,6% (n=12.457) |
| Ngày đầu: ≥1 / ≥2 / ≥3 / ≥5 / ≥10 ván xong | 83,3% / 55,9% / 40,3% / 23,7% / 9,5% |
| Chưa xong ván nào ngày đầu | 16,7% (2.175), D1 2,6% |
| D1 theo số ván ngày đầu 0/1/2/3/4/5/6+ | 2,6 / 3,7 / 5,9 / 8,7 / 9,2 / 8,6 / 22,8% |
| Chơi tiếp trong 30 phút sau ván 1 / 2 / 3 / 5 / 8 | 76 / 78 / 80 / 84 / 87% |
| Sau ván 1: bấm Chơi lại (n=4.670) → chơi tiếp | 97% |
| Sau ván 1: không bấm gì (n=3.477 = 32%) → chơi tiếp | 34% |
| Cohort ≥14 ngày, vòng đời: chỉ 1 ngày / 1–2 / 3–6 / 7–13 / 14+ | 82,7 / 6,4 / 4,3 / 3,6 / 3,0% |
| D1 theo ván đầu: Nước Rút / Cháy Não / Zen / 1v1 / Nhóm | 6,8 / 15,4 / 15,2 / 10,0 / 6,6% |
| D1 theo giờ vào lần đầu 00–04 … 20–24 | 4,2 / 6,3 / 7,4 / 7,8 / 8,9 / 13,5% |
| Thoát giữa ván 1 (Nước Rút) | 1.799 ván; trung vị 18 s, 45% trước 15 s |
| Thoát <10 s ván 1 → vẫn chơi ván 2 cùng ngày | 97% (đa số là chơi lại) |

## Native (n=330, tạm)
D1 40,5% (n=301); D7 chưa đủ cohort. 57% có ≥2 ngày. D1 60,2% khi ≥6 ván ngày đầu. Vào 16–24h D1 ~50%.

## Nhóm không xong ván nào ngày đầu (2.175 visitor web) — vì sao?

Mã: `zero-finish-code/` (dựng từ ZIP; đối chứng = 3.000 visitor ngẫu nhiên có xong ≥1 ván; chỉ snapshot 13/11 14:40:51).

- **Họ không bỏ ngay.** 87% đã trả lời ≥1 câu; chỉ 2,4% rời trong 30 giây đầu mà chưa trả lời. Phiên ngày đầu trung vị 66 giây. 58% đã đúng ≥10 câu ở ván tiến xa nhất.
- **Nước Rút = 20 câu đúng** (không phải 60 giây), nên bỏ giữa chừng nghĩa là chưa tới câu 20. 84% nhóm này bắt đầu bằng Nước Rút. Điểm dừng rải đều: 0 câu 11%, 1–4 câu 18%, 5–9 21%, 10–14 27%, 15–17 15%, 18–19 9% (ván có quit/rời trang, n=887). Không có một "bức tường" ở câu nào.
- **Rời ngay sau khi trả lời SAI:** câu log cuối trước khi rời là sai ở 52% ván không finish (n=2.548), trong khi tỉ lệ sai chung ~18%. Người này cũng sai nhiều gần gấp đôi (17,7% so với 9,2%) và chậm hơn (3,6 so với 2,7 giây/câu đúng).
- **Dạng câu hay gặp ở nhóm này:** M1 và C1 sai 23% so với 11–12% ở nhóm đối chứng; S2 sai 12% so với 5%; M4 (bảng ×11) đứng cuối 4,6% so với 1,6% mức xuất hiện.
- **Không phải lỗi kỹ thuật rõ ràng:** client_error 4,1% (đối chứng 6,8%); không thấy cụm theo trình duyệt (in-app 12% nhóm này; Threads 197, Facebook 53, Zalo 19). 19% có activeMs ≥58 giây nhưng đây là ván Nước Rút dài chưa tới câu 20.
- 35% bắt đầu ≥2 ván nhưng vẫn không xong ván nào: nhiều người bấm chơi lại vì sai.
- **Giới hạn:** log câu hỏi gửi theo lô nên câu cuối có thể thiếu; 933/1.823 ván Nước Rút chỉ có heartbeat (tiến độ chặn dưới). Tương quan, chưa chứng minh nhân quả. Người sai nhiều có thể vốn yếu hơn, không chỉ do trải nghiệm.

# Kế hoạch giữ chân (retention) · 13/11/2026 · Draft, chưa Huy duyệt

Nguồn: snapshot **13/11/2026 14:40:51 VN** (event nhận cuối 14:40:49), chỉ đọc, loại 52 định danh QA/test. Đơn vị: **visitor** (không phải người; riêng phần in-app→Safari/Chrome đã nối hai visitor thành một bằng bảng `escape_redemptions`). Cohort = ngày VN của `first_input` đầu tiên, **04–11/11** (nhãn `inApp` chỉ có từ 03/11; D1 cần đủ cửa sổ). Mã: `analyze_retention.py`, `analyze_merged.py`; số tổng hợp `aggregate_retention.json`, `aggregate_merged.json` (không có ID). Tất cả là tương quan, trừ khi ghi khác.

## Tóm tắt (3 điều Huy cần biết)
1. **"Nhãn `other` D1 2,2%" chủ yếu là số cũ của đợt bùng Threads 01–03/11**, trước khi có nhãn in-app. Từ 04/11, `other` gần như biến mất (4 người), vì đã tách ra: Facebook D1 7,9%, Zalo 11,2%, Threads 6,1% (chỉ 33 người), so với Chrome 13,0%, Safari 12,6%. Cohort 01–03/11: `other` 1,2% (n=1.205), Threads 4,6% (n=940).
2. **Web không rò ở ván đầu mà rò ở "quay lại".** Chrome+Safari: 74% xong ván đầu, 74% xong ≥2 ván ngày đầu, nhưng D1 chỉ 12–15%. Native cùng độ sâu (69% xong ≥2 ván) lại D1 42%; PWA (icon màn hình chính) 43,9% (n=57, tự chọn). Khác biệt lớn nhất là **chi phí quay lại** (có icon/app hay phải tìm lại link).
3. **Giả định "native bỏ ván đầu" cần sửa:** 60,8% là tỷ lệ ván xong trên mọi ván. Ván *đầu* xong 56,7%, nhưng 91/122 ván đầu chưa xong (75%) được chơi lại trong 5 phút, và người không xong ván nào ngày đầu vẫn D1 34%. Đây không phải chỗ rò chính. Rủi ro thật của native là D7/D30 (chưa đủ cửa sổ).

**Cảnh báo mục tiêu:** sửa hết in-app lên mức Chrome chỉ nâng D1 web khoảng **+1,4 điểm** (in-app = 32% người mới web, D1 ~8,5% → ~12,8%). D1 web 30% không đạt được bằng chỉnh ván đầu; cần đường kéo người sang app/icon.

## Chẩn đoán chi tiết

### A. Web theo môi trường (cohort 04–11/11, D1 sau gộp handoff)
| Nhóm | n | D1 | Ván đầu xong |
|---|---|---|---|
| Chrome | 385 | 13,0% | 75% |
| Safari | 285 | 12,6% | 75% |
| In-app Facebook | 190 | 7,9% | 77% |
| In-app Zalo | 125 | 11,2% | 76% |
| In-app Threads | 33 | 6,1% | 54% (n nhỏ) |
| Edge | 67 | 6,0% | 64% |
| PWA (icon) | 57 | 43,9% | 68% |
| Native | 282 | 42,2% (D3 27,8%) | 57% |
- `automatic` (vào thẳng chế độ từ link) D1 7,6% vs `manual` 12,7%; nhưng trong cùng nhóm Chrome/Safari không khác (14,0/11,8 so 12,0/12,3). Phần chênh nằm ở in-app (automatic 0–5%, n nhỏ): `automatic` chủ yếu là dấu hiệu nguồn, không phải nguyên nhân.
- Ván đầu Cháy Não D1 20,9% vs Nước Rút 10,1% vs Nhóm 4,9% (tự chọn/theo link; xem thử nghiệm T3).
- Tỷ lệ từ lúc vào trang đến có `first_input`: Chrome 52%, Safari 46%, Facebook 41%, Zalo 65%. Nhiều người vào rồi không chạm (chưa tách được bot/xem trước link).

### B. Chuyển từ in-app sang Safari/Chrome (đã production từ 03/11)
- 661 người in-app tới trong 04–11/11; **83 người (12,6%) sang được trình duyệt đầy đủ**. Bảng hướng dẫn hiện cho ~19%; tạo link 268 người nhưng hoàn tất 83; `handoff_failed` 43 người.
- D1 người đã sang 10,5% (4/38) vs ở lại 7,3% (11/151): mẫu quá nhỏ để kết luận, và dù đúng cũng chỉ ngang Chrome (~12,8%). **Trần lợi ích thấp** (+1,4 điểm web) → không đầu tư thêm lớn vào bước này; chỉ sửa lỗi rẻ.
- Link App Store từ popup tải app: 22 lần hiện → 9 lượt mở App Store (11–13/11, nhỏ). Đây là đường "sang D1 ~42%" mạnh hơn sang Safari, đáng đo kỹ.

### C. Native (n=282, cohort 04–11/11)
- Ván đầu: 257/282 là Nước Rút. Chưa xong 122 (43%): lý do `navigation` 76, `background` 27, `restart` 15; 60 ván thoát khi **0 câu đúng**. 91/122 bắt đầu ván khác trong 5 phút.
- D1 theo số ván xong ngày đầu: 0 ván 34,2% (n=38), 1 ván 28,6% (n=49), ≥2 ván 47,2% (n=195). Điểm yếu nhỏ: nhóm xong đúng 1 ván.
- D1 theo ngày ổn định 39–43% (cohort 07/11, n=135). D7 của cohort này đo được từ 14/11; D30 từ 07/12.
- Giới hạn: native lẫn tester/TestFlight, người tự cài (đã có động lực).

### D. Người được mời (web, 04–11/11)
| | Nhóm | 1v1 |
|---|---|---|
| Người tới link | 402 | 356 |
| Vào được phòng | 227 (56%) | 196 (55%) |
| Có `first_input` | 209 | 186 |
| Ván đầu xong | 90% | 85% |
| D1 tổng | 5,8% | 14,2% |
| D1 nếu **chỉ** chơi đa người ngày đầu | 3,8% (n=157) | 7,8% (n=115) |
| D1 nếu có chơi solo (Nước Rút/Cháy Não/Zen) | 18,5% (n=27) | 29,6% (n=54) |
- Họ **bỏ ở hai chỗ**: (1) trước ván: 1v1 có 63 visitor gặp `invite_join_failed`: `not_found` (phòng đã mất) 110 lượt, `full` 58, `same_owner` 27 (chủ phòng tự mở link), `expired` 25; (2) sau ván: 83% người mời nhóm chỉ chơi đa người, D1 3,8%. Không phải bỏ giữa ván đầu.
- Nhóm solo cao hơn có thể chỉ vì họ vốn thích game; cần thử.
- Nửa số người được mời (46–48%) đang ở in-app.

## Giả thuyết xếp hạng
| # | Giả thuyết | Bằng chứng | Độ chắc | Trần tác động |
|---|---|---|---|---|
| H1 | Web mất người vì **chi phí quay lại** (không icon/app), không phải vì ván đầu | Cùng độ sâu: web 15% vs native 47%/PWA 44% | Trung bình (tự chọn) | Lớn, nhưng chỉ phần chuyển được sang app/icon |
| H2 | Người mời qua phòng nhóm không có lý do quay lại sau ván (chỉ chơi đa người) | 3,8% vs 18,5% | Thấp-TB (tự chọn) | TB (182 người mời/tuần) |
| H3 | Link phòng 1v1 hỏng (phòng mất/đầy) làm mất người mời | 94/356 gặp lỗi | Cao (đo trực tiếp) | Nhỏ-TB |
| H4 | In-app thua Chrome vì không có đường về (không icon, escape chỉ 12,6%) | 7,9–11 vs 12,8 | TB | **+1,4 điểm** web, thấp |
| H5 | Ván đầu Cháy Não giữ chân tốt hơn Nước Rút | 20,9 vs 10,1 | Thấp (tự chọn) | Chưa rõ |
| H6 | Native rò ở ván đầu | Bác bỏ: 75% chơi lại, D1 34% khi 0 ván xong | Cao | Không đáng làm |

## Thử nghiệm ưu tiên (đo, ngưỡng, cỡ mẫu)
Lưu lượng web mới ~80–150/ngày → chỉ phát hiện được chênh lớn. Với D1 nền 12%: chênh +8 điểm cần ~325 người/nhánh (~8 ngày); +4 điểm cần ~1.200/nhánh (~30 ngày, quá chậm). Vì vậy thử nghiệm dùng chỉ số trung gian (nhấn/mở) và chỉ chạy A/B khi kỳ vọng ≥ +8 điểm.

**T0 (không cần code, Claude làm tiếp được): bảng phễu popup tải app/icon** theo ngày sau bản 10/11: đủ điều kiện → hiện → để sau → mở App Store/thêm icon, tách iPhone Safari/in-app/Android. Đây quyết định T1.

**T1. "Đường về" sau khoảnh khắc thắng (Draft, cần Huy duyệt ngưỡng hiện).** Gom thành một lời mời về app/icon, hiện **một lần mỗi ngày** sau ván thứ 2 xong hoặc sau khi phá kỷ lục (thay vì rải theo từng popup riêng); giữ component popup đã duyệt, không thêm giao diện mới. Cần đo: tỷ lệ hiện, mở App Store/thêm icon, và D1 nhóm cài (ghép được qua PWA `standalone_first_open`; native không nối được visitor nên đo bằng số native mới/ngày). **Thành công:** mở App Store ≥ 25% số lượt hiện (hiện tại 41% trên 22 lượt) và số native mới/ngày tăng ≥ +10 so với 43/ngày hiện tại sau 7 ngày. Ngưỡng này là Draft, không lấy từ chế độ khác.

**T2. Sửa lỗi phòng 1v1 rẻ (H3).** Phân loại và xử lý `not_found` (phòng mất, nhất là sau deploy làm mất phòng RAM), `same_owner` (tự mở link của mình: đưa về phòng của mình, không báo lỗi), `full`/`expired` (cho "tạo phòng mới đấu với người mời"/chơi solo thay vì màn lỗi). **Thành công:** tỉ lệ `invite_join_failed` trên người tới link 1v1 giảm từ 26% xuống ≤12% và người tới link có `first_input` tăng từ 52% lên ≥ 62%.

**T3. Sau ván nhóm/1v1 của người được mời: gợi ý chơi solo ngay (H2, A/B).** Ở kết quả ván đa người đầu tiên của người mới vào qua link mời, thêm một nút "Thử Nước Rút một mình" (dùng nút hiện có). A/B 50/50 theo visitor (có thể bắt đầu bằng cả hai loại mời ~30 người mới/ngày nên chờ ~3 tuần; chấp nhận đọc theo tỷ lệ bấm và số ván solo trước, D1 sau). **Thành công:** ≥ 30% bấm; chơi solo ngày đầu từ 17%/32% (nhóm/1v1) lên ≥ 40%; D1 là chỉ số theo dõi, không phải điều kiện dừng.

**T4. Đo tự nhiên Cháy Não-đầu-tiên (H5) bằng link Threads.** Bản `/r/<mã>` đích Cháy Não (staging xong, production chờ Huy) dùng được như phép thử: tạo hai link Threads song song, một đích Cháy Não, một đích Nước Rút, chia đều bài đăng/giờ. Không cần code mới. **Thành công:** D1 nhánh Cháy Não ≥ +6 điểm (mẫu ≥ ~600/nhánh, nhiều tuần hoặc gộp nhiều bài) và ván đầu xong không giảm.

**Không làm lúc này:** chỉnh ván đầu native; đầu tư thêm lớn cho bước escape Safari/Chrome (trần +1,4 điểm); thêm popup mới ngoài T1.

## Đo thế nào (phiên bản đo lặp lại)
- Chạy lại `analyze_retention.py` + `analyze_merged.py` trên snapshot mới (nhớ mốc giờ VN); D7 native từ 14/11, cohort lớn nhất ~19/11.
- Bắt buộc ghi trường mới cho Codex (xem PROMPT): `invite_join_failed` kèm kết quả xử lý, sự kiện mở popup gom, nhánh A/B T3.
- Native không nối visitor với web, nên "đã sang native" chỉ đo qua lượng native mới/ngày và lượt mở App Store; ghi rõ giới hạn khi báo cáo.

## Giới hạn
Visitor ≠ người; D1 = có `first_input` đúng ngày kế; cohort in-app Threads sau 04/11 chỉ 33 người (số rất nhẹ); 01–03/11 nhãn `other` không tách được; tương quan/tự chọn ở H1, H2, H5; chưa kéo snapshot mới hơn 14:40:51; không xem log Railway; chưa thử máy thật.

## Cần Huy quyết
1. Duyệt T0 (tôi làm) + T1, T2 giao Codex (PROMPT bên dưới); T3 giao sau T1/T2.
2. T4: Huy đồng ý chia link Threads theo đích để đo, và thời điểm đẩy production (gom một lần/ngày, giờ ít người).
3. Có chấp nhận hạ kỳ vọng D1 web (mục tiêu 30% chưa khả thi bằng giao diện; xem giải thích ở trên) khi sửa kế hoạch tăng trưởng.

PROMPT cho Codex: [PROMPT_T1_T2.md](PROMPT_T1_T2.md).

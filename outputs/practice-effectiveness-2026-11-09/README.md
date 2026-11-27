# Hiệu quả thư viện luyện tập · 09/11/2026 (Draft)

- **Dữ liệu:** snapshot đã kéo gần nhất, không kéo mới theo yêu cầu Huy. `snapshotAt` 09/11/2026 13:34:39 VN, `lastReceivedAt` 13:34:37 VN.
- **Cửa sổ:** từ lúc thư viện luyện mới lên production (27/10 17:06 VN, `51577a9`, schema `practice-library-measure-v1`) tới mốc snapshot. Không có dữ liệu luyện mới trước mốc này, nên không tự điền.
- **Đơn vị:** visitor (thiết bị/browser). Một thiết bị không phải là một tài khoản hay một người. Đã loại 27 ID test (3 ID trong `research_flags` và các ID trong file QA nội bộ). Không có cờ không có nghĩa là chắc chắn người thật.
- **Mã tái tính:** [analyze.py](analyze.py) đọc read-only. Số tổng hợp: [aggregates.json](aggregates.json).

## Tóm tắt dễ hiểu

1. **Ít người dùng:** 7.774 thiết bị chơi xong ít nhất một ván. 1.284 thiết bị mở luyện tập (16,5%). Chỉ 606 thiết bị thật sự trả lời câu luyện (7,8%). Tỷ lệ này nhích từ 5,9% (tuần 27/10–02/11) lên 7,0% (tuần 03/11–09/11).
2. **Rơi nhiều nhất ở màn đầu:** 1.284 mở nhưng chỉ 701 chọn một bài (mất khoảng 45%). Trong các lượt mở mà không chọn bài, 549 lượt thoát ngay ở màn hub, 111 lượt thoát ở catalog, 61 lượt thoát khi đang tải.
3. **Dùng ngắn và ít quay lại:** mỗi thiết bị có luyện chỉ luyện tích cực trung vị 3,4 phút (P75 7,9 phút). 524/606 thiết bị chỉ luyện đúng một ngày.
4. **Bên trong luyện thì có học:** bài thi khó, mới qua 729/2.954 lượt thi có kết quả (25%), lần thi đầu qua 37,8%. Nhưng với 380 trường hợp trượt lần đầu rồi thi lại, 70% làm đúng-đủ-nhanh nhiều hơn (trung vị 70% lên 80% số câu đạt) và 68% cuối cùng qua.
5. **Chưa chứng minh được giúp chơi game nhanh hơn:** chỉ 72 thiết bị đủ điều kiện so sánh. Ván Nước Rút sau khi luyện nhanh hơn mức thường của chính họ 6,6%, nhưng ván không luyện cũng nhanh hơn 5,2%. Khi ghép với nhóm tương đương, nhóm có luyện chỉ nhanh hơn 1,4% (56% thiết bị tốt hơn). Mẫu quá nhỏ và nhiễu, không kết luận được.
6. **Người luyện quay lại nhiều hơn rõ, nhưng chưa phải do luyện:** với thiết bị mới, có luyện ngay ngày đầu thì tỷ lệ quay lại hôm sau (D1) cao hơn ở mọi mức chơi. Đây là tương quan: người chịu luyện vốn là người hăng hơn.

| Số ván ngày đầu | D1 có luyện | D1 không luyện |
|---|---|---|
| 1 ván | 21,6% (11/51) | 6,3% (152/2.396) |
| 2–3 ván | 32,5% (25/77) | 10,3% (220/2.145) |
| 4–9 ván | 29,7% (33/111) | 16,3% (262/1.603) |
| 10+ ván | 50,8% (60/118) | 33,3% (235/706) |

D1 tính theo ngày VN: ngày đầu từ 27/10 tới 07/11, ngày quay lại đã trọn tới hết 08/11. Quay lại = có visit/start/finish/nhập số.

## Chi tiết

**Phễu (thiết bị):** thấy lối vào 7.717 → mở 1.284 (menu 914, kết quả 508) → chọn bài 701 → nhập số 591 (client) / trả lời được server nhận 606 → qua ít nhất một bài thi 182. Lối vào gần như ai cũng thấy, nên đây không phải chỉ số mở luyện có ý nghĩa.

**Lượt phía server:** học 994 lượt bắt đầu, 915 xong. Tập 1.310 lượt, 1.030 xong. Thi 3.548 lượt: 2.954 có kết quả, trong đó 729 qua, 827 dừng sớm. Câu thi: 35.479 đạt, 6.721 chậm, 5.365 sai.

**Bài thi khó nhất trong nhóm nhiều lượt** (qua/có kết quả): P2-75 1/81, X3 6/117, M4a 5/52, C4 37/309, M4 23/171, C3 51/347. Dễ hơn: C2 93/195, C5 35/77, C1 173/495. Đây là quan sát. Không dùng để đổi ngưỡng P2/C8 hay áp sang dạng khác.

**Cách so với game (Nước Rút):** lấy hai ván Nước Rút liên tiếp cùng bậc, cách nhau ≤24 giờ, và có ít nhất 3 ván trước đó cùng bậc để làm mức thường. Nhóm luyện có ≥5 câu luyện giữa hai ván. Nhóm đối chứng không có câu luyện nào. Ghép theo bậc và theo việc ván nguồn tệ hay tốt so với mức thường. Gộp mỗi thiết bị một giá trị trung vị. Giới hạn: nhóm đối chứng thường chơi lại ngay (trung vị 1,4 phút), còn nhóm luyện cách 50 phút. Nhóm luyện cũng ít. Đây là quan sát, không phải nhân quả.

## Giới hạn

- Thiết bị ≠ người. Một thiết bị có thể dùng cả web lẫn app. Guest đăng nhập về sau không được gộp hồi tố.
- Chưa có kết quả không có nghĩa là bỏ cuộc. Lượt thi có kết quả trong kỳ có thể bắt đầu trước kỳ.
- Không có nhóm đối chứng ngẫu nhiên. Muốn biết luyện có làm chơi tốt hơn hoặc giữ chân tốt hơn hay không, cần A/B, ví dụ bật/tắt CTA luyện ở màn kết quả.
- Chỉ đo Nước Rút. Cháy Não/Leo Tháp chưa đo phần chuyển sang game.

## Đào thêm (cùng snapshot, theo lượt mở)

- Tỷ lệ mở → chọn bài theo nguồn: từ menu 51% (717/1.402 lượt), từ màn kết quả 54% (324/601). Người đến từ kết quả cũng rơi gần một nửa.
- 968 lượt mở mà không chọn bài: trung vị chỉ ở lại 6,2 giây (P75 15,4 giây). 371 lượt trong số này không có sự kiện hiện thẻ nào. Chưa rõ đây là thẻ chưa kịp hiện hay thiếu log, cần kiểm tra.
- Lỗi tải ít: 35/6.801 lần tải thư viện bị lỗi.
- Ở hub, 694/1.069 lần chọn là thẻ gợi ý đầu tiên (vị trí 0). Thẻ đầu tiên là cửa chính.
- Thi trượt chủ yếu vì chậm, không phải vì sai: 6.721 câu chậm so với 5.365 câu sai. Lượt thi có kết quả: 729 qua, 1.399 trượt, 827 dừng giữa chừng.
- Vào thi thẳng không kém hơn: thi thẳng qua 31%, thi sau khi học/tập cùng dạng qua 22,5%. Có thể do người tự tin thì vào thi thẳng, nên không có căn cứ để bắt học trước khi thi.

## Gợi ý (Draft, chưa phải quyết định)

1. Ưu tiên sửa đoạn mở → chọn bài: hub đang làm mất gần một nửa số người đã chủ động mở.
2. Xem lại độ khó/ngưỡng của các bài thi rất ít người qua (P2-75, X3, M4a) theo tài liệu sản phẩm, không áp benchmark chung.
3. Nếu cần chứng minh hiệu quả: chạy A/B CTA luyện ở màn kết quả, đo D1 và ván Nước Rút kế tiếp.

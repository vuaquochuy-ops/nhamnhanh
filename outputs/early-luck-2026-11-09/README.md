# Thí nghiệm tự nhiên: câu hỏi đầu ván may hay xui có làm người chơi quay lại khác nhau không? · snapshot 09/11/2026 13:34:39 VN

Trạng thái: **phân tích, Draft.** Không đổi code, cờ test hay production. Mã: [luck.py](luck.py), dùng lại phần dựng câu của [cohorts.py](../first-game-moment-2026-11-06/cohorts.py). Số: [luck.json](luck.json). Không có ID.

## Câu hỏi

Phân tích nhóm thắng ([retention-winners](../retention-winners-2026-11-09/README.md)) chỉ ra các hành vi đi kèm việc quay lại. Nhưng phần lớn là dấu hiệu của người đã thích game, không phải nguyên nhân.

Câu hỏi ở đây: **khởi đầu khó chịu (câu đầu khó, sai sớm, nghĩ lâu) có làm người chơi bỏ đi không?**

Muốn trả lời đúng cần một chỗ mà độ khó do **may rủi** quyết định, không do trình độ người chơi.

## Căn cứ: game rút câu thế nào

Đọc trên `origin/main` 9cef9f3, các file `src/engine/run.ts`, `questions.ts`, `skills.ts`, `progression.ts`:

- **Độ khó tự điều chỉnh:** đúng thì thang tăng, sai thì giảm. Vì vậy mức khó chung phụ thuộc trình độ, **không** dùng được.
- **Ở mỗi mức**, dạng câu được rút ngẫu nhiên có trọng số (`pickPacedSkill`), con số cũng ngẫu nhiên (seed ngẫu nhiên). Nhóm dạng câu được rút phụ thuộc vào mức thang, dạng câu trước, và câu trước đúng hay sai.
- **Cách đo may rủi:** so độ khó của dạng câu nhận được với độ khó trung bình của những người cùng (chế độ, vị trí câu, mức, dạng trước, đúng/sai câu trước). Cộng qua 1, 3, 5, 10 câu đầu.
- **Hai cách đo độ khó của một dạng câu:** (a) tỷ lệ sai chung; (b) trung vị thời gian làm đúng.

**Mẫu:** ván đầu tiên, trình duyệt thường, Nước Rút + Cháy Não, từ 14/10. Có 5.552 ván dựng đủ câu: 4.152 Nước Rút, 1.400 Cháy Não.

**Không có trong mẫu:** 2.474 ván đầu không trả lời câu nào (2.167 Nước Rút, 307 Cháy Não). Ta không biết họ đã thấy câu gì.

## Kết quả

### 1. Câu 1: chỉ có 2 dạng, đều rất dễ

Mọi người chơi mới đều nhận câu 1 ở cùng mức thang (mức 1).

| Dạng câu 1 | Nước Rút: n | Sai | D1 | Cháy Não: n | Sai | D1 |
| --- | --- | --- | --- | --- | --- | --- |
| C1 | 2.031 | 7,8% | 11,5% | 704 | 10,1% | 20,1% |
| M1 | 2.121 | 7,7% | 10,9% | 696 | 5,9% | 16,7% |

### 2. Xui hay may ở 3–10 câu đầu chỉ tạo khác biệt rất nhỏ trong ván

So nhóm 25% may nhất với nhóm 25% xui nhất. Hai nhóm **cân bằng** về điện thoại (73% / 72%), ngày bùng (69% / 67%), buổi tối (30% / 31%). Điều này cho thấy may rủi đúng là ngẫu nhiên.

| 5 câu đầu | May nhất | Xui nhất |
| --- | --- | --- |
| Theo tỷ lệ sai: số câu sai trong 5 câu đầu (trung bình) | 0,40 | 0,40 |
| Theo thời gian nghĩ: thời gian 5 câu đầu (trung vị) | 8,3 giây | 8,6 giây |
| D1 (theo tỷ lệ sai) | 10,6% | 11,7% |
| D1 (theo thời gian nghĩ) | 11,7% | 13,2% |

Chênh D1 giữa xui nhất và may nhất (điểm %, khoảng tin cậy 95%):

| Đo qua | Theo tỷ lệ sai | Theo thời gian nghĩ |
| --- | --- | --- |
| 3 câu đầu | +0,9 (−1,5 đến +3,3) | — |
| 5 câu đầu | +1,1 (−1,4 đến +3,6) | +1,5 (−1,1 đến +4,2) |
| 10 câu đầu | +0,8 (−2,0 đến +3,7) | — |

R7, chơi lại trong 30 phút, ≥3 ván ngày đầu, xong ván đầu: cũng không khác, tất cả khoảng tin cậy đều chứa 0.

## Đọc kết quả này thế nào

- **Thí nghiệm tự nhiên này không trả lời được câu "khởi đầu khó có làm người chơi bỏ không".** Lý do: game đã khởi đầu **dễ và đều** cho mọi người (câu 1 sai khoảng 7%, các nhóm dạng câu ở mỗi mức gần giống nhau). May rủi chỉ làm chênh 0 câu sai và 0,3 giây, quá nhỏ để thấy được tác động.
- **Điều kết luận được:** trong phạm vi chênh lệch hiện có giữa các dạng câu ở đầu ván, **đổi trộn dạng câu không thay đổi giữ chân**. Không cần tinh chỉnh tỷ lệ dạng câu đầu ván để tăng retention.
- **Quan sát cũ "5 câu đầu sai ≥2 → D1 4,9%" vẫn là tương quan.** Người sai nhiều có thể đơn giản là người tính chậm. Dữ liệu hiện có không tách được.
- **Muốn biết "khởi đầu dễ hơn hẳn / khó hơn hẳn" có tác dụng không, phải tạo khác biệt lớn bằng A/B.** Ví dụ: một nhóm người mới được 5 câu đầu dễ hơn rõ rệt, so với nhóm giữ nguyên.

## Bài học về phương pháp

Bản chạy đầu dùng độ khó dạng câu "bỏ chính người đó ra" (leave-one-out). Cách này làm điểm may rủi lệch rất nhẹ theo kết quả đúng/sai của chính người chơi. Khi xếp hạng, độ lệch đó tách nhóm theo đúng/sai: nhóm "xui nhất" lại sai ít nhất, nên phát hiện ra lỗi. Bản hiện tại dùng độ khó chung theo dạng câu, nên ai trúng cùng dạng câu trong cùng tầng thì cùng điểm may rủi.

## Giới hạn

- Không thấy được người rời trước khi trả lời câu 1 (2.474 ván). Nếu câu 1 khó làm người ta bỏ ngay, mẫu này không bắt được.
- Không có con số cụ thể của câu (chỉ có dạng câu), nên may rủi trong cùng một dạng (ví dụ 12+7 so với 48+37) không đo được.
- Visitor ≠ người. Chỉ trình duyệt thường. Chỉ ván đầu.

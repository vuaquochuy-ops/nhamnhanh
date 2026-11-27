# Đường rơi D0→D7 theo nhóm + kiểm đo in-app (Draft) · 13/11/2026

**Snapshot:** 13/11 14:40:51 VN, nhận cuối 14:40:49 (`work/analytics/latest.sqlite`, cùng đợt với ZIP 14:40:51; chỉ đọc, không giải nén ZIP vì ổ còn ~5,6 GB).
**Đơn vị:** visitor (≠ người). Loại `research_flags` + `qa-test-identities` (53 định danh). Dk = có first_input đúng ngày d0+k (VN), chỉ tính cohort đã qua trọn ngày đó. Tương quan, không phải nhân quả. Không có "người cũ" để so: cohort neo theo lần đầu thấy.
**Mã:** `analyze.py` (đường rơi; tham số 3 = ngày bắt đầu cohort), `measure_inapp.py` (kiểm đo). **Số:** `results.json` (cohort từ 14/10), `results-from-1016.json` (từ 16/10), `results-inapp.json`. Không có ID.

## Đính chính so với bản đầu cùng ngày

Trường `browser` chỉ được gửi từ 15/10. Ngày 14/10 có 1.582 visitor lần đầu chưa có trường này (ngày ra mắt, link `thread123`). Bản đầu gán browser theo sự kiện đầu tiên có trường: ai quay lại thì được gán Chrome/Safari/`other`, ai không quay lại thì rơi vào nhóm "unknown" (D1 0,5%). Nên nhóm "unknown" là **hiệu ứng do cách phân nhóm**, không phải một nhóm người thật, và D1 của các nhóm browser còn lại bị đẩy lên. Các số dưới đây dùng cohort **từ 16/10**; bỏ kết luận "nhóm không có trường browser giống lỗi đo" và số `thread123 × Chrome` D1 20,5% (đúng ra ~12,0%, n=269).

## Đường rơi (web)

| Cohort | n | D1 | D2 | D3 | D7 |
| --- | --- | --- | --- | --- | --- |
| Từ 14/10 | 13.041 | 8,6% | 4,6% | 2,9% | 1,6% (n=12.457) |
| Từ 16/10 | 10.281 | 8,1% | 4,3% | 2,6% | 1,4% (n=9.697) |

Mất ~91–92% ở D0→D1, D1→D2 mất thêm gần một nửa, sau D3 chậm. D7/D1 ≈ 16–22% ở hầu hết nhóm, nên D7 phần lớn đi theo D1.

## Nhóm (cohort từ 16/10)

| Nhóm | n | Xong ≥2 ván ngày đầu | D1 | D7 |
| --- | --- | --- | --- | --- |
| Chrome | 4.049 | 62,5% | 9,5% | 1,9% |
| Safari | 2.193 | 63,3% | 14,2% | 2,0% |
| `other` | 3.692 | 42,4% | 2,7% | 0,4% |
| Ván đầu Nước Rút | 7.153 | 50,2% | 6,3% | 1,0% |
| Ván đầu Cháy Não | 1.688 | 62,9% | 15,0% | 2,6% |
| Link `threadlinh` × `other` | 2.031 | 38,2% | 1,7% | 0,0% |
| Link `threadlinh` × Chrome | 1.601 | 59,8% | 8,4% | 1,5% |
| Link `threadlinh` × Safari | 935 | 61,8% | 16,4% | 2,0% |

Số ván xong ngày đầu (cohort từ 14/10): 0 ván = 16,7% visitor (D1 2,6%); 6+ ván = 19,4% visitor (D1 22,8%, D7 4,4%), chiếm ước ~54% số người còn ở D7 (≈105/195). Native (n=330, lẫn TestFlight/nội bộ): D1 40,5%, D7 chỉ n=23; không so với web (người cài app đã có ý định).

## Kiểm đo in-app: ID khách có giữ không?

`other` theo `track.ts` = UA không khớp Edge/Firefox/Chrome/CriOS/"Safari/", thường là webview trong app (Threads, Facebook, Zalo). ID khách nằm ở `visitor:v1` trong bộ nhớ trình duyệt. Hai phép thử:

1. **Tài khoản:** với tài khoản chỉ dùng một nhóm browser và một loại thiết bị, ngày sau ngày đầu có dùng lại visitor id đã thấy không? `other`: 710/710 ngày-tài khoản dùng lại id (24 tài khoản); Chrome 99,9% (8.092), Safari 99,3% (4.058). Webview giữ được bộ nhớ qua các ngày ở nhóm này. **Giới hạn:** chỉ có ở người đã đăng nhập và đã quay lại; mẫu `other` nhỏ (24 tài khoản); đăng nhập cũng nằm trong cùng bộ nhớ nên không thấy được người mất cả hai.
2. **Chuyển sang Safari qua vé (`escape_redemptions`, 591 vé: Threads 297, Zalo 136, Facebook 134, Instagram 15):** chỉ 29/4.095 visitor `other` nối được sang visitor Safari. Cộng thêm ngày hoạt động của visitor đích: D1 `other` 3,1% → 3,2% (+6 người), D7 không đổi. Không giải thích được khoảng cách với Chrome/Safari.

**Kết luận:** không có bằng chứng ID khách bị mất ở webview đủ để giải thích D1 2,7% so với 9,5–14,2%. Phần lớn khoảng cách nhiều khả năng là thật: người ở webview xong ít ván hơn trong ngày đầu (42% so với 63%) và ít quay lại hơn. Chưa loại trừ hẳn trường hợp người không đăng nhập mất bộ nhớ (cần thử trên máy thật, ví dụ mở link Threads hai lần cách nhau 1 ngày).

## Giới hạn khác

- Người chọn Cháy Não hoặc chơi nhiều có thể vốn đã thích hơn (tự chọn).
- Link và browser chồng nhau (link Threads mở trong webview); bảng chéo chỉ để mô tả, chưa kiểm soát.
- Tuần cohort gần nhất chưa đủ cửa sổ D7.

# PROMPT cho Codex: đếm người có app iOS bị link mời 1v1 mở ra web

> Viết ngày 15/11/2026 theo yêu cầu của Huy.
>
> **Phạm vi:** chỉ đọc. Không sửa dữ liệu, không deploy, không restart.
>
> **Cách làm:** dùng đúng cách đã làm ở [native-installs-server-2026-11-15](../native-installs-server-2026-11-15/README.md):
> - Railway Console production.
> - `node:sqlite` mở với `readOnly:true`, `PRAGMA query_only=ON`, rồi `BEGIN`.
> - Chỉ in số tổng hợp.

## Bối cảnh
- Từ production `80ff731` (đẩy lên lúc 01:52 ngày 14/11 VN), link mời 1v1 **tạo trên web** có dạng `/vs/<mã>`.
- File AASA không có `/vs/*`, nên iPhone đã cài app vẫn mở link này bằng web.
- Link mời **tạo trong app** vẫn là `?vs=` và vẫn mở app.
- Cần biết đã có bao nhiêu người có app gặp chuyện này, và bao nhiêu lần.

## Cửa sổ và lọc
- **Cửa sổ:** từ 14/11 01:52:01 VN đến cutoff. Cutoff là `MAX(received)` trong transaction, in ra theo giờ VN.
- **Loại test:**
  - Loại visitor/tài khoản có `research_flags.is_test=1`, lan theo toàn bộ `user_id` của visitor đó.
  - Áp thêm danh sách `work/analytics/qa-test-identities.txt` nếu so được.
  - In số trước lọc và sau lọc.

## Cần đếm (in theo ngày VN, đơn vị: lượt sự kiện, visitor, tài khoản)

1. **Mở link mời 1v1 trên web iPhone/iPad.**
   - Lấy `research_events` loại `versus_invite` với `action=invite_open`.
   - Điều kiện: `data.browser` khác `native`, và `installPlatform` là iOS/iPadOS (đọc đúng giá trị thật trong data).
   - Tách thêm theo `browserContext`.
2. **Trong số đó, ai chắc chắn đã có app.**
   - Định nghĩa: visitor web có `user_id` mà `user_id` đó từng xuất hiện trong sự kiện `browser=native` **trước** lần mở link.
   - Đây là **cận dưới**, vì người có app nhưng chơi khách trên web sẽ không nhận ra được.
   - In số visitor, số tài khoản, số lượt mở, và bao nhiêu người trong số đó vẫn vào phòng thành công trên web (`invite_join_ok`).
3. **Để so sánh:** số lượt mở link mời và vào phòng bằng link **trong app**.
   - Lấy `versus_invite` `invite_open`/`invite_join_ok` với `browser=native`, hoặc `room_join` với `joinVia=link`.
   - In theo ngày, từ 07/11 đến cutoff, để thấy có tụt sau 14/11 hay không.
4. **Mẫu số:** số lời mời 1v1 tạo trên web (`invite_share`/`invite_copy_link`, không phải native) trong cửa sổ.

## Mã tham khảo
Logic đã viết sẵn và chạy thử trên snapshot 13/11: [analyze.py](../vs-link-app-impact-2026-11-15/analyze.py). Script này đọc file SQLite. Trên Console, chuyển cùng logic sang `node:sqlite`, hoặc nếu API xuất dữ liệu đã chạy lại được thì kéo snapshot rồi chạy thẳng script.

## Kết quả
- Ghi vào `outputs/vs-link-app-impact-2026-11-15/`:
  - `README.md` (mốc giờ VN, định nghĩa, giới hạn).
  - `aggregate.json`.
- Không in ID, không kèm dữ liệu thô.
- Thêm một dòng vào `CURRENT.md` và `docs/analytics/README.md`.

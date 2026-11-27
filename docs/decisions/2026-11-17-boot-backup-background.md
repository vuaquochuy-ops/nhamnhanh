# 17/11 — Production: sao lưu lúc khởi động chạy nền

**Trạng thái:** Huy chọn ("A: Lên ngay, sao lưu nền") trong sự cố 17/11. Đã lên production `d17d860`. Thay ghi chú 04/11 "không bypass backup trước migration/listen".

## Sự cố
- 04:43:16 VN đẩy `main` `4c97068 → 7037283`: Đấu hạng, Học Hành, QA staging 17/11.
- Từ 04:43:52 server Railway trả 502. Log báo `Chưa tạo được bản sao lưu nhất quán` tại `server/backup.ts:32` sau đúng 10 phút (04:43:53 → 04:53:53), rồi container khởi động lại và lặp lại.
- Nguyên nhân: `boot.ts` chạy snapshot database **trước khi** mở cửa, giới hạn 10 phút. Database production đã lớn (bản nén gần nhất 1,57 GB, ngày 14/11 02:17 VN) nên snapshot không xong trong 10 phút.
- Code sao lưu không đổi trong đợt này, nên quay về bản cũ cũng kẹt như vậy.
- Server lên lại lúc 05:07:55 sau khi đẩy `d17d860`. Tổng thời gian sập khoảng 24 phút.

## Quyết định
1. Server mở cửa ngay khi khởi động. Snapshot chạy nền, giới hạn 60 phút; nếu thất bại thì chỉ ghi log, server không tắt.
2. Đợt deploy này chỉ thêm bảng và cột mới (`ranked_*`, `hoc_hanh_*`), không sửa hay xoá dữ liệu cũ, nên chấp nhận chạy migration trước khi có bản sao mới.

## Việc tiếp theo
- Xem vì sao snapshot chậm, và sao lưu hằng ngày có còn hoàn tất không: bản thành công gần nhất là 14/11.
- Cân nhắc sao lưu ra ngoài volume; volume hiện còn trống khoảng 4,0 GB.
- Các đợt deploy có migration sửa dữ liệu cũ phải có bản sao lưu xong trước (chạy tay hoặc chờ bản nền) rồi mới đẩy.
- Chuyển cùng thay đổi `boot.ts` sang staging để hai nhánh giống nhau.

## Cập nhật 17/11 ~06:30: bỏ sao lưu lúc khởi động nếu đã có bản trong 12 giờ (Huy chọn A)
- **Vì sao:** lúc chép ~1,5 GB, API chậm hoặc treo vài phút. Đo được hai lần:
  - 05:14–05:19: 5 lần chờ quá 30 giây;
  - 06:18 sau deploy `24983c1`: 9–30 giây mỗi lần.
- **Cách làm:** `bootBackupNeeded` trong `server/backup.ts`. Có bản thành công trong 12 giờ thì bỏ qua, chưa có thì vẫn chép nền tối đa 60 phút. Test `test:boot-backup`.
- **Phát hành:**
  - staging `f8e13c7`: staging cũng có luôn sao lưu nền như production `d17d860`;
  - nhánh production `4aca6d7`: chưa đẩy, chờ Huy chọn giờ.
- **Vì sao 15–16/11 không có bản sao lưu** (chưa sửa, chờ Huy duyệt):
  - Sao lưu hằng ngày (`server/operations.ts`) chạy 24 giờ một lần kể từ lúc server bật, với giới hạn mặc định 10 phút.
  - Server bật lúc 14/11 02:17. Bản lúc khởi động hôm đó vẫn kịp trong 10 phút.
  - Hai lượt hằng ngày 15/11 và 16/11 (khoảng 02:17) bị cắt ở phút thứ 10, vì DB đã lớn. Sáng 17/11, một lần chép nền đủ mất khoảng 15 phút.
  - Đề xuất:
    - nâng giới hạn lên 60 phút;
    - chỉ chạy trong giờ ít người (2–5 giờ sáng VN) khi bản gần nhất đã quá 20 giờ;
    - nếu bản gần nhất quá 30 giờ thì chạy bất kể giờ.

- **17/11 ~06:40 Huy: "Thôi chưa cần phần này đâu, cũng chỉ vài phút thôi".**
  - Không đẩy `4aca6d7` lên production, không sửa sao lưu hằng ngày.
  - Staging `f8e13c7` vẫn giữ sửa A.
  - `4aca6d7` vẫn nằm trên nhánh production local, nên lần gom production sau sẽ kèm theo nếu không bỏ ra.

## Phát hành chung với đường kéo dữ liệu

Huy xác nhận sau đó **“Ghép vào lượt này”** trong chat triển khai kéo dữ liệu. Guard `4aca6d7` được cherry-pick thành `d8b4e78`, đã lên production/main cùng xuất nền và điều phối backup/report/export; Railway `f62df6e5` SUCCESS. Bản sao lưu thành công vẫn giữ mốc `1794871510966` qua các lần khởi động trong 12 giờ, không chạy lại backup trong lúc export thật. Không thay lịch hoặc timeout sao lưu hằng ngày. [Bằng chứng](../../outputs/analytics-pull-2026-11-17/qa/release-checks.json).

# Lượt giao Codex 03/11/2026: tracking màn hình chính + link mời 1v1

Người giao: Huy → Codex. Trạng thái: **kế hoạch, chưa code.** Hai phần độc lập, làm chung một nhánh và một lượt staging. Production cần lệnh riêng của Huy.

## Bước 0 · Xác định nền production (bắt buộc trước khi code)

Claude kiểm lúc 16:08 VN và thấy:
- www.nhamnhanh.com vẫn phục vụ bundle `index-ae5c0449…`, chưa có code màn hình chính.
- `apple-touch-icon.png` và `manifest.webmanifest` trả 404.
- `origin/main` = `a8a0a02`, không chứa release `cf375ab` (checkout `work/sprint-result-20261031`, nhánh `codex/homescreen-production-20261103`).

Việc cần làm:
1. Xác nhận thực tế release đã lên chưa: bundle live, health, commit Railway/Vercel.
2. Nếu chưa lên, hoặc lên lệch commit: báo Huy trạng thái thật và **dừng**, không tự deploy.
3. Nếu đã lên: tạo nhánh mới từ đúng commit đang chạy production, ví dụ `codex/tracking-versus-invite-20261103`.
4. Giữ `dist-escape/` untracked và thay đổi của các chat khác.

## Phần A · Tracking chuyển Safari/Chrome và màn hình chính

- **Nguồn:** [TRACKING_PLAN_2026-11-03.md](../homescreen-icon-2026-11-02/TRACKING_PLAN_2026-11-03.md). Làm P0 và P1.
- **Tóm tắt:**
  - Thêm `fromApp`, `browserContext`, `hsRounds` vào event `homescreen_flow`/`escape_flow`.
  - Thêm các action cho từng bước hướng dẫn, Safari tải lại trang, nhãn chỉ nút, thẻ C8/R6, màn lỗi B2, lượt thấy nút vàng và nút Tài khoản.
  - Thêm mục mới trong trang số liệu "Chuyển trình duyệt & màn hình chính", gồm số liệu mã từ server.
- **Không** đổi rule hiển thị hay giao diện của luồng này.

## Phần B · Link mời đấu 1v1

- **Nguồn:** [versus-invite-link-2026-11-03/SPEC.md](../versus-invite-link-2026-11-03/SPEC.md). Prototype 7 màn: https://claude.ai/artifact/8KZmTPNquUwwxQBJ8Pf1Ar. Spec thắng prototype.
- **Tóm tắt:**
  - Link `?vs=6 số`.
  - Khối "Mời bạn vào đấu" ở màn chờ của chủ phòng, gồm Gửi link mời / Sao chép link / Sao chép mã.
  - Bố cục mới (bản 2): thế đối đầu VS, vé mời có mã.
  - **Lịch sử đối đầu ngay khi đủ 2 người**: server gửi thêm field `pair` trong message `room` (spec mục 3a).
  - Người bấm link vào thẳng phòng: máy có tên thì tự vào, máy chưa có tên thì nhập tên rồi vào.
  - Màn lỗi khi phòng đóng hoặc đầy, server trả `code` lỗi.
  - **Chặn join trong lúc Android trong app đang tự chuyển Chrome.**
  - Event `versus_invite` và `joinVia`.
- Huy đã duyệt prototype bản 2 và copy VI/EN trong spec ngày 03/11. Dùng đúng chữ trong spec.

## Phần C · Đã tách sang gói riêng

Hướng dẫn iPhone bản 2 **không thuộc lượt này** (tách ngày 03/11 vì Codex đã bắt đầu A/B). Xem [CODEX_BATCH_GUIDE_V2.md](../codex-batch-2026-11-03-guide-v2/CODEX_BATCH_GUIDE_V2.md). Lượt A/B không sửa UI hướng dẫn.

## Mục trang số liệu

Phần A và phần B đều thêm số liệu. Đặt chung một khu "Lời mời và chuyển kênh" hoặc hai mục cạnh nhau, tùy cấu trúc report hiện có. Không đổi công thức các mục khác. Đo thời gian tạo báo cáo trước và sau.

## Kiểm thử chung

- Chạy kiểm thử theo mục kiểm thử của từng nguồn.
- Chạy thêm TS app/server, export web, i18n render VI/EN, các suite homescreen/escape/versus/report hiện có.
- Ghi rõ lỗi baseline cũ và lỗi mới.
- Staging: kiểm event thật vào DB staging cho cả hai phần. Chơi một trận 1v1 thật bằng link giữa hai trình duyệt khác chủ khách.

## Báo lại Huy

- Kết quả bước 0.
- Commit/nhánh, bundle staging, health.
- Kết quả từng mục A/B.
- Ảnh 375 VI:
  - Khối mời 1v1.
  - Màn đủ 2 người, có và không có lịch sử đối đầu.
  - Màn người được mời (có tên / chưa tên).
  - Màn lỗi.
  - Mục báo cáo mới.
- Thời gian report trước/sau, chỗ lệch spec, giới hạn máy thật.
- Cập nhật `CURRENT.md`, `outputs/homescreen-icon-2026-11-02/IMPLEMENTATION_STATUS.md`, và ghi trạng thái vào `outputs/versus-invite-link-2026-11-03/`.

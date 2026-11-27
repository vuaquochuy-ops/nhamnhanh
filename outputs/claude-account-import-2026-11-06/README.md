# Nhập dữ liệu từ tài khoản Claude cũ — 06/11/2026

Nguồn: bản export tài khoản Claude cũ của Huy (manifest tạo 06/11/2026), tải về `~/Downloads`: `conversations-2.json`, `artifacts/`, `memories/`, `projects/`, `light_metadata-000/`. Chỉ nhập phần liên quan Nhẩm Nhanh; phần còn lại không đưa vào hub.

## Kết quả đọc export

| Nguồn | Nội dung | Nhẩm Nhanh? | Xử lý |
| --- | --- | --- | --- |
| conversations-2.json | 9 chat (06–11/2026): Wizzom (adaptive learning toán cấp 2, pitch deck, tutor supply), 1 chat luật cầu lông, 2 chat mẫu. Không có chat nào nhắc Nhẩm Nhanh. | Không | Không nhập |
| projects/ | 1 project mẫu "How to use Claude" (guide prompting của Anthropic). | Không | Không nhập |
| memories/ | Memory chỉ nói về startup Wizzom. | Không | Không nhập |
| light_metadata-000/ | users.json, login_history.json (thông tin tài khoản). | Không | Không đọc, không nhập |
| artifacts/ | 11 artifact, 1.464 file, 348 MB (phần lớn là runtime công cụ lặp lại ở mỗi phiên bản). | **Có** | Nhập bản đang dùng, mục dưới |

`conversations-2.json` là phần 2 của export; nếu còn `conversations-1` hoặc phần khác chưa tải thì chưa kiểm tra được. Nhẩm Nhanh trước đó được làm chủ yếu ở Codex và Claude hiện tại, nên chat cũ không có là hợp lý, nhưng chưa phải kết luận chắc chắn cho các phần chưa tải.

## 11 artifact (prototype thiết kế, 02–05/11)

Mỗi thư mục có `manifest.json` (id, danh sách phiên bản, mốc giờ UTC) và bản đang dùng. Cột "Quyết định liên quan" ghép theo tên và ngày, chưa đối chiếu từng chi tiết với nội dung quyết định.

| Thư mục | Nội dung | Phiên bản | Quyết định/nguồn liên quan trong hub |
| --- | --- | ---: | --- |
| `ddb8d13b-journey-nguoi-choi-ben` | Hành trình người chơi bền | 3 | Chưa thấy quyết định riêng |
| `f19e2d1c-nham-nhanh-tai-khoan` | Màn đăng nhập/đăng ký | 4 | docs/decisions/2026-11-02-auth-flow-fixes.md |
| `3f27bf17-nuoc-rut-tien-bo` | Kết quả Nước Rút bậc 1 theo mastery (mốc 45s, đường tiến bộ, sao) | 1 | 2026-10-31-sprint-social-comparison-direction.md (Draft) |
| `736958b4-nham-nhanh-man-hinh-chinh` | Màn hình chính | 6 | 2026-11-02-homescreen-install.md |
| `3b478d31-link-moi-dau-1v1` | Link mời đấu 1v1: 7 màn khách/chủ phòng, tin nhắn chia sẻ | 19 | 2026-11-03-versus-invite-link.md |
| `5fce3e81-vi-tri-xin-gop-y` | Vị trí xin góp ý (Option A, A-Threads, B, C) | 10 | 2026-11-04-result-prompt-budget.md |
| `dfdf24a0-phong-cho-dua-nhom` | Phòng chờ Đua nhóm: 7 ca, Option B, thẻ in-app, ghi chú 1v1 | 15 | 2026-11-04-group-lobby-refine.md; bản canvas khác đã có ở outputs/group-lobby-2026-11-04/canvas/ |
| `2d0209de-luyen-tap-tren-ipad` | Luyện tập trên iPad | 2 | 2026-11-05-ipad-practice-layout.md |
| `c6a6b278-ipad-mot-cot-dong-bo` | Prototype iPad một cột cho 6 màn luyện tập | 1 | 2026-11-05-ipad-practice-layout.md (Huy chọn B) |
| `dbccd89a-nham-nhanh-google-play` | Trang tóm tắt tài sản Google Play | 3 | 2026-11-03-android-phase-a.md; ảnh/video đã có ở outputs/release-1.0.1-2026-11-05/play-assets/ |
| `62a8b34a-nut-xoa-net-nham-nhanh` | So sánh nút xoá nét hiện tại và nút tròn dưới dấu bằng | 2 | 2026-11-06-pencil-clear-practice-english.md |

Thư mục Google Play chỉ giữ `index.html`. 15 ảnh/video còn lại khớp SHA-256 với bản đã có trong hub nên không chép lại.

## Giới hạn

- Đây là prototype thiết kế do Claude tạo, không phải code game hoặc bằng chứng đã phát hành. Trạng thái triển khai xem CURRENT.md và docs/engineering/.
- File `.dc.html` là định dạng canvas của công cụ cũ; mở trực tiếp trong trình duyệt có thể thiếu runtime (đã bỏ khi nhập). Bản đã render nằm ở `prototype.html` hoặc `index.html` nếu có.
- Nhiều phiên bản trung gian (tổng 65 trong export) không được chép; chỉ giữ bản đang dùng và danh sách phiên bản trong manifest.
- Chưa mở từng prototype bằng trình duyệt để xem lại hình.

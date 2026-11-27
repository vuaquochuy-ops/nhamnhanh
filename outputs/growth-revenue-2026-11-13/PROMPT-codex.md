# PROMPT cho Codex: tracking quảng cáo + thử nghiệm ARPDAU (Draft, chờ Huy duyệt)

**Không giao cho Codex cho tới khi Huy duyệt [README.md](README.md).** Bối cảnh, ngưỡng và lý do nằm trong README; prompt này chỉ giao việc.

## Bối cảnh ngắn
Nhẩm Nhanh chưa có tracking quảng cáo/doanh thu. Mục tiêu: một bản app iOS nhỏ có quảng cáo xen kẽ (Phase 1), bật theo nhóm bằng cờ từ xa, để đo eCPM, fill rate, lượt hiển thị/DAU, ARPDAU và tác động lên retention. Native iOS trước. Không làm web, không làm banner.

## Quy tắc bắt buộc
- Đọc `CURRENT.md`, `AGENTS.md`, `docs/engineering/source-map.md`, `docs/engineering/releases.md`, `docs/analytics/README.md`, `docs/product/practice.md`, `docs/design/README.md` trước khi sửa.
- Xác định checkout/nhánh/HEAD và working tree trước khi sửa. App iOS nằm ở repo/checkout riêng (xem source-map; trước đây `game-ios/`, `work/app-1.0.1-20261104`). Tạo **nhánh mới từ đúng base của bản app hiện hành** (hỏi Huy nếu chưa rõ bản 1.0.1 đã duyệt chưa). Không đụng checkout/nhánh/file untracked của chat khác, đặc biệt `work/analytics-timeout-20261112`.
- **Không bật quảng cáo thật.** Cờ mặc định TẮT. Dev/test dùng mã quảng cáo thử của Google. Mã đơn vị thật Huy cấp sau, qua cấu hình/EAS secret, không đưa vào Git/tài liệu.
- Không deploy, không push main, không upload TestFlight, không gửi App Review, không đổi production. Gửi kết quả là nhánh local + báo cáo; Huy gom production một lần/ngày, giờ ít người, và duyệt.
- **Giữ nguyên component, tỷ lệ và thiết kế đã duyệt.** Không thêm/đổi nút, thanh, bàn phím, màn kết quả, popup tải app, khảo sát. Phase 1 chỉ dùng quảng cáo full màn hình của SDK, không có UI mới. Không banner.
- Không thêm định danh mới, không chữ tự do, không IP, không lưu danh bạ. Giữ gate consent hiện hành; xem docs/analytics. Quảng cáo không cá nhân hóa, **không gọi ATT, không đọc IDFA**, chặn quảng cáo khi vùng là EEA/UK/Thụy Sĩ (Phase 1).
- Không credential/raw data trong tài liệu hoặc Git.

## A. Cờ từ xa + chia nhóm
1. Cấu hình quảng cáo lấy từ cơ chế cấu hình hiện có (kiểm source-map; nếu không có, thêm endpoint nhỏ chỉ đọc trên server, **nhánh server riêng, chưa deploy**): `ads_enabled` (mặc định false), `ads_kill` (tắt khẩn cấp, ưu tiên cao nhất), `profile` (`light` | `standard` | `dense`), `config_version`. Client dùng cache cục bộ và thất bại → **không quảng cáo** (fail closed).
2. Chia nhóm theo băm cố định của visitor id: 30% nhóm `C` (không quảng cáo), 70% nhóm `A`. Nhánh `dense` chỉ 10% của A, do cờ từ xa bật. Tỉ lệ nằm ở cấu hình để đổi không cần bản mới.
3. Gắn `ads_arm` và `ads_config_version` vào mọi sự kiện analytics đã có (theo allowlist `server/research.ts`; cập nhật allowlist ở nhánh server).

## B. Vị trí và luật quảng cáo xen kẽ (SDK full màn hình, không UI mới)
Thư viện đề xuất: `react-native-google-mobile-ads` (kiểm tương thích Expo SDK, config plugin, EAS; **báo cáo nếu cần dev build/ native rebuild và rủi ro lượt build**).
Luật bắt buộc (đặt trong một module thuần, có test đơn vị):
- Không hiện khi: chưa hoàn thành ≥ 5 ván đầu đời; trong 24 giờ đầu sau lần mở đầu tiên; đang trong ván; đang lấy vé hoặc ticket prefetch chưa xong; trong 1v1/Đua nhóm/phòng chờ; trong luyện tập; popup tải app hoặc khảo sát đang hiện; chưa có quảng cáo tải sẵn (không bao giờ chờ tải); vùng EEA/UK/CH; `ads_kill`; nhóm C.
- Chỉ hiện sau khi màn kết quả đã hiện ≥ 2 giây, **chỉ khi người chơi thoát kết quả về Home hoặc đổi chế độ**. Không chen sau nút Chơi lại.
- Tần suất: tối thiểu 3 phút giữa hai quảng cáo; tối đa 6/ngày/người; `light` = 1 mỗi 5 ván (từ ván thứ 6), `standard` = 1 mỗi 4 ván, `dense` = 1 mỗi 2 ván.
- Tải trước 1 quảng cáo ở nền khi vào kết quả; lỗi/timeout → bỏ qua im lặng, ghi `ad_failed`/`ad_skipped_by_rule`. Quảng cáo không được làm tăng thời gian vào ván tiếp theo hoặc ticketSource=none.
- Test: luật tần suất, vùng, cờ, fail-closed, không hiện trong các trạng thái bị cấm; xác nhận mạng chậm/offline không đổi luồng chơi.

## C. Tracking và báo cáo
Sự kiện mới (không chữ tự do, không định danh mới): `ad_request`, `ad_loaded`, `ad_failed` (mã lỗi, ms), `ad_shown` (placement, định dạng, mạng, đơn vị, `paid` micro USD + độ chính xác từ sự kiện paid của SDK, vùng thiết bị lấy từ cài đặt máy, thứ tự ván đầu đời, thứ tự phiên, ngày từ lúc cài, chế độ vừa chơi), `ad_clicked`, `ad_closed` (thời gian hiển thị), `ad_skipped_by_rule` (lý do). Server: thêm vào allowlist trên nhánh server riêng; xác nhận bảng/schema chịu được và không phá export snapshot/`analytics-lifecycle`.

Script phân tích **chỉ đọc** (theo skill `nham-nhanh-data`, docs/analytics/README.md), không chạy khi chưa có sự kiện: `analyze_ads.py` ghi ra `outputs/growth-revenue-<ngày>/`, tính theo ngày/nước/nhóm/định dạng: fill, tỷ lệ hiển thị, lượt hiển thị/DAU, eCPM, ARPDAU (tổng và chỉ người đã qua ngày đầu), D1/D3 và số ván/ngày nhóm A so C (người mới và người cũ riêng), `ticketSource=none` trước/sau, kiểm ngưỡng dừng. Công bố mốc giờ VN, đơn vị (visitor, người-ngày, lượt hiển thị), loại cờ test/QA và quảng cáo thử, ghi "chưa đủ mẫu" khi dưới 1.000 lượt hiển thị/300 người-ngày/100 người mới nhóm A. Có bước nhập CSV báo cáo AdMob (Huy xuất) để đối chiếu paid ước tính và tiền thật.

## D. Kiểm thử và báo cáo
- TypeScript app/server, các suite liên quan (consent/analytics, ticket-prefetch, result-prompt-budget, app-download popups, escape), và suite mới cho luật quảng cáo. Ghi rõ suite nào chạy, suite nào lỗi sẵn có.
- Kiểm trên simulator bằng quảng cáo thử: vị trí đúng, không chen Chơi lại/1v1/luyện tập, kill switch tắt ngay, nhóm C không thấy quảng cáo, mất mạng không đổi luồng.
- Báo cáo: nhánh/commit/HEAD, base, phạm vi file, cách bật/tắt, những gì **chưa** kiểm (máy thật, quảng cáo thật, App Review), rủi ro build, danh sách việc Huy phải làm (mã đơn vị, nhãn App Privacy, gửi duyệt). Cập nhật CURRENT.md 1 dòng khi xong.
- Không commit lên main, không push; để nhánh local cho Huy/Claude xem.

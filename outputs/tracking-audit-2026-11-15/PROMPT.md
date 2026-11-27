# PROMPT cho Codex: vá tracking và link mời 1v1 vào app

> Viết ngày 15/11/2026 theo yêu cầu của Huy. **Draft: chờ Huy duyệt trước khi bắt đầu.** Căn cứ: [rà tracking 15/11](README.md).
>
> **Phạm vi:** code, kiểm thử, staging. Không deploy production, không TestFlight, không gửi App Review. Production chỉ làm khi Huy duyệt, gom một lần/ngày vào giờ ít người. Lý do: deploy backend làm Railway lỗi 502 vài phút và mất phòng chờ đang giữ trong RAM.
>
> **Không làm ở đây**, vì đã có PROMPT riêng:
> - Mã người mời, cạnh giới thiệu và phễu Nhóm: [PROMPT phân phối](../growth-distribution-2026-11-13/PROMPT.md).
> - Quảng cáo và doanh thu: [PROMPT doanh thu](../growth-revenue-2026-11-13/PROMPT-codex.md).
> - Các nhánh thử A/B trên link Threads: chưa chốt. Ở đây chỉ làm phần nền để chia nhóm.

## Trước khi làm
- Đọc `AGENTS.md`, `CURRENT.md`, `docs/engineering/source-map.md`, `docs/analytics/README.md` và quy ước tracking trong `game/` (`src/account/track.ts`, `server/research.ts`).
- **Web/server:** tạo nhánh mới từ `origin/main` (hiện là `4c97068`).
- **Native:** tìm nhánh native đang được dùng cho bản kế tiếp. Nền App Store hiện là `e242378`; xem trong `CURRENT.md` có nhánh 1.0.2 hay đa ngôn ngữ (`318df5e`) nào đang mở không. Báo rõ đã chọn nhánh nào và vì sao. Không tạo build hay upload.
- Giữ nguyên thay đổi và file untracked của các chat khác. Không merge chéo main, staging và native.
- Nếu PROMPT phân phối đã được làm trước, dùng lại bảng và mã của nó. Không tạo song song.

## Phần 1 (bắt buộc, làm trước): link mời 1v1 mở được app iOS

**Lỗi hiện tại:**
- Web tạo link mời dạng `/vs/<mã 6 số>`.
- File AASA không khai báo `/vs/*`.
- `parseAppLink` (native, `src/links/appLinks.ts`) chỉ hiểu `?vs=`.
- Người đã cài app bấm link mời bị mở web. Link `/r/` có điểm đến Cháy Não (dẫn tới `?mode=blitz`) cũng không mở được trong app.

**Phát hiện thêm (15/11, đọc từ `e242378`):**
- `app.json` `associatedDomains` và `ios/NhmNhanh/NhmNhanh.entitlements` chỉ có `applinks:nham-nhanh.vercel.app`.
- `parseAppLink` chỉ nhận origin bằng `EXPO_PUBLIC_SITE_URL` (`https://nham-nhanh.vercel.app`).
- Web tạo link theo `location.origin`, nên link mời, `/r/` và `?c=` tạo trên `nhamnhanh.com` **không bao giờ mở app**, dạng nào cũng vậy.
- App có `expo-updates` (`runtimeVersion.policy=fingerprint`, channel `production`). Chưa thấy ghi nhận nào là đã từng phát OTA thật.

**Chia việc theo đường phát hành:**
- **OTA, chỉ đổi JS, không đổi fingerprint.** `parseAppLink` nhận `/vs/<6 số>`, `?mode=blitz` (thêm màn đích Cháy Não vào kiểu `AppLinkScreen`), và nhận cả origin `https://nhamnhanh.com` (cùng `www` nếu web có dùng). Phải chạy `npx expo-updates fingerprint` hoặc tương đương để chứng minh fingerprint không đổi, rồi phát lên channel `production` trên TestFlight hoặc preview trước. Việc publish OTA cần Huy duyệt.
- **Build mới và App Review.** Thêm `applinks:nhamnhanh.com` vào `associatedDomains` và entitlements. Gom vào bản native kế tiếp (1.0.2). Đổi entitlements làm đổi fingerprint, nên phần này không đi qua OTA được.
- **Web (AASA).** Thêm `/vs/*` sau khi OTA đã tới phần lớn người dùng app. Kiểm tra AASA được phục vụ đúng trên cả hai domain.

**Native (cho bản app kế tiếp):**
- `parseAppLink` nhận thêm `/vs/<6 số>`, với cùng quy tắc kiểm mã như `?vs=`, giữ cả `?vs=` cũ.
- Nhận thêm `?mode=blitz`, mở thẳng Cháy Não giống `mode=sprint`. Kiểm tra màn đích có sẵn trên native.
- Rà xem web còn dạng link nào mà native chưa hiểu. Liệt kê ra; chỉ thêm những dạng native đã có màn tương ứng.
- Test đơn vị cho từng dạng link, gồm mã sai, origin lạ, `/vs/` kèm query.

**Web (AASA):**
- Chuẩn bị thay đổi thêm `/vs/*` vào `public/.well-known/apple-app-site-association`, nhưng **chưa bật lên production**.
- Lý do: app 1.0.1 nhận `/vs/` mà không hiểu, nên người dùng sẽ bị bỏ ở Home. Tệ hơn để họ ở web.
- Ghi vào báo cáo điều kiện bật, để Huy quyết. Đề xuất mặc định: bản app mới đã live và chiếm ≥80% lượt `visit` native trong 3 ngày liền, tính theo trường `app`.
- Kiểm tra `vercel.json` vẫn phục vụ AASA đúng `Content-Type`.

## Phần 2 (bắt buộc): lưu nguồn đến theo người

- **Bảng mới trên server** (migration an toàn, transaction, không mất dòng cũ), ví dụ `visitor_attribution`:
  - Các cột: `visitor`, `first_seen_at`, `first_source` (link/arrival/utm_*), `first_host` (`source.host`), `first_platform` (web/native), `last_source`, `last_source_at`.
- **Ghi khi nhận sự kiện**, không tin client tự khai:
  - Visitor chưa có dòng: tạo dòng từ sự kiện đầu tiên.
  - `first_*` không bao giờ bị ghi đè.
  - `last_source` chỉ cập nhật khi sự kiện mang nguồn không rỗng.
  - Áp cùng allowlist và cùng kiểm `research_links`/`research_arrivals` như hiện tại.
- **Không backfill** lịch sử. Báo cáo ghi rõ mốc bắt đầu có dữ liệu.
- **Client giữ nguyên** cách xóa `source` khi đổi phiên. Bảng mới thay cho việc báo cáo phải đoán.

## Phần 3 (bắt buộc): gắn nguồn cho link chia sẻ kết quả

- Link `/?c=` (`src/engine/challenge.ts`) thêm `utm_source=friend&utm_medium=result_share`.
- Nếu PROMPT phân phối đã có mã người mời loại `challenge`, gắn mã đó theo đúng cách của PROMPT đó.
- Sự kiện `share` (màn kết quả) và các hành động share của 1v1/Nhóm thêm 2 trường:
  - `method`: `native_share` | `copy_link` | `web_share`.
  - `outcome`: `shared` | `dismissed` | `error` | `unknown`.
  - Lấy theo những gì API trả về, không đoán. Trên iOS, nếu `Share.share` trả `activityType` thì ghi lại, nhưng chỉ ghi nhóm (`messages`, `copy`, `other`), không ghi tên app lạ dạng chữ tự do.
- Không gửi chữ tự do, tên hay ID mới.

## Phần 4 (bắt buộc): nền A/B chia theo người

- **Bảng `experiment_assignments`:** `experiment`, `unit` (`visitor`), `unit_id`, `arm`, `assigned_at`, `assigned_by` (`server`).
- **Danh sách thí nghiệm** cấu hình ở server (tên, các nhánh, tỷ lệ, bật/tắt), **mặc định tắt hết**.
- **Chia nhóm ngẫu nhiên ở server** và cố định theo visitor: mở lại hay reload vẫn cùng nhánh. Không chia lại khi đổi phiên.
- **Điểm chia đầu tiên:** lúc nhận `/r/<mã>` cho link có gắn thí nghiệm (cột tùy chọn trong `research_links`). Điểm đến của link được quyết theo nhánh.
- **Mọi sự kiện** của visitor đang trong thí nghiệm mang `exp: {<tên>: <nhánh>}`, do server gắn lúc nhận sự kiện.
- Chỉ dựng nền và một thí nghiệm mẫu tắt sẵn (`demo_off`) để test. Không tạo các nhánh Threads thật.

## Phần 5 (bắt buộc, nhỏ): lần mở app đầu tiên trên native

- Sự kiện `app_first_open`, gửi một lần cho mỗi bản cài (cờ trong AsyncStorage), với các trường:
  - `appVersion`, `build`.
  - `launchLink`: dạng link đã mở app, chỉ ghi loại (`vs`/`group`/`c`/`r`/`mode`/`none`), có thì kèm mã `/r/`.
  - `hadAccount`: có phiên đăng nhập khôi phục hay không.
- Khi người dùng đăng nhập trên native, báo cáo có thể nối sang visitor web cùng `user_id`. Đây là đường nối web → app duy nhất mà không thêm định danh mới.
- **Không** dùng clipboard để nối lượt cài, không dùng IDFA hay fingerprint.

## Phần 6 (nên làm, nhỏ)

- **Bắt lỗi JS trên native:** dùng `ErrorUtils.setGlobalHandler` gửi `client_error` (giới hạn số lần như web, không gửi stack có dữ liệu người chơi). Không thêm SDK mới như Sentry: việc chọn nhà cung cấp do Huy quyết.
- **Bảng `users`:** thêm cột `created_at`, chỉ điền cho tài khoản tạo từ nay.
- **Allowlist server:** thêm `fontScale` và metadata cập nhật mà app 1.0.1 đang gửi, nếu không chứa dữ liệu cá nhân. Ghi rõ giá trị.
- **Admin:** thêm DAU/WAU theo ngày VN, tách web/native, loại `research_flags`.

## Báo cáo
- **Script chỉ đọc** (file mới trong thư mục này), đọc snapshot SQLite và in số tổng hợp:
  - D1 theo `first_source` (web/native).
  - Số `app_first_open` mỗi ngày theo `launchLink`.
  - Tỷ lệ share theo `method`/`outcome`.
  - Số người trong mỗi nhánh thí nghiệm.
- Ghi mốc giờ VN và đơn vị (visitor). Không in dữ liệu thô.

## Kiểm thử
- **Test server:**
  - Bảng nguồn: dòng đầu không bị ghi đè; visitor đến lại bằng link khác thì chỉ đổi `last_*`.
  - Chia nhóm: cố định theo visitor, đúng tỷ lệ (mô phỏng), thí nghiệm tắt thì không chia.
  - Migration chạy trên bảng kiểu production.
- **Test native:** `parseAppLink` đủ các dạng; `app_first_open` chỉ gửi một lần.
- **TypeScript và suite:**
  - TypeScript app/server sạch.
  - Chạy đủ suite. Tách riêng các lỗi cũ đã có sẵn (`test:training-net`, `test:training-library-v2-net` 503); không tính chúng là lỗi mới.
- **Staging:**
  - Mở `/r/<mã>` và link `/?c=` bằng visitor mới, kiểm tra đủ trường.
  - Link 1v1 `/vs/` trên web vẫn vào phòng như cũ.
  - Ghi rõ những gì chưa kiểm được: iPhone thật, AASA thật trên iOS, bản native chưa build.
- Staging dùng DB và backend riêng. Không ghi credential vào tài liệu.

## Kết thúc
- **Báo cáo** trong `outputs/tracking-fixes-<ngày>/README.md`:
  - Commit và nhánh web/native.
  - Kết quả test thật.
  - Điều kiện bật AASA `/vs/*`.
  - Lệnh rollback.
- **Cập nhật** một dòng trong `CURRENT.md` và mục liên quan trong `docs/analytics/README.md`: trường/bảng mới và mốc bắt đầu có dữ liệu.
- **Hỏi Huy** trước khi đưa production. Gom chung với đợt production trong ngày nếu có.

## Không làm
- Không đổi luật chơi, bảng câu hỏi, cách tính điểm, thiết kế hay thứ tự popup đã chốt.
- Không thêm SDK quảng cáo hay đo lường bên thứ ba.
- Không thu thêm dữ liệu cá nhân, chữ tự do hay IP.
- Không bật AASA `/vs/*` lên production, không bật thí nghiệm nào.

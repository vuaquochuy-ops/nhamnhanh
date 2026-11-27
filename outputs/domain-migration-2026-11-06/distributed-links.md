# Link đã phát tán khi đổi domain — Plan chi tiết (Draft)

06/11/2026 · Bổ sung cho [README.md](README.md). **Tài liệu này thay thế mục 1d và 3b của README** ở các điểm khác nhau (đánh dấu ⚠️ SỬA). Chưa code/deploy. Đối chiếu code `game/` ref `origin/main` ngày 06/11.

---

## 1. Người chơi đi vào game bằng những "cửa" nào

| # | Cửa vào | Ví dụ | Đặc điểm kỹ thuật (đã đọc code) |
| --- | --- | --- | --- |
| A | Link trần trong bài/bio/QR | `nham-nhanh.vercel.app/?utm_source=threads` | Trang HTML của Vercel; nguồn đọc từ query (`readAttribution`: `ref, arrival, utm_*`) |
| B | Link nghiên cứu/khảo sát | `nham-nhanh.vercel.app/r/AbC123` | Vercel proxy sang Railway → **server đếm 1 lượt bấm rồi 302** về `researchSite()` (đang cứng domain cũ) kèm `ref` + `arrival` |
| C | Link mời phòng nhóm | `/?group=123456&utm_source=friend&utm_medium=group_invite` | Mã phòng đọc từ query |
| D | Link mời 1v1 | `/?vs=123456&utm_source=friend&utm_medium=versus_invite` | Như trên |
| E | Mở trong Zalo/Facebook/Threads/Instagram/TikTok | bất kỳ link trên, mở bên trong app MXH | Game nhận diện trình duyệt trong app, mời/tự chuyển sang Safari/Chrome bằng mã `h=` (Android tự mở Chrome qua `intent://`, iOS mời người chơi bấm) |
| F | Icon ngoài màn hình chính (PWA) | `/?src=homescreen` | Gắn cứng domain cũ, không chuyển được |
| G | App iOS, trang hỗ trợ/quyền riêng tư | `/privacy.html`, `/support.html` | Trang tĩnh; App Store trỏ vào |
| H | Ảnh xem trước khi dán link | Zalo/FB/Threads đọc `og:title`, `og:description` | Hiện **không có `og:image`**; bot không chạy JavaScript |

Lưu ý tốt: tracking **không dùng `document.referrer`** (đã grep), nguồn chỉ đọc từ query → chỉ cần giữ nguyên query là nguồn đúng.

---

## 2. Thiết kế chuyển nhà mới (⚠️ SỬA so với README 1d)

### 2.1 Ý tưởng chính: chuyển **trước khi game tải**, bằng một đoạn script nhỏ trong `index.html`
Thiết kế cũ trong README cho game tải xong rồi mới chuyển → người chơi cũ phải tải **2 lần** gói game (khoảng hơn 1 MB, vì 2 domain không dùng chung bộ nhớ đệm) và nhìn thấy game khởi động 2 lần. Không seamless.

Thiết kế mới: đặt một script nhỏ (vài KB, chạy ngay) ở đầu `public/index.html`, **trước** khi nạp gói game. Script quyết định trong tích tắc:

```
Đang ở domain cũ?  ── không ──► tải game bình thường (domain mới không bao giờ chuyển ngược)
        │ có
Cờ chuyển nhà bật? ── không ──► tải game bình thường
        │ có
Thuộc diện bỏ qua? (mục 2.3) ── có ──► tải game bình thường ở domain cũ
        │ không
Máy này có dữ liệu Nhẩm Nhanh trên domain cũ không? (đọc localStorage: visitor:v1 và các khóa chuyển được)
   ├─ KHÔNG (người mới — phần lớn người bấm link phát tán)
   │     └► chuyển NGAY sang nhamnhanh.com + giữ nguyên path + query, thêm mv=fresh
   │        Không gọi server, không tạo visitor, không gửi event nào ở domain cũ.
   │        Thêm thời gian: ~1 lần tải HTML (~0,2–0,4 s).
   └─ CÓ (người chơi cũ)
         └► gọi /api/domain-move/create (cùng domain → cookie đi kèm), timeout 2 s
              ├─ thành công → chuyển sang nhamnhanh.com + path + query + dm=<mã>
              └─ lỗi/timeout → ở lại domain cũ, tải game bình thường, lần sau thử lại
```

Trong lúc script chạy, màn hình là **màu nền splash hiện tại** (`#DCE4EE`) giống hệt lúc game đang tải → người chơi không thấy gì khác thường.

### 2.2 Ở domain mới khi đến với `dm=<mã>`
1. Việc **đầu tiên**: xóa `dm` khỏi thanh địa chỉ (`history.replaceState`) để mã không bị chia sẻ/chụp màn hình.
2. Gọi `/api/domain-move/redeem`: server cấp cookie **cho đúng chủ cũ** (khách hoặc tài khoản đăng nhập), trả dữ liệu khách + `visitor:v1` + mã phiên tracking.
3. Ghi dữ liệu vào máy (lưu biên nhận trước, chống ghi đôi — giống `applyReceived` hiện có), đặt `visitor:v1` = visitor cũ **trước khi** gửi bất kỳ event nào.
4. Gửi event `domain_move action=redeemed`. Sau đó game chạy tiếp như bình thường.
5. Nếu redeem lỗi: thử lại 3 lần trong ~6 s (vẫn splash). Vẫn lỗi → lưu mã vào `sessionStorage`, cho chơi như khách tạm, thử lại ngầm khi có mạng trong thời hạn mã; thành công thì gộp vào chủ cũ (cơ chế `guest_aliases` đã có). Ghi `failed reason=...`.

### 2.3 Khi nào **không** chuyển (ở lại domain cũ, vẫn chơi đầy đủ)
| Trường hợp | Lý do |
| --- | --- |
| Mở từ icon màn hình chính (standalone) | Chuyển sẽ bật ra Safari, mất cảm giác app |
| Đang có phòng nhóm/1v1 dang dở (`group:room:v1`…) **và** link không mang mã phòng mới | Không làm đứt ván đang chơi |
| Đường dẫn `/admin`, `/api/*`, `/r/*`, `/.well-known/*`, `/privacy*`, `/support*` | Không phải trang game |
| URL đã có `mv=` hoặc `dm=` | Chống vòng lặp |
| Đã lỗi ≥ 2 lần trong 24 h trên máy này | Không làm chậm mãi một người |

⚠️ SỬA: **trình duyệt trong app (Zalo/FB/Threads…) KHÔNG còn bị bỏ qua.** Vì chuyển xảy ra trước khi game tải, người bấm trong Zalo sẽ được chuyển sang nhamnhanh.com ngay trong Zalo, rồi luồng "mở bằng Safari/Chrome" chạy **ở domain mới**. Kết quả: không bao giờ phải nhảy 2 lần, và không cần sửa luồng escape để trỏ sang domain khác (bỏ yêu cầu đó trong README 3b).

---

## 3. Từng loại link — chuyện gì xảy ra

**A. Link trần (bài, bio, QR in, quảng cáo):** người mới → chuyển ngay, nguồn `utm_*`/`ref` giữ nguyên trong query. Người cũ → mang dữ liệu sang. Không cần sửa bài cũ.

**B. Link `/r/` (⚠️ SỬA — điểm nguy hiểm nhất):** README cũ ghi "server 302 về `PUBLIC_SITE_URL`". **Sai**: chuyển ở server thì người chơi cũ bị đưa thẳng sang domain mới mà **không qua domain cũ** → script chuyển nhà không chạy → mất tiến độ + bị đếm thành người mới.
Đúng phải là: **`/r/` trả về chính domain mà người đó bấm.** Bấm link `/r/` cũ → về domain cũ (giữ `ref`, `arrival`) → script ở mục 2 lo phần chuyển. Bấm link `/r/` mới → về domain mới.
Cách làm: trong `vercel.json` dùng rewrite có điều kiện `has: [{type:"host", value:"nham-nhanh.vercel.app"}]` để thêm `site=legacy` khi proxy `/r/:code`; server đọc `site` để chọn điểm đến (chỉ chấp nhận 2 giá trị trong danh sách cho phép, không nhận URL tùy ý → tránh lỗ hổng "open redirect"). Lượt bấm vẫn chỉ đếm 1 lần ở server (`research_arrivals`), `arrival` đi theo query nên không đếm đôi.
Link `/r/` **mới tạo** trong admin (`researchAdmin.ts:274`) đổi sang `PUBLIC_SITE_URL`.

**C, D. Link mời phòng/1v1:** mã phòng nằm trong query → được giữ khi chuyển. Người được mời là người mới → chuyển ngay (~0,3 s) rồi vào phòng. Người chủ phòng tạo link sau nấc B sẽ phát link domain mới. Trường hợp chủ phòng ở domain cũ (icon màn hình chính) và bạn vào từ domain mới: **cùng server, cùng mã phòng → vẫn vào cùng phòng** (Codex phải test chéo domain).

**E. Zalo/FB/Threads:** như mục 2.3 — chuyển trong app trước, escape sau, ở domain mới. Android: `intent://` mở Chrome trỏ domain mới. iOS: menu "Mở bằng Safari" của Zalo/FB lấy URL hiện tại = domain mới.

**F. Icon màn hình chính:** ở lại domain cũ, chơi bình thường mãi (API qua proxy cũ, CORS cho phép). Không ép.

**G. App iOS cũ, trang hỗ trợ/quyền riêng tư:** trang tĩnh không có script chuyển → vẫn mở ở domain cũ, không vấn đề. App iOS cũ tạo link mời domain cũ → người nhận đi cửa C/D, vẫn ổn.

**H. Ảnh xem trước:** bot không chạy JS nên vẫn đọc trang domain cũ như trước. Thêm `og:url` + `<link rel="canonical">` = domain mới. Zalo/FB lưu cache xem trước theo URL → link cũ vẫn hiện như cũ.

---

## 4. Rủi ro — xếp theo mức ảnh hưởng tới người chơi

| # | Rủi ro | Người chơi thấy gì | Khả năng | Cách chặn | Cách phát hiện |
| --- | --- | --- | --- | --- | --- |
| R1 | Link `/r/` chuyển thẳng domain mới ở server | Mất tiến độ, bị đăng xuất | **Chắc chắn nếu làm như README cũ** | Mục 3B: `/r/` về đúng domain đã bấm | Test: bấm `/r/` cũ trên máy có dữ liệu |
| R2 | Redeem lỗi ở domain mới (server 502 khởi động ~4 phút sau deploy) | Vào game thấy như máy mới | Thấp, tăng khi deploy | Không bật/đổi cờ trong 10 phút sau deploy; create lỗi thì ở lại; redeem thử lại + thử ngầm (2.2.5) | `failed` theo reason; cảnh báo nếu > 3 % |
| R3 | Vòng lặp chuyển qua lại | Trang nhấp nháy, không vào được | Thấp | Domain mới không bao giờ chuyển; `mv`/`dm` chặn lặp; `location.replace` để nút Back không quay vòng | Test Back; đếm `redirected` > `redeemed` bất thường |
| R4 | Mã `dm` lộ (chụp màn hình, copy link) → người khác vào tài khoản | Rủi ro bảo mật | Thấp | Xóa `dm` khỏi URL ngay; dùng 1 lần; hạn 15 phút; chỉ lưu hash; `Referrer-Policy: no-referrer` | Log redeem lần 2 (410) |
| R5 | Người cũ quay lại domain cũ bằng link khác sau khi đã chuyển → dữ liệu cũ bị gộp đè dữ liệu mới | Kỷ lục/lịch sử lùi | Trung bình | Trước khi chuyển, đánh dấu `domain-moved:v1` ở domain cũ; lần sau chỉ chuyển "trần" (như người mới, không mang snapshot) — cookie ở domain mới đã có sẵn | Test: chuyển, chơi thêm ở domain mới, bấm link cũ lần nữa |
| R6 | Đã có dữ liệu ở **cả hai** domain (vd đã tự vào nhamnhanh.com trước) | Một bên "biến mất" | Thấp | Redeem gộp bằng `mergeSnapshot` + `guest_aliases` (đã có cho 2 trình duyệt); tài khoản đăng nhập khác nhau ở 2 domain → giữ tài khoản ở domain mới, không gộp, ghi `reason=account_conflict` | Ca test riêng |
| R7 | Chậm thêm khi mở link | Chờ splash lâu hơn | Chắc chắn, nhỏ | Người mới +0,2–0,4 s; người cũ +create (~0,7 s đo 06/11) + redeem; timeout create 2 s | p95 thời gian tới ván đầu theo `host`; mục tiêu tăng < 1,5 s |
| R8 | Mất nguồn tracking | Không (ảnh hưởng số liệu) | Thấp | Giữ nguyên toàn bộ query; không dùng referrer | So % phiên có `utm_source` trước/sau |
| R9 | Đếm đôi người dùng | Không (số liệu sai) | Trung bình nếu làm sai | Người mới: không tạo visitor ở domain cũ; người cũ: mang visitor sang; không gửi event nào ở domain cũ khi đã quyết định chuyển | Visitor mới/ngày quanh ngày bật; visitor có event ở cả 2 host ≈ số `redeemed` |
| R10 | localStorage bị chặn (chế độ riêng tư, vài webview) | Không | Thấp | Coi như người mới → chuyển trần (đằng nào cũng không có dữ liệu) | `mv=fresh` + cờ `storage_blocked` |
| R11 | Rollback chậm (cờ nằm trong bản build) | Nếu lỗi, kéo dài vài phút | Thấp | Rollback = đổi env + redeploy Vercel (~2–4 phút); domain mới vẫn chạy nên người đã chuyển không bị ảnh hưởng | — |
| R12 | Quảng cáo đang chạy bị duyệt lại nếu sửa link | Quảng cáo dừng tạm | Chỉ khi anh sửa | Không sửa link quảng cáo đang chạy | — |
| R13 | Google hiểu nhầm 2 trang trùng nhau | Không | Thấp | `canonical` = domain mới | Search Console (ngoài phạm vi) |

---

## 5. Đo lường riêng cho link phát tán

Event `domain_move` (domain cũ ghi `created/skipped/failed`; domain mới ghi `redeemed/failed`), cộng 2 trường trên mọi event:
- `host` — domain đang chạy.
- `entryHost` + `mv` (`fresh` / `data` / không có) — lượt vào này bắt đầu từ domain nào, chuyển kiểu nào.

Câu hỏi trả lời được mỗi ngày (giờ VN, loại visitor QA):
1. % lượt vào còn qua link cũ, chia theo `utm_source`/`ref`/`utm_medium` → kênh nào nên cập nhật link.
2. Tỷ lệ chuyển thành công người cũ = `redeemed` / `created` (mục tiêu ≥ 97 %).
3. Thời gian thêm p50/p95 theo `mv`.
4. Link `/r/`: số bấm (server) so với số `arrival` đến được game — không được giảm so với trước khi bật.

---

## 6. Ma trận test bắt buộc (staging, máy thật)

Mỗi ô ghi: visitor trước/sau, còn dữ liệu không, còn đăng nhập không, nguồn ghi được, thời gian.

| Cửa vào | Máy mới | Máy có dữ liệu khách | Máy đã đăng nhập | Đã chuyển rồi, bấm lại link cũ |
| --- | --- | --- | --- | --- |
| A link + utm (Safari iPhone) | | | | |
| A link + utm (Chrome Android) | | | | |
| B `/r/` cũ | | | | |
| B `/r/` mới | | | | |
| C mời nhóm (chủ ở domain mới, khách ở link cũ) | | | | |
| C mời nhóm (chủ ở icon PWA domain cũ, khách domain mới) | | | | |
| D mời 1v1 | | | | |
| E Zalo iOS / Zalo Android | | | | |
| E Facebook iOS / Threads iOS | | | | |
| F icon màn hình chính | không chuyển | không chuyển | không chuyển | không chuyển |
| G `/privacy.html` | không chuyển | | | |

Cộng thêm: tắt server lúc create → ở lại chơi được; tắt server lúc redeem → thử lại rồi gộp sau; bấm Back sau chuyển; dán link vào Zalo/FB xem ảnh xem trước.

---

## 7. Việc của Huy

1. **Trước khi Codex xong nấc A:** chưa đăng link `nhamnhanh.com`.
2. **Từ nấc B:** bài/bio/QR mới dùng `https://nhamnhanh.com/...`, giữ quy ước utm/ref.
3. **Không sửa** bài cũ, QR đã in, quảng cáo đang chạy.
4. Khi rảnh: đổi link bio, bài ghim; App Store đổi URL ở lần nộp version sau.
5. **Không bật/đổi cờ trong vòng 10 phút sau mỗi lần deploy server** (tránh R2).

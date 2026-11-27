# Prompt Codex: SEO nền tảng nhamnhanh.com (09/11/2026)

Đưa nguyên khối dưới đây cho Codex. Phần design 4 trang do chat khác làm ở worktree `work/seo-design-20261109`; prompt này không đụng tới.

```
Bạn làm việc trong repo Nhẩm Nhanh (/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh). Đọc AGENTS.md, CURRENT.md, docs/engineering/source-map.md, docs/engineering/releases.md, docs/growth/seo-plan-2026-11-09.md (mục 1–5, 7) và docs/growth/seo-design/README.md (mục "Ranh giới").

MỤC TIÊU: để Google hiểu và hiển thị nhamnhanh.com tốt hơn. Vào "/" vẫn mở thẳng game. Bạn chỉ làm PHẦN NỀN TẢNG (mục 4A của plan). KHÔNG làm 4 trang phụ, seo.css, og-image.png: chat design đang làm ở work/seo-design-20261109 (nhánh claude/seo-design-20261109). Không sửa các file đó.

CHECKOUT: tạo worktree mới trong work/ (ví dụ work/seo-foundation-20261109), nhánh codex/seo-foundation-20261109, dựa trên main production hiện tại (fetch rồi kiểm HEAD, lúc soạn là 9cef9f3). Không merge staging vào main. Giữ nhánh và file untracked của chat khác.

VIỆC CẦN LÀM (đều trong game/public/ của worktree):
1. public/robots.txt: Allow toàn bộ, Disallow /admin và /api/, dòng Sitemap: https://nhamnhanh.com/sitemap.xml.
2. public/sitemap.xml: chỉ domain https://nhamnhanh.com. Gồm "/" và 4 trang: /about/, /how-to-play/, /leaderboard/, /download/ (có dấu "/" cuối, khớp canonical của các trang đó), có lastmod (ngày hôm nay). Không đưa privacy/support.
3. public/index.html, chỉ phần <head> và <noscript>:
   - canonical https://nhamnhanh.com/, og:url, og:type=website, og:locale=vi_VN, og:site_name, og:image https://nhamnhanh.com/og-image.png (+ width 1200, height 630), twitter:card=summary_large_image;
   - viết lại title (dưới 60 ký tự) và meta description (dưới 155 ký tự) rõ hơn, giữ tên "Nhẩm Nhanh" và giọng hiện tại, đồng bộ og:title/og:description;
   - JSON-LD (WebSite + Game hoặc WebApplication), chỉ thông tin có thật, không bịa đánh giá hay số liệu;
   - mở rộng <noscript>: vài câu mô tả thật về game và link tới /about/, /how-to-play/, /leaderboard/, /download/ (Google đọc được; người chơi bật JS không thấy gì khác).
   TUYỆT ĐỐI KHÔNG sửa đoạn script "người gác cổng" chuyển domain và màn chờ "Đang mở Nhẩm Nhanh…" trong index.html.
4. STAGING phải bị chặn lập chỉ mục (staging.nhamnhanh.com không được vào Google): robots.txt Disallow: / và noindex (meta robots hoặc header X-Robots-Tag). Chỉ đặt ở nhánh staging (staging có cấu hình riêng: Railway Dockerfile.staging, vercel.json riêng), KHÔNG để lọt sang nhánh production. Kiểm bằng curl trên staging.

RÀNG BUỘC: không thêm cleanUrls hay đổi rewrites trong game/vercel.json (/admin, /r/:code, /api/*); không đổi logic chuyển domain, đăng nhập, API; không TestFlight/App Review; không ghi Android/Google Play; không dùng dữ liệu người chơi; không bịa số liệu.

KIỂM THỬ (ghi kết quả thật, nêu rõ cái nào chưa chạy):
- npx expo export --platform web thành công; dist/ có robots.txt và sitemap.xml; index.html có đủ thẻ ở mục 3, JSON-LD parse được (JSON hợp lệ), title/description đúng độ dài.
- "/" vẫn vào thẳng game, không lỗi console; chuyển domain, đăng nhập, /r/:code không đổi.
- Staging: robots.txt chặn toàn bộ, có noindex; production build thì KHÔNG có noindex.
- Chạy test liên quan theo hướng dẫn repo (scripts/test-all.py), ghi test nào chưa chạy.
- Các URL trong sitemap chỉ trả 200 khi nhánh design đã được ghép. Trên staging, cherry-pick cả nhánh claude/seo-design-20261109 (sau khi chat design commit) rồi mới kiểm 4 URL; nếu nhánh design chưa commit, ghi rõ "4 URL chưa kiểm" thay vì bỏ qua. Không tự sửa file design.

PHÁT HÀNH: làm staging trước và báo Huy kết quả trước 23:30 VN hôm nay. Chuẩn bị sẵn nhánh production (dựa trên main, commit rõ ràng, dễ cherry-pick), ghi vào danh sách chờ trong CURRENT.md kèm cách rollback (revert commit). KHÔNG đẩy production, KHÔNG push main: Huy tự theo dõi, tự gom với các nhánh chờ (claude/move-huge-20261109, claude/practice-keypad-20261109, nhánh design) và tự đẩy, dự kiến 00:00 rạng 10/11. Ghi sẵn danh sách Huy kiểm sau khi đẩy: /robots.txt và /sitemap.xml trả 200 đúng domain; từng URL trong sitemap trả 200; "/" vào thẳng game; console sạch; API/DB health như các lần trước.

KHI XONG báo: nhánh/commit production và staging, URL staging, kết quả từng kiểm thử, giới hạn chưa thử (máy thật, công cụ xem trước chia sẻ Facebook/Zalo chỉ thử được sau khi lên production), và cập nhật CURRENT.md cùng docs/engineering/releases.md.
```

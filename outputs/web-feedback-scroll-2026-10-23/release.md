# Sửa thẻ góp ý đứng yên trên trang chủ desktop

Ngày23/10/2026, Huy yêu cầu sửa trực tiếp web chính thức sau khi báo thẻ góp ý đứng yên khi cuộn.

Nguyên nhân: nhánh desktop trong MenuScreen render DesktopMenu (ScrollView) rồi render Feedback/LegalLinks thành sibling bên ngoài vùng cuộn. Vì vậy hai phần cuối chiếm chỗ cố định trong khung nhìn và thu nhỏ phần menu cuộn.

Sửa: DesktopMenu nhận footer ReactNode và render sau hai cột bên trong ScrollView. MenuScreen truyền Feedback+LegalLinks vào footer. Mobile và nội dung khảo sát giữ nguyên. Chỉ sửa hai file giao diện.

Commit bf9a797, branch local codex/home-feedback-scroll-20261023, đã push HEAD:main theo yêu cầu trực tiếp của Huy. Checkout game-web/ riêng trong hub; game/ và checkout staging cũ giữ nguyên. Working tree game-staging đã hoàn lại bản nháp footer, không push thay đổi này lên staging.

Kiểm tra: TypeScript, git diff --check, Expo web export production qua; localization UI248actualscreenrenders Việt/Anh qua. Chưa xác minh giao diện thật sau sửa: browser review từ chối mở localhost4320 vì hết usage limit, không phải người dùng từ chối. Không dùng công cụ khác để vượt chặn browser. Theo dõi deployment qua GitHub Vercel status và HTTP tĩnh là xác minh phát hành, không thay thế kiểm tra cuộn trực quan.

Vercel GitHub status đã SUCCESS: deployment4B9fwS4CfJgiNQzKHP6Extxz8K3K. URL https://nham-nhanh.vercel.app/ . Push main cũng tự kích hoạt Railway backend deployment8b775ea1-0de1-443a-aa76-91e5354546f6; đã SUCCESS. Không đổi source backend hoặc database.

HTTP public chính thức trả200 từVercel, cacheMISS, bundle `index-9b77510fa4e21457b39daed9bd0614db.js`. CảVercel vàRailway statuscho commitbf9a797 đãsuccess.

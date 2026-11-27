# BXH Nước Rút theo bậc · web

Status: Huy đã chốt, đã triển khai staging, chưa production.

Nguồn: yêu cầu Huy trong chat01/11/2026 sau ba đợt production; [brief](../../outputs/codex-handoff-sprint-leaderboard-2026-10-31/CODEX_BRIEF.md). Tổng xếp bậc cao trước/time thấp trước; Bậc1–5 cùng bộ đề hiện hành; chỉ tài khoản; cache hiện hạng ngay/mở bậc đang xếp hạng; mục tiêu Top gần nhất; giữ Gần bạn; 👑; giữ bố cục đền. Không đổi luật/điểm/dữ liệu người chơi.

[Release và giới hạn](../../outputs/sprint-leaderboard-tiers-2026-11-01/README.md): featurefa013a9, staging1cf7665. Chỉ khi Huy ra lệnh riêng mới production; bắt đầu từmain mới saufetch. API khôngtier giữ legacy để tương thích native/client cũ, web mới dùngtier; native riêng. Thử lại10sreadiness trong2test harness vì coldstart4,33s vượt giới hạncũ3–4,5s; không nới assertion sản phẩm.

## Production theo lệnh riêng · 01/11/2026

Huy: “Ok triển khai lên production đi, nhớ QA thật kỹ xem các deploy vừa đẩy lên có ảnh hưởng gì đến trải nghiệm người dùng không”. Đã phát hành main **fa013a9**, Vercel/RailwaySUCCESS, QA hoàn tất16:23VN. [Bằng chứng/giới hạn/ảnh hưởng](../../outputs/sprint-leaderboard-production-2026-11-01/README.md). Cógiánđoạnbackup/startup và1bundle404lúcrollout; sauổnđịnh3mode/lưuván/67/375+1280/VIEN/cacheofflinePASS. Copysẵnhoàkỷlục“kém0”ghiriêng,chưahotfix. Staging1cf7665/nativegiữriêng.

# Growth và phân phối

26/11 — **Organic Mỹ giai đoạn 1, Draft:** [kế hoạch kênh, bài tuần 1, link `ct`, tracker](../../outputs/us-organic-growth-2026-11-26/README.md). Threads chính 2 bài/ngày, TikTok+Reels 1 video/ngày, X tùy chọn; 5 kiểu K1–K5; giữ 2 kiểu tốt nhất mỗi tuần. Chưa đăng. Huy chốt 26/11: chưa gắn link App Store tới khi 1.0.3 lên Store.

06/11 — **Plan growth + kiếm tiền, Draft:** [plan](growth-monetization-plan-draft.md). Snapshot 13:38:47 VN: 12.570 thiết bị có nhập số, ~1.030 người chơi/ngày (TB 7 ngày), D7 1,4–3%. Đề xuất giữ chân → kênh đều → thử trả tiền → bật kiếm tiền; 500 triệu/tháng cần 25–50 lần quy mô hiện tại. Chờ Huy chốt 5 câu hỏi; chưa code.

31/10 — **Prototype hướng thách đấu thành tích liền mạch, Draft:** [bản mới và QA](../../outputs/challenge-story-prototype-2026-10-31/README.md). Theo Huy sau phản hồi prototype mời phòng rối/ý tưởng chỉ thêm nút quá nhỏ. Huy gửi43s→Bình chơi/vượt39s→Bình gửi mốc39s choChi; tự chuyển ngữ cảnh, không điều khiển3máy. Source webc2e6ebf đã có challenge/ghost bất đồng bộ; bản mới làm rõ journey, chưa sửa runtime hoặc chứng minh growth. Toàn fixture, không query mới/production deploy.

31/10 — **Prototype tương tác A→B→C, Draft:** [mở và kiểm tra](../../outputs/versus-invite-prototype-2026-10-31/README.md). Mời→landing→room/ready→ván mẫu→kết quả→mời tiếp; component web thật + state/server/share fixture, có nhánh host vắng/hết hạn/đã nhận và graph activation local. Chưa triển khai durable invite/measurement thật hoặc xác nhận growth; không query dữ liệu mới.

31/10 — **Đề xuất luồng mời bạn 1v1, Draft:** [flow và cách đo A→B→C](versus-invite-loop-draft.md). Link lời mời bền tách phòng live, vào thẳng web, CTA Mời bạn khác sau trận đầu; đo edge server/identity, lớp người mới, R7/K7 có cả người không share, và thử nghiệm riêng CTA. Dựa phân tích snapshot16:59:17VN đã có; không query mới, chưa code/duyệt tham số/push/deploy.

Mốc tổng hợp: 22/10/2026. Số dưới đây là snapshot lịch sử từ chat, không phải query mới.

## Nguồn thực thi

[Kế hoạch 10K — Google Sheet](https://docs.google.com/spreadsheets/d/1Wac_GxQ56uxtXU2R1YG3D2G6LKxwj7zzPQ8NppAM9JI/edit): hai tab Kế hoạch và Số liệu nguồn. Chat **Plan Nhẩm Nhanh growth to 10K** xác nhận đã tạo/cấp quyền; Sheet là nơi cập nhật tiến độ thực thi, hub giữ định hướng và link.

[Sheet nguồn ngày 13/10](https://docs.google.com/spreadsheets/d/1WOeW8HZSOUv0weqTT0y-l7b66eXI-jNvP29Qpdhht2Y/edit?gid=1289846100) được chat đó báo đã đọc cùng 5 bài Threads. Chưa mở lại nội dung Sheets trong migration này.

Mục tiêu người dùng nêu: 10K tới 31/10. Snapshot 11:26 VN 22/10 trong chat growth: 5.361 thiết bị sau lọc 16 test; thiếu 4.639, cần xấp xỉ 516/ngày trong 23–31/10. 77% thiết bị mới gắn nguồn bài intro. Đây là attribution theo link/browser, không chứng minh người duy nhất hay nguyên nhân từ một bài.

## Framework làm content

[Framework làm content](content-framework.md) (Huy dựng, 30/10/2026; đưa vào hub 31/10) là khung mặc định khi viết, gắn nhãn hoặc phân tích bài Threads/content cho Nhẩm Nhanh: 3 tầng hành vi mục tiêu → động lực → delivery, tách riêng biến phân phối; mục 5 về khe hở comment; mục 7 quy trình gắn nhãn/validate; mục 8 case Nhẩm Nhanh với số liệu đến 28/10; mục 9 hướng content acc huy.cuunao và lịch test 2 tuần (kế hoạch, chưa có kết quả). Khi phân tích số mới vẫn kéo snapshot mới theo docs/analytics/README.md, không dùng lại số trong framework như số hiện tại.

## Các hướng đang thử/thảo luận

- Biến thể câu chuyện intro + gameplay, đo link riêng từng thử nghiệm.
- Nhóm bạn/văn phòng và CLB/cộng đồng, rủ vào chơi cùng; chưa coi là vòng phân phối đã chứng minh.
- Creator và video tình huống chơi thật; TikTok effect là một bet đang phát triển.
- Link thách đấu sau kết quả và nội dung Việt/Anh.
- Các kịch bản ads/quốc tế/doanh thu trong chat là giả thuyết cần đo, chưa phải roadmap đã triển khai.

Mã link, điểm đến, mốc distribute và bài nguồn có trong hệ thống research/admin. Giữ mã riêng mỗi thử nghiệm, đọc quy tắc attribution/test từ game/docs/ANALYTICS_ACCESS.md và README chuyên phần distribute.

## Ngân sách và hợp tác

Huy đã nói chưa có ngân sách mời KOL ở chat **Soạn email mời KOL chơi effect**. Mức trần 300k/giá theo view trong chat phân phối là gợi ý đàm phán, không phải ngân sách/đề nghị đã được Huy chấp nhận. Không coi các đề xuất trong chat là hợp đồng hoặc thư đã gửi.

## TikTok effect

Spec tham chiếu: sources/effects/classic-update-spec.md, head-tilt-project-spec.md, two-effects-spec.md và ảnh CTA. Chat **Respond to greeting** thuộc Effect House là đầu mối project thực. Các lượt gần nhất có nhắc “bản đã duyệt” nhưng trạng thái effect live hiện tại chưa xác minh. Không submit/sửa effect chỉ từ việc gom context.

Nguồn video/cover/mascot cũ được lập chỉ mục; một phần ở thư mục ChatGPT project cũ ngoài Documents/Codex, xem nguồn chat **Plan game distribution and testing**.

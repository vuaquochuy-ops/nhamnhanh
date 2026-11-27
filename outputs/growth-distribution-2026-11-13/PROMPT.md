# PROMPT cho Codex: đo giới thiệu (mã người mời, chia sẻ Nhóm) + thẻ thách đấu sau ván

**Trạng thái: Draft, chờ Huy duyệt trước khi giao.** Bối cảnh và số căn cứ: [README](README.md). Đây là phạm vi **code + test + staging**; **không deploy production, không push main, không upload TestFlight/App Review**. Production gom một lần/ngày, giờ ít người, cần Huy duyệt riêng.

## Trước khi làm
1. Đọc `CURRENT.md`, `AGENTS.md`, `docs/growth/versus-invite-loop-draft.md`, `game/docs/VERSUS_CONNECTION.md`, `game/docs/GROUP_CONNECTION.md`, `game/docs/ANALYTICS_ACCESS.md`, `docs/decisions/2026-11-13-link-destination-blitz.md`.
2. Xác định checkout/nhánh/HEAD và working tree; tạo worktree riêng từ `main` mới nhất (không `771986b` cũ). **Không đụng** nhánh/worktree `work/analytics-timeout-20261112` hay file untracked của chat khác.
3. Tìm trong code hiện tại (đừng đoán): link mời 1v1 và Nhóm đang tạo URL thế nào và gắn `source` ra sao (`medium: invite…`); bảng `research_links`, `research_arrivals`, `research_events`; chỗ người chơi bấm chia sẻ/copy; luồng challenge/ghost đã có (commit `c2e6ebf` trong tài liệu prototype).

## Mục tiêu đo
Hiện **không nối được người mời → người được mời**, **không đo chia sẻ link Nhóm**, nên K chỉ là tỷ lệ thô (~0,13). Cần đo được: K thật, chuỗi thế hệ 2, và phễu từng bước của Nhóm (D1 chỉ 2,1%).

## Phần A (bắt buộc): mã người mời + cạnh giới thiệu
- Mọi link mời (1v1, Nhóm) mang **mã người mời mờ (opaque)**, ngẫu nhiên, **không chứa** tên, user id, visitor id, mã khôi phục hay quyền chủ phòng. Mã tra ra inviter ở server.
- Bảng mới (migration có sẵn kiểu nâng bảng an toàn như lần `research_links` blitz; transaction, không mất dòng cũ): `referral_edges` gồm `inviter_visitor`, `invitee_visitor`, `link_kind` (versus/group/challenge), `code`, `first_seen_at`, `first_answer_at` (null cho tới khi invitee gửi ít nhất một đáp án engine nhận), `finished_game_at`.
- Mỗi invitee tối đa **một parent**: chọn lời mời có `first_seen` sớm nhất; các lần chạm khác giữ làm hỗ trợ, không tăng tử số chính. Không lập cạnh nếu invitee = inviter hoặc đã có lịch sử gameplay trước đó (đếm riêng thành `returning`, không phải người mới).
- Loại QA/test theo cờ `research_flags` và `work/analytics/qa-test-identities.txt` khi báo cáo, như `viral_k.py` đang làm.
- Không đưa mã/danh tính vào URL dạng đọc được; query string tự khai không được tin làm owner.

## Phần B (bắt buộc): đo chia sẻ link Nhóm và phễu
Ghi sự kiện (tên theo quy ước hiện có, đặt cùng nơi với `versus_invite`): `group_invite` hành động `share_open`, `share_complete` (nếu API trả được; nếu không thì `share_attempt`), `copy_link`; `link_open` (người nhận mở link, GET chưa chiếm chỗ); `room_join` từ link; `first_answer`; `game_finish`. Mỗi sự kiện mang mã người mời (qua server, không từ client tự khai).
Mục đích: tách xem Nhóm rò ở đâu: không ai gửi / bạn không vào được phòng (phòng hết hạn, host vắng, phòng RAM mất sau restart) / vào rồi bỏ trước ván đầu. Báo cáo theo bước, tách web/native.

## Phần C (cờ tắt mặc định): thẻ thách đấu sau ván
Chỉ làm sau khi A và B qua test. Đặt sau **cờ tính năng, mặc định tắt**; A/B 50/50 theo visitor chỉ khi Huy bật.
- Sau kết quả ván Nước Rút/Cháy Não: một nút phụ **“Thách bạn”**, không chen popup trước kết quả, không bắt chia sẻ để xem kết quả/chơi tiếp. Copy mẫu: “Tôi được {điểm/thời gian}. Bạn dám vượt không?”. Không bịa phần trăm hay danh hiệu.
- Link mang mã người mời (loại `challenge`); người nhận mở **vào thẳng đúng loại ván đó**, không qua menu, chơi ngay (dùng luồng challenge/ghost đã có nếu đủ; nếu không, vào Cháy Não/Nước Rút cùng cấu hình). Không bắt đăng ký/tải app.
- **Phải tôn trọng ngân sách popup sau ván** (`test:result-prompt-budget`), thứ tự lời mời tải app/khảo sát đã chốt (`docs/decisions/2026-11-10-app-download-popup-policy.md`) và mọi hạn chế sau ván hiện có. Thẻ thách đấu không được chồng popup khác.
- Sự kiện: `challenge_card_shown`, `challenge_card_click`, `share_complete/attempt`, rồi link_open → first_answer → game_finish của người nhận.
- Giữ nguyên component/tỷ lệ thiết kế đã duyệt (`docs/design/README.md`); không đổi luật, bảng câu hỏi, cách tính điểm.

## Báo cáo
Cập nhật `outputs/growth-weekly-2026-11-13/viral_k.py` thành bản mới (file mới, giữ bản cũ) đọc `referral_edges` và in: K thật (người mới có kích hoạt do người mời ÷ người chơi hoạt động tuần), tỷ lệ invitee lại đi mời, phễu Nhóm/1v1/challenge theo bước, D1 theo nguồn. Chỉ đọc, chỉ in số tổng hợp, không dữ liệu thô; ghi mốc giờ VN và đơn vị (visitor).

## Kiểm thử
- Test server cho A/B/C: tạo mã, nhận lời mời, idempotent (reload/mở lại link không tạo cạnh mới), một parent, chạm đồng thời, loại self-invite, link hết hạn, migration trên bảng kiểu production.
- TypeScript app/server sạch; chạy đủ suite và liệt kê lỗi cũ có sẵn (`test:training-net`, `test:training-library-v2-net` 503) tách riêng, không tính lỗi mới.
- Kiểm trình duyệt staging: tạo link Nhóm và 1v1, mở link bằng visitor khác, đủ sự kiện và đúng cạnh; chỉ rõ cái gì chưa kiểm được (iPhone thật, native).
- Staging dùng DB/backend riêng; kiểm đúng môi trường. Không dùng/ghi credential vào tài liệu.

## Kết thúc
Commit nhánh riêng (không main); ghi `CURRENT.md` 1 dòng, quyết định lâu dài vào `docs/decisions/` (Draft nếu chưa duyệt), nêu commit/nhánh, test thật, giới hạn, điểm tiếp tục. Báo lại để Huy duyệt đợt gom production.

## Không làm
Không đổi policy production Cháy Não/Leo Tháp chưa chốt; không đổi A/B retention của session khác; không thêm mua traffic hay quảng cáo; không đụng `work/analytics-timeout-20261112`; không deploy.

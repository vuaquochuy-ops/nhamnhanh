# Nguồn, phiên bản, phần đã chốt và lịch sử

[Về review](REVIEW.md)

Quyết định mới nhất của Huy đúng phạm vi → tài liệu chuyên đề hiện hành → source đúng commit cho hành vi đã implement → evidence riêng để xác nhận deploy. Snapshot cũ giữ nguyên; không sửa nguồn cũ thành rule mới.

## Các thay đổi phải đọc đè lên snapshot cũ

| Chủ đề | Nguồn/ý định hiện hành | Không dùng nhầm |
| --- | --- | --- |
| Bộ trộn/speed | Huy23/10: mọi bộ mới8 câu,≥7 đúng | P2 12/11 trong handoff22/10 chỉ còn lịch sử; phiên đã bắt đầu giữ contract cũ |
| Chung cơ chế | P2/C8 làm mẫu cho mọi dạng; config nội dung/T theo từng dạng | Không lấy ngưỡng giây hoặc số chặng P2/C8 áp tất cả |
| Tự do | Không log/M/probe chọn entry; cùng cấu trúc path từ chặng tự chọn | Không kéo tự do vào xếp trình độ hoặc cấp tín chỉ từ game |
| Liên tục | Một session qua các bước sau entry, chọn hồ sơ chỉ giả lập | Không xem bảng expected là màn hub user hoặc quay catalog mỗi chặng |
| Căn | Thêm√169 đủ8 đề; chưa có T tốc độ miền mới | Không dùng benchmark6–12 để chứng nhận miền6–13 |
| UI | Chat Continue sprint practice UI design + refined handoff + comments32–41 | Tông màu/component giống chưa có nghĩa layout nghiệm thu |
| Cháy Não | Luồng riêng đang xây ở chat khác | Không nhập Draft/ngưỡng0,05/Wilson vào policy Sprint releasebc4405d |

## Bản sao tài liệu đã dùng để lập review

Các bản sao giữ nguyên nội dung, kể cả link tương đối lịch sử có thể không chạy ngoài hub. Những link đó không phải link điều hướng chính của bộ review. Hash dưới đây giúp phân biệt snapshot. Review và các phụ lục mới là chỉ mục đọc bản triển khai hiện tại.

| Bản sao trong gói | Đường dẫn trong hub | SHA-256 |
| --- | --- | --- |
| [hub-practice.md](specs/hub-practice.md) | docs/product/practice.md | db7bf9732b7472dca33c08f51253effe58a62bdc1e2b7351548920f55f93a6b3 |
| [hub-design.md](specs/hub-design.md) | docs/design/README.md | aaa60ef68eacd3770e0bd7c0b11f56f7477950fa50028d926f9133af2640245b |
| [decision-eight-questions.md](specs/decision-eight-questions.md) | docs/decisions/2026-10-23-practice-eight-question-batches.md | b4beaa09772b357df5527ab292bbabf154c6cde565eb5a23ea95cc7148ce5a64 |
| [decision-continuous-flow.md](specs/decision-continuous-flow.md) | docs/decisions/2026-10-23-practice-continuous-player-flow.md | 90b039d854ad64f5d57e0dc9c624d5575f8105d23a845c5dc312b86b5cd8be2a |
| [decision-shared-mechanism.md](specs/decision-shared-mechanism.md) | docs/decisions/2026-10-23-practice-shared-mechanism.md | a9bafaf5d2694d6025834b5cdb985082a47f8687309488e22a4632c4d9ecd4c3 |
| [decision-root169.md](specs/decision-root169.md) | docs/decisions/2026-10-23-square-root-eight-targets.md | a26323976fbae362dfe942de16d267d4aff81ce390184fa811d6c6a4508085f5 |
| [00-START-HERE.md](specs/00-START-HERE.md) | sources/practice-approved/00-START-HERE.md | 37a1469e0531d4f6dfce4ded614725d3456261e5ce4dc194bd49d904962f996d |
| [01-LATEST-DECISIONS.md](specs/01-LATEST-DECISIONS.md) | sources/practice-approved/01-LATEST-DECISIONS.md | f94050323ab6a411182712f44886384ec64f59afaa7645b677de1c7ed472a073 |
| [02-FREE-PRACTICE.md](specs/02-FREE-PRACTICE.md) | sources/practice-approved/02-FREE-PRACTICE.md | 8666b57e7b7545575155ddee41be514cdff80d918c53b8e98b48d6e79f676382 |
| [sprint-direction-spec.md](specs/sprint-direction-spec.md) | sources/practice-approved/specs/sprint-practice-direction-spec-2026-10-21.md | c438bfb9da600e9ea49d5b9145aabeb447ec9871b66cfc47225162a8f932fa0c |
| [shared-path-spec.md](specs/shared-path-spec.md) | sources/practice-approved/specs/sprint-practice-learning-path-proposal-2026-10-21.md | ba54a0ccb153f534f096b82818a84d40335d73c2e6c5b6bc7b66239e749b9bd9 |
| [percentage-path-spec.md](specs/percentage-path-spec.md) | sources/practice-approved/specs/percentage-practice-path-spec-2026-10-21.md | 0d4eac81aac378432ae77e0d8e6c934d421ef0d88eded9b44ef255640410dd39 |

## Nguồn UI đã chỉ định

Chat **Continue sprint practice UI design**, ID01a15fbb-8c25-7d33-bd72-3a66e764a094, đã được đọc bằng read_thread ở vòng thực hiện trước. Refine cuối:01a16332-7d12-73e2-ac0a-64508459a730; handoff:01a16336-d9db-7e33-8ceb-26c2e15bc55f. Refined free là nguồn mới, comments32–41 bổ sung guided. Không coi source screenshot cũ có12/11 là thay quyết định8/7 mới.

| Tài sản | Vị trí nguồn |
| --- | --- |
| Figma local refined | /Users/danghuy/Documents/Codex/2026-10-22/em/outputs/nham-free-practice-refined-handoff.fig |
| Review flow free | /Users/danghuy/Documents/Codex/2026-10-22/em/outputs/nham-free-practice-shared-flow.html |
| Guided comments32–41 | /Users/danghuy/Documents/Codex/2026-10-22/em/outputs/nham-comments-32-41-review.html |
| Guided hub/teach/path | /Users/danghuy/Documents/Codex/2026-10-22/em/outputs/nham-comments-32-41-renders/desktop-02.png, desktop-04.png, desktop-22.png |
| Figma cloud đã dẫn | https://www.figma.com/design/gOYhpJe7smO4AX73qEY835/ |

Bộ code có đầy đủ assets runtime; không đóng lại toàn bộ file Figma/export74state. Nguồn UI lớn giữ ở đường dẫn gốc trên máy. Không dùng ảnh QA trung gian như ảnh chứng minh runtime cuối đã khớp.

## Tài liệu lịch sử còn trong repository

`source/docs/PRACTICE_STAGING.md` có các đoạn cũ nói48chặng/27dạng thiếu speed/P2đặc lệ. `source/docs/TRAINING_PATH_EXPERIENCE.md` và `TRAINING_SPEED_CONFIG.md`, configJSON và engine ởbc4405d là mô tả gần hơn, nhưng code/nguồn quyết định vẫn cần đối chiếu. Không chỉnh README cũ trong lượt chỉ tổng hợp này.

## Giới hạn độ phủ

Bộ này tổng hợp hành vi sourcebc4405d và các nguồn chuyên đề đã chỉ định, không tuyên bố đã đọc lại từng lượt của mọi conversation lịch sử. Những điểm chưa khớp được giữ thành điểm review; không nâng lời đề xuất cũ của trợ lý thành quyết định Huy. Evidence release cũ được sao nguyên; kiểm tra source/link/hash hiện tại không thay thế vòng QA mới.

## Dữ liệu riêng không đóng gói

Không có production snapshot, rawSQLite,10hồ sơ thật/histories chi tiết, IDmapping, password,cookie,token,node_modules hoặc.git. Chỉ toàn bộ trackedsource và aggregate config đã có trong repo. Các đường dẫn nguồn nội bộ dùng để truy vết; gói này được tạo cục bộ, không publish ra dịch vụ khác.

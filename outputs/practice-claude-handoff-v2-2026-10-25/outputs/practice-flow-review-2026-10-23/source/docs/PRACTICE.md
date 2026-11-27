## Cùng tỷ lệ với màn chơi thật · 20/10/2026

Phản hồi mới nhất của chủ game: luyện phải giống màn chơi thật về tỷ lệ bố cục. `soloPlayLayout.ts` giữ các thông số hình học gốc của GameScreen/DesktopGame và được cả hai màn thật lẫn PracticePlay tham chiếu. Màn thật chỉ thay cách tham chiếu style, giữ nguyên giá trị cũ.

Mobile luyện dùng safe area không inset/maxWidth riêng, HUD48px, track margin20px, PlaySurface mặc định và NumPad mặc định như solo. Không minimumBoardHeight, hàng controls riêng hoặc stableLayout của 1v1; dùng QuestionBoard scale1, nút Bỏ qua tại vị trí gốc cạnh ô đáp án. Cách giải nằm ở vị trí nút chơi lại trên HUD, số thời gian bấm để mở tạm dừng; không chiếm thêm hàng dưới câu. Tên dạng không chèn thành badge làm đổi chiều cao metadata.

Desktop theo đúng useIsDesktop (tablet cảm ứng vẫn mobile), useDesktopSize/side widths, gap32 và questionScale1.6/1.9, không hiện NumPad kiểu điện thoại. Thông số bên trái, phép tính giữa, vừa trả lời bên phải khi roomy, cùng legend bàn phím. Help/pause là modal phủ, giữ nguyên mounted board/pad; pause khóa input nhưng không lấy không gian màn chơi. Rules/scoring/practice assessment/preload không đổi.

Kiểm tra host:8case320×568,390×844,428×926,844×390 ngang,820×1180 cảm ứng,820/1024/1440 desktop; đối chiếu chung style references/board props/pad sizing/keyboard/overlay trước và sau help. Dựng React thật168màn Anh–Việt và kiểm thử session/entry/cache vẫn qua. Chưa xác nhận pixel/Safari hay iPhone thật vì browser control của Work đang tắt.

## Luyện liền mạch và tải trước · 20/10/2026

Chủ game yêu cầu thử triển khai, sẽ phản hồi tiếp sau. Thẻ dạng có câu ví dụ sinh từ đúng context (hoặc context mẫu hiện tại nếu chỉ có thống kê cũ), bấm vào chơi luôn, không qua màn cấu hình. Ví dụ trên thẻ được loại khỏi câu đầu của lượt. Gộp sai/bỏ qua/hết giờ thành “N lỗi đã gặp”, mỗi encounter chỉ tính một lần; nhập nhầm/gián đoạn/câu lặp/chưa trả lời/đúng chậm không cộng lỗi. Dạng cần tốc độ có nhãn riêng. Gợi ý cũ mới trong cùng danh sách; không cộng chồng số của hai nguồn.

`PracticePlay` dùng QuestionBoard, InputStore, NumPad, PlaySurface, âm/phản hồi/combo/nền nóng của game thật. Chỉ timer label nhỏ cập nhật, nhập số không dựng lại màn hay assessment. Đúng tự chuyển sau180ms; sai vẫn ở cùng câu để thử lại, giữ duy nhất observation đầu (sai sửa đúng vẫn là sai ở lần đầu, có corrected). Mỗi lần retry/đóng mở help/pause tăng inputVersion, chặn input đến trễ. Sai hai lần làm nổi nút Cách giải.

Cách giải chỉ mở khi bấm; đồng hồ dừng, lần xem được đánh dấu có hỗ trợ. Mở gợi ý trước, Xem từng bước mở lời giải. Tự làm câu tương tự sinh biến thể mới cùng context ngay ở vị trí hiện tại; biến thể đã được giải mang status assisted, không có bằng chứng tự làm đúng/tốc độ. Câu mới vẫn loại tất cả câu cũ, câu trên thẻ và câu trong kế hoạch; kho hữu hạn lặp thì exactRetry. Tùy chọn dừng/đổi nhịp/bước nền có thể cuộn trên màn thấp. Đổi nhịp trong câu đang làm loại bằng chứng tốc độ của câu đó. Trở về từ nền luôn dừng, không âm thầm chạy tiếp. Kết quả ưu tiên quay lại chế độ chơi thật và luyện chỗ còn vướng, không tự cấp thành thạo.

Lưu tiến trình được gom ở pause/background/thoát/kết thúc/unmount; không stringify toàn bộ10.000attempt mỗi câu. Nếu trình duyệt bị kill trước checkpoint có thể mất phần của lượt chưa lưu; không làm ảnh hưởng ranked log. `assessAll` lập chỉ mục nhóm một lần, giữ đúng bằng chứng kiến thức liên chế độ và timing theo scope. BoardFeedback chỉ chuyển kiểu sang engine/boardFeedback, cách vẽ/scoring game thật giữ nguyên.

Tải nền chỉ sau session ready, trang chủ hiện, không đang xin ticket. Chờ1,2s; bỏ nếu tiết kiệm data/2G (khi browser cung cấp thông tin). Shared inflight tránh gọi trùng giữa preload và mở góc luyện, cache RAM tươi5phút, cache tài khoản≤16KB giữ tối đa24h để hiện ngay rồi cập nhật nền. Guest cache chỉ trong RAM. Logout/đổi account xóa RAM và hủy request, delete account dọn cache đĩa sau khi các write đang chạy kết thúc. Không đọc cache tài khoản trước xác minh session. Lưu ván mới làm cache stale. Khi chơi solo/nhóm/1v1/entry hoặc ẩn app thì abort request nền; abort phía client không thu hồi được truy vấn đã bắt đầu ở server.

Không tải/đánh giá kho luyện lớn ở nền. Chỉ warm local archive≤256KB khi vẫn ở menu; kho lớn đọc lúc mở luyện. Phần đọc server hiện đồng bộ SQLite nhưng có owner/time index và giới hạn nguồn; đồng loạt nhiều tài khoản vẫn có thể cạnh tranh event loop với socket. Cache5phút giảm tần suất, không phải cam kết server không lag dưới tải cao. Nếu preload tăng lưu lượng lớn, bước tiếp theo là chuyển truy vấn sang worker/read replica hoặc throttle chung; chưa thay topology trong lượt này.

Đo giả lập Node tại máy phát triển (không phải Safari/iPhone hoặc Railway):30.000event khác chủ+500event đúng chủ×40câu, median truy vấn≈11,7ms, p95≈14,1ms, response≈2,2KB; parse cache median0,004ms/p950,006ms. Đánh giá10.000attempt/30nhóm median≈43,7ms/p95≈51,8ms, chỉ khi mở hub;7ví dụ cachemedian0,001ms. Độ trễ mạng không nằm trong các số đó; vào luyện trước preload xong và chưa có cache vẫn chờ mạng (timeout8s), nhưng dữ liệu cục bộ không bị chặn. Test fixture chứng minh control flow, chưa đo FPS/latency trên thiết bị thật vì browser control bị tắt trong Work settings.

## Lịch sử người chơi cũ · 20/10/2026

Góc luyện gọi `POST /api/practice/history` trước khi kết luận chưa từng chơi. Session tài khoản hoặc cookie khách được server xác minh là quyền đọc; không nhận visitor/userId làm quyền truy cập. Body `account` phải khớp session sau khi đọc body. Guest đã nhận vào tài khoản chỉ được đọc khi đăng nhập đúng tài khoản đó.

Gợi ý cũ đọc trong 30 ngày gần đây, có giới hạn khối lượng: câu trong research events (khử trùng visitor/play/n), fallback log khách đã được server chấm và thuộc đúng chủ, sau đó fallback skill_stats theo mode/skill. Không cộng chồng các nguồn. Lịch sử tổng ván chỉ để biết là người cũ, không dựng lỗi từ điểm/tầng. Guest stats chỉ có visitor không được gắn tài khoản một cách phỏng đoán. Thống kê tổng hợp không phân biệt được sai và hết giờ nên chỉ ghi “chưa đúng hoặc bỏ qua”, không tự gán lỗi sai/hết giờ.

Gợi ý này tách khỏi Attempt và assessment: không tự sinh câu, profile, mốc thời gian, bằng chứng 9/10, nhiều ngày hoặc thành thạo từ số tổng. Thẻ ghi “Cần xác nhận lại”, mở 6 câu từ mức mẫu hiện tại của kỹ năng; giải thích rõ không khôi phục đúng câu/mức khó/timing cũ. Khi có 6 biến thể mới tự làm sau tín hiệu lỗi cũ (không gợi ý, nhập nhầm, câu lặp hoặc gián đoạn), bỏ gợi ý cũ và dùng assessment hiện tại. Bộ đếm không bị nhân lên mỗi lần tải trang.

Có loading/retry riêng: lỗi mạng không được coi là không có lịch sử. Có thành tích cũ nhưng không có lỗi đủ chi tiết/gần đây thì hướng “Chơi thêm một ván để cập nhật”; chưa có bất kỳ dữ liệu nào mới dùng “Chơi một ván trước”. Đọc lịch sử không sửa runs/NQ/mastery. Tiến trình luyện vẫn lưu trên thiết bị theo owner; chưa thêm đồng bộ luyện giữa thiết bị.

Kiểm chứng bằng SQLite tạm + HTTP thật với hai tài khoản/khách, trùng nguồn/claim/anonymity/phiên đổi; mô phỏng component thật cho loading/lỗi/retry/tài khoản đổi/luyện xác nhận/Anh–Việt. Không suy mô phỏng host thành kiểm tra pixel hoặc iPhone thật.

# Practice v1 · v7 product flow · 20 October 2026

Normal solo mode buttons, retry, challenges and the return from practice open GamePlay directly after the existing start-ticket request. Sprint still takes its tier/mastery from the server. There is no practice or tier interstitial. GameScreen retains its reusable RulesGate, but App passes skipRules for these entries. Mode descriptions, scoring, seed progression, NumPad, audio and ranked replay stay in the existing engine.

Results keep Play again as the primary action and add Review last game / Practise difficult types in the results content. The home Practice hub is an independent entry. Practice does not call start, submitRun or account.save, award NQ, submit ranked attempts or unlock Sprint tiers. Returning to a mode requests a normal new game ticket.

## Source and ownership

`useGame` captures engine-owned Question snapshots immediately before applyAnswer/skip/heart loss. Correct answers are not inferred from expression strings. A WeakMap associates a separate immutable review with RunResult; the ranked AnswerLog, schema, score and server replay are unchanged. Blitz’s pending question at the total deadline and Tower’s pending question at manual end are unanswered, not skill failures. True Tower question timeouts remain distinct. Background-interrupted encounters do not contribute to recommendations.

`src/practice/model.ts` separates canonical content groups (content version, source skill, objective profile) from timing contexts (group, mode/rules, budget, target/bonus and auto input). Tower uses its actual content-v1 profile, floor and slot contract. Sprint/Blitz use the existing skill generator and expression branch; the ×25/×5 branches of M5 remain separate. Accuracy sharing is conservative: Tower evidence is not assumed equivalent to an unrestricted skill generator. `copyContext` strips outcome annotations when creating a new practice question.

`generator.ts` uses SKILLS.gen or makeSampler/contract with independent seeds. Source profile, budget and target are frozen for retries and returning from foundations. Generated practice never consumes the live game stream. New variants exclude previously encountered text. Small finite pools can revisit a question, explicitly labelled and marked exactRetry; this cannot become independent new evidence. With fewer than ten independent variants, the current 9/10 certification rule can remain unconfirmed; do not fabricate variants or certainty to reach it.

Local AsyncStorage key `practice:v1:<owner>` is separate for guest and each account. The current session remains usable when storage fails, with a message in the hub/session. Assessment uses 30 days of evidence, at most 20 current encounters per group, and previous qualifying multi-day proof within the same window. Storage bounds are 10,000 attempts and 20 recent match snapshots. It is browser-local, not account cloud sync or a backfill of earlier server games. Account deletion clears that account’s local practice. Ownership changes remount practice and remove the previous owner’s source match; the ranked result/save still uses the existing account flow.

## Learning policy

Exact variant dedupe uses normalized commutative question keys. Marked typos, exact retries, unanswered and interrupted encounters are excluded. Hints count as help, never independent accuracy/speed success. A hint or pause suspends the soft practice clock and excludes speed confirmation for that question. A pause alone may still provide an independent accuracy answer.

From the latest five valid encounters in a group: two unhinted wrong answers prioritise method review; two skips/help requests prioritise a retry/check. Two genuine question timeouts recommend checking knowledge when accuracy is not yet reliable. Two problematic encounters of different kinds (wrong, skip, help, question timeout) also trigger a check, counting each encounter once. A clearer diagnosis has precedence.

Reliable accuracy requires at least 9 correct of the latest 10 independent answers. Stability also needs at least two Vietnam-local dates and two correct mixed/game questions, or a previously qualifying proof still in the 30-day archive, plus no current repeated issue. Speed practice requires reliable accuracy and 3/5 slow correct answers or repeated true question timeouts in one exact timing context. Ready pace requires stable knowledge, at least 4/5 within that target and no repeated context timeouts. Missing timing is not fast evidence.

Priority: accuracy → check → speed → optional Sprint bottleneck → maintenance. Ties use recency, frequency, then canonical key. After three completed, unsuccessful runs of the same Sprint tier, an optional already-stable group that consumed most correct-answer time can be suggested. Practice never grants a tier. Maintenance is offered after seven days without an encounter and does not erase knowledge.

Updated 20 October after mobile feedback: without a valid game encounter in the selected mode within 30 days, the hub only offers direct play entries. Practice-only history, unanswered rounds, interrupted encounters and marked typos do not unlock that state. No empty sections, disabled mixed CTA, zero-evidence cards or tier catalogue are shown. A mode with no evidence offers its own play action and a way back to suggestions from other played modes.

With game evidence, the hub shows two priority recommendations, then at most five encountered groups until expanded. New types and tier journeys are an optional collapsed section. The mobile practice entry is a light secondary row separated from the solo-mode list; desktop places it inside the solo column. The hub uses a quieter background, compact page navigation and aligned card edges. Sprint also shows the current tier’s focus skills, including unobserved ones, and the next small set available to try. These are practice suggestions, not prerequisites that replace the ranked tier rule.

Focus is six questions in A,A,B,A,C,A order: four target questions plus two actually encountered other groups, with target names hidden on the final two. With only one other group it is reused. With no other group, all six are honest same-type familiarisation, not mixed evidence. Mixed practice has eight questions, preserves canonical profiles, reports each group, and lets the player repeat that actual group. After two target problems, a mapped simpler skill or lower Tower contract is available; the original frozen target remains accessible. Easier answers do not certify the original profile.

Soft practice timing starts at presentation, uses 1.5× target for training or 1× for target pace, and never forcibly ends a question. The original NumPad and applyKey preserve auto-submit, with Enter fallback. Session/version guards reject stale input after feedback, next question and session replacement. Practice uses PlaySurface to keep the keyboard separate from the scrollable board on short screens.

Thresholds and source d values are initial product hypotheses, not psychometrically validated mastery measures.

## Validation and release

New suites: test:practice (policy/generator/session), test:practice-client (real useGame → review → practice → storage), test:practice-screen (actual screen interactions and English boundary). The Sprint entry regression now expects all solo modes/challenges to go directly to GamePlay. Tower hook and screen fixtures add AppState/document visibility hosts; their scoring/replay assertions remain intact.

Use `python3 scripts/test-all.py` with its temporary server/database, both TypeScript checks, test:copy/i18n/UI, Expo Doctor and web/iOS JS exports. Host tests are not browser/pixel/device QA. Browser control was disabled in Work settings during implementation; do not describe these simulations as real Safari/iPhone testing.

App telemetry label is `2026-10-20-practice-v1`; the backend retains all previous labels and adds practice to allowed screen/origin metadata. No practice question/typed content is sent to analytics. Existing activation/retention definitions are unchanged; practice does not create ranked game starts. No migration, new backend data table, scoring version, native binary or TestFlight upload is required by this web release.

## Khôi phục tài khoản trước preload ·20/10/2026

Để phân quyền đúng lịch sử, vẫn xác nhận cookie qua /api/me trước preload theo owner. Kiểm tra này bắt đầu ngay, không đợi migration toàn bộ nhật ký trên máy. Trạng thái ready được cập nhật ngay khi nhận hồ sơ, trước migration/flush. Các caller đang chờ cùng epoch chia sẻ GET đầu; chỉ GET lại sau flush có receipt mới. Guest đã xác nhận không trở lại unavailable vì lỗi queue/fresh profile; lỗi mạng không tự xóa tài khoản đã xác nhận. Home hiển thị Tài khoản khi chưa biết phiên; trong Account có lời giải thích kiểm tra phiên cũ, Tiếp tục chơi và retry khi thất bại. Không tạo phiên/xác nhận quyền từ cache.

Đo public API khách ở thời điểm điều tra: web /api/me ~0,70s, backend ~0,20s, health backend ~0,15s, đều200. Phép đo không có cookie tài khoản của người báo lỗi nên không chứng minh tốc độ hồ sơ có đăng nhập hay mạng Safari của họ. Đã có502 thoáng qua ở lượt rollout trước; không đủ dữ kiện để quy mọi ảnh chờ lâu cho cùng một nguyên nhân. Kiểm chứng bằng actual provider với request/migration/queue điều khiển và render200 màn Anh/Việt; chưa đo trên Safari thật.

## Phân biệt đang kiểm tra, server lỗi và mất Internet ·20/10/2026

Không suy điện thoại mất mạng từ pending /me, timeout, HTTP5xx hay lỗi JSON. sessionError ghi lỗi thực tế của lượt xác nhận phiên: timeout8s/HTTPstatus/dữ liệu lỗi/không liên lạc được server; UI checking bỏ câu “khi có mạng”. Account vẫn cho tiếp tục chơi và thử lại khi unavailable. Profile đã xác nhận giữ nguyên khi request sau lỗi; dữ liệu200 không đúng schema không được coi là guest hợp lệ.

API kết thúc bằng Promise.race với deadline và external cancel, không chỉ gọi AbortController.abort: request hoặc response.json không settle sau abort vẫn phải trả lỗi để caller retry. Hủy transport vẫn thực hiện để giảm công việc thừa. Timer JS có thể bị hệ điều hành tạm ngưng khi background; đây không phải bảo đảm8s wall clock trong background. Có tests riêng fetch/body bỏ qua abort, cancellation, HTTP502HTML, HTTP401JSON, malformedJSON/profile và phân loại UI không nói mất mạng. Giữ cách hạch toán ván fallback; thay copy start/mastery thành chưa xác nhận với máy chủ.

Đo khách không cookie và cookie giả qua proxy web ~0,68–0,70s, backend ~0,21s, đều200. Đây không phải đo hồ sơ thật hoặc thiết bị người báo. Không đọc được log người chơi riêng: auto-review từ chối tải analytics snapshot vì ngoài phạm vi được cấp rõ cho lần chẩn đoán. Không tải dữ liệu hoặc tìm cách khác vượt từ chối; dùng public API và synthetic tests.

## Tracking luyện tập ·20/10/2026

Theo `PRACTICE_TRACKING.md`: app label mới `2026-10-20-practice-measure-v1`, practice_flow riêng cho phễu/lượt luyện/trợ giúp/tải dữ liệu/transfer. Payload không chứa đề hoặc chuỗi nhập. Admin có báo cáo luyện tập riêng; giữ nguyên định nghĩa activation và ranked cũ.

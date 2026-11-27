# Luyện tập — phần đã chốt và nguồn chuẩn

27/10 — **App source đã nhận cơ chế journal/server-confirmed result:** local `ec5476f` trên9fb7630 trong checkout riêng `work/ios-practice-journal-20261027`; [bàn giao/giới hạn](../../outputs/ios-practice-journal-2026-10-27/README.md). Dùng fix webeb1989d, giữchấmngay/250–450ms/English/bridge, kết quảcuối/âmthắng chờreceipt lầnthi hiện tại. Returngame chờPREP sau journal, retry/callbackcũ được kiểmtra.116suite+TS+localiOSexport qua; bank/rule/CSS/Pencil/WAV giữ. Chưa nativebinary/thiết bị/visual/TestFlight; bản gốcgame-ios9fb giữ riêng. Đây là sourcefix ba blocker, không suy nghiệm thu thiết bị từ suite.

27/10 — **Chấm tức thì/nhật ký/server xác nhận đã production `eb1989d`:** Huy chốt triển khai, giữ nhịp250/450ms và đã cho phép riêng push/deploy. [Quyết định](../decisions/2026-10-27-practice-journal-confirmation.md), [release/QA](../../outputs/practice-journal-sync-2026-10-27/RELEASE.md). Clock theo sự kiện BEGIN, không theo giờ nhận BATCH; đối chiếu đầy đủ dòng chấm và giữ queue khi retry. Kết quả cuối/dấu đạt/âm thắng dựa receipt lần thi hiện tại; Master cũ không xác nhận lần mới. Giữ bank/engine/rule/threshold/UI/nhịp; chuyển cảnh cuối có thể dài hơn nếu server về quá muộn. 38/38 nhóm + TS/export qua; Vercel/RailwaySUCCESS,12API/exactbundle14:22:25VN PASS. Chưa browser/máy thật. Cần tải lại web; app local chưa ghép bản sửa chung.

27/10 — **App phần 4 có tiếng Anh local `9fb7630`, chưa nghiệm thu phát hành:** [bàn giao](../../game-ios/docs/IOS_RELEASE_READINESS_2026_10_27.md). Dịch hiển thị/nhãn trợ năng và tìm tênAnh/Việt/mã, giữ ngân hàng/ID/đáp án/engine/policy/CSS; 8.180render English không sót Việt, 8.179HTML Việt khớp phần3. 114suite/TS/export/Swift qua. Tuy nhiên [ba lỗi clock/BATCH và kết quả trước xác nhận](../../outputs/practice-root-cause-2026-10-27/ROOT-CAUSE.md) vẫn kế thừa, 27ca tái hiện trên backend app; đây là blocker cần sửa chung trước TestFlight, không nới ngưỡng hay đổi flow để né. Chưa visual/máy thật/binary/deploy; không gọi app đã đạt nghiệm thu đầy đủ.

27/10 — **Root cause đồng bộ đã được cô lập:** [điều tra/đối chứng](../../outputs/practice-root-cause-2026-10-27/ROOT-CAUSE.md). Commit e47b271 đổi sang optimistic/BATCH nhưng không đổi contract clocknhậnrequest; cùnglô nén BEGIN và thao tác tiếp vềcùngnow. Lỗi kết quả khác làshapebỏnộidungexamRowsvàwin/ĐẠTtrướcxácnhận.27caserver/7biếnthểhook+connectionthật xácnhận;reloadcóđườngphụchồiTIMEOUTkẹt,manualretrykhôngcứu. Chưa sửa rule/app/deploy;khôngdùngviệctăngdungsai/retrylàmgiảiphápnguyêngốc.

27/10 — **Mô phỏng web9755d0c tìm thấy3lỗi đồng bộ bài tự làm, chưa sửa:** [báo cáo và harness](../../outputs/practice-simulation-2026-10-27/REVIEW.md). Khi mạng chậm, BEGIN và SUBMIT/TIMEOUT gom chung BATCH có thể chấm câu đúng thành gián đoạn hoặc rollback409lặp; hòa giải phía client chỉ so độ dài examRows có thể giữ20/20/âmthắng trong khi server17/20/khôngMaster.83mục/747kiểmtra thông thường và6suitebổsungqua khôngphủnhữnglịchnày. Khôngđổipolicy/pass/selector/UX; cần sửa đồnghồ/hòagiải authoritative theo testtái hiện, khôngnớingưỡngtùyý. Chưamáythật hoặc ướctínhtỷlệảnhhưởngproduction.

27/10 — **App phần3 đã nối luồng và dữ liệu, local `785043e`:** [bàn giao/giới hạn](../../game-ios/docs/IOS_PRACTICE_FLOW_2026_10_27.md). Từ kết quả ba chế độ vào library rồi quay lại đúng chế độ; giữ cập nhật kết quả đang lưu, chờ server xác nhận trước khi rời bài. Nối bằng chứng đã replay/owner/timing gián đoạn; Master/progress giữa hai phiên giả web/native được kiểm tra qua HTTP/SQLite tạm. Không đổi free-path/selector/policy/kho/thiết kế đã duyệt, không cấp offline Master.113suite/TS/export/Swift qua; chưa push/deploy/build ký/thiết bị/visual. Tracking chỉ dùng schema có sẵn cho luồng/aggregate xác nhận, chưa khẳng định đo đầy đủ hiệu quả chuyển giao trước/sau. English nội dung và nghiệm thu thật còn phần4.

27/10 — **Phần 2 giao diện luyện đã vào app source local**, game-ios51ec43b, [bàn giao/giới hạn](../../game-ios/docs/IOS_PRACTICE_UI_2026_10_27.md). Tái dùng nguyên83course/bank/engine/models/policy/CSSweb9b251fa trong documentExpoDOM đóng gói cùngbinary, thêm entryHome/nativeAPI/audio/lifecycle. Khôngđổi policy/freepath/Master và không cấp offline credit.87suite/249hànhtrìnhmôphỏng/exportqua, chưabuildký/deploy/visual/máythật; nội dung giữtiếngViệt, Englishhoànchỉnhcònmở. Chưa nghiệmthu game→gợiý→luyện→quaygame/evidence/progress xuyênplatform ởphase3; không gọi bảnTestFlight17đãcóluyệnmới.

27/10 — **Huy duyệt và đã phát hành phục hồi kết nối luyện tập:** [quyếtđịnh](../decisions/2026-10-27-practice-connection-recovery.md), main925bc22, [releaseSUCCESS/QA](../../outputs/practice-connection-fix-2026-10-27/RELEASE.md). KhiAPIgặplỗitạm sẽ tựretrycógiớihạn,giữmãthao tácchốngđếmđôi; tải lạicùngrevisionkhôngcònđểqueuebịkhóa. Giữserverauthority/pass/UX/scoring,owner/coursecũđượchủy, online/visiblecóphụchồi; compacthubgiữlegacycontract. KhôngsuyMasterofflinehoặchứamọitrục trặcupstreamđãbiếnmất; chưamáythật.

27/10 — **Đã sửa và lên production việc nối lịch sử cũ/Tower:** d267fb4, [bản sửa/giới hạn/QA](../../outputs/practice-history-investigation-2026-10-26/FIX.md). Huy yêu cầu tài khoản đã có dữ liệu hợp lệ có mục tiêu ngay, không đòi chơi ván mới vì vừa đổi hệ thống. Full verified logs giữ owner/thời điểm/provenance; telemetry chỉ accuracy khi xác định duy nhất course, không suy tốc độ/Master. Chọn chung5ván gần nhất giữa nguồn, giữ cutoff; Towerchunk/finish dùng cờproduction. Hai platformSUCCESS00:08–00:09VN, liveTower/API/bundle qua00:10. UX/bank/scoring giữ; chưa máy thật hoặc QA riêng tài khoảnHuy.

26/10 — **Phát hiện sau production: còn thiếu nối lịch sử cũ và gate Tower.** [Điều tra](../../outputs/practice-history-investigation-2026-10-26/REVIEW.md). Huy kỳ vọng tài khoản đã có lịch sử đủ hợp lệ phải được hình thành mục tiêu ngay; bản ca88ebc hiện chỉ đọc evidence mới và chưa thực hiện điều đó. Tower chunk còn gate staging nên ván mới cũng chưa vào evidence ở đường này. Đây là gap cần sửa, không phải policy yêu cầu người cũ chơi lại từ đầu. Phương án nối lịch sử theo chất lượng nguồn còn là đề xuất; không suy diễn Master từ lịch sử chơi, không giả timing hoặc course khi thiếu dữ liệu. Chưa sửa/deploy trong lượt điều tra.

26/10 — **Đã phát hành thư viện luyện tập lên production web theo Huy:** [Website](https://nham-nhanh.vercel.app), main `ca88ebc`, [release/kiểm thử/giới hạn](../../outputs/practice-production-release-2026-10-26/RELEASE.md). Toàn 83 mục/2.932 fact, ba lỗi mục tiêu đã sửa, 12 miền nhỏ có assessment mới theo bảng đã chốt và Master83; chọn gợi ý Cháy Não V1 đã live. Giữ UX đã duyệt và các sửa 1v1/group của main. Evidence mới thu từ lúc bật production; không backfill từ staging/lịch sử chưa thu, không hồi tố pending cũ thành Master. Native không đổi; chưa browser/máy thật mới vì Browser Use tắt. Các mốc local/chưa deploy phía dưới mô tả trạng thái lịch sử.

26/10 — **Huy đã chốt hai policy cuối từ audit:** [quyếtđịnh](../decisions/2026-10-26-practice-policy-v1.md), [bảngN/min+BlitzV1](practice-production-policy-draft.md).12miềnnhỏminceil90%theobảng,Master83;assessmentmớiSnapshotrule,exam/resultpendingcũkhônghồitố. T dạngdiệntích vàmax(A,T) củaCháyNãođãchốtV1,khôngcònDraft;khôngđổigamepoints. Local83bdd5e trên7bc8850+3auditfix,[QA](../../outputs/practice-policy-v1-2026-10-26/README.md),chưapush/deploy/máythật. Quyếtđịnhnàythay trạngthái12pending/T–maxcònmởởmốccũ;khôngbậtproductiontựđộng.

26/10 — Huy duyệt [sửa audit2/3](../decisions/2026-10-26-practice-evidence-context.md): selector và chọn bài dùng cùng evidence hợp lệ; origin/target ở server giữ qua reload/chuyển chặng, START tự luyện mới mới tách; không claim hồi tố assessment. Local `041e7a9` trên lỗi1e97555c, [21 nhóm mới/134HTTP+browserlocal qua](../../outputs/practice-evidence-context-2026-10-26/README.md), chưa push/deploy/máy thật. UX/copy/CSS/nội dung/pass/12pending giữ.

26/10 — Huy duyệt [tách nguồn sinh và mục tiêu luyện thực tế](../decisions/2026-10-26-practice-target-identity.md), chỉ sửa rule bên trong: D4 sinh câu inverse hợp lệ phải mở X4 và hoàn thành theo target X4, không dùng source D4 để mở/đóng nhầm. Giữ UX/nội dung/steps/pass; local `e97555c` kiểm thử qua, chưa push/deploy. [Bằng chứng](../../outputs/practice-target-identity-2026-10-26/README.md). Lỗi method-vote/reload và policy pending giữ riêng.

26/10 — Huy duyệt [sửa audit1/2/4](../decisions/2026-10-26-practice-logic-fixes-124.md): chia từng phần nhận bội bằng tổng và kết thúc ngay; ô nhập bội ổn định theo miền số; START Tập/Tự làm chọn/xáo bộ từ toàn kho đúng mục, ưu tiên chưa gặp/lâu chưa gặp, khóa danh sách trong phiên. Ví dụ học/phiên cũ và số câu/d/pass/12pending giữ. `2810f7b` đãpush/deploy staging SUCCESS18:47:45 VN, [HTTPS18:48:12 qua](../../outputs/practice-logic-fixes-2026-10-26/release.md); quyền tính thẳng và lịch giảm hỗ trợ chưa đổi.

25/10 — Huy **chốt sơ bộ design/UX** của phần luyện tập hiện tại và chuyển sangClaude polish hiệu ứng/design trước khi gửiCodex tích hợp staging. [Quyết định/phạm vi](../decisions/2026-10-25-practice-preliminary-ux-claude-v2.md). Không dùng approval sơ bộ để chốt assessment/selector/ngoại lệ cònDraft; chưa deploy.

25/10 — [C6/X5a cộng-trừ/hai T1 đã refine prototype local theo các mẫu trước](../../outputs/practice-c6-coordinated-2026-10-25/README.md), theo ba ảnhHuy23:30–23:32. C6 dùng C5; X5a dùng chặng C/M6; T1 dùng M5-25/căn/bình phương bốn mảnh/M7.150kiểm tra/build qua,210fact/939snapshotlegacy; browser390/320px, chưa máy thật/deploy/nghiệm thu. Giữ kho/d/pass/lịch hỗ trợ/notes. [Nguồn/phạm vi](../decisions/2026-10-25-c6-coordinated-model-parity.md).

25/10 — [Bình phương13–99: hai dải riêng, kết quả điền đúng phần diện tích](../../outputs/practice-square-parts-2026-10-25/README.md), tiếp tục ảnhHuy23:15:52. Prototype local hỏi10×7 hai lần ở17², áp dụng năm miền theo mốc câu; giữ phiên legacy/kho/d/pass/lịch hỗ trợ. 137kiểm tra/build,80fact/360snapshotcũ và hồi quy2.932câu/166route qua; browser390/320px trong phạm vi, chưa máy thật/deploy/nghiệm thu. [Nguồn/quyết định](../decisions/2026-10-25-square-separate-area-strips.md).

25/10 — [S1/S3/S5: hình bình phương cùng M1, dải gấp đôi và lập phương hai bước](../../outputs/practice-powers-layout-2026-10-25/README.md) đã code prototype local theo ba ảnh Huy 23:01–23:04. S5 mới tính một tầng rồi nhân số tầng; chi tiết cửu chương không bắt buộc, phiên cũ có bước con giữ nốt câu. 132 kiểm tra/build qua, browser 390/320px bằng fixture không lưu; chưa nghiệm thu, máy thật hoặc deploy. [Quyết định/phạm vi](../decisions/2026-10-25-powers-clear-models.md).

25/10 — Sau phản hồiHuy22:54, [D4–D7 dùng mốc tròn gần tổng theo câu](../../outputs/practice-division-near-anchor-2026-10-25/README.md), thay trial cố định10/20/30:1054÷17 hướng1020/60 rồi34÷17. Prep/gợi ý cùnglogic; không đổi kho/d/pass hoặc tính hợp lệ của bội nhỏ.136 kiểm tra/build qua, browser390/320px fixture riêng; local chờreview, chưa deploy. [Nguồn/phạm vi](../decisions/2026-10-25-division-near-anchor.md).

25/10 — [Prototype D3 tìm bội trên thanh, D4–D7 chọn tích đã thử](../../outputs/practice-division-choices-2026-10-25/README.md) đã code local theo yêu cầu tiếp theo. D3 tìm bội lớn nhất rồi trừ ra dư; năm bài chia bấm một tích hợp lệ, không nhập lại. Chỉ mức có ba tích thử đổi thao tác, không đổi kho/d/pass/lịch rút hỗ trợ.134 kiểm tra/build qua, browser390/320px có bằng chứng; chưa máy thật/deploy/nghiệm thu cuối. [Quyết định/phạm vi](../decisions/2026-10-25-division-multiple-choices.md).

25/10 — Huy đã cho thử update M8–M12: [code prototype local và QA](../../outputs/practice-m8-m12-review-2026-10-25/IMPLEMENTATION.md), bỏ lượt nhập cửu chương bắt buộc ở phiên mới, giữ phần theo hàng/mốc100 và trợ giúp tùy chọn. Giữ nốt câu có bước con đang dở; không đổi kho/d/benchmark/pass hoặc staging.255kiểm tra/build qua; browser390/320px có bằng chứng, chưa máy thật hoặc nghiệm thu thiết kế cuối.

25/10 — Sau năm ảnh21:28–21:29, Huy **bỏ yêu cầu bắt tách xuống từng phép nhân cửu chương**; chỉ dẫn mới ưu tiên phần tương ứng trong góp ý17:13. [Phạm vi/quyết định](../decisions/2026-10-25-m8-m12-meaningful-steps.md). [Phương án M8–M12 theo bước có ý nghĩa](../../outputs/practice-m8-m12-review-2026-10-25/REVIEW.md) còn Draft, chưa sửa runtime. Không dùng rule cũ để bắt mọi phép con thành lượt nhập.

25/10 — Bản sửa prototype theo góp ý Huy xuất17:13: [58 mục đã áp dụng local,23 mục đã duyệt giữ nguyên](../../outputs/practice-feedback-2026-10-25/README.md). Có tách nhỏ bước học và hình từng họ theo phản hồi; không đổi kho câu đích/d/pass/chấm thi. [Quyết định và phạm vi](../decisions/2026-10-25-library-feedback-1713.md). 257 kiểm tra/build qua; browser bị Work settings tắt nên chưa visual QA mới hoặc deploy.

25/10 — Cập nhật mới nhất: Huy yêu cầu áp dụng mẫuC2tạmchấpnhận cho toàn83mục. [Lời giải hiệndần+bố cục ba tầng đã code local](../../outputs/practice-progressive-all-2026-10-25/README.md), gồm16họ; câuđíchgần, thẻghinhớ riêng, một bước hiện tại. Mốc23/33mục và45/55pending bên dưới là lịch sử trước rollout này. Chưa visual/mobileQA hoặc staging; nội dung83recipe/Nmincòn cầnreview đúngphạmvi.

25/10 — Sau phản hồi bản83mục thiếu mô hình, Huy cho phép sửa từng batch. [Batch1 có23mục local](../../outputs/practice-visual-models-batch-1-2026-10-25/README.md): cộng/trừ tích lũy, C2giữchục và nhân tách tích; số đúng giữ tại vị trí, ôđanglàmnổi lên, môhìnhhiệnngayprep.55mục chưa chuyển cònnhãnchờ,5mụcchia giữthanhcũ. Chỉ renderer/nhãnreview; không đổi benchmark/pass hoặc engineđích. Chưa visual/mobileQA, chưa staging.

25/10 — [Prototype toàn thư viện83 mục](../../outputs/practice-library-prototype-2026-10-25/README.md) đã có local để Huy review trước staging, theo yêu cầu mới. Các recipe và nội dung là bản đầu chờ review; Nhớ/lịch ngắn/N-min còn gắn Draft. Có graph tương tác, sai/hint/giảm hỗ trợ, ghi góp ý per-course; không chỉ danh sách nội dung tĩnh. Không coi độ phủ83là đã nghiệm thu hoặc đã nối game/selector. BrowserQAblocked; chưa staging/deploy.

25/10 — [Đặc tả triển khai UX học và luyện](practice-learning-ux-spec.md) là tài liệu tổng hợp mới sau pilot D6/M4/X2, theo yêu cầu Huy đóng gói để mở rộng toàn thư viện. Có ba phần chung, bốn mẫu cơ chế, lịch rút hỗ trợ, content/error contract, benchmark/ngoại lệ, state/migration và nối selector; [ma trận83 mục + phiếu biên soạn](../../outputs/practice-shared-ux-spec-2026-10-25/README.md) là checklist. Các dòng operation-v1 bên dưới là lịch sử và contract theo version, không dùng để ép mọi phép con của flow mới thành bài20 câu. Cơ chế Nhớ, recipe từng bài và N/min ngoại lệ còn cần review; chưa triển khai toàn thư viện hoặc deploy.

25/10: Huy yêu cầu thử cùng cơ chế UX cho nhóm quy trình/phối hợp. [Prototype Nhân11 và X2 cộng/trừ](../../outputs/practice-shared-pilots-2026-10-25/README.md) đã có local ba phần, tập10 câu rút hỗ trợ theo cặp, dùng d đúng nguồn. Đây là pilot để review, chưa policy toàn thư viện hoặc production; browserQAblocked. D6 giữ nguyên.

ReviewD6mới nhất25/10: Huy thêm2câu tính thẳng cuối thành [10câu](../../outputs/practice-ladder-review-2026-10-25/README.md). Câu1–8giữ như đã duyệt;9–10mặc định direct. Chỉ queryreview=ladder, không đổi canonical8hoặc exam20/18; browserQAblocked.

Prototype review mới25/10 Huy duyệt: [2câu full→2câu tựbội→2câu nhẩm phần còn lại→2câu chọn direct](../../outputs/practice-ladder-review-2026-10-25/README.md). Phiênriêngreview=laddertừcâu1, không carrymức cũ. Bội và hệ số cùng hiện, không hỏi lại phép ngược. Chỉ là lịchreviewđể duyệt trải nghiệm, không thaypolicy production hoặcbenchmark/exam20/18. BrowserQAblocked.

Prototype D6 mới nhất25/10 theo ảnh phản hồi Huy: [nhập lượng muốn tách, giữ rõ phép trừ/chia, direct do người chơi chọn](../../outputs/practice-amounts-mobile-2026-10-25/README.md).8câu giữ nguyên;2câu độc lập chỉ bỏ trial10/20/30, không tự giấu lượng hoặc hỏi bằng“nhóm”. Các mức compact/tự directtrong mốc bên dưới là bản thử đã được thay. Chưa áp dụng game/toàn thư viện; browserQAblocked.

Thử prototype D6 ngày25/10 theo phản hồi mới Huy: [Tập làm8câu,2câu độc lập để rút một lớp hỗ trợ](../../outputs/practice-adaptive-eight-2026-10-25/README.md). Lưu mức/chuỗi để lượt sau tiếp tục; bài kiểm tra vẫn20/18vàtiming cũ. Chỉ prototype localadaptivePractice, chưa áp dụng toàn thư viện/game/selector; browserQAblocked. Mô tả20câu tập ở mốc dưới là bản prototype trước thay đổi này.

Prototype25/10 theo yêu cầu Huy: [C3/D6 ba phần](../decisions/2026-10-25-practice-three-part-c3-d6-prototype.md) gồm ví dụ tự điền,20câu tập hỗ trợ giảm dần không tính giờ, rồi20câu đích độc lập/pass18. Đây là thử trải nghiệm local hai dạng, chưa áp dụng toàn thư viện hoặc sửa policy/game/selector. BrowserC3partial, D6/mobilevisualQAblocked; không gọi đã nghiệm thu.

Review nội dung24/10: Huy yêu cầu soạn toàn thư viện để duyệt từng bài và kiểm tra việc tách dạng có khớp selector. [Bộ83bài/244bước](../../outputs/practice-curriculum-review-2026-10-24/README.md) là Draft nội dung, chưa áp dụng game; nguyên tắc tách/ngoại lệ theo [quyết định mới](../decisions/2026-10-24-practice-small-domain-exceptions.md). [Đối chiếu selector](../../outputs/practice-curriculum-review-2026-10-24/selector-alignment.md): runtimec34b286còn resolver nhóm cũ; cần nối bài/mức trước aggregate/rank/cutoff, giữ policy từng chế độ. Chưa sửa selector hoặc deploy.

Leo Tháp V1.1 đã online staging `c34b286`: lỗiA≥0,05trước, cònchỗbùtốcđộT≥0,05khác, tốiđa2; partial/chunktiming/ánhxạX4/cutoffscope vàguidedzen đã nối với bài20/18 hiệncó. Bao gồm flowcebb172/cutoffb67b2fe. RailwaySUCCESS13:52:25 VN24/10; HTTPS13:53:20 VN qua.12fixturegiữtiếnđộ; visualQAblocked. [Release](../../outputs/tower-staging-2026-10-24/release.md). Các dòngchưaimplement/deploy phía dưới là mốc lịch sử.

Cập nhật24/10: [Hoàn thành mục tiêu đúng phương pháp](../decisions/2026-10-24-practice-method-goal-completion.md) đã sửa local `b67b2fe`: cutoff4chiều, không loại nhánh chưa luyện; nhu cầu mới sau mốc vẫn được xét và guided cần pass làm thẳng mới.13mục nhiều nhánh được rà/sửa chung, dữ liệu cũ giữ và phục hồi đúng scope từ result. [Kiểm thử/trạng thái](../../outputs/practice-goal-scope-fix-2026-10-24/README.md); chưa deploy mới.

Leo Tháp24/10: [Spec chọn dạng V1](tower-target-selection-spec.md) đã biên soạn theo yêu cầu chốt của Huy: lỗi Wilson90≥0,05 trước, còn chỗ bổ sung dạng tốc độ T≥0,05 khác; tối đa hai mục (V1.1). Selector chỉ chọn mục/lý do, dùng bài/benchmark/flow operation hiện có. Spec ghi phần nối zen vào contract/route/cutoff còn thiếu; chưa sửa runtime hoặc triển khai Leo Tháp. Không đổi selector Nước Rút/Cháy Não.

Cập nhật24/10 sau audit: Huy đã yêu cầu [triển khai flow đề xuất](../decisions/2026-10-24-practice-flow-audit-followthrough.md). Local `cebb172` nhớ nhánh/chọn bước chưa đạt, bài dở/replay, prep benchmark, feedback, kết quả và review đã sửa; chưa push/deploy mới/visualpass. [Báo cáo](../../outputs/practice-flow-fix-2026-10-24/README.md). Các trạng thái “Draft/chưa implement” trong báo cáo audit và dòng dưới là mốc trước yêu cầu này.

Quyết định24/10 sau audit UI: [Vào lại chọn sẵn bước chưa đạt, bước đã đạt vẫn được luyện lại](../decisions/2026-10-24-practice-next-unpassed-step.md). Đã chốt, chưa implement trên `d57c707`; [báo cáo UX](../../outputs/practice-flow-audit-2026-10-24/REVIEW.md) tách riêng các đề xuất còn Draft.

Ưu tiên mới nhất24/10: [Chỉ giữ bộ chọn mục tiêu cũ; toàn bộ đường/bài/phân phối dùng operation mới](../decisions/2026-10-24-operation-practice-staging.md). Huy yêu cầu phát hành staging. Các mô tả A/B/probe,8/7,mean/milestones bên dưới là lịch sử hoặc selector metadata, không còn là flow cho bài mới. Luyện mới dùng60mục/74phươngpháp/226bước,20/18 và retry ngay. Source1972111 đã deploy staging SUCCESS và HTTPS đã xác minh; chi tiết ở [release](../../outputs/practice-staging-2026-10-24/release.md).

Cập nhật24/10 ảnh00:50: [Home luôn ưu tiên dạng gợi ý](../decisions/2026-10-24-practice-home-suggestions.md). Bài đang luyện nằm ở mục phụ; không dùng bài lưu làm thẻ chính khi selector rỗng và không tự mở lại phiên khi vào home. Không đổi policy selector hoặc benchmark; sửa local, chưa phát hành.

Cập nhật24/10: UI và retry mới đã implement local45981ff; xem [báo cáo](../../outputs/practice-design-2026-10-24/README.md). TypeScript/API/logic qua; visualQAblocked vì browser vẫn disabled dù Huy đã cho thử lại. Chưa push/deploy/native. Các đoạn “chưa implement” phía dưới là mốc trước thay đổi này.

**Quyết định mới nhất — đã chốt, chưa implement:** [Luyện lại ngay](../decisions/2026-10-23-practice-immediate-retry.md) bỏ chặn24h giữa các lượt luyện lại, giữ20fact khác nhau trong mỗi bài/pass18. Được gặp lại câu cũ, ưu tiên chưa gặp/lâu chưa gặp và xáo thứ tự. Runtime contentv2 bên dưới chưa áp dụng thay đổi này.

**Hướng thiết kế23/10 — đã triển khai local, chưa phát hành:** Huy yêu cầu [rule chung luyện theo thao tácv1](practice-operation-rules.md):20 câu mỗi bước/pass18 đúng độc lập đồng thời đủ nhanh; phân bổ benchmark từ60% câu đích hiện tại; mẫu Nhân11 có mốc2,1/3,3/3,9s. Các mặc định khởi tạo do Codex hệ thống hóa có ghi rõ trong spec. Phần dưới mô tả policy cũ và các release của nó; không lấy việc chốt spec mới làm bằng chứng runtime đã đổi hoặc tự sửa phiên8/7.

Bản operation-v1/contentv2 hiện có ở `work/practice-operation-v1`:65 dạng nguồn được biên soạn thành60 mục luyện/74 nhánh/226 bước; tất cả đủ một đường20 câu/bước trên owner sạch. [Rule xử lý kho/gộp](practice-operation-pool-rules.md) sở hữu quy tắc gộp và đường mới; [báo cáo](../../outputs/practice-operation-pool-fix-2026-10-23/README.md) ghi commit/QA/giới hạn retry. Bộ nhóm giữ d của từng câu nguồn, phủ mọi thành viên, không tự cấp đạt từng dạng. Phiên cũ giữ contract; bản local không đổi staging đang online.

Cập nhật sửa UI/điều hướng23/10: `489b0a8` khôi phục từng chặng trên timeline, hướng dẫn tùy chọn và câu mới sau worksheet; phiên guided mới đã có đầy đủ cả mục tiêu đúng/nhanh nối tiếp sang tốc độ trong cùng session, giữ đích/mốc của selector. Accuracy-only không tự thêm tốc độ, free speed vẫn tự chọn; phiên đã bắt đầu giữ nguyên contract. Không đổi số kiểu,8/7 hoặc benchmark. Release/giới hạn tại [bản sửa UI/userflow](../../outputs/staging-ui-flow-fix-2026-10-23/release.md); visual QA còn blocked, không coi đây là nghiệm thu UI.

Mốc cập nhật: 23/10/2026. Quyết định mới [mọi bộ trộn/tốc độ tám câu](../decisions/2026-10-23-practice-eight-question-batches.md) thay ngoại lệ P2 12/11 trong bàn giao22/10. Các phần khác theo [01-LATEST-DECISIONS](../../sources/practice-approved/01-LATEST-DECISIONS.md), [02-FREE-PRACTICE](../../sources/practice-approved/02-FREE-PRACTICE.md) và các spec được [START-HERE](../../sources/practice-approved/00-START-HERE.md) chỉ dẫn.

## Hai luồng

| | Gợi ý Nước Rút | Luyện tự do |
| --- | --- | --- |
| Chọn dạng/mục tiêu | Tối đa hai hướng từ bằng chứng | Người chơi tự chọn |
| Điểm vào | Log, thiếu thì probe theo cấu hình | Tự chọn chặng, mọi chặng mở |
| M cá nhân | Có trong các mốc luyện nhanh | Không |
| Benchmark tổng hợp | Có, đúng phạm vi | Có, đúng phạm vi |
| Hoàn thành | Phải đạt rule | Phải đạt rule; chọn chặng không cấp thành tích |

## Cơ chế chung từ hai dạng mẫu

Huy xác nhận lại ngày23/10: P2 và C8 được làm mẫu để triển khai **cùng cơ chế luyện trên toàn bộ các dạng**. Rule Nước Rút đã chốt; cơ chế chọn mục tiêu Cháy Não đang xây riêng, không dùng phần đang Draft của Cháy Não để mở lại rule Nước Rút.

Dùng chung cách chọn điểm vào trong từng luồng, ghi nhận kiểu tự làm đúng, xử lý sai tại chặng, giữ tiến độ, vào thẳng tốc độ khi đủ log, tối đa ba mốc M→T trong luồng gợi ý, và công nhận ngay trong lượt luyện. Luyện nhanh cùng dùng điều kiện đủ đúng + mean tất cả câu đúng đạt đích + timing hợp lệ; đạt mốc cao công nhận mốc thấp, không thi lại. Luyện tự do giữ cùng rule chấm, nhưng tự chọn chặng và không dùng log/M/probe để chọn đường.

Phần cấu hình theo dạng gồm nội dung/kiểu cần phủ, cơ cấu bộ và benchmark giây tương thích. Huy chốt tiếp **mọi bộ trộn/tốc độ8 câu**; runtime dùng≥7 đúng, không còn ngoại lệ12/11 cho P2. Không sao chép đích3,34s/3,67s sang dạng khác. Chặng học distinct_types vẫn theo số kiểu thực tế, không ép mọi chặng thành8 câu.

Code3032d65 cùng sửa đóng góiab28c4c đã deploy staging SUCCESS13:44:04 VN23/10: P2 mixed/speed8/7, tỷ lệ25/75/20%=3/3/2 phủ thuận tính và nâng cao; C8 giữ1–2–1–4,8/7. Bộ mới khóa policy vào session; lượt12 câu đã bắt đầu giữ hợp đồng cũ khi tiếp tục để không cắt câu/reset tiến độ. HTTPS ba bộ và bundle mới đã xác minh; chưa visual QA mới. Release/QA tại [bản cập nhật tám câu](../../outputs/staging-eight-question-2026-10-23/release.md).

**Review lại độ dài bộ ngày23/10:** Huy nhớ đã yêu cầu đưa toàn bộ bài trộn và bài tốc độ về8 câu để ngắn hơn, yêu cầu tra lịch sử; đây chưa phải lệnh sửa/deploy. Đã đọc hết các trang lịch sử trả về của chat *Thiết kế lại cơ chế luyện tập Nhẩm Nhanh*, *Continue sprint practice UI design* và *Prototype luyện tập Nhẩm Nhanh*. Tìm được hai lượt liền nhau trong chat cơ chế22/10: Huy hỏi “11 câu liệu có dài quá không?” (`01a16282-f017-7393-9335-0612ddc9e8ba`), Codex đề xuất8 câu/≥7 đúng nhưng tự cụ thể hóa cho C8; tiếp đó Huy hỏi “ok vậy thì rule này sẽ áp dụng toàn bộ cho đầy đủ các dạng chứ” (`01a16284-711f-76e1-a0d8-bf02bb60fb88`). Câu trả lời của Codex xác nhận điều phối chung nhưng lại giữ P2 ở12/11. Chưa tìm được câu Huy nói rõ đổi **toàn bộ bài trộn và tốc độ** thành8 trong lịch sử đã đọc; cũng không được lấy lời Codex giữ P2 làm bằng chứng Huy đã chủ động chọn ngoại lệ P2 sau yêu cầu rút ngắn. Handoff/spec/UI ngày22/10 và code9042d9b đều ghi P2 12/11, C8 8/7, thể hiện cách đã ghi nhận/triển khai, không tự giải quyết được phạm vi ý định của Huy trong hai câu liền nhau. Chưa đổi số câu, ngưỡng đúng, blueprint hoặc benchmark theo việc rà soát này.

Đối chiếu code staging9042d9b: catalog29 dạng dùng chung `trainingEngine.ts`; benchmark/bộ nhanh mới cấu hình cho P2 và C8, 27 dạng còn `benchmark: null`, bị chặn bắt đầu luyện nhanh. Đây là phần cấu hình/triển khai chưa hoàn thành của phạm vi chung, không phải quyết định chỉ triển khai hai dạng. Không bịa con số để lấp thiếu. Nguồn xác nhận cũ: chat *Thiết kế lại cơ chế luyện tập Nhẩm Nhanh*, lượt22/10 `01a16284-711f-76e1-a0d8-bf02bb60fb88` và `01a16286-8320-7963-85db-9c3a77da933b`; chi tiết đã có trong spec điều phối chung §2, §9 và 01-LATEST-DECISIONS. Xem [ghi nhận phạm vi](../decisions/2026-10-23-practice-shared-mechanism.md).

## Các điều kiện phải giữ

- Luyện đúng: một câu mới đúng độc lập mỗi kiểu, đủ kiểu mới hoàn thành; sai giữ tiến độ, đề mới cùng kiểu. Không gate tốc độ, không nợ sửa, không thêm bài thi.
- Mọi bộ trộn và bộ luyện/xác nhận tốc độ mới:8 câu, ít nhất7 đúng. P2 bài trộn và speed đều8/7, không giữ ngoại lệ12/11.
- C8 speed: 8 câu, ít nhất 7 đúng; blueprint A1:A2:B1:B2 = 1:2:1:4.
- Bộ nhanh: đủ độ đúng, mean tất cả câu đúng trong chính bộ đó ≤ T đã khóa, timing hợp lệ. Không bỏ câu đúng chậm/ghép bộ; mốc trung bình không phải deadline từng câu.
- B thô giữ provenance. T thực thi hướng về B làm tròn lên 0,01s; so mean chưa làm tròn với T đã khóa. P2 tham chiếu T=3,34s; C8 T=3,67s.
- Các con số B/T của P2/C8 là snapshot tạm từ Nước Rút tương ứng; không dùng nguyên các con số này cho dạng khác, mọi mode hoặc chặng dễ. Cơ chế luyện/chấm vẫn dùng chung; từng dạng cần cấu hình benchmark/bộ nhanh hợp lệ để xác nhận tốc độ.
- Gợi ý Nước Rút correct-but-slow có M từ log hợp lệ; ≥5 câu đúng trong ≥2 lượt, chậm hơn B ở ≥2 lượt và benchmark đủ dùng. Không yêu cầu làm bài kiểm tra mới chỉ để biết M.
- Tối đa ba mốc M→T cố định, có thể vượt nhiều mốc trong một bộ; không reset/xóa thành tích vì lượt sau kém.
- Câu đã trợ giúp/lộ đáp án không tính như câu độc lập; timing gián đoạn không biến thành câu toán sai.
- Sai phản hồi cụ thể, tự chuyển 5 giây và có dừng đọc; hướng dẫn giữ kết quả trung gian.
- Luyện không tự ghi ranked/NQ hoặc mở bậc chơi thật.

## Spec đầy đủ

Thứ tự chi tiết và provenance trong sources/practice-approved/00-START-HERE.md. P2 v4.0 trong file percentage-practice-path-spec-2026-10-21.md là nguồn nội dung; số câu/ngưỡng bộ trộn và tốc độ đã được quyết định23/10 thay bằng8/7. Các bản v3.x là lịch sử. Nội dung/sinh/chọn câu có29 mã; không coi fixture UI là generator.

Không khôi phục policy cũ: 9/10 nhiều ngày, focus 6 câu, 1,5× target, 0,9×d, tự lùi nền sau lỗi, câu trả nợ, ép mọi dạng 12 câu.

## Trạng thái implement

### Đường học toàn bộ29 dạng — cập nhật23/10

Theo yêu cầu Huy muốn trải nghiệm toàn bộ và báo phần thiếu, đã đối chiếu spec nội dung/sinh câu21/10 cùng code. Cấu hình học có29 dạng,48 chặng (47 chặng theo kiểu,1 bộ trộn),146 kiểu; compiler kiểm tra thứ tự chặng theo nhánh và từng kiểu đều có dòng nguồn. Staging557e1f1 bổ sung lời giải tính từng bước cho các nhóm còn sơ lược, đúng phương pháp theo nhánh, chỉ vị trí chặng trong guided và nút chuyển chặng sau khi tự luyện đạt. Nút chỉ mở chuẩn bị chặng tiếp, không cấp tín chỉ/khóa chặng/dùng log chọn đường. Giữ bộ8/7 và tiến độ đã lưu.

**Giới hạn thực sự:** tốc độ ngoài P2/C8 vẫn thiếu cấu hình runtime đủ để công nhận đạt,27 dạng chưa bật. Đã tìm thấy báo cáo aggregate lịch sử21/10 cho nhiều dạng, không được diễn đạt rằng không có số liệu nào ngoài hai mẫu; nhưng chưa có đủ blueprint8/mốc giây/scope được kiểm chứng cho mọi dạng. Không mở lại rule điều phối đã chốt, không tự dùng T của P2/C8 cho dạng khác. Riêng căn số chính phương có đúng7 đề đích (n=6…12) nên không thể đáp ứng bộ8 đề mới độc lập khi giữ nguyên miền và quy tắc chống lặp; cần quyết định phạm vi/ngoại lệ trước khi bật. Spec cho√25 làm minh họa ngoài miền, không cho tính tín chỉ đích.

[Độ phủ từng dạng/chặng và phần thiếu](../../outputs/staging-paths-2026-10-23/coverage.md), [release và QA](../../outputs/staging-paths-2026-10-23/release.md). Báo cáo sử dụng snapshot nội dung và aggregate lịch sử để truy vết cấu hình, không phải lần phân tích player mới.

Bản main có practice cũ đã phát hành và tracking. Nhánh staging nền `393ff8b` implement policy mới; bản `ec76afb` đã deploy riêng ngày23/10 tại https://nham-practice-web-staging.up.railway.app/ . Hai commit96182e2/ec76afb chỉ sửa responsive. Bằng chứng và giới hạn QA trong outputs/staging-2026-10-23/deployment.md. Bàn giao UI không phải ứng dụng engine thật. Leo Tháp/Cháy Não/Tổng hợp có nguồn thiết kế tiếp theo, xem [open-mechanics](open-mechanics.md); không nhập đề xuất mới vào rule đã chốt.

### Bộ test gợi ý staging — 23/10

Commit `3fd482e` đã deploy riêng staging; một tài khoản test có 10 hồ sơ lịch sử khử danh và 2 ca mô phỏng P2/C8, giữ tiến độ riêng. Replay cố định theo snapshot 11:27:26 VN ngày23/10. Timing lịch sử thiếu cờ gián đoạn nên chỉ dùng độ đúng; không tự tạo M/tốc độ. Kết quả 12/12 khớp rule trong bộ test không phải độ chính xác toàn người chơi. Không thay chính sách luyện tự do hoặc gameplay production. Bằng chứng/phạm vi tại [release](../../outputs/staging-fixtures-2026-10-23/release.md).

### Minh bạch gợi ý trong bộ test — 23/10

Theo yêu cầu Huy, staging `9042d9b` hiển thị lý do và các câu sai/bỏ qua ngay trong từng thẻ gợi ý, cùng đáp án đúng, vị trí lịch sử, nguồn Nước Rút/nguồn bổ sung và câu cùng kiểu đã làm đúng mới hơn. Thông tin lấy từ đúng tập quan sát bộ chọn đang dùng; không suy động cơ nhận thức, không coi timing thiếu là chậm/sai, không thay chính sách chọn hoặc cấp thêm thành tích. Tính năng chi tiết bật riêng cho tài khoản fixture; không mở dữ liệu người khác.

### Draft — đánh giá mức đáng luyện theo số lần gặp và diễn biến mới

Phản hồi Huy từ ảnh Hồ sơ06 lúc13:04 ngày23/10: sai2/17 câu có thể là tỷ lệ không đáng ưu tiên luyện. Đối chiếu đúng bộ replay11:27:26 VN: dạng Cộng hai số có nhớ có15 đúng/2 sai trên17 câu khác nhau trong5 ván Nước Rút; hai ván mới nhất có6/6 đúng. Rule hiện hành vẫn chọn vì lỗi ở2 ván và thiếu timing hợp lệ để xếp theo đóng góp toàn ván. Đây là hạn chế cần review về điều kiện chọn/thứ hạng, không phải lỗi đếm.

Đề xuất **Draft**: coi lỗi lặp ở2 ván là tín hiệu cần xét, kết hợp mẫu số/tỷ lệ sai, bằng chứng đúng mới hơn và tác động tới mục tiêu khi đo được để quyết định có nên ưu tiên. Trường hợp lỗi ít và kết quả gần đây cải thiện có thể chỉ theo dõi; không cần lấp đủ2 thẻ. Huy chưa chốt công thức hoặc ngưỡng tỷ lệ cho Nước Rút; chưa đổi code/deploy, không tự chuyển công thức Draft của Cháy Não sang Nước Rút.

### Đối chiếu cửa sổ bằng chứng — 23/10

Huy yêu cầu đọc lại rule: năm ván gần nhất là dữ liệu chính; chỉ xem lịch sử bổ sung khi chưa rõ và có đối chiếu chế độ khác. Đây là audit source/code tại staging `9042d9b`, không phải quyết định công thức mới hoặc một lần phân tích production mới.

- **Nước Rút đã bàn giao:** spec chọn hướng v3.1 §2–3 dùng năm ván có trả lời gần nhất hợp lệ trong bảy ngày, cùng bậc/nội dung/luật. Khi dạng ít quan sát, bất thường hoặc chưa rõ lặp lại, xét thêm tối đa năm ván có nội dung tương đương **cho từng dạng và từng chế độ khác**, cùng bảy ngày; giữ nguồn riêng. Không thấy nhánh lấy ván Nước Rút thứ6–10 trong bản spec này. Bù ván bị loại không phải mở rộng cửa sổ thành mười ván.
- **Nhánh 5→10 trong conversation:** chat *Hoàn thiện cơ chế luyện tập*, lượt `01a16487-748c-76f2-97b7-74a09fc7d33b`, Huy đề nghị xem thêm năm ván trước nếu năm ván chính chưa rõ pattern. Phạm vi đang bàn là Cháy Não. Nguyên tắc năm ván chính được nhắc lại sau đó; trigger mở rộng và cách xếp ứng viên chỉ có trong lịch sử vẫn Draft trong [spec Cháy Não](blitz-practice-direction.md), không tự biến thành policy Nước Rút.
- **Code staging:** `server/training.ts` chọn năm ván Nước Rút tương thích; không mở rộng sang ván6–10. Chỉ tra log Cháy Não/Leo Tới Nóc khi có lỗi ở đúng một ván Nước Rút (`wrongRuns.size === 1`), rồi lấy tối đa năm ván có dạng tương đương cho mỗi chế độ. Chưa có nhánh xét bổ sung tổng quát cho các tình huống ít dữ liệu/bất thường nêu trong spec; không dùng các câu đúng ở nguồn khác để điều chỉnh mức chắc chắn khi đã có hai ván lỗi. Truy vấn nền còn giới hạn100 ván mọi chế độ trước khi lọc Nước Rút; cần kiểm tra trường hợp chơi dày để bảo đảm không cắt mất cửa sổ chính hợp lệ.
- **Giới hạn bộ test:** `work/staging-fixtures/extract.py` chỉ nhập năm ván Nước Rút và năm ván gần nhất tổng cộng mỗi chế độ khác, trước khi lọc nội dung tương đương. Vì vậy có thể thiếu các ván bổ sung theo từng dạng mà spec cho phép. Kết quả khớp oracle chỉ xác nhận hành vi trên tập đã nhập, chưa xác nhận đủ độ phủ truy xuất bằng chứng theo spec. Chưa sửa/reseed hồ sơ hoặc thay tiến độ.
- **Hồ sơ06:** năm ván Nước Rút chính là lượt6–10 trong danh sách lịch sử trộn các chế độ; hai lỗi `97 + 25` và `88 + 48` ở lượt8/9 nằm ngay trong cửa sổ chính. Số17 là số câu khác nhau sau khử trùng của dạng, gồm15 đúng/2 sai. Hai ván Nước Rút mới nhất đúng6/6 không thay thế cửa sổ năm ván. Đề xuất chỉ theo dõi từ nhận xét2/17 ở trên chưa được chốt; không tự bỏ hai lỗi còn trong năm ván hoặc dùng hai ván mới nhất làm cửa sổ mới.

Nguồn: [spec Nước Rút v3.1](../../sources/practice-approved/specs/sprint-practice-direction-spec-2026-10-21.md), [quyết định/phần còn Draft của Cháy Não](../decisions/2026-10-23-blitz-evidence-after-training.md), code `game-staging/server/training.ts` tại commit nêu trên. Chưa đổi thuật toán/deploy trong lượt đối chiếu này.

## Cập nhật cấu hình tốc độ 23/10 — cc001f6

Đã tách khoảng thiếu triển khai khỏi khoảng thiếu benchmark thực sự. Blueprint8 câu có cho29 dạng;27 dạng bật được tốc độ với78 cấu hình theo dạng/bậc. Snapshot chỉ đọc23/10 lúc14:20:15 VN, sự kiện nhận gần nhất14:20:08;445 ván đạt đủ điều kiện, loại test đã biết và10 hồ sơ replay đang chẩn đoán. B theo median của mean mỗi hồ sơ, T làm tròn lên10ms; không dùng 0,9×d hoặc ngân sách Cháy Não.

Tự luyện dùng cấu hình tham khảo cố định theo dạng, công bố bậc và số mẫu; không nhìn log cá nhân để chọn đường. Gợi ý lấy đúng cấu hình cùng bậc/luật với bằng chứng; thiếu ở bậc đó không mượn bậc khác. P2/C8 bậc4 giữ T=3,34/3,67 giây và nguồn snapshot21/10 đã công bố. Lượt đã bắt đầu giữ benchmark/blueprint/ngưỡng; phiên mới khóa cấu hình mới. Blueprint các dạng khác được biên soạn từ kiểu học hiện có, không bê cơ cấu P2/C8. Từ benchmark game sang bộ luyện vẫn là mốc tham khảo, chưa phải đo hiệu quả học.

Hai khoảng thiếu cụ thể: tìm số thiếu trong phép cộng X1 không có câu đúng hợp lệ trong cohort Nước Rút đủ điều kiện để đặt T; căn bậc hai đã [được Huy mở thêm √169](../decisions/2026-10-23-square-root-eight-targets.md), đủ bộ8 độ đúng nhưng benchmark cũ chỉ đến√144. Không bật chứng nhận tốc độ cho miền mới bằng B cũ. Không cần chờ quyết định blueprint của27 dạng còn lại.

Bảng từng dạng/bậc/mốc/mẫu: [coverage](../../outputs/staging-speed-2026-10-23/coverage.md). Phương pháp và cách build cấu hình: [runtime guide](../../game-staging/docs/TRAINING_SPEED_CONFIG.md). Release/QA đúng commit xem [release](../../outputs/staging-speed-2026-10-23/release.md). Các dòng phía trên ghi “mới2/thiếu27” là trạng thái trước lượt này.

## Path và trải nghiệm người chơi — 49a56f7 ngày23/10

Sau phản hồi ảnh14:51, Huy làm rõ tự luyện cần cùng cấu trúc path bình thường, chỉ tự chọn bước bắt đầu; staging dùng hồ sơ giả lập để trải nghiệm như user. [Quyết định và nguồn](../decisions/2026-10-23-practice-continuous-player-flow.md).

Bản49a56f7 thu gọn bảng kiểm thử vào Công cụ kiểm thử, giữ nút Đổi hồ sơ và mở lý do ngay trong thẻ. Bấm gợi ý gọi guided start trực tiếp, không đi màn chọn mục đích/chặng tự do. Cấu trúc chung hiển thị đường/bước/vị trí/trạng thái; chuẩn bị trước bước đầu và khi đổi bước/nhánh, mở lại path khi đang làm.

Tự luyện chạy liên tục từ bước tự chọn qua các bước sau trong cùng session; không log/M/probe hoặc tự công nhận bước trước. Nghỉ/resume giữ điểm vào, mốc, câu và cấu hình đã khóa. Retry checkpoint giữ những bước đã đạt. Không tạo thêm checkpoint chưa có trong cấu hình nội dung; luyện đúng không tự bắt tốc độ.

Nút Bắt đầu lại trải nghiệm hồ sơ này chỉ reset tiến độ/bài luyện/đề đã lộ của hồ sơ test hiện tại, không đổi lịch sử frozen/gợi ý/các hồ sơ khác. Lưu snapshot dự phòng trong staging DB; generation chặn lệnh pending trước reset. Không tự reset tài khoản đang test khi deploy hoặc QA.

Kiểm thử49 điểm vào/88 chuyển bước, các trường hợp sai/tiếp tục/retry và27 speed direct; bản sao local riêng của12 hồ sơ hoàn thành17 guided path. Không có phân tích player mới. Runtime cũ không gửi flowVersion vẫn giữ protocol cũ; UI mới dùng flowVersion2 và bổ sung metadata khi resume, không cắt bộ cũ/reset thành tích. [Release/giới hạn](../../outputs/staging-flow-2026-10-23/release.md), [review nguồn](../../outputs/staging-flow-2026-10-23/review.md).

## Đối chiếu dùng chung với Cháy Não — 23/10

**Cập nhật hoàn thiện thư viện sau yêu cầu mới:** local đã đủ65 dạng/119 chặng/270 kiểu và65 cấu hình Cháy Não.36 mã đã có nội dung; căn8 đề có timing đúng nguồn; S3 là bộ5 đề đích+3 bình phương nền công bố riêng. Giữ29 dạng cũ và27 benchmark Nước Rút. [Chủ sở hữu nội dung mới](blitz-library-content.md), [QA/trạng thái](../../outputs/blitz-complete-library-2026-10-23/README.md). Chưa phát hành hoặc visual QA. Các báo cáo29/65, S2 chặn bên dưới là mốc audit trước khi bổ sung.

**Cập nhật sau khi Huy yêu cầu triển khai:** đã nối local mục tiêu theo mode,13 nhóm acceptance Cháy Não, HTTP trọn bộ và regression Nước Rút/path qua;28 dạng có mốc Cháy Não, S2 chặn do miền,36 mã chưa có path. Chưa commit/push/deploy hoặc visual QA. Xem [báo cáo triển khai](../../outputs/blitz-speed-goals-2026-10-23/README.md). Các dòng dưới ghi trạng thái trước lệnh triển khai, không phải trạng thái code mới nhất.

Đã kiểm tra code/nội dung: thư viện29 dạng không đồng nghĩa phủ toàn Cháy Não. Danh mục bộ sinh dùng chung có65 mã;36 mã chưa có path.29 mã hiện có khớp580.000 câu sinh mẫu, có49 chặng học/trộn,146 kiểu; các27/78 cấu hình tốc độ đang có vẫn là Nước Rút, chưa có cấu hình Cháy Não. Riêng căn thêm√169 thuộc S6 trong game, cần contract phạm vi trước khi dùng bộ8 hiện có xác nhận S2 Cháy Não. [Audit từng mã và giới hạn](../../outputs/blitz-library-audit-2026-10-23/README.md).

Huy nêu hướng lấy điểm vào cao nhất giữa các chế độ để dùng lại năng lực đã có. Chi tiết hợp nhất bằng chứng theo kiểu/phạm vi/nhánh, xử lý lỗi mới và pass bộ tốc độ Cháy Não vẫn Draft; không lấy max số bước giữa những tuyến không tương đương. [Tài liệu sở hữu phần nối](blitz-shared-path-integration.md), [ghi nhận nguyên tắc](../decisions/2026-10-23-practice-cross-mode-entry.md). Không đổi luyện tự do hoặc benchmark/pass Nước Rút; chưa sửa game/deploy trong lượt này.

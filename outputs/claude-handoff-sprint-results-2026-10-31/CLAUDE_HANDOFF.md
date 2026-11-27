# Bàn giao Claude — Nước Rút: màn kết quả, danh hiệu và động lực chơi tiếp

Ngày 31/10/2026, giờ Việt Nam. Chủ sản phẩm: Huy. **Huy yêu cầu gom context để chuyển sang Claude làm tiếp. Dừng việc tự iterate thiết kế của Codex.**

## 1. Đọc phần này trước

Huy muốn cải thiện động lực chơi lại Nước Rút bằng **danh hiệu + so sánh xã hội + câu khịa ngắn, cay, vui**. Huy thích hướng **Never Give Up**. Nhưng các prototype vừa làm chưa đạt: bản đầu xa design hiện tại; các bản sau chồng nhiều thông tin và nhiều lời giải thích. Phản hồi nội dung cuối trước bàn giao: **“tôi thấy nó trên tổng thể màn này đang hơi nhiều thông tin quá”**.

**Không có layout kết quả mới nào được Huy duyệt.** Bản “gọn” là cách Codex tự thử sau phản hồi quá tải; Huy chưa chọn việc giấu mastery/NQ/chia sẻ vào Chi tiết. Đừng nhận bản mới nhất làm spec đã chốt, cũng đừng chỉ polish nó rồi coi là giải quyết.

Điểm xuất phát tốt nhất là **màn kết quả web đang có**, hiểu thứ tự ưu tiên và phần nào dư trước khi thêm nội dung. Giữ thế giới thị giác hiện tại: giấy ô ly, navy/vàng/bút đỏ, kiểu danh hiệu có highlight/stamp, component và cảm giác game. Huy đã yêu cầu rõ **prototype bản web**, không khung iPhone/native.

## 2. Intent của Huy và phạm vi được phép

Ban đầu Huy hỏi hiệu quả các bậc Nước Rút, đang nghĩ thêm bậc mới và BXH cần ghi bậc (hiện bảng chung thực tế chỉ nhận bậc1). Sau phân tích journey, cuộc thảo luận thu hẹp sang màn kết quả/động lực chơi tiếp.

Huy bác giả thuyết thêm mốc nhập môn60s sẽ tăng động lực. Hướng Huy muốn:

> Chơi thử một lần → thấy kết quả kém, danh hiệu “Học sinh lớp6”, vị trí tương đối thấp → muốn tốt hơn, không muốn kém người khác → chơi tiếp để gỡ.

Các yêu cầu và lựa chọn đã rõ:

- Khai thác hệ Học sinh lớp1–12 / Thủ khoa / Thần đồng / Máy tính người đã có.
- Vừa khịa vừa phải có vị trí cụ thể; Huy vẫn muốn thấy top bao nhiêu, không chỉ một nickname vui.
- Huy thích **Never Give Up**, yêu cầu câu ngắn và cay hơn.
- Huy thấy **“Ván này vượt15% thành tích ở Bậc1”** khó hiểu, khô như báo cáo.
- Ví dụ Huy từng nêu “Top15% Never Give Up nhất”; sau đó chính Huy nhận ra **Top15% nghe như giỏi** nên dễ hiểu ngược ý.
- Huy đồng ý **thử trong prototype** câu “Còn85% người chơi ở phía trước” và các câu khịa ngắn được đề xuất.
- Màn tổng thể phải gọn, không mỗi ý thêm một dòng/card/nhãn.

Huy diễn đạt mục tiêu cảm xúc là để người chơi thấy vị trí “thông minh/dốt” của mình. Khi triển khai đo lường, cần hiểu đây là ý định tạo động lực cạnh tranh: thang nhẩm trong game chưa được kiểm định như phép đo trí thông minh hay IQ, danh hiệu lớp cũng không phải chứng nhận năng lực học sinh thật. Không cần chất đầy disclaimer lên UI, nhưng đừng tạo claim khoa học không có căn cứ.

**Ủy quyền hiện tại là context/prototype.** Chưa có quyền thay rule, backfill state, sửa benchmark production, push/deploy, merge main/native/staging. Chưa chốt exact copy, vị trí UI, ngưỡng, population, mapping câu khịa hoặc giấu thông tin nào. Không quay lại mốc60s như hướng đã được duyệt.

## 3. Những gì đã thử — và vì sao chưa ổn

| Bản | Nội dung | Trạng thái |
| --- | --- | --- |
| Mốc60s | Thêm thành công nhập môn | Huy không tin vào giả thuyết động lực này; đã chuyển hướng |
| Web social loop | Mock HTML riêng; đẩy danh hiệu/percentile thành trọng tâm | Huy nói khác design hiện tại quá |
| Aligned | Bundle component web thật; chỉ sửa caption và đích lớp tiếp theo | Gần design gốc hơn nhưng câu “vượt15% thành tích” bị Huy chê khó hiểu/không vui |
| Roast v1/v2 | Never Give Up/Ở lại lớp, câu khá dài; Top15% đùa | Huy thích Never Give Up nhưng muốn ngắn/cay, Top15% gây hiểu ngược |
| Roast v3 | Câu ngắn, dòng85% ở phía trước, dòngTop85% riêng; giữ toàn bộ thông tin gốc | Huy nói tổng thể quá nhiều thông tin |
| Simple v4 | Gộp vị trí; mastery/NQ/stats/đích lớp/chia sẻ trong Chi tiết ván | Codex tự dựng để thử, **chưa Huy duyệt**; sau đó Huy yêu cầu chuyển Claude |

Vấn đề quá trình: thêm copy theo từng ý khiến mỗi ý có một nhãn/dòng, đồng thời giữ mọi thông tin gốc. Hai cách diễn đạt cùng percentile bị lặp; mục tiêu lên bậc và mục tiêu lên lớp cùng cạnh tranh chú ý; thêm câu khịa thứ hai dưới mục tiêu làm màn dài hơn. Việc dùng lại component/styles không tự bảo đảm hierarchy đã đúng.

## 4. Ngân hàng câu khịa — đề xuất, không phải copy đã chốt

| Kết quả/tình huống | Câu được đề xuất |
| --- | --- |
| Thấp, hệ Never Give Up | “Nhanh thì chưa. Lì thì có.” / “Tốc độ khiêm tốn. Ý chí thì không.” |
| Trung bình | “Cũng biết nhẩm. Chưa biết nhanh.” / “Tạm được. Đừng gáy.” |
| Khá | “Có tiến bộ. Bớt quê rồi.” / “Bắt đầu có quyền tự tin.” |
| Thủ khoa | “Được. Cho gáy một ván.” / “Rồi, ai hỏi mà giỏi?” |
| Thần đồng | “Khịa không nổi. Cay thật.” / “Giỏi thế ai chơi lại?” |
| Máy tính người | “Bạn nhập đáp án hay xuất dữ liệu?” / “Đề nghị chứng minh mình là người.” |
| Vừa lên lớp | “Ơ, tưởng chỉ được thế thôi.” |
| PB mới nhưng chưa lên lớp | “Nhanh hơn rồi. Vẫn ở lại lớp.” |
| Ván sau kém hơn | “Ủa, tiến bộ ngược à?” |
| Nhiều ván không cải thiện | “Quen lớp quá không nỡ đi à?” |

Chỉ dùng câu phụ thuộc lịch sử khi thật sự biết lịch sử, ví dụ không nói “tiến bộ ngược” ở ván đầu. Chưa có mapping từ grade/percentile/số lần chơi sang câu. Đừng áp câu tiêu cực cho mọi kết quả, hay lặp mãi một câu bất chấp tiến bộ.

## 5. Phân biệt các hệ đang bị chồng lên màn

1. **Bậc Nước Rút 1–5:** tiến trình nội dung, qua bậc cần2 lượt đạt trong3 lượt gần nhất. Mốc v3 lần lượt45/49/53/55/60s cho20 câu đúng, thời gian gồm phạt; sai+2s, bỏ+3s. Không tụt bậc.
2. **Danh hiệu lớp/Thủ khoa…:** tính theo chỉ số ván, không phải bậc. `sum trọng số câu đúng / phút × accuracy²`. Trọng số hiện dùng0,75×d nếu log có skill/d; fallback theo level. Ngưỡng lớp1–12 lần lượt: `0; 4; 6; 8; 10; 12; 14,5; 17; 20; 23; 26,5; 30`; Thủ khoa36, Thần đồng48, Máy tính người65. `rank.ts` là nguồn chính xác.
3. **NQ:** hệ rating riêng, không đồng nhất với danh hiệu hoặc thời gian. Provisional dưới60 câu; percentile actual cần population settled đủ200, thiếu thì cơ chế ước tính theo thang; xem code đúng phiên bản. Không dùng NQ hiện hành để giả vờ có percentile thật ngay ván đầu.
4. **Vị trí mới đang thử:** so kết quả ván này với nhóm cùng bậc/version. Chưa chốt population hoặc current run vs PB. Prototype dùng giả lập, không phải tính năng server đã có.

Đặc biệt: `percentile15` (hơn15%) ≠ `Top15%` (nhóm đầu15%). Nếu85% ở trước thì nhãn khoảngTop85%, không phảiTop15%. Trường hợp tie, cỡ mẫu nhỏ, rounding và eligibility phải được định nghĩa nếu triển khai thật.

Mục tiêu “nhanh hơn3,8s để lên lớp7” trong fixture là ước tính giữ nguyên độ đúng/trọng số câu. Ván mới khác độ khó hoặc số sai sẽ khác; không hứa ngưỡng giây cố định cho mọi người.

## 6. Màn kết quả web hiện tại — nguồn thật

Checkout dùng xuyên suốt prototype:

`/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/admin-report-memory-20261030`

- Branch `codex/admin-report-memory-20261030`.
- HEAD đã kiểm tra khi bàn giao: `c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c`, origin/main tại local cùng commit; working tree sạch. Không tự suy remote hoặc deploy mới hơn.
- **Không có thay đổi game nào của chuỗi prototype này.** Chỉ ghi output và docs hub. Không cần port/revert game để “dọn prototype”.
- Repo có nhiều checkout do chat khác dùng; không reset/clean hoặc sửa họ để đồng bộ context.

Các file quan trọng (đường dẫn tương đối checkout; có bản sao trong gói):

- `src/screens/ResultScreen.tsx`: web result chính.
- `src/components/layout.tsx`: DesktopShell, Narrow560px, nav.
- `src/components/SprintMasteryCard.tsx`, `NqCard.tsx`.
- `src/engine/rank.ts`, `rating.ts`, `modes.ts`, `sprintMastery.ts`.
- `src/theme.ts`, `src/components/GridPaper.tsx`.
- `src/screens/LeaderboardScreen.tsx`, `server/leaderboard.ts`, `server/runStorage.ts` cho BXH.

Thứ tự gốc: mode/bậc → mastery card → còn thiếu bao nhiêu giây đạt chuẩn → thời gian rất lớn+stamp PB → PB riêng → danh hiệu+caption+progress tới lớp tiếp → lưu ván/đăng nhập → NQ → tốc độ từng câu → stats → chia sẻ/luyện/feedback. Footer Chơi lại/Về màn hình chính nằm ngoài ScrollView.

Palette nguồn: paper#EEF2F7, ink#1C2A4A, inkSoft#5B6B8C, redPen#D6362F, highlighter#FFE45C; giấy ô ly. Dùng styles/token thực thay vì vẽ một dashboard mới.

Source hiện chỉ hiển thị title ở bậc1 (`tier>1` làm tr=null). BXH chung chỉ ranked=1; ticket mastery tier>1 ranked=0. Việc mở title/bảng theo bậc cao là quyết định/implementation riêng, chưa giải quyết trong prototype này.

Nếu Claude dùng workspace: đọc AGENTS.md/CURRENT.md và `docs/design/README.md`, `docs/engineering/source-map.md` đúng phần. Nếu cần phân tích player mới phải dùng skill nham-nhanh-data/kết nối read-only hiện có, không xin ADMIN_TOKEN.

## 7. Dữ liệu đã phân tích trước khi prototype

Đây là snapshot **31/10**, không phải số realtime. Đơn vị owner/thiết bị/account/play/ticket khác nhau. Không có research_flags nên không loại thêm test lịch sử. Chỉ dữ liệu quan sát, không chứng minh câu khịa/ranking gây retry hoặc retention.

Snapshot mới nhất cho journey: **14:22:59,734 VN**, event mới nhất14:22:58,703VN.

-3.391 thiết bị first-start v3/bậc1 đủ24h:85,7% có nhập;67,3% có hoàn thành;51,0% có≥2 ván nhập.
-803 owner đủ7 ngày từ activated bậc1:225 chưa finish,359 finish nhưng chưa bao giờ≤45s,80 từng≤45s nhưng chưa mở bậc2,139 mởbậc2. Phân nhóm cùng cửa sổ, không phải funnel toàn người duy nhất.
-173/230 (75,2%) thiết bị restart ván đầu cuối cùng finish trong24h: restart không tự đồng nghĩa churn.
- Sau mở bậc mới,87,9–95,8% owner có nhập thực ở bậc mới. Nhóm đã tiến có sức kéo; chưa causal.
- Bậc4 đáng rà: ticket finish38,1% vs bậc3 53,7%; median sau phạt~70s so mốc55s. P2/M5 sai+bỏ41,5%/35,9%, không dùng làm benchmark pass mới.
-12 owner chinh phục5bậc;10/12 chơi tiếp sau đó. Chưa đủ căn cứ “hết bậc gây churn”.
-114/6.166 resultplay có mở thư viện sourcePlay chính xác trong30phút; không phải CTR trên exposure CTA.115 visit gắn NướcRút có42 trả lời;64 visit không trả lời log cuối ởhub/catalog.
-134/71/35/13 account có PB mastery server hợp lệ ởbậc2/3/4/5 nhưng không vào bảng chung.

Báo cáo đầy đủ, đơn vị và hạn chế nằm trong `analysis/`. Đề xuất mốc60s trong báo cáo/proposal cũ là lịch sử, đã nhường hướng Huy mới nhất. Không quay lại chỉ vì xuất hiện trong tài liệu.

## 8. Gói file và cách dùng

- `prototypes/aligned-existing.html`: có Hiện tại/Bổ sung so sánh, hữu ích để thấy component/layout gốc cùng fixture; vẫn là preview mock, không phải live capture.
- `prototypes/roast-ranked-v3.html`: bản Huy thấy quá nhiều thông tin.
- `prototypes/simple-unapproved-v4.html`: cách rút gọn của Codex, chưa duyệt.
- `preview-source/`: builder/entry/source transform của3bản để truy vết. File build dùng đường dẫn workspace gốc; không hứa package là một repo cài độc lập.
- `current-web-source/`: snapshot một số source UI/engine/BXH đúng HEAD, không có dependencies hay backend state.
- `analysis/`: báo cáo và aggregate sạch, không raw players.
- `manifest.json`: hashes/cỡ file để kiểm gói.

HTML được export standalone từ inline prototype; có thể mở để review. Chơi lại chỉ đổi fixture, không thật sự chơi game; danh hiệu và top trong prototype là minh họa với1000người giả,1PB/người, không population production.

QA: build/syntax/static checks qua; aligned từng được xem trong IAB. Các bản copy/rank/gọn mới nhất **chưa được visual/interaction QA đầy đủ** vì local browser bị tắt trong Work settings. Có lỗi `global is not defined` lúc unmount animation đã sửa builder bằng `global: globalThis`, nhưng không xác nhận replay bản cuối trên browser. Không biến “build pass” thành “UI đã nghiệm thu”. Native không phải target lần này.

## 9. Việc Claude nên tiếp tục

Thiết kế lại **thứ bậc thông tin của màn kết quả trong design hiện có**, để danh hiệu/khịa/vị trí cạnh tranh tạo động lực chơi tiếp mà tổng thể không rối. Chọn nội dung nào đáng hiện, gộp phần lặp, đừng thêm cả một tầng explanatory copy cho mỗi ý. Rà xung đột bậc/lớp/NQ và so sánh mới. Huy cần nhìn tổng thể một màn tốt, không một danh sách ý tưởng hay một bộ kiểm thử làm thay chứng cứ thiết kế.

Đưa proposal/prototype web để Huy review. Những lựa chọn như giấu mastery/NQ hoặc share dưới Chi tiết là phương án để cân nhắc, không quyết định đã duyệt. Xem render thật nếu công cụ cho phép và ghi đúng giới hạn nếu không. Không tự deploy hoặc sửa player data.

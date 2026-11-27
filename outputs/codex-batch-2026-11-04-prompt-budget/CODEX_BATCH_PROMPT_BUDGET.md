# Gói giao Codex: giới hạn popup và khảo sát quanh màn kết quả (G1–G4) · 04/11/2026

Người giao: Huy → Codex. Trạng thái: **Huy duyệt G1–G4 và chốt G4 = phương án A ngày 04/11; chưa code.** Chỉ staging; production cần lệnh riêng của Huy.

## Nguồn

- **Quyết định:** [docs/decisions/2026-11-04-result-prompt-budget.md](../../docs/decisions/2026-11-04-result-prompt-budget.md).
- **Đề xuất đầy đủ** (hiện trạng, lý do, đánh đổi, đo): [outputs/prompt-budget-2026-11-03/PROPOSAL.md](../prompt-budget-2026-11-03/PROPOSAL.md).
- **Prototype vị trí dòng góp ý:** https://claude.ai/artifact/CqAmNhnXjeE8xQ8P6FNRJa
  - **Màn 2** (A trên Safari) và **màn 3** (A trong Threads, từ ván 2) là bản đã chốt.
  - Màn 4–5 là phương án bị loại, không làm.
  - Prototype là mẫu bố cục; giao diện thật dùng component, theme, i18n của game.

## Hiện trạng cần biết (đối chiếu production `4da3098`)

**Màn kết quả** (`src/screens/ResultScreen.tsx`) có một **khung chân cố định** dưới ScrollView, chứa theo thứ tự:
1. `HomescreenResult`
2. `BrowserEscapeResult` (nút vàng Safari + popup)
3. `AccountRecordPrompt`
4. `SurveyA` (thẻ góp ý to)
5. Mục tiêu
6. Chơi lại
7. Về màn hình chính

**Các rule hiện tại:**
- **SurveyA:** điều kiện ở `server/survey.ts`; thẻ hiện sau 4,5 giây; chỉ né `AccountRecordPrompt`.
- **ReturnSurvey:** điều kiện ở `server/returnSurvey.ts`; popup hiện sau 3,8 giây ở màn kết quả.
- **surveyOverlay:** chỉ chặn hai popup mở cùng lúc, không giới hạn số popup trong một lần chơi.
- **Khi chuyển trình duyệt:** visitor đổi. Server chỉ ghi cặp nguồn–đích trong `escape_redemptions`.

## Việc

### G1 · Mỗi lần chơi tối đa 1 popup tự bật

**Áp cho:** popup chuyển Safari/Chrome (`BrowserEscapeResult`), popup lưu màn hình chính C3 (`HomescreenResult`), khảo sát quay lại (`ReturnSurvey`).

**Không áp cho** những gì người chơi tự bấm mở: bảng hướng dẫn, nút vàng mở lại popup chuyển, dòng góp ý mở bảng khảo sát, nút góp ý ở Home.

**"Lần chơi" = phiên tracking.** Lần mở Safari/Chrome nhờ link chuyển tính **cùng lần chơi** với phiên nguồn:
- Phiên nguồn đã có popup thì phiên đích không có popup tự bật.
- Cách làm gợi ý: mang cờ "đã dùng lượt popup" qua capsule chuyển (cùng chỗ mang snapshot), hoặc đặt cờ phiên khi `escapeArrival` có giá trị.
- Codex chọn cách làm, ghi lại lý do.

**Thứ tự ưu tiên:** ① chuyển Safari/Chrome > ② lưu màn hình chính > ③ khảo sát quay lại.

**Chọn theo ưu tiên, không theo ai hẹn giờ trước:**
- Ở mỗi màn kết quả, popup cao nhất đủ điều kiện giữ chỗ ngay khi màn mở.
- Popup thấp hơn chỉ được gọi server hoặc hiện khi mọi popup cao hơn đã chắc chắn không hiện ở màn đó.
- **Chỉ tính lượt khi popup thật sự hiện.** Popup cao hơn đủ điều kiện mà không hiện được (ví dụ chưa tạo được link chuyển) thì màn đó không có popup nào. Popup thấp hơn không được chen vào.
- Đã dùng lượt thì các popup còn lại đợi lần chơi sau.

### G2 · Khảo sát quay lại chỉ hỏi lần quay lại thật

- Không mời ở phiên đến từ link chuyển (escape redeem thành công trong phiên này).
- Không mời ở lần đầu mở bằng icon (`standalone_first_open`).
- Không mời khi phiên đã dùng lượt popup (G1).
- **Server cũng phải chặn**, không chỉ client. Client gửi kèm lý do ngữ cảnh, server từ chối mời khi phiên là phiên chuyển kênh. Codex chọn cách xác minh phù hợp, ví dụ đối chiếu `escape_redemptions` theo visitor đích và khoảng thời gian.
- Không đổi câu hỏi, lựa chọn, cách lưu.

### G3 · Thẻ góp ý không chung màn với lời mời khác

- Không hiện ở màn kết quả có, hoặc sắp có, popup chuyển Safari hay C3. Trong app, đó là ván đầu mỗi lần mở trang. Thẻ dời sang ván sau.
- **Chuyển từ app sang:** nếu visitor nguồn hôm nay (giờ VN) đã thấy thẻ thì visitor đích không thấy lại trong ngày. Server nối qua `escape_redemptions`. Giữ giới hạn cũ: tối đa thấy 2 lần, mỗi ngày 1 lần.
- `AccountRecordPrompt` vẫn chặn thẻ như hiện tại.

### G4 · Thu thẻ góp ý thành một dòng nhỏ cuối khung chân (phương án A)

- **Bỏ thẻ vàng to** của `SurveyA` tự động. Thay bằng **một dòng** đặt **cuối khung chân cố định, ngay dưới "Về màn hình chính"**:
  - Đường đứt mảnh ở trên.
  - Bên trái: cá heo nhỏ (dùng `SurveyDolphin` thu nhỏ, khoảng 30×26), chữ **"Góp ý 4 câu cho cá heo"** (14px, đậm 700), dấu **›** màu chữ phụ.
  - Bên phải: nút **✕**, vùng chạm ≥ 44×44, nhãn trợ năng "Ẩn lời mời góp ý".
  - Cả dòng cao 44, toàn bộ phần chữ bấm được.
- Bấm dòng → mở bảng khảo sát như hiện tại. Bấm ✕ → giống nút ẩn hiện tại (`skip`).
- **Trong Threads từ ván 2:** nút vàng "Chơi trên Safari" vẫn ở đầu khung chân như hiện tại, dòng góp ý ở cuối (màn 3).
- **Hiện ngay khi màn kết quả vẽ** nếu đủ điều kiện (đã biết từ server). Nếu phải chờ kết quả server thì chỗ dòng **giữ sẵn chiều cao**, để nút Chơi lại không bị đẩy. Không chèn muộn làm nhảy bố cục.
- Lượt "đã thấy" vẫn chỉ tính khi dòng thật sự nằm trên màn hình. Thay `measureInWindow` mỗi 700 ms bằng `IntersectionObserver` trên web.
- Nút góp ý chủ động ở Home (`Feedback`) và bảng khảo sát bên trong không đổi.
- Desktop: cùng vị trí trong khung chân.

**Copy:**

| | VI | EN |
|---|---|---|
| Dòng góp ý | Góp ý 4 câu cho cá heo | 4 quick questions for the dolphin |
| Nhãn ✕ | Ẩn lời mời góp ý | Hide feedback invite |

Chữ EN **chờ Huy duyệt**; báo Huy trước production.

## Tracking

- Khi một lời mời bị chặn, ghi event với `promptSuppressed` và `suppressReason`. Giá trị lý do: `budget`, `escape_arrival`, `standalone_first`, `invite_same_screen`, `seen_today_source`.
- Ghi kèm loại lời mời: `escape_prompt`, `homescreen_sheet`, `return_survey`, `survey_a`.
- Dùng event hiện có của từng luồng nếu hợp lý, không thì thêm event mới. Thêm vào whitelist server, bump `APP_VERSION`.
- Event khảo sát A thêm `surveyPlacement: 'footer_row'`, để so với thẻ cũ.
- Trang số liệu: tách khảo sát A và khảo sát quay lại theo trước/sau mốc phát hành. Thêm bảng đếm số lời mời bị chặn theo lý do. Không đổi công thức các mục khác.
- Không ghi URL, mã, tên.

## Phối hợp với các gói khác

**Gói hướng dẫn iPhone bản 2** ([CODEX_BATCH_GUIDE_V2](../codex-batch-2026-11-03-guide-v2/CODEX_BATCH_GUIDE_V2.md)) cũng sửa `src/components/HomescreenInstall.tsx`:
- Gói đó sửa phần hướng dẫn. Gói này chỉ sửa phần giữ chỗ/ưu tiên của `HomescreenResult`.
- Nhánh riêng từ đúng commit production đang chạy (kiểm bundle live; hiện là `4da3098`). Ví dụ `codex/result-prompt-budget-20261104`.
- Nhánh kia merge trước thì rebase lên rồi giải xung đột, giữ đủ thay đổi của cả hai.

**Staging dùng chung:**
- Merge lên tip hiện tại của `codex/practice-staging-20261022`. Không reset, không force push.
- Staging đang được gói khác dùng để QA thì hỏi Huy trước khi push.

## Kiểm thử

**Unit/client:**
- G1: các tổ hợp ①+③, ②+③ trên cùng màn → chỉ popup ưu tiên cao hiện. ① đủ điều kiện mà không hiện được → không có popup nào. Phiên đã dùng lượt → ván sau không có popup tự bật. Phiên đích sau chuyển kênh kế thừa lượt đã dùng.
- G2: phiên chuyển kênh / lần đầu mở icon → không mời, cả client lẫn server. Hôm sau quay lại thật → mời như cũ.
- G3: ván đầu trong app → không có dòng góp ý. Ván 2 → có. Visitor nguồn thấy hôm nay → visitor đích không thấy.
- G4: dòng hiện ngay hoặc giữ chỗ, nút Chơi lại không đổi vị trí khi dòng xuất hiện. ✕ = skip. Bấm dòng mở bảng. "Đã thấy" chỉ tính khi dòng trên màn hình.

**Server:**
- Rule khảo sát quay lại và khảo sát A mới.
- Nối visitor qua `escape_redemptions`.
- Whitelist các field mới.

**Các suite khác:** TS app/server, export web, i18n render VI/EN, các suite survey/return-survey/escape/homescreen/report hiện có. Ghi lỗi baseline cũ và mới.

**Browser 375/1280 VI/EN** (fixture hoặc staging):
- Màn kết quả Safari có dòng góp ý.
- Threads ván 1: nút vàng + popup, không có dòng.
- Threads ván 2: nút vàng + dòng.
- Đo vị trí nút Chơi lại trước/sau khi dòng xuất hiện (không được lệch).

**iPhone thật trên staging** (khi có máy): chạy lại đúng luồng Huy gặp ngày 03/11 (Threads → popup chuyển → Safari → chơi tiếp). Xác nhận cả lần chơi chỉ có 1 popup.

## Báo lại Huy

- Nhánh/commit, nền production đã kiểm, bundle staging, health.
- Kết quả từng mục G1–G4.
- Ảnh 375 VI các trạng thái trên.
- Copy EN chờ duyệt.
- Cách đã merge staging, chỗ lệch spec, giới hạn máy thật.
- Cập nhật `CURRENT.md` và ghi trạng thái vào `outputs/prompt-budget-2026-11-03/`.

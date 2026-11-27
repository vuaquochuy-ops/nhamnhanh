# Plan đo doanh thu và ARPDAU thật (Draft, 13/11/2026)

Trạng thái: **Draft, chưa Huy duyệt.** Chỉ plan/spec. Không code, không deploy, không bật quảng cáo, không đụng production. Việc code do Codex làm theo [PROMPT-codex.md](PROMPT-codex.md) sau khi Huy duyệt.

Nguồn số: [growth-targets 12/11](../growth-targets-2026-11-12/README.md) (Tier 2, ARPDAU, mô hình lợi nhuận), [growth-weekly 13/11](../growth-weekly-2026-11-13/README.md) (snapshot 13/11 14:40:51 VN), [growth-baseline 12/11](../growth-baseline-2026-11-12/README.md), [docs/analytics/README.md](../../docs/analytics/README.md) (consent). Mọi số về quảng cáo dưới đây là **giả định hoặc benchmark ngoài**, chưa có số đo của game. Benchmark eCPM do session trước tra từ nguồn rời, độ tin cậy thấp. Tôi chưa kiểm lại nguồn.

## 0. Kết luận trước (đọc phần này là đủ)

1. **Hiện không có số doanh thu nào.** Muốn có phải có bản app có quảng cáo thật. Không có cách nào đo ARPDAU mà không phát hành bản đó.
2. **Đo trên native iOS trước, không đo trên web.** Native giữ chân tốt (D1 41,7%), có mã tạo bản mới sẵn. Web DAU chỉ ~125–212 và đang giảm, D1 11%, 37% người mới nằm trong trình duyệt nhúng. Quảng cáo web còn phải xin duyệt (AdSense) và chậm, không kịp G1.
3. **Dự báo thẳng: ARPDAU quảng cáo trên nền người dùng hiện tại (chủ yếu Việt Nam) sẽ chỉ ~$0,003–0,013, thấp hơn nhiều so với $0,035 của G1.** Với phép tính 6 quảng cáo xen kẽ + 1,5 thưởng/DAU ở eCPM Việt Nam, ra ~$0,007–0,013. Nếu chỉ chạy quảng cáo xen kẽ an toàn (khoảng 1 quảng cáo mỗi 4 ván) thì ARPDAU còn thấp hơn. Cổng ARPDAU ≥ $0,035 nhiều khả năng **không đạt bằng quảng cáo ở thị trường Việt Nam**. Thử nghiệm này không phải để đạt cổng, mà để biết số thật và quyết định bước tiếp. Đây là điều Huy cần biết trước khi chi tiền mua traffic.
4. **Bậc 6.600 DAU không đủ cho 500 triệu/tháng.** Cần ARPDAU ~$0,12 (chưa tính mua traffic) tới ~$0,16 (tính chi mua ~$200/ngày), gấp 2–4 lần benchmark casual ($0,03–0,10). Xem mục 5.
5. **Có thể không kịp có số thật trước 27/11.** Lịch tối thiểu: Huy duyệt + lập tài khoản (14–15/11) → Codex code + TestFlight (15–19/11) → App Review (chưa biết mất mấy ngày) → bản live ~21–23/11 → chỉ còn 4–6 ngày dữ liệu. Đủ để ước **eCPM, tỷ lệ fill, số lượt xem/DAU** (số "chỉ báo"), **không đủ** để kết luận D3/D7 hoặc tác động nhỏ lên D1. Nếu bản bị Apple xét lâu hoặc hết lượt build, G1 ngày 27/11 sẽ chưa có số ARPDAU. Cần chấp nhận trước rằng **ngày 27/11 báo cáo ARPDAU "sơ bộ"**, hoặc dời cổng ARPDAU sang ~4/12.

## 1. Mô hình kiếm tiền đề xuất

Nguyên tắc: người chơi đến để "đỡ lướt mạng xã hội", ván ngắn, vòng lặp Chơi lại rất mạnh (97% chơi tiếp khi bấm Chơi lại, theo [báo cáo hành vi 13/11](../behavior-dropoff-2026-11-13/README.md)). Quảng cáo không được cắt vòng đó. 1v1, Đua nhóm, bảng xếp hạng phải công bằng, không có lợi thế mua bằng tiền hoặc xem quảng cáo.

| Cách | Đánh giá cho Nhẩm Nhanh | Đề xuất |
|---|---|---|
| Quảng cáo xen kẽ (full màn hình) giữa các ván | Doanh thu dễ đo, eCPM ổn. Rủi ro cao nhất cho retention nếu chen vào đúng lúc người chơi đang bấm Chơi lại | **Thử, có hạn chế chặt** (mục 2). Phase 1 |
| Quảng cáo thưởng (xem để nhận gì đó) | eCPM cao hơn, người chơi tự chọn, ít phản cảm. Cần có phần thưởng không đổi luật chơi, và cần một nút mới | **Phase 1b**, sau khi Huy chọn phần thưởng. Không làm trong đợt đầu để giữ nguyên component đã duyệt |
| Banner | eCPM thấp, ăn diện tích. Bàn phím và phép tính là phần quan trọng nhất, từng có lỗi vùng đáy trên Safari iOS | **Không dùng** |
| Bán bỏ quảng cáo (IAP một lần) | Cộng thêm ~$0,005–0,01 ARPDAU theo giả định, chỉ có ý nghĩa khi đã có quảng cáo | Phase 2, sau khi có số quảng cáo |
| Thuê bao (Pro: phân tích điểm yếu, luyện không giới hạn…) | Cách duy nhất có thể kéo ARPDAU lên cao với DAU nhỏ, nhưng phải đo xem người chơi có trả tiền không (nút thử "Pro" trong [plan 06/11](../../docs/growth/growth-monetization-plan-draft.md)) | Phase 2–3, theo plan 06/11. Không làm trong đợt này |

**Giữ component và thiết kế đã duyệt:**
- Phase 1 **không thêm component nào vào các màn đã duyệt.** Quảng cáo xen kẽ do SDK vẽ full màn hình, đặt đúng thời điểm có sẵn (đóng màn kết quả, thoát về Home). Không đổi nút, thanh, bàn phím, màn kết quả, popup tải app, khảo sát.
- Không đặt quảng cáo: trong ván, lúc đang chờ vé (ngân sách chờ 2,5s hiện hành), trong 1v1/Đua nhóm/phòng chờ, trong luyện tập, lúc popup tải app hoặc khảo sát đang hiện, khi chưa có tài khoản/chưa xong ván đầu.
- Không tạo luật thưởng làm đổi chấm điểm, bảng xếp hạng, hay Cháy Não/Leo Tháp (rule chưa chốt, không được coi là policy production, theo `AGENTS.md`).
- Đọc lại [practice.md](../../docs/product/practice.md) và [design/README.md](../../docs/design/README.md) khi Phase 1b có nút thưởng; thêm nút thưởng phải qua duyệt thiết kế riêng.

**Quy tắc bảo vệ D1/D3 (áp cho mọi nhánh thử):**
- 5 ván hoàn thành đầu đời hoàn toàn không có quảng cáo, và 24 giờ đầu sau khi cài. Như vậy D1 của người mới không bị ảnh hưởng trực tiếp bởi quảng cáo trong ngày đầu. Cái giá: quảng cáo bỏ qua phần lớn doanh thu từ người mới (~48% DAU native là người mới). ARPDAU đo được là "ARPDAU của người đã qua ngày đầu", chứ không phải trên toàn bộ DAU. Báo cáo phải ghi rõ.
- Chỉ hiện sau khi màn kết quả đã hiển thị ≥2 giây, tối thiểu 3 phút giữa hai quảng cáo, tối đa 1 quảng cáo mỗi 4 ván (chuẩn), tối đa 6 mỗi ngày mỗi người.
- Bảo vệ vòng Chơi lại: hiện khi người chơi thoát kết quả về Home hoặc đổi chế độ, và chỉ khi quảng cáo đã tải sẵn (không bao giờ chờ tải). Không chen sau nút Chơi lại trong tuần 1.
- Có **công tắc tắt từ xa** cho mọi quảng cáo, không cần bản app mới.

## 2. Thiết kế thử nghiệm

### 2.1 Chọn nền tảng
Native iOS, bản app mới (đề xuất số bản 1.0.2, đánh số do Codex xác định theo nhánh hiện hành). Android chưa lên Google Play (chỉ có Phase A local) nên chưa đo được; web không đo trong G1. Chưa biết trạng thái xét duyệt bản 1.0.1 (36), CURRENT.md ghi WAITING_FOR_REVIEW từ 06/11: **Huy xác nhận trạng thái hiện tại**, vì không thể gửi hai phiên bản cùng lúc.

### 2.2 Nhóm có/không quảng cáo
Chia theo mã khách (visitor id) băm cố định, không đổi giữa các lần mở app:
- **Nhóm C (kiểm soát): 30%, không quảng cáo.**
- **Nhóm A: 70%, có quảng cáo.** Tuần đầu cấu hình "nhẹ" (1 quảng cáo mỗi 5 ván, từ ván thứ 6), qua kiểm tra an toàn thì chuyển "chuẩn" (1 mỗi 4 ván). Một nhánh "dày" (1 mỗi 2 ván) chỉ chạy ở **nhóm nhỏ 10% của A trong 3 ngày cuối** để đo trần doanh thu và mức đau; nếu số đo đầu tiên đã xấu thì bỏ qua.
- Gắn nhãn nhóm (`ads_arm`) lên mọi sự kiện đã có, để so retention từ dữ liệu sẵn. **Không thêm định danh mới.**
- Cả người mới lẫn người cũ đều được chia nhóm; phân tích tách riêng "mới cài từ bản này" và "người đã chơi trước" (người cũ không có D1 sạch, chỉ so số ngày quay lại trong 7 ngày sau).

### 2.3 Sức mạnh thống kê (nói thẳng giới hạn)
Native hiện có ~43 người mới/ngày, DAU ~90. Trong 14 ngày: ~600 người mới. Nhóm C ~180 so nhóm A ~420 cho độ lệch chuẩn D1 ~4,4 điểm %, nghĩa là **chỉ thấy được chênh lệch D1 ≳ 9 điểm %**. Đây là phép thử "có hại rõ không", không đo tác động nhỏ. Quảng cáo chỉ bắt đầu sau ván thứ 5 và 24 giờ đầu, nên tác động lên D1 vốn đã bị chặn. Tác động thật nằm ở D3, D7 và số ngày chơi, cần cohort lớn hơn từ nguồn mua traffic. Chỉ số phụ có độ nhạy cao hơn (dùng để dừng sớm): số ván/ngày, số phiên/ngày của người đã qua 5 ván, tỷ lệ quay lại trong ngày sau lượt quảng cáo.

### 2.4 Mẫu tối thiểu để dám đọc số
- ≥ 1.000 lượt quảng cáo hiển thị (để eCPM ước lượng ổn định ±30%), ≥ 300 người-ngày có quảng cáo bật, ≥ 100 người mới ở nhóm A đã qua D1.
- Dưới ngưỡng: ghi "chưa đủ mẫu", không suy ra ARPDAU. Báo cáo công bố mốc giờ VN, đơn vị đếm (visitor, người-ngày, lượt hiển thị), loại cờ test/QA, và tách quảng cáo thử (test ad) khỏi quảng cáo thật.

### 2.5 Ngưỡng thành công và dừng

**Dừng ngay (tắt công tắc từ xa), chỉ cần một điều kiện:**
- D1 người mới nhóm A thấp hơn nhóm C > 10 điểm % (khi nhóm A có ≥100 người đã qua D1), **hoặc** số ván/ngày của người đã qua 5 ván ở nhóm A giảm > 25% so nhóm C (3 ngày liên tiếp).
- Tỷ lệ lấy vé thất bại/hết giờ tăng > 2 điểm % so trước bản mới (ví dụ vì quảng cáo chặn mạng), hoặc crash tăng rõ, hoặc phản hồi/đánh giá App Store nhắc quảng cáo ≥ 3 lần/tuần.
- Quảng cáo hiển thị trong lúc ván/vé/phòng (vi phạm quy tắc 1): dừng ngay, sửa.

**Đọc kết quả (ARPDAU ở nhóm A, theo ngày, trên nhóm đã qua ngày đầu, toàn bộ doanh thu thật từ báo cáo mạng quảng cáo):**
| ARPDAU đo được (quảng cáo) | Ý nghĩa | Việc tiếp theo |
|---|---|---|
| ≥ $0,035 | Chạm ngưỡng G1 | Mua thử traffic theo plan; mở rộng |
| $0,015–0,035 | Quảng cáo chỉ là một phần doanh thu | Thử Phase 1b (thưởng) và Phase 2 (bỏ quảng cáo/Pro); ưu tiên nước có eCPM cao khi mua traffic |
| < $0,015 | **Quảng cáo không đủ nuôi chính nó** (rất có thể với nền Việt Nam) | Không mua traffic dựa trên ARPDAU quảng cáo; cân nhắc thuê bao/B2B là con đường chính, và nhắm nước eCPM cao hơn |

Các chỉ số phụ cần có: tỷ lệ fill (kỳ vọng ≥ 85%), tỷ lệ hiển thị trên yêu cầu (≥ 70%), số lượt hiển thị/DAU, eCPM theo nước và định dạng, thời gian tải quảng cáo.

**Quan trọng cho mục tiêu mua traffic:** eCPM Brazil/Indonesia/Mexico chưa đo được từ nền người chơi Việt Nam. Cách duy nhất là chạy **mẻ mua thử nhỏ ($50–100 mỗi nước, theo [targets](../growth-targets-2026-11-12/README.md))** khi bản có quảng cáo đã live; mẻ này vừa đo CPI vừa đo eCPM/ARPDAU nước đó. Việc mua do session phân phối đề xuất, cần Huy duyệt riêng. Cảnh báo chưa kiểm chứng: CPI cài iOS ở thị trường mới nổi thường cao hơn nhiều so với Android; nếu đúng, cổng CPI ≤ $0,15 cho iOS sẽ khó đạt, và Android chưa lên Play.

## 3. Tracking cần thêm

Mục tiêu: đo mà **không phá retention** và không thêm dữ liệu cá nhân mới.

| Sự kiện | Thuộc tính (không chữ tự do, không định danh mới) |
|---|---|
| `ad_request`, `ad_loaded`, `ad_failed` | placement, định dạng, mã lỗi, thời gian tải (ms), `ads_arm` |
| `ad_shown` | placement, định dạng, mạng/đơn vị quảng cáo, giá trị `paid` (micro USD, độ chính xác), vùng thiết bị, thứ tự ván đầu đời, thứ tự phiên, số ngày từ lúc cài, chế độ vừa chơi, `ads_arm` |
| `ad_clicked`, `ad_closed` | thời gian hiển thị, `ads_arm` |
| `ad_skipped_by_rule` | lý do (còn trong 5 ván đầu/chưa đủ 3 phút/chưa tải sẵn/đang vé/…), để kiểm tra luật |
| `reward_offered/accepted/completed` | chỉ Phase 1b |
| Thuộc tính trên sự kiện cũ | `ads_arm`, `ads_config_version` |

- **Nguồn tiền thật là báo cáo của mạng quảng cáo** (AdMob theo ngày, nước, đơn vị), do Huy xuất CSV, không xin token. Sự kiện `paid` trong app chỉ là ước tính để chia theo người/ván. Báo cáo ghi cả hai và phần chênh.
- Vùng thiết bị lấy từ cài đặt vùng của máy, không lưu IP.
- Tính: fill = loaded/request; eCPM = tổng paid/lượt hiển thị × 1000; ARPDAU = doanh thu/DAU theo ngày và nhóm; doanh thu theo nước và nền tảng.
- Thêm sự kiện vào allowlist của server phải làm trên nhánh riêng và gom vào đợt production (một lần/ngày, giờ ít người, Huy duyệt). Phân tích bằng script chỉ đọc (xem PROMPT, mục C).
- Đo thời gian lấy vé, tỷ lệ `ticketSource=none` trước/sau để bắt tác dụng phụ lên mạng/vé.

## 4. Điều kiện nền tảng và tuân thủ

**Mạng quảng cáo đề xuất:** Google AdMob (có thư viện Expo/React Native, giảm rủi ro). Mediation (nhiều mạng) để sau, chưa cần. Việc chọn mạng là quyết định của Huy.

**Apple:**
- Thêm SDK quảng cáo làm đổi nhãn quyền riêng tư (App Privacy): AdMob thu mã thiết bị, dữ liệu quảng cáo, tương tác sản phẩm. Phải cập nhật trong App Store Connect trước khi gửi bản. Huy làm.
- **Phase 1 dùng quảng cáo không cá nhân hóa, không hỏi ATT (không dùng IDFA).** eCPM sẽ thấp hơn quảng cáo cá nhân hóa (chưa đo mức chênh). Bật cá nhân hóa + ATT ở Phase sau khi có số, và phải xin Apple thông tin.
- Ghi chú App Review phải nêu rõ quảng cáo, vị trí và chính sách. Chuẩn bị tài khoản demo như các lần trước.
- Đánh giá độ tuổi: game hấp dẫn học sinh. Kiểm đặt độ tuổi và cờ "hướng tới trẻ em" của AdMob theo xếp hạng tuổi hiện hành; **Huy xác nhận xếp hạng tuổi/đối tượng** trước.
- Build: [CURRENT/decisions](../../docs/decisions/2026-10-23-app-before-practice.md) từng bị chặn vì hết lượt build Expo iOS Free. Huy kiểm gói/lượt build hiện tại trước khi hẹn lịch.

**Đồng ý (consent) và dữ liệu:**
- [Audit consent 30/10](../app-data-consent-audit-2026-10-30/README.md): chưa đủ căn cứ để mặc định thu mọi hành vi gắn visitor ở VN. Plan này không mở rộng thu thập: sự kiện quảng cáo không có chữ tự do/định danh mới; tiền lấy từ báo cáo mạng (tổng hợp).
- SDK quảng cáo tự thu dữ liệu thiết bị ở bên thứ ba, **ngoài** công tắc đồng ý analytics hiện hành. Cần Huy quyết định: (a) chỉ chạy quảng cáo không cá nhân hóa; (b) chính sách riêng tư/privacy policy cập nhật; (c) EEA/UK cần form đồng ý (UMP của Google) nếu app có người dùng ở đó, tạm thời có thể **chặn quảng cáo ở EEA/UK/Thụy Sĩ**.
- Luật địa phương các nước muốn mua traffic (Brazil LGPD, Indonesia PDP, Việt Nam NĐ 13/2023) chưa kiểm. Không phải tư vấn pháp lý; cần hỏi chuyên gia trước khi mua traffic và bật cá nhân hóa.
- Không đưa mã khách/raw data/credential vào tài liệu chung hoặc Git.

## 5. Chuỗi ARPDAU → LTV → CPI tối đa → 500 triệu

Công thức dùng chung với [tracker](../growth-targets-2026-11-12/tracker-nham-nhanh.xlsx): lợi nhuận/tháng = DAU × ARPDAU × 30 × (1 − 15% phí) − chi mua traffic − chi khác ($1.000). 25.400 VND/USD. Số ngày chơi/lượt cài trong 90 ngày: **4,7–11,9** (ước từ D1 41,7%/D3 27,8% native, D7/D30 chưa đo, người tự cài, **paid traffic có thể thấp hơn**).

**LTV 90 ngày/lượt cài = ARPDAU × ngày chơi.** CPI tối đa để hòa vốn ở D90 = LTV sau phí 15%.

| ARPDAU | LTV (4,7 ngày) | LTV (11,9 ngày) | CPI tối đa hòa vốn (4,7 → 11,9) |
|---|---|---|---|
| $0,02 | $0,094 | $0,238 | $0,080 → $0,202 |
| $0,035 | $0,165 | $0,417 | $0,140 → $0,354 |
| $0,05 | $0,235 | $0,595 | $0,200 → $0,506 |

Đọc bảng: để CPI $0,15 hòa vốn trong 90 ngày thì ARPDAU × ngày chơi ≥ ~$0,176, tức ARPDAU ≥ $0,0375 nếu chỉ 4,7 ngày, hoặc ≥ $0,015 nếu 11,9 ngày. Hòa vốn mất tới 90 ngày, nên vốn $2.000 quay vòng chậm. Muốn lãi phải có biên (ví dụ CPI tối đa chịu được ≈ 60–70% LTV net).

**Cần bao nhiêu DAU × ARPDAU cho 500 triệu/tháng (= $19.685):**
- Doanh thu gộp cần ≈ ($19.685 + $1.000) ÷ 0,85 = **$24.335/tháng ≈ $811/ngày, chưa tính mua traffic.**

| ARPDAU | DAU cần (chưa tính mua traffic) |
|---|---|
| ~$0,0105 (nền Việt Nam, quảng cáo) | ~77.000 |
| $0,02 | ~40.600 |
| $0,035 | ~23.200 |
| $0,058 (mục tiêu mô hình) | ~14.000 |
| $0,10 (đỉnh benchmark casual) | ~8.100 |

- Mô hình tracker (có chi mua traffic, organic 30%, CPI $0,15) ra **~23.400 DAU** ở ARPDAU $0,058; bậc mục tiêu 6.600 DAU chỉ ra ~$4.840/tháng (~123 triệu).
- **Nếu bậc 6.600 DAU thì ARPDAU cần ~$0,123 (không mua traffic) hoặc ~$0,159 (nếu chi ~$200/ngày).** Cao hơn mọi ARPDAU quảng cáo casual trong benchmark; chỉ khả thi nếu có thêm doanh thu thuê bao/IAP đáng kể. **Kết luận thẳng: với 6.600 DAU, 500 triệu/tháng không đạt bằng quảng cáo; muốn đạt cần cùng lúc DAU ≳ 14.000–23.000 hoặc doanh thu thuê bao thật.** Theo [plan 06/11](../../docs/growth/growth-monetization-plan-draft.md), thuê bao 49k/tháng cần ~12.000 người trả tiền, tức vài chục nghìn người chơi/tháng ở mức chuyển đổi 2–4%, vẫn lớn hơn 6.600 DAU.
- Mọi số trên đổi khi có ARPDAU, tỷ lệ giữ chân paid và CPI thật. Chưa cập nhật tracker: chưa có số thật.

## 6. Việc chỉ Huy làm được (Claude/Codex không tự làm, không nhập thông tin tài chính)

1. **Duyệt plan này**, đặc biệt: native iOS trước; luật bảo vệ D1; không banner; ngưỡng dừng; chấp nhận báo cáo ARPDAU sơ bộ ngày 27/11 hoặc dời cổng.
2. **Tạo tài khoản AdMob** (đăng nhập Google, đồng ý điều khoản, hồ sơ thuế/thanh toán/ngân hàng). Tạo ứng dụng iOS và các đơn vị quảng cáo (xen kẽ; thưởng nếu Phase 1b) rồi đưa **mã đơn vị** cho Codex (mã đơn vị không phải bí mật, nhưng không dán token/credential vào chat/tài liệu). Cho Codex ID thử của Google trong dev.
3. **Cập nhật App Store Connect:** App Privacy (nhãn dữ liệu), xếp hạng tuổi, Notes cho reviewer; bấm gửi App Review; chọn cách phát hành (đề xuất phát hành thủ công khi cần canh giờ).
4. **Xác nhận trạng thái bản 1.0.1 (36)** và gói/lượt build Expo iOS còn lại.
5. **Quyết định consent/quyền riêng tư:** quảng cáo không cá nhân hóa, cập nhật chính sách, chặn EEA/UK ở Phase 1, và nhờ chuyên gia xem luật nước định mua traffic.
6. **Chọn phần thưởng Phase 1b** (nếu làm), duyệt thiết kế nút.
7. **Duyệt đợt production** (một lần/ngày, giờ ít người) cho server (allowlist sự kiện + cờ từ xa) và các bước khác.
8. **Xuất báo cáo AdMob (CSV theo ngày, nước, đơn vị)** mỗi 2–3 ngày, giao vào thư mục dự án (không cấp token), để nối với số trong app; khi có số thật báo Claude cập nhật tracker.
9. **Duyệt mẻ mua traffic thử** ($50–100/nước) khi bản có quảng cáo đã live (việc của session phân phối; chi từ ngân sách $2.000).

## 7. Lịch đề xuất (13/11 là hôm nay; gate G1 27/11)

| Ngày | Việc | Ai |
|---|---|---|
| 13–14/11 | Huy duyệt, trả lời mục 6.1/4/5, lập AdMob | Huy |
| 14/11 | Phân tích chỉ đọc "cơ hội quảng cáo": số ván/DAU, phiên/DAU, vùng thiết bị, tỉ lệ người mới/DAU native (chưa cần code) | skill `nham-nhanh-data` |
| 14–18/11 | Codex code + test local + TestFlight, công tắc mặc định TẮT | Codex |
| 18–19/11 | Huy cập nhật nhãn/Notes, gửi App Review | Huy |
| ~21–23/11 | Bản live, bật quảng cáo nhóm A (nhẹ), kiểm tra an toàn 24–48h | Huy + Claude |
| 24–27/11 | Chuyển "chuẩn" nếu an toàn; báo cáo sơ bộ cho G1 | Claude |
| Sau G1 | Mua thử traffic, Phase 1b/2 | theo kết quả |

## 8. Rủi ro và giới hạn

- Nếu App Review lâu hoặc yêu cầu sửa, **không có ARPDAU trước 27/11**.
- Mẫu native nhỏ và người tự cài (không phải paid traffic). ARPDAU/eCPM đo được sẽ không đại diện cho nước khác hoặc người mua về.
- Người mới (~48% DAU native) không có quảng cáo trong 24 giờ đầu, nên ARPDAU đo "trên người cũ"; báo cáo ghi cả ARPDAU trên toàn DAU để so mô hình.
- Quảng cáo không cá nhân hóa có eCPM thấp hơn; bật cá nhân hóa kéo theo ATT và khai báo, có thể làm giảm tỷ lệ cài/giữ.
- Số benchmark (eCPM theo nước) độ tin cậy thấp và chưa kiểm lại nguồn trong lần này.
- Chưa thử trên máy thật; không có deploy nào đã làm.

## 9. Điểm tiếp tục

1. Huy duyệt (mục 6.1) và trả lời 6.4/6.5. Sau đó Claude bàn giao [PROMPT-codex.md](PROMPT-codex.md) cho Codex (phần A tracking + cờ, B vị trí quảng cáo, C script phân tích).
2. Khi Huy đưa số AdMob thật: cập nhật `../growth-targets-2026-11-12/tracker-nham-nhanh.xlsx` (cột ARPDAU/LTV, sheet Mo_hinh/Theo_nuoc) và `daily_plan.py`; chạy lại độ nhạy.
3. Phối hợp: session phân phối (nước/nền tảng của mẻ mua thử, gắn mã nguồn), session giữ chân (D1/D3 nền để so).

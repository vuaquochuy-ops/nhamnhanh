# Plan thử thị trường Mỹ/Canada: giả thuyết, mục tiêu và triển khai (Draft, 21/11/2026)

Trạng thái: **Draft, chưa Huy duyệt.** Chỉ plan/spec. Không code, không deploy, không bật quảng cáo, không gửi App Review. Việc code do Codex làm theo PROMPT sẽ viết sau khi Huy duyệt.

Nguồn: góp ý chị Chi 21/11 (memory `chi-feedback-us-scale-moat`), [plan doanh thu 13/11](../growth-revenue-2026-11-13/README.md) (quy tắc quảng cáo, nhóm kiểm soát, công tắc tắt từ xa; **dùng lại**, nhưng bản đó đo trên người chơi Việt Nam nên phần đó **bị thay thế**), [APP-INSTALL-PLAN](../growth-distribution-2026-11-13/APP-INSTALL-PLAN.md), CURRENT.md (đa ngôn ngữ Việt/Anh đã có kho câu, 1.0.2 build 43 đã Submit for Review 18/11). Mọi ngưỡng bên dưới là **đề xuất của Claude, chưa Huy chốt**. Benchmark ngoài là độ tin cậy thấp.

## 0. Kết luận trước

1. **Test này trả lời "có đáng đi tiếp ở Mỹ không" và "đường ống kiếm tiền có chạy không". Nó KHÔNG trả lời CPI, ROAS, scale.** Không trả tiền thì không có CPI; người organic giữ chân tốt hơn người từ quảng cáo.
2. Đầu ra quan trọng nhất của test: **"CPI trần chấp nhận được"** (LTV30 đo được chia cho khoảng 3). Khi có số này, mọi con số CPI sau đó (tự mua hoặc publisher test) đọc được ngay là lãi hay lỗ.
3. **Kiếm tiền chỉ bật ở cửa hàng US/CA, tắt ở Việt Nam** (chị Chi cảnh báo giấy phép; chưa ai xác minh với luật sư).
4. **Rủi ro lớn nhất nằm ngoài code:** (a) Threads Việt Nam không tự đưa người Mỹ vào; có thể không đủ mẫu để đọc số, (b) đối tượng phiên bản Mỹ (trẻ em hay phụ huynh/người lớn) quyết định có chạy được quảng cáo hay không (COPPA, Kids Category), (c) bundle app riêng có thể vướng Guideline 4.3(a) của Apple.

## 1. Mục tiêu

**Mục tiêu chính:** sau ~3–4 tuần, Huy có đủ bằng chứng để quyết định (a) tiếp tục đầu tư vào US/CA, (b) chuyển sang hướng cộng đồng/Việt Nam, hoặc (c) sửa sản phẩm trước.

**Mục tiêu phụ:**
- Có số thật cho hồ sơ gửi publisher Việt Nam (retention của người Mỹ, eCPM, ARPDAU, đường ống mua trong app).
- Chạy thử toàn bộ đường ống (tài khoản, quảng cáo, mua trong app, đo nguồn) trước khi publisher hoặc tiền thật vào.
- Học xem nội dung/creative nào thể hiện được "điểm khác biệt" (đấu với bạn, bảng xếp hạng lớp) kéo được người cài.

## 2. Giả thuyết và câu hỏi

Mỗi giả thuyết có: câu hỏi, cách đo, ngưỡng đề xuất, và quyết định đi kèm.

| # | Giả thuyết | Đo bằng | Mạnh | Yếu | Nếu yếu thì |
|---|---|---|---|---|---|
| **H1 Quan tâm** | Người US/CA thấy nội dung tiếng Anh sẽ cài với tỷ lệ không kém xa Việt Nam (~2 cài/100 lượt xem bài). | Cài trên 100 lượt xem, theo từng bài (link chiến dịch App Store riêng cho mỗi bài/kênh). | ≥ 1 | < 0,3 | Đổi nội dung/kênh; nếu vẫn yếu, dừng hướng Mỹ. |
| **H2 Giữ chân** | Người Mỹ tự đến giữ chân gần bằng người Việt (app VN: D1 ~44%, D7 ~15%, số cũ 17–18/11). | D1, D7 của cohort mới cài ở cửa hàng US/CA, loại cờ test/QA, đơn vị thiết bị. | D1 ≥ 30% (G1), D7 ≥ 10% (G2) | D1 < 20%, D7 < 4% | Lỗi nằm ở sản phẩm/tiếng Anh/onboarding: sửa trước khi tốn tiền quảng cáo. |
| **H3 Quảng cáo** | Quảng cáo xen kẽ chạy đúng quy tắc, không làm hại giữ chân, và cho ARPDAU đo được. | (i) D1 và số ván/ngày nhóm A so nhóm C; (ii) eCPM và ARPDAU thật từ báo cáo mạng quảng cáo. | Chênh D1 ≤ 5 điểm; ARPDAU ≥ $0,035 (cổng G1) | Chênh D1 > 10 điểm (dừng ngay); ARPDAU < $0,015 | Giảm/bỏ quảng cáo; xem lại tần suất; thiên về thuê bao. |
| **H4 Mua trong app** | Có người sẵn sàng trả (bỏ quảng cáo, và/hoặc gói cho phụ huynh). | Số người thấy gói, % bấm xem, số mua. | Có ≥ 1 người mua tự nhiên | Không ai bấm xem | Chỉ là **tín hiệu ý định**; mẫu nhỏ không cho kết luận tỷ lệ mua. |
| **H5 Lợi thế cộng đồng** | Người chơi cùng bạn (1v1/Nhóm) quay lại nhiều hơn và rủ thêm người. | % người mới có ≥1 ván 1v1/Nhóm trong 7 ngày; D7 hai nhóm; lượt cài đến từ lời mời. | D7 nhóm có bạn cao hơn rõ rệt | Không khác | Cộng đồng chưa phải lợi thế; xem lại hướng. **Chỉ là tương quan, chưa phải nhân quả.** |
| **H6 Creative** (giai đoạn trả phí, không bắt buộc) | Creative thể hiện khác biệt có tỷ lệ cài cao hơn creative chỉ nhẩm một bài. | Tỷ lệ bấm và tỷ lệ cài theo từng creative. | Khác biệt rõ giữa các creative | Không khác | Khác biệt không nằm ở creative, quay lại H5. |

**Cầu nối sang bài toán lãi/lỗ:**
`LTV30 ≈ ARPDAU (H3) × số ngày hoạt động trong 30 ngày (tính từ đường giữ chân H2) + doanh thu mua trong app (H4)`, rồi `CPI trần ≈ LTV30 / 3` (quy ước chung, mỗi công ty khác nhau). Số này đọc ở bước tổng kết, kèm khoảng sai số.

**Test này không trả lời:** CPI, ROAS, LTV đáng tin ở quy mô, hay Mỹ đại chúng nói chung (nhóm đầu tiên có thể thiên lệch về người Việt ở Mỹ).

## 3. Quyết định Huy cần chốt trước khi code

| # | Câu hỏi | Gợi ý của Claude |
|---|---|---|
| D1 | **Phiên bản Mỹ nhắm ai?** | **Huy chốt 21/11: nhóm 18–25 tuổi, thông điệp giống Việt Nam ("chống thối não").** Không phải sản phẩm cho trẻ em. Hệ quả: không bật Học Hành/nội dung lớp 1–5 ở bản Mỹ, không quảng bá cho trẻ em. Vẫn nhờ chuyên gia xác nhận COPPA vì người dưới 13 có thể tự tải. |
| D2 | **Một app hay bundle riêng?** | **Một app**, thêm US/CA vào Pricing and Availability, bật kiếm tiền theo cửa hàng bằng cờ từ xa. Bundle riêng có thể vướng 4.3(a); nếu vẫn muốn, đọc chính sách hiện hành trước. |
| D3 | Thị trường | US + Canada (cùng tiếng Anh). Tier 2 để sau. |
| D4 | Mạng quảng cáo | Chọn một mạng (AdMob hoặc AppLovin) có tài khoản được duyệt; Huy lập tài khoản. |
| D5 | Gói mua trong app | **Huy chốt 21/11: làm cùng quảng cáo trong 1.0.3.** Gói đầu: "Bỏ quảng cáo" mua một lần, bật/tắt bằng cờ từ xa riêng. Gói Pro để sau (plan 06/11). |
| D6 | **Kiểm tra pháp lý Việt Nam** | Làm song song, không chặn việc này vì bản này không kiếm tiền ở Việt Nam. Bắt buộc xong trước khi bật bất kỳ doanh thu nào ở Việt Nam. |
| D7 | Có cho phép "bơm" ngân sách nhỏ nếu mẫu không đủ? | Cần Huy duyệt riêng số tiền; xem cổng ở mục 5. |

## 4. Kế hoạch triển khai

Ngày 0 là ngày Huy duyệt. Thời gian là ước lượng, **thời gian App Review chưa biết**.

### Phase 0, ngày 0–2: chốt và chuẩn bị (Huy, Claude)
- Huy trả lời D1–D7.
- Huy bắt đầu các thủ tục dễ chậm: Paid Applications Agreement, thuế, ngân hàng; tài khoản mạng quảng cáo; tạo sản phẩm mua trong app ở App Store Connect.
- Hỏi chuyên gia pháp lý về giấy phép kiếm tiền ở Việt Nam và COPPA.
- Claude: viết PROMPT cho Codex; viết bản giới thiệu 1 trang cho publisher (có thể gửi ngay, kèm kế hoạch này).

### Phase 1, ngày 2–6: code (Codex theo PROMPT, Claude rà)
Nền: nhánh `claude/app-1.0.2-20261116` (build 43 đã gửi duyệt). Tạo nhánh 1.0.3 từ commit đã lên Store, giữ nguyên thay đổi của chat khác.
1. Cờ theo cửa hàng (storefront) + công tắc tắt từ xa: ngoài US/CA thì không có quảng cáo và không có mua trong app.
2. Tiếng Anh mặc định khi máy không dùng tiếng Việt (hạng mục đã để dành cho 1.0.3; kho câu Việt/Anh đã có).
3. Quảng cáo xen kẽ theo quy tắc plan 13/11: không trong ván/vé/1v1/luyện tập/popup, 5 ván và 24 giờ đầu không quảng cáo, tối thiểu 3 phút giữa hai quảng cáo, tối đa 1 mỗi 4 ván và 6 mỗi ngày; nhóm kiểm soát 30%; công tắc tắt từ xa.
4. Mua trong app: "Bỏ quảng cáo" qua StoreKit, khôi phục giao dịch.
5. Đo lường: nhãn nhóm A/C trên sự kiện có sẵn; sự kiện hiển thị quảng cáo, thấy gói, bấm gói, mua; nguồn cài theo link chiến dịch App Store; không thêm định danh mới.
6. Quyền riêng tư: hộp xin theo dõi (ATT), nhãn quyền riêng tư App Store, đồng thuận quảng cáo theo luật Mỹ; theo quyết định D1.
- Kiểm thử: unit/TS; quảng cáo thử (test ads) trên simulator; TestFlight với tài khoản sandbox cửa hàng US; kiểm tra Việt Nam **không** thấy quảng cáo và gói mua.

### Phase 2, ngày 6–9: phát hành (Huy bấm)
- Gửi App Review bản 1.0.3 kèm thêm US/CA trong Availability. Chuẩn bị giải thích cho reviewer về quảng cáo và mua trong app.
- Có thể phải sửa nếu Apple từ chối; chưa biết số ngày chờ duyệt.

### Phase 3, ngày ~10–24: thả nội dung và theo dõi (Huy, Claude)
- 3–4 bài/tuần tiếng Anh, mỗi bài một link chiến dịch riêng, thử cả hai kiểu: bài chỉ nhẩm nhanh và bài thể hiện điểm khác biệt (đấu với bạn, xếp hạng lớp).
- Bắt đầu bằng cộng đồng người Việt ở Mỹ/Canada, sau đó thêm nhóm phụ huynh/giáo viên Mỹ. **Nhóm đầu không đại diện cho thị trường đại chúng**, báo cáo phải ghi rõ.
- Mỗi lần xem số: kéo snapshot mới theo skill dữ liệu (chỉ đọc), công bố mốc giờ VN, đơn vị đếm, loại cờ test/QA.
- Điều kiện dừng quảng cáo (tắt từ xa): D1 người mới nhóm A thấp hơn nhóm C hơn 10 điểm %; quảng cáo hiện sai chỗ; crash hoặc lỗi lấy vé tăng rõ; phản hồi App Store nhắc quảng cáo ≥ 3 lần/tuần.

### Phase 4, ngày ~24–28: tổng kết
- Báo cáo H1–H5, CPI trần, giới hạn mẫu, và quyết định theo cổng ở mục 5.
- Bản hồ sơ cho publisher cập nhật số thật.

### Song song, từ ngày 0: gửi publisher Việt Nam
- Không chờ test xong: bản giới thiệu gồm retention hiện có (nói rõ mẫu nhỏ, chỉ Việt Nam), kế hoạch này, và đề nghị test CPI/ROAS ở US. Gửi số mới sau Phase 4.

### Bước tùy chọn, sau Phase 4 hoặc khi thiếu mẫu: test trả phí nhỏ
- Apple Search Ads hoặc Meta, 2–3 creative, ngân sách do Huy duyệt riêng. Mục đích là CPI thật và giữ chân của người từ quảng cáo.

## 5. Mẫu tối thiểu và cổng quyết định

**Mẫu tối thiểu để dám đọc số:**
- Retention: ≥ 100 người mới ở US/CA đã qua D1 (≥ 100 qua D7 cho D7).
- eCPM: ≥ 1.000 lượt hiển thị quảng cáo thật.
- Mua trong app: dưới ~1.000 người thấy gói thì chỉ ghi tín hiệu, không kết luận tỷ lệ mua.
- Dưới ngưỡng: ghi "chưa đủ mẫu", không suy ra.

**Cổng sau Phase 4:**
| Kết quả | Quyết định |
|---|---|
| H1 và H2 mạnh, H3 ổn | Tiếp: test trả phí nhỏ và gửi publisher bản số thật. |
| H1 yếu | Đổi nội dung/kênh. Nếu vẫn yếu sau 2 vòng, dừng hướng Mỹ, chuyển trọng tâm cộng đồng. |
| H2 yếu | Sửa sản phẩm/tiếng Anh/onboarding trước khi tốn tiền. |
| H3 chênh D1 > 10 điểm | Giảm hoặc bỏ quảng cáo; thiên về thuê bao. |
| Sau 2 tuần chưa đủ 100 người mới Mỹ | Mẫu không đủ để đọc; chọn giữa dừng, hoặc bơm trả phí nhỏ (cần Huy duyệt số tiền). |

## 6. Rủi ro

| Rủi ro | Cách giảm |
|---|---|
| Threads Việt Nam không kéo được người Mỹ, mẫu không đủ | Nội dung tiếng Anh, thêm kênh; cổng "bơm trả phí nhỏ" ở trên. |
| Apple từ chối (4.3(a) nếu bundle riêng; quảng cáo/mua trong app; Kids) | Một app + cờ cửa hàng; đọc chính sách hiện hành; ghi chú rõ cho reviewer. |
| Quảng cáo hại giữ chân | Nhóm kiểm soát 30%, điều kiện dừng, công tắc từ xa. |
| Doanh thu rò sang người chơi Việt Nam | Cờ theo cửa hàng; kiểm thử đúng trường hợp Việt Nam; công tắc từ xa theo nước. |
| Đọc nhầm số organic thành số quảng cáo | Báo cáo ghi rõ đây là organic; CPI/ROAS chỉ có ở bước trả phí. |
| Thủ tục tài khoản chậm | Bắt đầu ở Phase 0, không đợi code xong. |

## 7. Thủ tục đăng ký và pháp lý để chạy quảng cáo ở bản Mỹ (Draft, một phần chưa kiểm chứng)

Claude không phải luật sư/kế toán. Mục đánh dấu (chưa kiểm) là kiến thức chung, chưa tra nguồn trong lượt này.

**Apple**
- Paid Applications Agreement + ngân hàng + khai thuế trong App Store Connect: cần cho mua trong app (quảng cáo trả tiền qua mạng quảng cáo, không qua Apple). Người/pháp nhân ngoài Mỹ thường khai W-8BEN hoặc W-8BEN-E; sau khi nộp thường không tự sửa được. Xem form Apple đưa ra trước khi nộp; nếu sai loại, liên hệ Apple Finance. Diễn đàn có nhiều ca kẹt vài tuần đến vài tháng (giai thoại).
- Hộp xin theo dõi ATT: bắt buộc nếu SDK quảng cáo liên kết dữ liệu với nơi khác; hỏi nhà cung cấp SDK. Gọi xin quyền xong mới tải quảng cáo.
- Nhãn quyền riêng tư App Store + trang chính sách quyền riêng tư công khai ghi rõ SDK quảng cáo và dữ liệu thu thập (chưa kiểm).
- Bảng câu hỏi độ tuổi: trả lời đúng, không chọn Kids Category (chưa kiểm câu hỏi hiện hành).

**Mạng quảng cáo (ví dụ AdMob)**
- Tài khoản + hồ sơ thanh toán + ngân hàng. Khai thuế Mỹ có thể không bắt buộc nếu không có hoạt động tại Mỹ (nhân viên/thiết bị ở Mỹ); nếu bắt buộc: cá nhân ngoài Mỹ theo Google không dùng W-8BEN mà dùng Form 8233; pháp nhân dùng W-8BEN-E; điền thiếu có thể bị giữ đến 30%. Phải nộp trước ngày 20 để nhận tiền tháng đó.
- app-ads.txt trên tên miền nhà phát triển (nhamnhanh.com) và gắn link web đó vào trang App Store (chưa kiểm).
- Thông báo đồng thuận (UMP): bắt buộc ở EEA/UK, không thuộc phạm vi US/CA nhưng luật bang Mỹ (CCPA…) và Canada có thể yêu cầu công bố/tùy chọn từ chối; nhờ luật sư xác định.
- Trong bảng điều khiển: đặt "hướng tới trẻ em = Không", chặn nhóm quảng cáo không hợp (cờ bạc, hẹn hò...).

**Pháp lý Việt Nam/thực thể**
- Giấy phép kiếm tiền từ người chơi Việt Nam (chị Chi cảnh báo): không áp cho bản chỉ bán ở US/CA, nhưng phải kiểm tra trước khi bật bất cứ doanh thu nào ở Việt Nam.
- Hỏi kế toán/luật sư Việt Nam: nhận tiền từ Apple/AdMob bằng cá nhân hay công ty, thuế thu nhập, thuế nhà thầu, chuyển ngoại tệ. Không cần lập công ty Mỹ lúc này; công ty Mỹ do người ngoài Mỹ sở hữu hay bị kẹt form W-9 trên App Store Connect.

**Việc dài nhất:** Paid Applications Agreement + thuế + ngân hàng. **Huy chốt 21/11: làm cả quảng cáo và mua trong app trong cùng bản 1.0.3.** Cách giảm rủi ro: code cả hai, gắn mua trong app sau **cờ từ xa riêng**. Nếu đến lúc gửi duyệt hợp đồng Apple chưa Active, gửi bản với gói mua **tắt**, bật khi hợp đồng xong, không cần bản mới. Việc thử mua bằng sandbox thường cần hợp đồng Active (chưa kiểm), nên bước thử đó có thể phải đợi.

## 8. Liên hệ với plan tổng (Draft, cần Huy xác nhận)

Đã đọc: [growth-targets 12/11](../growth-targets-2026-11-12/README.md), [GOALS-DAILY 18/11](../retention-review-2026-11-18/GOALS-DAILY.md), [phân phối 13/11](../growth-distribution-2026-11-13/README.md), [doanh thu 13/11](../growth-revenue-2026-11-13/README.md), [docs/growth](../../docs/growth/README.md). **Chưa đọc:** Google Sheet "Kế hoạch 10K" và các phần plan tổng Huy đã bàn ở chat khác, nếu khác các file này thì file đó thắng.

| Điểm trong plan tổng | Va chạm với plan Mỹ | Đề xuất |
|---|---|---|
| Mục tiêu 500 triệu/tháng ≈ 23.400 DAU, ARPDAU $0,058, dựa trên Việt Nam | Chị Chi: kiếm tiền ở VN cần giấy phép; scale chủ yếu US | **Tách hai vai.** VN = động cơ cộng đồng, dữ liệu, lợi thế; **chưa tính DAU Việt Nam vào doanh thu** cho đến khi D6 (pháp lý) xong. US/CA = nơi test kiếm tiền. |
| "Tier 2" = thị trường mới nổi, CPI ≤ $0,15 (growth-targets) | Huy dùng "tier 1, tier 2" = US/CA; CPI US cao hơn nhiều | Không dùng "Tier 2" cho US. Bỏ giả định CPI ≤ $0,15 cho US; ghi CPI thật sau khi test trả phí. Việc này cũng giải quyết cảnh báo cũ: ARPDAU ≥ $0,035 khó đạt nếu thị trường là Đông Nam Á. |
| Cổng G1 27/11 (ARPDAU ≥ $0,035) | Bản 1.0.3 + duyệt + 2–3 tuần nội dung: không kịp | Dời cổng G1 sang bước tổng kết Phase 4 (không sớm hơn giữa/cuối tháng 12). Plan doanh thu 13/11 đã dự báo trước là có thể không kịp 27/11. |
| Ngưỡng giữ chân: D1 ≥ 30% (G1), D7 ≥ 10% (G2) | Plan Mỹ ban đầu đặt D7 ≥ 8% | **Đã sửa** thành G1/G2 để cùng thước đo; ARPDAU "mạnh" ≥ $0,035 cũng khớp cổng G1. |
| Mục tiêu 800 → 4.000 cài/ngày (GOALS-DAILY) cần ~4 bài Threads tốt/tuần; Threads là điểm nghẽn của Huy | Nội dung tiếng Anh cho US cạnh tranh thời gian | Huy chọn: (a) vẫn ưu tiên Việt Nam, Mỹ chỉ 1–2 bài/tuần, (b) tách lịch hoặc tài khoản riêng cho Mỹ. Mặc định (a). |
| Giữ chân: thông báo đẩy (H1), thử thách 2 lượt/ngày (H2), chuỗi ngày (H3); rào chắn VN D1 ≥ 40%, D7 ≥ 12% | Cùng cần bản app mới (thông báo đẩy); Huy muốn gom TestFlight một lần | 1.0.3 có thể gom: tiếng Anh + quảng cáo + mua trong app (+ thông báo đẩy nếu sẵn sàng). Gom nhiều làm duyệt/rủi ro lâu hơn. Mặc định: không để thông báo đẩy kéo chậm bản Mỹ. Quảng cáo/mua trong app **không bật ở Việt Nam**, nên rào chắn VN không bị đụng. |
| Plan doanh thu 13/11 (đo trên iOS Việt Nam) | Đo ở nơi không được phép kiếm tiền | **Bị thay thế phần thị trường.** Giữ nguyên quy tắc quảng cáo, nhóm kiểm soát, công tắc từ xa. |
| Plan phân phối 90 ngày/K, đo mời bạn (Threads + giới thiệu) | Không va chạm | Giữ nguyên. H5 (lợi thế cộng đồng) dùng chung phép đo K và mã người mời. |

## 9. Chưa làm / việc của ai

- Chưa code, chưa gửi duyệt, chưa bật gì, chưa kéo dữ liệu mới. Retention VN dùng số 17–18/11; Huy nói số hiện tại đã khác, cần kéo lại trước khi chốt ngưỡng H2.
- Huy: D1–D7, tài khoản, pháp lý, bấm gửi App Review, đăng nội dung.
- Claude: PROMPT Codex, bản giới thiệu publisher, rà code, kéo và đọc số.
- Codex: code theo PROMPT sau khi Huy duyệt.

# Đề xuất giữ chân tầng 2–3: Hành trình + Thử thách ngày

Cập nhật 15/11: phần Hành trình (§3C) đã được thay bằng [bản đồ luyện tập theo màn](practice-map-draft.md) sau trao đổi tiếp với Huy; điểm xếp hạng tạm bỏ. Phần A/B bên dưới vẫn là ý tưởng Draft chưa bàn tiếp.

Trạng thái: **Draft, chưa Huy duyệt.** Viết ngày 15/11/2026 theo yêu cầu Huy trong chat Claude. Chưa code, chưa staging, chưa deploy. Mọi con số mục tiêu bên dưới là đề xuất, không phải ngưỡng đã chốt.

## 1. Vấn đề

Huy chia vòng giữ chân thành ba tầng:

| Tầng | Người chơi muốn gì | Hiện có | Đánh giá |
|---|---|---|---|
| 1. Từng câu | Làm đúng, giữ combo | Chấm đúng, combo, âm thanh | Ổn |
| 2. Ván chơi | Một lý do để chơi ván tiếp | Phá kỷ lục, lên bậc Nước Rút, danh hiệu | **Yếu** |
| 3. Ngày | Một lý do để mai mở lại | Gần như không có (khảo sát quay lại, popup tải app) | **Thiếu** |

Số liệu đã có (tương quan, chưa phải nhân quả; nguồn trong CURRENT.md và `outputs/retention-*`, `outputs/growth-retention-2026-11-13/`):

- D1 khoảng 8,5%, **D7 khoảng 1,9%**. Native D1 khoảng 42%, web 11–13%.
- Chỗ rơi lớn nhất của người mới: **ván 1 → ván 2**.
- Nước Rút: chỉ **28%** người chơi từng qua bậc 1. Số người đạt từng bậc 1→5 là 2526 / 312 / 131 / 66 / 20. Thang bậc quá thưa và quá dốc với đa số.
- Chơi ≥2 chế độ: D1 14,4%. Ván đầu là Cháy Não: D1 15–21%, Nước Rút: 7–10%.

Kết luận: tầng 2 thiếu **mục tiêu gần, đạt được và đa dạng**. Tầng 3 thiếu **thứ còn dở dang và nhịp theo ngày**.

## 2. Nguyên tắc

1. **Giữ nguyên mọi chế độ.** Nước Rút, Cháy Não, Leo Tháp, 1v1, Đua nhóm vẫn ở Home, luật/engine/kỷ lục/bậc/xếp hạng không đổi.
2. **Hành trình không có luật chơi riêng.** Mỗi điểm trên bản đồ mở một ván của chế độ có sẵn hoặc một chặng luyện tập có sẵn, kèm điều kiện qua.
3. **Không thêm bậc khó ở đỉnh trước.** Chỉ khoảng 20 người đạt bậc 5. Thêm mốc nhỏ ở giữa có lợi cho nhiều người hơn.
4. **Làm từ rẻ đến đắt, đo từng bước.** Không xây đủ 200 điểm trước khi có số.

## 3. Ba phần của đề xuất

### Phần A — "Mục tiêu tiếp theo" ở màn kết quả (tầng 2, rẻ nhất)

Sau mỗi ván solo, màn kết quả luôn có **một** dòng mục tiêu gần, chọn theo thứ tự:

1. Còn ≤ 5 giây/≤ 10% điểm nữa là qua mốc bậc tiếp theo → "Còn 3,2 giây nữa là lên bậc 2".
2. Có điểm Hành trình đang mở (khi có Phần C) → "Điểm 14: Cháy Não 700 điểm".
3. Chưa chơi chế độ khác → "Thử Cháy Não: 60 giây, ghi điểm càng nhiều càng tốt".

Dùng nút/component đã duyệt, không thêm popup. Tuân theo ngân sách popup G1–G4 đã chốt (không đè nút Chơi lại).

**Đo:** tỷ lệ chơi ván 2 trong 10 phút, tỷ lệ chơi ≥2 chế độ ngày đầu, D1.

### Phần B — Thử thách ngày + Chuỗi ngày (tầng 3)

**Thử thách ngày**
- Mỗi ngày một đề chung cho mọi người, dùng cơ chế seed đã có ở link thách đấu (`game/src/engine/challenge.ts`). Seed lấy theo ngày giờ VN.
- Luật **giống hệt** chế độ gốc nên vẫn tính kỷ lục/bậc như ván thường.
- Đề xuất xoay chế độ: Cháy Não (T2, T4, T6, CN), Nước Rút (T3, T5), Leo Tháp (T7). Cháy Não nhiều hơn vì tín hiệu D1 tốt hơn.
- Có bảng xếp hạng trong ngày. Kết quả có nút chia sẻ "Hôm nay tôi được 820 điểm, bạn thì sao?", hợp với kênh Threads/rủ bạn.
- Được chơi lại nhiều lần, chỉ lần tốt nhất lên bảng.

**Chuỗi ngày**
- Một ngày được tính khi người chơi hoàn thành ≥ 1 ván bất kỳ (hoặc 1 điểm Hành trình).
- Hiện ở Home: "🔥 Chuỗi 4 ngày".
- Mỗi tuần có 1 "ngày nghỉ" tự động: lỡ 1 ngày không mất chuỗi.
- Mốc 3/7/14/30 ngày có phần thưởng nhỏ (khung tên, huy hiệu). Không có tiền thật, không hộp quà may rủi.

**Nhắc quay lại**
- App iOS: thông báo tối (giờ người chơi thường chơi) "Thử thách hôm nay đã mở" / "Giữ chuỗi 5 ngày nhé". Cần kiểm tra app đã có quyền push chưa; nếu chưa thì đây là việc riêng.
- Web: chỉ hiện ở Home khi mở lại, không spam.

**Đo:** tỷ lệ người chơi thử thách ngày, số ngày hoạt động trong 7 ngày đầu, D1/D3/D7.

### Phần C — Hành trình (bản đồ level, tầng 2 + 3)

**Hình thức:** một con đường nhiều điểm như Candy Crush, chia thành **chương**. Mỗi chương theo một nhóm phép tính (theo 7 nhóm kỹ năng đang có trong `skills.ts`: cộng, nhân, chia, phần trăm, lũy thừa/căn, …).

**Hai loại điểm:**

| Loại | Bấm vào thì chơi | Ví dụ điều kiện | Tính kỷ lục/bậc? |
|---|---|---|---|
| **Điểm chế độ** | Ván Nước Rút / Cháy Não / Leo Tháp **chuẩn**, luật như cũ | Nước Rút < 55s; Cháy Não ≥ 700; Tháp tầng 5 | **Có**, vì luật giống hệt |
| **Điểm dạng** | Chặng luyện tập có sẵn của một dạng (8 câu, đã có đích đúng + tốc độ) | 7/8 câu đúng trước mốc | Không (tính tiến độ luyện tập như cũ) |

Lý do điểm dạng dùng chặng luyện tập chứ không mở một "Nước Rút toàn câu phần trăm": nếu đổi bộ đề của chế độ thì kỷ lục không còn so được, phải tạo luật/replay mới. Thư viện luyện đã có 65 dạng, mỗi dạng có chặng học/đúng/tốc độ và mốc thời gian, nên tái dùng được ngay.

*Đính chính so với chat trước:* chỉ **điểm chế độ** góp vào kỷ lục/bậc. Điểm dạng không góp, vì đề khác.

**Sao:** mỗi điểm 1–3 sao.
- Điểm chế độ: 3 mức điều kiện (ví dụ < 60s / < 55s / < 50s).
- Điểm dạng: 1 sao = qua chặng đúng, 2 sao = qua chặng tốc độ, 3 sao = tốc độ ≥ 8/8.
- Cần đủ số sao mới mở chương sau, nên người chơi có lý do quay lại lấy thêm sao ở điểm cũ.

**Nhịp một chương (khoảng 20 điểm):**

```
dạng dễ → dạng dễ → chế độ dễ → dạng mới → dạng mới → chế độ vừa → … → ĐIỂM TRÙM (chế độ khó) → điểm nghỉ dễ
```

Khó/dễ xen kẽ. Cứ khoảng 5 điểm có 1 điểm chế độ để người chơi "dùng" kỹ năng vừa luyện trong ván thật.

**Quy mô:** 65 dạng × 2 (đúng, tốc độ) ≈ 130 điểm dạng, cộng khoảng 50 điểm chế độ/trùm, tổng **khoảng 180–200 điểm**, khớp ý tưởng ban đầu của Huy mà không cần thêm nội dung mới.

**Cộng hưởng với các chế độ (hai chiều):**
- *Bản đồ → chế độ:* dẫn người chơi qua cả Nước Rút, Cháy Não, Leo Tháp.
- *Chế độ → bản đồ:* đạt điều kiện của một điểm chế độ khi chơi tự do thì điểm đó tự sáng sao. Không ai phải chơi lại.
- *Kẹt → luyện:* thua 2 lần ở một điểm chế độ → hiện nút "Luyện dạng hay sai" dẫn tới điểm dạng tương ứng (đường cố định theo bản đồ, không dùng log cá nhân để chọn, đúng nguyên tắc luyện tự do).

**Nhịp theo ngày cho Hành trình (Huy cần chọn, xem §5):**
- (a) Không giới hạn, chỉ dựa vào Chuỗi ngày + rương thưởng ngày. *Em đề xuất bắt đầu bằng cách này* vì lưu lượng còn nhỏ và web vốn đã khó quay lại; chặn sớm dễ làm mất người.
- (b) Mạng chơi kiểu Candy Crush: 5 lần thua, hồi 1 mạng/30 phút. Tạo lý do quay lại mạnh nhưng dễ gây khó chịu; để dành khi có kiếm tiền.
- (c) Mỗi ngày mở tối đa N điểm mới.

Lưu ý có sẵn: luật luyện tập không lặp đề trong 24h đã khiến một số dạng nhỏ phải chờ qua ngày. Bản đồ phải hiện rõ "điểm này mở lại sau X giờ" thay vì để người chơi tưởng bị lỗi.

**Lưu tiến độ:** trên server theo tài khoản/visitor như tiến độ luyện tập hiện tại (đã có cơ chế server xác nhận). Người chơi web không đăng nhập có rủi ro mất tiến độ khi xóa dữ liệu trình duyệt; đây là lý do tốt để mời đăng nhập/tải app sau khi qua chương 1.

**Vị trí ở Home:** một thẻ lớn "Hành trình — Điểm 12" ở trên danh sách chế độ. Các chế độ giữ chỗ cũ.

## 4. Thứ tự làm và cách đo

| Bước | Làm gì | Môi trường | Thời gian ước | Đo chính |
|---|---|---|---|---|
| 0 | Chuẩn bị đo: sự kiện cho mục tiêu, thử thách ngày, chuỗi, bản đồ | Staging | nhỏ | Sự kiện vào đủ |
| 1 | Phần A: mục tiêu tiếp theo | Staging → production | nhỏ | Ván 2 trong 10 phút, ≥2 chế độ |
| 2 | Phần B: thử thách ngày + chuỗi | Staging → production | vừa | Số ngày hoạt động/7 ngày, D1/D7 |
| 3 | Phần C bản nhỏ: chương 1–2 (khoảng 30–40 điểm), A/B 50/50 người mới có/không thẻ Hành trình | Staging → production | lớn | D1, D3, số ngày hoạt động/7 ngày |
| 4 | Mở rộng đủ chương nếu bước 3 tốt | Production | lớn | D7, D14 |

Giới hạn đo: web có khoảng 80–150 người mới/ngày, native khoảng 40. D7 nền chỉ 1,9% nên **không đo được chênh D7 nhỏ** trong vài tuần. Vì vậy dùng chỉ số trung gian trước (ván 2, số ngày hoạt động trong 7 ngày đầu, D1/D3), D7 chỉ để theo dõi.

Mỗi bước phát hành theo nếp đã có: gom thay đổi, đẩy production một lần/ngày vào giờ ít người, và cần Huy duyệt.

## 5. Huy cần quyết

1. **Thứ tự**: làm A → B → C như trên, hay đưa Hành trình lên trước?
2. **Nhịp Hành trình**: (a) không giới hạn, (b) mạng chơi, hay (c) mở N điểm/ngày?
3. **Chơi tự do có sáng sao trên bản đồ không** (đề xuất: có, cho điểm chế độ).
4. **Thử thách ngày xoay chế độ** như §3B, hay cố định một chế độ?
5. **Phần thưởng chuỗi ngày**: chỉ trang trí (khung, huy hiệu) hay có gì khác?
6. **Hành trình có cho người chưa đăng nhập không**, hay bắt đăng nhập từ chương 2?

## 6. Không nằm trong đề xuất này

- Không đổi luật, engine, ngân hàng đề, mốc bậc của chế độ nào.
- Không thêm bậc 6+ cho Nước Rút.
- Không động vào rule chọn dạng Cháy Não/Leo Tháp chưa chốt.
- Không thêm popup tự bật ngoài ngân sách G1–G4.
- Không deploy, không TestFlight khi chưa có duyệt riêng.

## Nguồn

- Số giữ chân: `outputs/retention-diagnosis-2026-11-06/`, `outputs/retention-refresh-2026-11-06/`, `outputs/growth-retention-2026-11-13/`, `outputs/product-health-2026-11-02/`.
- Thử thách ngày + chuỗi ngày đã có ý tưởng sơ bộ trong `docs/growth/growth-monetization-plan-draft.md`; đề xuất này cụ thể hóa và nối với Hành trình.
- Thư viện 65 dạng: `docs/product/blitz-library-content.md`. Seed đề chung: `game/src/engine/challenge.ts`. Nhóm kỹ năng: `game/src/engine/skills.ts` (clone `game/` là mốc cũ, kiểm tra lại checkout hiện hành trước khi code).

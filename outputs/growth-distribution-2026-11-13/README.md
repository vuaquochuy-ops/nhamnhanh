# Plan phân phối 90 ngày: Threads + giới thiệu (Draft, 13/11/2026)

**Trạng thái: Draft, chờ Huy duyệt.** Chỉ plan/spec, không code, không deploy. Số đo lấy từ [số tuần 06–12/11](../growth-weekly-2026-11-13/README.md) (snapshot 13/11/2026 14:40:51 VN, đơn vị **visitor**, không phải người). Mọi số khác là **giả định**, đánh dấu rõ.

> **18/11:** kênh Threads → App Store đã chạy hơn dự kiến (2 bài ≈ 2.850 cài). Trọng tâm cập nhật ở [APP-INSTALL-PLAN.md](APP-INSTALL-PLAN.md); tài liệu này giữ phần K/mời bạn.

## 1. Nói thẳng trước

- **Plan này không chạm 500 triệu/tháng trong 90 ngày.** 500 triệu cần ~23.400 DAU (mô hình cũ, ARPDAU $0,058). Kịch bản cao nhất của plan này (Mục 4) ra ~3.500 DAU, ~68 triệu/tháng. Plan mua traffic cũ cũng chỉ ra ~123 triệu ở bậc 6.600 DAU, nên không bên nào tới 500 triệu.
- Doanh thu hiện bằng 0 và chưa đo ARPDAU. Mọi con số lợi nhuận dưới đây là giả định ARPDAU $0,03.
- Việc plan này làm được: **biết thật K (hệ số lan truyền) và Threads mang về bao nhiêu trong 4 tuần**, rồi mới quyết định đổ tiền hay đổi mục tiêu. Mốc ngày 30 là cửa quyết định.

## 2. Chuỗi mô hình

```
Bài Threads (V lượt xem) → bấm link (c1) → chơi ván đầu xong (c2) → chia sẻ/mời (i link/người) → bạn mở link (a) → bạn chơi ván đầu (c3) → quay lại D1 (d)
```

K = i × a × c3 = số người mới có kích hoạt do **mỗi người chơi** mang về. K < 1 thì lan truyền chỉ nhân lượng đầu vào lên 1/(1−K) lần, không tự chạy:

| K | Nhân lên |
|---|---|
| 0,13 (hiện tại thô) | 1,15× |
| 0,3 | 1,43× |
| 0,5 | 2× |
| 0,7 | 3,3× |

### Đầu vào đã đo (tuần 06–12/11)
| Đầu vào | Giá trị |
|---|---|
| Người mới | 864 (563 web, 301 native), ~123/ngày |
| Nguồn người mới | Nhóm 114 (D1 web 2,1%); 1v1 68 (9,2%); **Threads 122 (15,0%, ~17/ngày)**; link khác 45 (14,3%); không nguồn 515 (native 292) |
| Người vào qua lời mời | 182 (21%), ~26/ngày |
| K thô | ~0,13 (182 ÷ 1.377 WAU); cận trên 0,74 (÷ 247 người tạo phòng) |
| Người được mời lại đi mời tiếp | 14% (26/182) |
| D1 web / native | 11,2% / 41,7% |

### Chỗ chưa đo (nên không tính K chuẩn được)
| Thiếu | Hậu quả |
|---|---|
| Mã người mời trong link | Không nối được người mời → người được mời; K chỉ là tỷ lệ |
| Chia sẻ link phòng **Nhóm** | Không biết bao nhiêu người bấm gửi; nhóm chiếm 114/182 lời mời |
| Lượt xem/lượt bấm từng bài Threads | Không biết c1; chỉ thấy 122 người đã vào |
| Người được mời có phải người thật (không phải Huy/tester tự gửi) | Có thể phồng K |

Hai điểm đáng chú ý: (1) **Threads link D1 15%, cao nhất trong web** (trung bình web 11,2%) nên người từ Threads đáng giữ; (2) **Nhóm D1 2,1%** là chỗ rò lớn nhất của vòng mời: 114 người/tuần nhưng gần như không ai quay lại.

## 3. Thử nghiệm ưu tiên (theo thứ tự)

| # | Thử nghiệm | Giả thuyết | Đo bằng | Cần code? |
|---|---|---|---|---|
| E0 | **Mã người mời** trong mọi link mời (Nhóm, 1v1) + bảng cạnh người mời → người được mời; ghi kích hoạt (có gửi đáp án) | Có mã thì tính được K thật và chuỗi thế hệ 2 | `referral_edges`; `viral_k.py` bản mới | Có (PROMPT phần A) |
| E1 | **Đo chia sẻ Nhóm**: bấm gửi/copy link phòng Nhóm, người mở link, vào phòng, chơi hết ván | Biết Nhóm rò ở khâu nào: không ai gửi, bạn không vào được, hay vào rồi bỏ | Phễu theo bước, tách nguồn | Có (phần B) |
| E2 | **Thẻ thách đấu sau ván** ("Tôi 43s, bạn dám vượt không?") link dẫn thẳng đúng ván đó | Tăng i (link/người) nhờ có lý do chia sẻ; giảm c3 nghẽn vì bạn vào ngay trận | A/B 50/50 theo visitor: tỷ lệ bấm chia sẻ, bạn vào, bạn xong ván | Có (phần C, cờ tắt mặc định) |
| E3 | **Cadence Threads kiểu thách đấu**: mỗi bài một câu đố/mốc điểm + link riêng (đích `blitz` đã có) | Bài thách đấu kéo bình luận + bấm link tốt hơn bài giới thiệu | Mỗi bài một mã link (`research_links`), CTR từ Threads Insights của Huy, người xong ván 1 và D1 theo mã | Không (Huy đăng; nhập tay mã link) |
| E4 | **Sửa rò Nhóm** (sau khi E1 chỉ ra chỗ rò) | D1 Nhóm 2,1% lên ≥8% | D1 theo nguồn | Để sau E1, chưa spec |
| E5 | Dùng $2.000: chỉ **đẩy bài đã tự chạy tốt** | Tiền chỉ nhân bài đã có CTR/xong ván tốt | CPA theo người xong ván 1, K đo được | Không |

Phụ thuộc: sửa trải nghiệm ván đầu và trình duyệt nhúng (`other` D1 2,2%) thuộc session retention; plan này giả định nó cải thiện nhưng không đợi nó.

## 4. Mốc, kịch bản và cửa quyết định

Giả định mô hình: DAU ≈ người mới/ngày × số ngày hoạt động/lượt cài (1,8 nay; 2,0–2,2 nếu retention tốt lên); ARPDAU $0,03; phí 15%; chưa trừ chi khác; $1 = 25.400đ. **Đều là giả định.**

| Kịch bản (ngày 90) | Hạt giống/ngày (Threads + organic) | K | Người mới/ngày | DAU | Lợi nhuận gộp/tháng |
|---|---|---|---|---|---|
| Thấp (không đổi được gì) | 120 | 0,15 | ~140 | ~250 | ~$190 (~5 triệu) |
| Cơ sở | 300 | 0,3 | ~430 | ~860 | ~$660 (~17 triệu) |
| Cao | 800 | 0,5 | ~1.600 | ~3.500 | ~$2.700 (~68 triệu) |
| Cần cho 500 triệu | ~3.000 | 0,7 | ~10.500 | ~23.000 | ~$17.600+ |

Hạt giống hiện ~120/ngày (123 người mới/ngày, trong đó Threads ~17). Kịch bản Cơ sở cần gấp ~2,5 lần hạt giống và nâng K từ 0,13 lên 0,3; kịch bản Cao cần ~6–7 lần. **Mốc theo số người theo dõi Threads chưa đặt được** cho đến khi Huy trả lời Mục 6; bảng này sẽ cập nhật.

| Ngày | Mốc | Việc | Cửa |
|---|---|---|---|
| 0–14 (tới 27/11) | Đo được K thật | Huy duyệt PROMPT; Codex làm E0/E1 trên staging; **production gom 1 lần/ngày, giờ ít người, Huy duyệt**. Huy đăng 5–7 bài/tuần, mỗi bài một mã link | Có số chuỗi người mời → được mời ít nhất 1 tuần |
| 15–30 (tới 13/12) | Chạy E2 (thẻ thách đấu) A/B, đọc phễu Nhóm | Báo cáo tuần bằng `viral_k.py` mới | **Cửa 1 (ngày 30): K đo được và so với 0,13; thẻ thách đấu có tăng i không.** K < 0,2 thì **không đổ tiền**, sửa vòng hoặc đổi mục tiêu |
| 31–60 (tới 12/01) | Mở rộng bài thắng; thử đẩy bài bằng $200 | Chỉ đẩy bài tự đạt ngưỡng (Mục 5) | **Cửa 2 (ngày 60): K ≥ 0,3 và CPA đẩy bài ≤ ngưỡng** thì tăng; không thì dừng chi |
| 61–90 (tới 11/02) | Kết quả và chốt | Báo cáo 90 ngày; chọn: tiếp tục, thêm doanh thu (quảng cáo/IAP), hay hạ mục tiêu | — |

Ghi chú lịch: ngày 90 sát Tết (mùng 1 ~06/02/2027); lượng chơi và eCPM có thể lệch.

## 5. Ngưỡng dùng $2.000

- **Hoà vốn thô:** mỗi người mới đáng ~$0,05 doanh thu gộp sau phí (0,03 × ~2 ngày × 0,85), gồm cả lan truyền thì nhân 1/(1−K): K 0,3 ra ~$0,07. Trả hơn mức đó mà chưa có doanh thu thật là lỗ.
- Chỉ đẩy bài **tự chạy tốt**: bài có tỷ lệ bấm link và tỷ lệ xong ván 1 cao hơn trung vị các bài còn lại (ngưỡng cụ thể đặt sau 2 tuần số thật).
- Thử $200 vào 2–3 bài tốt nhất; đo chi phí mỗi người xong ván 1. Chỉ nâng khi CPA ≤ ~$0,07 **và** K ≥ 0,3 (Cửa 2). Huy quyết định từng lần tiêu; không tự chi.
- Không có doanh thu thật (ARPDAU) thì ngưỡng trên vẫn là giả định; bật quảng cáo/đo ARPDAU là việc của session doanh thu.

## 6. Hỏi Huy (đặt mốc thật)

1. Tài khoản Threads dùng để đăng (huy.cuunao hay acc khác)? Cùng một acc cho cả cá nhân và game?
2. Số người theo dõi hiện tại?
3. Đăng mấy bài/tuần hiện nay, bài tốt nhất được bao nhiêu lượt xem, bài thường bao nhiêu?
4. Huy có thể đăng 1–2 bài/ngày đều đặn trong 90 ngày không (làm toàn thời gian nên có thể)?
5. Threads Insights có xem được lượt bấm link không (để tính c1)? Có thể nhập tay vào sheet mỗi tuần không?
6. Đã từng thử đẩy bài trả phí trên Threads chưa; có thấy giá/lượt bấm thật không?
7. 122 người từ link Threads tuần qua: có bài nào nổi trội (`thread2710` vs `thread123`) không?

## 7. Tệp liên quan
- [PROMPT cho Codex](PROMPT.md) (tracking E0/E1, thẻ thách đấu E2).
- Thiết kế mời đã có: [luồng mời bạn 1v1](../../docs/growth/versus-invite-loop-draft.md); framework nội dung [content-framework](../../docs/growth/content-framework.md).
- Giới hạn: chưa kéo dữ liệu mới trong lượt này; số tuần dùng nguyên snapshot 13/11 14:40:51. Chưa có số Threads (lượt xem/bấm), ARPDAU, CPI.

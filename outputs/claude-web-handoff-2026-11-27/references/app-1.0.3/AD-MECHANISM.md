# Cơ chế hiện quảng cáo mới: "ván tiếp theo có giá" (Huy chốt 26/11/2026)

**Huy chốt 26/11:** dùng cơ chế này; bỏ luật 24 giờ; 1.0.3 lên Store với quảng cáo tắt, bật khi có số giữ chân nền (~200 người Mỹ mới qua D1); bắt đầu mức **Nhẹ**, 1–2 tuần tốt thì lên **Vừa**; Luyện tập/Học Hành chưa có quảng cáo.

Thay luật "chỉ hiện khi về Home" trong spec 2.4. Theo yêu cầu Huy 26/11: luật cũ quá mềm; xem quảng cáo là **chi phí** người chơi trả, nên phải đặt ở chỗ họ **nhận được thứ họ muốn ngay sau đó** (ván tiếp theo), không đặt ở Home.

## 1. Nguyên tắc (đã research)

| # | Nguyên tắc | Nguồn | Áp vào Nhẩm Nhanh |
|---|---|---|---|
| N1 | Quảng cáo là cái giá; đặt ngay trước phần thưởng người chơi đang muốn | Huy 26/11; Google: đặt ở điểm chuyển tự nhiên, "giữa các màn" | Hiện **khi người chơi bấm bắt đầu ván đơn** (Play again, Chơi ở Home, thẻ chế độ). Đóng quảng cáo → **ván bắt đầu ngay**. Không hiện khi về Home. |
| N2 | Không hiện lúc đang chơi, lúc mở/thoát app, hay bất ngờ; tải sẵn | [AdMob: cách đặt bị cấm](https://support.google.com/admob/answer/6201362) | Chỉ khi người chơi vừa bấm; quảng cáo phải tải sẵn, chưa sẵn thì vào ván luôn. Ván đầu tiên của mỗi lần mở app không có quảng cáo. |
| N3 | Không hiện sau mỗi hành động | AdMob (cùng trang trên) | Phải có nhịp: tính theo ván và theo **thời gian đã chơi**. |
| N4 | Phiên đầu không hoặc rất ít quảng cáo | [Meta Games: best practices](https://developers.facebook.com/documentation/games/monetize/best-practices); [CrazyGames: chờ 3–5 phút hoặc sau màn 3–4](https://docs.crazygames.com/resources/midgame-ads-pacing/) | Không quảng cáo trong **lần mở app đầu tiên** và 5 ván đầu. **Bỏ luật 24 giờ** (quá chặt). |
| N5 | Nhịp theo thời gian chơi, không theo số ván cố định; phổ biến ~3 phút | [CrazyGames: tối đa 1/3 phút](https://docs.crazygames.com/resources/midgame-ads-pacing/); [Unity: cooldown là biến cần thử](https://unity.com/blog/best-practices-for-maximizing-revenue-from-interstitial-ads-in-your-app); [Airflux: một mốc 3 phút cho mọi game là kém](https://airflux.ai/blog/mobile-game-interstitial-strategies) (nguồn bán hàng) | Ván Nước Rút ~30–80 giây, Leo Tháp lâu hơn → đếm **giây đã chơi** từ quảng cáo trước, kèm số ván tối thiểu. |
| N6 | Thử A/B, đo giữ chân; không có con số đúng cho mọi game | Unity, Meta | Giữ nhóm C 30%, nhịp chỉnh qua file, dừng khi D1/số ván tụt. |
| N7 | Không bắt người khác chờ, không đổi công bằng | Nhẩm Nhanh (BXH, đối thủ thật) | Không quảng cáo trước/trong 1v1, Đấu hạng, Nhóm. Luyện tập, Học Hành: chưa bật (xem mục 4). |

## 2. Người chơi thấy gì (Jake, nhóm có quảng cáo, App Store Mỹ)

- **Lần mở app đầu tiên:** chơi bao nhiêu cũng không có quảng cáo.
- **Lần mở sau, ván đầu tiên:** bấm Play → vào ván ngay.
- Chơi 2 ván, tổng ~2 phút. Màn kết quả → bấm **Play again** → quảng cáo toàn màn hình (5–30 giây, có ✕) → đóng → **ván mới đếm ngược luôn**, không quay lại màn kết quả.
- Chơi tiếp 2 ván → lại một quảng cáo trước ván thứ 3. Tức khoảng **1 quảng cáo mỗi 2–3 ván / ~4 phút chơi**.
- Bấm Home → không có quảng cáo. Chọn Cháy Não ở Home → nếu đủ nhịp, quảng cáo hiện trước ván Cháy Não.

## 3. Luật (mức Vừa là bước 2; khởi đầu Nhẹ = 3 ván, 180 giây chơi, 120 giây đồng hồ, ≤ 8/ngày)

Hiện quảng cáo khi người chơi bấm bắt đầu một ván đơn (Nước Rút, Cháy Não, Leo Tháp), nếu **tất cả** đúng:
1. Không phải lần mở app đầu tiên; đã xong ≥ 5 ván đơn.
2. Không phải ván đầu của lần mở app này.
3. Từ quảng cáo trước: ≥ **2 ván xong** và ≥ **120 giây đã chơi**, và ≥ 90 giây đồng hồ.
4. Hôm nay < **12** quảng cáo.
5. Quảng cáo đã tải sẵn. Nhóm A, App Store Mỹ, chưa mua gói.

Sàn an toàn khóa trong app (file không nới hơn): ≥ 1 ván, ≥ 60 giây chơi, ≥ 60 giây đồng hồ, ≤ 20/ngày; luật 1–2 khóa cứng.

## 4. Chạy thử trên dữ liệu thật

Snapshot có sẵn **12:04:23 VN 26/11** (nhận cuối 11:59:09 VN), app, loại cờ test, 14 ngày VN 12–25/11, đơn vị thiết bị-ngày (12.012). Mã: `analysis/ad_sim_pregame.py`. Hành vi người Việt; người Mỹ có thể khác.

| Luật | Quảng cáo / DAU | % DAU thấy ≥ 1 | Trong số thấy: /ngày | Phút chơi / quảng cáo |
|---|---|---|---|---|
| Cũ: chỉ khi về Home (13/11) | 0,23 | 16,4% | 1,39 | — |
| **Nhẹ:** 3 ván + 3 phút chơi, trần 8 | 0,78 | 33,1% | 2,35 | 5,8 |
| **Vừa:** 2 ván + 2 phút chơi, trần 12 | **1,07** | 34,8% | 3,08 | 4,2 |
| **Dày:** 1 ván + 90 giây chơi, trần 20 | 1,35 | 36,0% | 3,75 | 3,4 |

Chưa trừ nhóm C (× 0,7). Mỗi DAU bấm bắt đầu 11,35 ván đơn nhưng chỉ xong 4,65 (nhiều ván bị bỏ giữa chừng/chơi lại sớm).

**Ra tiền** (giá giả định $8–15 / 1.000 lượt, chưa đo): mức Vừa → 1,07 × 0,7 ≈ 0,75 quảng cáo/DAU → **ARPDAU ~$0,006–0,011**, gấp ~5 lần luật cũ.

**Vẫn xa $0,08.** Trần nằm ở **lượng chơi**: chỉ ~35% DAU đủ điều kiện (người chơi đơn, đã qua phiên đầu), và người chơi điển hình chơi ít. Muốn gần $0,08 cần thêm: người chơi chơi nhiều hơn (giữ chân, L), gói Bỏ quảng cáo, và có thể quảng cáo thưởng hoặc quảng cáo trước Luyện tập/Học Hành (mở rộng sau khi có số).

## 5. Huy cần chốt
1. Đổi sang cơ chế "trước ván tiếp theo" thay cho "khi về Home"?
2. Mức khởi đầu: Nhẹ / **Vừa (gợi ý)** / Dày.
3. Bỏ luật 24 giờ, thay bằng "không quảng cáo trong lần mở app đầu tiên + 5 ván đầu"?
4. Luyện tập và Học Hành: giữ không quảng cáo trong 1.0.3 (gợi ý), mở sau khi có số.

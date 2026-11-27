# Ảnh QA A/B · 03/11/2026

Ảnh fixture dùng component game thật và state dựng biết trước. Ảnh staging/Android là thao tác UI online, không gộp fixture vào bằng chứng trận thật. Thư mục còn đủ28ảnh 375/1280 VI/EN ở lượt kiểm responsive. Các cảnh nhận lời mời `*-final` được chụp lại trên Android với HTMLviewport375 sau sửa huy hiệuVS; PNG vẫn là độ phân giải vật lý1080×2400.

| Cảnh theo lượt giao | Ảnh |
|---|---|
| Khối mời375VI | [Fixture](qa/375-vi-host.png), [staging IAB](qa/staging-375-vi-host.png) |
| Đủ2người, chưa lịch sử375VI | [Fixture](qa/375-vi-empty.png), [stagingAndroid](qa/android-two-profiles-ready.png) |
| Có lịch sử375VI | [Fixture7trận](qa/375-vi-history.png), [staging1trận thật](qa/android-history-final.png) |
| Người nhận có tên375VI | [Ảnh cuối, VS đã sửa](qa/375-vi-known-final.png) |
| Người nhận chưa tên375VI | [Ảnh cuối, VS đã sửa](qa/375-vi-new-final.png) |
| Lỗi375VI | [Fixture](qa/375-vi-error.png) |
| Mục report375VI | [Renderer thật + dữ liệu tổng hợp](qa/375-vi-report.png) |
| Kết thúc trận thật | [BinhQA1–0 /20câu đúng](qa/android-match-result.png) |
| Tracking A thật | [B2](qa/android-b2.png), [Guide ready](qa/android-guide.png), [Nhãn chỉmenu](qa/android-hint.png) |

[Responsive dimensions/text](qa/responsive-checks.json) · [DBread-back](qa/staging-db-receipts.json) · [Báo cáo chính](IMPLEMENTATION_STATUS.md).

Ảnh `375/1280-*-known/new.png` không có hậu tốfinal là ảnh trước sửa huy hiệuVS; dùng ảnhfinal ở bảng để nghiệm thu hai cảnh này. Browser bị tắt khi sửa cuối nên không chụp lại cả bộ1280; không dùng ảnh cũ để khẳng định bản cuối đã pass toàn bộ cảnh ở1280.

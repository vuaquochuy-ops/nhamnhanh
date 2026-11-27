# Sửa thanh Tiếp tục màn Chuẩn bị · 29/10/2026

**Đã sửa và cài lại iPhone13ProMax.** Mở app tự động bị chặn vì máy khóa; Huy cần mở khóa/mở Nhẩm Nhanh để kiểm tra trực tiếp. Bản local1.0.0/19 chứa UI0026789 và fix52f9022. [Tổng hợp](summary.json).

## Nguyên nhân

SharedCSS `.tp-grow-app>.page` để lại22px padding-bottom. Override `.tp-prep` trước đây yếu hơn nên không có hiệu lực, sticky footer dừng22px trên đáy và lộ nội dung bên dưới. Tái hiện đúng ảnh bằng markup CoursePlayer/CSS thật ở428×879/inset34. Màn cao với bài ngắn còn khiến CTA ở giữa vì chưa có phần đẩy xuống đáy.

NativeCSS mới override đúng selector, bỏ padding trùng, dùng cột flex không co nội dung, marginauto cho footer. Giữ12px+safearea bên trong nền footer kín; không sửa nội dung, chấm bài hay server. CSS chỉ áp dưới900px, màn rộng giữgrid hiện có.

## Kiểm tra

- [Đo12kịchbản](browser-measurements.json), [tổng hợp](layout-summary.json):320/390/428/820px × C1fresh/resume/M4fresh;gap0,button52px,khôngoverflowngang. Cuộn cuối gap0.266px do rounding; mọi lựa chọn đọc được. [Màn rộng1024 và cuộn](extra-layout-checks.json).
- [UIstatic](native-practice-ui.log):691checks/249journeys/7432steps PASS. [Native lifecycle](native-practice-screen.log) PASS. Không phải nghiệm thu máy thật.
- [Build/chữ ký/activebundle](build-verification.json): SUCCESS, CSS final nằm trong file mà activeHTML tham chiếu; crashpickerfix còn, developerfixtures loại khỏiRelease. Source runtime52f9022.
- [Cài thiết bị](device-install.json):SUCCESS. [Mở app](device-launch.log):deviceLocked, không phải crash. Giữ dữ liệu, không gỡapp. Không EAS/TestFlight/Appleupload/production.

## Source tiếp tục

CheckoutQA `work/app-practice-key-fix-20261029`, nhánh `codex/practice-input-crash-20261029`; merge129ffcc củaUI0026789 + ownerteamfdc289c; fix0d73a5d/52f9022. So sánh mọi file runtime với checkoutUI trước cài:khớp,khôngrollbackUI.

Đã áp cùngnative.css và khôi phụcownerteamđãđượcHuyủyquyền vào `work/temple-polish-20261029`, khôngcommitthaychatClaude. [Patch từ0026789](active-ui-changes.patch). **Giữ2filependingnày trongcommitUI tiếp**, khônghoànnguyênownercánhân vìprojectExpođãtransferthật. Chưa pushnhánhQA.

## Ảnh browser

Trước (hở22px dướifooter):

![Trước](before.png)

Sau, đầu trang:

![Sau](after-top.png)

Sau, cuộn tới cuối:

![Sau khi cuộn](after-scrolled.png)

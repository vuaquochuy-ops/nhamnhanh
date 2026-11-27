# Android Phase A — quyết định 03/11/2026

Trạng thái: **Huy đã chốt phạm vi và Q1–Q5**, nguồn là yêu cầu triển khai Phase A trong chat ngày 03/11/2026. Thay các đề xuất mặc định xung đột ở bản Draft android-plan cũ; không thay rule game/benchmark/điểm hoặc thiết kế đã duyệt.

Cập nhật 04/11/2026: **Huy chốt gom Android vào cùng đợt app 1.0.1** với iOS, để chạy closed testing 12 người. Build iOS và Android từ cùng một commit sau khi ghép web main; [kế hoạch](../../outputs/app-1.0.1-plan-2026-11-04/README.md).

- Package `com.nhamnhanh.app`; Pencil Android không làm, giữ fallback ẩn và hai module apple-only.
- App Links chỉ `/r/*`, chờ Phase B; chưa ghi platform vào kết quả, bỏ A9 lượt này.
- Play cá nhân: chuẩn bị closed testing ít nhất 12 tester liên tục 14 ngày trước xin production.
- Làm mục 2 và A1–A5/A7/A8; A6 chỉ log/hướng dẫn đo máy thật, không Kotlin/A6b. Không push, EAS/build quota, submit/upload/deploy, merge nhánh khác, tạo upload keystore hoặc commit secret.
- Worktree mới `work/android-20261103`, nhánh `codex/android-20261103`, từ `c6351d9`; npm ci riêng, CNG android/ ignored. Checkout nguồn và .impeccable/ chat khác giữ nguyên.

Lý do/phạm vi: chuẩn bị Android từ nguồn native đã chọn, giữ hành vi sản phẩm hiện có; quyết định module âm Kotlin phải chờ số đo Android thật. Việc cho phép build local không cho phép phát hành cloud/store hoặc deploy backend/web.

Implementation và trạng thái kiểm thử thuộc [plan](../engineering/android-plan.md) và [báo cáo app](../../work/android-20261103/docs/ANDROID_PHASE_A_2026-11-03.md); chưa có APK/emulator/máy Android thật, không coi code local là release.

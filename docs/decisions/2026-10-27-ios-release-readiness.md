# Phần4 — tiếng Anh và nghiệm thu app trước TestFlight

Trạng thái: **Huy cho phép triển khai phần4 ngày27/10/2026; source/local đã triển khai, nghiệm thu visual/thiết bị còn chờ**. Yêu cầu trực tiếp: “Ok tiếp tục triển khai phần4đi”, sau đó “tiếp tục”. Không nâng kiểm thử local thành hoàn tất toàn bộ nghiệm thu phát hành.

## Triển khai

Tiếp tục từ app785043e, nhánh `codex/ios-release-readiness-20261027`. [Bàn giao kỹ thuật và giới hạn](../../game-ios/docs/IOS_RELEASE_READINESS_2026_10_27.md).

- Đóng gói1297entrytiếngAnh cho thư viện luyện, đưa qua biên hiển thị text/nhãn trợ năng. Giữ đề, đáp án, số liệu, ID/phương pháp/session/policy/gameplay. TiếngViệt giữ hiển thị gốc.
- Tìm kiếm bằng tên tiếngAnh/tiếngViệt/mãdạng; không thay kho/phân nhóm hoặc selector.
- Sảnh1v1dùng hướngdẫnvs6/legacy theo [quyết định dừng B](2026-10-27-versus-retire-combat.md), không nhập prototypeChấm bài chưa duyệt.
- Kiểm thử ReactSSR8180lượtrender/7432bướcreducer/1215mẫucopy, sai/chậm/help/error và nhãntrợnăng; không còn tiếngViệt trong phạmvi Englishđãkiểmtra. Kiểm tra purebank/engine/CSSvàPencil/audio giữ nguồn. Kết quả fullsuite/commitghiởCURRENTvàbàn giao.

## Nghiệm thu còn thiếu

CUAbáobrowserdisabled; localchỉCommandLineTools, simctlkhôngcó. Khôngbrowservisual/iPhone/iPad/Simulator/VoiceOver/cookiethật/FPS. [Ma trận nghiệm thu](../../game-ios/docs/IOS_DEVICE_ACCEPTANCE_2026_10_27.md) đãchuẩnbị, toànbộdevicePending; chạy trênbinarychungphần5. Khôngđánh dấu phần4nghiệmthu thiếtbịđãhoànthành hoặc hứaAppStore-ready chỉvìsource/testqua.

Chưa push/deploy/EASbuildký/TestFlight/AppReview; chưadùngquota. Backendtrongcheckoutappchỉlàfixtureluyện, khôngpháthànhđèmain9755d0c. Phầnsauchuẩnbị1TestFlightchungvàchạymatrậnmáythật; hồsơApple/ảnh/reviewtheogiaiđoạnđãthốngnhất.

## Phát hiện mới trong nghiệm thu

Trong lúc hoàn tất phần4, luồng điều tra riêng xác định [ba lỗi luyện kế thừa](../../outputs/practice-root-cause-2026-10-27/ROOT-CAUSE.md): clock không tương thích BATCH, BEGIN/TIMEOUT rollback lặp409, đối chiếu hàng chấm nông và ĐẠT/âm thắng trước xác nhận.27ca clock/rollback được chạy lại trên backend app và tái hiện; code client vẫn có hai nhánh đã audit. **Đây là blocker phát hành, dù114suite hiện có đều qua.** Chưa sửa contractclock/ngưỡng/flow thay luồng luyện trong phần ngôn ngữ; cần bản sửa chung client/backend và kiểm thử mới trước TestFlight. Phần4chỉ hoàn thành source tiếngAnh/1v1, chưa đóng nghiệmthu phát hành.

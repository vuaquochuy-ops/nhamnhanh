# Đưa giao diện luyện tập đã chốt vào app — phần 2

Ngày27/10/2026, giờ Việt Nam. Phạm vi sản phẩm đã được Huy duyệt qua yêu cầu “Ok tiếp tục với phần2” và “tiếp tục”, sau kế hoạch chia phần appstore. Thực hiện source local; chưa có lệnh tạo binary/upload/AppReview trong phần này.

Giữ toàn bộ nội dung/rule/thiết kế luyện web đã chốt:83course, bank/recipe/models/policy theo từng miền và nhịp player mới. Không áp rule P2/C8 cho mọi dạng, không dùng lịch sử cá nhân để đổi đường luyện tự do.

**Lựa chọn triển khai của Codex:** dùng Expo DOM SDK57 để đóng gói các màn hiện có vào app thay vì viết lại toàn bộ mô hình. Đây là lựa chọn kỹ thuật nhằm giữ nguyên bản đã duyệt, không phải lời Huy yêu cầu riêng về WebView. Source được pin9b251fa, nội dung/JS/CSS nằm trongbinary; không mởwebsiteproduction để lấy giao diện. Tài khoản, trainingAPI và âm/rung/đếmngược/con dấu dùng native actions với path/effectallowlist và ownervalidation. Không truyền cookie/credential vàoDOM hoặc mở arbitraryExponative-modulebridge.

Phần2 có Homeentry, giao diện học/tập/tựlàm/kếtquả và runtimeboundary. Phần3 vẫn sở hữu tích hợp game/evidence/tracking và nghiệmthu lưu/đồngbộ xuyênweb-app; phần4/pháthành cònEnglishnộidung/visual vàmáythật. Không tự mở rộngPencil từchơiđơnsangluyện tronglượtnày.

Kết quả local `game-ios/`, nhánh `codex/ios-practice-ui-20261027`, commit51ec43b;87/87suite/TS/691UIchecks/249hànhtrìnhmôphỏng/iOSHermes+DOMexport/autolink/Swift qua. BrowserQA bị toolCUAbáodisabled, khôngbypass; chưaiPhone/iPad/signedcompile/push/deploy/upload. [Bàn giao chi tiết](../../game-ios/docs/IOS_PRACTICE_UI_2026_10_27.md).

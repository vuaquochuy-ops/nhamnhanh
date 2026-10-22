# Trạng thái môi trường và phát hành

## Cập nhật app 23/10/2026

Huy chốt phát hành app theo web đã ổn định trước, luyện tập lên sau; xem [quyết định](../decisions/2026-10-23-app-before-practice.md).

Source app mới ở game-ios/, nhánh codex/app-store-web-parity-20261023, commit 31cd18d. Nền local build 17 được xác minh ở 2916751/binary source 2ec1ca8, thay vì chỉ dùng remote native-parity 64610c8 cũ. Ghép sửa phiên/kết nối/display cache từ bb8b6f8/ac41f57/387c193 và góp ý sau A từ a681f7c; giữ các sửa native/âm/nhạc/Pencil. Cả luyện v1 trên main và luyện mới staging đều để đợt sau.

Đã qua 80 suite riêng biệt (79 full runner và một test API bổ sung), TypeScript app/server, iOS Hermes export, Swift Pencil và 20.000 thao tác feedback native. Chưa QA máy thật với source mới.

Lượt tạo binary đã upload source và tăng remote build number 17→18, sau đó Expo từ chối vì hết hạn mức iOS Free đến 1/11/2026. Không có build ID mới, không có submission. Build list kiểm tra lại vẫn mới nhất là 17, EAS 10fabeda-e081-4b96-9b29-afb8cfe7f30f FINISHED. Không tự retry/tăng tiếp số build; không nâng gói tính phí. Máy local chưa có Xcode/iPhoneOS SDK nên chưa build thay thế được.

Apple API kiểm tra mới: draft 1.0 PREPARE_FOR_SUBMISSION, chưa chọn build/review detail, en-US chưa có description và có 0 screenshots. App Privacy đã được Huy xác nhận Publish ở chat cũ; không hỏi lại. Đã soạn copy Việt/Anh tại game-ios/docs/APP_STORE_LISTING_DRAFT.md. Còn ảnh app thật, review contact/demo và xác minh giá/vùng; các endpoint pricing/availability trả 404 không chứng minh giá/vùng cụ thể. Chưa sửa metadata, upload TestFlight mới hoặc gửi App Review.

Điểm tiếp tục: Huy quyết định thêm lượt build Expo/chờ reset hoặc chuẩn bị Xcode; sau đó kiểm tra build/submission đang có trước khi tạo đúng một binary từ source đã chốt. Tiếp tục theo game-ios/docs/APP_STORE_WEB_PARITY.md.

Mốc tài liệu: 22/10/2026. Những trạng thái hạ tầng dưới đây được dẫn từ nguồn cuối đã đọc; cần kiểm tra live trước hành động phát hành.

| Môi trường | Địa chỉ/trạng thái | Nguồn |
| --- | --- | --- |
| Web production | https://nham-nhanh.vercel.app/ | Repo config và chat web |
| Backend production | https://nham-nhanh-giai-doan-1-production.up.railway.app | Repo/runbook |
| Practice staging online | Chưa có URL public trong báo cáo cuối | sources/staging/STATUS-2026-10-22.md |
| Staging local | http://localhost:4318 chỉ dùng khi tiến trình còn chạy; chưa xác minh lại | Cùng báo cáo |
| iOS | Build 17 được chat nguồn báo VALID / thử nội bộ; chưa App Review | Chat phát hành 01a15841… |

## Practice staging

Commit 393ff8b đã push. Báo cáo nguồn ghi đã ghép engine/backend SQLite, ownership, revision/idempotency, save/resume, help/timing; 19 nhóm nghiệm thu mới, TypeScript và web export qua. Đây là kết quả test được báo cáo từ lượt build, không phải các suite đã chạy lại trong migration.

Báo cáo cuối đã khôi phục kết nối Railway, nhưng thao tác tạo project staging bị từ chối do “Deploys have been paused due to an upstream issue”. Lúc 22:29 VN 22/10, báo cáo ghi Hobby/Free/Trial chưa được mở build. Không biến incident lịch sử thành kết luận outage hiện tại.

Đọc [runbook](../../sources/staging/PRACTICE_STAGING.md) khi tiếp tục. Trạng thái lưu trong [STATUS](../../sources/staging/STATUS-2026-10-22.md). Tránh lặp lỗi auth đã hết hoặc tạo trùng hạ tầng.

## Railway báo cáo số liệu

Chat **Khắc phục lỗi xem số liệu Railway** (01a1640a-51b0-72d0-9d95-f10d6a540d52) báo đã lưu REPORT_HEAP_MB=2048; redeploy bị từ chối khi Railway paused build. Vì thế chưa xác nhận tiến trình đang chạy đã nhận mức mới; lần đó vẫn 768MB. Không cần suy rằng cứ đổi NODE_OPTIONS sẽ chỉnh report worker.

Đây là công việc vận hành riêng, chưa redeploy từ lượt gom context.

## App và web chưa cùng tính năng

Chat **Hoàn tất phát hành Nhẩm Nhanh lên App…** ghi:
- Build 17 hợp lệ/thử nội bộ; chưa hoàn thiện hồ sơ App Store/chọn build/gửi review.
- Huy muốn hoàn thiện web/luyện rồi gom một đợt app, thử TestFlight trước App Review.
- Phần tracking luyện mới và form góp ý sau A trên web chưa tự có trong binary build 17.
- Việc đồng bộ toàn bộ tiến trình luyện web↔app chưa được giải quyết chỉ bằng đăng nhập cùng tài khoản.

Chat **Viết ipad** ghi sửa thiếu chữ số: với đáp án ≥3 chữ số, thiếu thì đợi 1,5s từ nhấc bút cuối, đủ thì chấm nhanh; viết tiếp hủy lần chấm cũ. Commit 5ed216d được báo đã lưu, chưa build/upload ở lượt đó. Cần đối chiếu ancestry/nhánh build chung để biết binary nào thực sự chứa thay đổi.

Native APP_STORE.md trong snapshot còn ghi nhiều build cũ, không dùng mục trên cùng của nó để phủ nhận nguồn build 17 mới hơn. Snapshot native giữ để tra module/cấu hình/lịch sử, chat phát hành là đầu mối build mới.

Trước khi phát hành mới: đối chiếu web delta/native delta theo commit, thử máy thật, kiểm tra submission đang có để tránh upload trùng. Migration này không tạo build, submit hoặc thay production.

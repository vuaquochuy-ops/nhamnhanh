# Trạng thái môi trường và phát hành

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

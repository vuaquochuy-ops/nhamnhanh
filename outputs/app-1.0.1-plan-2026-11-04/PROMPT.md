# Prompt dán vào Codex — App 1.0.1

Copy nguyên khối dưới đây.

---

Làm bản app Nhẩm Nhanh 1.0.1 cho iOS và Android bằng cách ghép code web production vào nhánh app. Toàn bộ phương án tôi (Huy) đã chốt ngày 04/11/2026.

Repo ngữ cảnh: /Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh
Checkout app: work/app-practice-key-fix-20261029

ĐỌC TRƯỚC KHI LÀM
1. AGENTS.md, CURRENT.md, docs/engineering/source-map.md.
2. outputs/app-1.0.1-plan-2026-11-04/README.md (khảo sát + các quyết định đã chốt).
3. outputs/app-1.0.1-plan-2026-11-04/CODEX_PLAN.md: đọc TOÀN BỘ. Đây là kế hoạch triển khai duy nhất cho việc này.
4. CLAUDE.md trong checkout app, docs/decisions/2026-11-03-android-phase-a.md, docs/decisions/2026-10-30-app-analytics-default-on-local.md.

TÓM TẮT
- Nền: codex/android-20261103 (119240b, đã gồm analytics bật sẵn c6351d9 và build 21 ea49fae). Nhánh mới codex/app-1.0.1-<ngày> trong worktree riêng.
- Ghép: git merge web main (GitHub vuaquochuy-ops/nham-nhanh-giai-doan-1, lúc soạn là 98b7ff0). Thử trước đó ra 104 file va chạm.
- Quy tắc xử lý va chạm: luật chơi, tính năng, server, tracking, câu chữ lấy theo WEB. Vỏ native, giao diện app đã duyệt, Pencil, âm/rung native, link mở app, analytics bật sẵn, Android giữ theo APP. Hướng dẫn từng file ở CODEX_PLAN mục 2.
- Làm thêm 3 việc web có nhưng không tự chạy trên app (mục 3): hiệu ứng 67 bản native, BXH Nước Rút theo bậc trong Ngôi đền native, link mời 1v1 ?vs= mở vào app.
- Chính sách quyền riêng tư web: thêm mục analytics, chỉ sửa câu chữ ("Trong ứng dụng Nhẩm Nhanh trên iPhone, iPad và Android, bạn có thể tắt tại…"). Chuẩn bị nhánh web riêng, KHÔNG tự lên production.

RÀNG BUỘC
- Không đổi luật, điểm, độ khó, đề, NQ, mastery.
- Không làm phòng chờ Đua nhóm mới trong đợt này.
- Giữ nguyên thay đổi và file untracked của chat khác (vd .impeccable/).
- Không merge vào web main.
- Không upload TestFlight, không submit Google Play, không gửi App Review, không deploy production khi tôi chưa cho phép riêng từng bước. Trước mỗi lần build/upload, kiểm danh sách build/submission để tránh trùng.
- Không thêm lỗi test mới so với hiện trạng ghi trước khi ghép.

XONG THÌ
- Build cài thẳng lên iPhone/iPad và Android (chưa upload) để tôi thử theo checklist CODEX_PLAN mục 6.3.
- Báo cáo theo CODEX_PLAN mục 8.
- Cập nhật CURRENT.md.

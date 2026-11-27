# Prompt 2 — bổ sung app 1.0.1 (04/11)

Lý do: app 1.0.1 (`4f21851`) ghép web `98b7ff0`. Sau đó web production lên `a236f21` (4 commit: phòng chờ Đua nhóm mới, ghi chú Safari, handoff nhóm/1v1). Kiểm 04/11: `a236f21` chưa nằm trong nhánh app; phòng chờ mới trong `GroupScreen.tsx` chỉ bật khi `Platform.OS==='web'`, nên app vẫn là phòng chờ cũ. Quyết định 04/11 ghi "web trước, app sau"; Huy yêu cầu làm nốt trong 1.0.1.

Copy nguyên khối dưới đây.

---

Bổ sung app 1.0.1 trên nhánh `codex/app-1.0.1-20261104` (checkout `work/app-1.0.1-20261104`, HEAD `4f21851`). Hai việc:

**1. Ghép web production `a236f21` vào nhánh app.**
- Quy tắc va chạm giữ như `outputs/app-1.0.1-plan-2026-11-04/CODEX_PLAN.md`: web thắng logic/server/câu chữ, app thắng vỏ native/Pencil/âm/link/Android.
- Phần chỉ dành cho web (ghi chú Safari, landing `?group=`, bố cục máy tính) phải tắt trên app. Kiểm bằng test: app không hiện ghi chú Safari.
- Kiểm app 1.0.0 đang trên store và app 1.0.1 đều nói chuyện được với server production `a236f21` (Đua nhóm + 1v1).

**2. Làm phòng chờ Đua nhóm mới cho app native, phương án B Huy đã chốt.**
- Nguồn thiết kế:
  - Canvas trang "app": `outputs/group-lobby-2026-11-04/canvas/project/Main.dc.html`, các preset `new`, `joined`, `waitme`, `waiting`, `watching`, `full`, `countdown`.
  - Các file `OptB-*.dc.html`.
  - Quyết định `docs/decisions/2026-11-04-group-lobby-refine.md`.
- Dùng lại spec web `outputs/group-lobby-2026-11-04/HANDOFF.md` phần B (màu, chữ, thành phần, chuyển động, hàm `groupLobbyView`), C1–C3, C5, C6 và câu chữ phần H. **Bỏ** phần C4, D, E, F, G vì đó là phần riêng của web.
- Dùng chung logic `src/engine/groupLobby.ts` với web; chỉ phần giao diện là native.
- Yêu cầu chính:
  - Mới tạo phòng: giữ vé mời to.
  - Có người: thẻ mời riêng, luôn hiện, nằm trên danh sách, nút chính "Sao chép link mời". Ẩn thẻ khi đủ 8 người.
  - Ô người chơi nhỏ 2 cột.
  - Không có dải vàng cà khịa.
  - Không tràn chữ ở iPhone SE / 375 pt.
- Link mời trên app: sao chép bằng clipboard native. Nếu có nút Gửi thì dùng share sheet native.
- Không đổi luật `g3`, server, màn chơi, màn kết quả.

**Sau đó:**
- Chạy lại toàn bộ test như lần trước, cộng các suite mới của `a236f21`. Chạy TypeScript, export iOS/Android.
- Build lại iOS 1.0.1 và Android 1.0.1, tăng build number nếu cần. Cài lên Android giả lập, và lên iPhone/iPad nếu đang cắm và mở khóa.
- Chụp ảnh phòng chờ app cho từng trạng thái, VI và EN, cỡ iPhone nhỏ và iPad.
- Thêm vào checklist máy thật: Đua nhóm với 2 máy (1 app + 1 web), sao chép link, đủ 8 người.
- Cập nhật `CURRENT.md` và báo cáo app 1.0.1.

Ràng buộc: không push main, không upload TestFlight/Google Play, không deploy web. Mỗi việc đó tôi ra lệnh riêng. Giữ file của chat khác.

Câu hỏi lần trước bạn chưa trả lời: nếu bật link `?vs=` (AASA) trên web trước khi 1.0.1 lên App Store, người dùng bản 1.0.0 bấm link mời 1v1 có bị lỗi không?

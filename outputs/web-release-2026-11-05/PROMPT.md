# Prompt Codex — đợt web 05/11: AASA `?vs=` + chính sách quyền riêng tư + khảo sát quay lại 1 lần/ngày

Claude soạn 05/11/2026, gộp 2 việc Huy đã chốt vào một lần deploy web:
- AASA `?vs=` và chính sách: Huy cho phép trong chat 05/11, vì app 1.0.0 chỉ Huy dùng.
- Khảo sát quay lại 1 lần/ngày: [quyết định](../../docs/decisions/2026-11-04-return-survey-once-per-day.md). Prompt cũ (chỉ staging) ở [return-survey-daily PROMPT](../return-survey-daily-2026-11-04/PROMPT.md); prompt này thay prompt cũ.

Copy nguyên khối dưới đây.

---

Đợt deploy web gồm 2 việc. Tôi cho phép lên **production** sau khi staging đạt.

**Đọc trước:**
- `AGENTS.md`, `CURRENT.md`, `docs/engineering/source-map.md`, `docs/engineering/releases.md`.
- `docs/decisions/2026-11-04-return-survey-once-per-day.md` (rule việc B, nguồn chính).
- `docs/decisions/2026-11-04-result-prompt-budget.md` (rule G1/G2, giữ nguyên).
- `outputs/return-survey-daily-2026-11-04/PROMPT.md` (chi tiết kỹ thuật và ca test việc B).

**Nền code:** fetch, lấy `origin/main` mới nhất. Lúc soạn là `e2948e2`, đã gồm `a236f21` và `fd623f4`. Tạo nhánh `codex/web-release-20261105` trong checkout mới dưới `work/`. Giữ checkout và file của chat khác.

## Việc A — Link mời 1v1 mở thẳng app + chính sách quyền riêng tư

Lý do: app 1.0.0 chỉ mình tôi dùng, nên bật link 1v1 mở thẳng app bây giờ không ảnh hưởng ai. Tôi cần thử mục này khi thử app 1.0.1.

1. Lấy thay đổi AASA từ `70a9c8a` và allowlist backend `57fcdc8`. Lấy chính sách VI/EN từ `f370573`.
2. AASA chỉ **thêm** `?vs=`. Giữ nguyên:
   - Các link đang có: `?group=`, `?c=`, `?mode=sprint`, `#reset=`, `/r/*`.
   - Dòng loại trừ `no_universal_links`.
3. Chính sách `public/privacy.html` và `privacy.en.html`:
   - Thêm mục "Phân tích sử dụng".
   - Câu cách tắt đúng như đã chốt: "Trong ứng dụng Nhẩm Nhanh trên iPhone, iPad và Android, bạn có thể tắt tại Tài khoản → Quyền riêng tư → Phân tích dữ liệu sử dụng." Bản EN: "In the Nhẩm Nhanh app on iPhone, iPad and Android, you can turn this off in Account → Privacy → Usage analytics."
   - Giữ các đoạn web đã thêm trước đó, như số điện thoại khôi phục.
   - Web không thêm công tắc.
4. **Chỉ kiểm, không sửa trong đợt này:** file Android `/.well-known/assetlinks.json` cùng intent filter của app Android 1.0.1. Link mời 1v1 và Đua nhóm có mở thẳng app Android không? Báo tôi kết quả và đề xuất.

## Việc B — Khảo sát quay lại tối đa 1 lần/ngày (giờ VN)

Làm đúng phần "Việc cần làm" và "Kiểm thử" trong `outputs/return-survey-daily-2026-11-04/PROMPT.md`. Tóm tắt:
- **Server:** không mời nếu visitor hoặc tài khoản đã có lượt **đã hiện thật** (`seen`) trong cùng ngày VN.
  - Trả `suppressReason:'seen_today'`. Client nhận lý do mới và đo được.
  - Giữ nguyên mọi điều kiện cũ và G1/G2. Không đổi schema, không sửa dữ liệu cũ.
- **Test:** sửa ca "cùng ngày phải hỏi lại". Thêm các ca a–g ghi trong prompt đó, gồm tài khoản 2 thiết bị và ván qua nửa đêm.
- Cập nhật `CLAUDE.md` mục "Khảo sát quay lại".

## Quy trình phát hành

1. **Test local:**
   - Toàn bộ suite như các đợt trước, cộng `test:return-survey`, `test:survey`, `test:research`.
   - TypeScript app/server, export web.
   - Suite nào lỗi thì ghi rõ có trùng lỗi cũ không.
2. **Staging trước**, theo quy trình hiện hành. Không merge staging vào main. Kiểm:
   - AASA staging có `?vs=` cùng đủ link cũ. Trả `application/json`, không redirect.
   - Hai trang chính sách đúng câu chữ.
   - Khảo sát:
     - Chơi 1 ván → popup hiện → Bỏ qua → mở tab mới chơi tiếp → **không** hiện.
     - Đổi ngày bằng test server (không chỉnh giờ máy) → hôm sau hiện lại.
   - Đua nhóm/1v1 tạo phòng và vào bằng link vẫn chạy. Đăng nhập chuyển Safari vẫn giữ.
3. **Staging đạt thì lên production:**
   - Push main, Vercel + Railway.
   - Sao lưu như quy trình. Theo dõi health 15 phút.
4. **Sau production:**
   - AASA tại `https://nham-nhanh.vercel.app/.well-known/apple-app-site-association` có `?vs=`.
   - Apple CDN `https://app-site-association.cdn-apple.com/a/v1/nham-nhanh.vercel.app`: ghi giờ kiểm. Chưa cập nhật thì kiểm lại sau và báo tôi khi đã có.
   - Trang chính sách live đúng câu chữ.
   - Kiểm nhanh khảo sát, Đua nhóm, 1v1, đăng nhập trên production. Không tạo dữ liệu thử bừa trên production; dùng tài khoản test như các đợt trước.

**Không làm:**
- Không upload TestFlight/Google Play, không gửi App Review.
- Không sửa app 1.0.1. Việc ghép web mới vào app để lần 1.0.2.
- Không đổi gì ngoài 2 việc trên.

**Báo lại tôi bằng lời dễ hiểu:**
1. Đã lên production chưa, commit nào, giờ VN.
2. AASA web và Apple CDN đã có `?vs=` chưa.
3. Kết quả kiểm Android (link mời có mở app Android không).
4. Khảo sát: test và QA staging/production ra sao.
5. **Hướng dẫn tôi thử link 1v1 từng bước** trên iPhone/iPad cài app 1.0.1: có cần xóa app rồi cài lại không, gửi link qua đâu, bấm thế nào, đúng thì trông ra sao.

Ghi `outputs/web-release-2026-11-05/STATUS.md`. Cập nhật `CURRENT.md`, `docs/engineering/releases.md` và trạng thái hai quyết định liên quan.

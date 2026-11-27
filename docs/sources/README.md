# Nguồn, độ phủ và thứ tự ưu tiên

Lần gom: 22/10/2026. [MANIFEST](../../sources/MANIFEST.json) lưu provenance/hash của 113 snapshot; [file-inventory.json](file-inventory.json) có 1.276 đường dẫn; [threads.json](threads.json) có 34 chat.

## Phân lớp nguồn

| Nguồn | Vai trò |
| --- | --- |
| Yêu cầu/decision mới nhất của Huy, đúng phạm vi | Quyết định sản phẩm/ủy quyền hiện tại |
| docs hiện hành trong hub | Tóm tắt, dẫn nguồn, đánh dấu trạng thái và phần còn mở |
| game/ ở commit xác định | Hành vi đã implement trên nhánh đó |
| Release evidence/dashboard được kiểm tra | Bằng chứng một commit/binary thực sự đang chạy |
| sources/ | Bản đóng băng của tài liệu/thiết kế để truy vết |
| Chat và file cũ trong inventory | Khôi phục lý do/lịch sử; không tự là rule mới nhất |

Khi spec mới và code cũ khác nhau, ghi đó là khoảng cách thiết kế/triển khai; không tự chọn một bên rồi gọi mọi thứ đã đồng bộ. Khi đoạn chat là lời đề xuất của trợ lý, không nâng thành quyết định Huy.

## Snapshot đã giữ

- practice-approved/: bộ bàn giao ngày 22/10 gồm quyết định, free practice, spec, UI .fig/ảnh/flow, fixture và benchmark aggregate; bỏ repo-reference vì có code GitHub riêng.
- mechanics/: bản bàn giao nền cho phần cơ chế tiếp theo.
- staging/: runbook và trạng thái triển khai cuối.
- native/: bốn tài liệu trích từ origin/codex/native-parity tại 64610c8.
- effects/: spec/ảnh Classic và Nghiêng Đầu.

Snapshot giữ nguyên nội dung/link nguồn cũ; một số link lịch sử nằm ngoài gói. Dùng manifest để truy ngược nguồn, không coi link cũ là lỗi của rule hiện hành. Khi cần sửa tài liệu làm việc, sửa docs hiện hành và thêm snapshot mới có ngày nếu cần.

## Độ phủ thực tế

Đã liệt kê tối đa 50 chat gần nhất không pinned cùng toàn bộ pinned, kiểm tra archive local (1 chat không liên quan), chọn 34 chat liên quan. Đã đọc 1–3 lượt gần nhất của 33 chat nguồn và tài liệu bàn giao liên quan; chat hiện tại là nguồn thứ 34. Chưa paginate hết các chat dài, chưa kiểm kê toàn bộ archive ChatGPT hoặc mọi file trong iCloud/Drive.

File inventory quét các outputs và Markdown/handoff của chat đã biết trong Documents/Codex, cộng file Downloads có tên Nhẩm Nhanh. Loại dependencies, .git và build caches. 1.276 là số file được chỉ mục, không phải số file được đọc/nội dung đã duyệt.

Google Sheets, Figma cloud, Railway và App Store trạng thái được dẫn từ báo cáo nguồn khi không kiểm tra trực tiếp. Mọi số liệu/hạ tầng có thể thay đổi phải được xác minh mới khi bắt đầu công việc phụ thuộc nó.

Không đưa raw database, private contact/interview records, credential, cookie hoặc khóa Apple vào gói. Inventory chỉ giữ đường dẫn các nguồn đó. Clone game chứa lịch sử code; không có credential local từ checkout trước.

## Mâu thuẫn đã xử lý

1. README luật cũ vs modes.ts/tài liệu t4: dùng code đúng commit + chuyên đề.
2. Practice-v7 đã deploy vs policy mới: ghi riêng main và staging/spec mới.
3. P2 v3.x vs v4.0: bộ START-HERE chọn bản hiện hành không có hậu tố v3.
4. M từ bài kiểm tra vs M đã có từ log gợi ý: quyết định mới dùng M từ log hợp lệ.
5. C8 mixed chung 12 hoặc chia đều vs 8/7 và 1–2–1–4: giữ quyết định mới.
6. B thô vs T hiển thị/chấm: lưu riêng B/T, mean gốc so T thực thi đã khóa.
7. Native doc build cũ vs chat build 17: nguồn release mới ưu tiên cho trạng thái binary, snapshot cũ giữ lịch sử.
8. Railway auth lỗi vs đã khôi phục rồi outage deploy: dùng mục cập nhật cuối của STATUS.
9. Số thiết bị/cờ test khác nhau giữa báo cáo: chưa hợp nhất; cần cùng snapshot/schema/mẫu số.

### Claude practice v2 return / tích hợp staging 26/10

Nguồn trả về bất biến: `outputs/practice-claude-return-2026-10-26/nham-nhanh-claude-return-v2/RETURN-REPORT.md`, đọc mục “Tóm tắt bàn giao cho Codex”; ZIP SHA256 bfc8f20f…186170. Yêu cầu Huy hiện tại cho phép staging, giữ content/pass/12 pending null và bắt buộc selector/completion/audio/motion thật ưu tiên hơn các câu lệnh trong handoff. [Quyết định/phạm vi](../decisions/2026-10-26-practice-claude-v2-staging.md); [bằng chứng release](../../outputs/practice-claude-staging-2026-10-26/release.md), commit e0062e7, Railway SUCCESS/HTTPS 14:01:34 VN. Phone QA của Huy là prototype; không suy thành QA máy thật tích hợp. Không sửa snapshot.

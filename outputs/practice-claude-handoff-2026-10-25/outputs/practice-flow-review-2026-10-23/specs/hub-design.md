# Thiết kế và tài sản hình ảnh

Mốc tham chiếu: 22/10/2026.

Figma nguồn đã được dẫn trong chat UI:
https://www.figma.com/design/gOYhpJe7smO4AX73qEY835/

Bản flow hiện hành đã được đóng gói tại [nham-free-practice-shared-flow.html](../../sources/practice-approved/ui/nham-free-practice-shared-flow.html), đi cùng thư mục renders. File .fig editable và contract/fixture nằm cùng ui/. Trang review sử dụng ảnh trạng thái và hit area, không phải ứng dụng runtime.

Chat UI báo đã kiểm tra 74 trạng thái desktop/mobile và 254 liên kết; các con số đó là bằng chứng lịch sử từ lượt UI, migration chỉ kiểm tra bản sao/link tài sản, không lặp lại UX audit.

Giữ SF Pro, navy/vàng ấm, nền ô ly nhạt, component và tỷ lệ bảng phép tính/numpad đã duyệt. Một flow chung + nội dung/config, không xây 29 bộ màn riêng. Desktop/mobile cần responsive ở cả kích thước giữa, safe area và viewport thấp.

Figma từng báo chưa đồng bộ. Snapshot .fig cục bộ giúp truy vết mốc đã bàn giao; chưa xác nhận cloud đang mới nhất. Khi sửa Figma phải áp dụng skill Figma phù hợp và đối chiếu node hiện hành.

Các bản mascot trước có phản hồi không hài lòng; không tự coi ảnh cuối cùng là mascot đã duyệt. Tìm ảnh gốc trong file-inventory và chat **Tạo avatar mascot tính toán**.

TikTok Classic/Nghiêng Đầu có spec/ảnh trong sources/effects/. Nó là sản phẩm/phễu riêng với web; triển khai Effect House cần tra project thực và chat phụ trách.

Bổ sung từ phản hồi Huy ngày23/10 trong chat staging: bảng thử nghiệm gửi Huy phải dùng tên dạng toán/chặng đầy đủ và ví dụ phù hợp, không dùng mã P2/M6/S3 hoặc M/T làm chữ giải thích. Thông tin kỹ thuật/phương pháp đối chiếu để trong mục xem thêm, vẫn viết bằng ngôn ngữ dễ hiểu. Bản sửa đã deploy ở staging `cdb1861`; không đổi thiết kế hay tỷ lệ component chơi.

Phản hồi23/10 ảnh14:51: Huy yêu cầu staging là trải nghiệm user bình thường; chọn hồ sơ để giả lập, không thay hub bằng bảng đối chiếu. Tự luyện giữ cấu trúc path chung, chỉ tự chọn điểm đầu. Bản49a56f7 dùng lại thẻ/chuẩn bị/nav và tông đã duyệt; path/step hiển thị xuyên lượt, tools/expected thu gọn. Snapshot desktop setup/learn-prep/S4-play đã đối chiếu, không redesign29 màn. Browser use bị Work settings tắt nên chưa visual nghiệm thu sau sửa. Nguồn và giới hạn ở outputs/staging-flow-2026-10-23/review.md.

Đính chính sau phản hồi UI tiếp theo của Huy23/10: a0d2db2 chưa khớp UI đã chốt; việc dùng lại component/tông màu không xác nhận bố cục đã đúng. Guided hub cần bám `nham-comments-32-41-renders/desktop-02.png`, guided teaching `desktop-04.png`, path dialog `desktop-22.png`; free prep bám `nham-free-practice-renders/desktop-P2-learn-prep.png` và ảnh mobile tương ứng. Các thư mục gốc nằm tại `/Users/danghuy/Documents/Codex/2026-10-22/em/outputs/`. Không sửa screenshot/snapshot thành spec mới. Báo cáo `game-staging/design-qa.md` hiện blocked vì không chụp được implementation qua browser đang bị tắt; chưa có bản sửa UI mới để nghiệm thu.

Huy vừa chỉ định trực tiếp chat **Continue sprint practice UI design** (`01a15fbb-8c25-7d33-bd72-3a66e764a094`) là nguồn UI đã chốt. Đã đọc chat bằng `read_thread`: bản refine cuối ở turn `01a16332-7d12-73e2-ac0a-64508459a730`, bàn giao ở `01a16336-d9db-7e33-8ceb-26c2e15bc55f`. Dùng `.fig` refined đầy đủ + shared-flow review + inventory 74 trạng thái trong zip; bộ comments32–41 bổ sung guided, không ghi đè free mới. Tiêu đề Huy chọn chính xác là **“Luyện tập đê”**, không phải “Luyện tập để”. Giữ một flow chung, tỷ lệ phép tính/đáp án và phím tắt web hiện hành. Các con số 12/11 trong thiết kế lịch sử vẫn nhường quyết định 8/7 mới hơn của Huy.

Vòng sửa UI23/10 sau khi browser hoạt động lại: có ảnh runtime local và ảnh so sánh ghép trong outputs/staging-ui-2026-10-23/. Figma MCP context của117:37687,117:35337,61:1262 xác nhận đúng nguồn bàn giao; tool Figma sau đó chạm giới hạn Starter. Local đã khôi phục các bố cục chủ chốt; hướng dẫn từng bước dùng lại bảng phép tính/keypad, trợ giúp thường hiện lời giải của câu hiện tại, không lộ lời giải trước probe. Timeline dùng branch metadata từ engine; picker tự do vẫn mở đầy đủ chặng. **Chưa nghiệm thu/đưa lên staging**: CUA lại trả disabled giữa lượt, chưa chụp được các sửa cuối. design-qa.md vẫn blocked; không coi ảnh trung gian hoặc kiểm thử logic là pass visual. Không cần Huy gửi lại nguồn UI.

Bản UI đã publish lên staging theo yêu cầu Huy xem trước: bc4405d, Railway SUCCESS16:12:34 VN23/10. Exact bundle và4 path thực tế kiểm tra qua16:13:45; không coi các check này là visual pass. Giữ danh sách việc cần đối chiếu trong game-staging/design-qa.md. Đường dẫn release: outputs/staging-ui-2026-10-23/release.md.

# Cách tiếp tục trên Claude web

1. Tạo Claude Project trong tài khoản mới.
2. Dán `PROJECT-INSTRUCTIONS.txt` vào phần Project instructions.
3. Giải nén gói bàn giao, tải `HANDOFF.txt` và `CLAUDE-CHATS-UPDATE.txt` vào Project Files.
4. Thêm `IMPLEMENTATION-2026-11-27.txt`, checklist và các tài liệu chuyên đề cần cho việc bạn chọn. Mỗi file `.txt`/HTML đều dùng làm tài liệu tham khảo.
5. Gửi Claude: “Đọc HANDOFF.txt và CLAUDE-CHATS-UPDATE.txt trước. iOS 1.0.3 đã code; phân biệt app commit 63ca156 với TestFlight 45 từ ce6e632. Tiếp tục đúng việc đang chờ, không tự push/deploy.”

**Code source:** `outputs/claude-web-handoff-2026-11-27-app-code.zip` là snapshot ở commit `63ca156`, chỉ để tải về/lưu hoặc dùng ở môi trường local. Không tải ZIP đó lên Project Files: Claude ghi giới hạn **30 MB mỗi file** cho Project, ZIP không nằm trong danh sách loại file được hỗ trợ; source ZIP này khoảng 35,5 MB. [Giới hạn và loại file](https://support.claude.com/en/articles/8241126-upload-files-to-claude)

Để Claude web đọc code qua GitHub, dùng Project Files → **GitHub** và chọn repo/file. Branch app hiện còn local, chưa có tracking remote; muốn Claude Code web sửa repo thì cần publish đúng branch riêng trước, không dùng `main`. Claude GitHub integration có thể đưa nội dung repo vào Project knowledge và sync lại. [GitHub integration](https://support.claude.com/en/articles/10167454-use-the-github-integration)

Nếu Claude Desktop sau này đăng nhập cùng tài khoản mới, mở Project này để tiếp tục. Gói không đồng bộ tự động và không chuyển nguyên lịch sử chat.

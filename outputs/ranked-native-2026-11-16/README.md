# Đấu hạng cho app native — 16/11/2026

Claude làm thẳng theo lệnh Huy ("Em code trực tiếp"), vì Codex hết credit. **Mới có code trên máy (local), chưa push, chưa build, chưa TestFlight/App Review.**

## Nguồn

- Nhánh `claude/ranked-native-20261116`, worktree `work/ranked-native-20261116`, nền app `e242378` (bản app 1.0.1).
- `node_modules` là symlink sang `work/hoc-hanh-app-20261116` (cùng lockfile), không commit.

| Commit | Nội dung |
|---|---|
| `c75ffbb` | Ghép phần chạy trên app của Đấu hạng web (`805c102..d8dd747` trên `claude/ranked-game-width-source-20261116`): Glicko-2, 7 rổ đề `vs6-pool`, mạng (`ranked_queue/found/end`), màn sảnh/kết quả/lịch sử/bảng/các bậc, 154 chuỗi EN mới. **Không** ghép server (app gọi backend đã deploy). Giữ nguyên Menu/Lobby/VersusFlow/DesktopMenu của app. |
| `c2a0f52` | Thanh tab 4 ô **Chơi · Đấu hạng · Cùng bạn · Ngôi đền** ([quyết định](../../docs/decisions/2026-11-16-app-ranked-tab.md)). Tab Đấu hạng mở thẳng sảnh, không nút quay lại, thanh tab nền tối. Ẩn thanh tab khi tìm trận, đấu, xem kết quả. Chừa tai thỏ, status bar sáng, Back Android (đang đấu → hỏi rời trận, đang tìm → hủy, trang phụ → sảnh). "Luyện →" mở Luyện tập rồi quay lại tab Đấu hạng. |
| `7f665e5` | Sửa sau khi chạy thử: bàn phím che ô tên + nút Tìm trận → dùng `KeyboardScroll` của app, chạm ra ngoài/kéo để đóng, phím Enter là Tìm. Sau khi rời trận, tải lại sảnh lần nữa sau 1,5 giây vì máy chủ lưu trận thua chậm hơn lần tải đầu. |

## Kiểm thử

- TypeScript app: qua.
- `scripts/test-all.py` (cổng riêng 39487): 182/191 lần đầu, máy đang tải nặng (máy giả lập + phiên khác). Chạy lại 9 bài lỗi: 6 qua. 3 bài còn lỗi (`training-net` thiếu `dist`, `training-library-v2-net` 503, `practice-input-crash` thiếu `jsdom`) **lỗi y hệt trên bản gốc `e242378`** cùng máy, nên không do thay đổi này.
- Chạy thử trên **iPhone 17 giả lập (iOS 27), Expo Go SDK 57, nối backend staging** `wss://nham-practice-web-staging.up.railway.app`:
  - Thanh 4 tab hiện đúng; tab Đấu hạng nền tối, sảnh tải hồ sơ từ staging (1500 điểm tạm tính, 0/3 xếp lớp).
  - Tìm trận: thanh tab ẩn, có "← Sảnh"; gặp Máy "Ngọc Vân" sau ~15 giây.
  - Trong trận: trả lời đúng 1 câu, server chấp nhận (đề app khớp đề server). Bỏ cuộc → hộp "Rời trận sẽ tính thua" → về sảnh; sau khi tải lại: 1/3 xếp lớp, 1337 điểm.
  - Trang Các bậc, tab Cùng bạn (không đổi), bàn phím sau khi sửa.
  - Khách QA tên "QA…" trên staging đã tạo 1 trận với Máy; cần loại khi phân tích staging.

Ảnh: [tab Chơi](images/1-tab-choi.jpg) · [sảnh](images/2-sanh-dau-hang.jpg) · [đang tìm](images/3-dang-tim-tran.jpg) · [trong trận](images/4-trong-tran.jpg) · [bàn phím](images/5-ban-phim.jpg) · [sau trận](images/6-sau-tran.jpg) · [các bậc](images/7-cac-bac.jpg) · [Cùng bạn](images/8-cung-ban.jpg)

## Chưa làm / giới hạn

- **Chưa chơi trọn một trận thắng/thua tới 20 câu** trên app: chưa xem màn kết quả có đóng dấu, màn lên lớp, âm thanh, rung. Chưa thử Thách lại, Lịch sử, Ngôi đền trong Đấu hạng, nút Luyện.
- Chưa thử Android, iPad, máy thật, font lớn, giảm chuyển động.
- "Luyện →" trên app chỉ mở Luyện tập chung, chưa nhảy đúng dạng câu như web (Luyện tập app là WebView riêng).
- Có hai nút quay lại ở trang Các bậc/Lịch sử ("← Sảnh" trên đầu và "← Sảnh Đấu hạng" trong nội dung, cái sau có sẵn từ web).
- Bản sửa tải lại sau khi bỏ cuộc cũng nên đưa sang web (nhánh web chưa có).
- **Phụ thuộc phát hành:** app chỉ ra được sau khi server Đấu hạng lên production (Máy còn chưa cân bằng, xem [bàn giao 1.1](../ranked-versus-update-2026-11-16/README.md)).
- Gộp vào bản 1.0.2 cùng Học Hành app (`claude/hoc-hanh-app-20261116`): cả hai sửa `App.tsx`, `layout.tsx`, `engagement.ts`, `en.json` ở các chỗ khác nhau, giữ cả hai phía. Học Hành không đụng thanh tab.

## Chạy lại thử

```bash
cd work/ranked-native-20261116
EXPO_PUBLIC_SERVER_URL=wss://nham-practice-web-staging.up.railway.app EXPO_PUBLIC_SITE_URL=https://staging.nhamnhanh.com npx expo start --go --port 8097
```

Mở `exp://127.0.0.1:8097` trong Expo Go trên máy giả lập. Máy giả lập riêng "DH iPhone 17" (2,6 GB); xoá khi không dùng.

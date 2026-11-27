# Mac audio settings — production release 27/10/2026

Huy đã yêu cầu rõ “push lên đi” sau bản sửa local được kiểm thử. Fetch main mới vẫn `a99651e`; push fast-forward `a99651e..0d22fd9` lên main thành công. Không force push, không ghép staging/native hoặc chỉnh checkout người khác.

- Source/release `0d22fd988e424eff715362106fb575552ef8a0f1`, branch `codex/mac-audio-settings-20261027`, checkout `work/mac-audio-settings-20261027` sạch.
- Vercel deployment `4JDETX1d9Bwk62A8WLm5SMChAHNE` success **15:54:09 VN**.
- Railway deployment `b3aaa48b-04a3-4ecb-936b-c0aed955428d` success **15:54:12 VN** theo GitHub commit statuses.
- Live QA **15:54:42 VN**: public web đã dùng `index-9b6efbb7ea48ad57ff57cc6f94bd32a3.js`, SHA256 `646d0c16d37d287e58f8146778f5588d4e853572f2cccd36414bf8911d699af4`, khớp byte build production `--clear` với SERVER_URL production + TRAINING_LIBRARY_ENABLED=1.
- Backend `/health`: ok, environment production, storageReady; database ready/writable/error null, versus vs6/experiment null.
- Kiểm tra ngay lúc chuyển deploy 15:54:14 còn bundle cũ và health502; lần đọc sau xác nhận bundle mới và health200. Không redeploy thêm.
- [Bằng chứng máy](live-verify.json), [script chỉ đọc](verify-release.py). Không tạo ván/phòng/account hay thay dữ liệu để live QA trong lượt phát hành.

Giữ 8/8 suite, TS hai phía, production export và Safari local ở [bàn giao](README.md). Live QA chỉ xác minh release/byte/health; chưa nghe/ghi âm loa Mac trên bản online, không chứng nhận iPhone. Vấn đề silent mode iPhone chưa thay đổi.

Người chơi đang mở tab cũ cần tải lại trang để nhận client mới. Không phát hành iOS binary hoặc staging. Các docs nằm trong commit source ghi “local/chưa deploy” là trạng thái khi tạo commit, được bằng chứng release này thay thế.

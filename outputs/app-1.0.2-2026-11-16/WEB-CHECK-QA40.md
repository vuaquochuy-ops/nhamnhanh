# Web có cùng lỗi QA TestFlight 40 không? (18/11/2026)

Chỉ đọc/kiểm tra — **chưa sửa, chưa push, chưa deploy**. Chờ Huy chọn mục sửa.

- Code web so: production `gh/main` `1fd0184`, staging `gh/codex/practice-staging-20261022` `5fdda49` (fetch 18/11). Các file liên quan ở hai nhánh giống nhau (chỉ khác chữ tiếng Anh) → kết quả dưới đây đúng cho **cả production lẫn staging**.
- Bản sửa app: nhánh `claude/app-1.0.2-20261116` (worktree `work/app-1.0.2-20261116`). Lưu ý: app tự giới hạn phần lớn bản sửa chỉ cho app (`Platform.OS!=='web'`), nên web chưa nhận gì.
- Trình duyệt: staging `staging.nhamnhanh.com`, tài khoản QA staging, Chrome mô phỏng khổ 393×852, 375×667, 1024×768. Chưa thử máy thật.

| # | Mục | Web có lỗi? | Bằng chứng | Đề xuất sửa |
|---|---|---|---|---|
| 1 | Leo Tháp hết giờ kêu đập 2 lần | **Có** (theo code) | Web đã có lớp NGU rơi (`src/screens/towerNgu.tsx`, port `022f9be`, gắn ở `GameScreen.tsx:78`, `DesktopGame.tsx:51`), lớp này tự phát `smash` lúc chạm (`src/group/GroupTimeoutSmash.tsx:22`). Nhưng `src/engine/useGame.ts:208` vẫn gọi `failureFeedback(prevCombo, reason)` không có `deferImpact` → phát `smash` ngay (`src/audio/feedback.ts:25`). Y hệt app trước `8ae4695`. Không đo được tiếng trong trình duyệt (bộ đếm âm chỉ bắt được nhạc nền). | Lấy nguyên `8ae4695` (3 dòng `useGame.ts`): `deferImpact: reason==='timeout' && !dead && !isOff('fx')`. Cùng cách Đua nhóm (`useGroup.ts:83`). |
| 2 | Học Hành bấm Chơi kẹt "Đang lấy đề…" | **Có cùng code**; staging chạy nhanh | `src/hocHanh/client.ts:70` một lần POST, hết hạn 15 s (`src/account/api.ts`), không thử lại; lỗi là dòng đỏ trên cùng (`Screen.tsx:72`), bấm đôi chặn bằng state `busy`. Staging đo trong trình duyệt: POST `hoc-hanh` 220–335 ms (5 lần). Chưa đọc log/tốc độ production (không tạo vé thật trên production, không dùng ADMIN_TOKEN). | Lấy `16768c2` (6 s + hỏi lại 1 lần khi mạng treo/đứt; lỗi trong thẻ màn cạnh nút Chơi; chặn bấm đôi bằng ref). Phần này không chỉ riêng app, hợp với web trên 4G yếu. |
| 3 | Phép tính Học Hành nhỏ hơn chế độ thường | **Không** | Web điện thoại: Học Hành 64px (`Play.tsx:28`, trần 64) = Nước Rút 64px (`questionTypography.ts`, trần 64) — đo cùng khổ 375×667 và 393×852. Máy tính: Học Hành (`PlayDesktop.tsx`) và chơi đơn (`DesktopGame.tsx:144`) cùng `questionScale(true,roomy)`. Trần 72/96 chỉ có ở app. | Không cần sửa. |
| 4 | Phép tính Đấu hạng nhỏ | **Không** (theo code) | Web: Đấu hạng (`LegacyVersusGameView.tsx:85`) và chơi đơn cùng `questionFontSize` trần 64 (điện thoại) / `questionScale` (máy tính). `nativeArena` chỉ để lên 72/96 trên app. Chưa chụp trận thật (cần 2 tài khoản ghép trận). | Không cần sửa. |
| 5 | Trận Đấu hạng không có nền ô ly | **Có trên điện thoại** (theo code) | `src/screens/ranked/RankedFlow.tsx:160-161` trận render `SafeAreaView` không `GridPaper`; `App.tsx` không vẽ lưới chung cho điện thoại (chỉ `DesktopShell` máy tính có). 1v1 bạn bè có (`VersusFlow.tsx:158`). → web điện thoại trong trận chỉ thấy nền trơn `#DCE4EE`. Máy tính không bị (khung trang có lưới). Chưa chụp trận thật. | Lấy `56744e1` (bọc `View` nền giấy + `<GridPaper/>`; dòng `StatusBar` chỉ app). |
| 6 | Nút "Bỏ qua" Học Hành bị bàn phím che | **Có ở máy nhỏ** | 393×852: thấy đủ ([ảnh](screens/web-qa40-hoc-hanh-393x852.jpg)). 375×667 (iPhone SE/8), tải lại trang rồi vào màn: Bỏ qua 360–392px, phím "7" bắt đầu 379px → **che 13/32px (~40%)** ([ảnh](screens/web-qa40-hoc-hanh-bo-qua-375x667.jpg)). Nước Rút cùng khổ cũng lấn 9px ([ảnh](screens/web-qa40-nuoc-rut-375x667.jpg)) → lỗi chung của khung câu trên màn thấp, Học Hành nặng hơn. | Web không dùng nguyên `6ad8955` (đó là bản app: dời Bỏ qua xuống hàng điều khiển trên bàn phím). Đề xuất: làm giống app cho Học Hành web điện thoại (bỏ điều kiện `NATIVE`), hoặc nhẹ hơn: thêm khoảng dưới cho nút Bỏ qua trong khung câu khi màn thấp. Cần chọn cách. |
| 7 | iPad/1024 ngang: cột trái Học Hành dính mép | **Không** | 1024×768: cột trái cách mép 32px ([ảnh](screens/web-qa40-hoc-hanh-1024x768.jpg)); web có lề từ khung trang. Bản sửa app `1444702` cũng tự loại web (`!WEB`). | Không cần sửa. |

## Ảnh hưởng
- Mục 1, 2, 5, 6: có trên **production và staging** (cùng code). Mục 3, 4, 7: web không bị.
- Khi Huy duyệt: làm trên worktree/nhánh web riêng từ `gh/main`, lên staging trước, production gom vào lượt một lần/ngày (theo `docs/engineering/releases.md`).

## Dữ liệu tạo ra khi kiểm tra
Chỉ trên staging, tài khoản QA staging "QA Domain 1107": 2 vé Học Hành màn 2 (bỏ dở), 1 ván Nước Rút và 1 ván Leo Tháp bỏ dở. Không chạm production.

## Đã sửa (Huy 18/11: "Chỉ 1, 2, 5") — staging, chưa production
- Production (chờ lệnh, chưa push): nhánh `claude/web-qa40-20261118` `c64e529` trên main `1fd0184`, checkout `work/web-qa40-20261118`.
- Staging: `3ed5660` (FF từ `5fdda49`, push 02:47:20 VN, bundle index `82a5ded9` lên 02:48:20, health ready+writable). Checkout `work/web-qa40-staging-20261118`. Câu tiếng Anh mới vào `src/i18n/messages/imported.json` (staging dùng hệ dịch khác main).
- Nội dung: 1) `useGame.ts` hoãn tiếng đập cho NGU rơi (app `8ae4695`); 2) Học Hành xin đề 6 s + tự hỏi lại 1 lần, lỗi trong thẻ màn, chặn bấm đôi (app `16768c2`); 5) Đấu hạng điện thoại có nền ô ly trong trận (app `56744e1`).
- Kiểm: TS 0 lỗi; 12 test client (feedback, tower-client, tower-screen-qa, group-feedback-client, versus-client, i18n, copy, i18n-ui, hoc-hanh, hoc-hanh-fit, hoc-hanh-i18n, + feel ở nhánh main) PASS cả hai nhánh. Chưa chạy full test-all.
- Staging trình duyệt 393×852: giả lập mạng treo → đúng 2 lần xin đề cách 6,0 s, bấm đôi không gửi thêm, lỗi hiện trong thẻ màn ([ảnh](screens/web-qa40-staging-xin-de-loi-the-man.jpg)); mạng bình thường vào chơi được.
- Chưa kiểm được bằng mắt/tai: tiếng Leo Tháp (bộ đếm âm thanh trình duyệt không bắt được hiệu ứng) và nền ô ly trong trận Đấu hạng (cần 2 tài khoản ghép trận) — Huy thử trên điện thoại staging giúp. Chưa máy thật.
- Mục 6 (Bỏ qua bị che ở 375×667): chưa sửa, Huy chưa chọn.

## Đấu hạng/1v1 điện thoại web: khung phép tính thoáng hơn (Huy duyệt mẫu 18/11) — staging, chưa production
- Mẫu đã duyệt: [Khung câu Đấu hạng](https://claude.ai/artifact/Tx3jAaDHNRHV8GknZFPZzC) (file `dau-hang-khung-cau-mau.html`).
- Staging `d1897dd` (FF `3ed5660→9f9bb15→d1897dd`, push 03:36:07 và 03:38:17 VN). Nhánh `claude/ranked-board-ui-20261118`, checkout `work/ranked-board-ui-20261118`. Chưa có bản cho main/production.
- Đổi (chỉ web điện thoại dọc; máy tính/app không đổi): bỏ hàng độ khó "Vừa ●●○○○" và dòng "Đã giải x/y câu · n câu phạt"; "+n phạt ■" cạnh tên, tên/số câu to hơn; "Bỏ qua · mất combo" 12px cao 32px (vùng chạm nới) cạnh ô đáp án; chừa 14px trên bàn phím. Giữ chữ Cấp, chữ phép tính 64px, bàn phím cỡ cũ.
- Kiểm: TS 0 lỗi; versus-client, versus-entry-client, versus-invite-client, duel-feedback, group-feedback-client, i18n, copy, i18n-ui, tower-screen-qa PASS. Trận Đấu hạng thật trên staging (tài khoản QA, có rời trận tính thua): [393×660](screens/dau-hang-khung-cau-393x660.jpg), [430×740](screens/dau-hang-khung-cau-430x740.jpg), [375×548](screens/dau-hang-khung-cau-375x548.jpg), [412×700](screens/dau-hang-khung-cau-412x700.jpg). Chữ 64px; ô đáp án cách bàn phím 14px; Bỏ qua không chạm bàn phím.
- Chưa: máy thật, trận 1v1 bạn bè (cùng màn, chưa chụp), đáp án 3 chữ số trên 375 (ước tính đủ chỗ).

### Bản 2: phép tính + ô đáp án theo tỷ lệ Nước Rút (Huy duyệt 18/11) — staging `1378616`, chưa production
- Đính chính: luật đấu máu (`vs7`/`CombatGame`) đã bỏ; server gán mọi phòng 1v1 bạn bè luật `vs6`, nên 1v1 bạn bè và Đấu hạng dùng chung màn `LegacyVersusGameView` — bản sửa áp cho cả hai. Chưa chụp được trận 1v1 thật (một trình duyệt chỉ đóng được một người chơi).
- Commit: `6d3bfc0` (cụm phép tính – ô đáp án cách 12px, ô 60px, đặt giữa vùng thanh tốc độ → bàn phím, phần dư chia đều), `1378616` (cỡ chữ theo đúng ngưỡng chơi đơn: Nước Rút đổi 48→64 khi màn cao khoảng 635px; trước đó Đấu hạng 48 ở 360×640 trong khi Nước Rút 64). Push 03:54:35 và 03:58:21 VN.
- Đo trận thật staging (phép tính · phép tính→đáp án · ô · đáp án→bàn phím). Nước Rút 393×660 làm chuẩn: 64 · 12 · 60 · 31.

| Khổ | Chữ | P→Đ | Ô | Đ→phím |
|---|---|---|---|---|
| 375×548 iPhone SE | 48 (Nước Rút 48) | 13 | 60 | 14 |
| 375×629 iPhone mini | 48 (Nước Rút 48) | 13 | 60 | 26 |
| 393×600 trong Messenger/Zalo | 48 (Nước Rút 48) | 13 | 60 | 14 |
| 360×640 Android nhỏ | 64 (Nước Rút 64) | 13 | 60 | 29 |
| 393×660 iPhone 13–16 | 64 | 13 | 60 | 29 |
| 412×700 Android | 64 | 13 | 60 | 29 |
| 430×740 iPhone Pro Max | 64 | 13 | 60 | 47 |
| 412×800 Android lớn | 64 | 13 | 60 | 77 |

- Ảnh: [393×660](screens/dau-hang-ban2-393x660.jpg), [360×640](screens/dau-hang-ban2-360x640.jpg), [375×548](screens/dau-hang-ban2-375x548.jpg) (chụp trước bản chỉnh cỡ chữ, cỡ ở khổ này không đổi), [430×740](screens/dau-hang-ban2-430x740.jpg), [412×800](screens/dau-hang-ban2-412x800.jpg).
- Kiểm: TS 0 lỗi; versus-client, versus-entry-client, versus-invite-client, duel-feedback, group-feedback-client, i18n-ui, tower-screen-qa PASS. Chưa máy thật, chưa trận 1v1 bạn bè thật.
- 18/11: Huy thử staging trên điện thoại — "Ok rồi" (chấp nhận Bản 2). Chưa có lệnh production.

## Production 18/11 04:16 VN — main `d262bd4`
Huy: "Lên production luôn đi". Gồm mục 1, 2, 5 và khung phép tính Bản 2. Kiểm sau phát hành: bundle live có code mới, health production ready+writable, `/api/me` 200, trang chủ không lỗi console. Chưa chơi ván production, chưa máy thật. Rollback trong `docs/engineering/releases.md`.

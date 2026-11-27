# Sửa 3 lỗi Pencil sau TestFlight 1.0.1 (34)

**Cập nhật06/11 02:43VN:** Huy đã cho phép EAS payload8aeb330 và TestFlight. Source này đã full native compile/ký và lên **1.0.1(35), VALID/IN_BETA_TESTING nội bộ**. [Bằng chứng](TESTFLIGHT.md). Phần dưới ghi QA source trước build; giới hạn full native compile đã được thay thế bằng cloud build thành công, QA rendering iPad/Pencil thật vẫn pending.

06/11/2026 02:24 VN — **Đã commit local `8aeb330`; chưa build binary hoặc phát hành.**

- Checkout `work/app-1.0.1-20261104`, nhánh `codex/ipad-ink-practice-en-20261106`.
- HEAD đầu lượt `510c40ae3e753aba357ebfccdc672c7d910cdbd3`, working tree sạch; HEAD cuối `8aeb3301de2ec3db293ae27e3b5b6e165954fa32`, working tree app sạch.
- TestFlight đang có1.0.1(34) từ510c40a, **chưa chứa sửa này**. Không merge/push/deploy web/backend, không EAS/build IPA/upload TestFlight/App Review trong lượt sửa.

## Điều tra và sửa

Huy báo khi thử build34: Write here sai vị trí, viết lại sau unreadable bị nuốt nét, về sau có nét đôi/thừa. Code510c40a xác nhận reset/gán drawing trong canvasViewDidBeginUsingTool, đồng thời reset gán writing=false dù bút còn đang chạm. Đây là vi phạm vòng đời stroke rõ trong code. Quan hệ với toàn bộ nét đôi/thừa là suy luận khớp mô tả/video của Huy; không có log PencilKit hoặc video mới được ghi trong lượt này, chưa khẳng định mọi nét thừa cùng nguyên nhân.

1. Hint Viết ở đây/Write here thành overlay riêng bên trong vùng viết, mờ45%, cách baseline8pt, pointerEvents none. Ẩn khi có nét/đang viết. Sau native xác nhận nền sạch hoặc đổi câu mới, hint hiện lại. Các status lỗi/đang nhận dạng/đã xoá nằm dưới nút tẩy; không dùng Write here làm status nữa.
2. Unreadable được xoá ngay trong native emit trên main thread, sau isCurrent và trước onRecognition(unreadable). Nét đầu lần thử sau không gọi reset. JS chỉ cập nhật trạng thái/hasInk, không gửi clearVersion sau unreadable.
3. Mọi gán canvas.drawing chỉ còn tại applyResetIfReady, có guard !writing. reset huỷ pending/tăng revision ngay nhưng không giả tool-up. Nếu bút còn chạm, giữ pending đến canvasViewDidEndUsingTool rồi xoá toàn bộ drawing, gồm nét vừa kết thúc, không nhận dạng/chấm nét đã bỏ.
4. Đã rà các đường đổi câu, clearVersion, enabled, completionDigitCount, layout/resize, background và didMoveToWindow. Chúng dùng chung cơ chế. Resize cũng giữ frame canvas cũ đến tool-up để không đổi hệ tọa độ giữa nét; đây là phòng ngừa cùng vòng đời, chưa có bằng chứng máy thật quy nó thành nguyên nhân khác.
5. Double-tap khi writing bị bỏ qua hoàn toàn, không tăng revision/đặt deferred clear. Idle vẫn xoá, cả delegate cũ và iOS17.5+.
6. PencilInkLifecycle vẫn được dùng để theo dõi trạng thái tool và reset đang đợi; đã bỏ clearBeforeNextStroke/unreadable flag cũ. Native gửi writing/recognizing/reset/cleared để JS biết trạng thái canvas thật. Nút tẩy JS đợi native ack thay vì báo nền trống ngay khi yêu cầu xoá còn đang đợi tool-up.

Giữ nguyên nút tẩy dưới dấu bằng/kích thước64pt/khe16pt, chọn ứng viên số, preContext rỗng, 240/450/1500ms, guard version/revision/clearVersion, điểm/đồng hồ/Skip/keypad và hai nhãn Continue.

## Kiểm thử

| Kiểm tra | Kết quả |
|---|---|
| `python3 scripts/test-pencil-native.py` | PASS: 24 ca chọn ứng viên +1.000 số, 13 ca timing, lifecycle deferred reset và native view host harness |
| Swift view host harness | Chạy chính code PencilAnswerView hiện hành với stand-in UIKit/PencilKit/MLKit; drawing setter dùng cờ tool-down độc lập, cấm assignment giữa nét và kiểm main thread |
| Các ca view | 5 vòng unreadable→retry→recognized; clear trước unreadable event; 7 route reset khi đang viết; revision tăng ngay, bỏ cả nét vừa kết thúc; giữ frame khi resize; gom nhiều reset với version/clearVersion mới nhất; late begin sau disable; hai delegate tap down/up; stale success/unreadable; model error giữ nét |
| Baseline sensitivity | Cùng regression harness chạy trên510c40a thất bại đúng “Clear must precede unreadable event”; bản sửa qua. Log baseline chỉ ở ignored work, không phát sinh core dump |
| `node server/penciltest.cjs` | PASS: hint trong paper, pointerEvents none, status riêng, ẩn/hiện theo ink/tool, 5 retry không clear JS trễ; native ack reset/clear, recognizing không tính onBegin; guards/scoring/deadline cũ |
| Hồi quy JS liên quan | PASS thêm9suite: i18ntest, localizationuitest, gamebackgroundtest, nativeeffectstest, practicescreentest, towerscreenqatest, androidphaseatest, app101test, practicetablettest |
| TypeScript app/server | PASS `node node_modules/typescript/bin/tsc --noEmit` và thêm `-p server/tsconfig.json` |
| Swift module | `xcrun swiftc -frontend -parse modules/nham-pencil/ios/NhamPencilModule.swift` PASS; chưa compile/link toàn bộ với UIKit/MLKit thật |
| Bundle iOS | Local Expo export iOS/Hermes + DOM PASS; chỉ xuất bundle, không tạo IPA/EAS hoặc upload |
| Diff/lint | `git diff --check` sạch; repo không khai báo lint riêng, không ghi lint đã chạy |

[Log Swift cuối](swift-tests.log). Artifact local ignored ở `work/app-1.0.1-20261104/work/pencil-stroke-safety-20261106/`.

## Giới hạn và checklist máy thật cho Huy

Host harness kiểm invariant/thứ tự sự kiện bằng code thật nhưng thay PencilKit/MLKit bằng stand-in. Không đo hiển thị nét, nuốt nét, độ chính xác nhận dạng hoặc nét đôi trên màn hình. Export bundle không phải full native compile hoặc QA iPad. Chưa xác nhận đã hết nét thừa trên Apple Pencil thật. Cần binary mới theo lệnh riêng trước khi thử sửa này; thử lại TestFlight34 vẫn là code cũ.

Trước ván: hint Write here phải nằm trong vùng viết ngay trên baseline; viết nét đầu thì hint biến mất. Sau xoá/đổi câu phải hiện lại; lỗi/Recognizing/Cleared vẫn dưới nút tẩy.

- [ ] Viết sai đến khi hiện Couldn't read that: nét cũ phải xoá ngay khi hiện lỗi. Viết lại ngay: nét đầu hiện theo đầu bút, không đợi nhấc bút mới hiện.
- [ ] Lặp lại5lần trong cùng một ván; quan sát số6/8 và ghi video nếu có nét đôi/vệt thừa. Lần viết thứ6 phải vẫn bình thường.
- [ ] Double-tap Pencil khi đã nhấc bút phải xoá hết. Thử khi đang viết: không xoá, không để lại lệnh xoá chờ sau khi nhấc. Cần Pencil có phần cứng double-tap; Air3/Pencil1 không kiểm chứng được thao tác này.
- [ ] Bấm nút tẩy khi idle: xoá hết, không sinh nét phụ. Bấm bằng tay kia khi bút đang chạm: đợi nhấc bút rồi xoá luôn nét vừa viết, không chấm nét vừa bỏ; hint chỉ xuất hiện sau khi nền thật sự sạch.
- [ ] Xoay ngang/dọc khi idle và đang viết: reset giữa nét chỉ thực hiện khi nhấc bút, không chấm nét cũ; phép tính/nút tẩy/status/hint đúng chỗ, nét mới không đôi/thừa.

Nên kiểm thêm đổi câu/hết giờ hoặc ra-vào app khi bút đang chạm vì các đường đó cùng yêu cầu reset. Không thêm logging nét/candidates/raw player data trong lượt sửa.

Đã cập nhật docs/IPAD_PENCIL.md trong commit app; CURRENT/source-map và quyết định ở hub cập nhật riêng, không stage/commit các thay đổi hub đã có của chat khác. Điểm tiếp tục là Huy yêu cầu build/cài binary mới và chạy checklist trên thiết bị; chưa tự phát hành.

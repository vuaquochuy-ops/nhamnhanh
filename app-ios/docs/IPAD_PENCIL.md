# Apple Pencil input · 19/10/2026

## Sửa local sau thử TestFlight34 — 06/11/2026

Huy phát hiện gợi ý “Write here” nằm dưới nút tẩy, viết lại sau unreadable bị nuốt nét và có nét đôi/thừa ở build1.0.1(34), source510c40a. Code xác nhận bản34 gọi reset/gán drawing khi bắt đầu nét mới. Quan hệ giữa thao tác đó và mọi nét đôi là suy luận theo mô tả/video của Huy, chưa có log máy thật; test host không xác nhận hình dạng nét.

- Gợi ý Viết ở đây/Write here là overlay mờ riêng trong vùng viết, cách baseline8pt, pointerEvents none; ẩn khi có nét hoặc đang viết. Status lỗi/nhận dạng/đã xoá ở dưới nút tẩy. Nút tẩy64pt vẫn dưới dấu bằng, khe16pt.
- Unreadable: isCurrent kiểm tra trên main thread khi bút đã nhấc, native xoá ngay trong emit trước sự kiện unreadable. Không có lệnh xoá JS trễ hoặc cờ xoá ở đầu nét kế tiếp.
- Mọi gán canvas.drawing tập trung ở applyResetIfReady, có guard !writing. Reset luôn tăng revision và hủy pending ngay, nhưng giữ trạng thái tool-down, hoãn thay drawing tới canvasViewDidEndUsingTool và bỏ toàn bộ nét vừa kết thúc. Các yêu cầu reset liên tiếp được gom thành một lần xoá.
- Đổi câu, clearVersion, enabled, completionDigitCount, resize, background và tháo window cùng dùng cơ chế đó. Resize cũng giữ frame canvas cũ tới tool-up để không đổi hệ tọa độ giữa nét.
- Chạm đúp khi writing bị bỏ qua hoàn toàn; khi idle vẫn xoá như trước, cả hai delegate iOS cũ/mới.
- PencilInkLifecycle được giữ làm bộ theo dõi tool-down/pending reset; đã xoá toàn bộ cơ chế clearBeforeNextStroke.
- Native onInk: writing bắt đầu nét; recognizing kết thúc nét và chờ nhận dạng; reset/cleared xác nhận nền đã được xoá. JS chỉ hiện nền trống/hint sau xác nhận native, hoặc unreadable đã tự xoá. reset không hiện câu “Cleared”; cleared do nút tẩy/chạm đúp có thông báo. Unreadable tự xác nhận nên không phát thêm reset event làm mất status/revision của nó.
- Giữ chọn ứng viên số, preContext chuỗi rỗng, 240/450/1500ms và guard version/revision/clearVersion; không sửa điểm/đồng hồ/Skip/keypad hay nhãn Continue đã sửa.

`python3 scripts/test-pencil-native.py` chạy policy Swift thật và (trên macOS) toàn bộ code PencilAnswerView production với stand-in UIKit/PencilKit/MLKit để bắt assignment giữa nét, thứ tự clear→unreadable, các reset/tap/stale callback. Stand-in không đo hoặc chứng minh PencilKit hiển thị nét đúng. server/penciltest.cjs kiểm tra hint/status và callback JS. Cần QA Apple Pencil thật sau khi Huy yêu cầu build/cài binary mới.

Checklist máy thật: (1) viết sai đến “Couldn't read that”, viết lại ngay; (2) lặp5lần trong một ván, theo dõi nét đôi/thừa; (3) double-tap lúc nhấc bút và lúc đang viết; (4) nút tẩy, gồm lúc đang viết; (5) xoay ngang/dọc, gồm khi bút đang chạm. Nét mới phải hiện tức thì, reset đang chạm chỉ xoá sau nhấc bút và không chấm nét đã bỏ.

**Chỉ commit local trên codex/ipad-ink-practice-en-20261106 từ510c40a. Lượt sửa này không cho phép EAS/build TestFlight/upload/AppReview. Bản TestFlight34 vẫn chứa lỗi cho đến khi có bản mới được yêu cầu riêng.**


## Bản TestFlight tích hợp17 — đã sẵn sàng thử nội bộ ·20/10/2026

Lệnh mới trong chat App Store: “Push lên bản mới test đi”, kèm yêu cầu ghép commit5ed216d từ chat Viết ipad. Lệnh này thay các ghi chú giữ source/chưa build trước đó. Đã ghép 5ed216d qua cherry-pick7386e51 và sửa ổn định/nhập/âm/nhạc78fd128 trên nền build16. Đọc docs/TESTFLIGHT_STABILITY_RELEASE.md cho trạng thái xác minh. Đã phát hành1.0.0(17) từ source2ec1ca8: EAS10fabeda-e081-4b96-9b29-afb8cfe7f30f FINISHED; đúng một submission7683d4b3-abdb-4972-bf7e-a7c926a03454 FINISHED; Apple VALID/IN_BETA_TESTING, expired=false. Có thể cập nhật TestFlight nhómTeam(Expo);76suite và native compile/ký qua, IPA đã đối chiếu. Chỉ phát hành iOS/TestFlight nội bộ, không deploy web/backend, không App Review. Không upload lại16 hoặc17; cảm giác/âm/crash trên iPad thật vẫn cần thử.

## Đã sửa source: thiếu chữ số chờ 1,5 giây — CHƯA PHÁT HÀNH · 20/10/2026

Chủ game đã duyệt: câu có đáp án từ3 chữ số, nếu nhận dạng còn thiếu thì chờ đủ1500ms từ lần nhấc bút cuối; đủ hoặc thừa chữ số giữ nhịp nhanh450ms như build14. Câu1–2 chữ số giữ240ms và chờ đủ chữ số. Hết1500ms vẫn thiếu thì chấm nguyên chuỗi số đã viết, kể cả sai; không thêm số, không chọn ứng viên theo đáp án. Native nhận duy nhất số chữ số cho bước chờ sau khi đã chọn ứng viên; không truyền giá trị đáp án vào MLKit. Thời gian nhận dạng nằm trong1500ms, không cộng thêm1500ms sau callback.

Native gửi pending để hiện “Đang đọc… · viết tiếp”, giữ nét và hủy chờ khi có nét mới/xóa/đổi câu/disable/nền/xoay/resize/unmount. Chặn lại version/revision tại lúc phát kết quả cuối, không dùng timer JS có thể chạy sau nét mới. Giữ sửa crash14 (`preContext:""`), tự xóa unreadable và luật/đồng hồ/phạt cũ.

**Trạng thái lịch sử tại commit5ed216d: chủ game yêu cầu giữ source để ghép phát hành chung. Lệnh mới trong chat App Store ngày20/10 đã cho phép ghép và build/upload TestFlight mới.** Build16 là binary đã phát hành gần nhất; chưa có thay đổi1500ms trên máy cho tới khi binary mới được xác nhận. Thay đổi có native Swift nên cần binary chung mới khi được yêu cầu, không coi JS export hay unit test là QA iPad thật.

Kiểm tra local đã qua: `node server/penciltest.cjs` (pending/final, viết tiếp, kết quả cũ, clear/đổi câu/nền/disable/unmount và hết giờ), `python3 scripts/test-pencil-native.py` (24 ca nhận số +1000 số và13 ca thời gian1500ms), TypeScript noEmit, Swift syntax và diff check. Chưa compile module bằng iOS SDK hoặc thử Pencil/MLKit trên iPad sau thay đổi; chờ binary phát hành chung.

## Hotfix crash bút — build14 · 20/10/2026

Theo yêu cầu sửa và triển khai, source `5048d757a8d8731491dc4910669ce68c3c505e8b` đã ký thành **1.0.0 (14)**, EAS `19bbd704-50a7-4c00-a051-5e84606fe24b`, FINISHED lúc03:54:13UTC20/10. Đã kiểm tra IPA đúng app/build14, profile và signed Universal Links. Disassembly xác nhận app bridge chuỗi rỗng sang NSString rồi truyền vào context initializer, thay cho x2=0 ở13; đã đối chiếu import bridgeToObjectiveC. Giữ WritingArea, ưu tiên số, UI và luật hiện hành.

Đã đối chiếu không có submission14 rồi tạo duy nhất `f3f57c21-3740-413c-85ab-d1bd5265c1bb`; upload FINISHED lúc03:56:27UTC20/10. Apple đã xác nhận `VALID` / `IN_BETA_TESTING`, `expired=false`: sẵn sàng cập nhật TestFlight nội bộ. Kiểm tra cuối đúng một submission14 FINISHED. Chat Viết ipad phụ trách, không gửi lại14 hoặc13. 69 suite/TypeScript/export iOS, Swift selection và Foundation UTF-8 boundary qua. Chưa chạy nhận dạng sau sửa trên iPad thật. Không App Review hoặc deploy web/backend. Các ghi chú điều tra/chưa build bên dưới là lịch sử trước lượt phát hành này.

## Confirmed build13 crash ·20/10/2026

See `IPAD_PENCIL_CRASH_13.md`: the shipped SDK dereferences a nil preContext when recognition starts, causing strlen(NULL). The crash log and the exact signed executable confirm it. A local source fix now passes an empty string; no new binary was built or uploaded in this investigation. The installed build13 remains affected until a new native binary is delivered.

## Current revision v3: ranked numeric candidates · 20/10/2026

Signed source `0f46478` is build **1.0.0 (13)**, EAS `23f31839-1001-4b9b-a924-7a572eea3864`, FINISHED. The downloaded IPA has the correct app/build and signed Universal Links entitlement. Its single submission `56c8ef90-91c1-48b9-95be-dcca23daea83` is IN_QUEUE at EAS; Apple has not received build13 and it is not available on TestFlight yet. The final list confirms exactly one build13 submission.69 regression suites, TypeScript and iOS/web exports passed. Do not resubmit this binary.

The owner approved preferring numeric recognition candidates after the real Unknown-9.mp4 showed9 being cleared as unreadable at27÷3 and45÷5, followed by Tower timeouts. The video does not expose raw model output; interpreting9 as g/q remains a plausible explanation, not a captured result.

Native selection now scans ML Kit's candidates in their original likelihood order and takes the first valid1–12 digit string after NFKC/whitespace normalization. Numeric candidates retain their ranking: [g,8,9] produces8; [g,85,156] produces85 even for an equation whose answer would be156. Letter-only candidates remain unreadable; no letter substitution or expected-answer access is added. This supersedes the first-transcription-only policy below. The recognizer now receives WritingArea in the same point units as the actual canvas; preContext remains nil. Timing, immediate native clear, stale-result guards, UI and game scoring remain unchanged.

`python3 scripts/test-pencil-native.py` compiles and executes the exact native helper using24 ambiguity/normalization/rejection cases and1000 leading numeric candidates. This verifies selection policy, not how ML Kit interprets a real handwritten9. Physical-iPad QA must cover9/19/49/99, numeric alternatives, actual mistaken submissions and deadlines. No ink/candidates are logged or sent to telemetry.

This branch integrates native-parity through64610c8, including Universal Links and solo PNG sharing from build12. The other chat owns submission12; do not retry it. The current chat owns the new numeric-recognition binary and will inspect EAS/Apple before its single submission.

## Current revision: beside-equation input v2

Source `943d59d` compiled and signed successfully as **1.0.0 (10)**, EAS `5e6dfd76-b642-423d-a497-5bec6f5fd96b`. The unique submission `9e637494-7c41-47ca-a8ec-13f8b54bf079` uploaded successfully. Apple confirms `VALID`, `IN_BETA_TESTING`, not expired: available for internal TestFlight updates. The final submission list contains exactly one build10 submission, FINISHED. Do not resubmit this binary. Integrated validation passed65 regression suites, app/server TypeScript, Swift syntax and the actual Swift numeric-policy check. iOS/web exports passed. UI fixtures using actual native screen components and a mocked Pencil renderer/model/account passed five iPad sizes, stable placement across equation lengths, English labels and speed feedback. These fixtures do not measure actual Pencil rendering, recognition accuracy or latency.

The owner tested build8 on a physical iPad and supplied screenshots of short wrong answers remaining pending and unreadable ink requiring manual clearing. The approved v2 keeps input beside the equation in portrait and landscape; the writing start remains fixed as question length changes. The cluster is capped at900pt and raised in the available board area; ink width increases from4 to7.5pt. Ground-smash decoration is clipped below the speed lane so it cannot cover active ink. Keypad and multiplayer layouts retain their existing behavior.

Expected answers of1–2 digits retain the previous minimum-length rule and240ms pen-up pause. For expected answers of3 or more digits, recognition begins after450ms pen-up. A full-length or longer numeric string commits immediately; an incomplete numeric string emits pending and waits until1500ms since the last pen-up before committing unchanged. A new stroke cancels this pending completion. The component submits only final recognized events; useGame accepts the resulting full transcription, including short wrong answers. No transcription correction, answer matching, padding or truncation is introduced. New strokes cancel pending recognition; recognition and game deadlines continue using actual elapsed time.

For an empty or nonnumeric top transcription, native code verifies that the drawing is still current, clears it, and emits unreadable in one main-thread operation. The message invites rewriting immediately. JS does not send a second clear, which could otherwise erase a new stroke. Native recognition/model failures retain ink and suggest retry/keypad; they are not treated as bad handwriting. Unreadable events do not submit an answer or apply a score penalty. Manual clear remains available.

This revision integrates the bilingual app through d96a343 / TestFlight9, including the localized Pencil accessibility label and new status translations. Earlier build8 release records below are historical. The current chat owns this new release and must inspect EAS/Apple before sending its unique new build.

Live Apple verification on 19/10/2026 via `eas submit:status`: build **1.0.0 (8)** is `VALID`, `IN_BETA_TESTING`, and not expired. It is available for internal testing; install and validate handwriting on a physical iPad next. Earlier pending-processing notes below are historical. No new upload is needed for the duplicate email.

Correction: both chats submitted the same build 8 binary using submissions `1dc92f75-4161-48de-9f9c-86f78cb51e4e` and `53cdb216-90b9-4548-9a46-b90b7e2a8f52`. The owner's Apple email reports ITMS-90189 (duplicate build 8). EAS upload success does not establish Apple acceptance or tester availability. Inspect the existing build 8 in App Store Connect; do not resubmit or increment solely for this duplicate email. The “Viết ipad” chat owns release operations; the refine chat stops submissions.

## Integrated TestFlight build 8

Source `5bf94f3` includes the completed native UI/audio/effect refinements through `4546607`, tower t4 and Pencil input; 61 regression suites passed. EAS build `1bf76aad-84b9-4e44-a372-fbb16447a5b3`, version **1.0.0 (8)**, finished successfully. Submission `1dc92f75-4161-48de-9f9c-86f78cb51e4e` successfully uploaded this binary to App Store Connect on 19/10/2026. Apple processing is pending; availability and hardware behavior are not yet confirmed. Build 7 was an earlier compile check without the final refinements. No App Review submission or web/server deployment was performed.

The owner approved implementing the reviewed handwriting prototype in the existing iPad app. This is an input method for solo Sprint, Blitz and Tower; the generators, rules, timers, scoring, mastery, replay and existing audio/feedback are retained. Multiplayer continues using keys in this release.

## Use

On iPad, tap **Đổi cách nhập** under the play button, choose **Apple Pencil**, and wait for model preparation before starting a run. The setting is remembered locally. Apple Pencil draws in a fixed area beside the equation. After the last stroke, the device recognizes the drawing using the240/450/1500ms completion policy above (1500ms is pending source, not yet in TestFlight14). **Xóa nét** clears the current drawing. **Dùng bàn phím** returns to keys immediately within the current run, with no restart or clock pause. Non-iPad platforms, old binaries without the module, and unprepared direct entries retain keys. An asynchronous preference/model load never switches input during an active run.

## Native implementation

`modules/nham-pencil` is a local Expo module autolinked into iOS. It uses PKCanvasView with `.pencilOnly`, no scrolling, no tool picker and a fixed ink style. GoogleMLKit/DigitalInkRecognition 8.0.0 reads actual stroke coordinates and timing on device. The en-US model downloads on first preparation; a downloaded model works offline. This avoids requiring the newer iPadOS 27 recognizer. The recognizer receives no expected answer, question text, seed or scoring information. The view receives only the expected digit count for its completion delay after numeric candidate selection; it never uses that count to select or rewrite candidates. The highest-ranked numeric transcription is used under the v3 policy above; letters are never rewritten as digits or searched against the correct answer.

Native and JS guard question version, drawing revision, explicit clear epoch, disabled state, background and unmount. Resize/rotation invalidates the drawing. Only digit strings are accepted; short strings remain pending for1–2 digit questions, while questions expecting3+ digits use the end-of-writing pause. Long strings are submitted in full and can be wrong, never truncated to a correct prefix. The atomic submission uses the existing useGame evaluation path, including its deadline checks and penalties. Recognition completion time is the actual submission time, with no backdating or added grace period. First input is recorded at actual writing start. Drawings and handwriting text are not added to telemetry or logged; normal answer logs/replay are unchanged.

## Integration and checks

Work is isolated in branch `codex/ipad-pencil`, checkout `/Users/danghuy/Documents/Codex/2026-10-19/em/work/nham-pencil`. It merges released t4/tower measurement and the completed native UI refinements through `4546607`, with integration source `5bf94f3`. The original native checkout is not edited. Future changes in the other chat must be merged after they are committed; do not replace its working tree or switch its branch.

`node server/penciltest.cjs` exercises the actual hook and component for atomic answers, penalties, timing, partial/invalid text, stale/duplicate results, clear, background, disabled state and unmount. Tower screen QA and existing keypad tests remain applicable. `TEST_PORT` gives the full regression runner a separate temporary server port for concurrent chats. Expo autolinking identifies NhamPencil; TypeScript, Swift syntax parsing and Expo iOS export do not replace a signed native compile or iPad validation.

Before treating this as verified on hardware, compile the native module with EAS/Xcode, install on a physical iPad with Apple Pencil, and test many handwriting styles including multi-stroke 4/7 and 1–4 digit answers, wrong answers, palm contact, fast strokes, clear while recognition is pending, background, deadlines and switching to keys. Measure actual end-of-stroke-to-feedback p50/p95 and mistaken submissions. There is no claim yet about recognition accuracy or latency on real iPad hardware.

The EAS production profile targets the existing `@huyinin219/nham-nhanh` project and App Store Connect `6823474910`. A new signed binary is required. `.easignore` excludes dependencies, generated native output, work files, analytics config, databases and signing material, and retains the local module's iOS source. The owner explicitly approved uploading source to Expo EAS and the resulting binary to App Store Connect/TestFlight after the first automatic approval review requested destination approval. Build and upload status must be recorded from actual EAS results.

Build **1.0.0 (8)** `1bf76aad-84b9-4e44-a372-fbb16447a5b3` finished and signed successfully19/10/2026. Submission `53cdb216-90b9-4548-9a46-b90b7e2a8f52` confirms upload to App Store Connect; Apple processing is pending, availability to install is not yet confirmed. All61 regression suites and app/server TypeScript passed on the integrated source. This establishes a real native compile, not handwriting accuracy or latency on physical iPad. Build7 finished but was superseded without submission.

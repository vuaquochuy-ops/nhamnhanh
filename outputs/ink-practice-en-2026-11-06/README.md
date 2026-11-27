# iPad ink eraser + English practice resume actions

**Cập nhật 06/11 02:00 VN:** source510c40a đã build/ký và lên **TestFlight1.0.1 (34), VALID/IN_BETA_TESTING nội bộ**. [Bằng chứng phát hành](TESTFLIGHT.md). Phần dưới ghi kiểm thử source trước build; giới hạn browser/máy thật vẫn còn, giới hạn full native compile đã được cloud build thành công thay thế.

06/11/2026 01:39 VN — Code local đã commit; QA trực quan browser và máy thật còn pending.

- Checkout: `work/app-1.0.1-20261104`.
- Nhánh: `codex/ipad-ink-practice-en-20261106`.
- Commit: `510c40ae3e753aba357ebfccdc672c7d910cdbd3`, nền `119cecef91ef71a9cb76e99cca348a29979f2bea`.
- Working tree checkout app sạch sau commit. Hai việc nằm chung một commit/nhánh; không push, merge, deploy staging/production, build binary mới, upload TestFlight hoặc gửi App Review. TestFlight 1.0.1 (33) và tag `app-v1.0.1` vẫn ở `119cece`, chưa có các thay đổi này.

## Thay đổi

1. Nút xoá viết tay thành icon tẩy tròn 64pt, tâm nằm cùng cột dấu `=`, dưới hộp dòng dấu `=` 16pt. Dấu bằng có cột riêng nên vị trí nút không phụ thuộc độ dài phép tính. Giữ vùng viết cao 180pt; dành đủ chiều cao cho nút và trạng thái.
2. Nút mờ/disabled khi trống, sáng khi có nét; chặn touch start và nằm trên lớp canvas. Nhãn truy cập nguồn `Xoá nét viết`, được dịch thành `Clear handwriting` khi dùng tiếng Anh.
3. Trạng thái không đọc được nằm dưới nút. Khi nhận `unreadable`, giữ nét để xem/xoá; nét kế tiếp xoá nền cũ ngay trong native trước khi viết, không gửi lệnh xoá JS trễ. Các lỗi hệ thống và trạng thái khác không kích hoạt tự xoá này.
4. Native PencilKit đã có hỗ trợ `UIPencilInteraction`: chạm đúp xoá toàn bộ, hỗ trợ delegate cũ và iOS 17.5+; clear event đồng bộ trạng thái nút và loại callback cũ. Xoay/đổi kích thước đã xoá canvas cũng báo trạng thái để nút mờ đúng. Đây là code hỗ trợ, chưa nghiệm thu Pencil thật. Apple Pencil có phần cứng hỗ trợ chạm đúp mới dùng được.
5. Thêm hai mẫu chuỗi vào `src/training/localized/en.json`; giữ nguyên component, logic hiện nút, số đếm động và nội dung tiếng Việt. Chọn giọng câu ngắn cùng hệ thống `Try it`, `Skip`, `Continue` hiện có.

Logic chọn kết quả nhận dạng, điểm, deadline/thời gian, Skip +3s và bàn phím số không sửa.

## Hai màn nút vàng sau sửa

Mô tả từ HTML render bằng component thật + snapshot phiên luyện tập giả, không phải ảnh chụp browser:

| Màn | Trạng thái tái hiện | Nội dung nút vàng tiếng Anh | Bản tiếng Việt vẫn giữ |
|---|---|---|---|
| Get ready, ví dụ “Large square minus a product” (`T1-square-product`) | Đã bắt đầu ví dụ rồi về prep | **Continue example** | Tiếp tục ví dụ |
| Get ready, bước Practise cùng dạng | Đã bắt đầu Practise, câu đầu rồi về prep | **Continue question 1/10** | Tiếp tục câu 1/10 |

Kiểm tra thêm trạng thái giữa buổi xác nhận số câu tiếp tục tăng theo index; không cố định `1/10`. Do it yourself dùng đúng tổng câu của pha đó.

## Kiểm thử đã qua

- 13 suite JS liên quan: `penciltest`, `practicelocalizationtest`, `i18ntest`, `localizationuitest`, `practicetablettest`, `app101test`, `gamebackgroundtest`, `nativeeffectstest`, `practicescreentest`, `towerscreenqatest`, `sprintentryclienttest`, `androidphaseatest`, `groupconnectionclienttest` (trong `server/`). Các suite dùng host/snapshot giả, không được hiểu là thử UI máy thật.
- Localization: 83 dạng, 8.429 lượt quét render, 7.432 chuyển bước, 8.681 đối chứng tiếng Việt, 1.227 chuỗi inventory; **0 chuỗi tiếng Việt còn sót** trong phạm vi này. Đã thêm ca quay lại prep của cả learn/practice/exam và kiểm tra nhãn tiếp tục giữa buổi. Không có chữ tiếng Việt nghi vấn cần Huy quyết định trong phạm vi đã quét. Nội dung người dùng tự nhập không bị dịch.
- Pencil: nút trống/có nét/xoá; dừng lan truyền touch; khe 16pt và trạng thái dưới nút ở cỡ chữ 24/48/64/80; callback cũ, duplicate, background, disable, unmount; clear event không bắt đầu/không chấm đáp án. Hồi quy thời gian và điểm qua.
- `python3 scripts/test-pencil-native.py`: Swift thật qua 24 ca chọn ứng viên + 1.000 số + 13 ca timing; thêm ca lifecycle nét thường, retry sau unreadable, clear chỉ một lần, reset xoá cờ.
- Delegate chạm đúp được typecheck với UIKit/PencilKit SDK iPhoneOS27.1, deployment target iOS16.4; toàn bộ `NhamPencilModule.swift` qua Swift parse. Chưa compile/link toàn bộ native module hoặc tạo IPA mới trong lượt này.
- TypeScript app/server qua với compiler của root (`node node_modules/typescript/bin/tsc --noEmit`, thêm `-p server/tsconfig.json` cho server). Lần đầu dùng nhầm compiler cũ trong server gặp lỗi URL/Buffer baseline; đã chạy lại đúng compiler root và qua cả hai.
- Expo export iOS/Hermes + DOM và web qua trên source cuối. Artifact local ignored: `work/ink-practice-en-20261106/export-ios` và `export-web`.
- `git diff --check` sạch; Impeccable detector không có finding. Repo không khai báo script lint riêng; không ghi nhận lint đã chạy.

## Chưa nghiệm thu và điểm tiếp tục

- Browser automation báo **“Local browser use is disabled in Work settings”** khi chọn browser và đọc hướng dẫn khắc phục. Không đổi setting hoặc dùng đường vòng. Vì vậy **chưa thử browser iPad dọc/ngang, chưa có ảnh chụp hai màn sau sửa**. Test host/SSR và toán bố cục không thay thế kiểm tra trực quan.
- Khi browser dùng được, thử 834×1112 và 1112×834 (thêm 744×1133/1133×744 nếu cần Air 3/mini): phép tính ngắn/dài; nút dưới đúng tâm dấu bằng, không cắt; trạng thái không chồng; bấm tẩy không sinh nét. Quay lại prep ở ví dụ/Practise và chụp hai nút vàng.
- Cần build/cài bản local từ commit mới, thử PencilKit thật: nhiều nét, unreadable → nét mới sạch mà không mất nét đầu, xoá nhanh khi nhận dạng đang chạy, xoay máy, và chạm đúp trên Pencil hỗ trợ. iPad Air 3/Pencil đời 1 không kiểm chứng được chạm đúp phần cứng.
- Sau nghiệm thu mới tiếp tục quy trình phát hành khi có yêu cầu riêng. Chưa coi đây là bản release đã QA đầy đủ.

## Tài liệu điều phối

Đã thêm quyết định `docs/decisions/2026-11-06-pencil-clear-practice-english.md`, cập nhật CURRENT và source-map ở hub. Hub vốn có nhiều sửa/untracked của chat khác: giữ nguyên, chỉ chèn mục mới; không stage/commit hub để tránh gom công việc của họ. Commit phía trên chứa toàn bộ code và test của hai việc.

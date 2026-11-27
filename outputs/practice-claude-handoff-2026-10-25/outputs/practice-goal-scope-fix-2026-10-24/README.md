# Hoàn thành mục tiêu đúng nhánh —24/10/2026

**Đã sửa và commit local `b67b2feccbe2b014b4cdeeb438518750054e5fdd`; chưa push/deploy mới.** Checkout `work/practice-operation-v1`, nhánh `codex/practice-operation-v1`, nền `cebb172`, sạch sau commit. Preview65335 được restart bằng source mới, PID16939/exec33550, giữ database preview cũ. Frontend export `index-c1761f5ffd42dca2bfb03842724a8f2a.js`.

## Nguyên nhân và bản sửa

Completion từng bước đã lưu theo phiên bản/dạng/phương pháp. Nhưng mốc loại bằng chứng của selector chỉ có `mode|dạng`; sau đó loại cả dạng trước khi xác định phương pháp cần luyện. Vì vậy pass25% có thể làm mất nhu cầu75%/20%.

- Mốc mới khóa bằng `[contentVersion, mode, item, method]`, cập nhật sau mỗi lần đạt bài **làm thẳng**; không ghi mốc khi chỉ đạt bước trung gian. Dấu đạt từng bước giữ nguyên.
- Lọc từng câu bằng chứng theo đúng phương pháp trước khi tính nhu cầu/xếp hạng. Dùng cùng bộ lọc cho Nước Rút, Cháy Não, bằng chứng bổ sung hỗ trợ Nước Rút, chi phí xếp hạng và bước chọn phương pháp từ log. Không chỉ lọc các thẻ sau khi selector đã loại cả dạng.
- Hoàn thành25% chỉ bỏ bằng chứng cũ25%, vẫn xét75%/20%. Hoàn thành mọi nhu cầu có căn cứ thì danh sách rỗng. Ván bắt đầu sau mốc đạt có thể làm phát sinh lại đúng nhánh.
- Nếu mục tiêu guided được gợi ý lại mà đường đã từng đạt, mặc định vào làm thẳng. Nếu còn bước trung gian chưa đạt thì tiếp tục từ đó, nhưng vẫn phải làm thẳng lại để cập nhật mốc mới. Dấu✓ cũ không làm kết thúc sớm lượt xử lý nhu cầu mới. Tự luyện vẫn chọn/replay bước đã đạt được.
- Tách khỏi cutoff của bài8/7 legacy; legacy selector tiếp tục giữ hành vi cũ. Không nhập thành tích/version/mode khác vào18/20.

## Dữ liệu đã lưu trước sửa

Không xóa/reset dữ liệu, không tự chuyển mốc chung thành mốc cho tất cả nhánh. Với owner có key cũ, đọc các snapshot kết quả operation đã lưu trong `training_results` của chính owner: chỉ lấy bài làm thẳng đạt≥18/20, đúng policy/content/mode/phương pháp và thời điểm kết quả đó. Nếu không đủ bằng chứng xác định nhánh, bỏ tác dụng loại chung để không che nhu cầu chưa luyện. Badge/tiến độ đã lưu không mất.

## Rà toàn bộ nội dung

Đã rà60mục/74phươngpháp/65dạng nguồn. **13mục nhiều nhánh cùng có nguy cơ** (gồm P2 và12mục khác), sửa chung qua bộ lọc:

| Mã | Dạng | Các nhánh được giữ độc lập |
| --- | --- | --- |
| C12 | Cộng lớn hoặc chuỗi3số | Cộng2số / cộng rồi trừ |
| M5 | Nhân5 hoặc25 | ×5 / ×25 |
| P1 | Phần trăm cơ bản |10% /50% |
| P2 | Phần trăm |25% /75% /20% |
| P4 | Phần trăm |5% /15% |
| P6 | Thay đổi phần trăm | Tăng / giảm |
| S9 | Bình phương/căn số lớn | Bình phương / căn |
| X2 | Thứ tự phép tính | Cộng tích / trừ tích |
| X5 | Có ngoặc | Tổng trong ngoặc / hiệu trong ngoặc |
| X5a | Có ngoặc rồi thêm phép tính | Cộng thêm / trừ thêm |
| X6 | Ba phép tính | Tích cộng thương / tích trừ thương |
| X8 | Hỗn hợp lũy thừa/căn | Hai cấu trúc biểu thức đã biên soạn |
| T1 | Chuỗi hai tầng | Hai cấu trúc biểu thức đã biên soạn |

Ba nhóm gộp có chủ đích vẫn ghi nhận theo nhóm/phương pháp: nhớ lũy thừa=S1/S3/S5, căn=S2/S6/S8, bình phương từ mốc=S4/S7. Bài làm thẳng nhóm đã được bộ phân phối buộc phủ các thành viên; không tự coi nhóm hoàn thành là cấp18/20 riêng cho mỗi dạng nguồn. Không lan sang dạng ngoài nhóm. Chi tiết metadata ở [audit.json](audit.json), không có bản ghi người chơi thật.

## Bằng chứng kiểm thử

- Ma trận11.692 so sánh trên74phươngpháp/60mục và các source thành viên: nhánh đạt chỉ loại đúng nhánh, giữ mode/version khác, giữ mọi ván bắt đầu sau mốc.
-54 hành trình selector thật trên DB tạm: toàn bộ13mục nhiều nhánh × mỗi nhánh × hai mode; đạt một nhánh còn nhánh khác → đạt hết thì rỗng → bằng chứng mới gợi ý lại đúng nhánh.
- API thật trên DB tạm: làm bài25% đạt18/20; GETreload vẫn gợi ý75%; đổi state giả lập sang key chung cũ thì hệ thống phục hồi đúng25% từ snapshot do server đã lưu, vẫn giữ75% và badge.
- Regression: pass trung gian không ghi cutoff, retry đạt cập nhật timestamp, legacy/version isolation, guided được gợi ý lại phải hoàn thành trực tiếp mới, tự luyện/reentry không regress.
- Core130000câu/148journeys/452entries;27nhóm legacy training và13nhóm Blitz; TypeScript app/server, Expo export và diff-check qua. Docker staging107 runtime dependencies/minimal package boot qua.

Không phân tích dữ liệu người chơi thật, không reset hồ sơ Huy, không thay benchmark/20câu/pass18/selector scoring-window/production/native. Chưa thử browser hoặc máy thật trong lượt này; kiểm tra chính là logic/selector/HTTP. VisualQA của bản UI trước vẫnblocked. Staging online chưa có hai commit local mới.

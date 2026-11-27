# Bộ chọn mục tiêu có khớp với việc tách dạng không?

**Hiện chưa khớp cấu trúc mới.** Đây là đối chiếu code staging `c34b286`, không phải bản selector đã sửa. Nguyên tắc tách dạng đã được Huy chốt; miền mức và cách nối cụ thể dưới đây là Draft để review.

## Hiện đang làm gì

Nước Rút/Cháy Não chọn mã toán nguồn trước, tìm phương pháp từ các câu liên quan, rồi `resolveOperationScope` chuyển mã nguồn sang mục luyện. Kết quả được khử trùng theo mục đó. Leo Tháp có selector riêng theo profile/tác vụ/budget/role, nhưng cũng dùng resolver và khử trùng mục luyện.

Ba ánh xạ cũ vẫn còn trong `server/trainingOperationBlueprints.ts`:

| Nguồn | Mục luyện hiện tại | Sau quyết định mới |
|---|---|---|
| S1 / S3 / S5 | G_POWER_RECALL | Ba dạng riêng: bình phương / lũy thừa2 / lập phương |
| S2 / S6 / S8 | G_ROOT_RECALL | Các mức căn riêng, đi từ miền nhỏ đến lớn |
| S4 / S7 | G_SQUARE_METHOD | Các mức bình phương riêng |

Vì thế chỉ sửa tên thẻ hoặc tách màn UI sẽ chưa đủ. Cutoff hoàn thành hiện còn tham chiếu mục nhóm cũ; một kết quả đạt nhóm có thể làm các thành viên yếu tạm hết được gợi ý từ bằng chứng cũ. Audit đã tái hiện điều này; nội dung mới chưa nối vào runtime.

## Đề xuất ranh giới: game hỏi gì, mục tiêu nhận đúng bài đó

Mỗi câu quan sát cần được ánh xạ thành **một bài/mức cụ thể trước khi tổng hợp nhu cầu**. Khóa bài dựa trên mã nguồn, tác vụ/phương pháp thực tế và miền số; không chỉ mã nguồn.

Ví dụ:

| Câu trong ván | Bài được ghi nhận nhu cầu | Lý do |
|---|---|---|
| 2¹¹ | S3 — lũy thừa của2 | Không ghi chung với bình phương hoặc lập phương |
| 7³ | S5 — lập phương | Đạt S3 không đóng nhu cầu S5 |
| 19² từ S4 | SQ13-19 | Căn cứ số cần bình phương là19 |
| 23² từ S4 | SQ20-29 | Mức20–29 chứa23 |
| 28² từ S7 | SQ20-29 | Cùng mức học20–29 nhưng giữ nguồn S7 và d của câu |
| √576 từ S6 | ROOT20-25 | Căn cần tìm là24 |
| √784 từ S8 | ROOT26-35 | Căn cần tìm là28 |
| 25% của120 / 75% của120 | P2-25 / P2-75 | Hai phương pháp và hai trạng thái hoàn thành |
| 63² / √3969 từ S9 | S9-square / S9-root | Giữ hai tác vụ khác nhau |

`mapping.json` mô tả đủ83bài; bộ kiểm tra đã ánh xạ duy nhất26.521câu trong kho compiler sang các bài đó. Đây là bằng chứng độ phủ của mapping đề xuất, không phải kiểm thử selector sản phẩm.

## Luồng nối đề xuất

1. **Đọc bằng chứng hợp lệ của từng chế độ** theo cửa sổ/gate hiện có; giữ phân biệt sai, bỏ qua, hết giờ và timing hợp lệ của policy đó.
2. **Nhận tác vụ thực tế rồi resolve bài/mức.** Leo Tháp phải xử lý biến đổi đề trước: một câu gốc chia được biến thành tìm thừa số phải đi theo bài tìm thừa số hợp lệ, đồng thời giữ profile/budget/role. Không bỏ các kiểm tra contract hiện có.
3. **Lọc cutoff đúng bài/mức/phương pháp/chế độ/version.** Không dùng cutoff nhóm cũ để loại cả ba kỹ năng mới.
4. **Tổng hợp nhu cầu trên bài/mức**, rồi áp các công thức và ngưỡng chọn đang có của từng chế độ. Khi một mức chứa nhiều nguồn, từng câu vẫn giữ d/budget/timing riêng; không so thời gian thô bằng một mốc trung bình mới.
5. **Xếp hạng rồi giới hạn số mục hiện hành**. Khử trùng theo bài/mức mới. Không chọn tối đa hai mã nguồn trước rồi mới chia mức: cách đó có thể làm rơi mức yếu ở phía sau.
6. Thẻ gợi ý mở đúng bài được chọn, hiện cách làm đầu tiên, sau đó chọn sẵn bước chưa đạt. Tự luyện vẫn mở mọi bài, không dùng log cá nhân để quyết định đường đi.
7. Đạt bước con chỉ lưu tiến độ bước; đạt bài làm thẳng mới đóng đúng mục tiêu đó. Trượt khi luyện lại không xóa dấu đạt. Bằng chứng mới sau cutoff vẫn có thể tạo nhu cầu luyện lại.

Công thức ưu tiên lỗi/tốc độ và số thẻ được giữ theo policy từng chế độ; việc thay đơn vị tổng hợp từ nhóm sang mức sẽ có thể thay danh sách gợi ý. Cần replay kiểm thử trước khi triển khai, không hứa kết quả giống selector cũ từng thẻ.

## Khi người chơi luyện hết thì sao?

- Nếu không còn nhu cầu hợp lệ ở bất kỳ bài/mức nào: home hiện “Bạn đã hoàn thành các mục tiêu hiện tại”, cho chơi lại chế độ hoặc tự chọn luyện. Không sinh một mục tiêu giả chỉ để lấp thẻ.
- Không tự bắt học hết83bài mới gọi là hết mục tiêu. Mục tiêu xuất phát từ những vấn đề quan sát được trong game.
- Nếu có log mới cho thấy một dạng lại vướng: xét lại theo đúng policy đang có và cutoff của dạng đó. Thành tích đã đạt vẫn giữ.
- Luyện hết5fact lũy thừa2 không tự chuyển sang lập phương khi không có nhu cầu tương ứng; người chơi vẫn tự chọn lập phương được.

## Thành tích và bài dở cũ

- Giữ lịch sử, badge và kết quả nhóm cũ như bằng chứng lịch sử.
- Không nhân một kết quả18/20của nhóm thành ba kết quả đạt mới. Kết quả nhóm cũ không chứng minh từng thành viên đạt ngưỡng của bài riêng.
- Session đã bắt đầu giữ version/N/ngưỡng/budget đã khóa; không cắt giữa chừng hoặc biến bài20câu thành bài5câu khi resume.
- Tiến độ bài không thay đổi phạm vi có thể được nối bằng bảng tương thích rõ ràng; không xóa toàn bộ tiến độ để đổi contentVersion.
- Các bài mới/mức mới có completion và cutoff riêng. Migration cụ thể còn cần thiết kế và fixture; bản nội dung chưa thực hiện migration.

## Benchmark và N

Bản review ghi mốc làm thẳng hiện có từ `d` theo thư viện, không sáng tạo lại d. Hồ sơ Leo Tháp có budget trong contract riêng: khi nối phải dùng đúng budget đã khóa, không thay bằng mốc thư viện trong trang review.

Dạng thường giữ20câu/pass18 ở từng bài có chấm. Nhân11 giữ đúng ba bài và mốc hiện có2,1s /3,3s /3,9s. Các dòng giải thích như “kiểm tra lại” không tự trở thành một bài20câu mới.

Đối với các miền nhỏ thuộc phạm vi Huy cho ngoại lệ, N bằng số fact của miền và ngưỡng ceil(0,9×N) đang là **đề xuất**, chưa được duyệt. Việc phơi lộ đáp án trong hướng dẫn rồi chuyển sang bài đo hữu hạn phải có hợp đồng rõ; không tự coi câu vừa xem là câu mới độc lập. Các bước chấm mới cũng cần kiểm tra kho và phân bổ benchmark theo recipe được duyệt trước khi code.

## Điểm cần sửa khi triển khai sau review

- Resolver source/method/domain dùng chung cho selector, routing, evidence filter, completion và cutoffs.
- Selector tổng hợp/rank ở đúng mức trước top-K; giữ policy mode và guard Leo Tháp.
- Catalog/card có ID bài ổn định; thẻ nhỏ cho biết chế độ mà cùng một bài đang hỗ trợ.
- Session/result/path/progress hỗ trợ N/min theo bài, không hardcode20/18cho các ngoại lệ.
- Migration version có chủ đích; giữ bài dở và lịch sử.
- Acceptance: đạt S3không đóng S5; đạt SQ13-19không đóng SQ20-29; mức20–29nhận cả S4/S7; đạt25%không đóng75%; replay không xóa pass; hết nhu cầu không lấp mục tiêu; log mới mở lại đúng scope; tower inverse không bị route nhầm.

## Nguồn code đã đọc

- `work/tower-practice-staging/server/training.ts` — operationGoals/withMethod.
- `server/trainingOperationBlueprints.ts` — groups/resolveOperationScope.
- `server/trainingOperationGoals.ts` — completion key/evidence cutoff.
- `server/trainingTower.ts` — scope hợp lệ và chọn mục tiêu Leo Tháp.
- `server/trainingOperations.ts` — hợp đồng session,20/18và đóng mục tiêu.
- [Quyết định ngoại lệ đã chốt](../../docs/decisions/2026-10-24-practice-small-domain-exceptions.md).

**Trạng thái:** content/mapping đề xuất; không thay selector, game, database, tiến độ người chơi hoặc deploy.

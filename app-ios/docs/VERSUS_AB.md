# A/B 1v1 theo cặp — versus-pairs-v1

## Quyết định 27/10/2026: kết thúc B, trở về luật A

Huy quyết định bỏ đấu máu B (vs7) dựa trên tín hiệu pilot; đây là quyết định sản phẩm, không phải kết luận thắng/thua thống kê. Runtime server chỉ dùng vs6 cho mọi phòng/trận mới, kể cả cặp cũ ở B, thiếu credential, client cũ và tài khoản preview huydepzai. Client hiện có hỗ trợ vs6 nên không cần binary iOS mới.

Dừng tạo assignment/encounter/match thử nghiệm mới. Giữ nguyên bảng assignment, kết quả và lịch sử; metadata `stopped-at` được ghi một lần lúc backend mới khởi động. Admin chặn mở main, ẩn form và đọc outcome tối đa tới mốc dừng; cặp chưa đủ 168 giờ khi dừng tiếp tục ghi rõ thiếu cửa sổ, không tự trưởng thành sau đó. Tracking và lịch sử ván thường vẫn hoạt động với nhãn legacy ngoài A/B.

Không xóa code combat/đo lịch sử để còn đọc dữ liệu và kiểm thử tương thích. Triển khai dùng shutdown hiện có: thông báo server_update/hủy ván dở, không gán thắng giả và không giữ phòng qua restart. Không hứa tiếp tục ván đang chơi xuyên deploy. Trạng thái push/deploy thực tế ở CURRENT.md và báo cáo release hub. Các mục bên dưới mô tả thiết kế thử nghiệm trước khi dừng.

## Quyết định hiện hành

Một so sánh sản phẩm: A = vs6, B = vs7. Không đổi đề/adaptive, luật máu/lực/hồi, combo/âm, solo/nhóm/mastery/NQ. Giữ `versus-combat-v1` và các báo cáo cũ để đọc lịch sử; bảng mới `versus-pairs-v1` là nguồn chính cho thiết kế đo theo cặp. App `2026-10-16-versus-pairs`; server vẫn nhận mọi nhãn trước, gồm versus-feedback. Không build/upload binary iOS trong đợt này.

Server ghi assignment khi đủ hai người trong phòng, trước sẵn sàng/đếm ngược. Cặp không bắt đầu hoặc không hoàn thành trận nào vẫn có mặt với số 0. Ghi start trước phát gói bắt đầu, terminal idempotent và lần đầu có thao tác hợp lệ; không ghi nội dung đáp án vào bảng đo. Encounter ghi từng lần đủ hai người; đấu lại trong cùng phòng giữ encounter, thay resultId.

Phân ngẫu nhiên bằng SHA-256 của salt đợt đo và hai danh tính đã sắp xếp, ngưỡng 128/256: xác suất 50/50, không ép số đếm bằng nhau. Assignment được lưu và tra alias nên cùng cặp giữ nhánh qua đổi phòng, reconnect/restart và khách đăng nhập. Hai người cùng luật. Chỉ hỗ trợ vs6 → legacy; thiếu credential → unassigned/vs7; tài khoản huydepzai được server xác minh → cả phòng preview/vs7, ngoài A/B.

## Pilot và kế hoạch đo chính

Mở pilot khi migration chạy lần đầu; không tự gộp dữ liệu cũ thành một đợt 7 ngày mới. Pilot kiểm tra log/định danh, cả A/B, unassigned, lỗi và SRM. Admin có form **Chốt trước khi bắt đầu đo chính**, yêu cầu pilot ít nhất 24 giờ và có cặp ở cả hai nhánh; chủ game xác nhận đã kiểm tra chất lượng log. Không tự nhận pilot ít người là đủ lực thống kê.

Form chốt mức tăng tối thiểu đáng triển khai (%), số cặp đủ 7 ngày cần có mỗi nhánh, số ngày tuyển (7–180), cơ sở cỡ mẫu/xử lý người chơi nhiều cặp. Kế hoạch bất biến sau khi lưu, timestamp server; khóa trước lúc tuyển mẫu chính. Không tự đặt ngưỡng kinh doanh thay chủ game. Có gợi ý cỡ mẫu từ pilot gộp hai nhánh khi có đủ 168 giờ: `ceil(2*(1.96+0.84)^2*variance/(mean*MDE/100)^2)`, chỉ là xấp xỉ cặp độc lập, alpha 5%, power 80%; phải xét người trùng cặp và phân phối lệch/nhiều số 0. Không mặc định gợi ý này là cỡ mẫu đã chốt.

Pilot và main có salt khác nhau để điều kiện “chưa thấy vs7” không thừa hưởng việc đã bị gán B trong pilot/lịch sử. Đây là hai pha của cùng so sánh, không chạy nhiều thử nghiệm nhỏ. Cặp đang ở phòng pilot giữ nhánh tới khi rời; khi đủ hai người trong phòng mới sau mốc main, nhận assignment main. Sau đó giữ nhánh main cho mọi lần đấu lại. Không trộn outcome pilot vào mẫu main trước mốc assignment main. Trải nghiệm trước lúc main được chụp vào snapshot, không xóa hoặc giả vờ chưa tiếp xúc.

Hết lịch tuyển không thêm cặp mới vào mẫu chính, vẫn chơi và lưu lý do after_enrollment. Các cặp đã vào mẫu tiếp tục được đo đủ 168 giờ. Chờ hết hạn tuyển + 7 ngày, đủ cỡ mẫu của cả hai nhánh, SRM không báo lỗi mới mở số chính/lift trong bảng mới. Nếu thiếu mẫu, giữ trạng thái chưa đủ; không tự kéo dài, đổi ngưỡng, chọn bản thắng hoặc dừng khi B dẫn.

## Mẫu và chỉ số

Chụp trước gán: owners/thiết bị, số trận 1v1 đã bắt đầu của mỗi người, cặp mới/từng đấu, bằng chứng đã thấy vs7, trạng thái kiểm thử và lý do ngoài mẫu. Cặp mới nghĩa là chưa có trận trong lịch sử đã ghi, không khẳng định lịch sử trước lúc có tracking.

Mẫu chính có hai định danh ổn định, hai client hỗ trợ vs7 (và vs6), ngoài preview/test và không có bằng chứng thấy vs7 trước assignment. Nguồn bằng chứng gồm lịch sử server trước migration, phòng vs7 đã được gán sau migration và tracking. Những người từng vào vs7 kể cả preview được đánh dấu riêng. Dữ liệu cũ thiếu không chứng minh chưa từng thấy.

Chỉ số chính = tổng trận server hoàn thành trong `[assignment, assignment + 168 giờ]` / số cặp đủ 168 giờ của mẫu chính, gồm 0 trận. Mỗi match ID một lần, không nhân hai theo client. Ván bắt đầu nhưng chưa hoàn thành trong cửa sổ không vào tử số. Chưa đủ 168 giờ nằm hàng chờ riêng. Không dùng D7 theo lịch thay cửa sổ 168 giờ.

Phụ: tỷ lệ cặp hoàn thành trận thứ hai, bắt đầu trận thứ hai, ngày Việt Nam có thao tác và số ngày quay lại sau ngày gán (không tính ngày đầu), tỷ lệ từ đủ hai người tới qua đếm ngược, thời gian chờ. Bảng cặp mới/từng đấu đều đọc A và B, chưa tách thành thí nghiệm riêng.

Bảo vệ: bỏ chủ động; disconnect/hủy/restart/server_update/account_deleted/question_pool_exhausted; thiếu terminal. Lỗi sau gán không làm cặp biến mất khỏi mẫu số: chỉ trận finish mới tăng tử số. Giữ các cặp có lỗi để tránh lọc hậu nghiệm theo ảnh hưởng của phiên bản; đọc tỷ lệ lỗi riêng.

Toàn game: cộng lượt có nhập/thành công/phút input-active của cả hai người qua mọi chế độ và riêng các chế độ ngoài 1v1, trong cùng cửa sổ. Nối owner bằng cookie/credential đã xác minh, không dựa tên hay owner do client tự khai. Một người trong nhiều cặp có thể được tính trong nhiều hàng; không cộng các hàng làm tổng người duy nhất. Thiếu mã thiết bị không loại cặp có danh tính ổn định khỏi mẫu chính; được ghi riêng. Cặp thiếu dữ liệu toàn game của một người hoặc thiếu inputActiveMs hiện riêng, không coi là 0. Không đưa heartbeat/finish sau mép 168 giờ vào. input-active vẫn là thời gian hiện màn trong 30 giây sau thao tác, không phải chú ý trực tiếp.

Lẫn nhánh xét người tham gia nhiều cặp/preview, giữ trong mẫu ITT và báo riêng; không lọc sau gán để làm đẹp kết quả. Chưa có kiểm định tác động đã điều chỉnh phụ thuộc mạng cặp, không tự tuyên bố nhân quả/thắng chỉ từ mức tăng mô tả.

## Chất lượng, vận hành và dữ liệu riêng

SRM dùng số cặp gán, không phải trận/người: toàn bộ cặp A/B hợp lệ, mẫu chính và mỗi nhóm mới/từng đấu. Nhị thức hai phía p=0,5, mẫu >1000 dùng xấp xỉ chuẩn hiệu chỉnh liên tục; ngưỡng cảnh báo p<0,0005. Cờ test theo snapshot hoặc cờ hiện hành đều loại và báo riêng. unassigned luôn ngoài A/B, lý do thiếu credential được hiển thị, không suy thành nhóm B.

Các bảng versus_study_* độc lập với bảng tracking/runs/rating cũ; backup SQLite hiện hành bao gồm cả bảng mới. Import bằng chứng lịch sử một lần, init lặp không đóng trận live. Khi tiến trình server thật khởi động, các match/encounter còn mở được đánh dấu server_restart; không dựng lại trận hoặc ghi thắng giả. Chỉ một replica.

Xóa tài khoản ẩn danh cả alias/owner trong snapshot, inputs; bỏ mapping thiết bị và event-owner của đúng người. Bỏ pair hash cũ để tránh nối ngược danh tính, giữ dữ kiện trận/đối thủ. Không thu số nhập, mật khẩu hoặc token trong dữ liệu đo.

Báo cáo mới dùng toàn đợt và mốc “đọc tới”, không áp dụng bộ lọc nguồn/app/cohort của bảng cũ; điều này được ghi ngay trên admin. Báo cáo cũ vẫn còn nguyên và không phải nguồn kết luận chỉ số chính mới.

## Kiểm chứng

`test:versus-pairs`: mẫu số 0, 168 giờ, biên thời gian, alias/đấu lại, lịch sử, nhánh ngoại lệ/đã thấy/test, all-game/thiếu đo, restart, SRM, khóa kế hoạch và ẩn danh.

`test:versus-pairs-net`: HTTP/WebSocket thật trên server và DB tạm; gán trước sẵn sàng, rời trước chơi, đấu lại giữ nhánh, start/input/terminal, admin auth và nối tracking khách. Giữ toàn bộ hồi quy gameplay/tracking cũ. Không chạy bot/stress trên production.

Đã kiểm tra: 46 script hồi quy trên DB/server tạm; stress mới bao gồm 3.500 cặp cùng 7.000 thiết bị/231.000 sự kiện dưới heap 384 MiB; TypeScript app/server, export web và thao tác admin pilot → kế hoạch main trên Chrome ở 1280×900 và 390×844. Dữ liệu/số lift trong ảnh kiểm thử là fixture, không phải production; chưa có kết quả hiệu quả của thử nghiệm thật.

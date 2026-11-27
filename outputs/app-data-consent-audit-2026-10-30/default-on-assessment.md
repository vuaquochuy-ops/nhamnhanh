# Có thể mặc định bật analytics của Nhẩm Nhanh không?

Đánh giá 30/10/2026, khoảng19:18 VN. **Kết luận kỹ thuật và đánh giá căn cứ; không phải xác nhận pháp lý/Apple phê duyệt. Chưa đổi runtime hoặc quyết định phát hành.** Phạm vi: source và luồng đã inventory, pháp luật VN hiện hành và cơ chế ngoại lệ Apple; không chứng nhận toàn bộ23thịtrường.

## Kết luận theo đúng ý nghĩa của “mặc định bật”

1. **Giữ nguyên toàn bộ tracking hiện tại và bật ngay, chỉ thêm chữ legitimate interest vào privacy: chưa có căn cứ đủ để chọn.** Luồng có visitor bền vững, account/owner joins, attribution, hành trình chi tiết, survey profile và retention chưa giới hạn. Không bán dữ liệu và không dùng quảng cáo là yếu tố tốt, không tự tạo ngoại lệ.
2. **Mặc định xử lý phần thực sự cần để chơi/chấm/lưu/sync/luyện/bảo vệ dịch vụ: có hướng căn cứ rõ hơn**, khi nội dung dịch vụ/thỏa thuận và disclosure hợp lệ, dữ liệu đúng mục đích và giới hạn cần thiết. Không cần một lựa chọn analytics riêng cho mỗi command chức năng. Không đồng nghĩa mọi trường trong bảng research/training đều cần thiết.
3. **Mặc định có một lớp thống kê giới hạn từ dữ liệu chức năng đã được phép xử lý: có hướng khả thi cần thiết kế lại**, thay vì thu thêm telemetry cá nhân cho mọi màn/nút. Cần giữ đúng mục đích/phạm vi của nguồn; aggregate thực sự hạn chế khả năng nhận diện và không đưa raw record qua AI/SDK ngoài. Đây là phương án đề xuất, chưa triển khai hay chứng nhận mọi phép tính đều miễn consent.

## Căn cứ đã kiểm tra trực tiếp

- Apple5.1.1(ii) chấp nhận căn cứ không consent theo GDPR/luật tương tự nếu đáp ứng đầy đủ luật đó. Không có yêu cầu mọi app phải dùng modal hoặc thẻ analytics riêng; ATT chỉ có phạm vi riêng.
- Luật91/2025/QH15: Điều9 yêu cầu đồng ý tự nguyện/từng mục đích, không suy từ im lặng; Điều11(3) cho phân tích/tổng hợp từ nguồn được phép xử lý; Điều19 liệt kê ngoại lệ, có thực hiện thỏa thuận, không thiết lập một căn cứ thương mại chung tương đương GDPR6(1)(f).
- Điều14 không biến việc khử nhận dạng thành giấy phép thu raw trước đó. Điều38 miễn một số nghĩa vụ cho doanh nghiệp nhỏ/khởi nghiệp/siêu nhỏ, không miễn quy định đồng ý. Điều39 chỉ bảo lưu các đồng ý/thỏa thuận hợp lệ trước khi luật có hiệu lực; không có bằng chứng áp dụng được cho telemetry hiện tại.
- NĐ356/2025: Điều4(1)(l) liệt kê dữ liệu theo dõi hành vi sử dụng dịch vụ trên mạng trong nhóm nhạy cảm; Điều6 cấm mặc định đồng ý, yêu cầu lưu bằng chứng và thông báo tính nhạy cảm khi xin consent tương ứng. **Phân loại luồng hành vi gắn người dùng của game vào nhóm đó là suy luận áp dụng từ nội dung rộng của quy định, không phải kết luận riêng của cơ quan quản lý về Nhẩm Nhanh.**

Nguồn gốc và trang đọc: [Luật91 bản ký](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/7/91qh.signed.pdf), trang2,4,6–11,22–23; [NĐ356 bản ký](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/356-nd.signed.pdf), trang2–6; [Apple5.1.1–5.1.2](https://developer.apple.com/app-store/review/guidelines/#data-collection-and-storage). Luật/NĐ hiệu lực01/01/2026 theo trang văn bản Chính phủ. Đọc ảnh render trực tiếp do PDF scan không có text; OCR Vision đã lỗi và **không dùng output lỗi làm bằng chứng**.

## Đánh giá các đường có thể dùng

| Đường | Đánh giá với Nhẩm Nhanh |
| --- | --- |
| Chỉ dùng nội bộ/không quảng cáo | Giảm ảnh hưởng riêng tư, thuận lợi khi cân bằng lợi ích. Không tự miễn căn cứ xử lý ban đầu |
| Legitimate interests kiểu GamoVation | Có thể cân nhắc ở nơi luật cho phép. Không chuyển căn cứ EU/UK thành ngoại lệ VN bằng cách chép policy;23vùng lần kiểm gần nhất cóVN, khôngEU/UK |
| Thực hiện thỏa thuận dịch vụ | Hợp lý cho xác minh ván/kết quả, lưu tài khoản/tiến độ, tiếp tục bài, phòng chơi và xử lý yêu cầu. Không đủ chứng minh sự cần thiết của mọi screen/layout/share funnel, UTM, survey profiling |
| Đã ghi trong Điều khoản/Privacy | Là disclosure, không tự chứng minh đồng ý hợp lệ hoặc sự cần thiết. Nhét analytics không liên quan vào điều kiện chơi không giải quyết mục đích/căn cứ |
| Hash/bỏ user_id | Không đủ: visitor/owner/attempt/timestamp/source vẫn nối được. Không gọi là anonymous |
| Phân tích/tổng hợp từ nguồn hợp lệ | Hướng nên ưu tiên theo Điều11(3), đồng thời giữ giới hạn mục đích và bảo vệ. Không lấy quyền phân tích một nguồn để thu thêm một nguồn telemetry chưa có căn cứ |
| Doanh nghiệp nhỏ/khởi nghiệp | Điều38 không miễn Điều9/11. Không dùng quy mô nhỏ để mặc định đồng ý |
| Người dùng cũ/không bấm từ chối | Không chứng minh consent mới; không được lật lựa chọn denied đã có trên thiết bị. Chuyển căn cứ chỉ để né một lần từ chối là vấn đề khác, chưa được phép làm |

### Bài kiểm tra legitimate interests sơ bộ

Đây là bài đánh giá minh họa theo ba yếu tố; **không phải đang chọn UK GDPR làm căn cứ cho người dùng VN**. [ICO hướng dẫn hiện hành](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/a-guide-to-lawful-basis/legitimate-interests/), [EDPB legal bases](https://www.edpb.europa.eu/sme/be-compliant/process-personal-data-lawfully_en).

- **Mục đích:** cải thiện độ khó, lỗi và khả năng sử dụng có lợi ích thực; không cần phủ nhận giá trị analytics. Nhẩm Nhanh không có luồng quảng cáo liên công ty trong source đã rà.
- **Sự cần thiết:** một phần mục tiêu có thể đạt bằng kết quả/tiến độ đã có. D1/D7 chính xác trên tất cả lượt mở cần một dạng định danh nối thời gian, nhưng việc muốn có100%mẫu không tự là căn cứ pháp lý. Cần đánh giá từng mục tiêu, không giả định mọi event hiện có cần thiết.
- **Cân bằng/quyền:** thuận lợi ở mục đích nội bộ, không dữ liệu gõ ngoài game, không quảng cáo. Bất lợi ở ID bền/account linking, log chi tiết, retention chưa cóTTLchung, survey có tuổi/free text, luồngGoogle riêng và chưa có cơ chế phản đối rõ ở bản đang phát hành. Các yếu tố này đòi hỏi thu hẹp, retention, disclosure, quyền phản đối và đánh giá trẻ em trước khi có thể kết luận tích cực ở một thị trường cho phép LI.
- **Kết quả:** ngay cả khi một lớp analytics tối giản vượt qua cân bằng, vẫn phải giải quyết câu hỏi đầu tiên: luật áp dụng có cho căn cứ đó không? Không có quyền chọn luật nước ngoài chỉ vì app khác sử dụng.

## Giữ những số liệu nào theo hướng hạn chế thu thêm?

Sourcebackend `b5a8ae593d9a06b5d54c7801ddccee92e63e3f10`, checkout `work/web-login-feedback-20261029`. Không kéo database/snapshot người chơi trong đánh giá này.

| Số liệu muốn giữ | Nguồn có sẵn/đường đề xuất | Giới hạn phải công bố |
| --- | --- | --- |
| Số ván hoàn thành hợp lệ, cơ cấu mode, phân phối điểm/thời gian/đúng-sai | `runs`, `guest_tickets.result`, verified result/evidence; aggregate không xuất danh tính | Chỉ ván server nhận/xác minh; không phải mọi lượt mở hoặc mọi lần bắt đầu thực sự |
| Tỷ lệ qua bậc, kết quả bài, phần đang vướng | Mastery/training states và bằng chứng được giữ vì chính tính năng | Không nhân bản toàn bộ command thành nghiên cứu nếu không cần |
| Độ khó/kỹ năng | Aggregate từ kết quả hợp lệ khi có đủ skill/timing, thay bản sao `skill_stats` độc lập | Không suy giá trị thiếu bằng0; tối thiểu hóa question/time chi tiết trong output |
| Retention có chơi | Có thể thiết kế cohort từ account/owner và ngày có ván hợp lệ vốn cần cho lưu/luyện | Định nghĩa mới theo account/owner, không phải toàn bộ visitor; web/app/guest/claim dễ trùng hoặc đổi ID. Chưa viết query/chứng minh đủ coverage |
| Chất lượng dịch vụ | Request/errors tối thiểu, latency/availability của endpoint cần thiết | Không dùng nhãn diagnostics để duy trì `client_error` visitor profile vô hạn |
| Màn nào được mở, click-through, thoát giữa màn, đổi keyboard, nguồn link→return profile | Không đủ tái tạo từ kết quả chức năng | Giữ trong lớp consent; hoặc bỏ/đo lại theo một căn cứ được xác lập riêng. Không hứa dashboard cũ giữ nguyên |

Các bảng/đường quan trọng: `server/accounts.ts:50` runs/tickets; `server/runStorage.ts:18` guest_tickets(owner,started,result...); `server/training.ts:42,44,51` requests/evidence; `server/research.ts:41` raw event stream; `src/account/track.ts` visitor/queue; `server/libraryMeasure.ts:15` bản sao đo bổ sung; `public/privacy.en.html:6` analytics chưaTTLchung. Bản ghi idempotency giữ để retry có thể rất chi tiết; phải đánh giá nhu cầu/thời hạn trước khi gọi toàn bộ nó là necessary.

## Điều kiện để triển khai hướng mặc định có giới hạn

1. Chốt danh mục command/dữ liệu cần cho dịch vụ và căn cứ/thông báo tương ứng; không gọi toàn bộ telemetry là necessary. Dữ liệu chức năng phải tiếp tục độc lập consent nghiên cứu.
2. Đặt phép thống kê trên nguồn được phép xử lý, trả aggregate, tách khỏi raw action pipeline. Kiểm soát purpose/field/joins/retention và đầu ra để không tái nhận dạng; không coi hash/IDrandom là anonymous.
3. Giữ consent riêng cho luồng hành vi bổ sung nếu vẫn muốn dữ liệu đó. Server phải thực thi lựa chọn, gồm log thư viện/attribution/survey; cần chứng cứ consent (mục đích/phiên bản/thời điểm/cách rút), không chỉ một giá trị AsyncStorage. Đọc quy định thông báo sensitive trước khi chốt copy phát hành.
4. MLKit vẫn là nhánh cần đánh giá riêng; không thuộc blanket first-party default hoặc switch. Không tuyên bố không bên ngoài nào nhận dữ liệu; dịch vụ hạ tầng khác vai trò với bên dùng metrics riêng.
5. Cập nhật policy/labels/retention theo hành vi thật và kiểm thử; không tự xóa raw lịch sử/migrate database/đổi vùng/đảo lựa chọn cũ khi chưa chốt phương án.

Đây là đề xuất cần kiểm chứng mục đích/căn cứ từng nguồn. Không nói toàn bộ analytics aggregate luôn miễn consent: Apple còn nhắc cả anonymous usage, và việc thu ban đầu vẫn cần căn cứ. Với luồng nghiên cứu hiện tại, **chưa có đường bật hết mặc định một cách vững chắc cho VN**. Có đường giữ dữ liệu chức năng và xây lớp đo phù hợp trên nguồn hợp lệ, không cần bỏ toàn bộ việc đo dữ liệu.

## Trạng thái sau phân tích

Native vẫn `codex/app-store-consent-20261030`, nền `dc1fa43` +5fileUIpending đã có từ trước; thẻ compact giữ nguyên. Backend checkout phát hành `b5a8ae5` sạch, không sửa. Chỉ bổ sung tài liệu/context; không đọc credential/playerdata, không build/test runtime mới vì không sửa runtime, không commit/push/deploy/TestFlight hay sửa Apple. Chưa có quyết định sản phẩm mới chọn default-on.

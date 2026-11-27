# Ghép công việc luyện tập hiện tại với hướng luyện theo thao tác

**Contentv2 xử lý kho đã có local:** theo yêu cầu tiếp nối của Huy,13 dạng được biên soạn lại bước và sáu miền hữu hạn có nhóm theo rule. Điểm tiếp tục là [báo cáo sửa kho](../../outputs/practice-operation-pool-fix-2026-10-23/README.md), không gửi lệnh sang hai chat nguồn.



**Cập nhật sau bàn giao:** Huy yêu cầu triển khai cơ chế cho Nước Rút/Cháy Não ngay tại chat này. Đã tạo checkout tích hợp riêng `work/practice-operation-v1`, ghép hai nguồn và triển khai runtime v1; không giao lệnh hai chat, sửa checkout nguồn hay deploy. [Báo cáo](../../outputs/practice-operation-implementation-2026-10-23/README.md) là điểm tiếp tục hiện tại. Các phân vai/chưa-code bên dưới là trạng thái lịch sử lúc viết bàn giao.

Ngày 23/10/2026. Bản hướng dẫn/bàn giao trong chat guide; chưa giao lệnh sang chat khác, chưa sửa ứng dụng hoặc deploy. Huy giữ vai trò thiết kế/build. Các phân công và thứ tự dưới đây là đề xuất của Codex.

Nguồn hiện hành: [rule chungv1](../product/practice-operation-rules.md). Huy chấp thuận mẫu Nhân11 rồi yêu cầu khung chung cho mọi dạng:20 câu/bước/pass18 đúng độc lập đủ nhanh, neo60% câu đích rồi phân bổ. [Mẫu Nhân11](../product/practice-m4-pilot.md) giữT2.100/3.300/3.900ms. Codex hệ thống hóa mặc định H/trọng số/quota/sàn thanh, có ghi rõ là thiết kế khởi tạo. Không dùng phương ánP1/C2/C3 hoặc dđích3,2 lịch sử. Chưa có65blueprint mới hoặc thay đổi runtime/deploy.

## 1. Nguồn dùng chung

Đọc [quy tắc đang review](../product/practice-operation-rules.md) trước. Đây là nơi sở hữu thiết kế mới; tài liệu này chỉ mô tả khoảng cách và cách tích hợp. [Decision nguồn](../decisions/2026-10-23-practice-operation-path.md) phân biệt hướng Huy yêu cầu với các con số do Codex đề xuất.

Đã đọc các lượt gần nhất của hai chat được Huy dẫn:

| Chat | Trạng thái theo chat và tài liệu nguồn | Dùng tiếp |
| --- | --- | --- |
| **Triển khai Nhẩm Nhanh lên staging** — `01a1633b-e068-7160-a064-a89dc68636e4` | Release UI/path `489b0a8`, SUCCESS 17:04:39 VN, HTTPS 17:05:40 VN; chưa nghiệm thu trực quan. Không đổi số câu/benchmark. | Timeline đủ chặng, hướng dẫn tùy chọn, câu mới sau hướng dẫn, chơi liên tục, kết quả và resume. |
| **Hoàn thiện cơ chế luyện tập** — `01a1629d-4ab7-7292-b3c7-40fbbf23f67f` | Thư viện 65 dạng/119 chặng/270 kiểu và mục tiêu Cháy Não đã có local trong `game-staging/`; chưa commit/push/deploy phần này. | Bộ sinh câu, lời giải, phân loại dạng, logic gợi ý và các kiểm tra tương thích. |

Bằng chứng: [release UI](../../outputs/staging-ui-flow-fix-2026-10-23/release.md), [thư viện local](../../outputs/blitz-complete-library-2026-10-23/README.md). Đây là các mốc nguồn, không phải lần kiểm tra live mới trong lượt tổng hợp.

## 2. Thay phần nào

| Thành phần | Cách khớp với hướng mới |
| --- | --- |
| Phân tích rào cản/chọn dạng | Giữ quyết định đã chốt theo đúng mode. Đầu ra là dạng cần luyện và lý do; nối vào đường luyện chung. Không mở lại selector trong việc đổi path. Không coi selector Leo Tháp đã implement chỉ vì thiết kế nhắc ba mode. |
| Thư viện 65 dạng | Tái sử dụng sinh câu và lời giải sau khi kiểm tra miền. 119 chặng/270 kiểu không mặc nhiên trở thành các bước tư duy mới. |
| Chia A/B, đúng một câu mỗi kiểu | Biên soạn lại bước theo thao tác phải tự làm, các kết quả được cho sẵn và bước ghép. Một biến thể số không tự trở thành một bước. |
| Học độ đúng → mixed → speed riêng | Với đường mới, mỗi bước có đích đúng/nhanh và một điều kiện chuyển bước. Không mặc định thêm mixed/speed để thi lại cùng gate. Policy cũ vẫn có phiên bản riêng. |
| Số câu/chấm bộ | Cấu hình riêng cho đường mới. Rule chung mới dùng20 câu mỗi bước/pass18 đúng độc lập đủ nhanh. Miền khác cần blueprint hợp lệ; không đủ20đề độc lập thì báo thiếu, không tự lặp/rút bộ/bỏ24h. |
| Thời gian | Theo hướng mới, lấy T60% của câu đích hiện tại rồi phân bổ khoản tính/đọc/nhập. Mẫu Nhân11 v1 dùng T2.100/3.300/3.900ms; không gán cùng dđích cho mọi bước hoặc đếm hai lần đọc/nhập. Xem file mẫu để phân biệt mốc đạt T với toàn thanh B và trạng thái bộ số. |
| Giao diện chơi | Dùng QuestionBoard, NumPad, thanh, submit và feedback đang có. Hiển thị nhiệm vụ đang luyện, tiến độ bộ và chuyển bước; không tạo một vòng chọn catalog mới sau mỗi bước. |
| Tiến độ và dữ liệu | Tái sử dụng hạ tầng lưu, nhưng khóa phiên bản nội dung/cách chấm. Giữ lịch sử cũ, không đổi completion A/B thành đạt các bước mới hoặc 18/20. |

Luật mode thật và benchmark Nước Rút/Cháy Não hiện có không tự bị thay bởi mốc luyện chung mới. Hoàn thành luyện không tự ghi thành tích qua bàn của mode thật. Tự luyện tiếp tục tự chọn, không dùng log cá nhân/M/probe chọn đường.

## 3. Mẫu Nhân 11 để Huy review

Một đường liên tục: chọn Nhân 11 → nhân 10 → cộng thêm số ban đầu → tự làm Nhân 11 → kết quả toàn đường.

| Bước | Đề minh họa | Cần cấu hình |
| --- | --- | --- |
| Nhân 10 | `23 × 10 = ?` | Miền n, trọng số1; T2.100/B3.500ms theo mẫuv1. |
| Cộng thêm | `340 + 34 = ?` | Cho sẵn10n; trọng số3 theo scope có nhớ; T3.300/B5.500ms. Không gán nguyên C8. |
| Làm thẳng | `46 × 11 = ?` | Không cho trung gian; Tđích=600+1.800+1.500=3.900ms; B6.500ms/dM4=2,5 giữ nguyên. |

Mỗi bước: chuẩn bị ngắn → chơi câu mới → đúng/sai với feedback → mở hướng dẫn khi cần → tự làm câu mới → kết quả bộ → sang bước kế nếu đạt, hoặc luyện lại bước hiện tại. Câu đã sai/đã xem lời giải không được sửa thành bằng chứng đúng độc lập. Bộ đếm câu chính phải rõ, không kéo dài đến khi tích đủ số câu đúng.

Đừng dùng ví dụ vừa hướng dẫn làm câu chấm tiếp. Khi hướng dẫn bước 2, không bắt người chơi tự làm lại nhân 10 như một điều kiện ẩn của bước đó. Phép tích hợp mới yêu cầu giữ cả hai thao tác.

## 4. Phân vai đề xuất cho hai chat

**Chat Hoàn thiện cơ chế luyện tập: sở hữu nội dung và cấu hình quy tắc.** Trước hết lập cấu hình Nhân 11: miền đề, thao tác, đầu vào được cho, cơ cấu câu, lời giải, bảng tham chiếu c/h/g và nguồn/giả định. Sau review mới lập ma trận 65 dạng: một thao tác, nhiều thao tác, phương pháp thay thế, miền nhỏ và phần chưa thể gán thời gian. Không tự áp ba bước cho mọi dạng hoặc tự điền d thiếu bằng d đích.

**Chat Triển khai Nhẩm Nhanh lên staging: sở hữu tích hợp luồng và cách chấm.** Tiêu thụ cấu hình đã review; thêm phiên bản đường mới, chấm theo từng câu, feedback/help, chuyển bước, kết quả, save/resume và giao diện chơi. Không tự biên soạn lại hệ số benchmark hoặc nhân rộng 65 dạng trong lúc làm mẫu. Chuẩn bị bản local để Huy review; xuất bản cần theo yêu cầu phát hành riêng của Huy.

Hai chat dùng chung một cấu hình đã khóa; một checkout tích hợp có người chịu trách nhiệm. Các file chồng nhau như `trainingEngine.ts`, `types.ts`, `TrainingScreen.tsx` và `PracticePath.tsx` do bên tích hợp sửa sau khi nhận cấu hình, tránh hai chat cùng thay engine/flow với hai cách hiểu.

## 5. Thứ tự thực hiện khi Huy giao triển khai

1. Chốt bản cấu hình Nhân 11 đủ để chơi: ba bước, 20 câu mỗi bước và pass18/20 đã được Huy xác nhận; thời gian c/h/g, cơ cấu đề, xử lý timing gián đoạn và luật hết thanh cần được ghi tường minh. Có thể làm khung cấu hình/giao diện trước, nhưng không gọi số tạm là benchmark đã duyệt.
2. Đối chiếu nguồn tích hợp: checkout UI sạch `/private/tmp/nham-ui-flow-fix-20261023` ở `489b0a8`; `game-staging/` ở nền `a0d2db2` có nhiều sửa local của thư viện/Blitz/UI. Đọc diff và chuyển có chọn lọc phần cần dùng; không reset, blanket-add hoặc merge toàn bộ working tree.
3. Thêm policy/nội dung mới có version riêng, thử riêng Nhân 11. Không đổi hằng `PRACTICE_BATCH` 8/7 toàn cục thành 20/18; không âm thầm đổi các phiên cũ.
4. Cho Huy chơi xuyên suốt ba bước bằng giao diện game. Review câu đầu, đúng, sai, hướng dẫn, retry, chuyển bước và nghỉ/resume. Sửa mẫu cho tới khi rõ rồi mới mở rộng.
5. Áp công thức chia bước cho từng dạng trong ma trận 65, kiểm tra miền đề và benchmark từng bước. Miền căn 8 đề/lũy thừa 2 chỉ 5 đề chính cần quyết định ôn lặp hoặc độ dài riêng; không lặp giả hoặc tự bỏ cửa sổ 24h để đủ 20.
6. Chạy kiểm tra đúng phiên bản, kiểm tra giao diện rồi chuẩn bị release staging riêng. Không ghép production/native; việc bàn giao hiện tại không phải lệnh deploy.

## 6. Điều kiện review mẫu

- Ba bước đo đúng ba nhiệm vụ; phần được cho sẵn đúng với bước. Bước cuối bỏ hỗ trợ và không bị cộng lại như thao tác thứ ba trong thời gian.
- Câu đúng nhanh, đúng chậm, sai và được hỗ trợ có trạng thái phân biệt. Ngưỡng dùng số đo gốc; t bằng mốc 60% không đạt điều kiện strict.
- Theo mẫu20/18 đã chốt: dừng sau 20 câu chính; 18 câu cùng đúng/đủ nhanh đạt, 20 đúng nhưng chỉ 17 đủ nhanh chưa đạt. Không lấy câu nhanh bù câu chậm qua mean.
- Feedback/hướng dẫn không nằm trong thời gian trả lời. Timing gián đoạn có cách xử lý riêng, không tự gọi là sai toán.
- Sau hướng dẫn có câu mới, không cấp credit câu đã lộ. Retry không xóa bước đã đạt, không tạo câu trả nợ ngoài thiết kế.
- Lưu/resume giữ đúng câu, bước, policy và mốc đã khóa. Phiên 8/7 cũ tiếp tục dùng cấu hình cũ; lịch sử cũ không bị reset hoặc cấp nhầm hoàn thành mới.
- Kiểm tra chơi trực quan trên desktop/mobile khác với API test. Ghi rõ mức kiểm thử, không suy hiệu quả học từ test chức năng.

## 7. Lời nhắn để Huy dùng ở từng chat

Cho **Hoàn thiện cơ chế luyện tập**:

> Đọc CURRENT.md, docs/product/practice-operation-rules.md, docs/product/practice-m4-pilot.md và docs/engineering/practice-operation-alignment.md. Hướng mới là luyện thao tác thành phần rồi làm thẳng trên một đường chung của dạng. Dùng thư viện đã làm làm nguồn, trước hết cùng tôi hoàn thiện cấu hình ba bước Nhân11. Tôi đã chốt20 câu mỗi bước/pass18/20 đúng độc lập đồng thời đủ nhanh. Tôi đã chọn hướng neo vào mốc60% câu đích và cho phép ước lượng phân bổ ban đầu; mẫuNhân11 và rulechungv1 đã ghi trong spec. Khi giao triển khai, xác minh mẫu trước rồi biên soạn blueprint các dạng theo cùng rule, báo rõ phần thiếu kho/miền, không coi119chặng cũ là bước tư duy mới.

Cho **Triển khai Nhẩm Nhanh lên staging**:

> Đọc CURRENT.md và hai tài liệu trên. Trước hết đối chiếu bản UI 489b0a8 với thư viện local để chỉ ra phần dùng lại và phần cần đổi theo đường thao tác. Dùng cấu hình mẫuNhân11 và rulechungv1 làm nguồn khi tôi giao triển khai; giữ các phiên và benchmark cũ, không sửa 8/7 toàn cục. Đích review là một lượt chơi liên tục qua ba bước bằng component game hiện có. Chưa deploy ở bước bàn giao này.

Hai lời nhắn được soạn để Huy chủ động điều phối; Codex chưa gửi chúng sang hai chat.

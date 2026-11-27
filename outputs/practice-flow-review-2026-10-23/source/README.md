# Nhẩm Nhanh

Game tính nhẩm cho web và điện thoại, gồm Nước Rút, Cháy Não, Leo Tới Nóc, đấu 1v1 và Đua nhóm.

Phân tích dữ liệu mới: chạy `python3 scripts/pull-analytics.py` trước khi đọc `work/analytics/latest.sqlite`. Thiết lập quyền chỉ đọc một lần trong [hướng dẫn kết nối dữ liệu](docs/ANALYTICS_ACCESS.md); không cần khóa quản trị cho các lần phân tích sau.

## Leo Tới Nóc (Zen mới)

- Bắt đầu tầng 1 với 3 tim. Mỗi tầng: 8 câu đúng, rồi một câu trùm.
- Sai, bỏ qua hoặc hết thanh tốc độ đến **NGU**: mất đúng 1 tim cho câu đó, mất combo. Hiện đáp án câu trước, chuyển câu ngay; hiệu ứng không khóa bàn phím.
- Hết 3 tim kết thúc lượt. Hạ trùm thưởng 500 điểm và hồi 1 tim, tối đa 3.
- Điểm theo độ khó, tốc độ tương đối với thời gian của câu và combo (thưởng có giới hạn). Tầng cao có dạng câu mới và thời gian ngắn hơn.
- Kỷ lục riêng cho luật Leo Tới Nóc, kết quả điểm/tầng và link thách đấu có cùng seed. XP Hành trình trước đây vẫn được giữ trong bộ nhớ của người chơi, không ảnh hưởng luật xếp điểm.
- Kỷ lục lưu trên thiết bị và đồng bộ vào tài khoản khi ván đã được server chấm; xem **Ngôi đền não to**.

## Đua nhóm

- Phòng 2–8 người, cùng bộ đề chính, đua 30 câu và toàn bộ câu phạt, giới hạn 3 phút.
- 3 tim; sai/bỏ qua/chạm NGU mất 1 tim. Server tự chấm cả đáp án và hết giờ.
- Combo 5 gửi 1 câu phạt cho người gần phía trước; người dẫn đầu nhắm người sau. Sau khi nhận đòn có 3 giây bảo vệ khỏi đòn mới.
- Câu phạt phải giải đủ, không cộng điểm và không tạo đòn. Đòn không trực tiếp trừ tim.
- Về đích trước hoặc là người cuối cùng còn sống thì thắng. Hết giờ: người sống xếp trước, xét số câu còn lại rồi điểm. Người bị loại xếp theo thời điểm bị loại; tất cả chết thì ghi "Không ai về đích".
- Người bị loại có thể theo dõi và luyện tập riêng. Cả phòng bấm sẵn sàng để đấu lại.
- Mất kết nối/rời phòng được tính là bị loại; hiện chưa khôi phục trận cũ khi kết nối lại.
- Điểm nhóm chỉ là thống kê trận, không gộp với bảng điểm Leo Tới Nóc.

## Chạy trên máy khi phát triển

- App: `npm ci && npm run web`.
- Server: `cd server && npm ci && npm start`.
- Kiểm tra luật sinh tồn: `cd server && npm run test:survival` (không cần server).
- Kiểm tra 1v1: `cd server && npm test` (server đang chạy).
- Kiểm tra nhóm: `cd server && TEST_SERVER_URL=ws://localhost:3001 npm run test:group`.
- Kiểm tra TypeScript: `npx tsc --noEmit` và `npx tsc --noEmit -p server/tsconfig.json`.

## Bản online

- Web trên Vercel, cấu hình trong `vercel.json`.
- Đặt `EXPO_PUBLIC_SERVER_URL=wss://<địa-chỉ-railway>` khi build web.
- Server 1v1 và Đua nhóm dùng chung một dịch vụ Railway, cấu hình `railway.json` và `server/Dockerfile`.
- Trang kiểm tra server: `https://<địa-chỉ-railway>/health`.
- Push lên GitHub kích hoạt cập nhật theo các kết nối triển khai đã cấu hình. Bản Đua nhóm cần cả web lẫn server được cập nhật.

## Điều khiển

Gõ phím số để nhập đáp án, Delete/Backspace xoá một số, Space xoá hết, Tab bỏ qua câu. Điện thoại dùng bàn phím số trên màn hình.

### Tài khoản và bảng xếp hạng

- Đăng ký mới bằng tên hiển thị, email bắt buộc và mật khẩu tối thiểu 8 ký tự; tên đăng nhập tự tạo. Email được lưu ngay, dùng đăng nhập bằng email và mật khẩu; không gửi mã xác minh. Tài khoản cũ vẫn đăng nhập bằng tên đăng nhập. Tên hiển thị và kỷ lục được công khai trên bảng xếp hạng.
- Mật khẩu băm bằng scrypt với salt riêng; phiên đăng nhập dùng cookie HttpOnly/Secure, hết hạn sau 30 ngày; đăng xuất vô hiệu hóa phiên trên server. Có giới hạn thử đăng nhập và kích thước yêu cầu.
- SQLite trên **Railway volume `/data`**, tự lấy `RAILWAY_VOLUME_MOUNT_PATH`; dữ liệu còn nguyên qua deploy. `DB_PATH` chỉ dùng khi chỉ định vùng lưu bền vững khác. Production không có volume sẽ trả 503 cho API tài khoản, vẫn phục vụ multiplayer.
- Vercel chuyển tiếp `/api/*` sang Railway để cookie ở cùng domain trang game. Web local gọi HTTP server trực tiếp; native dùng địa chỉ server đã cấu hình.
- Mỗi ván tài khoản được server cấp seed và mã ván; server tái tạo câu hỏi, chấm lại đáp án và điểm, kiểm tra thời gian, tránh lưu trùng. Cơ chế này kiểm tra kết quả sửa tay, chưa ngăn bot tự giải câu hỏi.
- Nước Rút xếp thời gian hoàn thành 20 câu tăng dần, gồm phạt. Cháy Não và Leo Tới Nóc xếp điểm giảm dần. Mỗi tài khoản có một hàng, lấy kỷ lục tốt nhất; đồng hạng sắp theo tên đăng nhập. Top 50 mọi thời gian, gộp kỷ lục tốt nhất qua mọi phiên bản độ khó; không xoá thành tích cũ.
- Ván khách mới cũng có seed/ticket xác thực và cookie khách 30 ngày. Đăng ký hoặc đăng nhập ngay sau ván tự chuyển tất cả ván khách đã chấm trên trình duyệt này vào tài khoản, kể cả ván còn chờ gửi. Nhật ký tự gửi lại khi có mạng; ván bị từ chối giữ lại để xem và bấm **Đồng bộ**, không báo mất ván chung chung. Ván thách đấu/ngoại tuyến giữ ở hồ sơ riêng, không vào bảng/NQ chính thức. Ván trước tính năng này không có toàn bộ nhật ký nên không thể dựng lại lịch sử lượt chơi.
- Thanh đầu trang máy tính có Chơi đơn, Đấu 1v1, Đua nhóm, Xếp hạng, Đăng nhập/Tài khoản. Điện thoại có lối vào ở đầu menu.
- Bảng **Bục vinh danh** có ba vị trí đầu, hạng cá nhân kể cả ngoài top 50, mục tiêu vượt người kế tiếp, tiến độ 60 câu để xếp NQ, thẻ kỷ lục cá nhân ngay phía trên bục và bộ lọc xem từng phiên bản.
- Kiểm tra chuyển ván khách/hàng đợi: `cd server && npm run test:guest && npm run test:queue`.
- Kiểm tra API/database và replay cả ba chế độ: `cd server && npm run test:accounts` (dùng database tạm, tự xóa). Không dùng dữ liệu thật để chạy test.

## Distribute và đọc hành vi

1. Mở `https://nham-nhanh.vercel.app/admin` (hoặc `/admin` trên Railway), nhập `ADMIN_TOKEN` đã dùng trước đây. Báo cáo đợt thử xuất hiện trước số liệu cũ.
2. Trong **Tạo link riêng cho bài đăng**, điền mã như `g01_p01`, tên group, Game/Toán, thông điệp và chiến dịch. Chọn **Điểm đến**: **Màn hình chính** hoặc **Nước Rút — vào chơi ngay**. Link Nước Rút bỏ qua menu; người mới vẫn xem thẻ hướng dẫn trước ván đầu tiên. Mỗi bài/điểm đến mới dùng mã mới; link đã tạo giữ nguyên điểm đến. Link nhận được là `https://nham-nhanh.vercel.app/r/g01_p01`. Không cần khai báo biến môi trường mới.
3. Tự mở link, chơi một ván, bấm lời mời cá heo trên nút Chơi lại để thử khảo sát A. Trong danh sách thiết bị, bấm ID để xem dòng thời gian; dùng ID thiết bị hoặc tài khoản để đánh dấu Kiểm thử. Ghi chú cũng dùng để nhớ lần bạn chủ động rủ/nhắc người chơi.
4. Đăng link vào group. Đọc bảng theo bài và theo tuổi/động lực; chọn khoảng ngày tuyển người mới và ngày cuối quan sát. Nguồn đầu giữ nguyên, nguồn từng lần vào có trong dòng thời gian. Khách và tài khoản cùng được đo; ID trình duyệt không phải một người duy nhất trên mọi thiết bị.
5. **Chơi ≥3 ngày/7 ngày** dùng mẫu số người đã đủ bảy ngày từ ngày chơi đầu theo UTC+7. **Quay lại** cần ván bắt đầu vào ngày khác, chỉ mở web không đủ. Chế độ chính dùng thời gian màn hình game hiện; chế độ cuối tính theo từng phiên đã đóng hoặc im lặng 30 phút. Ván đóng tab đột ngột có thời gian đến nhịp cuối (~20 giây), không suy đoán lý do rời.

Khảo sát **A2** mở rộng A1 (tuổi + lý do thử), xuất hiện sau ván hoàn thành đầu tiên, trên nút chơi lại/đấu lại; không chặn chơi. Chỉ ghi “đã thấy” khi đầu thẻ vào vùng nhìn thấy. Bỏ qua thì không hỏi lại trong phiên/ngày đó; nhắc tối đa một lần vào ngày khác, tính cả lượt mời A1; đã trả lời A2 thì không hỏi lại. **B/C chưa có lịch tự động**, thời điểm gửi do chủ dự án quyết định sau. Nút **Góp ý** luôn mở từ màn chính và kết quả.

Sự kiện mới có mã sự kiện, phiên, ván, thời điểm, phiên bản tracking và luật chơi; gửi lại khi mất mạng với mã chống trùng. Hàng đợi trên thiết bị giữ tối đa 1.000 sự kiện trong 7 ngày, ưu tiên đầu/cuối ván. Không lưu IP trong dữ liệu nghiên cứu. Các bảng `research_*` tự tạo trên SQLite volume hiện có; dữ liệu cũ giữ lại trong mục số liệu cũ và không trộn vào mẫu đợt distribute.

Yêu cầu tới link bao gồm bot xem trước (HEAD không ghi); **game tải được** mới xác nhận app đã chạy. Nguồn link chuyển tiếp vẫn là bài gốc, không xác nhận thành viên group. Bảng theo bài đếm ID duy nhất; bảng tài khoản đếm ván có đăng nhập lúc ghi sự kiện. Những thiết bị/tài khoản đánh dấu kiểm thử bị loại khỏi báo cáo mới. Kiểm tra: `cd server && npm run test:research`.

## Độ khó hiện tại

Luật hiện tại (2026-10-08, hồi phục ở mọi chế độ): Nước Rút `s6`, Cháy Não `b7`, 1v1 `vs5`, Leo Tới Nóc `t2`/kho `tower-v2`, Đua nhóm `g2`. Chung ngân hàng 65 dạng, bỏ `2¹²` (S3 chỉ 2⁷–2¹¹), không có căn bậc ba/trung bình cộng. `progression.ts` giữ mức đề, số bước đã củng cố, ba câu đúng hồi phục và số sai liên tiếp. Tám câu đầu d mục tiêu=1.2+0.15n; sau đó d=2.25+0.375 ln(1+(n−7)/2.5). Quy đổi L=1+99 log10(d/1.2), trần 100; chưa sai thì câu 8 ở L28.03, câu 20 ở L39.07. Mỗi lỗi/bỏ qua hạ round(2+max(0,L−20)×0.12+2×min(3,sai liên tiếp−1)), tối đa 16, sàn L1. Ba câu đúng tiếp giữ mức, rồi tiếp tục bước tăng theo số bước đã củng cố, không nhảy về đích cũ. Sai chuyển câu ngay, dấu câu/thời gian được cập nhật cả dự đoán lẫn server. Tầng tháp/thành tích đã kiếm không giảm; tim, thưởng trùm và điểm phạt giữ nguyên. Đồng hồ tháp/nhóm co chậm theo log, sàn hệ số 1.

Bộ chọn đề không vượt d mục tiêu, không tụt d khi level không giảm, bước tăng thực ≤30%; bám mức gần mục tiêu phía dưới, giảm lặp trong sáu câu và tránh cùng dạng liên tiếp khi còn lựa chọn. C5b/M4a ở d=2.8 lấp khoảng tới d=3.0. Cùng seed + cùng chuỗi kết quả → cùng đề; khác chuỗi sai → có thể khác đề. NQ `nq1` giữ nguyên; mỗi dòng nhật ký luật mới là một câu, ván khách cũ đã chấm vẫn nhận vào tài khoản bằng cách đọc log theo luật cũ. Kỷ lục cũ vẫn tính vào bảng mặc định và kỷ lục cá nhân; link mới Sprint v15, Blitz v16, tháp v14. 1v1/nhóm kiểm tra phiên bản trước khi chơi. D vẫn là ước lượng cần chỉnh bằng người chơi thật.

Ứng dụng nguyên tắc củng cố và hồi phục giữa thử thách trong [The Level Design Book — Pacing](https://book.leveldesignbook.com/process/preproduction/pacing); các con số là quyết định riêng của game, chưa phải đo lường người thật. Mô phỏng 2.000 seed ở năm chế độ: 460.000 bước xử lý, không tụt d khi đúng và không có câu vượt mục tiêu. Ví dụ vùng khó: L60 → sai → L53 → sai → L45; ba câu đúng giữ L45, câu thứ tư L45.10. Kiểm tra engine, NQ, nhập nhanh, replay, tài khoản và WebSocket trước khi push.

Trong admin, bảng Link để đăng cho phép lưu **Mốc distribute (giờ Việt Nam)** khi bài được duyệt. Bật **Từng nguồn: chỉ tính từ mốc distribute** để đọc nhóm mới sau mốc; truy cập trước mốc có bảng riêng, phễu chung vẫn theo khoảng ngày. Bấm **Đánh dấu trình duyệt này là kiểm thử** để loại máy đang dùng (máy khác dùng ID trong bảng thiết bị). **Đã chạm / gõ** và **Đã nhập số** bắt đầu đo từ bản cập nhật, không suy diễn lại lịch sử hoặc coi là xác minh bot.

Trong mỗi dòng **Link để đăng**, bạn có thể bổ sung hoặc sửa **Link bài đăng** và **Ghi chú**, rồi bấm **Lưu bài đăng & ghi chú**. Hai ô có thể để trống lúc tạo và cập nhật sau; lưu không đổi mã link hay số liệu tracking. Ghi chú tối đa 2.000 ký tự, link bài đăng tối đa 500 ký tự.

Email khôi phục bắt buộc cho tài khoản mới; xin góp ý bằng email chỉ khi người chơi tích đồng ý riêng. Số điện thoại xin góp ý vẫn tự nguyện. Xem tại admin → **Liên hệ xin feedback (riêng tư)** → **Xem liên hệ xin feedback**; bảng xếp hạng không có các thông tin này.

### Khảo sát A mở rộng

Lời mời cá heo “Cho tôi sin góp ý!” hiện trên nút chơi lại sau hiệu ứng kết quả ở chơi đơn, 1v1 và đua nhóm. Người chơi bấm một lần mở cùng một form gồm cả bốn câu chọn và câu hỏi mở; có thể bỏ câu, gửi phần đã trả lời hoặc đóng ngay. Bốn chiều: thú vị, độ khó, nhập đáp án và muốn chơi tiếp; một câu góp ý mở; tuổi/lý do chỉ hỏi phần còn thiếu. Khách không cần đăng ký.

Giữ A1 và tổng giới hạn hai lượt mời qua A1/A2, lần sau ở ngày và phiên khác. Thẻ góp ý cá heo cho phép mở chủ động mà không tiêu thêm lượt mời. B/C chưa tự bật. Admin mục “Khảo sát A mở rộng · A2” có phễu thấy/mở/đóng/gửi, phân bố theo chế độ với mẫu số riêng cho từng câu, góp ý nguyên văn và số người bắt đầu ván sau khi gửi. Câu bỏ trống không tính điểm thấp; chưa chơi lại không tự suy ra mất hứng. Kiểm thử: `cd server && npm run test:survey`.

Thẻ góp ý chủ động màu vàng kèm cá heo mở cùng form đầy đủ ở màn chính và các màn kết quả. Người chưa chơi và người đã gửi A vẫn góp ý được. Admin giữ phản hồi đầu trong A2 và các lần thêm trong “Góp ý chủ động thêm”, không ghi đè dữ liệu cũ hay tăng mẫu số A.

### Ngôi đền não to

Màn kỷ lục nay mang tên **Ngôi đền não to**. Bục ba vị trí đầu dùng dữ liệu thật, mỗi chế độ có điện riêng. Khi vừa lập kỷ lục, lần mở ngôi đền tiếp theo trong phiên chọn đúng chế độ và chào bằng **VÃI! KỶ LỤC MỚI**; hiệu ứng chỉ phát một lần, còn thẻ kỷ lục mới và trạng thái lưu vẫn hiện để đọc. Khách được vinh danh thành tích trên thiết bị; đăng ký/đăng nhập để đưa ván đã xác thực lên đền. Chơi không có mạng hoặc thách đấu vẫn thuộc hồ sơ riêng.

## Hai cách lấy lại tài khoản (2026-10-15)

**Có email đã lưu:** Đăng nhập → Quên mật khẩu? → nhập email → nhận link để tự đặt mật khẩu mới. Link dùng một lần, hạn 30 phút, giữ tài khoản/kỷ lục/NQ. Cần cấu hình dịch vụ gửi thư trên Railway như phần dưới.

**Chưa có hoặc không dùng được email:** bấm nút cùng tên dưới form email để mở tên đăng nhập còn nhớ + số điện thoại. Người làm game tra soát, xác nhận rồi tự gửi mật khẩu mới qua số đó.

### Hỗ trợ thủ công qua số điện thoại

Người chơi vào **Đăng nhập → Quên mật khẩu? → Chưa có hoặc không dùng được email?**, nhập tên đăng nhập còn nhớ (có thể gần đúng) và số điện thoại. Form nói rõ người làm game tự tra soát rồi gửi tên đăng nhập và mật khẩu mới qua số điện thoại; không gửi ngay tự động. Gửi yêu cầu chưa đổi tài khoản hoặc ảnh hưởng kỷ lục.

1. Mở `/admin`, nhập khóa quản trị. Bấm **Xem yêu cầu lấy lại tài khoản** ở khối riêng; không cần chờ báo cáo engagement.
2. Xem tên còn nhớ, số điện thoại, thời gian và mã yêu cầu. Bấm **Tra tài khoản**, có thể tìm bằng tên đăng nhập, tên hiển thị hoặc email. Thông tin người yêu cầu tự khai chưa xác minh; tự đối chiếu và liên hệ hỏi thêm khi cần.
3. Khi đã tra soát đúng chủ tài khoản, chọn đúng tài khoản, tích xác nhận rồi bấm **Tạo mật khẩu mới để gửi thủ công**. Thao tác này thay mật khẩu cũ, thu hồi các phiên/link reset của đúng tài khoản; kỷ lục và NQ giữ nguyên.
4. Sao chép tên đăng nhập/mật khẩu mới rồi **tự gửi qua số điện thoại** người chơi cung cấp. Hệ thống không gửi SMS/email. Mật khẩu rõ chỉ hiện trong phản hồi cấp, không lưu trong DB; sao chép trước khi tải lại trang. Nếu mất phản hồi, tải lại danh sách và dùng **Tạo lại mật khẩu mới** sau tra soát (mật khẩu vừa cấp trước đó hết hiệu lực).
5. Sau khi tự liên hệ/xử lý xong, bấm **Đánh dấu đã xử lý**. Có bộ lọc để xem lại các yêu cầu đã xử lý.

Yêu cầu lưu trên SQLite volume trong bảng riêng, không đưa tên/SĐT/mật khẩu vào analytics, bảng xếp hạng hoặc liên hệ xin feedback. Không tự gắn số tự khai vào tài khoản. Kiểm thử `cd server && npm run test:manual-recovery` bằng DB tạm.

## Tạo link đặt lại mật khẩu thủ công (luồng admin cũ vẫn giữ)

1. Mở `/admin`, nhập mã quản trị và tải số liệu như bình thường.
2. Ở đầu phần báo cáo, tìm **Giúp người chơi quên mật khẩu**. Nhập đúng **tên đăng nhập**, bấm **Tạo link đặt lại mật khẩu**.
3. Sao chép link và gửi riêng cho đúng chủ tài khoản sau khi xác nhận với họ. Link dùng một lần, hết hạn sau 30 phút. Tạo lại thay link cũ.
4. Người chơi mở link, tự nhập mật khẩu mới hai lần, lưu rồi đăng nhập lại. Mật khẩu có 8–128 ký tự. Kỷ lục, NQ và các ván đã lưu giữ nguyên.

Tạo link chưa đổi mật khẩu hoặc đăng xuất ai. Khi lưu mật khẩu mới, các phiên đăng nhập cũ của riêng người chơi này bị thu hồi; người khác không bị ảnh hưởng. Luồng admin không tự gửi email/SMS hoặc tự đăng nhập; form Quên mật khẩu có cả tự đặt qua email và yêu cầu thủ công qua số điện thoại ở trên. Mã nằm ở phần `#` và được gỡ khỏi URL khi mở form; nếu tải lại trang, mở lại link gốc. Không xem hoặc lưu mật khẩu gốc. Kiểm thử bằng `cd server && npm run test:password-reset` trên database tạm.


## Combo, âm thanh và mã phòng (2026-10-13)

- Giữ bàn phím cảm ứng **789 / 456 / 123**. Mã phòng **1v1 và Đua nhóm là 6 chữ số**, ô vào phòng mở bàn phím số.
- Mỗi câu đúng làm tiếng/dấu combo tăng cảm giác giữ chuỗi. Các mốc **5 / 10 / 15 / 20 / 30** có tên và điểm nhấn riêng; sau 30 vẫn có nhịp đổi tiếng nhưng giới hạn số hạt và âm lượng.
- Sai có nhãn đỏ, phạt và chuỗi bị đứt; hết giờ có **NGU! HẾT GIỜ**. Nhạc hạ ngắn để nghe lỗi rõ hơn. Hiệu ứng câu cũ chạy cùng câu mới, bàn phím không phải chờ.
- Admin thêm **Chơi lại nhanh và trung vị theo người chơi**, **Combo và phản hồi · feel-v2**, **Phiên bản luật trong mẫu đang đọc**. Trung vị tính theo thiết bị; chơi lại nhanh là bắt đầu cùng chế độ trong 30 giây sau khi rời. Không chơi lại ngay không đồng nghĩa bỏ game. Các chỉ số combo/lỗi chỉ dùng ván có phiên bản đo mới, ghi rõ số ván đã kết thúc có dữ liệu; không suy ra combo 0 từ dữ liệu cũ.
- Kiểm tra riêng: `cd server && npm run test:feel`. Đợt này giữ nguyên độ khó, điểm và kỷ lục.

## Email khôi phục và đăng nhập (2026-10-14)

- Đăng ký mới bắt buộc email; lưu trực tiếp để đăng nhập bằng email và mật khẩu, không gửi mã xác minh. Tài khoản cũ vẫn dùng tên đăng nhập. Email khôi phục tách khỏi liên hệ xin feedback, chỉ dùng xin feedback khi người chơi đồng ý riêng.
- Tài khoản cũ chưa có email được nhắc bằng popup một lần theo tài khoản, có thể bỏ qua. Mốc nhắc lưu server và trên thiết bị; chỉ hiện ở menu/tài khoản, không cắt ngang trận. Có thể bổ sung hoặc sửa email trong hồ sơ. Email feedback cũ chỉ gợi ý trong ô nhập, không tự gắn vào tài khoản.
- Mỗi email khôi phục chỉ thuộc một tài khoản. Đổi email vô hiệu link reset cũ; không gộp tài khoản, không sửa/xóa kỷ lục/NQ. Người chơi cần nhập đúng email của mình vì chưa xác minh quyền sở hữu khi lưu.
- `recovery_emails`, `recovery_prompts`, `recovery_request_limits` tạo thêm trên SQLite volume. Bản thử trước dùng cột `verified` được đổi tên thành `created`, giữ dữ liệu, không hiển thị là đã xác minh. Email không xuất hiện trên bảng công khai/tracking. Admin → **Email khôi phục (riêng tư)** xem riêng trạng thái đã lưu.
- App phân biệt đang kiểm tra phiên, lỗi kết nối và khách thật. Lỗi tải `/api/me` tự thử lại sau 2/4/8/16/30 giây; khôi phục khi trở lại tab hoặc có mạng. Phản hồi phiên cũ đến muộn không ghi đè lần đăng nhập/đăng xuất mới.

### Cấu hình gửi link đặt mật khẩu qua email

Form email là lựa chọn tự lấy lại mật khẩu. Yêu cầu hỗ trợ thủ công là nhánh dự phòng khi chưa có hoặc không dùng được email.

1. Cấu hình Resend và tên miền gửi thư theo hướng dẫn chính thức: https://resend.com/docs/dashboard/domains/introduction.
2. Trên Railway, thêm `RESEND_API_KEY` (khóa chỉ có quyền gửi thư) và `ACCOUNT_MAIL_FROM` (địa chỉ trên tên miền gửi đã xác minh). Không đưa khóa vào Git hoặc biến `EXPO_PUBLIC_*`.
3. Admin → **Email khôi phục (riêng tư)** kiểm tra cấu hình, rồi thử nhận link bằng hộp thư của chủ dự án. Có khóa chưa chứng minh thư vào inbox; kiểm tra cả thư rác và nhật ký giao thư.

Đăng ký/lưu email/đăng nhập không phụ thuộc dịch vụ thư. Khi chưa cấu hình, yêu cầu quên mật khẩu báo chưa sẵn sàng và hướng dẫn hỗ trợ thủ công. Link đặt mật khẩu dùng một lần, hạn 30 phút; không gửi lại mật khẩu gốc, không tự đăng nhập. Reset giữ nguyên ID/kỷ lục/NQ và thu hồi phiên của đúng tài khoản.

Server gửi thư qua API HTTPS Resend, chờ tối đa tám giây, không log link. `ACCOUNT_MAIL_TEST_URL` chỉ dành cho hộp thư giả lập ngoài production. Test `test:recovery`, `test:accounts`, `test:feedback`, `test:password-reset`, `test:guest`, `test:queue` và `npm test` bằng DB tạm.


### Engagement chi tiết và bố cục bàn phím

Menu có nút **⌨** ở góc phải trên cùng, tài khoản có thẻ chọn **789 ở trên** / **123 ở trên**. Không cần đăng nhập, lựa chọn nhớ trên thiết bị; mặc định cũ giữ nguyên.

Admin thêm **Engagement chi tiết · bổ sung**: hành trình, màn hình, đường vào chủ động/tự động, cách dừng, điểm ngắt theo tiến độ/dạng/bậc/lỗi, sau kết quả, tài khoản, chẩn đoán input và D1/D7. Bộ lọc engagement không thay bảng cũ. Bộ lọc ngày chung chọn cohort đến lần đầu, đọc hành vi tới mốc kết thúc. `page_exit` không chứng minh thoát chủ động; “mất dấu” chỉ nghĩa quá 60 giây chưa thấy sự kiện cuối. Mốc đầu ghi schema mới hiện trên bảng; dữ liệu cũ thiếu trường không điền 0. Quay lại D1/D7 phải bắt đầu ván đúng ngày, hết ngày theo UTC+7 mới tính mẫu số. Kết quả nhập không thay kết quả chấm chính thức; multiplayer có dự đoán/hiệu chỉnh. Không lưu nội dung phím hay thông tin khôi phục trong analytics.

Kiểm tra thêm `cd server && npm run test:engagement`; giữ các kiểm thử hiện có. Đo trong RAM và gửi gộp theo heartbeat/cuối ván. Chưa đo độ trễ vẽ trên máy thật; phản hồi nhà cung cấp nhận email không phải xác nhận đã giao thư.
# Cập nhật phát hành 16/10/2026

Đã bổ sung chống sập WebSocket, tách báo cáo nặng khỏi tiến trình game, lưu nhật ký ván không chờ HTTP cũ, index database, backup/health và xóa tài khoản theo yêu cầu người chơi. Luật chơi, NQ, mastery v3 và các lớp tracking giữ nguyên. Xem [vận hành và phục hồi](docs/OPERATIONS.md), [chuẩn bị App Store và phần còn cần chủ tài khoản](docs/APP_STORE.md). Đây chưa phải bản IPA đã ký hoặc bản đã được App Review duyệt.

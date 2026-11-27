import json,pathlib
OUT=pathlib.Path(__file__).resolve().parent
r=json.loads((OUT/'aggregate.json').read_text());a=r['first_game'];b=r['first_sprint'];scope=r['scope']
num=lambda n:f'{n:,}'.replace(',','.')
pct=lambda n:f'{n:.1f}'.replace('.',',')+'%'
short=lambda name:name.replace('Học sinh lớp','Lớp')
lines=['# Phân phối danh hiệu ở ván đầu — 31/10/2026','',
       f"Snapshot **{r['snapshotAtVN']}**; event server nhận cuối **{r['lastReceivedAtVN']}**.",'',
       f"Mẫu chính: **{num(a['classified'])} thiết bị/trình duyệt có ván game đầu tính được danh hiệu**, gồm {num(a['classified_by_mode']['sprint'])} Nước Rút và {num(a['classified_by_mode']['blitz'])} Cháy Não. Mỗi thiết bị một ván, chọn first start xuyên toàn bộ 5 chế độ, giữ lịch sử trước schema mới. Không thay ván đầu chưa hoàn thành bằng ván hoàn thành sau.",'',
       '## Bảng chính — ván đầu của game','',
       'Tỷ lệ chung chia cho mẫu chính; hai cột cuối chia riêng theo số ván Nước Rút/Cháy Não trong mẫu. Đây là danh hiệu trong game, không phải lớp học hay phép đo trình độ học vấn thực.','',
       '| Danh hiệu | Thiết bị | % chung | % Nước Rút | % Cháy Não |',
       '|---|---:|---:|---:|---:|']
for t in a['distribution']:
    lines.append(f"| {short(t['title'])} | {num(t['devices'])} | {pct(t['pct'])} | {pct(t['by_mode']['sprint']['pct'])} | {pct(t['by_mode']['blitz']['pct'])} |")
elite=sum(t['devices'] for t in a['distribution'][12:]);mode=max(a['distribution'],key=lambda t:t['devices'])
lines+=['',f"Đông nhất: **{short(mode['title'])}**, {num(mode['devices'])}/{num(a['classified'])} = {pct(mode['pct'])}. Thủ khoa trở lên: **{num(elite)}/{num(a['classified'])} = {pct(100*elite/a['classified'])}**.",'',
        '## Độ phủ và phần không xếp vào bảng','',
        f"Có {num(scope['first_recorded_devices'])} thiết bị có start trong research_events; loại {scope['legacy_predecessor_excluded']} có start cũ hơn trong bảng events. Còn {num(a['first_starts'])} ván đầu được xét. Bảng danh hiệu chỉ gồm {num(a['classified'])} ván đủ điều kiện, không đại diện chắc chắn cho toàn bộ người đã bắt đầu.",'',
        '| Trạng thái ván đầu | Thiết bị |', '|---|---:|']
status_names=dict(classified='Tính được danh hiệu — mẫu bảng chính',other_mode='Leo Tháp / 1v1 / Đua nhóm: không dùng thang lớp–Thủ khoa',quit='Có quit trước finish',no_terminal='Chưa thấy finish hoặc quit',no_question_details='Có finish nhưng thiếu log theo câu',missing_duration='Có finish và log nhưng thiếu thời gian kết quả chính xác',finish_without_first_input='Có finish nhưng thiếu first_input',under_4_correct='Dưới 4 câu đúng: game không gán danh hiệu',title_hidden_tier_above_1='Ván đầu Nước Rút ở bậc >1: UI production nguồn đang ẩn danh hiệu')
for k,n in a['status'].items():lines.append(f"| {status_names.get(k,k)} | {num(n)} |")
lines+=['',
        '- Ván không có danh hiệu/thiếu dữ liệu không được gán Lớp 1 hoặc 0 điểm. Chưa có terminal không tự có nghĩa người chơi đã bỏ game.',
        '- Thiết bị/visitor không phải người duy nhất. Không gộp guest và tài khoản hoặc các máy theo suy đoán.',
        f"- research_flags hiện có {scope['test_flag_rows']} dòng, không loại thêm test. Có thể lẫn QA/test chưa được đánh dấu; kết quả không được gọi là toàn bộ người chơi thật đã xác minh.",
        '- Dữ liệu cũ thiếu telemetry được để thiếu; mẫu nghiêng về các ván có đầy đủ đo lường. Không diễn giải tỷ lệ này là phân phối mọi người mới trong toàn lịch sử.',
        '- Đây là danh hiệu tính lại từ kết quả ván, không phải trường title được log trực tiếp. Không dùng NQ hoặc kỷ lục cá nhân thay danh hiệu ván.',
        f"- Có result_view tương ứng ở {num(a['result_view_observed'])}/{num(a['classified'])} ván xếp loại. Đối chiếu duration finish/result_view Nước Rút: {a['duration_view_mismatch']} sai khác >1ms.",'',
        '## Định nghĩa và công thức','',
        '- Chọn first start xuyên sprint/blitz/zen/versus/group, kiểm tra bảng events lịch sử; áp current test flags theo visitor hoặc user_id trước phân tích.',
        '- Cần first_input và terminal đầu là finish; ràng buộc đủ log n=1…questionNo, không xung đột, correct/wrong khớp counter finish; skipped khớp nếu schema có field đó.',
        '- Hàm computeRating: tổng trọng số câu đúng / số phút × (correct/(correct+wrong))². Trọng số là 0,75×d khi câu có skill+d; nhánh fallback theo level dùng [1;1,45;2;2,7;3,4]. Bỏ qua không tự cộng vào wrong ở mẫu số công thức.',
        '- Nước Rút dùng duration kết quả có phạt từ finish.resultValue, hoặc result_view.resultValue cùng play. Không lấy ms wall-clock/activeMs làm duration kết quả.',
        f"- Nguồn duration trong mẫu chính: {json.dumps(a['duration_sources'],ensure_ascii=False)}. Cháy Não thiếu resultValue chỉ được khôi phục đúng 60.000ms khi rules b7/b8, theo config và lịch sử source; không dùng điểm result_view làm duration.",
        '- Thang danh hiệu hiện tại và logic tính đã có từ trước thời kỳ log chi tiết; source rank.ts thay đổi cuối tại a29c334 ngày03/10, trước những ván đủ telemetry. Thang mới trên staging không được coi là production; rule ẩn title ở Nước Rút >bậc1 theo ResultScreen c2e6ebf được giữ.',
        '- Bảng chính là ván đầu được ghi nhận, không chứng minh người đó chưa chơi ở thiết bị khác hoặc trước khi tracking có mặt.','',
        '## Bảng phụ — lần đầu chơi riêng Nước Rút','',
        f"Định nghĩa khác bảng chính: lấy first start Nước Rút của từng thiết bị, kể cả trước đó đã chơi chế độ khác. {num(scope['first_sprint_recorded'])} thiết bị có start Nước Rút, loại {scope['legacy_sprint_predecessor_excluded']} có lịch sử Nước Rút sớm hơn; còn {num(b['first_starts'])}. Tính được danh hiệu ở **{num(b['classified'])}** ván. Không gộp hai mẫu với nhau.",'',
        '| Danh hiệu | Thiết bị | % trong mẫu lần đầu Nước Rút |','|---|---:|---:|']
for t in b['distribution']:lines.append(f"| {short(t['title'])} | {num(t['devices'])} | {pct(t['pct'])} |")
lines+=['',
        '## Provenance / kiểm tra','',
        '- Skill nham-nhanh-data, pull-analytics.py và credential chỉ đọc hiện có. Raw snapshot `/private/tmp/nham-first-game-titles-20261031.sqlite` mở mode=ro; chỉ TEMP tables trong RAM. Không production write, không upload raw.',
        f"- Source `{r['source']}` tại `work/admin-report-memory-20261030`, commit `{r['source_commit']}`, tracked sạch khi đọc. Hub main962ba19 đang có thay đổi đồng thời; giữ nguyên các checkout và file của chat khác.",
        '- ' + '; '.join(r['checks'])+'.',
        f"- Trùng/xung đột outcome ở các play được đọc: {scope['selected_play_duplicates']}/{scope['selected_play_conflicts']}. Output chung chỉ aggregate; không visitor/user_id/free text.",
        '- Tái tính từ root hub: chạy `analyze.py --db /private/tmp/nham-first-game-titles-20261031.sqlite`, rồi `node check-rank.cjs`, rồi `python3 render.py` (các script trong thư mục báo cáo này). check-rank đọc fixture riêng /private/tmp, thực thi rank.ts thật để so mọi trường hợp được xếp.',
        '- Không sửa game/rule/state; không commit/push/deploy.']
(OUT/'README.md').write_text('\n'.join(lines)+'\n')
print('\n'.join(lines[:32]))

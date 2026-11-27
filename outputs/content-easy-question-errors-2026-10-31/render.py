import json,pathlib
OUT=pathlib.Path(__file__).resolve().parent
r=json.loads((OUT/'aggregate.json').read_text())
pct=lambda x:f'{x:.1f}'.replace('.',',')+'%'
num=lambda x:f'{x:,}'.replace(',','.')
lines=['# Content: những dạng quen thuộc nhưng hay sai','',
       f"Snapshot **{r['snapshotAtVN']}**; event nhận cuối **{r['lastReceivedAtVN']}**.",'',
       'Mục tiêu theo framework content của Huy: dừng lướt + tự kiểm tra. Dùng sự bất ngờ từ dữ liệu thật, đưa phép tính minh họa trước, hỏi người đọc đáp án; CTA game để reply. Đây là các góc đề xuất, chưa đăng hoặc chứng minh hiệu quả reach.','',
       '## So sánh số liệu','',
       f"Hai mẫu: toàn bộ first game có input/log liên tục **{num(r['all_first']['devices'])} thiết bị**, và nhóm nhận danh hiệu Lớp1–9 đủ kết quả **{num(r['grades1to9']['devices'])} thiết bị**. Mẫu theo dạng chỉ gồm thiết bị có outcome dạng đó. Không trộn tỷ lệ của nhóm chọn lọc với toàn bộ người mới.",'',
       '| Dạng | Toàn mẫu: sai lần gặp đầu | Toàn mẫu: từng sai trong ván | Lớp1–9: sai lần gặp đầu | Lớp1–9: từng sai trong ván |',
       '|---|---:|---:|---:|---:|']
for skill in ['C1','M1','C3','C4','M2','D1','D2','P1','S1','M4']:
    a=next(s for s in r['all_first']['rows'] if s['skill']==skill)
    b=next(s for s in r['grades1to9']['rows'] if s['skill']==skill)
    cell=lambda s,col:f"{pct(s[col+'_pct']['wrong'])} ({num(s[col]['wrong'])}/{num(s['devices'])})"
    lines.append(f"| {skill} · {a['name']} | {cell(a,'first')} | {cell(a,'ever')} | {cell(b,'first')} | {cell(b,'ever')} |")
lines+=['','## Góc đề xuất','',
        'Ưu tiên cộng có nhớ (C3), trừ có mượn (C4), bảng nhân6–9 (M2), rồi cộng1chữ số (C1). Đây là phán đoán biên tập về cảm giác “quen thuộc”, không phải kết quả khảo sát người xem thấy dễ.',
        '- C3: dùng dạng “hai chữ số cộng một chữ số, có nhớ”; ví dụ46+8. Từng sai trong ván có nhiều cơ hội hơn sai ở lần đầu. Không gán tỷ lệ này cho chính46+8.',
        '- C4: ví dụ42−7. Sai lần gặp đầu phù hợp để nói “gần3/10” trong nhóm1–9 nếu kết quả vẫn gần30%.',
        '- M2: bảng nhân6–9, ví dụ8×7. Có thể kể “thuộc cửu chương là một chuyện, vào ván nhẩm lại là chuyện khác” dưới dạng gợi mở, không kết luận nguyên nhân sai.',
        '- C1: cộng hai số một chữ số. Tỷ lệ thấp hơn nhưng độ đơn giản khiến dễ liên hệ. Không nói “không biết cộng”: log sai có thể gồm nhẩm, thao tác hoặc áp lực.',
        '- P1 gộp10% và50%; không nói “X% sai câu10%” khi chưa tách được biến thể. M4 nhân11 tỷ lệ cao nhưng không hẳn phù hợp nhất với ý “ai cũng nghĩ dễ”.','',
        '## Giới hạn cho câu đăng','',
        '- Biểu thức chỉ là minh họa hợp lệ của dạng. Telemetry không lưu biểu thức hay số đã gõ, nên chưa có tỷ lệ riêng cho46+8,42−7,8×7 hoặc7+5.',
        '- “Sai lần đầu” khác “từng sai trong ván”. Không đổi từng sai ít nhất1lần thành mọi câu đều sai hoặc không làm được.',
        '- Không có tuổi/nghề trong cohort này; không gọi người lớn, dân văn phòng, người đã tốt nghiệp hoặc toàn bộ người Việt.',
        '- Danh hiệu Lớp1–9 là nhãn game, không phải học sinh lớp1–9. Với content công khai, ưu tiên toàn mẫu hoặc nói rõ nhóm danh hiệu.',
        '- Dữ liệu mô tả trong game, không đo năng lực toán thuần; không xác định được nguyên nhân sai. Mỗi dạng có số cơ hội khác nhau.','',
        '## Provenance và QA','',
        f"- Scope toàn mẫu: {json.dumps(r['all_first_quality'],ensure_ascii=False)}.",
        f"- Current research_flags: {r['research_flags']['test_flag_rows']} dòng; marker smoke-QA riêng kiểm tra chính xác, loại {r['verified_qa']['first_plays_excluded']} firstplay. Thiết bị≠người duy nhất; có thể lẫn test chưa đánh dấu.",
        '- Skill nham-nhanh-data; snapshot mới qua kết nối read-only, kiểm manifest/schema; raw giữ `/private/tmp/nham-content-easy-errors-20261031.sqlite`, mode=ro. Lần kéo đầu chưa hoàn tất; đã nén snapshot tạm cũ của chat/kiểm SHA256 và kéo lại thành công, không dùng stale thay mới.',
        f"- Cohort từ `{r['cohort_source']}`, SHA256 `{r['cohort_source_sha256']}`; rank/taxonomy nguồnc2e6ebf, côngthứcrank đã xác minh khớp production25de3eb. Toàn mẫu không cần finish/title; giữ cả quit/chưa terminal, không điền outcome thiếu thành sai.",
        '- '+ '; '.join(r['checks'])+'.',
        '- Tái tính: analyze.py --db /private/tmp/nham-content-easy-errors-20261031.sqlite, rồi node check-rank.cjs, rồi python3 render.py, tại thư mục báo cáo này (đường dẫn nguồn được resolve từ script).',
        '- Output chung chỉ aggregate, không ID/free text/raw. Không sửa game/state, không đăng/gửi bài, không commit/push/deploy.']
(OUT/'README.md').write_text('\n'.join(lines)+'\n')
print('\n'.join(lines[:25]))

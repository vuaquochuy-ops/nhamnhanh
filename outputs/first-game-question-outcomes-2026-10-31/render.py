import collections, json, pathlib
OUT = pathlib.Path(__file__).resolve().parent
r = json.loads((OUT/'aggregate.json').read_text())
rows=r['skills']; a=r['cohort']; scope=r['scope']
num=lambda x:f'{x:,}'.replace(',','.')
pct=lambda x:f'{x:.1f}'.replace('.',',')+'%'
common=sorted([s for s in rows if s['devices']>=100],key=lambda s:-s['first_pct']['wrong'])
small=sorted([s for s in rows if 0<s['devices']<100],key=lambda s:-s['devices'])
missing=[s for s in rows if not s['devices']]
header=['| Mã | Dạng | Thiết bị gặp | Đúng đầu | Sai đầu | Bỏ/hết giờ đầu | Từng sai trong ván |',
        '|---|---|---:|---:|---:|---:|---:|']
def table(ss):
    lines=list(header)
    for s in ss:
        n=s['devices']; f=s['first']; e=s['ever']
        cells=[pct(100*f['correct']/n),pct(100*f['wrong']/n),pct(100*(f['skip']+f['timeout'])/n),pct(100*e['wrong']/n)] if n else ['—']*4
        lines.append(f"| {s['skill']} | {s['name']} | {num(n)} | "+' | '.join(cells)+' |')
    return lines
m=next(s for s in rows if s['skill']=='M4')
lines=['# Đúng/sai theo dạng trong ván đầu — snapshot mới 31/10/2026','',
       f"Snapshot: **{r['snapshotAtVN']}**; event server nhận mới nhất: **{r['lastReceivedAtVN']}**.",'',
       f"Mẫu chính: **{num(a['devices'])} thiết bị/trình duyệt, mỗi thiết bị một ván đầu**, {num(a['questions'])} lượt xử lý. Ván đầu bắt đầu từ {a['start_minVN']} đến {a['start_maxVN']}.",'',
       f"Có dữ liệu cho **{len(common)+len(small)}/{len(rows)} mã dạng**; {len(missing)} dạng chưa có outcome trong ván đầu của mẫu. Không thay dữ liệu thiếu bằng 0% sai.",'',
       '## Kết quả chính','',
       f"- **Nhân 11 (M4): {pct(m['first_pct']['wrong'])} sai ngay lần gặp đầu** ({num(m['first']['wrong'])}/{num(m['devices'])}); {pct(m['ever_pct']['wrong'])} từng sai trong ván ({num(m['ever']['wrong'])}/{num(m['devices'])}). Cao nhất theo cả hai tỷ lệ trong các dạng có ≥100 thiết bị quan sát.",
       f"- Nếu tính sai/bỏ/hết giờ ngay lần gặp đầu M4: {num(m['devices']-m['first']['correct'])}/{num(m['devices'])} = {pct(100*(m['devices']-m['first']['correct'])/m['devices'])}. Nếu tính từng có một trong ba outcome trong ván: {num(m['ever']['any_noncorrect'])}/{num(m['devices'])} = {pct(m['ever_pct']['any_noncorrect'])}.",
       f"- {num(m['devices']-m['ever']['correct'])}/{num(m['devices'])} thiết bị chưa có lượt M4 đúng nào trong phần ván đầu ghi nhận ({pct(100*(m['devices']-m['ever']['correct'])/m['devices'])}); có thể gồm bỏ/hết giờ hoặc dừng ván, không chứng minh không biết làm.",
       '- Câu có thể dùng: “Trong số người chơi có dữ liệu gặp nhân 11 ở ván đầu, khoảng 52% từng trả lời sai dạng này.” Đơn vị quan sát thực tế là thiết bị/trình duyệt, chưa xác thực người duy nhất. Không có cơ sở cho mức 95%.','',
       '## Cách đọc','',
       '- Mẫu số của mỗi dòng là số thiết bị có ít nhất một outcome của dạng đó trong ván đầu. Không chia cho toàn bộ thiết bị chơi game.',
       '- “Đúng đầu / Sai đầu / Bỏ-hết giờ đầu”: outcome đầu tiên của dạng, theo thứ tự `n`. Ba cột cộng 100% trước làm tròn; mỗi thiết bị có một phiếu mỗi dạng.',
       '- “Từng sai trong ván”: có ít nhất một `wrong` ở dạng đó, dù sau đó làm đúng. Số cơ hội gặp lại dạng khác nhau nên không so cột này như bài thi có cùng số câu.',
       '- Outcome là lượt xử lý: sai rồi sửa đúng cùng câu vẫn là hai lượt. Không phải tỷ lệ biểu thức riêng biệt bị làm sai.',
       '- Ngưỡng 100 chỉ chia bảng cho dễ đọc, không phải ngưỡng nghiệm thu hoặc bảo đảm đại diện. Các chế độ có áp lực và phân phối câu khác nhau.','',
       '## Dạng có từ 100 thiết bị — xếp theo sai lần gặp đầu','']+table(common)+['',
       '## Dạng dưới 100 thiết bị — chỉ mô tả mẫu nhỏ','',
       'Không dùng thứ hạng của nhóm này để suy khả năng toàn bộ người chơi.','']+table(small)+['',
       '## Dạng chưa có dữ liệu trong ván đầu','',
       '0 thiết bị có outcome không có nghĩa 0% sai hoặc mọi người đều làm được.','']+table(missing)
names=dict(sprint='Nước Rút',blitz='Cháy Não',zen='Leo Tháp',versus='1v1',group='Đua nhóm')
lines+=['','## Nhân 11 theo chế độ của ván đầu','',
        '| Chế độ | Thiết bị | Đúng đầu | Sai đầu | Bỏ đầu | Hết giờ đầu |',
        '|---|---:|---:|---:|---:|---:|']
for mode,counts in m['by_mode'].items():
    n=sum(counts.values())
    if n:lines.append('| '+names[mode]+' | '+num(n)+' | '+' | '.join(pct(100*counts.get(k,0)/n) for k in ['correct','wrong','skip','timeout'])+' |')
lines+=['','## Độ phủ, bộ lọc và giới hạn','',
        f"- Có {num(scope['first_recorded_devices'])} thiết bị có start game; loại {scope['legacy_predecessor_excluded']} thiết bị có start sớm hơn trong bảng `events` lịch sử. Còn {num(scope['valid_first_games'])} ván đầu.",
        f"- {num(scope['no_question_details'])} ván đầu không có outcome chi tiết: {num(scope['no_details_by_schema']['legacy'])} schema cũ và {num(scope['no_details_by_schema']['engagement-v1'])} schema mới chưa thấy outcome. Có {num(scope['with_outcomes'])} ván có outcome; {scope['with_outcomes']-scope['with_outcomes_and_input']} thiếu first_input; {scope['gap_excluded']} thiếu chuỗi ({scope['excluded_gap_missing_outcomes']} số thứ tự); còn {num(a['devices'])} ván trong mẫu chính.",
        '- Giữ toàn bộ lịch sử khi tìm first start, xuyên 5 chế độ. Không lấy ván đầu hoàn thành, ván đầu từng chế độ hoặc ván sau có telemetry thay cho ván đầu thiếu log.',
        f"- `research_flags` hiện có {scope['flag_rows']} dòng; không loại thêm thiết bị test. Không có cờ không chứng minh dữ liệu đã sạch QA/test.",
        '- Dữ liệu tính theo visitor; cùng người có thể dùng nhiều thiết bị hoặc cài lại. Không gộp tùy đoán tài khoản/guest thành người duy nhất.',
        '- Chỉ giữ ván có first_input, có outcome và chuỗi n từ 1 đến questionNo lớn nhất liên tục, không xung đột. Chuỗi đủ đến mốc gửi không chứng minh toàn bộ ván đã đồng bộ.',
        '- Giữ cả finish, quit và chưa thấy terminal. Không tính câu chỉ hiện/chưa xử lý hoặc outcome chưa gửi thành sai. Không dùng ticket server để gán finish cho client play.',
        '- Phân bổ chế độ: '+ '; '.join(names[k]+': '+num(v) for k,v in a['by_mode'].items())+'.',
        '- Terminal: '+ '; '.join(k+': '+num(v) for k,v in a['terminal'].items())+'. Thiếu terminal không tự có nghĩa bỏ game.',
        f"- Có {a['practice_first']} ván đầu gắn metadata từ luyện; đây là ván game đầu được ghi nhận, không chứng minh lần đầu làm toán/chưa từng luyện.",
        '- Telemetry không có biểu thức và số đã gõ; một mã có thể gộp biến thể (ví dụ M5 gồm ×25 và ×5). Không tự chia thành dạng riêng. Không suy đúng/sai thành tốc độ đạt chuẩn hoặc khả năng lâu dài.','',
        '## Provenance và kiểm tra','',
        '- Snapshot mới qua skill `nham-nhanh-data`, script `scripts/pull-analytics.py` ở checkout analytics cũ, quyền đọc hiện có. Đã kiểm tra manifest, số dòng và schema. Raw SQLite chỉ ở `/private/tmp/nham-first-play-outcomes-20261031.sqlite`, mode=ro; output chung chỉ chứa aggregate.',
        f"- Tên đủ {len(rows)} mã theo `work/admin-report-memory-20261030/src/engine/skills.ts`, commit `{r['source_commit']}`; taxonomy game, không phải toàn bộ bài/biến thể của thư viện luyện.",
        '- ' + '; '.join(r['checks'])+'.',
        f"- Trùng outcome ở các ván đầu: {scope['duplicates']}; xung đột: {scope['conflicts']}. Không xuất visitor/user_id/free text.",
        '- Tái tính: `python3 outputs/first-game-question-outcomes-2026-10-31/analyze.py --db /private/tmp/nham-first-play-outcomes-20261031.sqlite`, rồi chạy `render.py` cùng thư mục. Thực hiện tại root hub.',
        '- Chỉ phân tích đọc; không sửa game/rule/state, không commit/push/deploy.']
(OUT/'README.md').write_text('\n'.join(lines)+'\n')
# Exact counts plus rates as a convenient aggregate table; no player records.
import csv
with (OUT/'table.csv').open('w',newline='') as f:
    w=csv.writer(f)
    w.writerow(['ma','dang','thiet_bi_gap','dung_dau_n','sai_dau_n','bo_dau_n','het_gio_dau_n','dung_dau_pct','sai_dau_pct','bo_het_gio_dau_pct','tung_sai_n','tung_sai_pct','tung_sai_bo_het_gio_pct','chua_co_luot_dung_pct','tong_luot_xu_ly','ty_le_luot_sai_pct'])
    for s in rows:
        n=s['devices']; f=s['first']
        w.writerow([s['skill'],s['name'],n,*[f[k] for k in ['correct','wrong','skip','timeout']],
                    s['first_pct']['correct'],s['first_pct']['wrong'],round(100*(f['skip']+f['timeout'])/n,3) if n else '',
                    s['ever']['wrong'],s['ever_pct']['wrong'],s['ever_pct']['any_noncorrect'],round(100*(n-s['ever']['correct'])/n,3) if n else '',
                    s['attempt_count'],s['attempt_pct']['wrong']])
print(json.dumps(dict(covered=len(common)+len(small),common=len(common),small=len(small),no_data=len(missing),catalog=len(rows)),ensure_ascii=False))
print('\n'.join(table(common)+['']+table(small)))
print('NO DATA: '+', '.join(s['skill'] for s in missing))

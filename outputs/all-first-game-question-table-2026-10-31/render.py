import json,pathlib
OUT=pathlib.Path(__file__).resolve().parent;r=json.loads((OUT/'aggregate.json').read_text());a=r['all_first']
examples=dict(C1='7 + 5',C2='14 + 4',C3='46 + 8',C4='42 − 7',C5='55 + 21',C5a='39 − 16',C5b='26 + 28',
 C6='76 + 58',C7='72 − 38',C8='356 + 78',C9='352 − 78',M1='5 × 4',M2='8 × 7',M3='34 × 2',M4='16 × 11',M4a='13 × 4',
 M5='24 × 25 / 126 × 5',M6='47 × 6',D1='36 ÷ 4',D2='56 ÷ 7',D3='Dư của 23 ÷ 5',D4='156 ÷ 6',D4a='252 ÷ 6',
 P1='10% của 470',P2='25% của 80',P3='2/3 của 60',P4='15% của 80',S1='9²',S2='√121',S3='2⁸',
 X1='? + 5 = 12',X2='12 + 3 × 4',X3='25 + ? = 62',X5='(12 + 8) × 3')
num=lambda n:f'{n:,}'.replace(',','.')
pct=lambda n:'—' if n is None else f'{n:.1f}'.replace('.',',')+'%'
seconds=lambda n:'—' if n is None else f'{n:.1f}'.replace('.',',')+' giây'
order=['C1','C2','C3','C4','C5','C5a','M1','M2','M3','M4','D1','D2','P1','S1','S2','M4a','C5b']
common=[next(s for s in a['rows'] if s['skill']==id) for id in order if next(s for s in a['rows'] if s['skill']==id)['devices']>=100]
common+=sorted([s for s in a['rows'] if s['devices']>=100 and s['skill'] not in order],key=lambda s:-s['devices'])
small=sorted([s for s in a['rows'] if 0<s['devices']<100],key=lambda s:-s['devices'])
missing=[s for s in a['rows'] if not s['devices']]
timing_missing=sum(s['first']['correct']-s['median_first_correct']['n'] for s in a['rows'])
def table(rows):
 lines=['| Dạng — ví dụ minh họa | Số thiết bị gặp | Đúng lần đầu | Sai lần đầu | Thời gian nếu đúng* |',
        '|---|---:|---:|---:|---:|']
 for s in rows:
  lines.append(f"| {s['skill']} · {s['name']} — {examples.get(s['skill'],'—')} | {num(s['devices'])} | {pct(s['first_pct']['correct'])} | {pct(s['first_pct']['wrong'])} | {seconds(s['median_first_correct']['seconds'])} |")
 return lines
lines=['# Đúng/sai và thời gian theo dạng — toàn mẫu ván đầu','',
 f"Snapshot **{r['snapshotAtVN']}**; event mới nhất **{r['lastReceivedAtVN']}**.",'',
 f"Mẫu **{num(a['devices'])} thiết bị/trình duyệt**, mỗi thiết bị lấy đúng ván game đầu được ghi nhận, xuyên5chế độ. Không lọc theo danh hiệu, không yêu cầu finish. Phân bổ chế độ: {json.dumps(a['by_mode'],ensure_ascii=False)}.",'',
 '## Dạng có từ100thiết bị','']+table(common)+['',
 '## Dạng dưới100thiết bị — chỉ mô tả mẫu nhỏ','']+table(small)+['',
 '## Cách đọc và giới hạn','',
 '- Mẫu số mỗi dòng là số thiết bị có ít nhất1outcome của dạng trong ván đầu. “Đúng/sai lần đầu” là outcome đầu tiên của dạng trong ván này; mỗi thiết bị1phiếu/dạng. Phần còn lại là bỏ hoặc hết giờ, không gộp vào sai.',
 '- *Thời gian là trung vị ở các thiết bị làm đúng ngay lần gặp đầu, gồm đọc và nhập đáp án; có thể gồm gián đoạn/background. Chỉ nhận ms hữu hạn>0, không tự cắt outlier. Không phải thời gian tư duy thuần hay ngưỡng pass luyện. Mẫu timing đúng bằng first-correct count nếu không có ms thiếu/0.',
 f'- Có {timing_missing} outcome đúng đầu bị loại riêng khỏi timing vì ms thiếu/0; vẫn giữ trong tỷ lệ đúng. Aggregate JSON ghi mẫu timing n riêng theo từng dạng.',
 '- Ví dụ biểu thức chỉ minh họa hợp lệ của dạng. Log không lưu biểu thức/đáp án đã gõ, nên không coi tỷ lệ của dạng là tỷ lệ sai chính phép tính minh họa.',
 '- Giữ lịch sử trước cửa sổ, chọn first start xuyên5mode và so events legacy. Không lấy ván sau có chi tiết hoặc ván đầu hoàn thành thay cho ván đầu thiếu dữ liệu.',
 '- Cần first_input, outcome và chuỗi n liên tục1…questionNo không xung đột. Không cần title/duration kết quả hoặc finish; giữ quit/chưa terminal. Chuỗi đủ đến mốc gửi không đảm bảo toàn bộ ván đã gửi xong. Thiếu outcome/chưa gặp không tính là sai.',
 f"- Coverage: {json.dumps(r['all_first_quality'],ensure_ascii=False)}. Thiết bị≠người duy nhất, mẫu đủlog không đại diện chắc chắn mọi người mới trong toàn lịch sử.",
 f"- research_flags có {r['research_flags']['test_flag_rows']} dòng; markerQA riêng kiểm tra exactplay, loại {r['verified_qa']['first_plays_excluded']} ván đầu. Không có cờ không chứng minh sạch toàn bộ QA/test.",
 f"- Có outcome cho {len(common)+len(small)}/65mã; {len(missing)} dạng chưa quan sát: "+', '.join(s['skill'] for s in missing)+'. Không có outcome không điền0% hoặc kết luận không biết.','',
 '## Kiểm tra/provenance','',
 '- Skill nham-nhanh-data, snapshot Railway mới qua kết nối chỉ đọc; manifest/schema/count kiểm tra. Raw `/private/tmp/nham-all-first-table-20261031.sqlite` mở mode=ro, chỉTEMPtables trong RAM. Snapshot1–9cũ của chat được nén và xác minh SHA256 để đủ chỗ; không sửa dữ liệu server.',
 f"- Cohort tái dùng `{r['cohort_source']}` (SHA256 `{r['cohort_source_sha256']}`); tên dạng nguồn backendc2e6ebf, rank khớp25de3eb. Đường cohort1–9 chỉ phục vụ compatibility; bảng này dùng toàn bộ firstgame, không phụ thuộc danh hiệu.",
 '- '+ '; '.join(r['checks'])+'.',
 '- Mã analyze.py đọc snapshot mới, check-rank.cjs đối chiếu title ở nhánh compatibility; render.py tạo bảng. Không playerID/free text/raw records trong output chung.',
 '- Không sửa game/rule/state, không commit/push/deploy.']
(OUT/'README.md').write_text('\n'.join(lines)+'\n')
# Chat-ready full table, with small samples kept separately.
(OUT/'table.md').write_text('\n'.join(table(common)+['','Mẫu dưới100thiết bị:','']+table(small))+'\n')
print(json.dumps({'devices':a['devices'],'by_mode':a['by_mode'],'observed':len(common)+len(small),'common':len(common),'small':len(small)},ensure_ascii=False))
print('\n'.join(table(common)+['']+table(small)))

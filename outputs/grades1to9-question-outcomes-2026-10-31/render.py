import json,pathlib
OUT=pathlib.Path(__file__).resolve().parent;r=json.loads((OUT/'aggregate.json').read_text())
examples=dict(C1='7 + 5',C2='14 + 4',C3='46 + 8',C4='42 − 7',C5='55 + 21',C5a='39 − 16',C5b='26 + 28',
              M1='5 × 4',M2='8 × 7',M3='34 × 2',M4='16 × 11',M4a='13 × 4',D1='36 ÷ 4',D2='56 ÷ 7',P1='10% của 470',S1='9²',S2='√121')
num=lambda n:f'{n:,}'.replace(',','.')
pct=lambda v:'—' if v is None else f'{v:.1f}'.replace('.',',')+'%'
sec=lambda v:'—' if v is None else f'{v:.1f}'.replace('.',',')+'s'
a=r['grades1to9'];m=next(s for s in a['rows'] if s['skill']=='M4')
lines=['# Nhóm Lớp 1–9 làm đúng/sai những dạng nào ở ván đầu?','',
       f"Snapshot **{r['snapshotAtVN']}**; event nhận cuối **{r['lastReceivedAtVN']}**.",'',
       f"Mẫu **{a['devices']} thiết bị** có danh hiệu từ Lớp 1 đến Lớp 9 ở ván game đầu được ghi nhận: {r['grades1to9_sprint']['devices']} Nước Rút và {r['grades1to9_blitz']['devices']} Cháy Não. Nhóm gồm các chỉ số từ0 đến dưới23 theo rank.ts; gộp tất cả thiết bị, không lấy trung bình tỷ lệ của9lớp. Mỗi thiết bị lấy first start xuyên5mode, không lấy ván hoàn thành sau thay cho ván đầu.",'',
       f"Trong toàn snapshot, {r['all_first_titles_scope']['first_recorded_devices']} thiết bị có start, loại {r['all_first_titles_scope']['legacy_predecessor_excluded']} có start sớm hơn trong legacy; {r['all_first_titles_classified']} ván đầu tính được danh hiệu, trong đó {a['devices']} Lớp1–9. Mẫu này không bao phủ mọi người mới.",'',
       '## Kết quả dễ diễn giải','',
       '- Phần lớn làm đúng ngay các dạng cộng đơn giản, bảng nhân2–5, cộng có nhớ và nhân không nhớ. Nhân11 là điểm vấp rõ trong các dạng có nhiều quan sát.',
       f"- Nhân11: {m['devices']} thiết bị có outcome; lần gặp đầu {m['first']['correct']} đúng ({pct(m['first_pct']['correct'])}), {m['first']['wrong']} sai ({pct(m['first_pct']['wrong'])}), {m['first']['skip']} bỏ ({pct(m['first_pct']['skip'])}).",
       f"- Trong cả phần ván đã ghi, {m['ever']['no_correct']}/{m['devices']} chưa có lượt nhân11 đúng ({pct(m['ever_pct']['no_correct'])}). Đây là chưa ghi nhận làm đúng trong ván, không chứng minh không biết làm lâu dài.",
       f"- Có {a['all_observed_outcomes_correct']}/{a['devices']} ván chỉ có outcome đúng và vẫn nằm trong nhóm Lớp1–9. Danh hiệu không quyết định người đó làm sai dạng nào.",'',
       '## Cách đọc','',
       '- Mẫu số mỗi dòng: số thiết bị trong nhóm Lớp1–9 có ít nhất một outcome của dạng. Câu chưa gặp không tính là sai/không biết.',
       '- Đúng đầu, sai đầu, bỏ/hết giờ đầu lấy outcome n nhỏ nhất của dạng trên mỗi thiết bị. Ba cột cộng100% trước làm tròn.',
       '- Chưa đúng lần nào: không có outcome correct của dạng trong cả ván. Từng sai: có ≥1wrong, có thể sau đó vẫn đúng. Hai khái niệm khác nhau.',
       '- Thời gian là trung vị ms của outcome đầu tiên ở các thiết bị làm đúng ngay; một phiếu mỗi thiết bị/dạng. Chỉ nhận giá trị hữu hạn >0, không tự đặt cutoff. Bao gồm đọc, nhập và có thể gián đoạn/background; không phải thời gian tư duy thuần hoặc chuẩn đạt của bài luyện.',
       '- Ví dụ biểu thức dưới đây chỉ minh họa loại câu hợp lệ theo bộ sinh. Telemetry lưu mã dạng, không lưu biểu thức/đáp án gõ, nên không xác định được người chơi cụ thể đã sai chính phép tính16×11 hay86×11.','']
def table(a):
    lines=['| Mã / dạng | Ví dụ minh họa | Thiết bị gặp | Đúng đầu | Sai đầu | Bỏ/hết giờ đầu | Chưa đúng lần nào | Trung vị nếu đúng đầu |',
           '|---|---|---:|---:|---:|---:|---:|---:|']
    for s in sorted([s for s in a['rows'] if s['devices']],key=lambda s:-s['devices']):
        lines.append(f"| {s['skill']} · {s['name']} | {examples.get(s['skill'],'—')} | {s['devices']} | {pct(s['first_pct']['correct'])} | {pct(s['first_pct']['wrong'])} | {pct(100*(s['first']['skip']+s['first']['timeout'])/s['devices'])} | {pct(s['ever_pct']['no_correct'])} | {sec(s['median_first_correct']['seconds'])} |")
    return lines
for key,title in [('grades1to9','Toàn nhóm Lớp1–9'),('grades1to9_sprint','Riêng Nước Rút'),('grades1to9_blitz','Riêng Cháy Não')]:
    a=r[key];lines+=['## '+title,'',f"{a['devices']} thiết bị. Các dòng có mẫu rất nhỏ (đặc biệt M4a/C5b) chỉ mô tả số đã thấy, không dùng xếp khả năng chung.",'']+table(a)+['']
missing=[s['skill'] for s in r['grades1to9']['rows'] if not s['devices']]
lines+=['## Dạng chưa có quan sát trong nhóm Lớp1–9','',', '.join(missing)+'.','',
        'Không có outcome không có nghĩa cả nhóm không làm được dạng đó.','',
        '## Thành phần nhóm theo danh hiệu','', '| Danh hiệu | Thiết bị |', '|---|---:|'] + [f"| {t['title']} | {t['devices']} |" for t in r['title_distribution']] + ['', '## Kiểm tra và provenance','',
        '- Kéo mới qua skill nham-nhanh-data và kết nối chỉ đọc; SQLite mode=ro ở `/private/tmp/nham-grades1to9-outcomes-20261031.sqlite`. Output chung chỉ aggregate, không visitor/user_id/free text/raw log.',
        f"- Nguồn danh hiệu và tên dạng ở backend sạch `{r['source_commit']}`; rank.ts đã đối chiếu byte-for-byte với production25de3eb và giống nhau. Tái dùng cohort/rank reconstruction `{r['cohort_source']}`, SHA256 `{r['cohort_source_sha256']}`; không ghi đè báo cáo snapshot trước.",
        f"- research_flags hiện có {r['all_first_titles_scope']['test_flag_rows']} dòng. Loại {r['verified_qa']['first_plays_excluded']} first play đã xác minh bằng marker QA riêng (trong nhóm1–9: {r['verified_qa']['grades1to9_plays_excluded']}); không chứng minh mọi record là người chơi thật. Thiết bị≠người; các mode có nhịp/cơ cấu đề khác nhau nên giữ bảng tách.",
        '- Cohort là ván đầu đủ first_input/finish/log liên tục/counter khớp/duration chính xác và gán được title. Không suy dữ liệu thiếu thành0. Quan hệ đúng/sai theo nhóm danh hiệu mang tính mô tả; chính accuracy và độ khó đã tham gia công thức danh hiệu.',
        '- '+ '; '.join(r['checks'])+'.',
        '- Tái tính từ root hub: `python3 outputs/grades1to9-question-outcomes-2026-10-31/analyze.py --db /private/tmp/nham-grades1to9-outcomes-20261031.sqlite`, rồi `node outputs/grades1to9-question-outcomes-2026-10-31/check-rank.cjs`, rồi `python3 outputs/grades1to9-question-outcomes-2026-10-31/render.py`.',
        '- Không sửa rule/game/state, không commit/push/deploy. Hai snapshot tạm cũ của chính chat (16:13/21:28) được nén gzip, xác minh SHA256 rồi mới bỏ bản chưa nén để đủ chỗ kéo mới; không sửa báo cáo cũ hoặc dữ liệu server.']
(OUT/'README.md').write_text('\n'.join(lines)+'\n')
print('Aggregate report written; observed skills:',65-len(missing),'of65')

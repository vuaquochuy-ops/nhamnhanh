"""Huy 26/11: màn Tốc độ đã nới sát Thành thạo thì nới Thành thạo cùng nấc lên.
Quy tắc: Tốc độ mới > 75% Thành thạo → Thành thạo = Tốc độ / 0,70 (làm tròn 0,1 s), không bao giờ giảm.
Cập nhật config.ab.json + changes.ab.json tại chỗ; ước tỷ lệ qua Thành thạo bằng cùng phép phản thực tế của calibrate.py.
Chạy từ hub: python3 -I outputs/hoc-hanh-timing-2026-11-26/raise_mastery.py
"""
import json,importlib.util,sys
from pathlib import Path
HERE=Path(__file__).parent
# Dùng lại đúng dữ liệu + hàm phản thực tế của calibrate.py (chạy lại toàn bộ, không ghi đè kết quả cũ)
spec=importlib.util.spec_from_file_location('cal',HERE/'calibrate.py');cal=importlib.util.module_from_spec(spec)
sys.argv=['calibrate.py'];spec.loader.exec_module(cal)
cfg=json.load(open(HERE/'config.ab.json'));changes=json.load(open(HERE/'changes.ab.json'))
NAC={n['id']:n for n in cfg['nac']};LV={l['no']:l for l in cfg['levels']}
RATIO,TARGET=.75,.70
done={c['no'] for c in changes}
for l in cfg['levels']:
    if l['kind']!='toc_do' or l['no'] not in done:continue
    m=[x for x in cfg['levels'] if x['kind']=='thanh_thao' and x.get('nac')==l['nac']][0]
    if l['mocCau']<=RATIO*m['mocCau']+1e-9:continue
    before=m['mocCau'];after=round(l['mocCau']/TARGET,1)
    if after<=before:continue
    rows=cal.A.get(m['no'],[]);s=after/before
    now=sum(r['p'] for r in rows)/len(rows) if rows else None
    exp=cal.counterfactual(rows,s) if len(rows)>=cal.MIN_ATT else None
    m['mocCau']=after;NAC[m['nac']]['mocCau']['thanh_thao']=after
    old=[c for c in changes if c['no']==m['no']]
    if old:old[0]['after']=after;old[0]['pass_expected']=exp
    else:changes.append(dict(no=m['no'],kind='thanh_thao',name=m['name'],before=before,after=after,group='C-TT',pass_now=now,pass_expected=exp,attempts=len(rows),reason=f"Tốc độ màn {l['no']} = {l['mocCau']} s"))
    print(f"Thành thạo màn {m['no']} ({m['name']}): {before} → {after} s | Tốc độ màn {l['no']} {l['mocCau']} s = {round(100*l['mocCau']/after)}% | lượt {len(rows)} qua {now and round(100*now)}% → {exp and round(100*exp)}%")
for l in cfg['levels']:
    if l['kind']=='thanh_thao':continue
    for k,v in ([(l['nac'],l['mocCau'])] if 'nac' in l else l['mocCauTheoNac'].items()):assert v<=NAC[k]['mocCau']['thanh_thao']+1e-9
changes.sort(key=lambda c:c['no'])
(HERE/'config.ab.json').write_text(json.dumps(cfg,ensure_ascii=False,indent=1)+'\n')
(HERE/'changes.ab.json').write_text(json.dumps(changes,ensure_ascii=False,indent=1)+'\n')
print('tổng màn đổi',len(changes))

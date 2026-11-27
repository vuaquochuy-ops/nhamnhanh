"""Tạo config Học Hành mới theo nhóm A + B Huy duyệt 26/11. Không sửa repo; ghi ra config.ab.json bên cạnh.
Chạy từ hub: python3 -I outputs/hoc-hanh-timing-2026-11-26/apply_ab.py
- Nguồn: work/doi-ten-client-error-20261124/server/hocHanh/config.json (= production 0152d0f) + calibrate.json.
- Áp nhóm A ('nới') và B ('nới tới mức còn có ích, chưa đủ mục tiêu'); không áp C (giữ) và D (siết).
- Màn 1 nấc: sửa levels[].mocCau và nac[].mocCau[toc_do|thanh_thao] cho khớp.
  Màn trộn (kiểm tra/thi): sửa levels[].mocCauTheoNac; bảng nac[].mocCau.kiem_tra/thi chỉ là tham khảo, giữ nguyên.
- Kiểm: mọi mốc Tốc độ/Kiểm tra/Thi ≤ mốc Thành thạo cùng nấc (sau chỉnh); số màn/nấc không đổi.
"""
import json,copy
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];HERE=Path(__file__).parent
src=ROOT/'work/doi-ten-client-error-20261124/server/hocHanh/config.json'
old=json.load(open(src));new=copy.deepcopy(old)
cal={r['no']:r for r in json.load(open(HERE/'calibrate.json'))['levels'] if 'status' in r}
APPLY={'nới','nới tới mức còn có ích, chưa đủ mục tiêu'}
NAC={n['id']:n for n in new['nac']};LV={l['no']:l for l in new['levels']}
changes=[]
for no,r in sorted(cal.items()):
    if r['status'] not in APPLY:continue
    l=LV[no]
    if 'nac' in l:
        before=l['mocCau'];l['mocCau']=r['new'];key='thanh_thao' if l['kind']=='thanh_thao' else 'toc_do'
        assert NAC[l['nac']]['mocCau'][key]==before,(no,before)
        NAC[l['nac']]['mocCau'][key]=r['new']
    else:
        before=dict(l['mocCauTheoNac']);l['mocCauTheoNac']={k:r['new'][k] for k in before}
    changes.append(dict(no=no,kind=l['kind'],name=l['name'],before=before,after=l.get('mocCau',l.get('mocCauTheoNac')),group='A' if r['status']=='nới' else 'B',
        pass_now=r['pass_rate'],pass_expected=r['predicted'],attempts=r['attempts']))
# Ràng buộc Huy 26/11: không vượt mốc Thành thạo cùng nấc
for l in new['levels']:
    if l['kind']=='thanh_thao':continue
    pairs=[(l['nac'],l['mocCau'])] if 'nac' in l else list(l['mocCauTheoNac'].items())
    for k,v in pairs:assert v<=NAC[k]['mocCau']['thanh_thao']+1e-9,(l['no'],k,v,NAC[k]['mocCau']['thanh_thao'])
assert len(new['levels'])==346 and len(new['nac'])==145
new['version']='hoc-hanh-20261126-moc-ab'
new['status']=old['status']+' · 26/11: chỉnh giây/câu nhóm A+B theo tỷ lệ qua thực tế (Huy duyệt 26/11; Tốc độ/Kiểm tra/Thi ≤ Thành thạo cùng nấc)'
(HERE/'config.ab.json').write_text(json.dumps(new,ensure_ascii=False,indent=1)+'\n')
(HERE/'changes.ab.json').write_text(json.dumps(changes,ensure_ascii=False,indent=1)+'\n')
print(len(changes),'màn đổi; version',new['version'])
for c in changes:print(c['group'],c['no'],c['kind'],c['before'],'->',c['after'])

"""Compile approved finite domains; examples are metadata, never the question pool."""
from pathlib import Path
from collections import defaultdict
import json, hashlib
from classify import TYPES, key
from domains import pools
from branches import BRANCHES
from blueprints import BLUEPRINTS
root=Path(__file__).resolve().parents[2]
fixture=json.loads((Path(__file__).parent/'ui-fixture.json').read_text())
content={};total=0
for code,rows in pools.items():
 groups=defaultdict(dict)
 for row in rows:
  matches=[t for t in TYPES[code] if t['pred'](*row)]
  assert len(matches)==1,(code,row,matches)
  groups[matches[0]['id']][key(row)]=row
 assert len(groups)==len(TYPES[code])
 content[code]={t:list(v.values()) for t,v in groups.items()}
 assert min(map(len,content[code].values()))>=2
 total+=sum(map(len,content[code].values()))
(root/'server/training-content.json').write_text(json.dumps(content,ensure_ascii=False,separators=(',',':')))
paths={}
for code,branches in BRANCHES.items():
 paths[code]=[]
 for branch in branches:
  probes=[]
  for raw in branch['probes']:
   matches=[t for t in TYPES[code] if t['pred'](*raw)]
   assert len(matches)==1
   probes.append(dict(raw=raw,type=matches[0]['id']))
  paths[code].append(dict(id=branch['id'],stages=branch['groups'],probes=probes,guide=branch['guide']))
(root/'server/training-paths.json').write_text(json.dumps(paths,ensure_ascii=False,indent=2))
snapshots={b['skill']:b for b in json.loads((Path(__file__).parent/'benchmarks.json').read_text())['benchmarks']}
calibration_path=Path(__file__).parent/'benchmarks-calibrated.json'
calibration=json.loads(calibration_path.read_text())
calibration_hash=hashlib.sha256(calibration_path.read_bytes()).hexdigest()
catalog=[]
for item in fixture['types']:
 assert [s for b in BRANCHES[item['code']] for s in b['groups']]==[st['id'] for st in item['stages'] if st['id']!='mixed'],item['code']
 stages=[]
 source_stages=list(item['stages'])
 if item['code']=='S2':
  source_stages.append(dict(id='mixed',title='Bộ trộn 8 căn bậc hai',example=dict(q='√169',a=13),method='Tìm số không âm có bình phương bằng số dưới dấu căn.',types=[]))
 for st in source_stages:
  ids=[t.removeprefix(item['code']+'-') for t in st.get('types',[])]
  if item['code']=='P2': ids=[t.removeprefix('P2-').removeprefix('P2.') for t in st.get('types',[])]
  if st['id']!='mixed':
   assert all(t in content[item['code']] for t in ids),(item['code'],st['id'],ids)
  # Learner-facing copy keeps the approved plain-language UI. Source branch
  # guides also contain authoring notes (F/A/B, multiplier), not product copy.
  method=st['method']
  if item['code']=='M3': method='Nhân phần chục và phần đơn vị, rồi cộng hai kết quả đúng giá trị hàng.'
  if item['code']=='M1': method='Nhân 2 là gấp đôi; nhân 3 là gấp đôi rồi cộng thêm; nhân 4 là gấp đôi hai lần; nhân 5 là lấy nửa của nhân 10.'
  if item['code']=='M2': method='Nhân 6 là nhân 5 rồi cộng thêm; nhân 7 là nhân 5 cộng nhân 2; nhân 8 là gấp đôi ba lần; nhân 9 là nhân 10 rồi bớt đi một lần.'
  if item['code']=='M5': method='Chia đôi hai lần rồi nhân 100.' if st['id'].startswith('25-') else 'Chia đôi rồi nhân 10.'
  if item['code']=='P1': method='10% là một phần mười: chia số đó cho 10.' if st['id']=='10-A' else '50% là một nửa: chia số đó cho 2.'
  stages.append(dict(id=st['id'],title=st['title'],example=st['example'],method=method,types=ids,kind='fixed_batch' if st['id']=='mixed' else 'distinct_types'))
 benchmark=None
 if item['code'] in ('P2','C8'):
  p=item['code']=='P2'; snapshot=snapshots[item['code']]; benchmark=dict(tier=4,id='sprint-tier4-'+item['code'],version='2026-10-21-owner-mean-median',scope='sprint-mastery-v3/tier4/'+item['code'],rawBenchmarkMs=snapshot['B_sec_raw']*1000,targetMs=snapshot['T_ms_execution'],total=8,minCorrect=7,provisional=True,blueprint='p2-8-3-3-2-20261023-v1' if p else 'c8-1-2-1-4-v1',source=snapshot['source'],sourceHash=snapshot['source_sha256'],snapshotAt=snapshot['snapshot_at_vn'],profiles=snapshot['profiles'],correctQuestions=snapshot['correct_questions'])
 benchmarks=[benchmark] if benchmark else []
 for tier,rows in calibration['statistics'].items():
  for row in rows:
   if row['skill']!=item['code'] or row['status']=='insufficient' or item['code']=='S2': continue
   if benchmark and int(tier)==benchmark['tier']: continue # Preserve the already published P2/C8 contract.
   benchmarks.append(dict(tier=int(tier),id=f"sprint-tier{tier}-{item['code']}-20261023",version=f"2026-10-23-{item['code']}-tier{tier}-owner-mean-median",scope=f"sprint-mastery-v3/tier{tier}/{item['code']}",rawBenchmarkMs=row['rawBenchmarkMs'],targetMs=row['targetMs'],total=8,minCorrect=7,provisional=row['status']=='provisional',blueprint=f"{item['code'].lower()}-8-20261023-v1",source=calibration_path.name,sourceHash=calibration_hash,snapshotAt=calibration['snapshotAt'],profiles=row['profiles'],correctQuestions=row['correctQuestions']))
 benchmarks.sort(key=lambda b:b['tier'])
 if not benchmark and benchmarks: benchmark=benchmarks[0]
 unavailable=None
 if item['code']=='X1': unavailable='Chưa có câu đúng hợp lệ của dạng này trong mẫu Nước Rút đủ điều kiện. Không lấy mốc của dạng toán khác thay thế.'
 if item['code']=='S2': unavailable='Đã mở miền đến √169 để đủ 8 đề. Dữ liệu Nước Rút hiện chỉ bao phủ √36 đến √144, chưa có mốc giây cho miền mới. Bạn có thể thử bộ trộn 8 câu ở phần Luyện cho đúng.'
 catalog.append(dict(id=item['code'],title=item['title'],group=item['group'],example=item['example'],stages=stages,benchmark=benchmark,benchmarks=benchmarks,speedBlueprint=BLUEPRINTS[item['code']],speedUnavailable=unavailable))
(root/'src/training/catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2))
print(f'Compiled {len(content)} domains, {sum(map(len,content.values()))} types, {total} type memberships; {sum(len({key(tuple(r)) for rows in groups.values() for r in rows}) for groups in content.values())} distinct canonical questions')

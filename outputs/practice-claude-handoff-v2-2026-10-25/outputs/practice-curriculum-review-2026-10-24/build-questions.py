"""Question previews for authored curriculum. Does not start game sessions or change generators."""
from pathlib import Path
import runpy,json,re,math
P=Path(__file__).resolve().parent
# Reuse the tested resolver and expression evaluator; refresh authored files from their single source.
x=runpy.run_path(str(P/'build.py'));units=x['units'];bank=x['BANK'];resolve=x['resolve_target'];ev=x['eval_expr']
U={u['id']:u for u in units};targets={u['id']:[] for u in units}
for q in bank['targets']:targets[resolve(q)].append(q)
all_checks=0
# Each row is (prompt, numeric answer); None means that operation is absent in this target.
def stages(uid,q):
 global all_checks
 p=q['prompt'];ns=list(map(int,re.findall(r'[0-9]+',p)));a=ns[0];b=ns[1] if len(ns)>1 else 0
 def row(expr,answer=None):
  global all_checks
  value=ev(expr) if answer is None else answer
  assert math.isfinite(value) and value>=0,(uid,p,expr,value)
  if answer is None:assert math.isclose(ev(expr),value)
  all_checks+=1
  return [expr,value]
 def at(e):return row(e) if e is not None else None
 if U[uid]['practiceStages'][0]['title']=='Thử có hướng dẫn':return [[p,q['answer']]]
 if uid=='C1':
  return [row(f'{a} + {10-a}'),row(f'10 + {a+b-10}') if a+b>10 else None] if a+b>=10 else [None,None]
 if uid=='C2':return [row(f'{a%10} + {b}'),row(f'{a-a%10} + {a%10+b}')]
 if uid=='C3':gap=10-a%10;return [row(f'{a} + {gap}'),row(f'{a+gap} + {b-gap}') if b>gap else None]
 if uid=='C4':gap=a%10;return [row(f'{a} − {gap}') if gap else None,row(f'{a-gap} − {b-gap}')]
 if uid=='C12-chain':c=ns[2];return [row(f'{a} + {b}'),row(f'{a+b} − {c}')]
 if uid.startswith('C'):
  sign='−' if '−' in p else '+';v=a;result=[]
  maxpos=len(re.findall(r'[0-9]+',U[uid]['prompt'])[1])-1
  for pos in range(maxpos,-1,-1):
   part=b//10**pos%10*10**pos
   result.append(row(f'{v} {sign} {part}') if part else None)
   v=v-part if sign=='−' else v+part
  return result
 if uid=='M4':return [row(f'{a} × 10'),row(f'{a*10} + {a}')]
 if uid=='M5-25':return [row(f'{a} ÷ 2'),row(f'{a//2} ÷ 2'),row(f'{a//4} × 100')]
 if uid=='M5-5':return [row(f'{a} ÷ 2'),row(f'{a//2} × 10')]
 if uid=='M8':
  gap=abs(b-100);part=a*gap;sign='−' if b<100 else '+'
  return [row(f'{a} × 100'),row(f'{a} × {gap}'),row(f'{a*100} {sign} {part}')]
 if uid.startswith('M'):
  split=b if uid in ['M7','M10','M11','M12'] else a;other=a if uid in ['M7','M10','M11','M12'] else b
  count=3 if uid=='M9' else 2
  parts=[split//10**pos%10*10**pos for pos in range(count-1,-1,-1)]
  prods=[v*other for v in parts];result=[row(f'{part} × {other}') if part else None for part in parts]
  v=prods[0]
  for part in prods[1:]:
   result.append(row(f'{v} + {part}') if v and part else None);v+=part
  return result
 if uid=='D3':return [row(f'Trong {a} có bao nhiêu nhóm {b} đầy đủ?',a//b),row(f'{a} − {(a//b)*b}')]
 if uid.startswith('D'):
  whole=a//b;scale=100 if whole>=100 else 10;base=whole//scale*scale;used=base*b;left=a-used;tail=whole-base
  return [row(f'Phần thương tròn {scale} của {a} ÷ {b} là bao nhiêu?',base),row(f'{a} − {used}') if left else None,row(f'{left} ÷ {b}') if left else None,row(f'{base} + {tail}') if tail else None]
 if uid in ['P2-25','P2-75']:
  result=[row(f'{b} ÷ 2'),row(f'{b//2} ÷ 2')]
  if uid=='P2-75':result.append(row(f'{b//4} × 3'))
  return result
 if uid=='P2-20':return [row(f'{b} × 2'),row(f'{b*2} ÷ 10')]
 if uid in ['P4-5','P4-15']:
  result=[row(f'{b} ÷ 10'),row(f'{b//10} ÷ 2')]
  if uid=='P4-15':result.append(row(f'{b//10} + {b//20}'))
  return result
 if uid=='P3':n=ns[2];return [row(f'{n} ÷ {b}'),row(f'{n//b} × {a}')]
 if uid=='P5':return [row(f'{b} ÷ 10'),row(f'{b//10} ÷ 2'),row(f'{a} ÷ 5'),row(f'{b//20} × {a//5}')]
 if uid.startswith('P6'):
  five=a//20;diff=a*b//100;sign='+' if uid.endswith('up') else '−'
  return [row(f'{a} ÷ 20'),row(f'{five} × {b//5}'),row(f'{a} {sign} {diff}')]
 if uid.startswith('SQ') or uid=='S9-square':
  base=a//10*10;k=a-base;cross=2*base*k;small=k*k
  if not k:return [None]*5
  return [row(f'{a} − {base}'),row(f'{2*base} × {k}'),row(f'{k} × {k}'),row(f'{base*base} + {cross}'),row(f'{base*base+cross} + {small}')]
 if uid.startswith('X2'):
  c=ns[2];prod=b*c;sign='+' if uid.endswith('add') else '−';return [row(f'{b} × {c}'),row(f'{a} {sign} {prod}')]
 if uid.startswith('X5a'):
  c,e=ns[2:];v=a+b;sign='+' if uid.endswith('add') else '−';return [row(f'{a} + {b}'),row(f'{v} × {c}'),row(f'{v*c} {sign} {e}')]
 if uid.startswith('X5'):
  c=ns[2];sign='+' if uid.endswith('add') else '−';v=a+b if sign=='+' else a-b;return [row(f'{a} {sign} {b}'),row(f'{v} × {c}')]
 if uid.startswith('X6'):
  c,d=ns[2:];sign='+' if uid.endswith('add') else '−';return [row(f'{a} × {b}'),row(f'{c} ÷ {d}'),row(f'{a*b} {sign} {c//d}')]
 if uid=='X7':m=(a+b)//2;k=(a-b)//2;return [row(f'({a} + {b}) ÷ 2'),row(f'{m} × {m}'),row(f'{k} × {k}'),row(f'{m*m} − {k*k}')]
 if uid=='X8-square-root':r=math.isqrt(b);return [row(f'{a} × {a}'),row(f'√{b}'),row(f'{a*a} − {r}')]
 if uid=='X8-root-square':r=math.isqrt(a);c=ns[2];return [row(f'√{a}'),row(f'{b} × {b}'),row(f'{r} + {b*b}'),row(f'{r+b*b} − {c}')]
 if uid=='X9':r=math.isqrt(a);c=ns[2];return [row(f'√{a}'),row(f'{r} + {b}'),row(f'{r+b} × {c}')]
 if uid=='T1-times25-root':rad=ns[2];r=math.isqrt(rad);return [row(f'{a} ÷ 4'),row(f'{a//4} × 100'),row(f'√{rad}'),row(f'{a*25} + {r}')]
 if uid=='T1-square-product':
  c=ns[2];base=a//10*10;k=a-base;cross=2*base*k;small=k*k;bt=b//10*10;bu=b%10
  return [row(f'{2*base} × {k}') if k else None,row(f'{base*base} + {cross} + {small}') if k else row(f'{base}²'),row(f'{bt} × {c}'),row(f'{bu} × {c}') if bu else None,row(f'{bt*c} + {bu*c}') if bu else None,row(f'{a*a} − {b*c}')]
 raise AssertionError(uid)
result={};totalpools=0;small=[]
for u in units:
 ts=targets[u['id']];stepcount=len(u['practiceStages'])-1;collected=[{} for _ in range(stepcount)]
 for j,q in enumerate(ts):
  parts=stages(u['id'],q);assert len(parts)==stepcount,(u['id'],len(parts),stepcount)
  for k,r in enumerate(parts):
   if r is not None:
    prompt,answer=r
    comm=re.fullmatch(r'(\d+) ([+×]) (\d+)',prompt)
    key=(comm[2],*sorted([int(comm[1]),int(comm[3])])) if comm else prompt
    collected[k].setdefault(key,[prompt,answer,j])
 pools=[]
 for k,c in enumerate(collected):
  rows=list(c.values());totalpools+=len(rows)
  if len(rows)<20:small.append([u['id'],k,len(rows)])
  pools.append(dict(title=u['practiceStages'][k]['title'],kind='guided' if stepcount==1 and u['practiceStages'][0]['title']=='Thử có hướng dẫn' else 'operation',rows=rows,distinct=len(rows),requestedTotal=None if stepcount==1 and u['practiceStages'][0]['title']=='Thử có hướng dẫn' else (u['finite'] or 20),targetMs=(u.get('existingStageBenchmarks') or [{}]*stepcount)[k].get('targetMs'),status='Câu theo nội dung đề xuất để review, chưa nối generator luyện trong game.'))
 pools.append(dict(title='Làm thẳng cả phép tính',kind='direct',rows=[[q['prompt'],q['answer'],j] for j,q in enumerate(ts)],distinct=len(ts),requestedTotal=u['assessment']['total'],targetMs=None,status='Lấy từ kho câu đích hiện có, lọc đúng bài/mức; bộ mẫu review không phải phiên game đã bắt đầu.'))
 result[u['id']]=dict(targets=[[q['prompt'],q['answer'],q['source'],q['targetMs']] for q in ts],pools=pools)
(P/'questions.json').write_text(json.dumps(dict(version=1,status='Review-only question previews',sourceHead=bank['head'],units=result),ensure_ascii=False,separators=(',',':'))+'\n')
validation=dict(status='PASS',units=len(result),directQuestions=sum(len(v['targets']) for v in result.values()),operationAndGuidedPrompts=totalpools,intermediateRowsChecked=all_checks,stepPools=sum(len(v['pools']) for v in result.values()),poolsUnder20=len(small),smallPoolDetails=small,limitations=['Kho câu đích là kho compiler snapshot, không phải toàn bộ không gian toán học của generator lớn.','Bộ câu mẫu để review, không dùng log cá nhân hoặc thay phân phối/benchmark game.','Bước kho nhỏ hiển thị đúng số câu riêng; không kéo dạng khác vào hoặc tự cho phép mọi dạng dùng bài ngắn.','Câu hỏi chọn mốc/chọn thương hỏi đại lượng cần tìm, không đưa sẵn thương vào phép nhân để giả làm bài tìm thương.'])
(P/'question-checks.json').write_text(json.dumps(validation,ensure_ascii=False,indent=2)+'\n');print({k:v for k,v in validation.items() if k not in ['smallPoolDetails','limitations']})

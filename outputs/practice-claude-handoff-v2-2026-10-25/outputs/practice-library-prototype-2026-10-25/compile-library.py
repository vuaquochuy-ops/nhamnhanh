"""Compile authored, interactive review recipes. No mutation of old curriculum snapshots."""
from pathlib import Path
import json,re,math,random,collections
ROOT=Path(__file__).resolve().parents[2];HERE=Path(__file__).resolve().parent
SRC=ROOT/'outputs/practice-curriculum-review-2026-10-24';DEST=ROOT/'outputs/practice-four-prototype-2026-10-24/public'
units=json.loads((SRC/'curriculum.json').read_text())['units'];pools=json.loads((SRC/'questions.json').read_text())['units'];groups={x['id']:x['primaryGroup'] for x in json.loads((SRC/'learning-groups.json').read_text())['units']}
SUPER=str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹','0123456789')
def power(p):
 m=re.search(r'(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)',p);return (int(m[1]),int(m[2].translate(SUPER))) if m else None

def compile_question(uid,p,answer,source,target,d):
 ns=list(map(int,re.findall(r'[0-9]+',p)));a=ns[0];b=ns[1] if len(ns)>1 else 0
 nodes=[];values={};count=0
 def calc(op,args):
  if op=='add':return sum(args)
  if op=='sub':return args[0]-args[1]
  if op=='mul':return math.prod(args)
  if op=='div':return args[0]/args[1]
  if op=='pow':return args[0]**args[1]
  if op=='root':return math.isqrt(int(args[0]))
  raise ValueError(op)
 def val(x):return values[x] if isinstance(x,str) else x
 def fmt(x):return '{'+x+'}' if isinstance(x,str) else str(int(x) if x==int(x) else x)
 def node(op,args,label,why=None,role='compute',trivial=False):
  nonlocal count
  count+=1;nid='n'+str(count);v=calc(op,[val(x) for x in args]);assert v>=0 and float(v).is_integer(),(uid,p,op,args,v)
  v=int(v);sym={'add':' + ','sub':' − ','mul':' × ','div':' ÷ ','pow':'^','root':'√'}[op]
  expr='√'+fmt(args[0]) if op=='root' else sym.join(fmt(x) for x in args)
  if op=='pow':expr=fmt(args[0])+('²' if args[1]==2 else '³' if args[1]==3 else '^'+str(args[1]))
  dep=[x for x in args if isinstance(x,str)]
  nodes.append(dict(id=nid,op=op,args=args,dependsOn=dep,expression=expr,value=v,label=label,why=why or {'add':'Gộp đúng các phần vừa tìm được.','sub':'Bớt đúng phần đã tính; giữ nguyên phần còn lại.','mul':'Tính số lần của cùng một phần.','div':'Chia thành các phần bằng nhau.','pow':'Lũy thừa là nhân lặp lại cùng một số.','root':'Tìm số tự nhân với chính nó ra số dưới căn.'}[op],role=role,trivial=trivial))
  values[nid]=v;return nid
 def mul(x,y,label='Tính tích của phần này'):return node('mul',[x,y],label)
 def add(x,y,label='Ghép hai phần'):return node('add',[x,y],label)
 def sub(x,y,label='Tính phần còn lại'):return node('sub',[x,y],label)
 def div(x,y,label='Chia phần này'):return node('div',[x,y],label)
 def square(n):
  if n<=12 or n%10==0:return node('pow',[n,2],'Tính bình phương',f'{n}² là {n} nhân với chính nó.')
  base=n//10*10;k=n-base;gap=sub(n,base,'Tìm phần hơn mốc chục')
  bigbase=node('pow',[base,2],'Tính bình phương mốc');cross=mul(2*base,gap,'Tính hai phần cạnh');small=node('pow',[gap,2],'Tính ô góc');big=add(bigbase,cross,'Ghép mốc vuông và hai phần cạnh');return add(big,small,'Thêm ô góc để đủ bình phương')
 kind='steps';config={};model=None
 if uid in ['S1','S3','S5','M1','M2','D1','D2','C1']:
  kind='recall';node('add',[answer,0],'Nhớ và tự trả lời',role='recall',trivial=True)
  if uid=='S1':x,e=power(p);config['anchor']=f'{x}² = {x} × {x}. Bình phương là số ấy nhân với chính nó.'
  elif uid=='S5':x,e=power(p);config['anchor']=f'{x}³ = {x} × {x} × {x}. Có ba thừa số giống nhau.'
  elif uid=='S3':x,e=power(p);config['anchor']=f'2^{e} gấp đôi 2^{e-1}. Mốc trước là {2**(e-1)}; tự gấp đôi để tìm kết quả.'
  elif uid.startswith('M'):config['anchor']=f'{a} × {b}: có {a} phần, mỗi phần {b}. Có thể dùng mốc bảng nhân bạn nhớ.'
  elif uid.startswith('D'):config['anchor']=f'{a} ÷ {b}: tìm một số nhân với {b} để được {a}.'
  else:config['anchor']=f'{a} + {b}: cộng hai lượng. Nếu qua 10, lấy {10-a} trong {b} để làm đầy 10 trước.' if a+b>10 else f'{a} + {b}: gộp hai lượng; có thể đếm tiếp từ số lớn hơn.'
  nodes[-1]['expression']=p;nodes[-1]['value']=answer
 elif uid=='C2':n=add(a%10,b,'Chỉ cộng phần đơn vị');add(a-a%10,n,'Giữ phần chục và ghép lại')
 elif uid=='C3':
  gap=node('sub',[10-a%10,0],'Còn thiếu bao nhiêu để tới chục?',f'Chục tiếp theo của {a} là {a+10-a%10}.',role='identify');nodes[-1]['expression']=f'{a} + □ = {a+10-a%10}'
  rest=sub(b,gap,'Đã dùng một phần, còn lại bao nhiêu?');total=add(a,gap,'Làm đầy chục');add(total,rest,'Cộng nốt phần còn lại');config={'a':a,'b':b,'gapId':gap,'restId':rest,'totalId':total};kind='bridge'
 elif uid=='C4':
  gap=node('add',[a%10,0],'Bớt bao nhiêu để lùi tới chục?',f'Mốc chục dưới {a} là {a-a%10}.',role='identify');nodes[-1]['expression']=f'{a} − □ = {a-a%10}'
  total=sub(a,gap,'Lùi về mốc chục');rest=sub(b,gap,'Còn phải bớt bao nhiêu?');sub(total,rest,'Trừ nốt phần còn lại')
 elif uid=='C12-chain':v=add(a,b,'Cộng hai số đầu');sub(v,ns[2],'Trừ số cuối')
 elif uid.startswith('C'):
  op='sub' if '−' in p else 'add';v=a;parts=[int(c)*10**i for i,c in reversed(list(enumerate(str(b)[::-1]))) if c!='0']
  for part in parts:v=node(op,[v,part],f'{"Bớt" if op=="sub" else "Thêm"} phần {part}',f'Tách {b} theo giá trị hàng, giữ kết quả vừa có để tính tiếp.')
 elif uid=='M4':v=mul(a,10,'Lấy 10 lần số ban đầu');one=node('mul',[a,1],'Một lần nữa là thêm bao nhiêu?',trivial=True);add(v,one,'Thêm một lần để đủ 11 lần')
 elif uid in ['M5-25','M5-5']:
  v=div(a,2,'Chia đôi số ban đầu');v=div(v,2,'Chia đôi thêm lần nữa') if uid=='M5-25' else v;mul(v,100 if uid=='M5-25' else 10,'Đưa về tích tròn')
 elif uid=='M8':
  delta=node('sub',[100,b] if b<100 else [b,100],'Tìm độ chênh với 100',role='identify');big=mul(a,100,'Lấy tích ở mốc 100');part=mul(a,delta,'Tính phần chênh');node('sub' if b<100 else 'add',[big,part],'Bớt phần thừa' if b<100 else 'Thêm phần thiếu')
 elif uid.startswith('M'):
  split=b if uid in ['M7','M10','M11','M12'] else a;other=a if split==b and uid in ['M7','M10','M11','M12'] else b
  pieces=[int(c)*10**i for i,c in reversed(list(enumerate(str(split)[::-1]))) if c!='0'];prods=[mul(part,other,f'Nhân phần {part}') for part in pieces];v=prods[0]
  for prod in prods[1:]:v=add(v,prod,'Ghép các tích thành phần')
 elif uid=='D3':
  base=a//b;k=node('add',[base,0],'Có bao nhiêu lần số chia mà chưa vượt tổng?',f'Tìm k sao cho {b}×k ≤ {a} nhưng {b}×(k+1) > {a}.',role='identify');nodes[-1]['expression']=f'{b} × k ≤ {a} < {b} × (k + 1)';used=mul(b,k,'Tìm phần chia hết');sub(a,used,'Số dư là phần còn lại');config={'a':a,'b':b}
 elif uid.startswith('D'):
  kind='division';quot=a//b;scale=100 if quot>=100 else 10;base=min(3*scale,max(scale,quot//scale*scale));chunk=base*b
  # A round smaller base remains available even for exact round quotients.
  if chunk>=a:base=max(1,base-scale);chunk=base*b
  config={'a':a,'b':b,'scale':scale,'exampleFactor':base,'exampleChunk':chunk}
  k=node('mul',[base,b],'Tìm một bội thuận tiện',f'Bội của {b} là kết quả {b} nhân một số tự nhiên.',role='identify');left=sub(a,k,'Còn lại bao nhiêu?');tail=div(left,b,'Chia phần còn lại');add(base,tail,'Cộng hai phần thương')
 elif uid.startswith('P1'):
  div(b,10 if uid=='P1-10' else 2,'Tìm một phần mười' if uid=='P1-10' else 'Tìm một nửa')
 elif uid in ['P2-25','P2-75']:
  v=div(b,2,'Tìm một nửa');v=div(v,2,'Chia đôi để có một phần tư');
  if uid=='P2-75':mul(v,3,'Lấy ba phần tư')
 elif uid=='P2-20':v=mul(b,2,'Nhân đôi số ban đầu');div(v,10,'Chia 10 để được 20%')
 elif uid in ['P4-5','P4-15']:
  ten=div(b,10,'Tìm 10%');five=div(ten,2,'5% là nửa của 10%');
  if uid=='P4-15':add(ten,five,'Ghép 10% và 5%')
 elif uid=='P3':v=div(ns[2],b,'Tìm một phần theo mẫu số');mul(v,a,'Lấy số phần theo tử số')
 elif uid=='P5':ten=div(b,10,'Tìm 10%');five=div(ten,2,'Tìm một phần 5%');k=node('div',[a,5],'Cần bao nhiêu phần 5%?',role='identify');mul(five,k,'Lấy đủ số phần cần tìm')
 elif uid.startswith('P6'):
  five=div(a,20,'Tìm 5% của số gốc');diff=mul(five,b//5,'Tính phần tăng' if uid.endswith('up') else 'Tính phần giảm');node('add' if uid.endswith('up') else 'sub',[a,diff],'Tìm giá trị mới sau thay đổi')
 elif uid=='P7':
  # Percent may be75: use one quarter then all four, never fractional number of parts.
  pct=a;part=b;g=math.gcd(pct,100);known=pct//g;whole=100//g
  k=node('div',[pct,g],f'{pct}% gồm bao nhiêu phần {g}%?',f'Chia 100% thành {whole} phần bằng nhau, mỗi phần {g}%.',role='identify')
  nodes[-1]['expression']=f'{pct}% = □/{whole}';one=div(part,k,f'Tìm giá trị một phần {g}%');mul(one,whole,'Lấy đủ các phần để khôi phục số gốc')
 elif uid.startswith('SQ') or uid=='S9-square':square(power(p)[0])
 elif uid.startswith('ROOT') or uid=='S9-root':
  n=math.isqrt(a);lo=(n//10)*10;hi=lo+10
  if lo==0:lo=1;hi=10
  candidate=node('root',[a],'Tìm ứng viên căn chính phương',f'Tìm n giữa {lo} và {hi}, sao cho n×n={a}. Dùng các mốc bình phương để khoanh khoảng.',role='root-candidate');nodes[-1]['expression']=f'n × n = {a}'
  kind='root';config={'radicand':a,'lo':lo,'hi':hi,'candidateId':candidate}
 elif uid in ['X1','X3']:kind='inverse';v=sub(b,a,'Tìm phần còn thiếu');config={'a':a,'total':b,'check':f'{a} + {{'+v+'} = '+str(b)}
 elif uid=='X4':kind='inverse';v=div(b,a,'Tìm thừa số còn thiếu');config={'a':a,'total':b,'check':f'{{{v}}} × {a} = {b}'}
 elif uid.startswith('X2'):
  kind='expression';v=mul(b,ns[2],'Tính cụm nhân trước');node('add' if uid.endswith('add') else 'sub',[a,v],'Tính phần còn lại');model={'type':'binary','op':'add' if uid.endswith('add') else 'sub','left':a,'right':{'ref':v,'original':f'{b} × {ns[2]}'}}
 elif uid.startswith('X5a'):
  kind='expression';v=add(a,b,'Tính trong ngoặc trước');w=mul(v,ns[2],'Nhân kết quả của ngoặc');node('add' if uid.endswith('add') else 'sub',[w,ns[3]],'Tính phần cuối')
 elif uid.startswith('X5'):
  kind='expression';v=node('add' if uid.endswith('add') else 'sub',[a,b],'Tính trong ngoặc trước');mul(v,ns[2],'Nhân kết quả của ngoặc')
 elif uid.startswith('X6'):
  kind='expression';x=mul(a,b,'Tính cụm nhân');y=div(ns[2],ns[3],'Tính cụm chia');node('add' if uid.endswith('add') else 'sub',[x,y],'Ghép hai cụm đã tính')
 elif uid=='X7':
  mid=node('div',[a+b,2],'Tìm mốc giữa hai số',f'Cộng {a} và {b}, rồi chia đôi để tìm mốc giữa.',role='identify');nodes[-1]['expression']=f'({a} + {b}) ÷ 2';gap=sub(a,mid,'Kiểm tra độ chênh với mốc');sq=node('pow',[mid,2],'Bình phương mốc');small=node('pow',[gap,2],'Bình phương độ chênh');sub(sq,small,'Bớt ô vuông nhỏ khỏi ô vuông mốc')
 elif uid=='X8-square-root':kind='expression';x=node('pow',[a,2],'Tính bình phương');y=node('root',[b],'Tìm căn');sub(x,y,'Lấy hiệu hai cụm')
 elif uid=='X8-root-square':kind='expression';x=node('root',[a],'Tìm căn');y=node('pow',[b,2],'Tính bình phương');z=add(x,y,'Cộng hai cụm trước');sub(z,ns[2],'Trừ số cuối')
 elif uid=='X9':kind='expression';x=node('root',[a],'Tìm căn trong ngoặc');y=add(x,b,'Hoàn thành ngoặc');mul(y,ns[2],'Nhân bên ngoài ngoặc')
 elif uid=='T1-times25-root':kind='expression';x=div(a,4,'Chia 4 trước');y=mul(x,100,'Hoàn thành cụm nhân 25');nodes[-1]['original']=f'{a} × 25';z=node('root',[ns[2]],'Tìm căn của cụm còn lại');add(y,z,'Cộng hai cụm')
 elif uid=='T1-square-product':kind='expression';x=square(power(p)[0]);nodes[-1]['original']=f'{a}²';y=mul(ns[1],ns[2],'Tính cụm nhân');sub(x,y,'Lấy hiệu hai cụm')
 else:raise AssertionError(uid)
 assert nodes[-1]['value']==answer,(uid,p,nodes[-1],answer)
 intro = {
 'M4':'11 = 10 + 1. Lấy mười lần số ban đầu rồi thêm một lần nữa.',
 'M5-25':'25 = 100 ÷ 4. Chia số ban đầu cho 4 bằng hai lần chia đôi, rồi nhân 100.',
 'M5-5':'5 = 10 ÷ 2. Chia đôi trước rồi nhân 10 sẽ cho cùng kết quả nhân 5.',
 'M8':'Lấy tích ở mốc 100. Nếu thừa số nhỏ hơn 100, bớt phần thừa; nếu lớn hơn 100, cộng phần thiếu.',
 'C3':'Tìm chục tiếp theo, lấy đúng phần còn thiếu từ số đang cộng. Làm đầy chục rồi cộng nốt phần còn lại.',
 'C4':'Lùi về chục gần nhất trước. Từ số cần trừ, bỏ phần đã dùng rồi trừ nốt.',
 'P1-10':'10% là một trong mười phần bằng nhau: chia số ban đầu cho 10.',
 'P1-50':'50% là một nửa: chia số ban đầu cho 2.',
 'P2-25':'25% là một phần tư. Chia đôi rồi chia đôi lần nữa.',
 'P2-75':'75% là ba phần tư. Tìm một phần tư trước rồi lấy ba lần phần ấy.',
 'P2-20':'20% là hai phần mười. Nhân đôi rồi chia 10.',
 'P4-5':'5% là một nửa của 10%. Tìm 10% trước rồi chia đôi.',
 'P4-15':'15% gồm 10% và 5%. Tìm hai phần ấy từ cùng số gốc rồi cộng lại.',
 'P3':'Mẫu số cho biết chia thành bao nhiêu phần. Tử số cho biết cần lấy mấy phần.',
 'P5':'Chia tỷ lệ cần tìm thành các phần 5%. Tìm giá trị một phần rồi lấy đủ số phần.',
 'P6-up':'Tìm phần được tăng thêm trước, rồi cộng phần ấy với giá trị ban đầu.',
 'P6-down':'Tìm phần bị giảm trước, rồi trừ phần ấy khỏi giá trị ban đầu.',
 'P7':'Đổi tỷ lệ thành số phần bằng nhau. Từ giá trị các phần đã biết, tìm một phần rồi lấy đủ toàn bộ.',
 'X7':'Tìm mốc giữa hai thừa số và kiểm tra độ chênh hai bên bằng nhau. Tích bằng bình phương mốc trừ bình phương độ chênh.',
 'X1':'Tổng gồm số đã biết và phần còn thiếu. Lấy tổng trừ số đã biết để tìm phần thiếu.',
 'X3':'Giữ vai trò của tổng và số đã biết. Lấy tổng trừ số đã biết, rồi kiểm tra bằng cách cộng lại.',
 'X4':'Tích bằng thừa số đã biết nhân với phần cần tìm. Lấy tích chia cho thừa số đã biết.',
 }.get(uid)
 if not intro:
  if kind=='recall':intro=config['anchor']
  elif kind=='root':intro='Căn chính phương là số tự nhân với chính nó ra số dưới căn. Dùng hai mốc bình phương để khoanh khoảng, rồi tìm và kiểm tra ứng viên.'
  elif kind=='division':intro='Tìm một bội thuận tiện của số chia nhỏ hơn tổng. Bớt phần ấy, chia phần còn lại rồi cộng hai phần thương.'
  elif kind=='expression':intro='Chọn cụm có thể tính trước: trong ngoặc trước, rồi nhân/chia, sau đó cộng/trừ. Kết quả thay đúng cụm tại vị trí cũ; các cụm độc lập đều có thể làm trước.'
  elif uid.startswith('SQ') or uid=='S9-square':intro='Tách số thành mốc chục và phần hơn. Bình phương gồm ô vuông mốc, hai phần cạnh và ô góc; phải gộp đủ các phần.'
  elif uid.startswith('M'):intro='Tách một thừa số theo hàng. Nhân từng phần với thừa số còn lại rồi cộng các tích; giữ đúng giá trị chục, trăm.'
  elif uid.startswith('C'):intro='Tách số cần cộng hoặc trừ theo giá trị hàng. Làm từng phần và cập nhật kết quả trong cùng phép tính.'
  else:intro=nodes[0]['why']
 return {'prompt':p,'answer':answer,'source':source,'targetMs':target,'d':d,'intro':intro,'nodes':nodes,'kind':kind,'config':config,'model':model,'factKey':uid+':'+p}

compiled=[];checks=[]
for u in units:
 uid=u['id'];pool=pools[uid]['targets'];profiles={x['id']:x for x in u['sourceProfiles']};rows=[]
 # Spread deterministic samples across the actual source bank; avoid sequential answers.
 candidates=pool[:];random.Random('learning-library:'+uid).shuffle(candidates)
 # Include validated authored example if present in this bank.
 pos=next((i for i,x in enumerate(candidates) if x[0]==u['prompt']),None)
 if pos is not None:candidates.insert(0,candidates.pop(pos))
 limit=min(42,len(candidates))
 for p,answer,source,target in candidates[:limit]:rows.append(compile_question(uid,p,answer,source,target,profiles[source]['d']))
 finite=bool(u['finite']);recall=groups[uid]=='recall';count=min(8 if recall else 10,len(rows))
 if len(rows)>30:learn=0;train=list(range(1,1+count));exam=list(range(1+count,min(1+count+20,len(rows))))
 else:learn=0;train=list(range(count));exam=list(range(min(20,len(rows))))
 # Exam is a review simulation for pending small-domain contracts.
 pending=finite;assessment={'count':len(exam),'minQualified':None if pending else 18,'pending':pending}
 compiled.append({'id':uid,'title':u['title'],'category':u['category'],'group':groups[uid], 'idea':u['idea'],'variants':u['variants'],'sourceIds':u['sources'],'method':u['method'],'domain':u['domain'],'finite':finite,'questions':rows,'learnIndex':learn,'practiceIndices':train,'examIndices':exam,'assessment':assessment,'poolSize':len(pool),'reviewStatus':'draft','legacyPilot':uid in ['M4','D6','X2-add','X2-sub']})
 checks.append({'id':uid,'questions':len(rows),'nodes':sum(len(q['nodes']) for q in rows),'practice':len(train),'exam':len(exam),'pending':pending})
obj={'version':'library-review-v1-20261025','status':'interactive prototype for human review; not production policy','sourceHead':json.loads((SRC/'curriculum.json').read_text())['sourceHead'],'courses':compiled}
DEST.mkdir(exist_ok=True);(DEST/'learning-library.json').write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':'))+'\n')
(HERE/'compiler-checks.json').write_text(json.dumps({'status':'PASS','courses':len(compiled),'questions':sum(x['questions'] for x in checks),'nodes':sum(x['nodes'] for x in checks),'pendingSmallDomain':sum(x['pending'] for x in checks),'details':checks},ensure_ascii=False,indent=2)+'\n')
print('Compiled',len(compiled),'courses;',sum(x['questions'] for x in checks),'questions;',sum(x['nodes'] for x in checks),'nodes')

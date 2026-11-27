"""Validate worked/retry targets against numeric source-generator domains (not timing efficacy)."""
import json,re,math
from pathlib import Path
p=Path(__file__).resolve().parent
units=json.loads((p/'curriculum.json').read_text())['units']
def inside(x,a,b):return a<=x<=b
def accepts(s,p,answer):
 ns=list(map(int,re.findall('[0-9]+',p)));a=ns[0];b=ns[1] if len(ns)>1 else 0;u=a%10;v=b%10
 if s=='C1':return inside(a,3,9) and inside(b,3,9)
 if s=='C2':return inside(a//10,1,9) and inside(u,1,7) and inside(b,2,9-u)
 if s=='C3':return inside(a//10,1,9) and inside(u,2,9) and inside(b,max(2,10-u),9)
 if s=='C4':return inside(a//10,1,9) and inside(u,0,7) and inside(b,u+1,9)
 if s=='C5':return inside(a//10,1,8) and inside(b//10,1,9-a//10) and inside(u,1,8) and inside(v,1,9-u)
 if s=='C5a':return inside(a//10,3,9) and inside(b//10,1,a//10-1) and inside(u,2,9) and inside(v,1,u)
 if s in ['C5b','C6','C8','C9a','C10','C12','C13']:
  if s=='C12' and len(ns)==3:return inside(a,200,699) and inside(b,101,399) and inside(ns[2],101,a+b-100)
  ranges={'C5b':(1,4,1,3),'C6':(1,9,1,9),'C8':(10,89,1,9),'C10':(10,89,10,89),'C12':(100,999,10,99),'C13':(100,599,100,599)}
  if s=='C9a':return inside(a//100,1,8) and inside(a//10%10,2,9) and inside(b//10,max(1,9-a//10%10),9) and inside(u,1,9) and inside(v,max(1,10-u),9)
  lo,hi,lob,hib=ranges[s];return inside(a//10,lo,hi) and inside(b//10,lob,hib) and inside(u,1,9) and inside(v,max(1,10-u),9)
 if s in ['C7','C9','C11','C14']:
  if not(inside(v,1,9) and inside(u,0,v-1)):return False
  if s=='C7':return inside(b//10,1,8) and inside(a//10,b//10+1,9)
  if s=='C9':return inside(a//10,10,89) and inside(b//10,1,9)
  if s=='C11':return inside(b//10,10,86) and inside(a//10,b//10+2,98)
  return inside(b//10,100,700) and inside(a//10,b//10+30,999)
 if s in ['M1','M2']:
  lo,hi,blo=(2,5,2) if s=='M1' else (6,9,3)
  return (inside(a,lo,hi) and inside(b,blo,9)) or (inside(b,lo,hi) and inside(a,blo,9))
 if s=='M3':return inside(b,2,4) and inside(a//10,1,9//b) and inside(u,1,9//b)
 if s=='M4':return b==11 and inside(a,12,97) and a%11!=0
 if s=='M4a':return inside(b,3,4) and inside(a//10,1,3) and inside(u,math.ceil(10/b),9)
 if s=='M5':return (b==25 and a%4==0 and inside(a//4,3,24)) or (b==5 and a%2==0 and inside(a//2,51,499))
 if s=='M6':return inside(a//10,1,9) and inside(u,2,9) and inside(b,max(3,math.ceil(10/u)),9)
 if s=='M7':return inside(a,12,19) and inside(b,12,19)
 if s=='M8':return all(inside(x,91,109) and x!=100 for x in [a,b])
 if s=='M9':return inside(a,101,999) and inside(b,3,9)
 if s in ['M10','M11']:lo,hi=(23,89) if s=='M10' else (56,99);return all(inside(x,lo,hi) and x%10 for x in [a,b])
 if s=='M12':return inside(a,101,899) and inside(b,12,49)
 if s=='D3':return inside(a,20,99) and inside(b,3,9) and a%b!=0
 if s.startswith('D'):
  if a%b:return False
  q=a//b
  if s in ['D1','D2']:return inside(b,2,5) and inside(q,3,9) if s=='D1' else inside(b,6,9) and inside(q,3,9)
  if s=='D4':return b in [3,4,6,7,8,9] and q in [13,14,16,17,18,19,21,22,23,24,26,27,28,29]
  if s=='D4a':return b in [4,6,7,8,9] and inside(q,31,79) and q%5!=0
  if s=='D5':return inside(b,3,9) and inside(a,120,990)
  if s=='D6':return inside(b,11,29) and inside(q,12,49) and inside(a,120,999)
  if s=='D7':return inside(b,17,49) and inside(q,math.ceil(1000/b),min(75,4999//b))
 if s=='P1':return (a==10 and b%10==0 and inside(b,30,990)) or (a==50 and b%2==0 and inside(b,20,500))
 if s=='P2':return a in [20,25,75] and (b%5==0 and inside(b,20,400) if a==20 else b%4==0 and inside(b,20,400))
 if s=='P3':return (a,b) in [(2,3),(3,4),(2,5),(3,5),(4,5)] and ns[2]%b==0 and inside(ns[2]//b,12,60)
 if s=='P4':return a in [5,15] and b%20==0 and inside(b,40,500)
 if s=='P5':return a%5==0 and inside(a,15,95) and b%20==0 and inside(b,60,600)
 if s=='P6':return a%20==0 and inside(a,60,600) and b in [10,15,20,25,30,40,50]
 if s=='P7':return a in [10,20,25,40,50,60,75] and answer%20==0 and inside(answer,60,600)
 if s in ['S1','S4','S5','S7']:lo,hi={'S1':(3,12),'S4':(13,25),'S5':(3,10),'S7':(26,50)}[s];return inside(a,lo,hi) and p.endswith('³' if s=='S5' else '²')
 if s=='S3':return p.startswith('2') and inside(round(math.log2(answer)),7,11) and 2**round(math.log2(answer))==answer
 if s in ['S2','S6','S8']:lo,hi={'S2':(6,12),'S6':(13,25),'S8':(26,50)}[s];return p.startswith('√') and inside(answer,lo,hi)
 if s=='S9':return inside(answer,51,99) if p.startswith('√') else inside(a,51,99)
 if s=='X1':return inside(a,3,9) and inside(answer,2,9)
 if s=='X3':return inside(a,11,79) and inside(answer,11,79)
 if s=='X4':return inside(a,3,9) and inside(answer,12,29)
 if s=='X2':return inside(b,3,9) and inside(ns[2],3,9) and (inside(a,5,40) if '+' in p else inside(a,b*ns[2]+1,b*ns[2]+40))
 if s=='X5':return inside(ns[2],3,9) and ((inside(a,5,40) and inside(b,5,40)) if '+' in p else (inside(a,20,60) and inside(b,5,a-5)))
 if s=='X5a':return inside(a,12,39) and inside(b,11,29) and inside(ns[2],3,9) and inside(ns[3],11,49)
 if s=='X6':return inside(a,3,9) and inside(b,3,9) and inside(ns[3],2,6) and ns[2]%ns[3]==0 and inside(ns[2]//ns[3],3,8)
 if s=='X7':m=(a+b)/2;k=(a-b)/2;return m%10==0 and inside(m,20,90) and inside(k,1,9)
 if s=='X8':return (inside(math.isqrt(a),5,15) and inside(b,3,12) and inside(ns[2],1,min(30,math.isqrt(a)+b*b))) if p.startswith('√') else (inside(a,6,12) and inside(math.isqrt(b),5,15))
 if s=='X9':return inside(math.isqrt(a),6,20) and inside(b,2,15) and inside(ns[2],6,19)
 if s=='T1':return (inside(a,24,96) and a%4==0 and b==25 and inside(math.isqrt(ns[2]),26,50)) if '+' in p else (inside(a,31,50) and inside(b,12,29) and inside(ns[2],11,29))
 raise AssertionError(s)
n=0
for u in units:
 for prompt,answer in [(u['prompt'],u['answer']),(u['retryTask']['prompt'],u['retryTask']['answer'])]:
  assert any(accepts(s,prompt,answer) for s in u['sources']),(u['id'],prompt,answer)
  n+=1
r={'status':'PASS','sourceDomainFixtures':n,'notes':'83worked+83retrytargetscheckedagainstnumericconditionsfromskills.ts; not a generator enumeration or runtime selector test.'}
(p/'domain-checks.json').write_text(json.dumps(r,indent=2)+'\n');print(r)

from collections import defaultdict
import math
def half(n):
    r=0; h=0
    for i,d in enumerate(str(n)):
        r=(10*r+int(d))%2
        if i<len(str(n))-1: h+=r
    return h

def answer(row):
    a,op,b=row
    if op=='+': return a+b
    if op=='−': return a-b
    if op=='×': return a*b
    if op=='÷': return a//b
    if op=='%': return a*b//100
    if op=='frac':
        n,d=map(int,b.split('/')); return a*n//d
    if op=='²': return a*a
    if op=='√': return math.isqrt(a)
    if op in ('?+L','?+R','+?='): return b-a
    x,y=map(int,b.split(','))
    if op=='+×': return a+x*y
    if op=='−×': return a-x*y
    if op=='(+)×': return (a+x)*y
    if op=='(−)×': return (a-x)*y
    raise AssertionError(row)

def key(row):
    a,op,b=row
    if op in ('+','×'): return (op,*sorted((a,b)))
    if op in ('?+L','?+R','+?='): return ('missing-addend',a,b)
    if op in ('+×','−×'):
        x,y=map(int,b.split(',')); return (op,a,*sorted((x,y)))
    if op=='(+)×':
        x,y=map(int,b.split(',')); return (op,*sorted((a,x)),y)
    return (op,a,b)

def show(row):
    a,op,b=row; z=answer(row)
    if op=='%': return f'{b}% của {a} = {z}'
    if op=='frac': return f'{b} của {a} = {z}'
    if op=='²': return f'{a}² = {z}'
    if op=='√': return f'√{a} = {z}'
    if op=='?+L': return f'? + {a} = {b} → ? = {z}'
    if op in ('?+R','+?='): return f'{a} + ? = {b} → ? = {z}'
    if op in ('+×','−×','(+)×','(−)×'):
        x,y=map(int,b.split(','))
        expression=f'{a} {op[1]} {x}' if op.startswith('(') else f'{a} {op[0]} {x}'
        if op.startswith('('): expression='('+expression+')'
        return f'{expression} × {y} = {z}'
    return f'{a} {op} {b} = {z}'

# Every predicate below is a content selection condition, not executable game code.
TYPES = {}
def add(k, ident, text, pred):
    TYPES.setdefault(k,[]).append(dict(id=ident, text=text, pred=pred))

add('C1','A1','a+b<10',lambda a,o,b:a+b<10)
add('C1','A2','a+b=10',lambda a,o,b:a+b==10)
add('C1','A3','a+b>10',lambda a,o,b:a+b>10)
add('C2','A1','u+v<9; t≤4',lambda a,o,b:a%10+b<9 and a//10<=4)
add('C2','A2','u+v<9; t≥5',lambda a,o,b:a%10+b<9 and a//10>=5)
add('C2','A3','u+v=9; t từ 1–9',lambda a,o,b:a%10+b==9)
for k in ('C3','C5b','C6','C8'):
    if k=='C3':
        add(k,'A1','a+b<100; u+v=10',lambda a,o,b:a+b<100 and a%10+b==10)
        add(k,'A2','a+b<100; u+v>10',lambda a,o,b:a+b<100 and a%10+b>10)
        add(k,'B1','a+b=100',lambda a,o,b:a+b==100)
        add(k,'B2','a+b>100',lambda a,o,b:a+b>100)
    elif k=='C5b':
        add(k,'A1','u+v=10',lambda a,o,b:a%10+b%10==10)
        add(k,'A2','u+v>10',lambda a,o,b:a%10+b%10>10)
    elif k=='C6':
        add(k,'A1','a+b<100; u+v=10',lambda a,o,b:a+b<100 and a%10+b%10==10)
        add(k,'A2','a+b<100; u+v>10',lambda a,o,b:a+b<100 and a%10+b%10>10)
        add(k,'B1','a+b=100',lambda a,o,b:a+b==100)
        add(k,'B2','a+b>100',lambda a,o,b:a+b>100)
    else:
        add(k,'A1','t+w≤8; u+v=10',lambda a,o,b:(a//10)%10+b//10<=8 and a%10+b%10==10)
        add(k,'A2','t+w≤8; u+v>10',lambda a,o,b:(a//10)%10+b//10<=8 and a%10+b%10>10)
        add(k,'B1','t+w=9: nhớ đơn vị mới làm qua trăm',lambda a,o,b:(a//10)%10+b//10==9)
        add(k,'B2','t+w≥10: cộng phần chục đã qua trăm',lambda a,o,b:(a//10)%10+b//10>=10)
add('C4','A1','u>0; a−b≥10',lambda a,o,b:a%10>0 and a-b>=10)
add('C4','A2','u=0; a−b≥10',lambda a,o,b:a%10==0 and a-b>=10)
add('C4','A3','a−b<10, gồm u=0 hoặc u>0',lambda a,o,b:a-b<10)
add('C5','A1','t+w≤8 và u+v≤8',lambda a,o,b:a//10+b//10<=8 and a%10+b%10<=8)
add('C5','A2','t+w=9, bất kể u+v trong miền',lambda a,o,b:a//10+b//10==9)
add('C5','A3','t+w≤8 và u+v=9',lambda a,o,b:a//10+b//10<=8 and a%10+b%10==9)
add('C5a','A1','u−v>0; t−w≥2',lambda a,o,b:a%10>b%10 and a//10-b//10>=2)
add('C5a','A2','u=v: kết quả tận cùng 0',lambda a,o,b:a%10==b%10)
add('C5a','A3','u−v>0; t−w=1',lambda a,o,b:a%10>b%10 and a//10-b//10==1)
add('C7','A1','u>0; t−w≥2',lambda a,o,b:a%10>0 and a//10-b//10>=2)
add('C7','A2','u=0; t−w≥2',lambda a,o,b:a%10==0 and a//10-b//10>=2)
add('C7','A3','t−w=1: kết quả một chữ số',lambda a,o,b:a//10-b//10==1)
add('C9','A1','t>w; u>0',lambda a,o,b:(a//10)%10>b//10 and a%10>0)
add('C9','A2','t>w; u=0',lambda a,o,b:(a//10)%10>b//10 and a%10==0)
add('C9','B1','t=0: đi qua hàng chục 0',lambda a,o,b:(a//10)%10==0)
add('C9','B2','1≤t≤w; a−b<100',lambda a,o,b:1<=(a//10)%10<=b//10 and a-b<100)
add('C9','B3','1≤t≤w; a−b≥100',lambda a,o,b:1<=(a//10)%10<=b//10 and a-b>=100)

# Canonical factor allocation prevents swapped factors from filling two types.
for k,factors in [('M1',range(2,6)),('M2',range(6,10))]:
    for i,f in enumerate(factors,1):
        add(k,f'A{i}',f'Nhóm ×{f}: f là thừa số nhỏ nhất nằm trong tập bảng {"2–5" if k=="M1" else "6–9"}',
            lambda a,o,b,f=f,factors=tuple(factors):min(x for x in (a,b) if x in factors)==f)
for b in (2,3,4):
    add('M3',f'A{b-1}',f'b={b}; không nhớ ở hai tích chữ số',lambda a,o,x,b=b:x==b)
add('M4','A1','N không tận cùng 0; t+u<10',lambda a,o,b:a%10!=0 and a//10+a%10<10)
add('M4','A2','N tận cùng 0',lambda a,o,b:a%10==0)
add('M4','B1','t+u=10',lambda a,o,b:a//10+a%10==10)
add('M4','B2','t+u>10',lambda a,o,b:a//10+a%10>10)
add('M4a','A1','b=3',lambda a,o,b:b==3)
add('M4a','A2','b=4',lambda a,o,b:b==4)
add('M5','25-A1','b=25; N chia hết 20; q=N/4 tận cùng 0',lambda a,o,b:b==25 and a%20==0 and (a//4)%10==0)
add('M5','25-A2','b=25; N chia hết 20; q tận cùng 5',lambda a,o,b:b==25 and a%20==0 and (a//4)%10==5)
for i,h in enumerate((0,1,2),1):
    add('M5',f'25-B{i}',f'b=25; N không chia hết 20; H(N)={h}',lambda a,o,b,h=h:b==25 and a%20!=0 and half(a)+half(a//2)==h)
add('M5','5-A1','b=5; h(N)=0',lambda a,o,b:b==5 and half(a)==0)
add('M5','5-B1','b=5; h(N)>0 và N<200',lambda a,o,b:b==5 and half(a)>0 and a<200)
add('M5','5-B2','b=5; N≥200 và h(N)=1',lambda a,o,b:b==5 and a>=200 and half(a)==1)
add('M5','5-B3','b=5; N≥200 và h(N)=2',lambda a,o,b:b==5 and a>=200 and half(a)==2)
for j,(lo,hi) in enumerate(((3,4),(5,7),(8,9))):
    add('M6',f'A{2*j+1}',f'{lo}≤b≤{hi}; 10≤u×b<20 (nhớ 1)',lambda a,o,b,lo=lo,hi=hi:lo<=b<=hi and 10<=a%10*b<20)
    add('M6',f'A{2*j+2}',f'{lo}≤b≤{hi}; u×b≥20 (nhớ từ 2)',lambda a,o,b,lo=lo,hi=hi:lo<=b<=hi and a%10*b>=20)
for k,ds in [('D1',range(2,6)),('D2',range(6,10))]:
    for i,d in enumerate(ds,1): add(k,f'A{i}',f'Số chia d={d}; thương q=3–9',lambda a,o,b,d=d:b==d)
add('P1','10-A1','p=10; N hai chữ số',lambda a,o,b:b==10 and a<100)
add('P1','10-A2','p=10; N ba chữ số',lambda a,o,b:b==10 and a>=100)
add('P1','50-A1','p=50; h(N)=0; N hai chữ số',lambda a,o,b:b==50 and half(a)==0 and a<100)
add('P1','50-A2','p=50; h(N)=0; N ba chữ số',lambda a,o,b:b==50 and half(a)==0 and a>=100)
add('P1','50-B1','p=50; h(N)=1',lambda a,o,b:b==50 and half(a)==1)
add('P1','50-B2','p=50; h(N)=2',lambda a,o,b:b==50 and half(a)==2)

def p2(n,p):
    h=half(n)+half(n//2); q=n//4; m=int(q>=10 and q%10>=4)
    if p in (25,75) and n%20==0:
        z=n if p==25 else 3*q; s=1 if p==25 else 3
        return f'S{s}.{(1 if q%10==0 else 3)+(z>=100)}'
    if p==25: return f'S2.{min(h+1,4)}'
    if p==75:
        i=(1 if h==0 else 2 if h==1 else 3 if h==2 else 4) if not m else (5 if h<=1 else 6)
        return f'S4.{i}'
    if n%10==0:
        t=n//10; u=t%10
        i=(1 if n//5<10 else 2) if n<100 else (3 if n//100==1 else 4) if u<=4 else 5 if u==5 else 6
        return f'S5.{i}'
    i=(1 if n//5<10 else 2) if n<100 else (3 if n//100==1 else 4) if (n//10)%10<=4 else (5 if n//100==1 else 6)
    return f'S6.{i}'

P2TEXT = {
'S1.1':'p=25; N chia hết 20; q=N/4 tận cùng 0; N<100',
'S1.2':'p=25; N chia hết 20; q tận cùng 0; N≥100',
'S1.3':'p=25; N chia hết 20; q tận cùng 5; N<100',
'S1.4':'p=25; N chia hết 20; q tận cùng 5; N≥100',
'S2.1':'p=25; N không chia hết 20; H=0; N<100',
'S2.2':'p=25; N không chia hết 20; H=1',
'S2.3':'p=25; N không chia hết 20; H=2',
'S2.4':'p=25; N không chia hết 20; H≥3; N≥100',
'S3.1':'p=75; N chia hết 20; q tận cùng 0; 3q<100',
'S3.2':'p=75; N chia hết 20; q tận cùng 0; 3q≥100',
'S3.3':'p=75; N chia hết 20; q tận cùng 5; 3q<100',
'S3.4':'p=75; N chia hết 20; q tận cùng 5; 3q≥100',
'S4.1':'p=75; N không chia hết 20; H=0, M=0; 3q<100',
'S4.2':'p=75; N không chia hết 20; H=1, M=0',
'S4.3':'p=75; N không chia hết 20; H=2, M=0',
'S4.4':'p=75; N không chia hết 20; H≥3, M=0; 3q≥100',
'S4.5':'p=75; N không chia hết 20; H≤1, M=1',
'S4.6':'p=75; N không chia hết 20; H≥2, M=1',
'S5.1':'p=20; N tận cùng 0; N<100; N/5<10',
'S5.2':'p=20; N tận cùng 0; N<100; N/5≥10',
'S5.3':'p=20; N tận cùng 0; hàng trăm 1; đơn vị N/10 từ 0–4',
'S5.4':'p=20; N tận cùng 0; hàng trăm 2–4; đơn vị N/10 từ 0–4; N≤400',
'S5.5':'p=20; N tận cùng 0; N≥100; đơn vị N/10 là 5',
'S5.6':'p=20; N tận cùng 0; N≥100; đơn vị N/10 từ 6–9',
'S6.1':'p=20; N tận cùng 5; N<100; N/5<10',
'S6.2':'p=20; N tận cùng 5; N<100; N/5≥10',
'S6.3':'p=20; N tận cùng 5; hàng trăm 1; hàng chục 0–4',
'S6.4':'p=20; N tận cùng 5; hàng trăm 2–3; hàng chục 0–4',
'S6.5':'p=20; N tận cùng 5; hàng trăm 1; hàng chục 5–9',
'S6.6':'p=20; N tận cùng 5; hàng trăm 2–3; hàng chục 5–9'}
for ident,txt in P2TEXT.items(): add('P2',ident,txt,lambda a,o,b,ident=ident:p2(a,b)==ident)
for j,f in enumerate(('2/3','3/4','2/5','3/5','4/5')):
    n,d=map(int,f.split('/'))
    add('P3',f'A{2*j+1}',f'Phân số {f}; k=N/{d}; (k mod 10)×{n}<10',lambda a,o,b,f=f,n=n,d=d:b==f and (a//d)%10*n<10)
    add('P3',f'A{2*j+2}',f'Phân số {f}; k=N/{d}; (k mod 10)×{n}≥10',lambda a,o,b,f=f,n=n,d=d:b==f and (a//d)%10*n>=10)
for i,(lo,hi) in enumerate(((3,5),(6,9),(10,12)),1): add('S1',f'A{i}',f'n từ {lo}–{hi}',lambda a,o,b,lo=lo,hi=hi:lo<=a<=hi)
for i,(lo,hi) in enumerate(((6,9),(10,13)),1): add('S2',f'A{i}',f'n=√N từ {lo}–{hi}',lambda a,o,b,lo=lo,hi=hi:lo<=math.isqrt(a)<=hi)
for i,(pos,small) in enumerate((('?+L',True),('?+R',True),('?+L',False),('?+R',False)),1):
    add('X1',f'A{i}',f'Ẩn {"bên trái" if pos=="?+L" else "bên phải"}; tổng {"≤10" if small else ">10"}',lambda a,o,b,pos=pos,small=small:o==pos and (b<=10)==small)
for i,carry in enumerate((False,True),1): add('X2',f'A{i}',f'Nhánh cộng; u(a)+u(bc){"≥" if carry else "<"}10',lambda a,o,b,carry=carry:o=='+×' and (a%10+math.prod(map(int,b.split(',')))%10>=10)==carry)
for i,borrow in enumerate((False,True),1): add('X2',f'B{i}',f'Nhánh trừ; u(a){"<" if borrow else "≥"}u(bc)',lambda a,o,b,borrow=borrow:o=='−×' and (a%10<math.prod(map(int,b.split(',')))%10)==borrow)
add('X3','A1','Tổng s<100; u(s)≥u(a): phép trừ đảo không mượn',lambda a,o,s:s<100 and s%10>=a%10)
add('X3','B1','Tổng s<100; u(s)<u(a): phép trừ đảo có mượn',lambda a,o,s:s<100 and s%10<a%10)
add('X3','B2','Tổng s≥100; u(s)≥u(a)',lambda a,o,s:s>=100 and s%10>=a%10)
add('X3','B3','Tổng s≥100; u(s)<u(a)',lambda a,o,s:s>=100 and s%10<a%10)
def inner_carry(a,op,b):
    x,c=map(int,b.split(','))
    return a%10+x%10>=10 if op=='(+)×' else a%10<x%10
for i,op in enumerate(('(+)×','(−)×'),1):
    add('X5',f'A{i}',f'Ngoặc {"cộng" if i==1 else "trừ"}; không nhớ/mượn tại đơn vị; c=3 hoặc 4',lambda a,o,b,op=op:o==op and int(b.split(',')[1])<=4 and not inner_carry(a,o,b))
    add('X5',f'B{i}',f'Ngoặc {"cộng" if i==1 else "trừ"}; có nhớ/mượn tại đơn vị; c=3 hoặc 4',lambda a,o,b,op=op:o==op and int(b.split(',')[1])<=4 and inner_carry(a,o,b))
    add('X5',f'B{i+2}',f'Ngoặc {"cộng" if i==1 else "trừ"}; c=5–9, bất kể nhớ/mượn trong ngoặc',lambda a,o,b,op=op:o==op and int(b.split(',')[1])>=5)


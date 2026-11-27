import sqlite3,collections,sys
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
A=collections.defaultdict(list)
for o,d in db.execute("select owner,duration from sprint_mastery_attempts where tier=1 and version='sprint-mastery-v3' and duration>0 order by coalesce(finished_at,issued)"):
    A[o].append(d/1000)
def rates(X,k=5):
    e=[v for v in A.values() if len(v)>=k]
    best=sum(min(v[:k])<=X for v in e)/len(e)
    two=sum(any(sum(t<=X for t in v[max(0,i-2):i+1])>=2 for i in range(k)) for v in e)/len(e)
    return best,two,len(e)
opts=[('Hiện tại (45s)',1.0),('A: nới mốc 50s',45/50),('B1: bỏ ×11 + trừ có mượn khỏi bậc 1',51.4/57.5),('B2: bỏ thêm nhân nhỏ có nhớ + 10%/50%',47.5/57.5),('C1: giảm độ dốc 0,15→0,12',49.2/57.5),('C2: giảm độ dốc 0,15→0,10',48.0/57.5)]
for name,f in opts:
    X=45/f; b1,t1,_=rates(X,1); b3,t3,n3=rates(X,3); b5,t5,n5=rates(X,5)
    print(f'{name:42} tương đương mốc {X:4.1f}s | 1 ván {b1*100:3.0f}% | 3 ván: đạt {b3*100:3.0f}% lên bậc {t3*100:3.0f}% | 5 ván: đạt {b5*100:3.0f}% lên bậc {t5*100:3.0f}%  (n3={n3}, n5={n5})')

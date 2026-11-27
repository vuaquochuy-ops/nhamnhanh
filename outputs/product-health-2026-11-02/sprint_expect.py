import sqlite3,json,sys,re,collections,statistics as st
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
D={m.group(1):float(m.group(2)) for m in re.finditer(r"id: '(\w+)', track: '\w', d: ([\d.]+)",open(sys.argv[2]).read())}
# chỉ ván sprint bậc 1 v3: lấy play từ sprint_mastery_attempts? dùng skill_stats sprint toàn bộ (bậc 1 chiếm 90% owner)
M=collections.defaultdict(lambda:{'n':0,'ok':0,'sk':0,'ms':[]})
for k,n,ok,sk,ms in db.execute("select skill,n,ok,sk,ms from skill_stats where mode='sprint'"):
    m=M[k]; m['n']+=n; m['ok']+=ok; m['sk']+=sk; m['ms']+=json.loads(ms or '[]')
okt=sum(m['ok'] for k,m in M.items() if k in D)
design=real_med=real_mean=0
for k,m in M.items():
    if k not in D or not m['ms']: continue
    w=m['ok']/okt  # tỷ trọng câu đúng
    wrong=(m['n']-m['ok']-m['sk'])/m['ok']; skip=m['sk']/m['ok']
    med=st.median(m['ms'])/1000; mean=st.mean(m['ms'])/1000
    design+=w*D[k]
    real_med+=w*(med+wrong*(med+2)+skip*3)
    real_mean+=w*(mean+wrong*(mean+2)+skip*3)
print('20 câu theo d thiết kế:',round(20*design,1),'s')
print('20 câu theo số liệu (trung vị câu):',round(20*real_med,1),'s   (trung bình câu):',round(20*real_mean,1),'s')

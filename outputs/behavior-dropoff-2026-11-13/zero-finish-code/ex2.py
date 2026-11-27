import sqlite3, json, collections, datetime as dt
VN = dt.timezone(dt.timedelta(hours=7)); day = lambda ms: dt.datetime.fromtimestamp(ms/1000, VN).date()
db = sqlite3.connect('file:zero.sqlite?mode=ro', uri=True)
V = collections.defaultdict(list); G = {}
for g,v,u,s,p,t,m,o,rc,ver,src,dev,data in db.execute("select * from ev where type in ('first_input','start','heartbeat','quit','page_exit','first_submit','session_end','visit','client_error','combo_reach','play_ready','finish') order by visitor,occurred"):
    V[v].append(dict(t=t,m=m,o=o,p=p,d=json.loads(data) if data else {})); G[v]=g
pct=lambda a,n: f"{100*a/n:.1f}%"
Z=[v for v in V if G[v]=='zero']; n=len(Z)
# per visitor best play progress (max activeMs/correct across any event on day 1 with a play)
prof=[]
for v in Z:
    ev=V[v]; fi=[e for e in ev if e['t']=='first_input'][0]; d0=day(fi['o'])
    e1=[e for e in ev if day(e['o'])==d0]
    plays=collections.defaultdict(lambda: dict(act=0,ms=0,cor=0,wr=0,mode=None,end=set()))
    for e in e1:
        if e['p'] is None: continue
        P=plays[e['p']]; d=e['d']
        if e['t'] in('start','heartbeat','quit','page_exit','combo_reach'):
            P['act']=max(P['act'],d.get('activeMs') or 0); P['ms']=max(P['ms'],d.get('ms') or 0)
            P['cor']=max(P['cor'],d.get('correct') or 0); P['wr']=max(P['wr'],d.get('wrong') or 0)
            P['mode']=P['mode'] or e['m']
        if e['t'] in('quit','page_exit'): P['end'].add(e['t'])
    starts=[e for e in e1 if e['t']=='start']
    best=max(plays.values(), key=lambda P:P['act']) if plays else None
    lastp=plays[starts[-1]['p']] if starts and starts[-1]['p'] in plays else None
    sub=any(e['t']=='first_submit' for e in e1)
    last=e1[-1]
    prof.append(dict(nplays=len(starts),best=best,sub=sub,lastt=last['t'],last=lastp,mode=starts[0]['m'] if starts else None,
      inapp=(starts[0]['d'].get('inApp') if starts else None),br=(starts[0]['d'].get('browser') if starts else None),
      entry=(starts[0]['d'].get('entry') if starts else None),dm=(starts[0]['d'].get('displayMode') if starts else None),
      span=(e1[-1]['o']-e1[0]['o'])/1000))
print('n',n)
print('số ván bắt đầu:',sorted(collections.Counter(min(p['nplays'],6) for p in prof).items()))
print('có first_submit (trả lời ≥1 câu):',pct(sum(p['sub'] for p in prof),n))
b=lambda x:'<5s' if x<5000 else '5-15s' if x<15000 else '15-30s' if x<30000 else '30-45s' if x<45000 else '45-58s' if x<58000 else '>=58s'
print('activeMs lớn nhất của ván tiến xa nhất:',sorted(collections.Counter(b(p['best']['act']) for p in prof if p['best']).items()))
print('ván tiến xa nhất: số câu đúng:',sorted(collections.Counter(min(p['best']['cor'],10) for p in prof if p['best']).items()))
print('ván tiến xa nhất: sai>=3:',pct(sum(1 for p in prof if p['best'] and p['best']['wr']>=3),n),' đúng 0 mà sai>=1:',pct(sum(1 for p in prof if p['best'] and p['best']['cor']==0 and p['best']['wr']>=1),n))
print('ms>>active (treo/nền) ms>3*active&ms>60s:',pct(sum(1 for p in prof if p['best'] and p['best']['ms']>60000 and p['best']['ms']>3*max(p['best']['act'],1)),n))
print('kết thúc bằng:',collections.Counter(p['lastt'] for p in prof).most_common(8))
print('ván cuối có quit/page_exit:',collections.Counter(tuple(sorted(p['last']['end'])) if p['last'] else None for p in prof).most_common())
print('mode ván đầu:',collections.Counter(p['mode'] for p in prof).most_common(6))
print('inApp:',collections.Counter(p['inapp'] for p in prof).most_common(8))
print('browser:',collections.Counter(p['br'] for p in prof).most_common(7))
print('entry:',collections.Counter(p['entry'] for p in prof).most_common(6))
print('displayMode:',collections.Counter(p['dm'] for p in prof).most_common(4))
span=sorted(p['span'] for p in prof); print('phiên ngày đầu (giây) trung vị',span[n//2],'p25',span[n//4],'p75',span[3*n//4])
# nhóm cực đoan
print('chưa trả lời câu nào:',pct(sum(1 for p in prof if not p['sub']),n),' và rời trong <30s tổng:',pct(sum(1 for p in prof if not p['sub'] and p['span']<30),n))
print('ván 1 chạy >=45s hoạt động mà không finish:',pct(sum(1 for p in prof if p['best'] and p['best']['act']>=45000),n))

import pickle,sys,collections,datetime as dt,statistics as st
PL,X=pickle.load(open(sys.argv[1],'rb'))
TZ=dt.timezone(dt.timedelta(hours=7)); SNAP=dt.date(2026,11,2)
day=lambda ms: dt.datetime.fromtimestamp(ms/1000,TZ).date()
ML={'sprint':'S','blitz':'B','zen':'T','versus':'V','group':'G'}
MIN=60000
def better(p,best):
    r=p['rules']
    if p['out']!='finish' or not r: return None
    if r.startswith('s'): v=p['ms']; return v is not None and (best.get(r) is None or v<best[r]), v
    if r.startswith('b'): v=p['score']; return v is not None and (best.get(r) is None or v>best[r]), v
    if r.startswith('t'): v=p['floor']; return v is not None and (best.get(r) is None or v>best[r]), v
    return None
# annotate
for v,ps in PL.items():
    best={}
    for p in ps:
        p['day']=day(p['t0']); b=better(p,best); p['pb']=None
        if b: 
            p['pb']=b[0]
            if b[0] or p['rules'] not in best: best[p['rules']]=b[1]
            if p['pb'] and p['rules'] not in [q for q in []]: pass
        p['first_of_rules']=False
# fix first-of-rules (first finish counts as pb trivially) -> mark separately
for v,ps in PL.items():
    seen=set()
    for p in ps:
        if p['out']=='finish' and p['rules']:
            if p['rules'] not in seen: p['first_of_rules']=True; seen.add(p['rules'])
days={v:sorted({p['day'] for p in ps if p['inp']}) for v,ps in PL.items()}
def seg(v):
    n=len(days[v]); return 'CORE' if n>=5 else 'MID' if n>=2 else 'ONE' if n==1 else None
SEG=collections.defaultdict(list)
for v in PL:
    s=seg(v)
    if s: SEG[s].append(v)
print({k:len(x) for k,x in SEG.items()})
def tok(p):
    o={'finish':'✓','q_restart':'↺','q_navigation':'←'}.get(p['out'],'·')
    return ML.get(p['mode'],'?')+o
def compress(ts):
    out=[];
    for t in ts:
        if out and out[-1][0]==t: out[-1][1]+=1
        else: out.append([t,1])
    return ' '.join(t+(f'×{n}' if n>1 else '') for t,n in out)
print('\n=== A. Day-0 path (first 10 plays of first day), top patterns by mode sequence (ignoring counts)')
for s in ('CORE','ONE'):
    c=collections.Counter(); ex=collections.Counter()
    for v in SEG[s]:
        d0=days[v][0]; ps=[p for p in PL[v] if p['day']==d0][:10]
        seq=[]
        for p in ps:
            m=ML.get(p['mode'],'?')
            if not seq or seq[-1]!=m: seq.append(m)
        c['→'.join(seq)]+=1
    n=len(SEG[s]); print(f' {s} (n={n})'); 
    for k,x in c.most_common(8): print(f'   {k:20} {100*x/n:.0f}%')
print('\n=== A2. Example compressed day-0 strings (CORE, 12 random-ish)')
import random; random.seed(7)
for v in random.sample(SEG['CORE'],12):
    d0=days[v][0]; print('  ',compress([tok(p) for p in PL[v] if p['day']==d0][:25]))
print('\n=== A3. First switch away from first mode on day0')
for s in ('CORE','MID','ONE'):
    k=[];prev=collections.Counter();n=0;sw=0
    for v in SEG[s]:
        d0=days[v][0]; ps=[p for p in PL[v] if p['day']==d0]
        if not ps: continue
        n+=1; m0=ps[0]['mode']
        for i,p in enumerate(ps):
            if p['mode']!=m0:
                sw+=1; k.append(i); q=ps[i-1]
                prev['prev:'+ (q['out'] or 'none') + (' PB' if q.get('pb') and not q['first_of_rules'] else '')]+=1
                break
    print(f' {s}: switched on day0 {100*sw/n:.0f}%; plays before switch median {st.median(k) if k else "-"};', dict(prev.most_common(4)))
print('\n=== B. What happens after a FINISHED play (next play within 5 min?)')
def after(s, filt=lambda p:True):
    R=collections.Counter()
    for v in SEG[s]:
        ps=PL[v]
        for i,p in enumerate(ps):
            if p['out']!='finish' or not filt(p) or p['first_of_rules']: continue
            nx=ps[i+1] if i+1<len(ps) else None
            if nx is None or nx['t0']-p['end']>5*MIN: R['stop/pause']+=1
            elif nx['mode']==p['mode']: R['same mode']+=1
            else: R['switch']+=1
    t=sum(R.values()) or 1
    return f"n={t:5} same {100*R['same mode']/t:3.0f}% | switch {100*R['switch']/t:3.0f}% | stop {100*R['stop/pause']/t:3.0f}%"
for s in ('CORE','MID','ONE'):
    print(f' {s} all            ',after(s))
    print(f' {s} after PB       ',after(s,lambda p:p['pb'] is True))
    print(f' {s} after no-PB    ',after(s,lambda p:p['pb'] is False))
    print(f' {s} sprint no-PB   ',after(s,lambda p:p['pb'] is False and p['mode']=='sprint'))
    print(f' {s} blitz no-PB    ',after(s,lambda p:p['pb'] is False and p['mode']=='blitz'))
print('\n=== B2. Sprint s7: next action vs result time bucket (all segments pooled), first-of-rules excluded')
for lo,hi in [(0,40),(40,45),(45,50),(50,60),(60,80),(80,999)]:
    R=collections.Counter()
    for s in SEG:
        for v in SEG[s]:
            ps=PL[v]
            for i,p in enumerate(ps):
                if p['out']!='finish' or p['rules']!='s7' or p['ms'] is None or not (lo<=p['ms']/1000<hi): continue
                nx=ps[i+1] if i+1<len(ps) else None
                R['stop' if nx is None or nx['t0']-p['end']>5*MIN else 'same' if nx['mode']==p['mode'] else 'switch']+=1
    t=sum(R.values()); print(f'  {lo}-{hi}s n={t:5} same {100*R["same"]/t:.0f}% switch {100*R["switch"]/t:.0f}% stop {100*R["stop"]/t:.0f}%')
print('\n=== C. Session = plays with gaps <=30min. Plays/session, sessions/day, what ends a session')
for s in ('CORE','MID','ONE'):
    sizes=[]; end=collections.Counter(); spd=[]; dur=[]
    for v in SEG[s]:
        ps=[p for p in PL[v]]; 
        if not ps: continue
        cur=[ps[0]]; sess=[]
        for p in ps[1:]:
            if p['t0']-(cur[-1]['end'] or cur[-1]['t0'])>30*MIN: sess.append(cur); cur=[p]
            else: cur.append(p)
        sess.append(cur)
        for se in sess:
            sizes.append(len(se)); l=se[-1]
            end[('PB' if l.get('pb') and not l['first_of_rules'] else 'finish-noPB' if l['out']=='finish' else l['out'] or 'none')]+=1
            dur.append(((se[-1]['end'] or se[-1]['t0'])-se[0]['t0'])/MIN)
        spd.append(len(sess)/max(1,len(days[v])))
    t=sum(end.values())
    print(f' {s}: plays/session med {st.median(sizes)} mean {st.mean(sizes):.1f}; session min med {st.median(dur):.1f}; sessions per active day mean {st.mean(spd):.2f}; last play of session:', ', '.join(f'{k} {100*c/t:.0f}%' for k,c in end.most_common(5)))
print('\n=== D. CORE timeline by day index (index = nth play day)')
for di in range(0,10):
    rows=[]
    for v in SEG['CORE']:
        if di<len(days[v]):
            d=days[v][di]; ps=[p for p in PL[v] if p['day']==d]; rows.append((v,ps))
    if not rows: break
    n=len(rows); plays=[len(ps) for v,ps in rows]
    mix=collections.Counter(p['mode'] for v,ps in rows for p in ps); tm=sum(mix.values())
    fins=[p for v,ps in rows for p in ps if p['out']=='finish' and not p['first_of_rules'] and p['pb'] is not None]
    pbr=100*sum(p['pb'] for p in fins)/max(1,len(fins))
    social=sum(1 for v,ps in rows if any(p['mode'] in('versus','group') for p in ps))
    gap=[ (days[v][di]-days[v][di-1]).days for v,ps in rows] if di else [0]
    print(f' day#{di+1}: n={n} plays med {st.median(plays)} | mix '+' '.join(f'{ML[m]}{100*c/tm:.0f}' for m,c in mix.most_common() if m in ML)+f' | PB rate {pbr:.0f}% | social {100*social/n:.0f}% | gap med {st.median(gap)}d')
print('\n=== E. Practice / account / social first-time: day index & trigger (CORE)')
for kind,f in [('practice real',lambda e:e[1] in('library_flow','practice_flow') and e[2] in('open','view','select','start','first_input','input','cards')),
               ('auth success',lambda e:e[1]=='auth_flow'),('room_create',lambda e:e[1]=='room_create'),('room_join',lambda e:e[1]=='room_join'),('share',lambda e:e[1]=='share'),('tier promote',lambda e:e[1]=='mastery_promote')]:
    idx=[]; trig=collections.Counter(); n=0
    for v in SEG['CORE']:
        ev=[e for e in X.get(v,[]) if f(e)]
        if not ev: continue
        n+=1; e=ev[0]; d=day(e[0])
        idx.append(sum(1 for x in days[v] if x<d)+1 if d in days[v] or True else None)
        prev=[p for p in PL[v] if p['t0']<e[0]]
        if prev:
            q=prev[-1]; trig[(q['mode'] or '?')+':'+('PB' if q.get('pb') and not q['first_of_rules'] else q['out'] or 'none')]+=1
    print(f' {kind:14} {100*n/len(SEG["CORE"]):.0f}% of core; first at day# med {st.median(idx) if idx else "-"}; prev play:', ', '.join(f'{k} {c}' for k,c in trig.most_common(4)))
print('\n=== F. Return days (CORE): first play mode on return day vs last mode previous day; PB on return day')
same=0;tot=0;fm=collections.Counter();pbday=0
for v in SEG['CORE']:
    for a,b in zip(days[v],days[v][1:]):
        pa=[p for p in PL[v] if p['day']==a]; pb_=[p for p in PL[v] if p['day']==b]
        if not pa or not pb_: continue
        tot+=1; same+= pa[-1]['mode']==pb_[0]['mode']; fm[pb_[0]['mode']]+=1
        pbday+= any(p.get('pb') and not p['first_of_rules'] for p in pb_)
print(f' return-days {tot}: first mode', ', '.join(f'{m} {100*c/tot:.0f}%' for m,c in fm.most_common()), f'| same as last mode prev day {100*same/tot:.0f}% | day has new PB {100*pbday/tot:.0f}%')
print('\n=== G. Why stop? CORE players whose last play day <= 29/10 (lapsed) — last 2 play days vs earlier')
lap=[v for v in SEG['CORE'] if days[v][-1]<=dt.date(2026,10,29)]
act=[v for v in SEG['CORE'] if days[v][-1]>=dt.date(2026,10,30)]
def daysince_pb(v):
    pbd=[p['day'] for p in PL[v] if p.get('pb') and not p['first_of_rules']]
    return (days[v][-1]-max(pbd)).days if pbd else None
for lab,g in [('lapsed',lap),('active',act)]:
    ds=[daysince_pb(v) for v in g]; ds=[x for x in ds if x is not None]
    lastpb=[]
    for v in g:
        last2=set(days[v][-2:]); f=[p for p in PL[v] if p['day'] in last2 and p['out']=='finish' and not p['first_of_rules'] and p['pb'] is not None]
        if f: lastpb.append(sum(p['pb'] for p in f)/len(f))
    first3=[]
    for v in g:
        d3=set(days[v][:3]); f=[p for p in PL[v] if p['day'] in d3 and p['out']=='finish' and not p['first_of_rules'] and p['pb'] is not None]
        if f: first3.append(sum(p['pb'] for p in f)/len(f))
    tiers=collections.Counter(max([int(e[2]) for e in X.get(v,[]) if e[1]=='mastery_promote' and e[2].isdigit()] or [1]) for v in g)
    print(f' {lab} n={len(g)}: PB rate first 3 days {100*st.mean(first3):.0f}% -> last 2 days {100*st.mean(lastpb):.0f}% | days from last PB to last play med {st.median(ds)} | max tier', dict(sorted(tiers.items())))

import pickle,sys,collections,datetime as dt,statistics as st
exec(open(sys.argv[2]).read().split("print({k:len(x)")[0])
MIN=60000
def nxt(ps,i):
    p=ps[i]; n=ps[i+1] if i+1<len(ps) else None
    if n is None or n['t0']-p['end']>5*MIN: return 'stop'
    return 'same' if n['mode']==p['mode'] else 'switch'
def fmt(R):
    t=sum(R.values()) or 1; return f"n={t:5} same {100*R['same']/t:3.0f}% switch {100*R['switch']/t:3.0f}% stop {100*R['stop']/t:3.0f}%"
print('=== 1. PB effect controlled: ALL players, sprint+blitz, by ordinal of finish within that rules (k-th finish)')
for s_ in ('ALL','CORE'):
    vs=[v for k in SEG for v in SEG[k]] if s_=='ALL' else SEG['CORE']
    for lo,hi in [(2,5),(6,15),(16,40),(41,9999)]:
        R={True:collections.Counter(),False:collections.Counter()}
        for v in vs:
            ps=PL[v]; cnt=collections.Counter()
            for i,p in enumerate(ps):
                if p['out']!='finish' or not p['rules']: continue
                cnt[p['rules']]+=1
                if p['mode'] not in('sprint','blitz') or p['pb'] is None or p['first_of_rules']: continue
                if lo<=cnt[p['rules']]<=hi: R[p['pb']][nxt(ps,i)]+=1
        print(f' {s_} finish#{lo}-{hi}: PB {fmt(R[True])} | noPB {fmt(R[False])}')
print('\n=== 2. PB rate per finish by mode and ordinal (ALL players)')
for m in ('sprint','blitz','zen'):
    out=[]
    for lo,hi in [(2,5),(6,15),(16,40),(41,9999)]:
        a=b=0
        for k in SEG:
            for v in SEG[k]:
                cnt=collections.Counter()
                for p in PL[v]:
                    if p['out']!='finish' or not p['rules']: continue
                    cnt[p['rules']]+=1
                    if p['mode']==m and p['pb'] is not None and not p['first_of_rules'] and lo<=cnt[p['rules']]<=hi: a+=1; b+=p['pb']
        out.append(f'#{lo}-{hi}: {100*b/max(1,a):.0f}% (n{a})')
    print(' ',m,' | '.join(out))
print('\n=== 3. Within-person: players with >=5 finishes in BOTH sprint and blitz')
both=[v for k in SEG for v in SEG[k] if sum(1 for p in PL[v] if p['out']=='finish' and p['mode']=='sprint')>=5 and sum(1 for p in PL[v] if p['out']=='finish' and p['mode']=='blitz')>=5]
print(' n players',len(both))
Rs=collections.Counter();Rb=collections.Counter()
for v in both:
    ps=PL[v]
    for i,p in enumerate(ps):
        if p['out']!='finish': continue
        if p['mode']=='sprint': Rs[nxt(ps,i)]+=1
        elif p['mode']=='blitz': Rb[nxt(ps,i)]+=1
print(' after sprint finish',fmt(Rs)); print(' after blitz finish ',fmt(Rb))
# preference over time: blitz share of sprint+blitz plays by play-day index
for di in range(5):
    a=b=0
    for v in both:
        if di<len(days[v]):
            d=days[v][di]
            for p in PL[v]:
                if p['day']==d and p['mode'] in('sprint','blitz'): a+=1; b+=p['mode']=='blitz'
    print(f'  day#{di+1} blitz share {100*b/max(1,a):.0f}% (plays {a})')
# last-played mode overall and session-start choice
first_of_session=collections.Counter(); last=collections.Counter()
for v in both:
    ps=PL[v]; prev=None
    for p in ps:
        if p['mode'] in('sprint','blitz') and (prev is None or p['t0']-(prev['end'] or prev['t0'])>30*MIN): first_of_session[p['mode']]+=1
        prev=p
    lp=[p for p in ps if p['mode'] in('sprint','blitz')][-1]; last[lp['mode']]+=1
print(' session opened with',dict(first_of_session),' | last mode ever',dict(last))
# restarts share by mode for these people
for m in('sprint','blitz'):
    st_=sum(1 for v in both for p in PL[v] if p['mode']==m); rs=sum(1 for v in both for p in PL[v] if p['mode']==m and p['out']=='q_restart')
    print(f'  {m}: plays {st_}, restarted {100*rs/st_:.0f}%')
print('\n=== 4. Session ends: base rate check (CORE)')
pbf=sum(1 for v in SEG['CORE'] for p in PL[v] if p['out']=='finish' and p['pb'] is True and not p['first_of_rules'])
npf=sum(1 for v in SEG['CORE'] for p in PL[v] if p['out']=='finish' and p['pb'] is False)
print(f' share of comparable finishes that are PB: {100*pbf/(pbf+npf):.0f}% ({pbf}/{pbf+npf})')
print('\n=== 5. Who continues? CORE+players with >=5 play days: features in first 5 play days -> continued to day 8+ vs stopped at 5-7 (only those whose 5th day <= 25/10 so everyone had a week to continue)')
grp={'continued 8+':[],'stopped 5-7':[]}
for v in SEG['CORE']:
    if days[v][4]>dt.date(2026,10,25): continue
    grp['continued 8+' if len(days[v])>=8 else 'stopped 5-7'].append(v)
for g,vs in grp.items():
    feats=collections.defaultdict(list)
    for v in vs:
        d5=set(days[v][:5]); ps=[p for p in PL[v] if p['day'] in d5]
        f=[p for p in ps if p['out']=='finish' and p['pb'] is not None and not p['first_of_rules']]
        feats['plays d1-5'].append(len(ps))
        feats['PB rate d1-5 %'].append(100*sum(p['pb'] for p in f)/max(1,len(f)))
        late=[p for p in ps if p['day'] in set(days[v][3:5]) and p['out']=='finish' and p['pb'] is not None and not p['first_of_rules']]
        feats['PB rate day4-5 %'].append(100*sum(p['pb'] for p in late)/max(1,len(late)))
        feats['blitz share %'].append(100*sum(p['mode']=='blitz' for p in ps)/max(1,len(ps)))
        feats['modes used'].append(len({p['mode'] for p in ps}))
        feats['social plays %'].append(100*sum(p['mode'] in('versus','group') for p in ps)/max(1,len(ps)))
        t5=days[v][4]; ev=[e for e in X.get(v,[]) if e[1]=='mastery_promote' and day(e[0])<=t5 and e[2].isdigit()]
        feats['tier by day5'].append(max([int(e[2]) for e in ev] or [1]))
        feats['account by day5 %'].append(100*any(e[1]=='auth_flow' and day(e[0])<=t5 for e in X.get(v,[])) or 100*any(p['uid'] for p in ps))
        feats['span of first 5 days'].append((days[v][4]-days[v][0]).days)
    print(f' {g} n={len(vs)}: '+' | '.join(f'{k} {st.median(x) if "tier" in k or "span" in k or "plays" in k or "modes" in k else round(st.mean(x))}' for k,x in feats.items()))

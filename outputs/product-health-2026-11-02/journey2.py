import pickle,sys,collections,datetime as dt,statistics as st
exec(open(sys.argv[2]).read().split("print({k:len(x)")[0].replace("PL,X=pickle.load(open(sys.argv[1],'rb'))","PL,X=pickle.load(open(sys.argv[1],'rb'))"))
real=lambda e:e[1] in('library_flow','practice_flow') and e[2] in('open','view','select','start','first_input','input','cards')
for s in ('CORE','MID','ONE'):
    print(s,'real practice any',f"{100*sum(1 for v in SEG[s] if any(real(e) for e in X.get(v,[])))/len(SEG[s]):.0f}%")
# PB rate before/after first practice (per finished non-first play) for CORE+MID
bef=[];aft=[];drought=[]
for v in SEG['CORE']+SEG['MID']:
    ev=[e for e in X.get(v,[]) if real(e)]
    if not ev: continue
    t=ev[0][0]
    f=[p for p in PL[v] if p['out']=='finish' and not p['first_of_rules'] and p['pb'] is not None]
    b=[p['pb'] for p in f if p['t0']<t][-15:]; a=[p['pb'] for p in f if p['t0']>t][:15]
    if len(b)>=5 and len(a)>=5: bef.append(st.mean(b)); aft.append(st.mean(a))
    pbs=[p['t0'] for p in f if p['pb'] and p['t0']<t]
    nb=[p for p in f if p['t0']<t and (not pbs or p['t0']>pbs[-1])]
    drought.append(len(nb))
print(f'PB rate 15 finishes before first practice {100*st.mean(bef):.0f}% -> after {100*st.mean(aft):.0f}% (n={len(bef)}); finishes since last PB at first practice med {st.median(drought)}')

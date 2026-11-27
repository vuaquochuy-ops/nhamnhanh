import sqlite3,sys,json,collections,datetime as dt
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
TZ=dt.timezone(dt.timedelta(hours=7))
ev=collections.defaultdict(list); br={}
for v,o,a,s,b,uid in db.execute("select visitor,occurred,json_extract(data,'$.action'),json_extract(data,'$.status'),json_extract(data,'$.browser'),user_id from research_events where type='auth_flow' and visitor!='' and json_extract(data,'$.action') in ('login','register','forgot','reset','mail') order by occurred"):
    ev[v].append((o,a,s,uid)); br.setdefault(v,b)
L=[v for v,e in ev.items() if any(a=='login' and s=='attempt' for o,a,s,u in e)]
print('visitors attempting login',len(L))
out=collections.Counter(); tries=[]
for v in L:
    e=ev[v]; t0=min(o for o,a,s,u in e if a=='login' and s=='attempt')
    after=[x for x in e if x[0]>=t0]
    ls=any(a=='login' and s=='success' for o,a,s,u in after)
    cred=sum(1 for o,a,s,u in after if a=='login' and s=='credentials'); inv=sum(1 for o,a,s,u in after if a=='login' and s=='invalid')
    rl=any(s=='rate_limited' for o,a,s,u in after)
    fg=any(a=='forgot' and s=='attempt' for o,a,s,u in after); rs=any(a=='reset' and s=='success' for o,a,s,u in after)
    rg=any(a=='register' and s=='success' for o,a,s,u in after)
    prior_reg=any(a=='register' and s=='success' and o<t0 for o,a,s,u in e)
    tries.append(sum(1 for o,a,s,u in after if a=='login' and s=='attempt'))
    if ls and not cred and not inv: k='success first try(s)'
    elif ls: k='success after error'
    elif rg: k='gave up -> registered NEW account'
    elif fg: k='failed -> used forgot password, no login'
    elif rl: k='failed, hit rate limit'
    elif cred: k='failed: wrong credentials, gave up'
    elif inv: k='failed: invalid format, gave up'
    else: k='attempt, no result recorded'
    out[k]+=1
    if prior_reg: out['(had registered earlier on SAME browser)']+=1
for k,c in out.most_common(): print(f'  {k}: {c} ({100*c/len(L):.0f}%)')
import statistics as st; print('  login attempts per visitor median',st.median(tries),'max',max(tries))
print('  browser of failed (not success):',collections.Counter(br[v] for v in L if not any(a=='login' and s=='success' for o,a,s,u in ev[v])).most_common(5))
# register funnel
R=[v for v,e in ev.items() if any(a=='register' and s=='attempt' for o,a,s,u in e)]
rok=[v for v in R if any(a=='register' and s=='success' for o,a,s,u in ev[v])]
rinv=[v for v in R if any(a=='register' and s=='invalid' for o,a,s,u in ev[v])]
print(f'\nregister: attempted {len(R)}, success {len(rok)} ({100*len(rok)/len(R):.0f}%), ever invalid {len(rinv)}, invalid then success {sum(1 for v in rinv if v in rok)}')
# forgot funnel
F=[v for v,e in ev.items() if any(a=='forgot' and s=='attempt' for o,a,s,u in e)]
print('forgot: attempted',len(F),'accepted',sum(1 for v in F if any(a=='forgot' and s=='accepted' for o,a,s,u in ev[v])),'reset success',sum(1 for v in F if any(a=='reset' and s=='success' for o,a,s,u in ev[v])))
# time split around 29/10 01:41 release
cut=dt.datetime(2026,10,29,1,41,tzinfo=TZ).timestamp()*1000
for lab,f in [('before 29/10',lambda o:o<cut),('after 29/10',lambda o:o>=cut)]:
    vs=[v for v in L if f(min(o for o,a,s,u in ev[v] if a=='login' and s=='attempt'))]
    ok=sum(1 for v in vs if any(a=='login' and s=='success' for o,a,s,u in ev[v]))
    print(f'{lab}: login visitors {len(vs)}, success {ok} ({100*ok/max(1,len(vs)):.0f}%)')
print('\nThe 150 who switched to register: minutes from first login attempt to register success, login attempts before')
gaps=[];att=[]
for v in L:
    e=ev[v]; t0=min(o for o,a,s,u in e if a=='login' and s=='attempt')
    rs=[o for o,a,s,u in e if a=='register' and s=='success' and o>=t0]
    if rs and not any(a=='login' and s=='success' for o,a,s,u in e):
        gaps.append((rs[0]-t0)/60000); att.append(sum(1 for o,a,s,u in e if a=='login' and s=='attempt' and o<rs[0]))
gaps.sort()
print('  median min',round(st.median(gaps),1),'| <=2min',sum(g<=2 for g in gaps),'| <=10min',sum(g<=10 for g in gaps),'| >1 day',sum(g>1440 for g in gaps),'| login attempts med',st.median(att), '1 attempt:',sum(a==1 for a in att))

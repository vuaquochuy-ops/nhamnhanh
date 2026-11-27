"""Read-only snapshot analysis. Writes aggregates only; raw identifiers stay in memory."""
import sqlite3, json, sys, statistics
from pathlib import Path
from collections import defaultdict, Counter
from datetime import datetime, timezone, timedelta

VN=timezone(timedelta(hours=7)); DAY=86400000
def ts(s): return int(datetime.fromisoformat(s).replace(tzinfo=VN).timestamp()*1000)
def day(t): return datetime.fromtimestamp(t/1000,VN).date().isoformat()
def stamp(t): return datetime.fromtimestamp(t/1000,VN).isoformat() if t else None
START=ts('2026-10-15T00:00:00')
db=sqlite3.connect(Path(sys.argv[1]).resolve().as_uri()+'?mode=ro',uri=True)
db.row_factory=sqlite3.Row
manifest=json.loads(db.execute('select json from analytics_manifest').fetchone()[0]); NOW=manifest['snapshotAt']
out={'snapshotAtVN':stamp(NOW),'lastReceivedAtVN':stamp(manifest['lastReceivedAt']),'windowStartVN':stamp(START)}
flags={r['identity'] for r in db.execute('select * from research_flags where is_test=1')}
out['testFlags']=len(flags)
aliases=dict(db.execute('select alias,owner from versus_aliases'))
def canon(o):
    seen=set()
    while o in aliases and o not in seen: seen.add(o); o=aliases[o]
    return o
vowners=defaultdict(set); ovis=defaultdict(set)
def bind(v,o):
    if not v or not o:return
    o=canon(o); vowners[v].add(o); ovis[o].add(v)
for r in db.execute('select owner,visitor from versus_study_devices'):bind(r['visitor'],r['owner'])
for r in db.execute('select distinct visitor,user_id from research_events where user_id is not null union select distinct visitor,user_id from events where user_id is not null'):
    if r['user_id']:bind(r['visitor'],'u:'+r['user_id'])
badvis={v for v,os in vowners.items() if v in flags or any(o.removeprefix('u:') in flags for o in os)}|flags
first={r['visitor']:r['t'] for r in db.execute('select visitor,min(t) t from (select visitor,min(occurred) t from research_events group by visitor union all select visitor,min(created) t from events group by visitor) group by visitor') if r['visitor'] not in badvis}
ofirst={o:min((first[v] for v in vs if v in first),default=NOW+1) for o,vs in ovis.items()}
for r in db.execute('select user_id,min(created) t from runs group by user_id'):
    o=canon('u:'+r['user_id']);ofirst[o]=min(ofirst.get(o,NOW+1),r['t'])
for r in db.execute('select owner,min(first_seen) t from versus_study_devices group by owner'):
    o=canon(r['owner']);ofirst[o]=min(ofirst.get(o,NOW+1),r['t'])
for r in db.execute('select a,b,created,duration from versus_matches'):
    for o in [canon(r['a']),canon(r['b'])]:
        ofirst[o]=min(ofirst.get(o,NOW+1),r['created']-r['duration'])
for r in db.execute('select started,players from versus_observations'):
    for p in json.loads(r['players']):
        if p.get('owner'):
            o=canon(p['owner']);ofirst[o]=min(ofirst.get(o,NOW+1),r['started'])

events=defaultdict(list); sources={}; starts={}; inputs={}; finishes=set(); matches_vis=defaultdict(set)
types="'visit','start','first_input','finish','room_create','room_join','mode_select','share'"
for r in db.execute('select visitor,user_id,session,play,type,mode,occurred,source,data from research_events where type in ('+types+') order by occurred,event'):
    v=r['visitor'];t=r['occurred']
    if v in badvis or t>NOW:continue
    if r['type']=='visit' and v not in sources: sources[v]=json.loads(r['source'] or '{}')
    k=(v,r['play'])
    e={'t':t,'type':r['type'],'mode':r['mode'],'session':r['session'],'play':r['play']}
    events[v].append(e)
    if r['type']=='start': starts.setdefault(k,e)
    if r['type']=='first_input':
        inputs.setdefault(k,e)
        if r['mode']=='versus':
            d=json.loads(r['data'] or '{}');mid=d.get('versusMatch')
            if mid:matches_vis[mid].add(v)
    if r['type']=='finish':finishes.add(k)
validinputs={k:e for k,e in inputs.items() if k in starts and starts[k]['mode']==e['mode'] and starts[k]['t']<=e['t']}
vi=defaultdict(list)
for (v,p),e in validinputs.items():vi[v].append(e)
for es in vi.values():es.sort(key=lambda e:e['t'])

def source(v):
    s=sources.get(v,{})
    return s.get('link') or s.get('source') or 'unattributed/direct'
links={r['code']:{'community':r['community'],'kind':r['kind']} for r in db.execute('select code,community,kind from research_links')}
def sourcegroup(v):
    s=source(v)
    return links.get(s,{}).get('community') or s
def summary(vs):
    vs=set(vs);res={'devices':len(vs),'firstSource':dict(Counter(sourcegroup(v) for v in vs))}
    for n in [1,7]:
        elig=[v for v in vs if ts(day(vi[v][0]['t'])+'T00:00:00')+(n+1)*DAY<=NOW]
        returned=[v for v in elig if any(day(e['t'])==day(vi[v][0]['t']+n*DAY) for e in vi[v])]
        res['D'+str(n)]={'eligible':len(elig),'returned':len(returned),'rate':len(returned)/len(elig) if elig else None}
    res['playedOtherModeEver']=sum(any(e['mode']!='versus' for e in vi[v]) for v in vs)
    mature24={v for v in vs if vi[v][0]['t']+DAY<=NOW}
    res['repeat24h']={'eligible':len(mature24),'has2InputPlays':sum(sum(e['t']<vi[v][0]['t']+DAY for e in vi[v])>=2 for v in mature24)}
    res['finishedFirstPlay']=sum((v,vi[v][0]['play']) in finishes for v in vs)
    return res

all_vs={v for v in vi if any(e['mode']=='versus' for e in vi[v])}
newvis={v for v,t in first.items() if START<=t<=NOW}
newinput={v for v in newvis if v in vi and vi[v][0]['t']<=first[v]+DAY}
firstmode={v:vi[v][0]['mode'] for v in newinput}
fresh_vs={v for v,m in firstmode.items() if m=='versus'}
fresh_solo={v for v,m in firstmode.items() if m in ['sprint','blitz','zen']}
oldaccount={v for v in fresh_vs if any(ofirst.get(o,NOW+1)<first[v]-1000 for o in vowners[v])}
fresh_vs_conservative=fresh_vs-oldaccount
out['allHistory']={'devices':len(first),'inputDevices':len(vi),'versusInputDevices':len(all_vs),'inputPlays':len(validinputs),'versusInputPlays':sum(e['mode']=='versus' for e in validinputs.values()),'firstInputMode':dict(Counter(es[0]['mode'] for es in vi.values()))}
out['newDeviceCohort']={'visitors':len(newvis),'inputWithin24h':len(newinput),'pendingFull24hVisitors':sum(first[v]+DAY>NOW for v in newvis),'firstInputMode':dict(Counter(firstmode.values())),'versusFirst':summary(fresh_vs),'soloFirst':summary(fresh_solo),'versusFirstExistingOwnerHistory':len(oldaccount),'versusFirstConservative':summary(fresh_vs_conservative)}

# Entry attempts are client intent, not server room creation/join success.
eligiblevs={v for v,es in events.items() if any(e['mode']=='versus' and e['t']>=START for e in es)}
funnel={}
for kind in ['mode_select','room_create','room_join']:
    selected={v:min(e['t'] for e in es if e['type']==kind and e['mode']=='versus' and e['t']>=START) for v,es in events.items() if any(e['type']==kind and e['mode']=='versus' and e['t']>=START for e in es)}
    matured={v:t for v,t in selected.items() if t+DAY<=NOW}
    success={v for v,t in matured.items() if any(e['mode']=='versus' and t<=e['t']<t+DAY for e in vi[v])}
    funnel[kind]={'attemptDevices':len(selected),'eligible24h':len(matured),'inputWithin24h':len(success),'newDeviceAttempt':sum(v in newvis and t<first[v]+DAY for v,t in selected.items())}
out['entryIntentFunnel']=funnel
daily=[]
for date in sorted({day(t) for t in first.values() if t>=START}):
    vs={v for v in fresh_vs if day(first[v])==date};allnew={v for v in newinput if day(first[v])==date}
    daily.append({'day':date,'newVisitors':sum(day(t)==date for t in first.values()),'newInputDevices24h':len(allnew),'versusFirst':len(vs),'versusActiveDevices':sum(any(e['mode']=='versus' and day(e['t'])==date for e in es) for es in vi.values())})
out['daily']=daily

# Match graph uses canonical server identities. One match is one row, not two plays.
obs={r['id']:dict(r) for r in db.execute('select * from versus_observations')}
games=[]
for r in obs.values():
    ps=json.loads(r['players']);os=[canon(p.get('owner')) for p in ps]
    if len(os)!=2 or any(not o or o.startswith('deleted:') for o in os) or os[0]==os[1]:continue
    if any(o.removeprefix('u:') in flags or any(v in badvis for v in ovis.get(o,[])) for o in os):continue
    games.append({'id':r['id'],'t':r['started'],'end':r['created'],'owners':os,'cause':r['cause'],'inputPlayers':sum(p.get('correct',0)+p.get('wrong',0)>0 for p in ps)})
for r in db.execute('select * from versus_matches'):
    if r['id'] in obs:continue
    os=[canon(r['a']),canon(r['b'])]
    if any(not o or o.startswith('deleted:') for o in os) or len(set(os))<2:continue
    games.append({'id':r['id'],'t':r['created']-r['duration'],'end':r['created'],'owners':os,'cause':r['cause'],'inputPlayers':None})
games.sort(key=lambda g:g['t'])
ogames=defaultdict(list);pairs=defaultdict(list)
for g in games:
    for o in g['owners']:ogames[o].append(g);ofirst[o]=min(ofirst.get(o,NOW+1),g['t'])
    pairs[tuple(sorted(g['owners']))].append(g)
recent=[g for g in games if g['t']>=START]
def graphsummary(gs):
    counts=Counter(tuple(sorted(g['owners'])) for g in gs);owners={o for g in gs for o in g['owners']}
    degrees=defaultdict(set)
    for a,b in counts:degrees[a].add(b);degrees[b].add(a)
    sortedcounts=sorted(counts.values(),reverse=True)
    return {'matches':len(gs),'causes':dict(Counter(g['cause'] for g in gs)),'owners':len(owners),'pairs':len(counts),'pairs2plus':sum(n>=2 for n in counts.values()),'owners2plusOpponents':sum(len(x)>=2 for x in degrees.values()),'top5PairMatchShare':sum(sortedcounts[:5])/len(gs) if gs else None,'twoInputPlayers':sum(g['inputPlayers']==2 for g in gs)}
out['serverGraph']={'all':graphsummary(games),'sinceOct15':graphsummary(recent),'observationMissingOwnerRows':len(obs)-sum(g['id'] in obs for g in games)}

# Candidate invited devices: versus first activation shortly after first recorded visit,
# match-linked to an existing owner. This is a proxy, never attributed acquisition.
vgame=defaultdict(list)
for g in games:
    for v in matches_vis[g['id']]:vgame[v].append(g)
classes=Counter();candidates=set();candidate_opp={};unlinked=0
for v in fresh_vs_conservative:
    gs=[g for g in vgame[v] if vi[v][0]['t']-120000<=g['t']<=vi[v][0]['t']+120000]
    if not gs:classes['unlinked_first_match']+=1;continue
    g=min(gs,key=lambda g:abs(g['t']-vi[v][0]['t']))
    mine=vowners[v]&set(g['owners'])
    if len(mine)!=1:classes['ambiguous_owner']+=1;continue
    other=next(o for o in g['owners'] if o not in mine)
    age=first[v]-ofirst.get(other,NOW+1)
    if age>=DAY:
        classes['opponent_seen_1d_before_new_visit']+=1;candidates.add(v);candidate_opp[v]=other
    elif age>=3600000:classes['opponent_seen_1h_before_new_visit']+=1
    else:classes['both_recent_or_unknown']+=1
out['invitationProxy']={'classifications':dict(classes),'candidates':summary(candidates),'distinctExistingOpponents':len(set(candidate_opp.values()))}
def expansion(vs):
    os={o for v in vs for o in vowners[v] if o in ogames}
    matured={o for o in os if ogames[o][0]['t']+7*DAY<=NOW}
    def other(g,o):return next(x for x in g['owners'] if x!=o)
    expanded=set();inviting=set()
    for o in matured:
        base=ogames[o][0];op=other(base,o)
        later=[g for g in ogames[o] if base['t']<g['t']<base['t']+7*DAY and other(g,o)!=op and g['cause']=='finish']
        if later:expanded.add(o)
        if any(0<=g['t']-ofirst.get(other(g,o),0)<=DAY and ofirst.get(other(g,o),0)>base['t'] for g in later):inviting.add(o)
    return {'mappedOwners':len(os),'eligible7x24h':len(matured),'finishedWithDifferentOpponent7d':len(expanded),'differentNewOpponentProxy7d':len(inviting)}
out['expansion']={'versusFirst':expansion(fresh_vs_conservative),'candidateInvited':expansion(candidates)}
out['sourceEvidence']={'versusFirstUnattributed':sum(source(v)=='unattributed/direct' for v in fresh_vs_conservative),'versusFirstTaggedLink':sum(source(v) in links for v in fresh_vs_conservative),'candidateUnattributed':sum(source(v)=='unattributed/direct' for v in candidates),'candidateTaggedLink':sum(source(v) in links for v in candidates)}

# First-week behavior of all observed pairs; include no completed matches.
eligiblepairs={p:gs for p,gs in pairs.items() if gs[0]['t']>=START and gs[0]['t']+7*DAY<=NOW}
out['pair7d']={'eligible':len(eligiblepairs),'finishedAny':sum(any(g['cause']=='finish' and g['t']<gs[0]['t']+7*DAY for g in gs) for gs in eligiblepairs.values()),'finished2plus':sum(sum(g['cause']=='finish' and g['t']<gs[0]['t']+7*DAY for g in gs)>=2 for gs in eligiblepairs.values()),'returnedAnotherDay':sum(any(day(g['t'])!=day(gs[0]['t']) and g['t']<gs[0]['t']+7*DAY for g in gs) for gs in eligiblepairs.values()),'finishedAnotherDay':sum(any(g['cause']=='finish' and day(g['t'])!=day(gs[0]['t']) and g['t']<gs[0]['t']+7*DAY for g in gs) for gs in eligiblepairs.values())}
Path(sys.argv[2]).write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(out,ensure_ascii=False,indent=2))

from pathlib import Path
import sqlite3,json,re,collections,statistics,math,datetime,hashlib,argparse
from calibration_math import summarize
parser=argparse.ArgumentParser(description='Read-only Sprint calibration; writes aggregates only, never player records.')
parser.add_argument('--database',type=Path,required=True)
parser.add_argument('--exclude-owners',type=Path,required=True,help='Private JSON sourceOwner list of profiles being diagnosed')
parser.add_argument('--output',type=Path,required=True)
args=parser.parse_args()
DB=args.database.resolve()
REPO=Path(__file__).resolve().parents[2]
c=sqlite3.connect(DB.as_uri()+'?mode=ro',uri=True);c.row_factory=sqlite3.Row
manifest=json.loads(c.execute('select json from analytics_manifest').fetchone()[0]);VER='sprint-mastery-v3'
TZ=datetime.timezone(datetime.timedelta(hours=7))
def dt(t):return datetime.datetime.fromtimestamp(t/1000,TZ).isoformat(timespec='seconds') if t else None
def rr(q,p=()):return [dict(r) for r in c.execute(q,p)]
skills={i:{'id':i,'track':t,'d':float(d),'name':n} for i,t,d,n in re.findall(r"id:\s*'([^']+)',\s*track:\s*'([^']+)',\s*d:\s*([\d.]+),\s*name:\s*'([^']+)'",(REPO/'src/engine/skills.ts').read_text())}
flags={r['identity'] for r in c.execute('select identity from research_flags where is_test=1')}
manualtests={r['visitor'] for r in c.execute("select visitor from research_return_surveys where lower(trim(note))='test'")}
alltests=flags|manualtests
relations=rr('select distinct visitor,user_id from research_events where user_id is not null')
testusers={r['user_id'] for r in relations if r['visitor'] in alltests or r['user_id'] in alltests}
testvisitors=alltests|{r['visitor'] for r in relations if r['user_id'] in testusers}
attempts={r['ticket']:r for r in rr('select * from sprint_mastery_attempts')}
plays={};testowners={'u:'+u for u in testusers}
for r in c.execute("select event,visitor,user_id,play,type,mode,occurred,received,device,data from research_events where mode='sprint' order by occurred,event"):
 data=json.loads(r['data']);ticket=data.get('masteryTicket')
 if r['visitor'] in testvisitors or r['user_id'] in flags:
  if ticket in attempts:testowners.add(attempts[ticket]['owner'])
 if not r['play']:continue
 p=plays.setdefault((r['visitor'],r['play']),{'visitor':r['visitor'],'id':r['play'],'start':None,'finish':None,'quit':None,'ticket':None,'tier':None,'version':None,'questions':{},'q_conflicts':0,'devices':set(),'users':set(),'active':0,'inputActive':0,'app':set()})
 if r['user_id']:p['users'].add(r['user_id'])
 if r['device']:p['devices'].add(r['device'])
 if data.get('app'):p['app'].add(data['app'])
 # Result mastery views describe the newly unlocked tier; they are not the tier played.
 if r['type'] in ['start','play_ready','first_input','first_submit','heartbeat','combo_reach','finish','quit','page_exit']:
  for target,source in [('ticket','masteryTicket'),('tier','sprintTier'),('version','masteryVersion')]:
   if data.get(source) is not None:
    if p[target] is not None and p[target]!=data[source]:p['context_conflict']=True
    p[target]=data[source]
 if r['type'] in ['start','finish','quit'] and p[r['type']] is None:p[r['type']]={'at':r['occurred'],'data':data}
 if isinstance(data.get('activeMs'),(int,float)):p['active']=max(p['active'],data['activeMs'])
 if isinstance(data.get('inputActiveMs'),(int,float)):p['inputActive']=max(p['inputActive'],data['inputActiveMs'])
 for q in data.get('questions',[]):
  n=q.get('n')
  if n is None:continue
  if n in p['questions'] and p['questions'][n]!=q:p['q_conflicts']+=1
  p['questions'][n]=q
# Exclusion is analysis only; no test flags or production records modified.
evaluationowners={r['sourceOwner'] for r in json.loads(args.exclude_owners.read_text())}
excludedtickets={t for t,a in attempts.items() if a['owner'] in testowners or a['owner'] in evaluationowners}
quality=collections.Counter();verified={};telemetry_by_ticket=collections.defaultdict(list)
for p in plays.values():
 if p['ticket']:telemetry_by_ticket[p['ticket']].append(p)
# Primary detailed records: completed server-verified guest results, including claimed guests.
for r in c.execute("select id,owner,claimed_user,result from guest_results where mode='sprint'"):
 t=r['id'];a=attempts.get(t)
 if not a or a['version']!=VER or a['status']!='finished':continue
 if t in excludedtickets:continue
 d=json.loads(r['result'])
 if d.get('masteryVersion')!=VER or d.get('sprintTier')!=a['tier'] or abs(d.get('durationMs',-1)-a['duration'])>1:quality['guest_context_mismatch']+=1;continue
 log=d.get('log',[])
 qs=[{'n':i+1,'skill':q.get('skill'),'d':q.get('d'),'ms':q.get('ms'),'outcome':'correct' if q.get('correct') else 'skip' if q.get('skipped') else 'wrong','text':q.get('q')} for i,q in enumerate(log)]
 if sum(q['outcome']=='correct' for q in qs)!=20:quality['guest_not20correct']+=1;continue
 if any(not isinstance(q['ms'],(float,int)) or q['ms']<0 for q in qs):quality['guest_bad_question_ms']+=1;continue
 penalty=d.get('penalty',0)
 delta=sum(q['ms'] for q in qs)+penalty-a['duration']
 if abs(delta)>10:quality['guest_timing_sum_mismatch']+=1;continue
 candidates=[p for p in telemetry_by_ticket[t] if p['finish'] and abs((p['finish']['data'].get('resultValue') or -1)-a['duration'])<=1 and p['version']==VER and p['tier']==a['tier'] and not p.get('context_conflict') and not p['q_conflicts'] and not (p['quit'] and p['quit']['at']<=p['finish']['at'])]
 device=None;visitor=None;hidden=None
 if len(candidates)==1:
  p=candidates[0];device=next(iter(p['devices'])) if len(p['devices'])==1 else 'mixed';visitor=p['visitor'];hidden=(a['duration']-penalty)-p['active']
 verified[t]={'ticket':t,'owner':a['owner'],'tier':a['tier'],'duration':a['duration'],'passed':bool(a['passed']),'finished_at':a['finished_at'],'activated':a['activated'],'source':'guest_verified_log','questions':qs,'penalty':penalty,'device':device,'visitor':visitor,'hiddenMs':hidden}
# Account records and guests missing raw log: require unique client finish, exact duration, full ordinal coverage, and matching sums.
for t,a in attempts.items():
 if a['version']!=VER or a['status']!='finished' or t in excludedtickets or t in verified:continue
 matches=[]
 for p in telemetry_by_ticket[t]:
  f=p['finish']
  if not f or p['version']!=VER or p['tier']!=a['tier'] or p.get('context_conflict') or p['q_conflicts']:continue
  if p['quit'] and p['quit']['at']<=f['at']:continue
  fd=f['data']
  if fd.get('correct')!=20 or abs((fd.get('resultValue') or -1)-a['duration'])>1:continue
  qs=[p['questions'][n] for n in sorted(p['questions'])]
  if not qs or [q['n'] for q in qs]!=list(range(1,len(qs)+1)) or sum(q['outcome']=='correct' for q in qs)!=20:continue
  if fd.get('questionNo')!=len(qs):continue
  if any(not isinstance(q.get('ms'),(float,int)) or q['ms']<0 for q in qs):continue
  penalty=fd.get('penalty',0)
  if abs(sum(q['ms'] for q in qs)+penalty-a['duration'])>10:continue
  matches.append((p,qs,penalty))
 if len(matches)==1:
  p,qs,penalty=matches[0]
  verified[t]={'ticket':t,'owner':a['owner'],'tier':a['tier'],'duration':a['duration'],'passed':bool(a['passed']),'finished_at':a['finished_at'],'activated':a['activated'],'source':'matched_complete_telemetry','questions':qs,'penalty':penalty,'device':next(iter(p['devices'])) if len(p['devices'])==1 else 'mixed','visitor':p['visitor'],'hiddenMs':a['duration']-penalty-p['active']}
 elif len(matches)>1:quality['ambiguous_client_finishes']+=1
 else:quality['no_complete_matching_client_log']+=1
# First official promotion/completion in current version per owner/tier.
cleared={}
for t,a in attempts.items():
 if t in excludedtickets or a['version']!=VER:continue
 if a['promoted_to'] is not None or a['completed_now']:
  key=(a['owner'],a['tier']);at=a['finished_at']
  if at and (key not in cleared or at<cleared[key]['at']):cleared[key]={'at':at,'ticket':t}
# Distinguish all success, successes before clearance, two successes in actual clearance window.
windowtickets=set();windowquality=collections.Counter()
for (owner,tier),clear in cleared.items():
 at=clear['at']
 window=sorted([a for a in attempts.values() if a['version']==VER and a['owner']==owner and a['tier']==tier and a['activated'] is not None and a['activated']<=at],key=lambda a:(a['activated'],a['ticket']),reverse=True)[:3]
 good=[a for a in window if a['status']=='finished' and a['passed'] and a['finished_at'] and a['finished_at']<=at]
 windowquality['clearances']+=1;windowquality['reconstructed_success_tickets']+=len(good)
 if len(good)<2:
  windowquality['clearance_window_not_reconstructible']+=1
  continue
 for a in sorted(good,key=lambda a:(a['finished_at'],a['ticket']),reverse=True)[:2]:windowtickets.add(a['ticket'])
for t,r in verified.items():
 r['clearance']=cleared.get((r['owner'],r['tier']))
 r['before_clearance']=bool(r['clearance'] and r['finished_at'] and r['finished_at']<=r['clearance']['at'])
 r['clearance_window']=t in windowtickets
 r['interrupted']=r['hiddenMs'] is not None and r['hiddenMs']>1000
 r['zero_ms']=sum(q['ms']==0 for q in r['questions'])
 # Skill consistency measured independently from table rather than silently replacing d.
 for q in r['questions']:
  if q.get('skill') in skills and q.get('d') is not None and abs(q['d']-skills[q['skill']]['d'])>1e-6:quality['d_mismatch_questions']+=1

def questionstats(rs):
 byskill=collections.defaultdict(lambda:collections.defaultdict(list))
 for r in rs:
  for q in r['questions']:
   sk=q.get('skill');ms=q.get('ms')
   if sk not in skills or q.get('outcome')!='correct' or not isinstance(ms,(int,float)) or not math.isfinite(ms) or ms<=0:continue
   if q.get('d') is not None and abs(q['d']-skills[sk]['d'])>1e-6:continue
   byskill[sk][r['owner']].append(ms)
 rows=[]
 for sk,owners in byskill.items():
  rows.append(dict(skill=sk,**summarize(owners)))
 return sorted(rows,key=lambda r:r['skill'])

cutoff=manifest['snapshotAt']-30*86400000
eligible=[];reasons=collections.Counter()
for r in verified.values():
 if not r['clearance_window'] or not r['passed']:continue
 if not r['finished_at'] or r['finished_at']<cutoff:continue
 if r['hiddenMs'] is None:reasons['interruption_unknown']+=1;continue
 if abs(r['hiddenMs'])>1000:reasons['interrupted_or_active_mismatch']+=1;continue
 eligible.append(r)
by={}
for tier in range(1,6):
 by[tier]=questionstats([r for r in eligible if r['tier']==tier])
aggregate=dict(schema='sprint-calibration-20261023-v1',rules=VER,snapshotAt=dt(manifest['snapshotAt']),lastReceivedAt=dt(manifest['lastReceivedAt']),windowDays=30,definition='Median of per-profile means of valid correct-answer times; at most two passing attempts in the first official clearance window of three activated attempts.',snapshotHash=hashlib.sha256(DB.read_bytes()).hexdigest(),generatorHash=hashlib.sha256((REPO/'src/engine/skills.ts').read_bytes()).hexdigest(),rulesHash=hashlib.sha256((REPO/'src/engine/sprintMastery.ts').read_bytes()).hexdigest(),eligibleRuns=len(eligible),quality=dict(quality),excluded=dict(reasons),evaluationProfilesExcluded=len(evaluationowners),testProfilesExcluded=len(testowners),statistics=by)
args.output.write_text(json.dumps(aggregate,ensure_ascii=False,indent=2)+'\n')
print('SNAPSHOT',aggregate['snapshotAt'],'LAST',aggregate['lastReceivedAt'],'ELIGIBLE RUNS',len(eligible))
for tier,rows in by.items():print('TIER',tier,'eligible scopes',sum(r['status']!='insufficient' for r in rows))

import json,re,sqlite3,collections,datetime
from pathlib import Path
from zoneinfo import ZoneInfo
ROOT=Path(__file__).resolve().parents[2]
db=sqlite3.connect((ROOT/'work/analytics/latest.sqlite').as_uri()+'?mode=ro',uri=True)
db.row_factory=sqlite3.Row
m=json.loads(db.execute('SELECT json FROM analytics_manifest').fetchone()[0])
schema={t:[r['name'] for r in db.execute(f'PRAGMA table_info({t})')] for t in ('research_events','research_flags','domain_moves')}
VN=ZoneInfo('Asia/Ho_Chi_Minh')
def ms(s):return int(datetime.datetime.fromisoformat(s).replace(tzinfo=VN).timestamp()*1000)
def date(t):return datetime.datetime.fromtimestamp(t/1000,VN).isoformat()
start=ms('2026-11-09T00:34:03'); release=ms('2026-11-10T01:18:36'); end=m['snapshotAt']
qa={r[0] for r in db.execute('SELECT identity FROM research_flags WHERE is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b',(ROOT/'work/analytics/qa-test-identities.txt').read_text()))
ev=[dict(r) for r in db.execute("SELECT visitor,user_id,occurred,source,data FROM research_events WHERE type='domain_move' AND occurred>=? AND occurred<=? AND received<=?",(start,end,end))]
tk=[dict(r) for r in db.execute('SELECT * FROM domain_moves WHERE created>=? AND created<=?',(start,end))]
candidates={r['visitor'] for r in ev}|{r['source_visitor'] for r in tk}|{r['destination_visitor'] for r in tk}
bad=set(qa)
for v in candidates-{None}:
 if any(r[0] in qa for r in db.execute('SELECT DISTINCT user_id FROM research_events WHERE visitor=?',(v,))):bad.add(v)
ev=[r|{'d':json.loads(r['data']),'host':json.loads(r['source'] or '{}').get('host')} for r in ev if r['visitor'] not in bad and r['user_id'] not in qa]
ev=[r for r in ev if r['host'] in ('nhamnhanh.com','nham-nhanh.vercel.app')]
tk=[r for r in tk if r['source_visitor'] not in bad and r['destination_visitor'] not in bad and r['from_host']=='nham-nhanh.vercel.app' and r['to_host']=='nhamnhanh.com']
def count(rs):return {'events':len(rs),'visitors':len({r['visitor'] for r in rs})}
def summarize(lo,hi):
 e=[r for r in ev if lo<=r['occurred']<hi];t=[r for r in tk if lo<=r['created']<min(hi,end-900000)]
 groups=collections.defaultdict(list)
 for r in e:groups[' / '.join([r['host'],r['d'].get('moveAction','?'),r['d'].get('reason') or '-',r['d'].get('moveKind') or '-'])].append(r)
 errors=[r for r in e if r['d'].get('moveAction')=='failed' or r['d'].get('reason') in ('too_big','failed_recently')]
 recovery=[]
 for v in {r['visitor'] for r in errors}:
  last=max(r['occurred'] for r in errors if r['visitor']==v)
  recovery.append(any(r['visitor']==v and r['occurred']>last and r['d'].get('moveAction')=='redeemed' for r in ev))
 known={r['source_visitor'] for r in t if r['source_visitor']};redeemed={r['source_visitor'] for r in t if r['redeemed'] is not None and r['source_visitor']}
 login=[r for r in t if r['login']];ok=[r for r in t if r['redeemed'] is not None]
 return {'from':date(lo),'to':date(hi),'groups':{k:count(v) for k,v in sorted(groups.items())},'errors':count(errors),'error_visitors_with_later_client_redeemed':sum(recovery),'mature_tickets':{'created':len(t),'server_redeemed':len(ok),'source_visitors':len(known),'source_visitors_server_redeemed':len(redeemed),'login_tickets':len(login),'login_carried':sum(bool(r['login_carried']) for r in login),'login_outcomes':dict(collections.Counter(str(r['outcome']) for r in login))},'last_error_vn':date(max(r['occurred'] for r in errors)) if errors else None}
result={'snapshot_vn':date(end),'last_received_vn':date(m['lastReceivedAt']),'missing':m.get('missing'),'excluded_identities':len(qa),'schema':schema,'since_release':summarize(release,end),'days':{d:summarize(ms(d+'T00:00:00'),min(ms(d+'T00:00:00')+86400000,end)) for d in ('2026-11-09','2026-11-10','2026-11-11')}}
print(json.dumps(result,ensure_ascii=False,indent=2))

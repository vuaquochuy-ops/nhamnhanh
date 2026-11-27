"""Read-only. Baseline: new players/day by platform x language at first input.
Proxy only: server has NO country field. lang=en != American.
Run from hub: python3 outputs/us-organic-growth-2026-11-26/baseline_lang.py
Unit: visitor (device/browser storage), test flags + QA identities excluded."""
import json, re, sqlite3, datetime as dt, collections as C
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
c = sqlite3.connect((ROOT/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0])
cut = m['snapshotAt']
day = lambda t: (t+7*3600000)//86400000
date = lambda d: str(dt.date(1970,1,1)+dt.timedelta(days=d))
bad = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
bad |= set(re.findall(r'\b[0-9a-f]{32}\b', (ROOT/'work/analytics/qa-test-identities.txt').read_text()))
first = {}   # visitor -> (occurred, platform, lang, link)
days = C.defaultdict(set)
q = """select visitor,user_id,occurred,json_extract(data,'$.browser'),json_extract(data,'$.lang'),
json_extract(source,'$.link') from research_events where type='first_input' and received<=? and occurred<=?"""
badv=set()
for v,u,o,b,lang,link in c.execute(q,(cut,cut)):
    if not v: continue
    if v in bad or u in bad: badv.add(v); continue
    days[v].add(day(o))
    if v not in first or o < first[v][0]:
        first[v] = (o, 'app' if b=='native' else 'web', lang or '?', link)
today = day(cut)
rows = C.Counter(); d1 = C.Counter(); d1n = C.Counter()
for v,(o,p,l,link) in first.items():
    if v in badv: continue
    d = day(o)
    if d < today-14: continue
    L = 'en' if l=='en' else ('vi' if l=='vi' else 'other')
    rows[(date(d),p,L)] += 1
    if d+1 < today:
        d1n[(p,L)] += 1; d1[(p,L)] += (d+1) in days[v]
out = dict(snapshotAtVN=str(dt.datetime.fromtimestamp(cut/1000, dt.timezone(dt.timedelta(hours=7)))),
  lastReceivedAtVN=str(dt.datetime.fromtimestamp(m['lastReceivedAt']/1000, dt.timezone(dt.timedelta(hours=7)))),
  unit='visitor; first_input; flags+QA excluded', partialDay=date(today),
  daily=[dict(day=k[0],platform=k[1],lang=k[2],new=n) for k,n in sorted(rows.items())],
  D1=[dict(platform=k[0],lang=k[1],n=d1n[k],returned=d1[k],pct=round(100*d1[k]/d1n[k],1)) for k in sorted(d1n)])
p = Path(__file__).with_name('baseline_lang.json'); p.write_text(json.dumps(out,ensure_ascii=False,indent=1))
print(json.dumps(out['D1'])); print(out['snapshotAtVN'])

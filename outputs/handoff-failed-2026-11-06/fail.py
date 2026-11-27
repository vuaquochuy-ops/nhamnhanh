import sqlite3, json, sys, collections
from pathlib import Path
from datetime import datetime, timezone, timedelta
VN = timezone(timedelta(hours=7))
db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + '?mode=ro', uri=True)
rows = db.execute("select visitor,session,mode,occurred,received,data from research_events where type='escape_flow' order by visitor,occurred").fetchall()
flags = {r[0] for r in db.execute("select * from research_flags").fetchall()} if True else set()
ev = []
for v, s, m, o, rc, d in rows:
    d = json.loads(d)
    ev.append(dict(v=v, s=s, mode=m, t=o, rc=rc, a=d.get('action'), inApp=d.get('inApp'), meth=d.get('escapeMethod'),
                   page=d.get('pageId'), screen=d.get('screen'), app=d.get('app'), auth=d.get('auth'), pb=d.get('escapePb')))
byv = collections.defaultdict(list)
for e in ev: byv[e['v']].append(e)

def path(e):
    if not e['inApp']: return 'A_dich_redeem'
    if e['meth'] == 'auto' and not e['mode']: return 'B_android_auto_create'
    if e['mode']: return 'C_result_create(refresh/copy)'
    return 'X_khac'

fails = [e for e in ev if e['a'] == 'handoff_failed']
print('failed events', len(fails), 'visitors', len({e['v'] for e in fails}))
c = collections.Counter(path(e) for e in fails); cv = collections.defaultdict(set)
for e in fails: cv[path(e)].add(e['v'])
for k, n in c.most_common(): print(f'  {k}: events {n}, visitors {len(cv[k])}')
print('by inApp (visitors):', collections.Counter(e['inApp'] for e in fails if True).most_common())
print('by screen:', collections.Counter(e['screen'] for e in fails).most_common())
print('by meth:', collections.Counter(e['meth'] for e in fails).most_common())

# Per failed visitor: did they also succeed creating on the same page?
succ_same_page = 0; succ_any = 0; only_fail = 0; redeemed_after = 0
gaps = []; per_page_fail = collections.Counter()
for v, es in byv.items():
    fs = [e for e in es if e['a'] == 'handoff_failed']
    if not fs: continue
    created = [e for e in es if e['a'] == 'handoff_created']
    if created: succ_any += 1
    else: only_fail += 1
    if any(c['page'] == f['page'] for f in fs for c in created): succ_same_page += 1
    for f in fs:
        per_page_fail[(v, f['page'])] += 1
        prev = [e for e in es if e['page'] == f['page'] and e['t'] < f['t'] and e['a'] != 'handoff_failed']
        if prev: gaps.append((f['t'] - prev[-1]['t']) / 60000)
print(f'failed visitors that ALSO created a link: {succ_any}; never created: {only_fail}; created on same page as failure: {succ_same_page}')
print('failures per page distribution:', sorted(collections.Counter(per_page_fail.values()).items()))
import statistics
if gaps:
    gs = sorted(gaps)
    def pct(p): return gs[int(p * (len(gs) - 1))]
    print(f'minutes since previous non-fail event on same page: n={len(gs)} p10={pct(.1):.1f} p50={pct(.5):.1f} p90={pct(.9):.1f}')
    bins = collections.Counter()
    for g in gs:
        b = '<0.1' if g < .1 else '<1' if g < 1 else '<9.5' if g < 9.5 else '9.5-10.5' if g < 10.5 else '10.5-30' if g < 30 else '>=30'
        bins[b] += 1
    print('gap bins:', bins)
# Failures with consecutive gaps ~10 min (refresh timer)
ref = 0; tot = 0
for (v, p), n in per_page_fail.items():
    fs = sorted(e['t'] for e in byv[v] if e['page'] == p and e['a'] == 'handoff_failed')
    for a, b in zip(fs, fs[1:]):
        tot += 1
        if 9.5 <= (b - a) / 60000 <= 10.5 or abs(((b - a) / 60000) % 10) < .5: ref += 1
print(f'consecutive failure gaps on same page: {tot}, of which ~multiple of 10 minutes: {ref}')
# received delay (sent late = page came back from background)
lag = sorted((e['rc'] - e['t']) / 60000 for e in fails)
print('receive lag minutes p50/p90:', lag[len(lag) // 2], lag[int(.9 * (len(lag) - 1))])
# By VN hour/day
print('fails by VN day:', sorted(collections.Counter(datetime.fromtimestamp(e['t'] / 1000, VN).strftime('%d/%m') for e in fails).items()))
cr = [e for e in ev if e['a'] == 'handoff_created']
print('created by VN day:', sorted(collections.Counter(datetime.fromtimestamp(e['t'] / 1000, VN).strftime('%d/%m') for e in cr).items()))
# first failure on page happens before any created on page?
first_fail_before = 0; first_pages = 0
for (v, p), n in per_page_fail.items():
    es = [e for e in byv[v] if e['page'] == p]
    first_pages += 1
    fa = min(e['t'] for e in es if e['a'] == 'handoff_failed')
    cs = [e['t'] for e in es if e['a'] == 'handoff_created']
    if not cs or min(cs) > fa: first_fail_before += 1
print(f'pages with failure: {first_pages}; failure came BEFORE any success on that page: {first_fail_before}')
# minute clusters (server outage signature)
mins = collections.Counter(datetime.fromtimestamp(e['t'] / 1000, VN).strftime('%d/%m %H:%M') for e in fails)
print('top failure minutes:', mins.most_common(12))

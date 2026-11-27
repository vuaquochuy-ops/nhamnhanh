"""Read-only (13/11/2026): of iPhone Safari visitors first seen 04-11/11, how many actually load the game and start answering?
Split by arrival (tracked link vs none) and by whether the game page ran (game_visit) or only a bare 'visit' row. Aggregates only.
Usage: python3 -I analyze_safari_start.py > aggregate_safari_start.json"""
import sqlite3, json, re, datetime as dt, collections
from pathlib import Path
R = Path(__file__).resolve().parents[2]
c = sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0]); cut = m['snapshotAt']
VN = dt.timezone(dt.timedelta(hours=7)); D = lambda t: dt.datetime.fromtimestamp(t/1000, VN).date()
W0, W1 = dt.date(2026, 11, 4), dt.date(2026, 11, 11); pct = lambda a, b: round(100*a/b, 1) if b else None
qa = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b', (R/'work/analytics/qa-test-identities.txt').read_text()))
bad = set(qa); seen = {}; env = {}; types = collections.defaultdict(set); link = {}; entry = {}
for v, u, t, o, s, dev, data in c.execute("select visitor,user_id,type,occurred,source,device,data from research_events where received<=? and occurred<=?", (cut, cut)):
    if not v: continue
    if u in qa: bad.add(v)
    if v not in seen or o < seen[v]: seen[v] = o
    types[v].add(t)
    if t in ('game_visit', 'screen_view', 'mode_select') and v not in env:
        try: j = json.loads(data)
        except Exception: j = {}
        if j.get('browser'): env[v] = (j.get('browser'), j.get('inApp'), j.get('browserContext') or '', dev, j.get('displayMode'))
    if t == 'mode_select' and v not in entry:
        try: entry[v] = json.loads(data).get('entry')
        except Exception: pass
    if s and s != '{}' and v not in link:
        try: sj = json.loads(s); k = sj.get('medium') or sj.get('link')
        except Exception: k = None
        if k: link[v] = 'invite' if 'invite' in k else 'link'
rows = collections.defaultdict(lambda: collections.Counter())
for v, o in seen.items():
    if v in bad or not (W0 <= D(o) <= W1): continue
    e = env.get(v)
    ran = 'game_visit' in types[v] or 'screen_view' in types[v]
    if not ran: g = 'no_game_page_event'
    elif not e or e[0] != 'safari' or e[3] != 'mobile' or e[1] or e[4] == 'standalone': continue
    else: g = 'safari_iphone'
    key = (g, link.get(v, 'none'))
    r = rows[key]; r['visitors'] += 1
    r['start'] += 'start' in types[v]; r['first_input'] += 'first_input' in types[v]; r['finish'] += 'finish' in types[v]
    r['auto_entry'] += entry.get(v) == 'automatic'
out = dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000, VN).isoformat(), window=[str(W0), str(W1)],
           groups={f'{g}|{l}': dict(r, start_pct=pct(r['start'], r['visitors']), first_input_pct=pct(r['first_input'], r['visitors']), finish_pct=pct(r['finish'], r['visitors'])) for (g, l), r in rows.items()})
print(json.dumps(out, ensure_ascii=False, indent=1))

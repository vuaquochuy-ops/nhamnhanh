"""Đánh giá hiệu quả thư viện luyện tập (practice-library-measure-v1).

Chỉ đọc snapshot work/analytics/latest.sqlite (read-only), chỉ in số tổng hợp.
Chạy: python3 -I outputs/practice-effectiveness-2026-11-09/analyze.py > outputs/practice-effectiveness-2026-11-09/aggregates.json
Đơn vị chính: visitor (thiết bị/browser), không phải người.
"""
import json, math, re, sqlite3, statistics as st, sys
from collections import defaultdict, Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path

HUB = Path(__file__).resolve().parents[2]
DB = HUB / 'work/analytics/latest.sqlite'
QA_FILE = HUB / 'work/analytics/qa-test-identities.txt'
VN = timezone(timedelta(hours=7))
LIVE = int(datetime(2026, 10, 27, 17, 6, tzinfo=VN).timestamp() * 1000)  # production 51577a9 live QA 17:05:25

con = sqlite3.connect(DB.as_uri() + '?mode=ro', uri=True)
q = lambda s, *a: con.execute(s, a).fetchall()

man = json.loads(q('select json from analytics_manifest')[0][0])
snap = man['snapshotAt']
fmt = lambda t: datetime.fromtimestamp(t / 1000, VN).strftime('%d/%m/%Y %H:%M:%S')
day = lambda t: datetime.fromtimestamp(t / 1000, VN).date()

# ---- test identities: research_flags + QA file (ids only, never printed)
test = {r[0] for r in q('select identity from research_flags where is_test=1')}
if QA_FILE.exists():
    test |= set(re.findall(r'[0-9a-f]{32}', QA_FILE.read_text()))

# ---- server training events
owner2vis = {}
srv = []
for owner, vis, att, created, data in q('select owner, visitor, attempt, created, data from training_library_events'):
    if vis:
        owner2vis[owner] = vis
    srv.append((owner, vis, att, created, json.loads(data)))
rows = []
for owner, vis, att, created, d in srv:
    vis = vis or owner2vis.get(owner) or owner
    if vis in test or owner in test:
        continue
    rows.append((vis, owner, att, created, d))

# ---- client events (library_flow minus load/checkpoint), finishes, visits
lib = defaultdict(list)
for vis, occ, data in q("""select visitor, occurred, data from research_events
        where type='library_flow' and occurred>=? and json_extract(data,'$.library.action') not in ('load','checkpoint')""", LIVE):
    if vis in test: continue
    L = json.loads(data).get('library') or {}
    lib[vis].append((occ, L))

fin = defaultdict(list)  # visitor -> [(t, mode, play, ms, tier)]
for vis, occ, mode, play, data in q("select visitor, occurred, mode, play, data from research_events where type='finish'"):
    if vis in test: continue
    d = json.loads(data)
    fin[vis].append((occ, mode, play, d.get('ms'), d.get('sprintTier')))
for v in fin: fin[v].sort()

# active days per visitor (any visit/start/finish/library input) – full history for "new" detection
active_days = defaultdict(set)
first_seen = {}
for vis, occ in q("select visitor, occurred from research_events where type in ('visit','start','finish','first_input')"):
    if vis in test: continue
    active_days[vis].add(day(occ))
    if vis not in first_seen or occ < first_seen[vis]:
        first_seen[vis] = occ

out = {'snapshotAtVN': fmt(snap), 'lastReceivedAtVN': fmt(man['lastReceivedAt']),
       'windowStartVN': fmt(LIVE), 'unit': 'visitor (thiết bị/browser) trừ khi ghi khác',
       'testIdentitiesExcluded': len(test)}

# ================= 1. Phễu tiếp cận =================
players = {v for v, f in fin.items() if any(t >= LIVE for t, *_ in f)}
def has(v, act, **kw):
    return any(L.get('action') == act and all(L.get(k) == x for k, x in kw.items()) for _, L in lib.get(v, []))
saw = {v for v in lib if has(v, 'entry_visible')}
opened = {v for v in lib if has(v, 'open')}
opened_by = {s: {v for v in lib if has(v, 'open', source=s)} for s in ('menu', 'result')}
selected = {v for v in lib if has(v, 'select')}
inputs = {v for v in lib if has(v, 'first_input')}
srv_vis = defaultdict(list)
for r in rows: srv_vis[r[0]].append(r)
submitted = {v for v, rs in srv_vis.items() if any(d.get('action') == 'SUBMIT' for *_, d in rs)}
passed = {v for v, rs in srv_vis.items() if any(d.get('terminal') and d.get('passed') and d.get('phase') == 'exam' for *_, d in rs)}
out['funnel'] = {
    'visitorsWithFinishSinceLive': len(players),
    'sawEntry': len(saw), 'opened': len(opened),
    'openedFromMenu': len(opened_by['menu']), 'openedFromResult': len(opened_by['result']),
    'selectedCourse': len(selected), 'firstInputClient': len(inputs),
    'submittedServer': len(submitted), 'passedAnyExam': len(passed),
    'playersWhoOpened': len(players & opened), 'playersWhoSubmitted': len(players & submitted),
}

# ================= 2. Lượt (attempt) phía server =================
att = defaultdict(lambda: {'phase': None, 'course': None, 'start': None, 'submits': 0, 'terminal': None, 'vis': None, 'q': 0, 'n': 0})
for vis, owner, a, created, d in rows:
    A = att[a]; A['vis'] = vis; A['course'] = d.get('course') or A['course']; A['phase'] = d.get('phase') or A['phase']
    if d.get('action') == 'START': A['start'] = created
    if d.get('action') == 'SUBMIT':
        A['submits'] += 1
        if d.get('phase') == 'exam':
            A['n'] += 1; A['q'] += 1 if d.get('qualified') else 0
    if d.get('terminal'): A['terminal'] = d
ph = defaultdict(Counter)
for A in att.values():
    if A['start'] is None: continue
    c = ph[A['phase']]; c['started'] += 1
    t = A['terminal']
    if A['submits'] > 0: c['anySubmit'] += 1
    if t: c['terminal'] += 1; c['passed'] += 1 if t.get('passed') else 0; c['endedEarly'] += 1 if t.get('endedEarly') else 0
out['attemptsByPhase'] = {k: dict(v) for k, v in ph.items()}
out['ownersByIdentityType'] = dict(Counter(o[:2] for o in {r[1] for r in rows}))

# submit kinds per phase
kinds = defaultdict(Counter)
for vis, owner, a, created, d in rows:
    if d.get('action') == 'SUBMIT': kinds[d.get('phase')][d.get('kind')] += 1
out['submitKindsByPhase'] = {k: dict(v) for k, v in kinds.items()}

# ================= 3. Học trong luyện: thi lại cùng dạng =================
by_vc = defaultdict(list)
for a, A in att.items():
    if A['phase'] == 'exam' and A['start'] and A['terminal'] and A['n'] >= 5:
        by_vc[(A['vis'], A['course'])].append((A['start'], A['q'] / A['n'], bool(A['terminal'].get('passed'))))
first_pass = []; retake = []
for k, L in by_vc.items():
    L.sort()
    first_pass.append(L[0][2])
    if len(L) >= 2 and not L[0][2]:
        retake.append((L[0][1], L[1][1], L[1][2], any(x[2] for x in L[1:])))
out['examLearning'] = {
    'visitorCoursePairs': len(by_vc),
    'firstExamPassRate': round(sum(first_pass) / len(first_pass), 3) if first_pass else None,
    'failedFirstThenRetook': len(retake),
    'retakeQualifiedRateFirst_median': round(st.median(r[0] for r in retake), 3) if retake else None,
    'retakeQualifiedRateSecond_median': round(st.median(r[1] for r in retake), 3) if retake else None,
    'retakeImprovedShare': round(sum(r[1] > r[0] for r in retake) / len(retake), 3) if retake else None,
    'passedOnSecond': round(sum(r[2] for r in retake) / len(retake), 3) if retake else None,
    'passedEventually': round(sum(r[3] for r in retake) / len(retake), 3) if retake else None,
}

# ================= 4. Chuyển sang game thật (Nước Rút) =================
# practice activity time list per visitor (server SUBMIT, any phase)
pr_times = defaultdict(list)
for vis, owner, a, created, d in rows:
    if d.get('action') == 'SUBMIT': pr_times[vis].append(created)
for v in pr_times: pr_times[v].sort()
import bisect
def practice_between(v, t0, t1):
    L = pr_times.get(v, [])
    return bisect.bisect_left(L, t1) - bisect.bisect_right(L, t0)

pairs = {'treated': [], 'control': []}
for v, F in fin.items():
    S = [f for f in F if f[1] == 'sprint' and f[3] and f[4] is not None]
    for i in range(len(S) - 1):
        a, b = S[i], S[i + 1]
        if a[0] < LIVE or b[4] != a[4] or b[0] - a[0] > 24 * 3600e3: continue
        prior = [s[3] for s in S[max(0, i - 5):i] if s[4] == a[4]]
        if len(prior) < 3: continue
        base = st.median(prior)
        n = practice_between(v, a[0], b[0])
        grp = 'treated' if n >= 5 else ('control' if n == 0 else None)
        if not grp: continue
        pairs[grp].append({'v': v, 'tier': a[4], 'next_vs_src': math.log(b[3] / a[3]),
                           'next_vs_base': math.log(b[3] / base), 'src_vs_base': math.log(a[3] / base),
                           'gapMin': (b[0] - a[0]) / 6e4})
def summarize(P):
    if not P: return None
    vs = {p['v'] for p in P}
    # one value per visitor (median) to avoid heavy users dominating
    per = defaultdict(list)
    for p in P: per[p['v']].append(p)
    pv = lambda key: [st.median(x[key] for x in L) for L in per.values()]
    pct = lambda x: round((math.exp(x) - 1) * 100, 1)
    return {'pairs': len(P), 'visitors': len(vs),
            'srcVsOwnBase_pct_median': pct(st.median(pv('src_vs_base'))),
            'nextVsSrc_pct_median': pct(st.median(pv('next_vs_src'))),
            'nextVsOwnBase_pct_median': pct(st.median(pv('next_vs_base'))),
            'nextFasterThanBase_share': round(sum(x < 0 for x in pv('next_vs_base')) / len(per), 3),
            'gapMin_median': round(st.median(p['gapMin'] for p in P), 1)}
out['transferSprint'] = {k: summarize(v) for k, v in pairs.items()}
# matched control: same tier & similar src_vs_base bin
def binkey(p): return (p['tier'], max(-2, min(2, round(p['src_vs_base'] / 0.1))))
cbin = defaultdict(list)
for p in pairs['control']: cbin[binkey(p)].append(p['next_vs_base'])
diffs = []
for p in pairs['treated']:
    c = cbin.get(binkey(p))
    if c and len(c) >= 10: diffs.append((p['v'], p['next_vs_base'] - st.median(c)))
per = defaultdict(list)
for v, d in diffs: per[v].append(d)
pvd = [st.median(L) for L in per.values()]
out['transferSprintMatched'] = {
    'treatedPairsMatched': len(diffs), 'visitors': len(per),
    'treatedMinusControl_pct_median': round((math.exp(st.median(pvd)) - 1) * 100, 1) if pvd else None,
    'shareTreatedBetterThanMatched': round(sum(x < 0 for x in pvd) / len(pvd), 3) if pvd else None,
    'note': 'âm = nhanh hơn nhóm đối chứng; ghép theo tier và mức ván nguồn so nền cá nhân; quan sát, không nhân quả',
}

# ================= 5. Quay lại ngày sau (D1, ngày VN) =================
last_full = day(snap) - timedelta(days=1)  # last complete VN day
rows_d1 = defaultdict(lambda: Counter())
prac_days = defaultdict(set)
for vis, owner, a, created, d in rows:
    if d.get('action') == 'SUBMIT': prac_days[vis].add(day(created))
for v, t0 in first_seen.items():
    d0 = day(t0)
    if t0 < LIVE or d0 + timedelta(days=1) > last_full: continue
    n0 = sum(1 for f in fin.get(v, []) if day(f[0]) == d0)
    if n0 == 0: continue
    b = '1' if n0 == 1 else '2-3' if n0 <= 3 else '4-9' if n0 <= 9 else '10+'
    g = 'practiced' if d0 in prac_days.get(v, ()) else 'notPracticed'
    c = rows_d1[(b, g)]; c['n'] += 1
    if d0 + timedelta(days=1) in active_days[v]: c['d1'] += 1
out['d1NewVisitorsByDay0Finishes'] = {f'{b}|{g}': {'n': c['n'], 'd1': c['d1'], 'rate': round(c['d1'] / c['n'], 3)}
                                      for (b, g), c in sorted(rows_d1.items())}
out['d1Window'] = f'ngày đầu {fmt(LIVE)[:10]} … {(last_full - timedelta(days=1)).strftime("%d/%m/%Y")}, D1 đủ tới hết {last_full.strftime("%d/%m/%Y")}'

# repeat practice days among those who practiced
pd_counts = Counter(min(len(s), 4) for s in prac_days.values())
out['practiceDaysPerVisitor'] = {('4+' if k == 4 else str(k)): v for k, v in sorted(pd_counts.items())}
out['practiceVisitorsTotal'] = len(prac_days)

# top courses by attempts and exam pass
cc = defaultdict(Counter)
for A in att.values():
    if A['start'] and A['phase'] == 'exam':
        c = cc[A['course']]; c['started'] += 1
        if A['terminal']: c['terminal'] += 1; c['passed'] += 1 if A['terminal'].get('passed') else 0
out['topExamCourses'] = {k: dict(v) for k, v in sorted(cc.items(), key=lambda kv: -kv[1]['started'])[:12]}


# ================= 6. Thời gian luyện, điểm rời, xu hướng =================
vis_active = defaultdict(lambda: defaultdict(int))  # visitor -> visit -> max activeMs
for vis, occ, data in q("""select visitor, occurred, data from research_events
        where type='library_flow' and occurred>=? and json_extract(data,'$.library.action')='checkpoint'""", LIVE):
    if vis in test: continue
    L = json.loads(data).get('library') or {}
    vk = L.get('visit')
    vis_active[vis][vk] = max(vis_active[vis][vk], L.get('activeMs') or 0)
tot = {v: sum(d.values()) / 60000 for v, d in vis_active.items()}
sub_t = sorted(tot[v] for v in submitted if v in tot)
def qt(L, p): return round(L[min(len(L) - 1, int(p * len(L)))], 1) if L else None
out['activeMinutesPerSubmittingVisitor'] = {'n': len(sub_t), 'p25': qt(sub_t, .25), 'median': qt(sub_t, .5), 'p75': qt(sub_t, .75), 'p90': qt(sub_t, .9)}

# visits that opened but never selected: last page seen
last_page = Counter()
for v, ev in lib.items():
    visits = defaultdict(list)
    for occ, L in ev: visits[L.get('visit')].append((occ, L))
    for vk, E in visits.items():
        acts = {L.get('action') for _, L in E}
        if 'open' in acts and 'select' not in acts:
            E.sort(key=lambda x: x[0])
            last_page[(E[-1][1].get('page') or '?') + ':' + (E[-1][1].get('action') or '?')] += 1
out['openNoSelectLastEvent'] = dict(last_page.most_common(8))

# weekly: share of players who submitted practice
wk = lambda t: 'w1 27/10-02/11' if day(t) <= datetime(2026, 11, 2).date() else 'w2 03/11-09/11'
wp = defaultdict(set); ws = defaultdict(set)
for v, F in fin.items():
    for t, *_ in F:
        if t >= LIVE: wp[wk(t)].add(v)
for vis, owner, a, created, d in rows:
    if d.get('action') == 'SUBMIT' and created >= LIVE: ws[wk(created)].add(vis)
out['weekly'] = {w: {'players': len(wp[w]), 'practiceSubmitters': len(ws[w]), 'share': round(len(ws[w] & wp[w]) / len(wp[w]), 3)} for w in sorted(wp)}

json.dump(out, sys.stdout, ensure_ascii=False, indent=1)

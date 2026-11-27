"""Chẩn đoán giữ chân Nhẩm Nhanh. Chỉ đọc snapshot SQLite, in số tổng hợp (không in ID).
Dùng: python3 -I diagnose.py /đường/dẫn/tuyệt/đối/latest.sqlite > results.json
Định nghĩa khớp outputs/product-health-2026-11-02/core.py: neo = ngày VN có first_input đầu tiên; quay lại ngày N = có first_input đúng ngày VN đó;
chỉ tính cohort đã hết ngày quan sát (D1: cách ≥2 ngày, D7: ≥8 ngày). Đơn vị: visitor, hoặc 'người-xấp-xỉ' khi nối bằng activationFirstSession."""
import sqlite3, json, sys, collections
import datetime as dt
from pathlib import Path
VN = dt.timezone(dt.timedelta(hours=7))
day = lambda ms: dt.datetime.fromtimestamp(ms / 1000, VN).date()
hour = lambda ms: dt.datetime.fromtimestamp(ms / 1000, VN).hour
db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + '?mode=ro', uri=True)
M = json.loads(db.execute('select json from analytics_manifest').fetchone()[0])
snap = M['snapshotAt']; today = day(snap)
flags = {r[0] for r in db.execute('select identity from research_flags where is_test=1')}
ROLL = int(dt.datetime(2026, 11, 3, 23, 3, tzinfo=VN).timestamp() * 1000)  # API ổn định sau tracking+escape+homescreen (CURRENT 03/11 23:02:54)
D = dt.timedelta
first, days, dayfirst, authdays = {}, collections.defaultdict(set), collections.defaultdict(dict), collections.defaultdict(set)
dayall = collections.defaultdict(lambda: collections.defaultdict(list))
for v, u, occ, dev, data in db.execute("select visitor,user_id,occurred,device,data from research_events where type='first_input' order by occurred"):
    if not v or v in flags or (u and u in flags): continue
    d = day(occ); days[v].add(d); dayfirst[v].setdefault(d, occ); dayall[v][d].append(occ)
    if u: authdays[v].add(d)
    if v not in first:
        j = json.loads(data) if data else {}
        first[v] = dict(occ=occ, d=d, b=j.get('browser'), ia=j.get('inApp'), dm=j.get('displayMode'), lay=j.get('layout'), dev=dev, act=j.get('activationFirstSession'), mode=None)
    elif first[v]['act'] is None:
        j = json.loads(data) if data else {}; first[v]['act'] = j.get('activationFirstSession')
fin = collections.defaultdict(list)
for v, occ, mode in db.execute("select visitor,occurred,mode from research_events where type='finish'"):
    if v in first: fin[v].append((day(occ), mode))
src = {}
for v, s in db.execute("select visitor,source from research_events where source is not null and source not in ('{}','') order by occurred"):
    if v in first and v not in src:
        try: j = json.loads(s)
        except Exception: continue
        src[v] = j.get('link') or j.get('source') or None
acts = collections.defaultdict(lambda: collections.defaultdict(set))
for v, u, occ, data in db.execute("select visitor,user_id,occurred,data from research_events where type in ('escape_flow','homescreen_flow')"):
    if v in first:
        try: a = json.loads(data).get('action')
        except Exception: continue
        if a: acts[v]['all'].add(a)

pct = lambda a, n: None if not n else round(100 * a / n, 1)
def ret(vs, k):
    el = [v for v in vs if (today - first[v]['d']).days >= k + 1]
    return dict(n=len(el), pct=pct(sum(1 for v in el if first[v]['d'] + D(k) in days[v]), len(el)))
out = dict(snapshotVN=str(dt.datetime.fromtimestamp(snap / 1000, VN)), flagsExcluded=len(flags), visitors=len(first))
allv = list(first)
out['overall'] = dict(D1=ret(allv, 1), D7=ret(allv, 7))
# S1 cohort theo ngày
out['daily'] = {str(d): dict(n=len(vs), D1=ret(vs, 1), D7=ret(vs, 7)) for d in sorted({first[v]['d'] for v in allv}) if d >= dt.date(2026, 10, 10) and (vs := [v for v in allv if first[v]['d'] == d]) and len(vs) >= 100}
# S2 theo nguồn trong các cohort lớn
out['by_source'] = {}
for d in ('2026-10-14', '2026-10-28', '2026-11-03', '2026-11-04'):
    dd = dt.date.fromisoformat(d); vs = [v for v in allv if first[v]['d'] == dd]
    g = collections.defaultdict(list)
    for v in vs: g[src.get(v) or '(none)'].append(v)
    out['by_source'][d] = {k: dict(n=len(x), D1=ret(x, 1)) for k, x in sorted(g.items(), key=lambda kv: -len(kv[1]))[:5]}
# S3 theo loại trình duyệt khi vào lần đầu
def cls(v):
    f = first[v]
    if f['dm'] == 'standalone': return 'icon_man_hinh_chinh'
    if f['ia']: return 'in_app_' + f['ia']
    return f['b'] or 'khong_ro'
for name, a, b in (('27-29/10', dt.date(2026, 10, 27), dt.date(2026, 10, 29)), ('04-05/11 (sau phat hanh 03/11)', dt.date(2026, 11, 4), dt.date(2026, 11, 5))):
    vs = [v for v in allv if a <= first[v]['d'] <= b]; g = collections.defaultdict(list)
    for v in vs: g[cls(v)].append(v)
    out.setdefault('by_browser', {})[name] = {k: dict(n=len(x), D1=ret(x, 1)) for k, x in sorted(g.items(), key=lambda kv: -len(kv[1]))[:7]}
# S4 nối người bằng activationFirstSession (chỉ từ khi tracking mới ổn định)
persons = collections.defaultdict(list)
for v in allv:
    if first[v]['act'] and first[v]['occ'] >= ROLL: persons[first[v]['act']].append(v)
# người-xấp-xỉ gồm cả visitor mới sinh sau handoff dùng cùng activationFirstSession
allact = collections.defaultdict(list)
for v in allv:
    if first[v]['act']: allact[first[v]['act']].append(v)
P = []
for a, vs in allact.items():
    f = min(first[v]['occ'] for v in vs)
    if f < ROLL: continue
    P.append(dict(d=day(f), days=set().union(*[days[v] for v in vs]), nv=len(vs), vs=vs,
                  redeem=any('handoff_redeemed' in acts[v]['all'] for v in vs),
                  created=any('handoff_created' in acts[v]['all'] for v in vs),
                  installed=any(x in acts[v]['all'] for v in vs for x in ('installed', 'standalone_first_open')),
                  ia=any(first[v]['ia'] for v in vs if first[v]['occ'] == f)))
def pret(ps, k):
    el = [p for p in ps if (today - p['d']).days >= k + 1]
    return dict(n=len(el), pct=pct(sum(1 for p in el if p['d'] + D(k) in p['days']), len(el)))
out['person_linked'] = dict(
    coverage_visitors_with_activation_after_rollout=len(P),
    visitor_D1_same_cohort=ret([v for v in allv if first[v]['occ'] >= ROLL and first[v]['act']], 1),
    person_D1_all=pret(P, 1), person_D7_all=pret(P, 7),
    multi_visitor_persons=sum(1 for p in P if p['nv'] > 1),
    inapp_first=dict(all=pret([p for p in P if p['ia']], 1), handoff_created=pret([p for p in P if p['ia'] and p['created']], 1),
                     redeemed=pret([p for p in P if p['ia'] and p['redeem']], 1), no_handoff=pret([p for p in P if p['ia'] and not p['created']], 1)),
    not_inapp=pret([p for p in P if not p['ia']], 1),
    installed_icon=pret([p for p in P if p['installed']], 1), not_installed=pret([p for p in P if not p['installed']], 1))
# S6 độ sâu ngày đầu ↔ D1 (nhân bản phân tích 02/11 trên dữ liệu lớn hơn)
el = [v for v in allv if (today - first[v]['d']).days >= 2]
def n0(v): return sum(1 for d, m in fin[v] if d == first[v]['d'])
def bucket(n): return '0' if n == 0 else '1' if n == 1 else '2-3' if n <= 3 else '4-9' if n <= 9 else '10+'
g = collections.defaultdict(list)
for v in el: g[bucket(n0(v))].append(v)
out['day0_finished_plays'] = {k: dict(n=len(g[k]), D1=ret(g[k], 1)) for k in ('0', '1', '2-3', '4-9', '10+') if k in g}
g = collections.defaultdict(list)
for v in el: g[len({m for d, m in fin[v] if d == first[v]['d']})].append(v)
out['day0_modes_finished'] = {str(k): dict(n=len(x), D1=ret(x, 1)) for k, x in sorted(g.items()) if k <= 3}
g = collections.defaultdict(list)
for v in el: g[first[v]['lay'] or 'khong_ro'].append(v)
out['layout_first'] = {k: dict(n=len(x), D1=ret(x, 1)) for k, x in g.items() if len(x) >= 100}
g = collections.defaultdict(list)
for v in el: g['co_tai_khoan_ngay_dau' if first[v]['d'] in authdays[v] else 'khach'].append(v)
out['auth_day0'] = {k: dict(n=len(x), D1=ret(x, 1)) for k, x in g.items()}
# người từng ≥1 ván nhưng ván đầu rất ít: tỷ lệ ngày 0 chỉ 1 ván
out['share_day0_le1_play'] = pct(sum(1 for v in el if n0(v) <= 1), len(el))
# S9 D1 'qua nửa đêm': first_input ngày kế tiếp cách ≥4h sau first_input cuối của ngày đầu (loại ván chơi tiếp xuyên 0h)
H4 = 4 * 3600 * 1000
anyhit = [v for v in el if first[v]['d'] + D(1) in days[v]]
strict = [v for v in anyhit if any(o - max(dayall[v][first[v]['d']]) >= H4 for o in dayall[v][first[v]['d'] + D(1)])]
out['d1_midnight_check'] = dict(eligible=len(el), D1_calendar=pct(len(anyhit), len(el)), D1_gap_ge_4h=pct(len(strict), len(el)), returners_calendar=len(anyhit), returners_gap_ge_4h=len(strict))
# S7 giờ quay lại
rh, h0 = collections.Counter(), collections.Counter()
for v in el:
    d1 = first[v]['d'] + D(1)
    if d1 in dayfirst[v]:
        rh[hour(dayfirst[v][d1]) // 3 * 3] += 1; h0[hour(first[v]['occ']) // 3 * 3] += 1
out['return_hour_vn_3h_bucket'] = dict(returners=sum(rh.values()), D1_return_start=dict(sorted(rh.items())), day0_start_of_same_visitors=dict(sorted(h0.items())))
# S8 khảo sát lý do quay lại
q = db.execute("select reason,count(*) from research_return_surveys where reason is not null and reason!='' group by reason order by 2 desc").fetchall()
out['return_survey'] = dict(reasons=dict(q), rows=db.execute('select count(*) from research_return_surveys').fetchone()[0],
                            seen=db.execute('select count(*) from research_return_surveys where seen is not null').fetchone()[0],
                            submitted=db.execute("select count(*) from research_return_surveys where reason is not null and reason!=''").fetchone()[0])
print(json.dumps(out, ensure_ascii=False, indent=1))

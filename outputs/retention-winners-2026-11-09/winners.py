"""Học từ nhóm giữ chân tốt: ván đầu, ngày đầu, ngày quay lại ↔ D1, R7, số ngày quay lại. Chỉ đọc snapshot, in số tổng hợp, không in ID.
Dùng: python3 -I winners.py /đường/dẫn/latest.sqlite [/đường/dẫn/qa-test-identities.txt] > winners.json

Định nghĩa (khớp retention-diagnosis-2026-11-06):
- Neo = ngày VN của first_input đầu tiên (từ 14/10, mốc schema engagement-v1). Đơn vị: visitor. Loại research_flags + visitor QA.
- D1 = có first_input đúng ngày neo+1 (cohort cách ≥2 ngày). R7 = có ngày hoạt động trong neo+1..neo+7 (cohort cách ≥8 ngày).
- Nhóm (cohort đủ 8 ngày): 'bo' = không quay lại ngày 1–7; 'mot_lan' = 1 ngày; 'trung_thanh' = ≥3 ngày khác nhau trong 1–7.
- Ván = mã play; gom start/finish/quit/result_view/result_action. Ván 'xong' = có finish.
- So sánh có kiểm soát: tỷ lệ chênh Mantel–Haenszel (MH OR) trong tầng (số ván xong ngày đầu × loại ngày vào bùng/thường).
- Mặc định chỉ trình duyệt thường (bỏ trình duyệt trong app vì người chơi quay lại bằng trình duyệt khác thì mất dấu)."""
import sqlite3, json, sys, collections, math, re, statistics
import datetime as dt
from pathlib import Path
VN = dt.timezone(dt.timedelta(hours=7)); D = dt.timedelta
day = lambda ms: dt.datetime.fromtimestamp(ms / 1000, VN).date()
ts = lambda *a: int(dt.datetime(*a, tzinfo=VN).timestamp() * 1000)
db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + '?mode=ro', uri=True)
M = json.loads(db.execute('select json from analytics_manifest').fetchone()[0]); snap = M['snapshotAt']; today = day(snap)
flags = {r[0] for r in db.execute('select identity from research_flags where is_test=1')}
if len(sys.argv) > 2 and Path(sys.argv[2]).exists():
    for line in Path(sys.argv[2]).read_text().splitlines():
        if 'visitors:' in line: flags |= set(re.findall(r'[0-9a-f]{16,}', line.split('visitors:')[1]))
START = ts(2026, 10, 14)
SPIKE = {dt.date(2026, 10, 14), dt.date(2026, 10, 28), dt.date(2026, 11, 3)}
pct = lambda a, n: None if not n else round(100 * a / n, 1)
J = lambda s: (json.loads(s) if s else {})

# ---------- visitor, ngày hoạt động
first, days = {}, collections.defaultdict(set)
for v, u, occ, data in db.execute("select visitor,user_id,occurred,data from research_events where type='first_input' order by occurred"):
    if not v or v in flags or (u and u in flags): continue
    days[v].add(day(occ))
    if v not in first:
        j = J(data); first[v] = dict(occ=occ, d=day(occ), ia=bool(j.get('inApp')) or j.get('browser') == 'other')
first = {v: f for v, f in first.items() if f['occ'] >= START}
# ---------- ván
P = {}  # play -> dict
def P_(v, p):
    if p not in P: P[p] = dict(v=v, p=p, occ=None, mode=None, fin=False, quit=None, rv={}, acts=[], st={})
    return P[p]
for v, p, t, occ, mode, data in db.execute("""select visitor,play,type,occurred,mode,data from research_events
        where type in ('start','finish','quit','result_view','result_action') and occurred>=? and play is not null and play!=''""", (START,)):
    if v not in first: continue
    x = P_(v, p); j = J(data)
    if t == 'start':
        if x['occ'] is None or occ < x['occ']:
            x.update(occ=occ, mode=mode, st=dict(entry=j.get('entry'), origin=j.get('origin'), tier=j.get('sprintTier'), passes=j.get('masteryPassesBefore'),
                                                 auth=j.get('auth'), dm=j.get('displayMode'), floor=j.get('floor')))
    elif t == 'finish':
        x['fin'] = True; x['fo'] = occ
        x['f'] = dict(ms=j.get('ms'), active=j.get('activeMs'), score=j.get('score'), correct=j.get('correct'), wrong=j.get('wrong') or 0, errors=j.get('errors') or 0,
                      maxCombo=j.get('maxCombo') or 0, breaks=j.get('breaks') or 0, floor=j.get('floor'), tier=j.get('sprintTier'), passes=j.get('masteryPassesBefore'),
                      firstInputMs=j.get('firstInputMs'))
        if x['mode'] is None: x['mode'] = mode
    elif t == 'quit':
        x['quit'] = j.get('reason'); x['qo'] = occ; x['qms'] = j.get('ms'); x['qcorrect'] = j.get('correct')
        if x['mode'] is None: x['mode'] = mode
    elif t == 'result_view':
        if not x['rv']: x['rv'] = dict(rs=j.get('recordStatus'), rb=j.get('recordBefore'), val=j.get('resultValue'), behind=j.get('behindPct'), roast=j.get('roastId'),
                                       goal=j.get('goalNear'), titleUp=j.get('titleUp'), won=j.get('resultWon'), copy=j.get('resultCopy'))
    elif t == 'result_action':
        x['acts'].append(j.get('action'))
plays = collections.defaultdict(list)
for x in P.values():
    if x['occ'] is None: x['occ'] = x.get('fo') or x.get('qo')
    if x['occ'] is None: continue
    x['d'] = day(x['occ']); plays[x['v']].append(x)
for v in plays: plays[v].sort(key=lambda x: x['occ'])
# ---------- tín hiệu phụ theo visitor-ngày
side = collections.defaultdict(lambda: collections.defaultdict(set))
for v, t, occ, data in db.execute("""select visitor,type,occurred,data from research_events where occurred>=? and type in
        ('screen_view','auth_flow','homescreen_flow','practice_flow','library_flow','share','versus_invite','room_create')""", (START,)):
    if v not in first: continue
    d = day(occ)
    if t == 'screen_view':
        s = J(data).get('screen')
        if s in ('leaderboard', 'practice', 'account', 'challenge'): side[v][d].add('screen_' + s)
        if J(data).get('auth') == 'account': side[v][d].add('account')
        if J(data).get('displayMode') == 'standalone': side[v][d].add('standalone')
    else: side[v][d].add(t)

def eligible(v, k): return (today - first[v]['d']).days >= k + 1
def ret_days(v): return {(d - first[v]['d']).days for d in days[v] if 1 <= (d - first[v]['d']).days <= 7}
def group(v):
    r = ret_days(v); return 'bo' if not r else 'mot_lan' if len(r) == 1 else 'hai_ngay' if len(r) == 2 else 'trung_thanh'

# ---------- đặc trưng ngày đầu
def feats(v, d):
    ps = [x for x in plays[v] if x['d'] == d]; fin = [x for x in ps if x['fin']]
    f = {}
    if not ps: return f, 0
    p1 = ps[0]; m1 = p1['mode'] or 'khong_ro'
    for m in ('sprint', 'blitz', 'zen', 'versus', 'group'): f[f'van_dau_{m}'] = m1 == m
    f['van_dau_xong'] = p1['fin']
    f['van_dau_bo_giua_chung_choi_lai'] = p1['quit'] == 'restart'
    f['van_dau_roi_ra_menu'] = p1['quit'] == 'navigation'
    if p1['fin']:
        rv = p1['rv']; b = rv.get('behind')
        f['van_dau_hon_nua_nguoi_choi'] = b is not None and b >= 50
        f['van_dau_top_20pct'] = b is not None and b >= 80
        f['van_dau_khong_loi'] = (p1['f']['wrong'] or 0) + (p1['f']['errors'] or 0) == 0
        f['van_dau_combo_ge10'] = (p1['f']['maxCombo'] or 0) >= 10
        f['van_dau_danh_hieu_cao'] = rv.get('roast') in ('valedictorian', 'prodigy')
        f['van_dau_bam_choi_lai'] = 'retry' in p1['acts']
        if m1 == 'sprint' and p1['f'].get('ms'): f['van_dau_nuoc_rut_duoi_45s'] = p1['f']['ms'] < 45000
    modes = {x['mode'] for x in fin}
    f['xong_ge2_che_do'] = len(modes) >= 2
    rs = [x['rv'].get('rs') for x in fin]
    f['pha_ky_luc_ge1'] = rs.count('improved') >= 1
    f['pha_ky_luc_ge3'] = rs.count('improved') >= 3
    f['len_danh_hieu'] = any(x['rv'].get('titleUp') or x['rv'].get('roast') == 'title_up' for x in fin)
    f['ket_qua_te_hon_ge1'] = any(x['rv'].get('roast') == 'worse' for x in fin)
    tiers = [x['st'].get('tier') for x in ps if x['mode'] == 'sprint' and x['st'].get('tier')]
    f['len_bac_nuoc_rut'] = bool(tiers) and max(tiers) > min(tiers)
    f['bam_choi_lai_ge1'] = any('retry' in x['acts'] for x in fin)
    f['choi_lai_ngay_sau_loi'] = sum(1 for x in ps if x['quit'] == 'restart') >= 1
    f['thang_1v1'] = any(x['mode'] == 'versus' and x['rv'].get('won') == 1 for x in fin)
    f['choi_1v1_hoac_nhom'] = any(x['mode'] in ('versus', 'group') for x in ps)
    s = side[v][d]
    f['xem_bang_xep_hang'] = 'screen_leaderboard' in s
    f['vao_luyen_tap'] = 'screen_practice' in s  # library_flow/practice_flow có thể bắn ở menu, không chắc là đã mở luyện
    f['co_tai_khoan'] = 'account' in s or any(x['st'].get('auth') == 'account' for x in ps)
    f['icon_man_hinh_chinh'] = 'standalone' in s
    f['chia_se_hoac_moi'] = bool(s & {'share', 'versus_invite', 'room_create'})
    # nhiều phiên trong ngày: khoảng nghỉ ≥30 phút giữa hai ván
    occs = [x['occ'] for x in ps]
    f['ge2_phien_trong_ngay'] = any(b - a >= 30 * 60000 for a, b in zip(occs, occs[1:]))
    # kết thúc ngày bằng ván tốt: ván xong cuối cùng là kỷ lục / không phải 'worse'
    if fin:
        last = fin[-1]['rv']
        f['van_cuoi_ngay_la_ky_luc'] = last.get('rs') in ('improved', 'first') and len(fin) > 1
        f['van_cuoi_ngay_te_hon'] = last.get('roast') == 'worse'
    act = sum((x['f'].get('active') or 0) for x in fin) / 60000
    f['choi_ge5_phut'] = act >= 5
    return f, len(fin)

def bucket(n): return '0' if n == 0 else '1' if n == 1 else '2-3' if n <= 3 else '4-9' if n <= 9 else '10+'
def mh(rows):
    """rows: list of (stratum, exposed bool, outcome bool). Trả MH OR + CI (Robins–Breslow–Greenland)."""
    S = collections.defaultdict(lambda: [0, 0, 0, 0])
    for s, e, y in rows: S[s][(0 if e else 2) + (0 if y else 1)] += 1
    R = Sx = P_ = Q = PR = PSQ = QS = 0
    for a, b, c, d_ in S.values():
        n = a + b + c + d_
        if n < 2 or (a + b) == 0 or (c + d_) == 0: continue
        r, s = a * d_ / n, b * c / n; p, q = (a + d_) / n, (b + c) / n
        R += r; Sx += s; PR += p * r; PSQ += p * s + q * r; QS += q * s
    if not R or not Sx: return None
    o = R / Sx; se = math.sqrt(PR / (2 * R * R) + PSQ / (2 * R * Sx) + QS / (2 * Sx * Sx))
    return dict(OR=round(o, 2), lo=round(o * math.exp(-1.96 * se), 2), hi=round(o * math.exp(1.96 * se), 2))

out = dict(snapshotVN=str(dt.datetime.fromtimestamp(snap / 1000, VN)), lastReceivedVN=str(dt.datetime.fromtimestamp(M.get('lastReceivedAt', snap) / 1000, VN)),
           excludedIdentities=len(flags), visitors_since_14_10=len(first), plays=len(P))
NORMAL = [v for v in first if not first[v]['ia']]
out['scope'] = dict(trinh_duyet_thuong=len(NORMAL), trong_app=len(first) - len(NORMAL))

# ---------- A. Nhóm giữ chân (đủ 8 ngày)
E7 = [v for v in NORMAL if eligible(v, 7)]
G = collections.defaultdict(list)
for v in E7: G[group(v)].append(v)
out['groups_R7'] = {k: dict(n=len(x), pct=pct(len(x), len(E7))) for k, x in G.items()}
out['groups_R7']['cohort'] = f'{min(first[v]["d"] for v in E7)}..{max(first[v]["d"] for v in E7)}'

# Chân dung ngày đầu theo nhóm (không kiểm soát) + trung vị
F0 = {v: feats(v, first[v]['d']) for v in NORMAL}
prof = {}
for k in ('bo', 'mot_lan', 'hai_ngay', 'trung_thanh'):
    vs = G.get(k, [])
    if not vs: continue
    keys = sorted({kk for v in vs for kk in F0[v][0]})
    prof[k] = dict(n=len(vs), van_xong_trung_vi=statistics.median(F0[v][1] for v in vs),
                   **{kk: pct(sum(1 for v in vs if F0[v][0].get(kk)), sum(1 for v in vs if kk in F0[v][0])) for kk in keys})
out['profile_day0_by_group'] = prof

# ---------- B. Từng đặc trưng ngày đầu → D1 và R7, có kiểm soát
def strat(v): return (bucket(F0[v][1]), 'bung' if first[v]['d'] in SPIKE else 'thuong')
E1 = [v for v in NORMAL if eligible(v, 1)]
keys = sorted({kk for v in E1 for kk in F0[v][0]})
lift = {}
for kk in keys:
    for name, E, y in (('D1', E1, lambda v: first[v]['d'] + D(1) in days[v]), ('R7', E7, lambda v: bool(ret_days(v)))):
        vs = [v for v in E if kk in F0[v][0]]
        yes = [v for v in vs if F0[v][0][kk]]; no = [v for v in vs if not F0[v][0][kk]]
        if len(yes) < 40 or len(no) < 40: continue
        lift.setdefault(kk, {})[name] = dict(co=dict(n=len(yes), pct=pct(sum(map(y, yes)), len(yes))), khong=dict(n=len(no), pct=pct(sum(map(y, no)), len(no))),
                                             MH=mh([(strat(v), F0[v][0][kk], y(v)) for v in vs]))
out['day0_feature_lift'] = dict(sorted(lift.items(), key=lambda kv: -((kv[1].get('D1') or {}).get('MH') or {}).get('OR', 0)))

# ---------- C. Ngày quay lại: trong người đã quay lại D1, ngày 1 làm gì → còn quay lại ngày 2–7
E8 = [v for v in E7 if first[v]['d'] + D(1) in days[v]]
F1 = {v: feats(v, first[v]['d'] + D(1)) for v in E8}
def later(v): return any(2 <= k <= 7 for k in ret_days(v))
c = {}
for kk in sorted({kk for v in E8 for kk in F1[v][0]}):
    vs = [v for v in E8 if kk in F1[v][0]]; yes = [v for v in vs if F1[v][0][kk]]; no = [v for v in vs if not F1[v][0][kk]]
    if len(yes) < 25 or len(no) < 25: continue
    c[kk] = dict(co=dict(n=len(yes), pct=pct(sum(map(later, yes)), len(yes))), khong=dict(n=len(no), pct=pct(sum(map(later, no)), len(no))),
                 MH=mh([(bucket(F1[v][1]), F1[v][0][kk], later(v)) for v in vs]))
out['return_day1_feature_lift'] = dict(n_D1_returners_8d=len(E8), base_return_again_pct=pct(sum(map(later, E8)), len(E8)),
                                       features=dict(sorted(c.items(), key=lambda kv: -((kv[1].get('MH') or {}).get('OR', 0)))))
# Ván đầu của ngày quay lại: làm gì trước tiên
rp = collections.Counter(); rpb = collections.Counter(); n_ret = 0
for v in E1:
    d1 = first[v]['d'] + D(1)
    ps = [x for x in plays[v] if x['d'] == d1]
    if not ps: continue
    n_ret += 1; p = ps[0]
    d0modes = {x['mode'] for x in plays[v] if x['d'] == first[v]['d']}
    rp['cung_che_do_ngay_dau' if p['mode'] in d0modes else 'che_do_moi'] += 1
    rp['mode_' + str(p['mode'])] += 1
    rp['vao_tu_' + str(p['st'].get('origin'))] += 1
    fin = [x for x in ps if x['fin']]
    if any(x['rv'].get('rs') == 'improved' for x in fin): rpb['pha_ky_luc_trong_ngay_quay_lai'] += 1
    if fin and fin[0]['rv'].get('rs') == 'improved': rpb['van_xong_dau_tien_la_ky_luc'] += 1
out['return_day1_first_play'] = dict(n=n_ret, **{k: pct(x, n_ret) for k, x in rp.most_common()}, **{k: pct(x, n_ret) for k, x in rpb.items()})

# ---------- D. Kỷ lục theo thời gian: người trung thành có tiến bộ đều không (Nước Rút, ms, ván xong)
prog = {}
for k in ('mot_lan', 'hai_ngay', 'trung_thanh'):
    imp = []
    for v in G.get(k, []):
        s = sorted((x['occ'], x['f']['ms']) for x in plays[v] if x['mode'] == 'sprint' and x['fin'] and x['f'].get('ms'))
        if len(s) >= 5:
            b0 = min(m for _, m in s[:3]); b1 = min(m for _, m in s)
            imp.append(100 * (b0 - b1) / b0)
    if imp: prog[k] = dict(n=len(imp), cai_thien_ky_luc_trung_vi_pct=round(statistics.median(imp), 1))
out['sprint_pb_improvement'] = prog

# ---------- E. Nhịp chơi: khoảng giữa các ván, tỷ lệ kỷ lục mỗi ván, theo nhóm
rh = {}
for k in ('bo', 'mot_lan', 'trung_thanh'):
    rates, gaps = [], []
    for v in G.get(k, []):
        fin = [x for x in plays[v] if x['d'] == first[v]['d'] and x['fin']]
        if len(fin) >= 3:
            rates.append(sum(1 for x in fin if x['rv'].get('rs') == 'improved') / len(fin))
            gaps += [(b['occ'] - (a.get('fo') or a['occ'])) / 1000 for a, b in zip(fin, fin[1:]) if b['occ'] > (a.get('fo') or a['occ'])]
    if rates: rh[k] = dict(n=len(rates), ty_le_van_pha_ky_luc_trung_binh=round(100 * statistics.mean(rates), 1),
                            giay_giua_hai_van_trung_vi=round(statistics.median(gaps), 1) if gaps else None)
out['day0_rhythm_ge3_finished'] = rh

# ---------- F. Chuỗi 3 ván đầu (chế độ) phổ biến theo nhóm
seq = collections.defaultdict(collections.Counter)
ab = {'sprint': 'NR', 'blitz': 'CN', 'zen': 'LT', 'versus': '1v1', 'group': 'Nhom'}
for k in ('bo', 'trung_thanh'):
    for v in G.get(k, []):
        s = [ab.get(x['mode'], '?') for x in plays[v] if x['d'] == first[v]['d']][:3]
        seq[k]['>'.join(s) or '(none)'] += 1
out['first3_mode_seq'] = {k: [(s, pct(n, len(G[k]))) for s, n in c_.most_common(8)] for k, c_ in seq.items()}
print(json.dumps(out, ensure_ascii=False, indent=1, default=str))

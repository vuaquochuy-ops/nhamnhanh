"""Điều tra khoảnh khắc ván đầu tiên ↔ chơi lại và quay lại D1. Chỉ đọc snapshot SQLite, in số tổng hợp, không in ID.
Dùng: python3 -I analyze.py /đường/dẫn/tuyệt/đối/latest.sqlite [normal] > results.json   (thêm 'normal' để bỏ visitor vào bằng trình duyệt trong app, vì D1 của họ mất dấu danh tính)
Ván đầu = `start` đầu tiên của visitor (từ 14/10, mốc schema engagement-v1). Cohort neo = ngày VN của ván đầu.
D1 = có first_input đúng ngày VN kế tiếp (cohort cách ≥2 ngày). Chơi lại 30' = visitor có `start` mới trong 30 phút sau khi ván đầu kết thúc.
Đặc trưng lấy từ sự kiện kết thúc của ván (finish, hoặc quit, hoặc heartbeat cuối nếu đóng tab)."""
import sqlite3, json, sys, collections, math, statistics
import datetime as dt
from pathlib import Path
VN = dt.timezone(dt.timedelta(hours=7)); D = dt.timedelta
day = lambda ms: dt.datetime.fromtimestamp(ms / 1000, VN).date()
db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + '?mode=ro', uri=True)
M = json.loads(db.execute('select json from analytics_manifest').fetchone()[0]); snap = M['snapshotAt']; today = day(snap)
flags = {r[0] for r in db.execute('select identity from research_flags where is_test=1')}
START = int(dt.datetime(2026, 10, 14, tzinfo=VN).timestamp() * 1000)
SPIKE = {dt.date(2026, 10, 14), dt.date(2026, 10, 28), dt.date(2026, 11, 3)}

starts = collections.defaultdict(list); dev = {}
for v, u, play, mode, occ, d in db.execute("select visitor,user_id,play,mode,occurred,device from research_events where type='start' and visitor is not null and play is not null order by occurred"):
    if v in flags or (u and u in flags): continue
    starts[v].append((occ, play, mode)); dev.setdefault(v, d)
days = collections.defaultdict(set)
for v, occ in db.execute("select visitor,occurred from research_events where type='first_input'"):
    if v in starts: days[v].add(day(occ))
V = {v: s for v, s in starts.items() if s[0][0] >= START}
fp = {s[0][1]: v for v, s in V.items()}
E = collections.defaultdict(dict)
for play, t, occ, data in db.execute("select play,type,occurred,data from research_events where type in ('start','first_input','first_submit','finish','quit','heartbeat','result_view','result_action','combo_reach','page_exit') and play is not null"):
    if play not in fp: continue
    e = E[play]
    if t == 'heartbeat': e['hb'] = (occ, data)
    elif t == 'result_action': e.setdefault('act', []).append((occ, data))
    elif t == 'combo_reach': e['cr'] = e.get('cr', 0) + 1
    elif t not in e: e[t] = (occ, data)
J = lambda s: json.loads(s) if s else {}

rows = []
for v, s in V.items():
    occ0, play, mode = s[0]; e = E[play]; d0 = day(occ0)
    T, kind = (e['finish'], 'finish') if 'finish' in e else (e['quit'], 'quit') if 'quit' in e else (e['page_exit'], 'exit') if 'page_exit' in e else (e['hb'], 'none') if 'hb' in e else (None, 'none')
    td = J(T[1]) if T else {}
    end = T[0] if T else occ0
    nxt = next((x for x in s[1:] if x[0] > end), None)
    r = dict(v=v, mode=mode, kind=kind, d0=d0, spike=d0 in SPIKE, mobile=dev.get(v) == 'mobile',
             elig1=(today - d0).days >= 2, d1=(d0 + D(1)) in days[v], replay=bool(nxt and nxt[0] - end <= 30 * 60000),
             next_same=bool(nxt and nxt[2] == mode), has_input='first_input' in e, has_submit='first_submit' in e,
             has_result='result_view' in e, inapp=(lambda sd: bool(sd.get('inApp')) or sd.get('browser') == 'other')(J(e['start'][1]) if 'start' in e else td), schema=td.get('schema') == 'engagement-v1',
             reason=td.get('reason') if kind == 'quit' else None)
    for k in ('ms', 'activeMs', 'score', 'correct', 'wrong', 'errors', 'skipped', 'penalty', 'maxCombo', 'breaks', 'maxLostCombo', 'firstErrorAt', 'answeredAfterError', 'firstInputMs', 'firstSubmitMs', 'acceptedInputs', 'questionNo', 'resultValue'):
        r[k] = td.get(k)
    if 'result_view' in e:
        rv = J(e['result_view'][1])
        for k in ('roastId', 'recordStatus', 'goalNear', 'positionKind', 'behindPct', 'abovePct', 'shareUp', 'titleUp', 'insightMs', 'fieldTotal'): r['rv_' + k] = rv.get(k)
    acts = [J(x[1]).get('action') for x in sorted(e.get('act', []))]
    r['act1'] = acts[0] if acts else None
    r['combo_reach_n'] = e.get('cr', 0)
    rows.append(r)

pct = lambda a, n: None if not n else round(100 * a / n, 1)
def wilson(a, n):
    if not n: return None
    z = 1.96; p = a / n; den = 1 + z * z / n; c = p + z * z / (2 * n); h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return [round(100 * (c - h) / den, 1), round(100 * (c + h) / den, 1)]
def rate(rs, key):
    el = [r for r in rs if (r['elig1'] if key == 'd1' else True)]
    a = sum(1 for r in el if r[key]); return dict(n=len(el), pct=pct(a, len(el)), ci=wilson(a, len(el)))
def both(rs): return dict(D1=rate(rs, 'd1'), replay30=rate(rs, 'replay'))
def table(rs, keyf, order=None, min_n=60):
    g = collections.defaultdict(list)
    for r in rs:
        k = keyf(r)
        if k is not None: g[k].append(r)
    keys = order or sorted(g, key=lambda k: -len(g[k]))
    return {str(k): both(g[k]) for k in keys if k in g and len(g[k]) >= min_n}
def binf(cuts, labels):
    def f(x):
        if x is None: return None
        for c, l in zip(cuts, labels):
            if x < c: return l
        return labels[-1]
    return f

NORMAL = len(sys.argv) > 2 and sys.argv[2] == 'normal'
if NORMAL: rows = [r for r in rows if not r['inapp']]
out = dict(scope='chi_trinh_duyet_thuong' if NORMAL else 'tat_ca', snapshotVN=str(dt.datetime.fromtimestamp(snap / 1000, VN)), flagsExcluded=len(flags), first_plays=len(rows),
           note='Ván đầu = start đầu tiên từ 14/10; D1 neo ngày VN của ván đầu; mẫu số D1 là cohort cách ≥2 ngày')
out['overall'] = both(rows)
out['by_mode'] = table(rows, lambda r: r['mode'], min_n=100)
out['by_outcome'] = table(rows, lambda r: r['kind'])
# phễu bước trong ván đầu
def funnel(rs):
    n = len(rs); f = lambda c: pct(sum(1 for r in rs if c(r)), n)
    return dict(n=n, first_input=f(lambda r: r['has_input']), first_submit=f(lambda r: r['has_submit']), ge5_correct=f(lambda r: (r['correct'] or 0) >= 5),
                finish=f(lambda r: r['kind'] == 'finish'), quit=f(lambda r: r['kind'] == 'quit'), no_terminal=f(lambda r: r['kind'] == 'none'),
                result_view=f(lambda r: r['has_result']), replay30=f(lambda r: r['replay']))
out['funnel'] = {m: funnel([r for r in rows if r['mode'] == m]) for m in ('sprint', 'blitz', 'zen')}
# giải phẫu quit
for m in ('sprint', 'blitz'):
    q = [r for r in rows if r['mode'] == m and r['kind'] == 'quit']
    out.setdefault('quit_anatomy', {})[m] = dict(
        reasons=table(q, lambda r: r['reason'] or 'khong_ro', min_n=30),
        correct_at_quit=table(q, lambda r: binf([1, 5, 10, 15], ['0', '1-4', '5-9', '10-14', '15+'])(r['correct'] or 0), order=['0', '1-4', '5-9', '10-14', '15+'], min_n=30),
        had_error=table(q, lambda r: 'co_loi' if (r['errors'] or 0) > 0 else 'chua_loi', min_n=30))
# thời gian chạm đầu
for m in ('sprint', 'blitz'):
    rs = [r for r in rows if r['mode'] == m and r['firstInputMs'] is not None]
    out.setdefault('time_to_first_input', {})[m] = dict(n=len(rs), median_ms=statistics.median([r['firstInputMs'] for r in rs]) if rs else None,
        bins=table(rs, lambda r: binf([2000, 5000, 10000], ['<2s', '2-5s', '5-10s', '>=10s'])(r['firstInputMs']), order=['<2s', '2-5s', '5-10s', '>=10s'], min_n=40))
# các đặc trưng trong ván (chỉ ván có schema đầy đủ và có kết thúc)
def feat(mode, fin_only=True):
    return [r for r in rows if r['mode'] == mode and r['schema'] and r['maxCombo'] is not None and (r['kind'] == 'finish' or not fin_only)]
for m in ('sprint', 'blitz'):
    rs = feat(m); R = {}
    R['n_finished_with_schema'] = len(rs)
    R['maxCombo'] = table(rs, lambda r: binf([5, 10, 15, 20], ['0-4', '5-9', '10-14', '15-19', '20+'])(r['maxCombo']), order=['0-4', '5-9', '10-14', '15-19', '20+'])
    R['errors'] = table(rs, lambda r: binf([1, 2, 3, 5], ['0', '1', '2', '3-4', '5+'])(r['errors'] or 0), order=['0', '1', '2', '3-4', '5+'])
    ew = [r for r in rs if (r['errors'] or 0) > 0 and r['ms']]
    R['first_error_position'] = table(rs, lambda r: 'khong_loi' if not r['errors'] else binf([.25, .5, .75], ['dau(<25%)', 'giua1(25-50%)', 'giua2(50-75%)', 'cuoi(>=75%)'])((r['firstErrorAt'] or 0) / r['ms']) if r['ms'] and r['firstErrorAt'] is not None else None,
                                      order=['khong_loi', 'dau(<25%)', 'giua1(25-50%)', 'giua2(50-75%)', 'cuoi(>=75%)'])
    R['recovered_after_error'] = table(ew, lambda r: 'tra_loi_tiep_trong_10s' if r['answeredAfterError'] else 'khong_tra_loi_tiep', min_n=30)
    R['lost_combo_when_error'] = table(ew, lambda r: binf([1, 5, 10], ['0', '1-4', '5-9', '10+'])(r['maxLostCombo'] or 0), order=['0', '1-4', '5-9', '10+'], min_n=30)
    R['reached_combo5_with_zero_errors'] = table(rs, lambda r: 'sach_loi' if not r['errors'] else 'co_loi', min_n=30)
    if m == 'sprint':
        R['time_s_vs_mastery_tiers'] = table(rs, lambda r: binf([45000, 55000, 65000, 80000], ['<45s(dat bac1)', '45-55s', '55-65s', '65-80s', '80s+'])(r['resultValue']) if r['resultValue'] else None,
                                             order=['<45s(dat bac1)', '45-55s', '55-65s', '65-80s', '80s+'])
    else:
        R['score'] = table(rs, lambda r: binf([800, 1300, 1800, 2400], ['<800', '800-1299', '1300-1799', '1800-2399', '2400+'])(r['score']) if r['score'] is not None else None,
                           order=['<800', '800-1299', '1300-1799', '1800-2399', '2400+'])
        R['correct'] = table(rs, lambda r: binf([10, 18, 26, 34], ['<10', '10-17', '18-25', '26-33', '34+'])(r['correct'] or 0), order=['<10', '10-17', '18-25', '26-33', '34+'])
    R['first_input_ms'] = table([r for r in rs if r['firstInputMs'] is not None], lambda r: binf([2000, 5000, 10000], ['<2s', '2-5s', '5-10s', '>=10s'])(r['firstInputMs']), order=['<2s', '2-5s', '5-10s', '>=10s'])
    out.setdefault('in_game_finished', {})[m] = R
# màn kết quả
for m in ('sprint', 'blitz'):
    rs = [r for r in rows if r['mode'] == m and r['kind'] == 'finish' and r['has_result']]
    out.setdefault('result_screen', {})[m] = dict(n=len(rs),
        roast=table(rs, lambda r: r.get('rv_roastId'), min_n=80), record=table(rs, lambda r: r.get('rv_recordStatus'), min_n=60),
        goal_near=table(rs, lambda r: r.get('rv_goalNear'), min_n=60), position=table(rs, lambda r: r.get('rv_positionKind'), min_n=60),
        beats_pct=table(rs, lambda r: binf([20, 40, 60, 80], ['<20%', '20-39%', '40-59%', '60-79%', '80%+'])(r.get('rv_abovePct')) if r.get('rv_abovePct') is not None else None, order=['<20%', '20-39%', '40-59%', '60-79%', '80%+'], min_n=60),
        first_action=table(rs, lambda r: r['act1'] or 'khong_bam', min_n=60))

# A. Người không hoàn thành: dừng ở đâu (tiến độ cuối quan sát được)
for m in ('sprint', 'blitz'):
    nf = [r for r in rows if r['mode'] == m and r['kind'] != 'finish']
    sub = [r for r in nf if r['schema']]
    out.setdefault('nonfinishers', {})[m] = dict(
        n=len(nf), with_snapshot=len(sub),
        by_kind=table(nf, lambda r: r['kind'] + ('_co_nhap' if r['has_input'] else '_chua_nhap')),
        correct_at_last_seen=table(sub, lambda r: binf([1, 3, 6, 10, 15], ['0', '1-2', '3-5', '6-9', '10-14', '15+'])(r['correct'] or 0), order=['0', '1-2', '3-5', '6-9', '10-14', '15+'], min_n=40),
        seconds_at_last_seen=table([r for r in sub if r['activeMs'] is not None], lambda r: binf([10000, 20000, 30000, 45000], ['<10s', '10-19s', '20-29s', '30-44s', '45s+'])(r['activeMs']), order=['<10s', '10-19s', '20-29s', '30-44s', '45s+'], min_n=40),
        had_error_before_leaving=table(sub, lambda r: 'co_loi' if (r['errors'] or 0) > 0 else 'chua_loi', min_n=40))
# B. Kết cục theo chế độ
for m in ('sprint', 'blitz'):
    out.setdefault('outcome_by_mode', {})[m] = table([r for r in rows if r['mode'] == m], lambda r: r['kind'] + ('' if r['has_input'] or r['kind'] == 'finish' else '_chua_nhap'))
# C. Phơi nhiễm phần thưởng combo (mọi ván đầu có ít nhất một câu đã nộp)
for m in ('sprint', 'blitz'):
    sub = [r for r in rows if r['mode'] == m and r['schema'] and r['has_submit'] and r['maxCombo'] is not None]
    out.setdefault('combo_exposure_all_first_plays_with_submit', {})[m] = dict(n=len(sub),
        reach_share={str(c): pct(sum(1 for r in sub if r['maxCombo'] >= c), len(sub)) for c in (5, 10, 15, 20, 30)},
        max_combo=table(sub, lambda r: binf([1, 3, 5, 10, 15, 20], ['0', '1-2', '3-4', '5-9', '10-14', '15-19', '20+'])(r['maxCombo']), order=['0', '1-2', '3-4', '5-9', '10-14', '15-19', '20+'], min_n=40),
        correct_at_exit_or_finish=table(sub, lambda r: binf([1, 5, 10, 15, 20], ['0', '1-4', '5-9', '10-14', '15-19', '20+'])(r['correct'] or 0), order=['0', '1-4', '5-9', '10-14', '15-19', '20+'], min_n=40),
        errors_so_far=table(sub, lambda r: binf([1, 2, 3, 5], ['0', '1', '2', '3-4', '5+'])(r['errors'] or 0), order=['0', '1', '2', '3-4', '5+'], min_n=40),
        active_seconds=table([r for r in sub if r['activeMs'] is not None], lambda r: binf([20000, 40000, 60000, 90000], ['<20s', '20-39s', '40-59s', '60-89s', '90s+'])(r['activeMs']), order=['<20s', '20-39s', '40-59s', '60-89s', '90s+'], min_n=40))

# D. Kênh/thiết bị: tách tác động của trình duyệt trong app và chế độ
for m in ('sprint', 'blitz'):
    rs = [r for r in rows if r['mode'] == m]
    out.setdefault('channel_control', {})[m] = dict(
        by_inapp=table(rs, lambda r: 'in_app_hoac_khac' if r['inapp'] else 'trinh_duyet_thuong', min_n=40),
        no_input_share={k: pct(sum(1 for r in rs if r['inapp'] == k and not r['has_input']), sum(1 for r in rs if r['inapp'] == k)) for k in (True, False)},
        finish_share={k: pct(sum(1 for r in rs if r['inapp'] == k and r['kind'] == 'finish'), sum(1 for r in rs if r['inapp'] == k)) for k in (True, False)},
        by_device=table(rs, lambda r: 'mobile' if r['mobile'] else 'desktop', min_n=40))
nm = [r for r in rows if not r['inapp']]
out['mode_within_normal_browser'] = table(nm, lambda r: r['mode'], min_n=100)
out['mode_share_by_channel'] = {k: {m: pct(sum(1 for r in rows if r['inapp'] == k and r['mode'] == m), sum(1 for r in rows if r['inapp'] == k)) for m in ('sprint', 'blitz', 'zen', 'versus', 'group')} for k in (True, False)}
out['mode_within_normal_browser_non_spike_days'] = table([r for r in nm if not r['spike']], lambda r: r['mode'], min_n=60)

# E. Trình duyệt trong app: trước và sau bản chuyển Safari/Chrome (phát hành 03/11 16:12; bỏ ngày 03/11 vì đang chuyển)
ia = [r for r in rows if r['inapp'] and r['mode'] == 'sprint']
def summ(rs): n = len(rs); return dict(n=n, no_input=pct(sum(1 for r in rs if not r['has_input']), n), finish=pct(sum(1 for r in rs if r['kind'] == 'finish'), n), **both(rs))
out['inapp_before_after'] = dict(truoc_03_11={'n_days': '14-30/10 + 31/10-02/11', **summ([r for r in ia if r['d0'] < dt.date(2026, 11, 3)])}, sau_03_11={**summ([r for r in ia if r['d0'] > dt.date(2026, 11, 3)])},
    normal_truoc=summ([r for r in rows if not r['inapp'] and r['mode'] == 'sprint' and r['d0'] < dt.date(2026, 11, 3)]), normal_sau=summ([r for r in rows if not r['inapp'] and r['mode'] == 'sprint' and r['d0'] > dt.date(2026, 11, 3)]))
# AUC từng đặc trưng
def auc(xs, ys):
    pr = sorted(zip(xs, ys)); n = len(pr); rk = [0.0] * n; i = 0
    while i < n:
        j = i
        while j + 1 < n and pr[j + 1][0] == pr[i][0]: j += 1
        for k in range(i, j + 1): rk[k] = (i + j) / 2 + 1
        i = j + 1
    n1 = sum(y for _, y in pr); n0 = n - n1
    return None if not n1 or not n0 else round((sum(r for r, (_, y) in zip(rk, pr) if y) - n1 * (n1 + 1) / 2) / (n1 * n0), 3)
NUM = ['correct', 'errors', 'maxCombo', 'breaks', 'maxLostCombo', 'answeredAfterError', 'firstInputMs', 'firstSubmitMs', 'activeMs', 'score', 'resultValue', 'acceptedInputs']
def firstErrRel(r): return (r['firstErrorAt'] / r['ms']) if r['firstErrorAt'] is not None and r['ms'] else 1.0
out['auc'] = {}
for m in ('sprint', 'blitz'):
    rs = feat(m)
    for tgt in ('d1', 'replay'):
        el = [r for r in rs if (r['elig1'] or tgt == 'replay')]
        res = {}
        for k in NUM + ['firstErrRel']:
            xs, ys = [], []
            for r in el:
                x = firstErrRel(r) if k == 'firstErrRel' else r[k]
                if x is None: continue
                xs.append(x); ys.append(1 if r[tgt] else 0)
            if len(xs) >= 200: res[k] = dict(auc=auc(xs, ys), n=len(xs))
        out['auc'][f'{m}_{tgt}'] = dict(sorted(res.items(), key=lambda kv: -abs((kv[1]['auc'] or .5) - .5)))
# hồi quy logistic thăm dò
def solve(A, b):
    n = len(A); M_ = [row[:] + [b[i]] for i, row in enumerate(A)]
    for i in range(n):
        p = max(range(i, n), key=lambda r: abs(M_[r][i])); M_[i], M_[p] = M_[p], M_[i]
        for r in range(n):
            if r != i:
                f = M_[r][i] / M_[i][i]
                for c in range(i, n + 1): M_[r][c] -= f * M_[i][c]
    return [M_[i][n] / M_[i][i] for i in range(n)]
def inv(A):
    n = len(A); cols = [solve(A, [1.0 if i == j else 0.0 for i in range(n)]) for j in range(n)]
    return [[cols[j][i] for j in range(n)] for i in range(n)]
def logit(X, y, names, l2=1.0):
    mu = [statistics.mean(c) for c in zip(*X)]; sd = [statistics.pstdev(c) or 1 for c in zip(*X)]
    Z = [[1.0] + [(x - m) / s for x, m, s in zip(row, mu, sd)] for row in X]; k = len(Z[0]); b = [0.0] * k
    for _ in range(30):
        g = [0.0] * k; H = [[0.0] * k for _ in range(k)]
        for row, yy in zip(Z, y):
            z = sum(bi * xi for bi, xi in zip(b, row)); p = 1 / (1 + math.exp(-max(-30, min(30, z)))); w = p * (1 - p)
            for i in range(k):
                g[i] += (yy - p) * row[i]
                for j in range(k): H[i][j] += w * row[i] * row[j]
        for i in range(1, k): g[i] -= l2 * b[i]; H[i][i] += l2
        dlt = solve(H, g); b = [bi + di for bi, di in zip(b, dlt)]
        if max(abs(d) for d in dlt) < 1e-7: break
    se = [math.sqrt(max(inv(H)[i][i], 0)) for i in range(k)]
    return {n_: dict(OR_per_SD=round(math.exp(b[i + 1]), 2), ci=[round(math.exp(b[i + 1] - 1.96 * se[i + 1]), 2), round(math.exp(b[i + 1] + 1.96 * se[i + 1]), 2)]) for i, n_ in enumerate(names)}
out['logit'] = {}
for m, cols in (('sprint', ['resultValue', 'errors', 'maxCombo', 'firstInputMs']), ('blitz', ['correct', 'errors', 'maxCombo', 'firstInputMs'])):
    rs = [r for r in feat(m) if all(r[c] is not None for c in cols)]
    for tgt in ('d1', 'replay'):
        el = [r for r in rs if (r['elig1'] or tgt == 'replay')]
        if len(el) < 500: continue
        X = [[float(r[c]) for c in cols] + [float(r['mobile']), float(r['spike']), float(r['inapp'])] for r in el]
        out['logit'][f'{m}_{tgt}'] = dict(n=len(el), events=sum(1 for r in el if r[tgt]), coef=logit(X, [1 if r[tgt] else 0 for r in el], cols + ['mobile', 'spike_day', 'in_app_browser']))
# kiểm tra độc lập: AUC theo nhóm ngày/thiết bị cho đặc trưng chính
out['auc_robust'] = {}
for m in ('sprint', 'blitz'):
    rs = feat(m)
    for name, sel in (('spike_days', lambda r: r['spike']), ('other_days', lambda r: not r['spike']), ('mobile', lambda r: r['mobile']), ('desktop', lambda r: not r['mobile'])):
        sub = [r for r in rs if sel(r) and r['elig1']]
        res = {}
        for k in ('correct', 'errors', 'maxCombo', 'resultValue', 'firstInputMs'):
            xs = [r[k] for r in sub if r[k] is not None]; ys = [1 if r['d1'] else 0 for r in sub if r[k] is not None]
            if len(xs) >= 200: res[k] = dict(auc=auc(xs, ys), n=len(xs))
        out['auc_robust'][f'{m}_{name}'] = res
print(json.dumps(out, ensure_ascii=False, indent=1))

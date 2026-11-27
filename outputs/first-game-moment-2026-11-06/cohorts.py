"""Cohort chuỗi đúng / combo / mở đầu ván đầu ↔ chơi lại, D1, R7. Dùng dữ liệu TỪNG CÂU (trường `questions`) gom từ MỌI sự kiện của ván
(first_submit, combo_reach, heartbeat, finish, quit, page_exit đều có thể mang một phần danh sách câu; mỗi lần gửi rút tối đa 40 câu).
Dùng: python3 -I cohorts.py /đường/dẫn/tuyệt/đối/latest.sqlite > cohorts.json
Phạm vi: ván đầu (start đầu tiên từ 14/10), trình duyệt thường (bỏ trình duyệt trong app/khác), ván tái dựng đủ câu 1..N."""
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
PLAYSET = {}
for v, s in V.items():
    d0_ = day(s[0][0])
    for x in s[:15]:
        if day(x[0]) == d0_: PLAYSET[x[1]] = v
J = lambda s: json.loads(s) if s else {}
Q = collections.defaultdict(dict); META = {}; TERM = {}
for play, typ, occ, data in db.execute("select play,type,occurred,data from research_events where play is not null and (data like '%\"questions\":%' or type in ('start','finish','quit','page_exit'))"):
    if play not in PLAYSET: continue
    j = J(data)
    for q in j.get('questions') or []: Q[play].setdefault(q['n'], q)
    if typ == 'start': META[play] = j
    if typ in ('finish', 'quit', 'page_exit'): TERM.setdefault(play, {})[typ] = j
rows = []; cov = collections.Counter()
for v, s in V.items():
    occ0, play, mode = s[0]; m0 = META.get(play, {})
    inapp = bool(m0.get('inApp')) or m0.get('browser') == 'other'
    if inapp or mode not in ('sprint', 'blitz'): continue
    t = TERM.get(play, {}); term = t.get('finish') or t.get('quit') or t.get('page_exit') or {}
    qs = Q.get(play, {}); qn = term.get('questionNo') or (max(qs) if qs else 0)
    full = bool(qs) and qn >= 1 and set(qs) >= set(range(1, qn + 1))
    cov[(mode, 'co_cau_hoi' if qs else 'khong_cau_hoi')] += 1
    if not qs: continue
    cov[(mode, 'tai_dung_du' if full else 'thieu_cau')] += 1
    if not full: continue
    seq = [qs[n] for n in range(1, qn + 1)]
    d0 = day(occ0); end = occ0
    nxt = next((x for x in s[1:] if x[0] > occ0 + 1000), None)
    out = 'finish' if 'finish' in t else 'quit' if 'quit' in t else 'exit'
    rows.append(dict(v=v, mode=mode, seq=seq, kind=out, d0=d0, spike=d0 in SPIKE, mobile=dev.get(v) == 'mobile'))
# kết cục
for r in rows:
    v = r['v']; s = V[v]; d0 = r['d0']; age = (today - d0).days
    r['d1'] = (d0 + D(1)) in days[v]; r['e1'] = age >= 2
    r['r7'] = any((d0 + D(k)) in days[v] for k in range(1, 8)); r['e7'] = age >= 8
    r['multi'] = sum(1 for x in s if day(x[0]) == d0) >= 3
    fin_t = None
    r['replay'] = False
# replay 30': cần giờ kết thúc → dùng start kế tiếp so với start đầu + tổng ms câu
for r in rows:
    s = V[r['v']]; end = s[0][0] + sum(q['ms'] for q in r['seq']) + 5000
    nxt = next((x for x in s[1:] if x[0] > s[0][0] + 1000), None)
    r['replay'] = bool(nxt and nxt[0] - end <= 30 * 60000)
# đặc trưng chuỗi
def feats(r):
    seq = r['seq']; o = [q['outcome'] == 'correct' for q in seq]; ms = [q['ms'] for q in seq]; n = len(o)
    cur = best = 0; streaks = []; cum = 0; t5 = t10 = None; breaks5 = breaks8 = 0; rec = []; first10 = 0; cur10 = 0
    for i, ok in enumerate(o):
        cum += ms[i]
        if ok:
            cur += 1; best = max(best, cur)
            if cur == 5 and t5 is None: t5 = (i + 1, cum)
            if cur == 10 and t10 is None: t10 = (i + 1, cum)
            if i < 10: cur10 = cur10 + 1; first10 = max(first10, cur10)
        else:
            if cur >= 5: breaks5 += 1
            if cur >= 8:
                breaks8 += 1; nxt3 = o[i + 1:i + 4]; rec.append((len(nxt3) >= 3, sum(nxt3)))
            streaks.append(cur); cur = 0
            if i < 10: cur10 = 0
    streaks.append(cur)
    r.update(n=n, correct=sum(o), errors=n - sum(o), maxstreak=best, first10=first10, c5=sum(o[:5]), q1=o[0], t5=t5, t10=t10, breaks5=breaks5, breaks8=breaks8,
             alive_end=(cur >= 8), rec_ok=(None if not rec else all(x[0] and x[1] >= 2 for x in rec)),
             med_ms10=statistics.median(ms[:10]) if n >= 10 else None, acc=sum(o) / n, mean_d5=statistics.mean([q.get('d') or 0 for q in seq[:5]]) if n >= 5 else None,
             streak_ge5=sum(1 for s_ in streaks if s_ >= 5), streak_ge10=sum(1 for s_ in streaks if s_ >= 10))
for r in rows: feats(r)
pct = lambda a, n: None if not n else round(100 * a / n, 1)
def wilson(a, n):
    if not n: return None
    z = 1.96; p = a / n; den = 1 + z * z / n; c = p + z * z / (2 * n); h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [round(100 * (c - h) / den, 1), round(100 * (c + h) / den, 1)]
def rates(rs):
    o = {}
    for k, e in (('replay30', None), ('D1', 'e1'), ('R7', 'e7'), ('>=3_van_ngay_dau', None)):
        key = {'replay30': 'replay', 'D1': 'd1', 'R7': 'r7', '>=3_van_ngay_dau': 'multi'}[k]
        el = [r for r in rs if (r[e] if e else True)]; a = sum(1 for r in el if r[key]); o[k] = dict(n=len(el), pct=pct(a, len(el)), ci=wilson(a, len(el)))
    return o
def table(rs, keyf, order, min_n=40):
    g = collections.defaultdict(list)
    for r in rs:
        k = keyf(r)
        if k is not None: g[k].append(r)
    return {k: rates(g[k]) for k in order if len(g.get(k, [])) >= min_n}
def bn(x, cuts, labels):
    for c, l in zip(cuts, labels):
        if x < c: return l
    return labels[-1]
out = dict(snapshotVN=str(dt.datetime.fromtimestamp(snap / 1000, VN)), note='Ván đầu, trình duyệt thường, đủ câu 1..N. replay30 = ván mới trong 30 phút (gồm khởi động lại). R7 = có first_input ở bất kỳ ngày 1–7 (cohort cách ≥8 ngày).',
           coverage={f'{m}:{k}': c for (m, k), c in sorted(cov.items())})
for mode in ('sprint', 'blitz'):
    base = [r for r in rows if r['mode'] == mode and r['n'] >= 10]
    R = dict(n_plays=len(base), overall=rates(base))
    R['A_chuoi_dung_dai_nhat_trong_10_cau_dau'] = table(base, lambda r: bn(r['first10'], [3, 5, 7, 10], ['<=2', '3-4', '5-6', '7-9', '10/10']), ['<=2', '3-4', '5-6', '7-9', '10/10'])
    R['B_so_cau_dung_trong_5_cau_dau'] = table(base, lambda r: bn(r['c5'], [3, 4, 5], ['<=2', '3', '4', '5/5']), ['<=2', '3', '4', '5/5'])
    R['C_cau_dau_tien'] = table(base, lambda r: 'dung' if r['q1'] else 'sai_bo_het_gio', ['dung', 'sai_bo_het_gio'])
    R['D_toi_combo_5_nhanh_cham'] = table(base, lambda r: 'chua_toi' if r['t5'] is None else bn(r['t5'][1], [8000, 12000, 20000], ['<8s', '8-12s', '12-20s', '>=20s']), ['<8s', '8-12s', '12-20s', '>=20s', 'chua_toi'])
    R['E_chuoi_dai_nhat_ca_van'] = table(base, lambda r: bn(r['maxstreak'], [5, 10, 15, 20], ['<5', '5-9', '10-14', '15-19', '20+']), ['<5', '5-9', '10-14', '15-19', '20+'])
    R['F_so_lan_dat_chuoi_5_tro_len'] = table(base, lambda r: bn(r['streak_ge5'], [1, 2, 3], ['0', '1', '2', '3+']), ['0', '1', '2', '3+'])
    R['G_do_chinh_xac'] = table(base, lambda r: bn(r['acc'], [.6, .75, .9, 1.0], ['<60%', '60-74%', '75-89%', '90-99%', '100%']), ['<60%', '60-74%', '75-89%', '90-99%', '100%'])
    big = [r for r in base if r['maxstreak'] >= 8]
    R['H_sau_chuoi_8_tro_len'] = table(big, lambda r: 'dang_chay_den_het' if r['alive_end'] and r['breaks8'] == 0 else 'mat_chuoi_roi_lay_lai_nhanh' if r['rec_ok'] else 'mat_chuoi_khong_lay_lai' if r['breaks8'] else None, ['dang_chay_den_het', 'mat_chuoi_roi_lay_lai_nhanh', 'mat_chuoi_khong_lay_lai'])
    R['I_toc_do_10_cau_dau'] = table([r for r in base if r['med_ms10']], lambda r: bn(r['med_ms10'], [1500, 2200, 3200], ['<1.5s', '1.5-2.2s', '2.2-3.2s', '>=3.2s']), ['<1.5s', '1.5-2.2s', '2.2-3.2s', '>=3.2s'])
    out[mode] = R
# Kiểm soát độ chính xác: cùng số lỗi, khác cách sắp xếp (chuỗi dài hay ngắn). Chỉ ván hoàn thành.
def mh(strata, key):
    num_or = den_or = 0.0; rd_n = rd_d = 0.0; P = R_ = S = Q_ = 0.0; PR = PS_QR = QS = 0.0; used = 0
    for a, n1, c, n0 in strata:
        n = n1 + n0
        if n1 < 5 or n0 < 5 or n < 20: continue
        used += 1; b = n1 - a; d = n0 - c
        num_or += a * d / n; den_or += b * c / n
        rd_n += (a / n1 - c / n0) * (n1 * n0 / n); rd_d += n1 * n0 / n
        p_ = (a + d) / n; q_ = (b + c) / n; r_ = a * d / n; s_ = b * c / n
        P += p_ * r_; PS_QR += p_ * s_ + q_ * r_; Q_ += q_ * s_; R_ += r_; S += s_
    if not den_or or not R_ or not S: return None
    orr = num_or / den_or; se = math.sqrt(P / (2 * R_ ** 2) + PS_QR / (2 * R_ * S) + Q_ / (2 * S ** 2))
    return dict(strata=used, MH_OR=round(orr, 2), ci=[round(math.exp(math.log(orr) - 1.96 * se), 2), round(math.exp(math.log(orr) + 1.96 * se), 2)], pooled_risk_diff_pts=round(100 * rd_n / rd_d, 1))
out['kiem_soat_do_chinh_xac'] = {}
for mode in ('sprint', 'blitz'):
    fin = [r for r in rows if r['mode'] == mode and r['kind'] == 'finish' and r['n'] >= 10]
    res = {}
    for outc, el_key, outkey in (('D1', 'e1', 'd1'), ('R7', 'e7', 'r7'), ('replay30', None, 'replay')):
        strata = []; detail = {}
        keyf = (lambda r: r['errors']) if mode == 'sprint' else (lambda r: (min(r['errors'], 6), r['n'] // 6))
        g = collections.defaultdict(list)
        for r in fin:
            if el_key is None or r[el_key]: g[keyf(r)].append(r)
        for k, rs in g.items():
            hi = [r for r in rs if r['maxstreak'] >= 10]; lo = [r for r in rs if r['maxstreak'] < 10]
            strata.append((sum(1 for r in hi if r[outkey]), len(hi), sum(1 for r in lo if r[outkey]), len(lo)))
        res[outc] = mh(strata, outkey)
    out['kiem_soat_do_chinh_xac'][mode] = dict(
        mo_ta='Cùng số lỗi (Nước Rút: đúng 20 câu) hoặc cùng số lỗi và số câu làm được (Cháy Não); so chuỗi dài nhất ≥10 với <10. Chỉ ván hoàn thành, ≥10 câu.',
        so_ban_hoan_thanh=len(fin), tu_chuoi_ge10=sum(1 for r in fin if r['maxstreak'] >= 10), **res)
    g = collections.defaultdict(list)
    for r in fin: g[min(r['errors'], 6)].append(r)
    out['kiem_soat_do_chinh_xac'][mode]['chi_tiet_theo_so_loi'] = {str(k): dict(ge10=rates([r for r in g[k] if r['maxstreak'] >= 10]), lt10=rates([r for r in g[k] if r['maxstreak'] < 10])) for k in sorted(g) if k <= 6 and len([r for r in g[k] if r['maxstreak'] >= 10]) >= 15 and len([r for r in g[k] if r['maxstreak'] < 10]) >= 15}
# Hồi quy logistic: các đặc trưng cùng lúc
def solve(A, b):
    n = len(A); M_ = [row[:] + [b[i]] for i, row in enumerate(A)]
    for i in range(n):
        p = max(range(i, n), key=lambda r: abs(M_[r][i])); M_[i], M_[p] = M_[p], M_[i]
        for r in range(n):
            if r != i:
                f = M_[r][i] / M_[i][i]
                for c in range(i, n + 1): M_[r][c] -= f * M_[i][c]
    return [M_[i][n] / M_[i][i] for i in range(n)]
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
    inv = [solve(H, [1.0 if i == j else 0.0 for i in range(k)]) for j in range(k)]
    se = [math.sqrt(max(inv[i][i], 0)) for i in range(k)]
    return {n_: dict(OR_per_SD=round(math.exp(b[i + 1]), 2), ci=[round(math.exp(b[i + 1] - 1.96 * se[i + 1]), 2), round(math.exp(b[i + 1] + 1.96 * se[i + 1]), 2)]) for i, n_ in enumerate(names)}
out['logit'] = {}
names = ['so_cau_lam_duoc', 'so_loi', 'chuoi_dai_nhat', 'dung_trong_5_cau_dau', 'toc_do_10_cau_dau', 'mobile', 'ngay_bung']
for mode in ('sprint', 'blitz'):
    base = [r for r in rows if r['mode'] == mode and r['n'] >= 10 and r['med_ms10']]
    for tgt, ek, ok in (('D1', 'e1', 'd1'), ('R7', 'e7', 'r7')):
        el = [r for r in base if r[ek]]
        if len(el) < 400: continue
        X = [[r['n'], r['errors'], r['maxstreak'], r['c5'], r['med_ms10'], float(r['mobile']), float(r['spike'])] for r in el]
        out['logit'][f'{mode}_{tgt}'] = dict(n=len(el), events=sum(1 for r in el if r[ok]), coef=logit(X, [1 if r[ok] else 0 for r in el], names))

# Nhiều ván trong ngày đầu: kinh nghiệm chuỗi tích lũy (người chơi ≥3 ván đủ câu, ≥10 câu, cùng ngày VN)
MV = []
for v, s in V.items():
    d0 = day(s[0][0]); m0 = META.get(s[0][1], {})
    if bool(m0.get('inApp')) or m0.get('browser') == 'other': continue
    ps = []
    for occ, play, mode in s[:15]:
        if day(occ) != d0 or mode not in ('sprint', 'blitz'): continue
        qs = Q.get(play, {})
        if not qs: continue
        t = TERM.get(play, {}); term = t.get('finish') or t.get('quit') or t.get('page_exit') or {}; qn = term.get('questionNo') or max(qs)
        if not set(qs) >= set(range(1, qn + 1)): continue
        seq = [qs[n] for n in range(1, qn + 1)]
        if len(seq) < 10: continue
        f = {'seq': seq}; feats(f); ps.append(f)
    if len(ps) >= 3:
        age = (today - d0).days
        MV.append(dict(games=len(ps), rate5=sum(p['streak_ge5'] for p in ps) / len(ps), best=max(p['maxstreak'] for p in ps), acc=statistics.mean(p['acc'] for p in ps),
                       pace=statistics.median([p['med_ms10'] for p in ps if p['med_ms10']] or [0]), recover=any(p['rec_ok'] for p in ps),
                       d1=(d0 + D(1)) in days[v], e1=age >= 2, r7=any((d0 + D(k)) in days[v] for k in range(1, 8)), e7=age >= 8, spike=d0 in SPIKE, mobile=dev.get(v) == 'mobile', replay=False, multi=False))
def mrates(rs):
    o = {}
    for k, e, key in (('D1', 'e1', 'd1'), ('R7', 'e7', 'r7')):
        el = [r for r in rs if r[e]]; a = sum(1 for r in el if r[key]); o[k] = dict(n=len(el), pct=pct(a, len(el)), ci=wilson(a, len(el)))
    return o
out['nhieu_van_ngay_dau'] = dict(n_visitors=len(MV), mo_ta='Visitor có ≥3 ván sprint/blitz đủ câu (≥10 câu) trong ngày đầu, trình duyệt thường. rate5 = số lần đạt chuỗi ≥5 mỗi ván; best = chuỗi dài nhất trong các ván.', overall=mrates(MV))
gb = lambda x: '3-4' if x['games'] <= 4 else '5-7' if x['games'] <= 7 else '8+'
rb = lambda x: '<1.5' if x['rate5'] < 1.5 else '1.5-<2' if x['rate5'] < 2 else '>=2'
out['nhieu_van_ngay_dau']['theo_so_van_va_tan_suat_chuoi5'] = {g: {r: mrates([x for x in MV if gb(x) == g and rb(x) == r]) for r in ('<1.5', '1.5-<2', '>=2') if len([x for x in MV if gb(x) == g and rb(x) == r]) >= 30} for g in ('3-4', '5-7', '8+')}
out['nhieu_van_ngay_dau']['theo_chuoi_dai_nhat'] = {g: mrates([x for x in MV if (('<10' if x['best'] < 10 else '10-14' if x['best'] < 15 else '15+') == g)]) for g in ('<10', '10-14', '15+')}
out['nhieu_van_ngay_dau']['theo_toc_do'] = {g: mrates([x for x in MV if (('<1.5s' if x['pace'] < 1500 else '1.5-2.2s' if x['pace'] < 2200 else '>=2.2s') == g)]) for g in ('<1.5s', '1.5-2.2s', '>=2.2s')}
out['nhieu_van_ngay_dau']['theo_do_chinh_xac_tb'] = {g: mrates([x for x in MV if (('<85%' if x['acc'] < .85 else '85-94%' if x['acc'] < .95 else '>=95%') == g)]) for g in ('<85%', '85-94%', '>=95%')}
nm_ = ['so_van', 'tan_suat_chuoi5', 'chuoi_dai_nhat', 'chinh_xac_tb', 'toc_do_10_cau_dau', 'mobile', 'ngay_bung']
for tgt, ek, okk in (('D1', 'e1', 'd1'), ('R7', 'e7', 'r7')):
    el = [x for x in MV if x[ek] and x['pace']]
    if len(el) >= 400: out['logit'][f'nhieu_van_{tgt}'] = dict(n=len(el), events=sum(1 for x in el if x[okk]), coef=logit([[x['games'], x['rate5'], x['best'], x['acc'], x['pace'], float(x['mobile']), float(x['spike'])] for x in el], [1 if x[okk] else 0 for x in el], nm_))
print(json.dumps(out, ensure_ascii=False, indent=1))

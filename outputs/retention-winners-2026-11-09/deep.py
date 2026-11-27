"""Đào sâu sau winners.py: (A) vì sao Cháy Não giữ chân hơn Nước Rút ở ván đầu; (B) phiên thứ 2 trong ngày đầu bắt đầu từ đâu;
(C) ván cuối trước khi bỏ; (D) dư địa: bao nhiêu người bỏ chưa từng chạm 'trải nghiệm thắng'. Chỉ đọc, in tổng hợp, không ID.
Dùng: python3 -I deep.py /đường/dẫn/latest.sqlite [/đường/dẫn/qa-test-identities.txt] > deep.json"""
import sys, io, json, runpy, contextlib, collections, statistics
here = __file__.rsplit('/', 1)[0]
sys.argv = ['winners.py'] + sys.argv[1:]
with contextlib.redirect_stdout(io.StringIO()): g = runpy.run_path(here + '/winners.py', run_name='lib')
first, days, plays, F0, NORMAL, E1, E7, G, D, pct, mh, bucket, SPIKE, side = (g[k] for k in
    ('first', 'days', 'plays', 'F0', 'NORMAL', 'E1', 'E7', 'G', 'D', 'pct', 'mh', 'bucket', 'SPIKE', 'side'))
d1 = lambda v: first[v]['d'] + D(1) in days[v]
strat = lambda v: (bucket(F0[v][1]), 'bung' if first[v]['d'] in SPIKE else 'thuong')
q = lambda xs, p: None if not xs else round(statistics.quantiles(xs, n=20)[p // 5 - 1] / 1000, 1) if len(xs) >= 20 else None
out = {}

# A. Ván đầu Cháy Não vs Nước Rút
A = {}
for m in ('sprint', 'blitz'):
    vs = [v for v in E1 if plays[v] and plays[v][0]['mode'] == m]
    p1 = [plays[v][0] for v in vs]
    dur = [(x['f'].get('active') or x['f'].get('ms')) for x in p1 if x['fin'] and (x['f'].get('active') or x['f'].get('ms'))]
    qd = [x['qms'] for x in p1 if not x['fin'] and x.get('qms')]
    same = [v for v in vs if sum(1 for x in plays[v] if x['d'] == first[v]['d'] and x['mode'] == m and x['fin']) >= 2]
    A[m] = dict(n=len(vs), D1=pct(sum(map(d1, vs)), len(vs)), van_dau_xong=pct(sum(1 for x in p1 if x['fin']), len(p1)),
                van_dau_giay_p25_p50_p75=[q(dur, 25), q(dur, 50), q(dur, 75)],
                bo_giua_van_dau_giay_trung_vi=round(statistics.median(qd) / 1000, 1) if qd else None,
                van_dau_co_loi=pct(sum(1 for x in p1 if x['fin'] and (x['f']['wrong'] + x['f']['errors']) > 0), sum(1 for x in p1 if x['fin'])),
                choi_lai_cung_che_do_ge2_van_xong=pct(len(same), len(vs)),
                van_xong_ngay_dau_trung_vi=statistics.median(F0[v][1] for v in vs))
    # trong Cháy Não: điểm có tăng qua các ván trong ngày đầu không
    gains = []
    for v in vs:
        s = [x['f'].get('score') if m == 'blitz' else -(x['f'].get('ms') or 0) for x in plays[v] if x['d'] == first[v]['d'] and x['mode'] == m and x['fin']]
        s = [y for y in s if y is not None]
        if len(s) >= 3: gains.append(max(s[1:]) > s[0])
    A[m]['ngay_dau_ge3_van_co_van_sau_tot_hon_van_dau'] = pct(sum(gains), len(gains))
# Nước Rút: D1 theo thời gian ván đầu (giây)
sb = collections.defaultdict(list)
for v in E1:
    p = plays[v][0] if plays[v] else None
    if p and p['mode'] == 'sprint' and p['fin'] and p['f'].get('ms'):
        s = p['f']['ms'] / 1000; sb['<45' if s < 45 else '45-60' if s < 60 else '60-90' if s < 90 else '90+'].append(v)
A['sprint_D1_theo_giay_van_dau'] = {k: dict(n=len(x), D1=pct(sum(map(d1, x)), len(x))) for k, x in sorted(sb.items())}
cb = collections.defaultdict(list)
for v in E1:
    p = plays[v][0] if plays[v] else None
    if p and p['mode'] == 'blitz' and p['fin'] and p['f'].get('score') is not None:
        s = p['f']['score']; cb['<500' if s < 500 else '500-999' if s < 1000 else '1000-1999' if s < 2000 else '2000+'].append(v)
A['blitz_D1_theo_diem_van_dau'] = {k: dict(n=len(x), D1=pct(sum(map(d1, x)), len(x))) for k, x in sorted(cb.items())}
out['A_first_mode'] = A

# B. Phiên thứ 2 trong ngày đầu
gaps, origins, samemode, pb2 = [], collections.Counter(), 0, 0; n2 = 0
for v in E1:
    ps = [x for x in plays[v] if x['d'] == first[v]['d']]
    for a, b in zip(ps, ps[1:]):
        if b['occ'] - a['occ'] >= 30 * 60000:
            n2 += 1; gaps.append((b['occ'] - ps[0]['occ']) / 3600000)
            origins[str(b['st'].get('origin'))] += 1; samemode += b['mode'] == ps[0]['mode']
            later = [x for x in ps if x['occ'] >= b['occ'] and x['fin']]
            pb2 += any(x['rv'].get('rs') == 'improved' for x in later)
            break
gb = collections.Counter('<2h' if h < 2 else '2-6h' if h < 6 else '6h+' for h in gaps)
out['B_second_session_day0'] = dict(n=n2, pct_of_E1=pct(n2, len(E1)), gio_tu_van_dau=dict(gb), van_dau_phien2_vao_tu={k: pct(c, n2) for k, c in origins.most_common(6)},
                                    cung_che_do_van_dau=pct(samemode, n2), pha_ky_luc_trong_phien2=pct(pb2, n2))
# D1 theo giờ vào lần đầu (người vào sáng/trưa có thời gian quay lại trong ngày)
hb = collections.defaultdict(list)
for v in E1:
    h = (first[v]['occ'] // 3600000 + 7) % 24; hb['0-6' if h < 6 else '6-12' if h < 12 else '12-18' if h < 18 else '18-24'].append(v)
out['B_D1_by_first_hour'] = {k: dict(n=len(x), D1=pct(sum(map(d1, x)), len(x)), ge2_phien=pct(sum(1 for v in x if F0[v][0].get('ge2_phien_trong_ngay')), len(x))) for k, x in sorted(hb.items())}

# C. Ván cuối cùng (trên toàn bộ lịch sử) của người bỏ, so với ván cuối ngày đầu của người quay lại D1
def last_kind(x):
    if x['fin']:
        rv = x['rv']; return 'xong_ky_luc' if rv.get('rs') in ('improved', 'first') else 'xong_te_hon' if rv.get('roast') == 'worse' else 'xong_thuong'
    return 'bo_giua_' + str(x['quit'] or 'dong_tab')
C = {}
for name, vs in (('bo_khong_quay_lai', [v for v in E1 if not d1(v) and not any(d > first[v]['d'] for d in days[v])]), ('quay_lai_D1', [v for v in E1 if d1(v)])):
    cnt = collections.Counter(); qn = []
    for v in vs:
        ps = [x for x in plays[v] if x['d'] == first[v]['d']]
        if not ps: continue
        cnt[last_kind(ps[-1])] += 1
        if not ps[-1]['fin'] and ps[-1].get('qcorrect') is not None: qn.append(ps[-1]['qcorrect'])
    tot = sum(cnt.values())
    C[name] = dict(n=tot, **{k: pct(c, tot) for k, c in cnt.most_common(7)})
out['C_last_play_day0'] = C

# D. Dư địa: người bỏ (R7=0, 8 ngày) chưa từng chạm từng 'trải nghiệm thắng' trong ngày đầu
keys = ['van_dau_blitz', 'xong_ge2_che_do', 'ge2_phien_trong_ngay', 'co_tai_khoan', 'xem_bang_xep_hang', 'bam_choi_lai_ge1', 'choi_ge5_phut']
bo = G.get('bo', []); tt = G.get('trung_thanh', [])
out['D_headroom'] = {k: dict(bo_chua_cham=pct(sum(1 for v in bo if not F0[v][0].get(k)), len(bo)), trung_thanh_da_cham=pct(sum(1 for v in tt if F0[v][0].get(k)), len(tt))) for k in keys}
# số 'trải nghiệm thắng' đã chạm (0..) ↔ D1, R7
tb = collections.defaultdict(list)
for v in E1: tb[min(sum(1 for k in keys if F0[v][0].get(k)), 5)].append(v)
out['D_touch_count'] = {str(k): dict(n=len(x), D1=pct(sum(map(d1, x)), len(x)), R7=pct(sum(1 for v in x if v in set(E7) and any(1 <= (d - first[v]['d']).days <= 7 for d in days[v])), sum(1 for v in x if v in set(E7)))) for k, x in sorted(tb.items())}
# Cháy Não sau Nước Rút trong ngày đầu: người bắt đầu NR, có thử CN cùng ngày ↔ D1 (kiểm soát số ván)
vs = [v for v in E1 if plays[v] and plays[v][0]['mode'] == 'sprint']
tried = lambda v: any(x['mode'] == 'blitz' and x['d'] == first[v]['d'] for x in plays[v])
out['D_sprint_first_then_try_blitz'] = dict(co=dict(n=sum(map(tried, vs)), D1=pct(sum(1 for v in vs if tried(v) and d1(v)), sum(map(tried, vs)))),
                                           khong=dict(n=sum(1 for v in vs if not tried(v)), D1=pct(sum(1 for v in vs if not tried(v) and d1(v)), sum(1 for v in vs if not tried(v)))),
                                           MH=mh([(strat(v), tried(v), d1(v)) for v in vs]))
print(json.dumps(out, ensure_ascii=False, indent=1, default=str))

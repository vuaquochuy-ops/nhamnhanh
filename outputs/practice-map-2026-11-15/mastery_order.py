"""Bản THỬ xếp màn theo hướng mastery (16/11/2026, Huy yêu cầu thử a + b, chưa duyệt).
(a) Kéo nấc lại gần phần học trước: vẫn chọn nấc dễ nhất trong các nấc đã đủ phần học trước và không nhảy độ khó quá 15%,
    nhưng nếu một nấc có "nấc nền trực tiếp" (bước trước của cùng dạng, hoặc nấc mới được nối làm nền) đã học cách đây ≥ STALE nấc
    thì ưu tiên xếp nấc đó ngay (nấc nền học lâu nhất trước).
(b) Ôn nền trong kiểm tra cuối kỳ: 16 câu của chặng + tối đa 4 câu (mỗi câu một nấc) từ các nấc nền đã học cách ≥ 2 chặng
    mà chặng kế tiếp sẽ dùng. Mỗi câu ôn dùng mốc kiểm tra của chính nấc đó.
apply(g) nhận globals của build_nac.py, trả (order, levels) mới; build_nac.py giữ nguyên.
"""
import math

import os
STALE, CAP, REVIEW_MAX, REVIEW_GAP = 6, 1.15, 4, 2
# (c) Huy 16/11: Lớp 10 toàn nhân là quá đà → mỗi chặng tối đa MACH_MAX nấc cùng mạch (cộng/trừ, nhân, chia, …)
MACH_MAX = int(os.environ.get('HH_MACH_MAX', '3'))


def apply(g):
    nac, pre, D, NEW_PRE, EXTRA = g['nac'], g['pre'], g['D_DESIGN'], g['newpre'], g['EXTRA']
    byid = {n['id']: n for n in nac}
    mach = g['mach']
    bounds, acc = [], 0
    for sz in g['SIZES']: bounds.append((acc, acc + sz)); acc += sz
    grade_of = lambda i: next(k for k, (a, b) in enumerate(bounds) if a <= i < b)
    resolve = g['resolve']

    def chain(n):  # nấc nền trực tiếp
        c = [p for p in pre[n['id']] if byid[p]['parent'] == n['parent']]
        c += [resolve(x) for x in NEW_PRE.get(n['id'], []) + EXTRA.get(n['id'], [])]
        return c

    done, order, pos, best = set(), [], {}, 0
    while len(order) < len(nac):
        avail = [n for n in nac if n['id'] not in done and all(p in done for p in pre[n['id']])]
        i = len(order)
        pool = [n for n in avail if not best or n['score'] <= best * CAP] or avail
        a0 = bounds[grade_of(i)][0]
        used = [mach(order[j]['parent']) for j in range(a0, i)]
        div = [n for n in pool if used.count(mach(n['parent'])) < MACH_MAX]
        pool = div or pool
        rec = lambda n: max((pos[p] for p in chain(n)), default=None)
        stale = [n for n in pool if rec(n) is not None and i - rec(n) >= STALE]
        n = min(stale, key=lambda n: (rec(n), n['score'])) if stale else min(pool, key=lambda n: (n['score'], D[n['parent']], n['idx']))
        order.append(n); done.add(n['id']); pos[n['id']] = i; best = max(best, n['score'])

    grades, i = [], 0
    for s in g['SIZES']: grades.append(order[i:i + s]); i += s
    for gi, ns in enumerate(grades, 1):
        for n in ns: n['g'] = gi
    label, EXAMS = g['label'], g['EXAMS']
    levels = []
    for gi, ns in enumerate(grades, 1):
        half = math.ceil(len(ns) / 2)
        def block(part):
            for j in range(0, len(part), 2):
                grp = part[j:j + 2]
                for n in grp: levels.append(dict(g=gi, kind='Thành thạo', n=n))
                for n in grp: levels.append(dict(g=gi, kind='Tốc độ', n=n))
        block(ns[:half])
        levels.append(dict(g=gi, kind='Kiểm tra giữa kỳ', content=f'Kiểm tra giữa kỳ {label(gi)} ({half} nấc)', incl=ns[:half]))
        block(ns[half:])
        # (b) ôn nền cho chặng kế tiếp
        review = []
        if gi < len(grades):
            for m in grades[gi]:
                for p in pre[m['id']]:
                    pn = byid[p]
                    if pn['g'] <= gi - REVIEW_GAP and pn not in review: review.append(pn)
            review = sorted(review, key=lambda n: n['g'])[:REVIEW_MAX]
        title = f'Kiểm tra cuối kỳ {label(gi)} ({len(ns)} nấc' + (f' + ôn {len(review)} nấc nền)' if review else ')')
        levels.append(dict(g=gi, kind='Kiểm tra cuối kỳ', content=title, incl=ns, review=review))
        if gi in EXAMS:
            kind, t, rg = EXAMS[gi]
            incl = [n for n in order if n['g'] in rg and n['last']] or [n for n in order if n['g'] in rg]
            levels.append(dict(g=gi, kind=kind, content=f'{t} ({len(incl)} nội dung)', incl=incl))
    return order, levels

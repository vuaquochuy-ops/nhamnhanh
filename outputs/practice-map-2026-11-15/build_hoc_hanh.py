"""Cấu hình Học Hành cho Codex (16/11/2026, bản theo luật đã chốt): 145 nấc, 346 màn, MỐC GIÂY MỖI CÂU.
Luật: mỗi màn 20 câu (nấc ít câu thì số câu có), câu được tính khi đúng VÀ kịp mốc của câu; đạt khi ≥ 80% số câu (16/20) = 8 điểm.
Mốc mỗi câu theo loại màn (mục tiêu tỷ lệ qua trong MỘT lượt, nhóm đã làm đúng ≥80%):
  Thành thạo: max(mốc ~88% qua/lượt từ mastery_rate.json; 2 × mốc Tốc độ) — Huy 16/11 yêu cầu nới rộng hơn · Tốc độ ~60% · kiểm tra ~50% · thi ~40% (attempt_rate.json, qua build_nac.parent_moc).
Mốc nấc = mốc dạng mẹ × hệ số nấc. Dạng thiếu dữ liệu/dạng mới: Thành thạo = mốc Tốc độ × hệ số trung vị (TT/TĐ) của dạng đủ dữ liệu.
Nấc chỉ có mốc ước (không phải 'Dữ liệu thật') nhân thêm 1,10 ở mọi loại màn (Huy 16/11).
Màn trộn: 20 câu chia theo slots; mỗi câu dùng mốc kiểm tra/thi của chính nấc đó.
(sprint_rate.py/json là phương án "kiểu Nước Rút" đã bỏ ngày 16/11, giữ để truy vết.)
Chạy: DIFFJSON=difficulty.json python3 -I build_hoc_hanh.py  → hoc-hanh-config.json
"""
import os, json, runpy, tempfile, statistics as st
here = os.path.dirname(os.path.abspath(__file__))
os.environ.setdefault('DIFFJSON', os.path.join(here, 'difficulty.json'))
os.environ['OUTPATH'] = os.path.join(tempfile.mkdtemp(), 'x.xlsx')  # build_nac ghi Excel tạm; bỏ
g = runpy.run_path(os.path.join(here, 'build_nac.py'))
MASTERY = os.environ.get('HH_MASTERY') == '1'  # bản thử xếp màn hướng mastery (mastery_order.py), xuất file riêng
if MASTERY:
    g['order'], g['levels'] = runpy.run_path(os.path.join(here, 'mastery_order.py'))['apply'](g)
MR = json.load(open(os.path.join(here, 'mastery_rate.json'), encoding='utf-8'))['skills']
parent_moc, label, stage, TARGET, EXAM, FINAL = g['parent_moc'], g['label'], g['stage'], g['TARGET'], g['EXAM'], g['FINAL']
TT_X = 2.0
RTT = st.median(MR[k]['mocCau'] / parent_moc(k, TARGET)[0] for k in MR)
r1 = lambda x: round(x + 1e-9, 1)

EST_X = 1.10  # Huy 16/11: nấc chỉ có mốc ước (chưa đủ dữ liệu / dạng mới) nới thêm 10% cho bản ra mắt
def moc_parent(k):
    td, src = parent_moc(k, TARGET)
    x = 1.0 if src == 'Dữ liệu thật' else EST_X
    # Huy 16/11 (lần 2): Thành thạo nới rộng nữa → ít nhất gấp đôi mốc Tốc độ (và không dưới mốc ~88% đo được)
    tt = max(MR[k]['mocCau'] if k in MR else td * RTT, TT_X * td)
    return {'thanh_thao': tt * x, 'toc_do': td * x, 'kiem_tra': parent_moc(k, EXAM)[0] * x, 'thi': parent_moc(k, FINAL)[0] * x}, src

# Số câu thật đếm theo phạm vi spec §5 (sửa ước cũ trong build_nac): C1.1 a+b≤10 có 25 cặp, C1.2 có 20 cặp
POOL_FIX = {'C1.1': None, 'C1.2': None}
# Cách viết câu (spec §5.4, 16/11): chia dùng ÷; 11 nấc dạng mới viết gọn + nhãn nhỏ phía trên câu
EX_FIX = {'B_DV.1': ('3 km 250 m', 'Đổi ra mét'), 'B_DV.2': ('2 giờ 15 phút', 'Đổi ra phút'), 'B_DV.3': ('180 phút', 'Đổi ra giờ'),
          'B_DV.4': ('3,5 km', 'Đổi ra mét'), 'B_TG.1': ('8:15 → 8:50', 'Từ 8:15 đến 8:50 là bao nhiêu phút?'), 'B_TG.2': ('8:40 → 9:15', 'Từ 8:40 đến 9:15 là bao nhiêu phút?'),
          'B_TG.3': ('8:40 → 10:15', 'Từ 8:40 đến 10:15 là bao nhiêu phút?'), 'C_DU.1': ('Dư của 472 ÷ 9', None), 'C_DU.2': ('Dư của 583 ÷ 3', None),
          'C_DU.3': ('Dư của 4782 ÷ 9', None), 'D3': ('Dư của 47 ÷ 6', None), 'C_TBC.1': ('12 và 18', 'Trung bình cộng'),
          'C_TBC.2': ('12, 15, 18', 'Trung bình cộng'), 'C_TBC.3': ('14, 17, 23', 'Trung bình cộng'), 'C_TBC.4': ('12, 15, 18, 23', 'Trung bình cộng')}
def ex_of(n):
    if n['id'] in EX_FIX: return EX_FIX[n['id']]
    return n['ex'].replace(' : ', ' ÷ '), None
nac = {}
for i, n in enumerate(g['order'], 1):
    pm, src = moc_parent(n['parent'])
    nac[n['id']] = dict(id=n['id'], order=i, name=n['name'], example=ex_of(n)[0], promptLabel=ex_of(n)[1], parent=n['parent'], isNew=bool(n.get('new')),
                        factor=n['f'], poolEstimate=POOL_FIX.get(n['id'], n['small']), mocCau={t: max(1.0, r1(v * n['f'])) for t, v in pm.items()},
                        mocSource=src, grade=n['g'])

def mix(ns, review=()):
    ids = [x['id'] for x in ns]
    total = 20 - len(review)
    if len(ids) > total: ids = [ids[round(j * (len(ids) - 1) / (total - 1))] for j in range(total)]
    base, extra = divmod(total, len(ids))
    out = {nid: base + (1 if j >= len(ids) - extra else 0) for j, nid in enumerate(ids)}
    for r in review: out[r['id']] = 1
    return out

KIND = {'Thành thạo': 'thanh_thao', 'Tốc độ': 'toc_do', 'Kiểm tra giữa kỳ': 'kiem_tra_giua_ky', 'Kiểm tra cuối kỳ': 'kiem_tra_cuoi_ky',
        'Thi chuyển cấp': 'thi', 'Thi tốt nghiệp': 'thi', 'Bảo vệ': 'thi'}
levels = []
for no, L in enumerate(g['levels'], 1):
    kind = KIND[L['kind']]
    row = dict(no=no, grade=L['g'], gradeLabel=label(L['g']), stage=stage(L['g']), kind=kind, title=L['kind'])
    if 'n' in L:
        n = nac[L['n']['id']]
        row.update(nac=n['id'], name=n['name'], example=n['example'], mocCau=n['mocCau'][kind])
    else:
        t = 'thi' if kind == 'thi' else 'kiem_tra'
        slots = mix(L['incl'], L.get('review', ()))
        if L.get('review'): row['onNen'] = [r['id'] for r in L['review']]
        row.update(name=L['content'], slots=slots, mocCauTheoNac={nid: nac[nid]['mocCau'][t] for nid in slots})
    levels.append(row)

out = dict(version='hoc-hanh-draft-20261116g', status='Draft — mốc ước từ snapshot skill_stats 13/11/2026 14:40:51 VN; chỉnh sau ra mắt (Huy duyệt từng đợt)',
           rules='N = min(20; số câu khác nhau của nấc), nhưng tối thiểu 8: nấc có dưới 8 câu khác nhau thì N = 8 và được lặp câu (Huy 16/11), xoay vòng hết kho rồi mới lặp, không hai câu giống nhau liền nhau. Mỗi câu có đồng hồ riêng = mocCau (màn trộn: mốc của nấc câu đó). '
                 'Thanh giờ mỗi câu như chế độ thường (Thần đồng ≤35% · Cấp 3 ≤60% · Cấp 2 ≤100% mốc · NGU); câu tính khi đúng trước khi chạm NGU; chạm NGU → câu trượt, tự sang câu mới; sai/bỏ → trượt. '
                 'Đạt khi số câu tính ≥ ceil(0,8 × N). Điểm = floor(câu tính / N × 20) / 2 (16/20 = 8, 17 = 8,5 … 20 = 10).',
           ratioThanhThaoTrenTocDo=round(RTT, 3), nac=list(nac.values()), levels=levels)
if MASTERY: out['version'] += '-mastery-thu'
json.dump(out, open(os.path.join(here, 'hoc-hanh-config-mastery-thu.json' if MASTERY else 'hoc-hanh-config.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('nac', len(nac), 'levels', len(levels), 'RTT', round(RTT, 2))
for l in levels[:14]: print(l['no'], l['title'], l.get('nac', ''), l['name'][:34], l.get('mocCau', l.get('mocCauTheoNac')))

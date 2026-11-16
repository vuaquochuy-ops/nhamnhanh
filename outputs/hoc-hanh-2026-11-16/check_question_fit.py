"""Rà câu dài nhất của từng nấc Học Hành theo quy tắc cỡ chữ phép tính đã chốt 06/11 (nativeQuestionFit.ts):
bảng độ rộng ký tự thật, 6 bậc cỡ (72·64·57·51·45·40 iPhone thường; 64…36 iPhone SE/màn thấp), một dòng, lề 24pt mỗi bên.
Cảnh báo khi câu phải co dưới bậc cuối (40pt) ở màn 360pt. Chạy: python3 -I check_question_fit.py <questionGlyphWidths.json>"""
import json, sys, unicodedata, os
W = json.load(open(sys.argv[1], encoding='utf-8'))
def em(text, plat):
    t = W[plat]; ch = list(unicodedata.normalize('NFC', text))
    return sum(t.get(c, W['unknownEm']) for c in ch) + max(0, len(ch) - 1) * (-1 / 64)
def fit(text, board, maximum, plat='ios'):
    e = em(text, plat); avail = board - 48 - 2
    steps = [round(maximum * r) for r in (1, .889, .790, .702, .624, .556)]
    return next((s for s in steps if s * e <= avail), round(avail / e, 1)), steps[-1]
# câu dài nhất mỗi nấc theo phạm vi spec §5, viết theo ký hiệu game (÷, −, ×, ², √)
WORST = {
 'C1.1':'9 + 1','C1.2':'9 + 9','C2':'88 + 8','C3':'89 + 9','C4.1':'90 − 9','C4.2':'98 − 9','C5':'88 + 11','C5a':'99 − 88','C5b':'29 + 69',
 'C6.1':'49 + 49','C6.2':'99 + 99','C7.1':'90 − 89','C7.2':'91 − 19','C8.1':'900 + 99','C8.2':'989 + 10','C8.3':'989 + 19','C9.1':'999 − 99','C9.2':'999 − 99',
 'C9a':'889 + 99','C10.1':'499 + 499','C10.2':'499 + 499','C11.1':'999 − 899','C11.2':'999 − 899','C12.1':'8999 + 999','C12.2':'999 + 999 − 999',
 'C13':'4999 + 4999','C14':'9999 − 1999','M1.1':'3 × 9','M1.2':'5 × 9','M2.1':'7 × 9','M2.2':'9 × 9','M3':'44 × 4','M4.1':'99 × 11','M4.2':'99 × 11',
 'M4a':'29 × 4','M5.1':'998 × 5','M5.2':'96 × 25','M6.1':'99 × 5','M6.2':'99 × 9','M7.1':'15 × 15','M7.2':'19 × 19','M8':'99 × 99','M9.1':'999 × 5',
 'M9.2':'999 × 9','M10.1':'49 × 49','M10.2':'99 × 59','M11':'99 × 99','M12.1':'999 × 25','M12.2':'999 × 49','D1':'45 ÷ 5','D2.1':'63 ÷ 7','D2.2':'81 ÷ 9',
 'D3':'Dư của 89 ÷ 9','D4.1':'99 ÷ 3','D4.2':'270 ÷ 9','D4a':'711 ÷ 9','D5.1':'999 ÷ 3','D5.2':'999 ÷ 9','D6.1':'988 ÷ 19','D6.2':'986 ÷ 29','D7':'9999 ÷ 99',
 'P1.1':'10% của 990','P1.2':'50% của 198','P2.1':'25% của 400','P2.2':'20% của 500','P2.3':'75% của 400','P3.1':'4/5 của 200','P3.2':'3/4 của 240',
 'P4.1':'5% của 800','P4.2':'15% của 800','P5.1':'90% của 500','P5.2':'65% của 500','P6.1':'500 tăng 25%','P6.2':'500 giảm 25%','P7':'75% của ? là 300',
 'S1.1':'8²','S1.2':'12²','S2':'√144','S3':'2¹¹','S4.1':'19²','S4.2':'25²','S5.1':'6³','S5.2':'10³','S6.1':'√361','S6.2':'√625','S7.1':'39²','S7.2':'50²',
 'S8.1':'√1521','S8.2':'√2500','S9.1':'99²','S9.2':'√9801','X1':'9 + ? = 18','X2.1':'60 + 9 × 9','X2.2':'99 − 9 × 9','X3':'? + 89 = 99','X4':'? × 9 = 360',
 'X5.1':'(29 + 1) × 5','X5.2':'(49 − 19) × 5','X5a':'(49 − 19) × 5 + 99','X6':'19 × 9 − 81 ÷ 9','X7':'99 × 81','X8.1':'19² − √144','X8.2':'√144 + 12² − 99',
 'X9':'(√400 + 9) × 25','T1.1':'96 × 25 + √2500','T1.2':'49² − 25 × 25',
 'A_TRON.1':'90 + 10','A_TRON.2':'90 − 80','A_TRON.3':'900 − 800','A_TRON.4':'990 − 650','A_BU.1':'9 + ? = 10','A_BU.2':'100 − 90','A_BU.3':'100 − 99',
 'A_BU.4':'1000 − 995','A_10.1':'99 × 1000','A_10.2':'999000 ÷ 1000','A_10.3':'99 × 90','A_DOI.1':'2 × 44','A_DOI.2':'2 × 99','A_DOI.3':'98 ÷ 2',
 'A_DOI.4':'2 × 499','A_9.1':'99 × 9','A_9.2':'99 × 99','A_SQ5.1':'45²','A_SQ5.2':'95²','A_SUM.1':'9 + 9 + 9','A_SUM.2':'9 + 9 + 1 + 1','A_SUM.3':'99 + 99 + 99',
 'B_DV.1':'9 km 999 m = ? m','B_DV.2':'5 giờ 55 phút = ? phút','B_DV.3':'600 phút = ? giờ','B_DV.4':'9,75 km = ? m',
 'B_TG.1':'Từ 8:05 đến 8:55 là ? phút','B_TG.2':'Từ 10:40 đến 11:15 là ? phút','B_TG.3':'Từ 10:40 đến 12:15 là ? phút',
 'C_TIMX.1':'? ÷ 9 = 30','C_TIMX.2':'9 × ? + 20 = 128','C_TIMX.3':'9 × ? − 20 = 88','C_DU.1':'999 chia 9 dư mấy?','C_DU.2':'999 chia 3 dư mấy?',
 'C_DU.3':'9999 chia 9 dư mấy?','C_TBC.1':'Trung bình của 98 và 96','C_TBC.2':'Trung bình của 12, 15, 18','C_TBC.3':'Trung bình của 48, 49, 50',
 'C_TBC.4':'Trung bình của 47, 48, 49, 50'}
# đề xuất viết gọn cho câu quá dài (giữ nghĩa, dòng nhãn nhỏ phía trên câu nói phải làm gì)
SHORT = {
 'D3':('Dư của 89 ÷ 9', None),
 'C12.2':('999 + 999 − 999', None),
 'X5a':('(49 − 19) × 5 + 99', None),'X8.2':('√144 + 12² − 99', None),'T1.1':('96 × 25 + √2500', None),
 'B_DV.1':('9 km 999 m = ? m', None),'B_DV.2':('5 giờ 55 phút = ? phút', None),
 'B_TG.1':('8:05 → 8:55', 'Bao nhiêu phút?'),'B_TG.2':('10:40 → 11:15', 'Bao nhiêu phút?'),'B_TG.3':('10:40 → 12:15', 'Bao nhiêu phút?'),
 'C_DU.1':('999 ÷ 9 dư ?', None),'C_DU.2':('999 ÷ 3 dư ?', None),'C_DU.3':('9999 ÷ 9 dư ?', None),
 'C_TBC.1':('98 và 96', 'Trung bình cộng'),'C_TBC.2':('12, 15, 18', 'Trung bình cộng'),'C_TBC.3':('48, 49, 50', 'Trung bình cộng'),'C_TBC.4':('47, 48, 49, 50', 'Trung bình cộng'),
 'P7':('75% của ? là 300', None),
}
if __name__ == '__main__':
    cfg = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'practice-map-2026-11-15', 'hoc-hanh-config.json'), encoding='utf-8'))
    ids = [n['id'] for n in sorted(cfg['nac'], key=lambda n: n['order'])]
    assert set(ids) == set(WORST), set(ids) ^ set(WORST)
    rows = []
    for k in ids:
        q = WORST[k]
        f360, floor = fit(q, 360, 72); f375se, floorse = fit(q, 375, 64); fa, _ = fit(q, 360, 72, 'android')
        rows.append((k, q, f360, fa, f375se))
    bad = [r for r in rows if min(r[2], r[3]) < 40 or r[4] < 36]
    tight = [r for r in rows if r not in bad and min(r[2], r[3]) <= 45]
    print('Tổng', len(rows), '| phải co dưới bậc cuối:', len(bad), '| sát bậc cuối (40–45pt):', len(tight))
    for r in bad: print('  DƯỚI', r)
    for r in tight: print('  SÁT ', r)
    print('--- sau khi viết gọn')
    for k, (q, lab) in SHORT.items():
        print(' ', k, repr(q), 'nhãn:', lab, fit(q, 360, 72)[0], fit(q, 360, 72, 'android')[0], fit(q, 375, 64)[0])

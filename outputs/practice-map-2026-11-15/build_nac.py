"""Bản đồ luyện tập chia nấc nhỏ (Draft 15/11/2026).

Mỗi dạng (65 mã trong skills.ts) tách thành 1–3 nấc; mỗi nấc chỉ thêm một khó khăn.
Độ khó nấc = độ khó thật của dạng mẹ × hệ số nấc. Mốc Tốc độ nấc = mốc dạng mẹ × hệ số nấc.
Mốc dạng mẹ: dạng đủ dữ liệu lấy mốc để ~60% người đã làm đúng ≥80% qua màn trong MỘT lượt (attempt_rate.json); dạng thiếu dữ liệu
lấy mốc thiết kế (60% thanh) × hệ số trung vị của các dạng đủ dữ liệu.

Chạy: DIFFJSON=difficulty.json OUTPATH=ban-do-luyen-tap.xlsx python3 build_nac.py
"""
import os, json, math, statistics as st
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

DIFF = json.load(open(os.environ['DIFFJSON'], encoding='utf-8'))['skills']
OUTPATH = os.environ['OUTPATH']

# (mã dạng mẹ, [(tên nấc, câu ví dụ, hệ số độ khó, số câu khác nhau nếu < 20 hoặc None)])
N = [
 ('C1', [('Cộng 1 chữ số, tổng không quá 10', '4 + 5', .8, 9), ('Cộng 1 chữ số qua 10', '8 + 7', 1.1, 19)]),
 ('C2', [('Cộng 2 chữ số với 1 chữ số, không nhớ', '43 + 5', 1, None)]),
 ('C3', [('Cộng 2 chữ số với 1 chữ số, có nhớ', '27 + 8', 1, None)]),
 ('C4', [('Trừ số tròn chục cho 1 chữ số', '50 − 7', .85, None), ('Trừ 2 chữ số cho 1 chữ số, có mượn', '52 − 7', 1.05, None)]),
 ('C5', [('Cộng hai số 2 chữ số, không nhớ', '34 + 25', 1, None)]),
 ('C5a', [('Trừ hai số 2 chữ số, không mượn', '68 − 25', 1, None)]),
 ('C5b', [('Cộng số 2 chữ số nhỏ, có nhớ', '18 + 27', 1, None)]),
 ('C6', [('Cộng hai số 2 chữ số có nhớ, tổng dưới 100', '38 + 47', .9, None), ('Cộng hai số 2 chữ số có nhớ, tổng từ 100', '68 + 57', 1.1, None)]),
 ('C7', [('Trừ số tròn chục cho số 2 chữ số', '80 − 37', .9, None), ('Trừ hai số 2 chữ số, có mượn', '82 − 39', 1.1, None)]),
 ('C8', [('Cộng trăm tròn với số 2 chữ số', '300 + 45', .8, None), ('Cộng 3 chữ số với 2 chữ số, không nhớ', '243 + 35', .85, None), ('Cộng 3 chữ số với 2 chữ số, có nhớ', '267 + 58', 1.05, None)]),
 ('C9', [('Trừ 3 chữ số cho 2 chữ số, không mượn', '365 − 42', .85, None), ('Trừ 3 chữ số cho 2 chữ số, có mượn', '342 − 67', 1.05, None)]),
 ('C9a', [('Cộng 3 chữ số với 2 chữ số, nhớ hai hàng', '386 + 57', 1, None)]),
 ('C10', [('Cộng hai số 3 chữ số, không nhớ', '234 + 351', .8, None), ('Cộng hai số 3 chữ số, có nhớ', '468 + 375', 1.05, None)]),
 ('C11', [('Trừ hai số 3 chữ số, không mượn', '687 − 254', .8, None), ('Trừ hai số 3 chữ số, có mượn', '723 − 458', 1.05, None)]),
 ('C12', [('Cộng 4 chữ số với 3 chữ số', '2457 + 386', 1, None), ('Chuỗi ba số cộng rồi trừ', '258 + 341 − 122', 1, None)]),
 ('C13', [('Cộng hai số 4 chữ số, có nhớ', '4786 + 3459', 1, None)]),
 ('C14', [('Trừ hai số 4 chữ số, có mượn', '8213 − 4675', 1, None)]),
 ('M1', [('Bảng nhân 2 và 3', '3 × 7', .9, 15), ('Bảng nhân 4 và 5', '4 × 8', 1.1, 15)]),
 ('M2', [('Bảng nhân 6 và 7', '7 × 6', .9, 13), ('Bảng nhân 8 và 9', '8 × 7', 1.1, 13)]),
 ('M3', [('Nhân 2 chữ số với 1 chữ số, không nhớ', '23 × 3', 1, None)]),
 ('M4', [('Nhân 11, không nhớ', '23 × 11', .85, None), ('Nhân 11, có nhớ', '68 × 11', 1.15, None)]),
 ('M4a', [('Nhân số nhỏ với 3 hoặc 4, có nhớ', '17 × 4', 1, None)]),
 ('M5', [('Nhân 5 bằng chia đôi', '148 × 5', .9, None), ('Nhân 25 bằng chia 4', '36 × 25', 1.1, None)]),
 ('M6', [('Nhân 2 chữ số với 2–5, có nhớ', '47 × 3', .9, None), ('Nhân 2 chữ số với 6–9, có nhớ', '68 × 7', 1.1, None)]),
 ('M7', [('Nhân hai số 12–15', '13 × 14', .85, 10), ('Nhân hai số 12–19', '17 × 16', 1.1, None)]),
 ('M8', [('Nhân hai số gần 100', '97 × 96', 1, None)]),
 ('M9', [('Nhân 3 chữ số với 2–5', '238 × 4', .9, None), ('Nhân 3 chữ số với 6–9', '238 × 7', 1.1, None)]),
 ('M10', [('Nhân hai số 2 chữ số nhỏ (23–49)', '34 × 27', .85, None), ('Nhân hai số 2 chữ số bất kỳ', '47 × 68', 1.1, None)]),
 ('M11', [('Nhân hai số 2 chữ số lớn', '87 × 76', 1, None)]),
 ('M12', [('Nhân 3 chữ số với 12–25', '347 × 16', .9, None), ('Nhân 3 chữ số với 26–49', '347 × 38', 1.1, None)]),
 ('D1', [('Chia bảng 2–5', '35 : 5', 1, None)]),
 ('D2', [('Chia bảng 6 và 7', '42 : 7', .9, 14), ('Chia bảng 8 và 9', '72 : 8', 1.1, 14)]),
 ('D3', [('Tìm số dư', '47 : 6 dư mấy?', 1, None)]),
 ('D4', [('Chia ra thương 2 chữ số, chia cho 3 hoặc 4', '84 : 3', .9, None), ('Chia ra thương 2 chữ số, chia cho 6–9', '161 : 7', 1.1, None)]),
 ('D4a', [('Chia 3 chữ số cho 1 chữ số, thương 31–79', '252 : 4', 1, None)]),
 ('D5', [('Chia 3 chữ số cho 3–5', '615 : 5', .9, None), ('Chia 3 chữ số cho 6–9', '714 : 6', 1.1, None)]),
 ('D6', [('Chia 3 chữ số cho 11–19', '494 : 13', .9, None), ('Chia 3 chữ số cho 20–29', '864 : 24', 1.1, None)]),
 ('D7', [('Chia 4 chữ số cho 2 chữ số', '8736 : 24', 1, None)]),
 ('P1', [('10% của số tròn', '10% của 80', .9, None), ('50% (một nửa)', '50% của 46', 1.1, None)]),
 ('P2', [('25% (một phần tư)', '25% của 48', .9, None), ('20% (một phần năm)', '20% của 35', 1, None), ('75% (ba phần tư)', '75% của 48', 1.15, None)]),
 ('P3', [('Phân số phần năm của một số', '3/5 của 40', .9, None), ('Phân số 2/3, 3/4 của một số', '3/4 của 36', 1.1, None)]),
 ('P4', [('5% (nửa của 10%)', '5% của 60', .9, None), ('15% (10% + 5%)', '15% của 60', 1.1, None)]),
 ('P5', [('Phần trăm chẵn chục', '30% của 240', .9, None), ('Phần trăm lẻ 5', '35% của 240', 1.1, None)]),
 ('P6', [('Tăng phần trăm', '150 tăng 20%', .95, None), ('Giảm phần trăm', '150 giảm 20%', 1.05, None)]),
 ('P7', [('Tìm số gốc', '30% của số nào là 45?', 1, None)]),
 ('S1', [('Bình phương 3–8', '7²', .85, 6), ('Bình phương 9–12', '11²', 1.1, 4)]),
 ('S2', [('Căn đến √144', '√81', 1, 7)]),
 ('S3', [('Lũy thừa của 2 (2⁷ đến 2¹¹)', '2⁹', 1, 5)]),
 ('S4', [('Bình phương 13–19', '17²', .9, 7), ('Bình phương 20–25', '23²', 1.1, 6)]),
 ('S5', [('Lập phương 3–6', '5³', .85, 4), ('Lập phương 7–10', '8³', 1.1, 4)]),
 ('S6', [('Căn 169 đến 361 (13–19)', '√289', .9, 7), ('Căn 400 đến 625 (20–25)', '√529', 1.1, 6)]),
 ('S7', [('Bình phương 26–39', '37²', .9, 14), ('Bình phương 40–50', '46²', 1.1, 11)]),
 ('S8', [('Căn kết quả 26–39', '√1369', .9, 14), ('Căn kết quả 40–50', '√2116', 1.1, 11)]),
 ('S9', [('Bình phương 51–99', '73²', 1, None), ('Căn số chính phương 4 chữ số', '√5329', 1, None)]),
 ('X1', [('Tìm số còn thiếu (1 chữ số)', '6 + ? = 13', 1, None)]),
 ('X2', [('Nhân trước, cộng sau', '4 + 6 × 3', .95, None), ('Nhân trước, trừ sau', '40 − 6 × 3', 1.05, None)]),
 ('X3', [('Tìm số hạng còn thiếu (2 chữ số)', '? + 27 = 64', 1, None)]),
 ('X4', [('Tìm thừa số còn thiếu', '? × 7 = 126', 1, None)]),
 ('X5', [('Ngoặc cộng rồi nhân', '(12 + 8) × 3', .95, None), ('Ngoặc trừ rồi nhân', '(42 − 15) × 3', 1.05, None)]),
 ('X5a', [('Ngoặc, nhân, rồi cộng/trừ thêm', '(12 + 8) × 3 + 15', 1, None)]),
 ('X6', [('Ba phép tính', '6 × 7 − 24 : 3', 1, None)]),
 ('X7', [('Nhân hai số cách đều một mốc', '47 × 53', 1, None)]),
 ('X8', [('Bình phương trừ căn', '13² − √144', .9, None), ('Căn cộng bình phương rồi trừ', '√81 + 7² − 12', 1.1, None)]),
 ('X9', [('Căn trong ngoặc rồi nhân', '(√196 + 6) × 15', 1, None)]),
 ('T1', [('Nhân 25 cộng căn lớn', '36 × 25 + √1764', .95, None), ('Bình phương lớn trừ một tích', '42² − 13 × 21', 1.05, None)]),
]
# ---- Dạng mới Huy chọn 15/11 (nhóm A mẹo nền, B đổi đơn vị + khoảng thời gian, C tìm x / số dư / trung bình cộng).
# Chưa có bộ sinh câu và dữ liệu: d là độ khó dự kiến (giây, cùng thang skills.ts). pre: nấc phải học trước (mã nấc, hoặc mã dạng = nấc cuối).
NEW = [
 ('A_TRON', 'Cộng, trừ số tròn chục, tròn trăm', 'Cộng/trừ', [
   ('Cộng hai số tròn chục', '40 + 30', 1.1, None, ['C1.1']),
   ('Trừ hai số tròn chục', '90 − 40', 1.2, None, []),
   ('Cộng, trừ số tròn trăm', '300 + 500 hoặc 800 − 300', 1.4, None, []),
   ('Cộng, trừ tròn trăm với tròn chục', '700 − 250 hoặc 350 + 470', 2.4, None, ['C5'])]),
 ('A_BU', 'Số bù 10, 100, 1000', 'Cộng/trừ', [
   ('Bù 10', '10 − 7 hoặc 3 + ? = 10', 1.0, 9, ['C1.1']),
   ('Bù 100 với số tròn chục', '100 − 30', 1.2, 9, ['A_TRON.2']),
   ('Bù 100 với số bất kỳ', '100 − 37', 2.2, None, ['C4.1']),
   ('Bù 1000', '1000 − 370 hoặc 1000 − 465', 2.8, None, ['A_TRON.4'])]),
 ('A_10', 'Nhân, chia với 10, 100, 1000', 'Nhân', [
   ('Nhân với 10, 100, 1000', '47 × 100', 1.2, None, ['M1.1']),
   ('Chia cho 10, 100, 1000', '3200 : 100', 1.4, None, ['D1']),
   ('Nhân với số tròn chục', '23 × 30', 2.6, None, ['M3'])]),
 ('A_DOI', 'Nhân đôi, chia đôi', 'Nhân', [
   ('Nhân đôi số 2 chữ số, không nhớ', '2 × 34', 1.3, None, ['M1.1']),
   ('Nhân đôi số 2 chữ số, có nhớ', '2 × 68', 1.9, None, ['C3']),
   ('Chia đôi số 2 chữ số', '74 : 2', 2.0, None, ['D1']),
   ('Nhân đôi, chia đôi số 3 chữ số', '2 × 246 hoặc 346 : 2', 2.8, None, ['A_TRON.3'])]),
 ('A_9', 'Nhân 9, nhân 99', 'Nhân', [
   ('Nhân 9 (= ×10 rồi trừ)', '37 × 9', 3.4, None, ['A_10.1', 'C9.2']),
   ('Nhân 99 (= ×100 rồi trừ)', '24 × 99', 4.2, None, ['A_TRON.4'])]),
 ('A_SQ5', 'Bình phương số tận cùng 5', 'Bình phương, căn, lũy thừa', [
   ('Bình phương 15, 25, 35, 45', '35²', 2.4, 4, ['S1.2', 'M2.2']),
   ('Bình phương 55 đến 95', '75²', 3.0, 5, [])]),
 ('A_SUM', 'Cộng nhiều số', 'Cộng/trừ', [
   ('Cộng ba số 1 chữ số', '7 + 8 + 3', 1.7, None, ['C1.2']),
   ('Cộng bốn số, ghép cặp tròn chục', '7 + 8 + 3 + 2', 2.1, None, ['A_BU.1']),
   ('Cộng ba số 2 chữ số', '25 + 38 + 15', 3.6, None, ['C6.1'])]),
 ('B_DV', 'Đổi đơn vị', 'Đổi đơn vị, thời gian', [
   ('Đổi km–m, kg–g, m–cm', '3 km 250 m = ? m', 2.0, None, ['A_10.1', 'A_TRON.3']),
   ('Đổi giờ ra phút', '2 giờ 15 phút = ? phút', 2.6, None, ['A_10.3']),
   ('Đổi phút ra giờ', '180 phút = ? giờ', 2.2, None, ['A_10.2']),
   ('Đổi số thập phân sang đơn vị nhỏ', '3,5 km = ? m hoặc 1,25 kg = ? g', 3.0, None, [])]),
 ('B_TG', 'Khoảng thời gian', 'Đổi đơn vị, thời gian', [
   ('Khoảng thời gian trong cùng một giờ', 'Từ 8:15 đến 8:50 là ? phút', 1.8, None, ['C5a']),
   ('Khoảng thời gian qua giờ tròn', 'Từ 8:40 đến 9:15 là ? phút', 3.0, None, ['A_BU.2', 'B_DV.2']),
   ('Khoảng thời gian qua nhiều giờ', 'Từ 8:40 đến 10:15 là ? phút', 4.0, None, [])]),
 ('C_TIMX', 'Tìm x một bước và hai bước', 'Tìm số và nhiều bước', [
   ('Tìm số bị chia', '? : 4 = 13', 2.6, None, ['M6.1', 'X4']),
   ('Tìm x hai bước, có cộng', '3 × ? + 5 = 26', 4.0, None, ['X3']),
   ('Tìm x hai bước, có trừ', '5 × ? − 7 = 38', 4.4, None, [])]),
 ('C_DU', 'Số dư khi chia cho 3, 9', 'Chia', [
   ('Số dư khi chia 9 (cộng các chữ số)', '472 chia 9 dư mấy?', 2.6, None, ['D3', 'A_SUM.1']),
   ('Số dư khi chia 3', '583 chia 3 dư mấy?', 2.8, None, []),
   ('Số 4 chữ số chia 9 dư mấy', '4782 chia 9 dư mấy?', 3.4, None, [])]),
 ('C_TBC', 'Trung bình cộng', 'Trung bình cộng', [
   ('Trung bình hai số', 'Trung bình của 12 và 18', 1.9, None, ['A_DOI.3', 'C5']),
   ('Trung bình ba số cách đều', 'Trung bình của 12, 15, 18', 2.0, None, []),
   ('Trung bình ba số bất kỳ', 'Trung bình của 14, 17, 23', 3.8, None, ['A_SUM.3', 'D2.2']),
   ('Trung bình bốn số', 'Trung bình của 12, 15, 18, 23', 4.6, None, ['D4.1'])]),
]
# Nấc cũ cần học thêm nấc mới trước (để bậc mượt hơn)
EXTRA = {'C4.1': ['A_BU.1'], 'C7.1': ['A_BU.3'], 'C8.1': ['A_TRON.3'], 'P1.1': ['A_10.2'], 'P1.2': ['A_DOI.3'],
         'M5.1': ['A_DOI.4', 'A_10.1'], 'M5.2': ['A_10.2'], 'M6.1': ['A_DOI.2'], 'D4.1': ['A_DOI.3'], 'X4': ['A_10.1']}
NEWMACH = {code: mach for code, _, mach, _ in NEW}
MACH = {'C': 'Cộng/trừ', 'M': 'Nhân', 'D': 'Chia', 'P': 'Phần trăm, phân số', 'S': 'Bình phương, căn, lũy thừa', 'X': 'Tìm số và nhiều bước', 'T': 'Tìm số và nhiều bước'}
PRE = {
    'C2': ['C1'], 'C3': ['C2'], 'C5': ['C3'], 'C5b': ['C5'], 'C6': ['C5b'], 'C8': ['C6', 'C7'], 'C9a': ['C8'], 'C10': ['C9a'], 'C12': ['C10'], 'C13': ['C12'],
    'C4': ['C1'], 'C5a': ['C2'], 'C7': ['C4', 'C5a'], 'C9': ['C7', 'C8'], 'C11': ['C9', 'C10'], 'C14': ['C11', 'C13'],
    'M2': ['M1'], 'M3': ['M1'], 'M4': ['M3'], 'M4a': ['M3'], 'M5': ['M3'], 'M6': ['M4a', 'M2'], 'M7': ['M2', 'M6'], 'M8': ['M6'], 'M9': ['M6'], 'M10': ['M9', 'M7'], 'M11': ['M10'], 'M12': ['M11'],
    'D1': ['M1'], 'D2': ['M2', 'D1'], 'D3': ['D2'], 'D4': ['D2'], 'D4a': ['D4'], 'D5': ['D4a'], 'D6': ['D5', 'M10'], 'D7': ['D6'],
    'P1': ['M1'], 'P2': ['P1'], 'P3': ['P2'], 'P4': ['P1'], 'P5': ['P4', 'P2'], 'P6': ['P5'], 'P7': ['P6'],
    'S1': ['M2'], 'S2': ['S1'], 'S3': ['S4', 'M6'], 'S4': ['S1', 'M6'], 'S5': ['S4', 'M9'], 'S6': ['S2', 'S4'], 'S7': ['S4'], 'S8': ['S6', 'S7'], 'S9': ['S8'],
    'X1': ['C1'], 'X2': ['M2'], 'X3': ['X1', 'C5'], 'X4': ['X1', 'D4'], 'X5': ['X2'], 'X5a': ['X5'], 'X6': ['X5'], 'X7': ['M7', 'S4'], 'X8': ['S6', 'S4'], 'X9': ['X8', 'X6'], 'T1': ['X9', 'M5', 'S8'],
}
NAMES = {k: DIFF[k]['name'] for k in DIFF}
D_DESIGN = {k: DIFF[k]['d'] for k in DIFF}
for code, name, _, parts in NEW:
    NAMES[code] = name; D_DESIGN[code] = max(p[2] for p in parts)
def mach(k): return NEWMACH.get(k) or MACH[k[0]]
assert sorted(k for k, _ in N) == sorted(DIFF), set(k for k, _ in N) ^ set(DIFF)

def bar(d): return max(3.0, 2.6 * d)
def rich(k): return DIFF.get(k, {}).get('speedSample', 0) >= 100 and DIFF.get(k, {}).get('visitors', 0) >= 300
ratio_d = st.median(DIFF[k]['eff'] / DIFF[k]['d'] for k in DIFF if rich(k))
ATT = json.load(open(os.path.join(os.path.dirname(os.environ['DIFFJSON']) or '.', 'attempt_rate.json'), encoding='utf-8'))
TARGET = '0.6'  # Huy chốt 15/11: khoảng 60% qua màn Tốc độ trong một lượt
assert all(k in ATT for k in DIFF if rich(k))
EXAM, FINAL = '0.5', '0.4'  # Huy chốt 15/11: kiểm tra ~50%, thi ~40% qua trong một lượt
def ratio_for(t): return st.median(ATT[k]['perAttempt'][t] / round(0.6 * bar(DIFF[k]['d']), 1) for k in DIFF if rich(k))
RATIO = {t: ratio_for(t) for t in (TARGET, EXAM, FINAL)}
ratio_moc = RATIO[TARGET]
def parent_moc(k, t=TARGET):
    if rich(k): return ATT[k]['perAttempt'][t], 'Dữ liệu thật'
    if k in NEWMACH: return round(0.6 * bar(D_DESIGN[k]) * RATIO[t], 1), 'Dạng mới — ước từ độ khó dự kiến'
    return round(0.6 * bar(D_DESIGN[k]) * RATIO[t], 1), 'Ước từ thiết kế (chưa đủ dữ liệu)'
# Dạng khó (d ≥ 3,5) chỉ người chơi giỏi mới gặp trong game, nên số đo thiên về dễ: lấy số lớn hơn giữa đo và thiết kế.
def raw_of(k):
    est = D_DESIGN[k] * ratio_d
    if not rich(k): return est
    return DIFF[k]['eff'] if D_DESIGN[k] < 3.5 else max(DIFF[k]['eff'], est)
raw = {k: raw_of(k) for k in DIFF}
score = {}
def sc(k):
    if k not in score: score[k] = max([raw[k]] + [sc(p) for p in PRE.get(k, [])])
    return score[k]
for k in DIFF: sc(k)

# ---- các nấc
nac = []  # dict
for k, parts in N:
    for i, (name, ex, f, small) in enumerate(parts):
        nid = f'{k}.{i + 1}' if len(parts) > 1 else k
        pm, src = parent_moc(k)
        nac.append(dict(id=nid, parent=k, idx=i, last=i == len(parts) - 1, name=name, ex=ex, f=f, small=small,
                        score=score[k] * f, moc=round(pm * f, 1), src=src))
newpre = {}
for code, _, _, parts in NEW:
    pm, src = parent_moc(code)
    for i, (name, ex, d, small, pl) in enumerate(parts):
        f = d / D_DESIGN[code]
        nid = f'{code}.{i + 1}'
        nac.append(dict(id=nid, parent=code, idx=i, last=i == len(parts) - 1, name=name, ex=ex, f=round(f, 2), small=small,
                        score=d * ratio_d, moc=round(pm * f, 1), src=src, new=True))
        newpre[nid] = pl
byid = {n['id']: n for n in nac}
allcodes = list(DIFF) + list(NEWMACH)
first_of = {k: next(n['id'] for n in nac if n['parent'] == k and n['idx'] == 0) for k in allcodes}
last_of = {k: next(n['id'] for n in nac if n['parent'] == k and n['last']) for k in allcodes}
def resolve(x): return x if x in byid else last_of[x]
pre = {}
for n in nac:
    p = []
    if n['idx'] > 0: p.append(next(m['id'] for m in nac if m['parent'] == n['parent'] and m['idx'] == n['idx'] - 1))
    elif not n.get('new'): p += [last_of[q] for q in PRE.get(n['parent'], [])]
    p += [resolve(x) for x in newpre.get(n['id'], []) + EXTRA.get(n['id'], [])]
    pre[n['id']] = p
done, order = set(), []
while len(order) < len(nac):
    avail = [n for n in nac if n['id'] not in done and all(p in done for p in pre[n['id']])]
    n = min(avail, key=lambda n: (n['score'], D_DESIGN[n['parent']], n['idx']))
    order.append(n); done.add(n['id'])

# Huy 15/11: mỗi chặng tối đa 15 màn → tối đa 6 nấc (12 màn + 2 kiểm tra, chặng có thi thêm 1).
# 25 chặng: lớp 1–12, đại học năm 1–4, thạc sĩ năm 1–2, nghiên cứu sinh năm 1–3, tiến sĩ, phó giáo sư, giáo sư, thiên tài.
GRADES, MAXN = 25, 6
SIZES = [MAXN] * GRADES
i = GRADES - 1
while sum(SIZES) > len(order):
    SIZES[i] -= 1; i = i - 1 if i > 0 else GRADES - 1
assert sum(SIZES) == len(order), (sum(SIZES), len(order))
# độ mượt: bước nhảy độ khó so với nấc khó nhất đã học trước đó
jumps, best = [], 0
for i, n in enumerate(order):
    if i and best: jumps.append((n['score'] / best, i + 1, n['name']))
    best = max(best, n['score'])
SMOOTH = sorted(jumps, reverse=True)[:8]
grades, i = [], 0
for s in SIZES: grades.append(order[i:i + s]); i += s
def stage(g): return 'Tiểu học' if g <= 5 else 'THCS' if g <= 9 else 'THPT' if g <= 12 else 'Đại học' if g <= 16 else 'Sau đại học' if g <= 22 else 'Học hàm' if g <= 24 else 'Thiên tài'
LABELS = {17: 'Thạc sĩ năm 1', 18: 'Thạc sĩ năm 2', 19: 'Nghiên cứu sinh năm 1', 20: 'Nghiên cứu sinh năm 2', 21: 'Nghiên cứu sinh năm 3',
          22: 'Tiến sĩ', 23: 'Phó giáo sư', 24: 'Giáo sư', 25: 'Thiên tài'}
def label(g): return f'Lớp {g}' if g <= 12 else f'Đại học năm {g - 12}' if g <= 16 else LABELS[g]
EXAMS = {5: ('Thi chuyển cấp', 'Thi chuyển cấp lên THCS', range(1, 6)), 9: ('Thi chuyển cấp', 'Thi chuyển cấp lên THPT', range(6, 10)),
         12: ('Thi tốt nghiệp', 'Thi tốt nghiệp THPT', range(10, 13)), 16: ('Thi tốt nghiệp', 'Thi tốt nghiệp đại học', range(13, 17)),
         18: ('Bảo vệ', 'Bảo vệ luận văn thạc sĩ', range(17, 19)), 22: ('Bảo vệ', 'Bảo vệ luận án tiến sĩ', range(19, 23))}
for g, ns in enumerate(grades, 1):
    for n in ns: n['g'] = g

levels = []
for g, ns in enumerate(grades, 1):
    half = math.ceil(len(ns) / 2)
    def block(part):
        for j in range(0, len(part), 2):
            grp = part[j:j + 2]
            for n in grp: levels.append(dict(g=g, kind='Thành thạo', n=n))
            for n in grp: levels.append(dict(g=g, kind='Tốc độ', n=n))
    block(ns[:half])
    levels.append(dict(g=g, kind='Kiểm tra giữa kỳ', content=f'Kiểm tra giữa kỳ {label(g)} ({half} nấc)', incl=ns[:half]))
    block(ns[half:])
    levels.append(dict(g=g, kind='Kiểm tra cuối kỳ', content=f'Kiểm tra cuối kỳ {label(g)} ({len(ns)} nấc)', incl=ns))
    if g in EXAMS:
        kind, title, rg = EXAMS[g]
        incl = [n for n in order if n['g'] in rg and n['last']] or [n for n in order if n['g'] in rg]
        levels.append(dict(g=g, kind=kind, content=f'{title} ({len(incl)} nội dung)', incl=incl))

# ---- Excel
F = 'Arial'
font = Font(name=F, size=10); bold = Font(name=F, size=10, bold=True)
hfont = Font(name=F, size=10, bold=True, color='FFFFFF'); tfont = Font(name=F, size=14, bold=True)
hfill = PatternFill('solid', fgColor='1C2A4A')
stagefill = {'Tiểu học': 'EAF6EF', 'THCS': 'EAF2FD', 'THPT': 'F2EDFD', 'Đại học': 'FCF6E3', 'Sau đại học': 'FBE9EF', 'Học hàm': 'FDE3E3', 'Thiên tài': 'FFF0B3'}
examfill = PatternFill('solid', fgColor='FFF2B3'); estfill = PatternFill('solid', fgColor='F4F6F9'); newfill = PatternFill('solid', fgColor='FDEBD8')
thin = Side(style='thin', color='C6D3E3'); border = Border(left=thin, right=thin, top=thin, bottom=thin)
wrap = Alignment(wrap_text=True, vertical='top'); center = Alignment(horizontal='center', vertical='top', wrap_text=True)
blue = Font(name=F, size=10, color='0000FF')
def header(ws, row, cols):
    for c, v in enumerate(cols, 1):
        cell = ws.cell(row=row, column=c, value=v); cell.font = hfont; cell.fill = hfill; cell.border = border
        cell.alignment = Alignment(wrap_text=True, vertical='center', horizontal='center')
    ws.row_dimensions[row].height = 44

wb = Workbook()
# Nấc
wn = wb.active; wn.title = 'Nấc'
ncols = ['Thứ tự học', 'Mã nấc', 'Tên nấc', 'Câu ví dụ', 'Lớp', 'Cấp học', 'Dạng mẹ', 'Mạch', 'Hệ số độ khó so với dạng mẹ',
         'Mốc Tốc độ dạng mẹ (giây)', 'Mốc Tốc độ nấc (giây, ~60% qua/lượt)', 'Nguồn mốc', 'Số câu khác nhau (nếu < 20, ước)', 'Số câu mỗi màn',
         'Mốc kiểm tra nấc (giây, ~50% qua/lượt)', 'Mốc thi nấc (giây, ~40% qua/lượt)']
header(wn, 1, ncols)
for r, n in enumerate(order, 2):
    pm, src = parent_moc(n['parent'])
    vals = [r - 1, n['id'], n['name'], n['ex'], label(n['g']), stage(n['g']), NAMES[n['parent']], mach(n['parent']), n['f'], pm, None, src, n['small'], None]
    for c, v in enumerate(vals, 1): wn.cell(row=r, column=c, value=v)
    wn.cell(row=r, column=11, value=f'=ROUND(J{r}*I{r},1)')
    wn.cell(row=r, column=14, value=f'=IF(M{r}="",20,MIN(20,M{r}))')
    wn.cell(row=r, column=15, value=round(parent_moc(n['parent'], EXAM)[0] * n['f'], 1))
    wn.cell(row=r, column=16, value=round(parent_moc(n['parent'], FINAL)[0] * n['f'], 1))
    fill = newfill if n.get('new') else PatternFill('solid', fgColor=stagefill[stage(n['g'])]) if rich(n['parent']) else estfill
    for c in range(1, 17):
        cell = wn.cell(row=r, column=c); cell.font = font; cell.border = border; cell.fill = fill
        cell.alignment = wrap if c in (3, 4, 7, 8, 12) else center
    for c in (9, 10, 13): wn.cell(row=r, column=c).font = blue
    for c in (10, 11, 15, 16): wn.cell(row=r, column=c).number_format = '0.0'
lastn = len(order) + 1
for col, w in zip('ABCDEFGHIJKLMNOP', [7, 8, 36, 16, 16, 11, 30, 16, 10, 11, 11, 18, 11, 9, 12, 12]): wn.column_dimensions[col].width = w
wn.freeze_panes = 'D2'; wn.auto_filter.ref = f'A1:P{lastn}'
n0 = lastn + 2
notes_n = [
    'Mỗi nấc chỉ thêm một khó khăn so với nấc trước: thêm khoảng số, thêm nhớ/mượn, thêm chữ số hoặc tách biến thể. Thứ tự học xếp theo độ khó thật, luôn học xong dạng nền trước dạng dựa vào nó.',
    'Mốc Tốc độ dạng mẹ (dạng đủ dữ liệu): trong số người chơi đã làm đúng ≥ 80%, khoảng 60% qua màn Tốc độ ngay trong một lượt (20 câu, cần 16 câu vừa đúng vừa kịp). Dạng chưa đủ dữ liệu (nền xám): mốc thiết kế × ' + f'{ratio_moc:.2f}'.replace('.', ',') + ' (hệ số trung vị của các dạng đủ dữ liệu).',
    'Mốc kiểm tra và mốc thi tính cùng cách, với mục tiêu ~50% và ~40% qua trong một lượt (dạng thiếu dữ liệu: mốc thiết kế × ' + f"{RATIO[EXAM]:.2f} và {RATIO[FINAL]:.2f}".replace('.', ',') + '). Bài trộn nhiều nấc: mỗi câu dùng mốc của chính nấc đó; tỷ lệ qua cả bài là ước lượng.',
    'Hệ số độ khó của nấc là ước lượng (dữ liệu hiện chỉ đo theo cả dạng). Mốc nấc = mốc dạng mẹ × hệ số. Cần đo lại từng nấc sau khi chạy thật.',
    'Nền cam = nấc thuộc dạng mới Huy chọn ngày 15/11 (mẹo nền, đổi đơn vị, khoảng thời gian, tìm x, số dư chia 3/9, trung bình cộng): chưa có bộ sinh câu và dữ liệu; độ khó và mốc là dự kiến.',
    'Số câu khác nhau ghi cho nấc dưới 20 câu, ước theo khoảng số (đổi chỗ phép cộng/nhân tính là một câu).',
    'Nguồn số liệu: skill_stats bản xuất 13/11/2026 14:40:51 VN; chỉ áp cho bản đồ luyện tập, các chế độ khác giữ nguyên.',
]
wn.cell(row=n0, column=1, value='Ghi chú').font = bold
for i, t in enumerate(notes_n, 1): wn.cell(row=n0 + i, column=1, value=t).font = font

# Danh sách màn
wl = wb.create_sheet('Danh sách màn', 0)
lcols = ['Màn số', 'Lớp / năm', 'Cấp học', 'Màn trong lớp', 'Loại màn', 'Mã nấc', 'Nội dung', 'Gồm các nấc (màn trộn)', 'Câu ví dụ',
         'Số câu', 'Câu được tính khi', 'Mốc giây/câu', 'Điểm mỗi câu đúng', 'Số câu đúng tối thiểu để đạt (≥ 8 điểm)']
header(wl, 1, lcols)
NQ = "'Nấc'"
rule = {'Thành thạo': 'Đúng (không tính giờ)', 'Tốc độ': 'Đúng VÀ kịp mốc',
        'Kiểm tra giữa kỳ': 'Đúng VÀ kịp mốc kiểm tra của nấc câu đó (~50% qua/lượt)', 'Kiểm tra cuối kỳ': 'Đúng VÀ kịp mốc kiểm tra của nấc câu đó (~50% qua/lượt)',
        'Thi chuyển cấp': 'Đúng VÀ kịp mốc thi của nấc câu đó (~40% qua/lượt)', 'Thi tốt nghiệp': 'Đúng VÀ kịp mốc thi của nấc câu đó (~40% qua/lượt)', 'Bảo vệ': 'Đúng VÀ kịp mốc thi của nấc câu đó (~40% qua/lượt)'}
ing = {}
for i, lv in enumerate(levels, 1):
    r = i + 1; g = lv['g']; ing[g] = ing.get(g, 0) + 1
    n = lv.get('n'); exam = n is None
    vals = [i, label(g), stage(g), ing[g], lv['kind'], n['id'] if n else '', n['name'] if n else lv['content'],
            '; '.join(m['name'] for m in lv.get('incl', [])), n['ex'] if n else '']
    for c, v in enumerate(vals, 1): wl.cell(row=r, column=c, value=v)
    m = f'MATCH(F{r},{NQ}!$B$2:$B${lastn},0)'
    wl.cell(row=r, column=10, value=f'=INDEX({NQ}!$N$2:$N${lastn},{m})' if n else 20)
    wl.cell(row=r, column=11, value=rule[lv['kind']])
    if lv['kind'] == 'Tốc độ':
        wl.cell(row=r, column=12, value=f'=INDEX({NQ}!$K$2:$K${lastn},{m})'); wl.cell(row=r, column=12).number_format = '0.0'
    elif lv['kind'] == 'Thành thạo':
        wl.cell(row=r, column=12, value='Không tính giờ')
    elif lv['kind'].startswith('Kiểm tra'):
        wl.cell(row=r, column=12, value='Mốc kiểm tra từng nấc (sheet Nấc, cột O)')
    else:
        wl.cell(row=r, column=12, value='Mốc thi từng nấc (sheet Nấc, cột P)')
    wl.cell(row=r, column=13, value=f'=10/J{r}'); wl.cell(row=r, column=13).number_format = '0.0#'
    wl.cell(row=r, column=14, value=f'=ROUNDUP(J{r}*8/10,0)')
    fill = examfill if exam else PatternFill('solid', fgColor=stagefill[stage(g)])
    for c in range(1, 15):
        cell = wl.cell(row=r, column=c); cell.border = border; cell.fill = fill
        cell.font = bold if exam and c in (5, 7) else font
        cell.alignment = wrap if c in (7, 8, 11, 12) else center
    if lv['kind'] == 'Thành thạo': wl.cell(row=r, column=5).font = Font(name=F, size=10, color='146B53', bold=True)
    if lv['kind'] == 'Tốc độ': wl.cell(row=r, column=5).font = Font(name=F, size=10, color='B3261E', bold=True)
lastl = len(levels) + 1
for col, w in zip('ABCDEFGHIJKLMN', [7, 16, 11, 8, 16, 8, 40, 46, 16, 7, 24, 12, 9, 13]): wl.column_dimensions[col].width = w
wl.freeze_panes = 'F2'; wl.auto_filter.ref = f'A1:N{lastl}'

# Tổng quan
wo = wb.create_sheet('Tổng quan', 0)
wo['A1'] = 'Bản đồ luyện tập 25 chặng (lớp 1 đến thiên tài), chia nấc nhỏ — Draft chờ Huy review (15/11/2026)'; wo['A1'].font = tfont
rules = [
    ('Đi bản đồ', '25 chặng: lớp 1–12, đại học năm 1–4, thạc sĩ năm 1–2, nghiên cứu sinh năm 1–3, tiến sĩ, phó giáo sư, giáo sư, thiên tài; mỗi chặng tối đa 6 nấc, tối đa 15 màn. Đi tuần tự từng màn, không nhảy cóc. Chơi lại thoải mái, không mất gì.'),
    ('Nấc', f'65 dạng cũ + {len(NEW)} dạng mới, tách thành {len(order)} nấc; mỗi nấc chỉ thêm một khó khăn (khoảng số, nhớ/mượn, số chữ số, biến thể). Nấc mới lấp các bước nhảy lớn.'),
    ('Dạng mới', 'Tròn chục/trăm, số bù, ×÷10/100/1000, nhân đôi/chia đôi, nhân 9/99, bình phương tận cùng 5, cộng nhiều số, đổi đơn vị, khoảng thời gian, tìm x, số dư chia 3/9, trung bình cộng.'),
    ('Một màn', '20 câu một nấc (nấc ít câu hơn thì lấy tối đa số câu có). Điểm thang 10, đạt từ 8 điểm.'),
    ('Thành thạo', 'Chỉ cần làm đúng, không tính giờ.'),
    ('Tốc độ', 'Câu chỉ được tính khi vừa đúng vừa kịp mốc. Mốc đặt để khoảng 60% người đã làm đúng tốt qua màn ngay trong một lượt; chơi lại thoải mái.'),
    ('Kiểm tra', 'Mỗi chặng: kiểm tra giữa kỳ (nửa đầu các nấc) và kiểm tra cuối kỳ (mọi nấc của chặng). Vừa đúng vừa kịp mốc kiểm tra; khoảng 50% qua trong một lượt.'),
    ('Thi', 'Thi chuyển cấp sau lớp 5, 9; thi tốt nghiệp THPT sau lớp 12, tốt nghiệp đại học sau năm 4; bảo vệ luận văn thạc sĩ (sau thạc sĩ năm 2); bảo vệ luận án tiến sĩ (gồm nghiên cứu sinh và tiến sĩ). Phó giáo sư, giáo sư, thiên tài chỉ có kiểm tra, không có bài thi riêng. Vừa đúng vừa kịp mốc thi; khoảng 40% qua trong một lượt.'),
    ('Nhịp khó', 'Răng cưa: Thành thạo ~85–90% qua (chỉ cần đúng) → Tốc độ ~60% → Kiểm tra ~50% → Thi ~40%. Tỷ lệ qua thật sẽ đo lại sau khi ra mắt.'),
    ('Phạm vi', 'Mốc chỉ dùng cho bản đồ luyện tập; các chế độ chơi khác giữ độ khó hiện tại.'),
]
wo['A3'] = 'Cơ chế'; wo['A3'].font = bold
for i, (k, v) in enumerate(rules, 4):
    wo.cell(row=i, column=1, value=k).font = bold
    c = wo.cell(row=i, column=2, value=v); c.font = font; c.alignment = wrap
    wo.merge_cells(start_row=i, start_column=2, end_row=i, end_column=7); wo.row_dimensions[i].height = 28
r1 = 4 + len(rules) + 1
wo.cell(row=r1, column=1, value='Theo lớp / năm').font = bold
header(wo, r1 + 1, ['Lớp / năm', 'Cấp học', 'Số nấc', 'Số màn', 'Màn đầu', 'Màn cuối', 'Các nấc'])
DL = "'Danh sách màn'"
for g, ns in enumerate(grades, 1):
    r = r1 + 1 + g
    wo.cell(row=r, column=1, value=label(g)); wo.cell(row=r, column=2, value=stage(g))
    wo.cell(row=r, column=3, value=f'=COUNTIF({NQ}!$E$2:$E${lastn},A{r})')
    wo.cell(row=r, column=4, value=f'=COUNTIF({DL}!$B$2:$B${lastl},A{r})')
    wo.cell(row=r, column=5, value=f'=MATCH(A{r},{DL}!$B$2:$B${lastl},0)')
    wo.cell(row=r, column=6, value=f'=E{r}+D{r}-1')
    wo.cell(row=r, column=7, value='; '.join(n['name'] for n in ns))
    for c in range(1, 8):
        cell = wo.cell(row=r, column=c); cell.font = font; cell.border = border
        cell.alignment = wrap if c == 7 else center; cell.fill = PatternFill('solid', fgColor=stagefill[stage(g)])
rt = r1 + 2 + len(grades)
wo.cell(row=rt, column=1, value='Tổng')
wo.cell(row=rt, column=3, value=f'=SUM(C{r1 + 2}:C{rt - 1})'); wo.cell(row=rt, column=4, value=f'=SUM(D{r1 + 2}:D{rt - 1})')
for c in range(1, 8):
    cell = wo.cell(row=rt, column=c); cell.font = bold; cell.border = border; cell.alignment = center
for col, w in zip('ABCDEFG', [18, 12, 9, 9, 9, 9, 100]): wo.column_dimensions[col].width = w
wo.merge_cells(start_row=1, start_column=1, end_row=1, end_column=7)

# Dạng (số liệu thật)
wd = wb.create_sheet('Dạng gốc (số liệu)')
dcols = ['Mã dạng', 'Tên dạng', 'Độ khó thiết kế d', 'Số người gặp', 'Tỷ lệ đúng', 'Trung vị câu đúng (giây)', 'Mốc thiết kế cũ (giây)', 'Mốc mới (giây)', 'Nguồn mốc', 'Số nấc']
header(wd, 1, dcols)
for r, (k, parts) in enumerate(N, 2):
    dd = DIFF[k]; pm, src = parent_moc(k); h = rich(k)
    vals = [k, NAMES[k], D_DESIGN[k], dd.get('visitors', 0), dd['acc'] if h else None, round(dd['p50'], 2) if h else None,
            round(0.6 * bar(D_DESIGN[k]), 1), pm, src, len(parts)]
    for c, v in enumerate(vals, 1):
        cell = wd.cell(row=r, column=c, value=v); cell.font = font; cell.border = border
        cell.alignment = wrap if c in (2, 9) else center
        if not h: cell.fill = estfill
    wd.cell(row=r, column=5).number_format = '0%'
for j, (code, name, _, parts) in enumerate(NEW):
    r = len(N) + 2 + j; pm, src = parent_moc(code)
    vals = [code, name, D_DESIGN[code], 0, None, None, None, pm, src, len(parts)]
    for c, v in enumerate(vals, 1):
        cell = wd.cell(row=r, column=c, value=v); cell.font = font; cell.border = border; cell.fill = newfill
        cell.alignment = wrap if c in (2, 9) else center
for col, w in zip('ABCDEFGHIJ', [8, 36, 10, 10, 9, 11, 11, 10, 22, 7]): wd.column_dimensions[col].width = w
wd.freeze_panes = 'C2'

wb.save(OUTPATH)
print('smooth', [(round(a, 2), i, nm) for a, i, nm in SMOOTH])
print('nac', len(order), 'man', len(levels), 'ratio_moc', round(ratio_moc, 2), 'ratio_d', round(ratio_d, 2))
for g, ns in enumerate(grades, 1):
    print(label(g), ' | '.join(f"{n['name']} [{n['moc']}]" for n in ns))

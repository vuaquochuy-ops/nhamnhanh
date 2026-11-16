import math, json, sys

# id: (tên, d, ví dụ)
S = {
 'C1': ('Cộng 1 chữ số', 1.2, '8 + 7'),
 'C2': ('Cộng 2 chữ số với 1 chữ số, không nhớ', 1.5, '43 + 5'),
 'C3': ('Cộng 2 chữ số với 1 chữ số, có nhớ', 1.8, '27 + 8'),
 'C4': ('Trừ 2 chữ số cho 1 chữ số, có mượn', 2.0, '52 − 7'),
 'C5': ('Cộng hai số 2 chữ số, không nhớ', 2.2, '34 + 25'),
 'C5a': ('Trừ hai số 2 chữ số, không mượn', 2.5, '68 − 25'),
 'C5b': ('Cộng 2 chữ số nhỏ với 2 chữ số, có nhớ', 2.8, '18 + 47'),
 'C6': ('Cộng hai số 2 chữ số, có nhớ', 3.0, '38 + 47'),
 'C7': ('Trừ hai số 2 chữ số, có mượn', 3.2, '82 − 39'),
 'C8': ('Cộng 3 chữ số với 2 chữ số, có nhớ', 4.0, '267 + 58'),
 'C9': ('Trừ 3 chữ số cho 2 chữ số, có mượn', 4.2, '342 − 67'),
 'C9a': ('Cộng 3 chữ số với 2 chữ số, nhớ hai hàng', 4.5, '386 + 57'),
 'C10': ('Cộng hai số 3 chữ số, có nhớ', 5.0, '468 + 375'),
 'C11': ('Trừ hai số 3 chữ số, có mượn', 5.5, '723 − 458'),
 'C12': ('Cộng 4 chữ số với 3 chữ số, hoặc chuỗi ba số', 6.5, '2457 + 386'),
 'C13': ('Cộng hai số 4 chữ số, có nhớ', 7.5, '4786 + 3459'),
 'C14': ('Trừ hai số 4 chữ số, có mượn', 8.0, '8213 − 4675'),
 'M1': ('Bảng nhân 2–5', 1.2, '4 × 7'),
 'M2': ('Bảng nhân 6–9', 1.6, '8 × 7'),
 'M3': ('Nhân 2 chữ số với 1 chữ số, không nhớ', 2.2, '23 × 3'),
 'M4': ('Nhân 11', 2.5, '23 × 11'),
 'M4a': ('Nhân 2 chữ số nhỏ với 3 hoặc 4, có nhớ', 2.8, '17 × 4'),
 'M5': ('Nhân 5 và nhân 25', 3.0, '36 × 25'),
 'M6': ('Nhân 2 chữ số với 1 chữ số, có nhớ', 3.2, '68 × 7'),
 'M7': ('Nhân hai số từ 12 đến 19', 4.5, '14 × 17'),
 'M8': ('Nhân hai số gần 100', 5.0, '97 × 96'),
 'M9': ('Nhân 3 chữ số với 1 chữ số', 5.5, '238 × 7'),
 'M10': ('Nhân hai số 2 chữ số', 7.0, '47 × 36'),
 'M11': ('Nhân hai số 2 chữ số lớn', 8.0, '87 × 76'),
 'M12': ('Nhân 3 chữ số với 2 chữ số', 11.0, '347 × 26'),
 'D1': ('Chia bảng 2–5', 1.5, '35 : 5'),
 'D2': ('Chia bảng 6–9', 2.0, '56 : 7'),
 'D3': ('Tìm số dư', 3.0, '47 : 6 dư mấy?'),
 'D4': ('Chia ra thương 2 chữ số', 3.5, '84 : 3'),
 'D4a': ('Chia 3 chữ số cho 1 chữ số, thương 31–79', 4.5, '252 : 4'),
 'D5': ('Chia 3 chữ số cho 1 chữ số', 5.0, '714 : 6'),
 'D6': ('Chia 3 chữ số cho 2 chữ số', 7.0, '864 : 24'),
 'D7': ('Chia 4 chữ số cho 2 chữ số', 9.0, '8736 : 24'),
 'P1': ('10% và 50% của số tròn', 2.0, '10% của 80'),
 'P2': ('25%, 75%, 20%', 3.0, '25% của 48'),
 'P3': ('Phân số của một số', 3.5, '3/4 của 36'),
 'P4': ('5% và 15%', 4.0, '15% của 60'),
 'P5': ('Phần trăm bất kỳ', 6.0, '35% của 240'),
 'P6': ('Tăng/giảm phần trăm', 6.0, '150 tăng 20%'),
 'P7': ('Tìm số gốc', 8.0, '30% của số nào là 45?'),
 'S1': ('Bình phương 3–12', 1.5, '11²'),
 'S2': ('Căn bậc hai (đến √144)', 2.5, '√81'),
 'S3': ('Lũy thừa của 2 (2⁷ đến 2¹¹)', 3.5, '2⁹'),
 'S4': ('Bình phương 13–25', 4.0, '17²'),
 'S5': ('Lập phương 3–10', 4.0, '7³'),
 'S6': ('Căn bậc hai (đến √625)', 5.0, '√441'),
 'S7': ('Bình phương 26–50', 7.0, '37²'),
 'S8': ('Căn bậc hai (đến √2500)', 7.0, '√1849'),
 'S9': ('Bình phương 51–99 và căn 4 chữ số', 9.0, '73², √5329'),
 'X1': ('Tìm số còn thiếu (1 chữ số)', 1.5, '6 + ? = 13'),
 'X2': ('Thứ tự phép tính', 3.0, '4 + 6 × 3'),
 'X3': ('Tìm số hạng còn thiếu (2 chữ số)', 3.0, '? + 27 = 64'),
 'X4': ('Tìm thừa số còn thiếu', 3.5, '7 × ? = 63'),
 'X5': ('Có ngoặc', 4.0, '(12 + 8) × 3'),
 'X5a': ('Có ngoặc rồi cộng/trừ thêm', 4.5, '(12 + 8) × 3 + 15'),
 'X6': ('Ba phép tính', 6.0, '6 × 7 − 24 : 3'),
 'X7': ('Nhân hai số cách đều một mốc', 6.5, '47 × 53'),
 'X8': ('Hỗn hợp lũy thừa và căn', 7.0, '13² − √144'),
 'X9': ('Nhiều tầng', 9.5, '(√196 + 6) × 15'),
 'T1': ('Chuỗi hai tầng', 12.0, '36 × 25 + √1764'),
}

def bar(d): return max(3.0, 2.6 * d)
def fmt(x):
    # làm tròn 1 chữ số, kiểu VN
    return f"{round(x + 1e-9, 1):.1f}".replace('.', ',') + 's'

# Mỗi bước: ('pair', A, B) | ('one', A) | ('on', [ids], [ids chương trước]) | ('trum',) | ('daitrum',)
CH = [
 ('Khởi động', [('pair','C1','M1'),('pair','C2','D1'),('on',['C1','M1','C2','D1'],[]),('pair','M2','X1'),('one','S1'),('on',['M2','X1','S1'],[]),('trum',)]),
 ('Qua chục', [('pair','C3','C4'),('pair','D2','M3'),('on',['C3','C4','D2','M3'],['M2']),('pair','C5','P1'),('pair','M4','S2'),('on',['C5','P1','M4','S2'],['S1']),('trum',)]),
 ('Nhớ và mượn', [('pair','C5a','C5b'),('pair','C6','C7'),('on',['C5a','C5b','C6','C7'],['C5']),('pair','M4a','M6'),('on',['M4a','M6'],['M3']),('trum',)]),
 ('Mẹo 25 và chia', [('pair','M5','P2'),('on',['M5','P2'],['P1']),('pair','D4','D3'),('one','X3'),('on',['D4','D3','X3'],['M6']),('trum',)]),
 ('Ba chữ số và ngoặc', [('pair','C8','C9'),('one','C9a'),('on',['C8','C9','C9a'],['C6']),('pair','X2','X5'),('one','X5a'),('on',['X2','X5','X5a'],['M6']),('trum',)]),
 ('Phân số và chia ba chữ số', [('pair','P3','P4'),('on',['P3','P4'],['P2']),('pair','X4','D4a'),('one','D5'),('on',['X4','D4a','D5'],['D4']),('trum',)]),
 ('Học thuộc và mẹo nhân', [('pair','S4','S6'),('pair','S3','S5'),('on',['S4','S6','S3','S5'],['S2']),('pair','M7','M8'),('on',['M7','M8'],['S4']),('trum',)]),
 ('Phép lớn và phần trăm bất kỳ', [('pair','C10','C11'),('pair','M9','X6'),('on',['C10','C11','M9','X6'],['D5']),('pair','P5','P6'),('on',['P5','P6'],['P4']),('trum',)]),
 ('Nhân chia hai chữ số', [('pair','M10','D6'),('pair','S7','S8'),('on',['M10','D6','S7','S8'],['S4']),('pair','X7','C12'),('on',['X7','C12'],['M8']),('trum',)]),
 ('Bốn chữ số và tìm số gốc', [('pair','C13','C14'),('pair','M11','X8'),('on',['C13','C14','M11','X8'],['M10']),('one','P7'),('on',['P7'],['P5','P6']),('trum',)]),
 ('Đỉnh', [('pair','M12','D7'),('one','S9'),('on',['M12','D7','S9'],['S7']),('pair','X9','T1'),('on',['X9','T1'],['X8']),('trum',),('daitrum',)]),
]

where = {}
for ci,(t,steps) in enumerate(CH,1):
    for st in steps:
        if st[0]=='pair': where[st[1]]=ci; where[st[2]]=ci
        if st[0]=='one': where[st[1]]=ci
missing = set(S)-set(where); extra=set(where)-set(S)
assert not missing and not extra, (missing, extra)

def mastery(i): return ('Thành thạo', fmt(bar(S[i][1])))
def speed(i): return ('Tốc độ', fmt(0.6*bar(S[i][1])))

out=[]; total=0; summary=[]
for ci,(t,steps) in enumerate(CH,1):
    rows=[]; dang=[]
    def add(name, loai, ex, moc): rows.append((name,loai,ex,moc))
    for st in steps:
        k=st[0]
        if k=='pair':
            a,b=st[1],st[2]
            add(S[a][0]+' 🆕','Thành thạo',S[a][2],fmt(bar(S[a][1])))
            add(S[b][0]+' 🆕','Thành thạo',S[b][2],fmt(bar(S[b][1])))
            add(S[a][0],'Tốc độ','',fmt(0.6*bar(S[a][1])))
            add(S[b][0],'Tốc độ','',fmt(0.6*bar(S[b][1])))
            dang+= [a,b]
        elif k=='one':
            a=st[1]
            add(S[a][0]+' 🆕','Thành thạo',S[a][2],fmt(bar(S[a][1])))
            add(S[a][0],'Tốc độ','',fmt(0.6*bar(S[a][1])))
            dang.append(a)
        elif k=='on':
            n = sum(1 for r in rows if r[0].startswith('**ÔN'))+1
            cur = '; '.join(S[x][0].lower() if False else S[x][0] for x in st[1])
            prev = ''.join(f'; + {S[x][0]} (chương {where[x]})' for x in st[2])
            add(f'**ÔN {n}:** {cur}{prev}','Trộn','','mốc Thành thạo')
        elif k=='trum':
            add(f'**TRÙM:** trộn cả {len(dang)} dạng chương {ci}','Trộn','','mốc Thành thạo')
        elif k=='daitrum':
            add('**ĐẠI TRÙM:** dạng khó nhất của mỗi mạch trên toàn bản đồ','Trộn','','mốc Thành thạo')
    total+=len(rows)
    summary.append((ci,t,len(dang),len(rows)))
    out.append(f"### Chương {ci} · {t}: {len(dang)} dạng, {len(rows)} màn\n")
    out.append("| Màn | Dạng | Loại | Câu ví dụ | Mốc mỗi câu |\n|---|---|---|---|---|")
    for i,r in enumerate(rows,1): out.append(f"| {i} | {r[0]} | {r[1]} | {r[2]} | {r[3]} |")
    out.append("")
open(sys.argv[1],'w').write('\n'.join(out))
print(total); print(summary)

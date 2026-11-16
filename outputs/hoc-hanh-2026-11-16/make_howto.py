""""Xem cách làm" cho 12 dạng mới (39 nấc), cùng định dạng với "Hiểu cách làm" của thư viện luyện tập
(learning-library.json: prompt, answer, intro, nodes[{id, expression, value, label, why, dependsOn}], kind 'steps').
Người chơi tự điền từng bước; {nX} là kết quả bước trước; □ là chỗ cần điền trong bước "tìm số còn thiếu".
Mỗi bước được tính lại để chắc đúng. Draft 16/11/2026, chờ Huy duyệt trước production.
Chạy: python3 -I make_howto.py → hoc-hanh-howto-moi.json + hoc-hanh-howto-moi.md"""
import json, os, re

# (nấc, câu ví dụ, đáp án, ý chính, [(biểu thức, câu hỏi của bước, vì sao)])
H = [
 ('A_TRON.1', '40 + 30', 70, 'Bỏ số 0 đi, cộng số chục, rồi gắn số 0 lại.', [
   ('4 + 3', 'Cộng số chục', '40 là 4 chục, 30 là 3 chục.'),
   ('{n1} × 10', 'Gắn lại số 0', 'Có bao nhiêu chục thì nhân 10.')]),
 ('A_TRON.2', '90 − 40', 50, 'Bỏ số 0 đi, trừ số chục, rồi gắn số 0 lại.', [
   ('9 − 4', 'Trừ số chục', '90 là 9 chục, 40 là 4 chục.'),
   ('{n1} × 10', 'Gắn lại số 0', 'Có bao nhiêu chục thì nhân 10.')]),
 ('A_TRON.3', '800 − 300', 500, 'Bỏ hai số 0 đi, tính số trăm, rồi gắn lại.', [
   ('8 − 3', 'Trừ số trăm', '800 là 8 trăm, 300 là 3 trăm.'),
   ('{n1} × 100', 'Gắn lại hai số 0', 'Có bao nhiêu trăm thì nhân 100.')]),
 ('A_TRON.4', '350 + 470', 820, 'Đếm theo chục: bỏ số 0, cộng, rồi gắn số 0 lại.', [
   ('35 + 47', 'Cộng số chục', '350 là 35 chục, 470 là 47 chục.'),
   ('{n1} × 10', 'Gắn lại số 0', 'Có bao nhiêu chục thì nhân 10.')]),
 ('A_BU.1', '10 − 7', 3, 'Hai số cộng lại bằng 10 là một cặp: 1–9, 2–8, 3–7, 4–6, 5–5.', [
   ('7 + □ = 10', '7 đi cặp với số nào để thành 10?', 'Lấy 10 trừ 7 cũng là tìm cặp của 7.')]),
 ('A_BU.2', '100 − 30', 70, 'Nghĩ theo chục: 100 là 10 chục.', [
   ('3 + □ = 10', '3 chục đi cặp với mấy chục để thành 10 chục?', 'Cặp bù 10 của 3.'),
   ('{n1} × 10', 'Gắn lại số 0', '7 chục là 70.')]),
 ('A_BU.3', '100 − 37', 63, 'Bù 100: hàng chục cộng lại ra 9, hàng đơn vị cộng lại ra 10.', [
   ('3 + □ = 9', 'Hàng chục: 3 đi với mấy để ra 9?', 'Chỉ cần ra 9 vì hàng đơn vị sẽ góp thêm 1 chục.'),
   ('7 + □ = 10', 'Hàng đơn vị: 7 đi với mấy để ra 10?', 'Cặp bù 10 của 7.'),
   ('{n1} × 10 + {n2}', 'Ghép chục và đơn vị', '6 chục và 3 đơn vị.')]),
 ('A_BU.4', '1000 − 465', 535, 'Bù 1000: hàng trăm và hàng chục ra 9, hàng đơn vị ra 10.', [
   ('4 + □ = 9', 'Hàng trăm: 4 đi với mấy để ra 9?', 'Hai hàng đầu chỉ cần ra 9.'),
   ('6 + □ = 9', 'Hàng chục: 6 đi với mấy để ra 9?', 'Hai hàng đầu chỉ cần ra 9.'),
   ('5 + □ = 10', 'Hàng đơn vị: 5 đi với mấy để ra 10?', 'Hàng cuối ra 10.'),
   ('{n1} × 100 + {n2} × 10 + {n3}', 'Ghép lại', '5 trăm, 3 chục, 5 đơn vị.')]),
 ('A_10.1', '47 × 100', 4700, 'Nhân 10, 100, 1000 là viết thêm 1, 2, 3 số 0 vào sau.', [
   ('47 × 10', 'Nhân 10: thêm một số 0', 'Nhân 10 là thêm một số 0.'),
   ('{n1} × 10', 'Nhân 10 lần nữa: thêm số 0 thứ hai', '× 100 = × 10 hai lần.')]),
 ('A_10.2', '3200 ÷ 100', 32, 'Chia 10, 100, 1000 là bỏ bớt 1, 2, 3 số 0 ở cuối.', [
   ('3200 ÷ 10', 'Chia 10: bỏ một số 0', 'Chia 10 là bỏ một số 0 ở cuối.'),
   ('{n1} ÷ 10', 'Chia 10 lần nữa: bỏ số 0 thứ hai', '÷ 100 = ÷ 10 hai lần.')]),
 ('A_10.3', '23 × 30', 690, 'Nhân số tròn chục: nhân phần không có số 0 trước, rồi thêm số 0.', [
   ('23 × 3', 'Nhân với 3 trước', '30 là 3 chục.'),
   ('{n1} × 10', 'Thêm số 0', 'Trả lại số 0 của 30.')]),
 ('A_DOI.1', '2 × 34', 68, 'Nhân đôi phần chục và phần đơn vị riêng, rồi cộng lại.', [
   ('2 × 30', 'Nhân đôi phần chục', '34 gồm 30 và 4.'),
   ('2 × 4', 'Nhân đôi phần đơn vị', '34 gồm 30 và 4.'),
   ('{n1} + {n2}', 'Cộng hai phần', 'Gộp đủ hai phần vừa tính.')]),
 ('A_DOI.2', '2 × 68', 136, 'Nhân đôi phần chục và phần đơn vị riêng, rồi cộng lại.', [
   ('2 × 60', 'Nhân đôi phần chục', '68 gồm 60 và 8.'),
   ('2 × 8', 'Nhân đôi phần đơn vị', '68 gồm 60 và 8.'),
   ('{n1} + {n2}', 'Cộng hai phần', 'Gộp đủ hai phần vừa tính.')]),
 ('A_DOI.3', '74 ÷ 2', 37, 'Chia đôi phần chục và phần đơn vị riêng, rồi cộng lại.', [
   ('70 ÷ 2', 'Chia đôi phần chục', '74 gồm 70 và 4.'),
   ('4 ÷ 2', 'Chia đôi phần đơn vị', '74 gồm 70 và 4.'),
   ('{n1} + {n2}', 'Cộng hai nửa', 'Gộp đủ hai phần vừa tính.')]),
 ('A_DOI.4', '2 × 246', 492, 'Tách số thành phần trăm và phần còn lại, nhân đôi từng phần.', [
   ('2 × 200', 'Nhân đôi phần trăm', '246 gồm 200 và 46.'),
   ('2 × 46', 'Nhân đôi phần còn lại', '246 gồm 200 và 46.'),
   ('{n1} + {n2}', 'Cộng hai phần', 'Gộp đủ hai phần vừa tính.')]),
 ('A_9.1', '37 × 9', 333, '× 9 = × 10 rồi bớt đi một lần số đó.', [
   ('37 × 10', 'Nhân 10 trước', '9 = 10 − 1.'),
   ('{n1} − 37', 'Bớt đi một lần 37', 'Nhân 10 là thừa một lần 37.')]),
 ('A_9.2', '24 × 99', 2376, '× 99 = × 100 rồi bớt đi một lần số đó.', [
   ('24 × 100', 'Nhân 100 trước', '99 = 100 − 1.'),
   ('{n1} − 24', 'Bớt đi một lần 24', 'Nhân 100 là thừa một lần 24.')]),
 ('A_SQ5.1', '35²', 1225, 'Số tận cùng 5: lấy chữ số đầu nhân số liền sau nó, rồi viết 25 vào sau.', [
   ('3 × 4', 'Chữ số đầu nhân số liền sau', 'Chữ số đầu là 3, số liền sau là 4.'),
   ('{n1} × 100 + 25', 'Viết 25 vào sau', 'Viết 25 vào sau = nhân 100 rồi cộng 25.')]),
 ('A_SQ5.2', '75²', 5625, 'Số tận cùng 5: lấy chữ số đầu nhân số liền sau nó, rồi viết 25 vào sau.', [
   ('7 × 8', 'Chữ số đầu nhân số liền sau', 'Chữ số đầu là 7, số liền sau là 8.'),
   ('{n1} × 100 + 25', 'Viết 25 vào sau', 'Viết 25 vào sau = nhân 100 rồi cộng 25.')]),
 ('A_SUM.1', '7 + 8 + 3', 18, 'Tìm hai số cộng ra 10, cộng trước.', [
   ('7 + 3', 'Cộng cặp ra 10 trước', '7 và 3 là cặp bù 10.'),
   ('{n1} + 8', 'Cộng số còn lại', 'Cộng vào số tròn chục rất nhanh.')]),
 ('A_SUM.2', '7 + 8 + 3 + 2', 20, 'Ghép thành các cặp cộng ra 10.', [
   ('7 + 3', 'Cặp thứ nhất ra 10', '7 và 3 là cặp bù 10.'),
   ('8 + 2', 'Cặp thứ hai ra 10', '8 và 2 là cặp bù 10.'),
   ('{n1} + {n2}', 'Cộng hai cặp', '10 + 10.')]),
 ('A_SUM.3', '25 + 38 + 15', 78, 'Tìm hai số cộng ra số tròn chục, cộng trước.', [
   ('25 + 15', 'Cộng cặp ra số tròn chục', '5 và 5 ghép thành 10.'),
   ('{n1} + 38', 'Cộng số còn lại', 'Cộng vào số tròn chục rất nhanh.')]),
 ('B_DV.1', '3 km 250 m', 3250, 'Đổi phần lớn sang đơn vị nhỏ, rồi cộng phần lẻ. 1 km = 1000 m, 1 kg = 1000 g, 1 m = 100 cm.', [
   ('3 × 1000', 'Đổi 3 km ra mét', '1 km = 1000 m.'),
   ('{n1} + 250', 'Cộng phần mét lẻ', 'Gộp đủ hai phần.')]),
 ('B_DV.2', '2 giờ 15 phút', 135, 'Đổi giờ ra phút rồi cộng phần phút lẻ. 1 giờ = 60 phút.', [
   ('2 × 60', 'Đổi 2 giờ ra phút', '1 giờ = 60 phút.'),
   ('{n1} + 15', 'Cộng phần phút lẻ', 'Gộp đủ hai phần.')]),
 ('B_DV.3', '180 phút', 3, 'Mỗi 60 phút là 1 giờ: đếm xem có mấy lần 60.', [
   ('60 × □ = 180', 'Mấy lần 60 phút thì được 180 phút?', '1 giờ = 60 phút.')]),
 ('B_DV.4', '3,5 km', 3500, 'Đổi phần nguyên và phần sau dấu phẩy riêng rồi cộng. 0,5 km là một nửa của 1000 m.', [
   ('3 × 1000', 'Đổi phần nguyên 3 km', '1 km = 1000 m.'),
   ('1000 ÷ 2', 'Đổi 0,5 km', '0,5 là một nửa.'),
   ('{n1} + {n2}', 'Cộng hai phần', 'Gộp đủ hai phần.')]),
 ('B_TG.1', '8:15 → 8:50', 35, 'Cùng một giờ: lấy phút sau trừ phút trước.', [
   ('50 − 15', 'Lấy phút sau trừ phút trước', 'Cùng là 8 giờ nên chỉ trừ phút.')]),
 ('B_TG.2', '8:40 → 9:15', 35, 'Đi tới giờ tròn trước, rồi đi tiếp.', [
   ('60 − 40', 'Từ 8:40 tới 9:00 là mấy phút?', 'Một giờ có 60 phút.'),
   ('{n1} + 15', 'Thêm 15 phút từ 9:00 tới 9:15', 'Gộp hai đoạn.')]),
 ('B_TG.3', '8:40 → 10:15', 95, 'Đi tới giờ tròn, rồi đi từng giờ, rồi đi tiếp.', [
   ('60 − 40', 'Từ 8:40 tới 9:00 là mấy phút?', 'Một giờ có 60 phút.'),
   ('{n1} + 60', 'Thêm 1 giờ tới 10:00', '1 giờ = 60 phút.'),
   ('{n2} + 15', 'Thêm 15 phút tới 10:15', 'Gộp các đoạn.')]),
 ('C_TIMX.1', '? ÷ 4 = 13', 52, 'Làm ngược: số bị chia = thương × số chia.', [
   ('13 × 4', 'Nhân ngược lại', 'Chia 4 được 13 thì số ban đầu là 13 × 4.')]),
 ('C_TIMX.2', '3 × ? + 5 = 26', 7, 'Làm ngược từ ngoài vào: bỏ phần cộng trước, rồi chia.', [
   ('26 − 5', 'Bỏ phần cộng 5', '3 × ? phải bằng 26 bớt 5.'),
   ('{n1} ÷ 3', 'Chia cho 3', '3 × ? = 21.')]),
 ('C_TIMX.3', '5 × ? − 7 = 38', 9, 'Làm ngược từ ngoài vào: trả lại phần đã trừ, rồi chia.', [
   ('38 + 7', 'Trả lại 7 đã trừ', '5 × ? phải bằng 38 thêm 7.'),
   ('{n1} ÷ 5', 'Chia cho 5', '5 × ? = 45.')]),
 ('C_DU.1', 'Dư của 472 ÷ 9', 4, 'Cộng các chữ số; tổng chia 9 dư bao nhiêu thì số đó cũng dư bấy nhiêu.', [
   ('4 + 7 + 2', 'Cộng các chữ số', 'Số dư khi chia 9 không đổi.'),
   ('{n1} − 9', 'Tổng còn từ 9 trở lên thì bớt 9', '13 bớt 9 còn 4, nhỏ hơn 9 là số dư.')]),
 ('C_DU.2', 'Dư của 583 ÷ 3', 1, 'Cộng các chữ số; tổng chia 3 dư bao nhiêu thì số đó cũng dư bấy nhiêu.', [
   ('5 + 8 + 3', 'Cộng các chữ số', 'Số dư khi chia 3 không đổi.'),
   ('{n1} − 15', 'Bớt số chia hết cho 3 gần nhất (15)', '16 bớt 15 còn 1.')]),
 ('C_DU.3', 'Dư của 4782 ÷ 9', 3, 'Cộng các chữ số; tổng chia 9 dư bao nhiêu thì số đó cũng dư bấy nhiêu.', [
   ('4 + 7 + 8 + 2', 'Cộng các chữ số', 'Số dư khi chia 9 không đổi.'),
   ('{n1} − 18', 'Bớt số chia hết cho 9 gần nhất (18)', '21 bớt 18 còn 3.')]),
 ('C_TBC.1', '12 và 18', 15, 'Trung bình cộng: cộng hết lại rồi chia cho số các số.', [
   ('12 + 18', 'Cộng hai số', 'Gộp hết lại.'),
   ('{n1} ÷ 2', 'Chia cho 2', 'Có 2 số.')]),
 ('C_TBC.2', '12, 15, 18', 15, 'Các số cách đều nhau thì trung bình là số ở giữa.', [
   ('12 + 15 + 18', 'Cộng ba số', 'Gộp hết lại.'),
   ('{n1} ÷ 3', 'Chia cho 3', 'Có 3 số. Kết quả đúng bằng số ở giữa.')]),
 ('C_TBC.3', '14, 17, 23', 18, 'Trung bình cộng: cộng hết lại rồi chia cho số các số.', [
   ('14 + 17 + 23', 'Cộng ba số', 'Gộp hết lại.'),
   ('{n1} ÷ 3', 'Chia cho 3', 'Có 3 số.')]),
 ('C_TBC.4', '12, 15, 18, 23', 17, 'Trung bình cộng: cộng hết lại rồi chia cho số các số.', [
   ('12 + 15 + 18 + 23', 'Cộng bốn số', 'Gộp hết lại.'),
   ('{n1} ÷ 4', 'Chia cho 4', 'Có 4 số.')]),
]
LABEL = {'B_DV.1': 'Đổi ra mét', 'B_DV.2': 'Đổi ra phút', 'B_DV.3': 'Đổi ra giờ', 'B_DV.4': 'Đổi ra mét',
         'B_TG.1': 'Từ 8:15 đến 8:50 là bao nhiêu phút?', 'B_TG.2': 'Từ 8:40 đến 9:15 là bao nhiêu phút?', 'B_TG.3': 'Từ 8:40 đến 10:15 là bao nhiêu phút?',
         'C_TBC.1': 'Trung bình cộng', 'C_TBC.2': 'Trung bình cộng', 'C_TBC.3': 'Trung bình cộng', 'C_TBC.4': 'Trung bình cộng'}

def ev(expr, vals):
    e = re.sub(r'\{(n\d+)\}', lambda m: str(vals[m.group(1)]), expr)
    if '□' in e:  # a op □ = c  → tìm □
        left, right = e.split('='); c = int(right)
        for x in range(0, 100000):
            if eval(left.replace('□', str(x)).replace('×', '*').replace('÷', '/').replace('−', '-')) == c: return x
        raise ValueError(expr)
    v = eval(e.replace('×', '*').replace('÷', '/').replace('−', '-'))
    assert v == int(v), expr; return int(v)

out = []
for nid, prompt, ans, intro, steps in H:
    vals, nodes = {}, []
    for i, (expr, label, why) in enumerate(steps, 1):
        v = ev(expr, vals); vals[f'n{i}'] = v
        nodes.append(dict(id=f'n{i}', expression=expr, value=v, label=label, why=why, dependsOn=re.findall(r'\{(n\d+)\}', expr)))
    assert nodes[-1]['value'] == ans, (nid, nodes[-1]['value'], ans)
    out.append(dict(nac=nid, prompt=prompt, promptLabel=LABEL.get(nid), answer=ans, intro=intro, nodes=nodes, kind='steps', status='Draft 16/11, chờ Huy duyệt'))
here = os.path.dirname(os.path.abspath(__file__))
json.dump(out, open(os.path.join(here, 'hoc-hanh-howto-moi.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
md = ['# "Xem cách làm" 12 dạng mới (Draft, chờ Huy duyệt)', '', 'Cùng kiểu "Hiểu cách làm" của thư viện luyện tập: người chơi tự điền từng bước. {nX} là kết quả bước trước.', '']
for h in out:
    md.append(f"## {h['nac']} · {h['prompt']}" + (f" ({h['promptLabel']})" if h['promptLabel'] else '') + f" = {h['answer']}")
    md.append(f"_{h['intro']}_")
    for n in h['nodes']:
        md.append(f"{n['id'][1:]}. **{n['label']}** — `{n['expression']}` = {n['value']} · {n['why']}")
    md.append('')
open(os.path.join(here, 'hoc-hanh-howto-moi.md'), 'w', encoding='utf-8').write('\n'.join(md))
print(len(out), 'nấc')

from pathlib import Path
import json, math, re, ast, operator
OUT=Path(__file__).resolve().parent
HUB=OUT.parent.parent
BANK=json.loads((OUT/'source-bank.json').read_text())
INV=json.loads((HUB/'outputs/practice-grouping-audit-2026-10-24/inventory-staging.json').read_text())
SOURCES={s['id']:s for s in BANK['sources']}
units=[]
def step(title, expr, why, error):
 return dict(title=title,expression=expr,why=why,error=error)
def add(id,title,sources,method,prompt,idea,visual,steps,retry,variants,prereq='',domain=None,finite=None):
 if isinstance(sources,str): sources=[sources]
 units.append(dict(id=id,title=title,sources=sources,method=method,prompt=prompt,idea=idea,visual=visual,steps=steps,retry=retry,variants=variants,prerequisites=prereq or 'Có thể mở ngay phần hướng dẫn; kiến thức nền được gợi ý khi cần, không khóa bằng log cá nhân.',domain=domain,finite=finite,status='Draft — chờ Huy review'))
# Cộng, trừ: giữ cùng một ví dụ xuyên suốt, không dùng biến a/b thay cho hướng dẫn.
add('C1','Cộng một chữ số','C1','main','8 + 7','Làm đầy một chục trước. Trong 7, lấy 2 để 8 thành 10; còn 5 thì cộng tiếp.','Hai nhóm 8 và 7 chấm; kéo 2 chấm sang lấp khung 10, còn 5 chấm bên ngoài.',[
 step('Làm đầy 10','8 + 2 = 10','8 còn thiếu 2 để thành 10; tách 7 thành 2 và 5.','Đừng cộng cả 7 rồi cộng thêm 5; 5 là phần còn lại của 7.'),
 step('Cộng phần còn lại','10 + 5 = 15','Đã dùng 2 trong 7, chỉ còn 5.','Kiểm tra 2 + 5 = 7 trước khi cộng nốt.')],'6 + 8 = 14','Cặp cộng đôi 6+6; tổng dưới 10; tổng đúng 10; vượt 10.','Đếm nhóm nhỏ. Không bắt người chơi đếm từng chấm ở bài đo.')
add('C2','Cộng thêm số nhỏ, không qua chục','C2','main','32 + 5','Giữ nguyên 3 chục. Chỉ cộng 5 vào 2 đơn vị rồi ghép lại.','3 thanh chục giữ nguyên; 2 ô đơn vị nhận thêm 5 ô.',[
 step('Cộng đơn vị','2 + 5 = 7','2 đơn vị và 5 đơn vị thành 7, chưa đủ một chục.','5 chỉ cộng vào đơn vị, không biến 3 chục thành 8 chục.'),
 step('Ghép lại','30 + 7 = 37','30 được giữ nguyên suốt lượt tính.','7 là phần đơn vị; đáp án cả phép là 37, không phải 7.')],'43 + 6 = 49','Đơn vị ban đầu 1–7; tổng đơn vị tối đa 9. Không sinh câu có nhớ.')
add('C3','Cộng qua hàng chục','C3','main','16 + 7','Lấy 4 trong 7 để đến 20, rồi cộng 3 còn lại.','Trục số 16 →20 (+4) →23 (+3), ngoặc dưới 4+3=7.',[
 step('Đến chục tiếp theo','16 + 4 = 20','16 thiếu 4 để thành 20.','20 mới là mốc giữa đường; vẫn còn 3 chưa cộng.'),
 step('Cộng nốt','20 + 3 = 23','7 đã dùng 4, còn 3.','Không cộng lại 7 sau khi đã dùng 4.')],'27 + 6 = 33','Câu dừng đúng chục như 12+8 và câu còn phần dư như16+7; không chỉ minh họa câu dừng ở mốc.')
add('C4','Trừ qua hàng chục','C4','main','32 − 7','Lùi 2 để đến 30, rồi lùi thêm 5 còn lại của 7.','Trục số mũi tên sang trái:32→30(−2)→25(−5).',[
 step('Lùi đến chục','32 − 2 = 30','2 là phần đơn vị của 32.','Trừ 2 rồi chỉ còn trừ 5, không trừ tiếp cả 7.'),
 step('Trừ phần còn lại','30 − 5 = 25','7 gồm 2 và 5.','Đi sang trái từ30; cộng5 sẽ đi sai chiều.')],'41 − 6 = 35','Có số tròn chục ban đầu như40−7; khi đơn vị0, bỏ thao tác trừ0 và đi thẳng đến bước cần làm.')
# Các phép nhiều hàng: chia số thứ hai thành phần theo hàng, không làm mất nhớ/mượn ở kết quả đang giữ.
def place(id,title,a,b,subtract=False):
 sign='−' if subtract else '+'
 parts=[int(c)*10**p for p,c in reversed(list(enumerate(str(b)[::-1]))) if c!='0']
 v=a; st=[]; labels={1:'đơn vị',10:'chục',100:'hàng trăm',1000:'nghìn'}
 for part in parts:
  n=v-part if subtract else v+part
  label=labels[10**(len(str(part))-1)]
  st.append(step(('Trừ' if subtract else 'Cộng')+' phần '+label,f'{v} {sign} {part} = {n}',f'Tách {b} theo hàng; giữ kết quả {n} cho thao tác tiếp theo.',f'Phần đang xử lý là {part}, không phải chữ số {str(part)[0]}. Nếu qua hàng, giữ đầy đủ kết quả mới trước khi tính tiếp.'))
  v=n
 retry=f'{a+10} {sign} {b} = {v+10}'
 add(id,title,id,'main',f'{a} {sign} {b}',f'Tách {b} thành '+ ' và '.join(map(str,parts))+f'. {"Trừ" if subtract else "Cộng"} lần lượt, luôn dùng kết quả vừa tìm được.','Thẻ số theo hàng, phần nào đang tính tô vàng; dòng kết quả chạy được giữ ngay bên dưới.',st,retry,'Phủ câu nhớ/mượn ở đơn vị, chục và nhiều hàng theo đúng miền nguồn. Có chữ số0 thì không tạo bước cộng/trừ0.','Cộng/trừ qua chục. Với mượn qua0, mở ví dụ bổ sung cách đổi1trăm thành10chục.')
place('C5','Cộng hai số không nhớ',34,25)
place('C5a','Trừ hai số không mượn',76,32,True)
place('C5b','Cộng hai số nhỏ có nhớ',27,18)
place('C6','Cộng hai số có nhớ',68,57)
place('C7','Trừ hai số có mượn',72,38,True)
place('C8','Cộng số ba chữ số với số hai chữ số',268,47)
place('C9','Trừ số hai chữ số khỏi số ba chữ số',432,57,True)
place('C9a','Cộng có nhớ liên tiếp hai hàng',286,78)
place('C10','Cộng hai số ba chữ số',268,157)
place('C11','Trừ hai số ba chữ số',532,278,True)
place('C12-add','Cộng số bốn chữ số với số ba chữ số',2348,576)
units[-1]['sources']=['C12'];units[-1]['id']='C12-add'
add('C12-chain','Cộng rồi trừ trong chuỗi ba số','C12','−(+(n,n),n)','320 + 180 − 175','Cộng và trừ cùng mức ưu tiên: đi từ trái sang phải, giữ kết quả ở mỗi chặng.','Ba thẻ nối tiếp; khung320+180 sáng trước, sau đó thay bằng500.',[
 step('Cộng hai số đầu','320 + 180 = 500','Chưa lấy180−75 trước; đang đi theo thứ tự trái sang phải.','Không tính riêng180−75 rồi bỏ320.'),
 step('Trừ số cuối','500 − 175 = 325','Thay320+180 bằng500 rồi tính tiếp.','Kết quả bước1 là500, không phải đáp án cuối.')],'340 + 160 − 185 = 315','Phủ tổng đầu tròn và không tròn; số trừ qua chục; không gộp với bài cộng bốn chữ số.')
place('C13','Cộng hai số bốn chữ số',3687,2548)
place('C14','Trừ hai số bốn chữ số',5023,2786,True)
# Bảng nhân và nhân tách số.
for id,lo,hi,a,b in [('M1',2,5,4,7),('M2',6,9,7,8)]:
 add(id,f'Bảng nhân {lo}–{hi}',id,'main',f'{a} × {b}',f'{a} × {b} là {a} nhóm, mỗi nhóm {b}. Có thể lấy một nhóm quen thuộc trước rồi thêm các nhóm còn lại.','Mảng chấm theo hàng; khoanh5 hàng đầu khi dùng mốc5, phần còn lại khác màu.',[
 step('Dùng nhóm quen thuộc',f'{a if a<5 else 5} × {b} = {(a if a<5 else 5)*b}', 'Bắt đầu từ số nhóm có thể hình dung hoặc nhớ chắc.', 'Hai số là số nhóm và số trong mỗi nhóm; không cộng chúng để thay phép nhân.'),
 *([] if a<5 else [step('Thêm số nhóm còn lại',f'2 × {b} = {2*b}','7 nhóm gồm5nhóm và2nhóm.','Mốc5chưa đủ7nhóm; còn2nhóm.'),step('Gộp các nhóm',f'{5*b} + {2*b} = {7*b}','Gộp số chấm của cả7nhóm.','Gộp hai tích; không nhân hai tích với nhau.')])],f'{a} × {b-1} = {a*(b-1)}','Hoán đổi thừa số để nhìn cùng mảng theo chiều khác. Mỗi cặp vẫn là một fact, không dùng đảo chiều để giả tăng kho.')
# helper nhân phân phối có dẫn giải cách làm tích con, không coi tích con khó là kiến thức đã biết.
def multiply(id,title,a,b,split_right=False):
 split=b if split_right else a;other=a if split_right else b
 parts=[int(c)*10**p for p,c in reversed(list(enumerate(str(split)[::-1]))) if c!='0']
 st=[]; products=[]
 for part in parts:
  val=part*other;products.append(val)
  if part>=10:
   base=10**(len(str(part))-1);digit=part//base
   explanation=f'{part} là {digit} phần {base}. Tính {digit} × {other} trước rồi nhân với {base}. Nếu tích con còn khó, tiếp tục tách {other} theo hàng ngay trong hướng dẫn.'
  else: explanation=f'Tính {part} × {other}; có thể tách {other} thành chục và đơn vị rồi cộng hai tích.'
  st.append(step(f'Nhân phần {part}',f'{part} × {other} = {val}',explanation,'Giữ giá trị hàng: nhân với30là gấp3rồi gấp10. Không dùng kết quả nhân3thay cho nhân30.'))
 total=products[0]
 for p in products[1:]:
  st.append(step('Cộng các tích',f'{total} + {p} = {total+p}','Mỗi phần của số ban đầu đã được nhân đúng một lần.','Cộng toàn bộ tích thành phần, không bỏ phần nhỏ hoặc nhân chúng với nhau.'));total+=p
 add(id,title,id,'main',f'{a} × {b}',f'Tách {split} thành '+ ' và '.join(map(str,parts))+f'. Nhân từng phần với {other}, rồi cộng các tích.','Hình chữ nhật chia thành các dải theo giá trị hàng. Mỗi dải ghi cả chiều dài, chiều rộng và diện tích.',st,f'{a+1} × {b} = {(a+1)*b}','Phủ không nhớ/có nhớ theo miền nguồn; số có0; tích3/4/5chữ số khi có. Tích con khó luôn có thể mở tách tiếp.','Bảng nhân; cộng nhiều hàng. Không tạo gate phụ nếu kho tích con quá nhỏ.')
multiply('M3','Nhân hai chữ số không nhớ',23,3)
add('M4','Nhân11','M4','main','34 × 11','11 gồm10và1: lấy34mười lần, rồi cộng thêm34một lần nữa.','10ô vàng mỗi ô34 +1ô xanh34; gom thành340+34. Hai phần gắn cùng số34.',[
 step('Nhân10','34 × 10 = 340','Mười lần34là340.','Nhân10không phải cộng10;34+10không phải bước này.'),
 step('Cộng thêm số ban đầu','340 + 34 = 374','Đã lấy10lần, thêm1lần sẽ đủ11lần.','Thêm34, không thêm11hoặc chỉ thêm4.')],'47 × 11 = 517','Không nhớ và có nhớ khi cộng; số tròn chục; kết quả4chữ số. Bước3là làm thẳng34×11không lộ340.','Nhân10và cộng hai số; giải thích cộng340+34ngay trong bước nếu cần.')
multiply('M4a','Nhân số hai chữ số nhỏ có nhớ',27,3)
for id,factor,n,div,shift in [('M5-25',25,36,4,100),('M5-5',5,246,2,10)]:
 st=[]
 if div==4:
  st=[step('Chia đôi lần đầu',f'{n} ÷ 2 = {n//2}','Bốn phần bằng nhau có thể chia bằng hai lần chia đôi.','Một lần chia đôi mới là một nửa, chưa phải một phần tư.'),step('Chia đôi lần nữa',f'{n//2} ÷ 2 = {n//4}','Bây giờ đã chia thành bốn phần.','Tiếp tục chia kết quả lần đầu, không chia lại số ban đầu.')]
 else:st=[step('Chia đôi',f'{n} ÷ 2 = {n//2}','5bằng một nửa của10; đổi thứ tự để chia trước cho dễ.','Số đã chia đôi vẫn cần nhân10.')]
 st.append(step(f'Nhân{shift}',f'{n//div} × {shift} = {n*factor}',f'{factor} = {shift} ÷ {div}; hai thao tác cho đúng cùng kết quả.','Không nhân tiếp với25hoặc5sau khi đã đổi cách tính.'))
 add(id,f'Nhân{factor} bằng chia trước', 'M5',f'times{factor}',f'{n} × {factor}',f'Vì {factor} là {shift}/{div}, chia {n} cho {div} trước rồi nhân{shift}.',f'Dải{shift}phần chia thành{div}nhóm bằng nhau; chọn một nhóm, nối với hai thao tác chia rồi nhân.',st,f'{40 if factor==25 else 248} × {factor} = {(40 if factor==25 else 248)*factor}','Chỉ sinh số chia hết cho4(×25) hoặc số chẵn(×5) theo nguồn; hai dạng không dùng chung thành tích.')
multiply('M6','Nhân hai chữ số có nhớ',68,7)
multiply('M7','Nhân các số từ12đến19',17,18,True)
add('M8','Nhân các số gần100','M8','main','97 × 96','96ít hơn100là4. Tính97×100rồi bớt97×4. Nếu thừa số lớn hơn100thì cộng phần hơn.','Hình chữ nhật97×100; gạch bỏ dải97×4. Nút đổi ví dụ103×104hiện dải cộng thêm.',[
 step('Lấy mốc100','97 × 100 = 9700','Tạo một tích tròn dễ nhớ.','Đây là tích với100, chưa phải với96.'),
 step('Tính phần bớt','97 × 4 = 388','100−96=4; có4nhóm97thừa. Tách97thành90+7nếu cần.','Phần bớt là97×4, không chỉ là4.'),
 step('Bù lại','9700 − 388 = 9312','Bớt đúng dải thừa vừa tính.','96<100nên trừ; nếu104>100thì phải cộng.')],'103 × 104 = 10712','Hai số dưới100, trên100và khác phía100; không áp quy tắc trừ cho tất cả.')
multiply('M9','Nhân số ba chữ số với một chữ số',123,4)
multiply('M10','Nhân hai số hai chữ số',37,24,True)
multiply('M11','Nhân hai số hai chữ số lớn',78,67,True)
multiply('M12','Nhân số ba chữ số với hai chữ số',234,27,True)
# Chia: chỉ ra CÁCH tìm thương, không nhập sẵn thương để nhân kiểm tra.
for id,div,total in [('D1',4,28),('D2',8,56)]:
 add(id,'Chia hết theo bảng'+('2–5' if id=='D1' else '6–9'),id,'main',f'{total} ÷ {div}',f'Tìm trong bảng{div}: có bao nhiêu nhóm{div}ghép thành{total}? Nhớ phép nhân ngược rồi lấy số nhóm.','Các nhóm bằng nhau, mỗi nhóm cóđúng'+str(div)+'chấm; làm sáng lần lượt các nhóm đến tổng.',[
 step('Lần theo nhóm quen thuộc',f'{div} × {5 if total//div>5 else 3} = {div*(5 if total//div>5 else 3)}','Dùng mốc bảng nhân rồi thêm từng nhóm để đến tổng cần tìm.','Không dừng ở mốc5nhóm nếu tổng còn lớn hơn.'),
 step('Nhận ra số nhóm',f'{div} × {total//div} = {total}',f'Đếm đủ{total//div}nhóm, mỗi nhóm{div}.','Số nhóm là thương; số trong mỗi nhóm là số chia, đừng đảo vị trí câu trả lời.'),
 step('Trả lời phép chia',f'{total} ÷ {div} = {total//div}','Phép chia hỏi số nhóm vừa tìm được.','Không trả về tổng ban đầu.')],f'{total+div} ÷ {div} = {total//div+1}','Chỉ các cặp thương3–9thuộc nguồn. Có lượt tìm số nhóm bằng mốc trước lượt nhớ nhanh.')
add('D3','Tìm số dư','D3','main','Dư của 47 ÷ 6','Lấy số nhóm6lớn nhất mà chưa vượt47. Phần chưa đủ một nhóm nữa chính là số dư.','47chấm chia thành7khung6chấm; còn5chấm bên ngoài, không đủ lấp khung8.',[
 step('Chặn hai phía','6 × 7 = 42','6×8=48đã vượt47; vậy chỉ lấy7nhóm.','Chọn bội không vượt số bị chia. Nếu lấy48sẽ dư âm.'),
 step('Lấy phần còn lại','47 − 42 = 5','47chấm bớt42chấm đã chia, còn5.','5phải nhỏ hơn6. Nếu dư từ6trở lên thì vẫn chia thêm được.')],'Dư của 58 ÷ 7 = 2','Số dư1đếnb−1; luôn kiểm tra0≤dư<số chia. Bài này nhập số dư, không nhập thương7.')
def division(id,title,a,b,base):
 used=base*b;rest=a-used;tail=rest//b;quot=a//b
 nextbase=base+(100 if base>=100 else 10)
 st=[step('Chọn phần thương tròn',f'{b} × {base} = {used}',f'Thử{base}nhóm được{used}, chưa vượt{a}; thử{nextbase}nhóm sẽ được{b*nextbase}, vượt{a}. Vì vậy lấy{base}làm phần đầu.','Mốc phải được tìm bằng so sánh bội ở hai phía, không đoán từ đáp án đã biết.'),
 step('Tìm phần chưa chia',f'{a} − {used} = {rest}','Giữ phần đã chia; tính số lượng còn lại.','Trừ phần đã chia là'+str(used)+', không trừ số nhóm'+str(base)+'.'),
 step('Chia phần còn lại',f'{rest} ÷ {b} = {tail}',f'Tìm trong bảng{b}: {b}×{tail}={rest}. Nếu{tail}còn hai chữ số, tiếp tục dùng bội tròn và phần còn lại.','Giữ cùng số chia cho cả hai phần, không chia cho phần thương.'),
 step('Ghép thương',f'{base} + {tail} = {quot}','Hai phần đều là số nhóm nên cộng lại.','Cộng số nhóm; không ghép chữ số thành chuỗi hoặc cộng số bị chia.')]
 add(id,title,id,'main',f'{a} ÷ {b}',f'Không cần đoán ngay{quot}. Tìm một số nhóm tròn dễ nhân mà chưa vượt{a}; chia tiếp phần còn lại rồi cộng số nhóm.','Một thanh tổng chia thành phầnđãchia'+str(used)+'vàphầncònlại'+str(rest)+'; mỗi phần ghi cùng kích thướcnhóm'+str(b)+'.',st,f'{a+b} ÷ {b} = {quot+1}','Đổi số chia; thương tròn, thương lẻ; với thương3chữ số chọn phần trăm rồi phần chục. Không lộ thương cuối ở bước chọn mốc.','Bảng nhân và chia; tích với10/100. Cho bảng bội gợi ý ở lượt học, bỏ bảng ở bài đo.')
division('D4','Chia từng phần, thương hai chữ số',112,4,20)
division('D4a','Chia từng phần, thương31–79',276,6,40)
division('D5','Chia số ba chữ số cho một chữ số',936,3,300)
division('D6','Chia số ba chữ số cho hai chữ số',432,18,20)
division('D7','Chia số bốn chữ số cho hai chữ số',1728,27,60)
# Phần trăm, phân số: tách từng ý nghĩa, nhất quán giữa giới thiệu và công thức.
percent_specs=[('P1-10','P1',10,120,'Lấy một phần mười','Chia thành10phần bằng nhau, lấy1phần.',[(120,10)]),('P1-50','P1',50,86,'Lấy một nửa','Chia thành2phần bằng nhau, lấy1phần.',[(86,2)]),('P2-25','P2',25,120,'Lấy một phần tư','Chia đôi hai lần: từ một nửa đến một phần tư.',[(120,2),(60,2)]),('P2-75','P2',75,120,'Lấy ba phần tư','Chia đôi hai lần để biết một phần tư, rồi lấy3phần như vậy.',[(120,2),(60,2)]),('P2-20','P2',20,150,'Lấy một phần năm','20%là1/5. Có thể nhân2rồi chia10để đi qua phép tính quen thuộc.',[]),('P4-5','P4',5,240,'Tìm5%từ10%','Tìm10%trước, lấy một nửa để được5%.',[(240,10),(24,2)]),('P4-15','P4',15,240,'Ghép10%và5%','Tìm10%, chia đôi phần đó để có5%, rồi cộng hai phần.',[(240,10),(24,2)])]
for id,source,p,n,title,idea,ops in percent_specs:
 st=[step('Tìm'+('10%' if p in [5,15] and j==0 else 'phần bằng nhau'),f'{x} ÷ {d} = {x//d}','Lấy đúng một phần bằng nhau ở bước đang làm.','Mỗi lần chia dùng kết quả bước trước; không đổi số gốc hoặc coi một nửa là một phần tư.') for j,(x,d) in enumerate(ops)]
 if p==75:st.append(step('Lấy ba phần tư','30 × 3 = 90','Một phần tưlà30;75%gồm3phần.','30mới là25%;75%cần3phần như vậy.'))
 if p==20:st=[step('Nhân đôi','150 × 2 = 300','20%là2/10; lấy2lần rồi chia10.','300là kết quả giữa đường, chưa phải20%.'),step('Chia10','300 ÷ 10 = 30','Đã lấy2phần trong10phần.','Không dừng ở300hoặc chia tiếp5lần nữa.')]
 if p==15:st.append(step('Ghép10%và5%','24 + 12 = 36','15%=10%+5%.','12chỉ là5%; phải cộng24của10%.'))
 newn=n+(20 if source=='P4' else 40)
 add(id,title,source,f'percent-{p}',f'{p}% của {n}',idea,'Thanh100%chia thành'+('4phần, tô3phần' if p==75 else 'các phần bằng nhau tương ứng')+'; số gốc ở toànthanh, giátrị mỗi phần ghi bên dưới.',st,f'{p}% của {newn} = {newn*p//100}','Không trộn25%,75%,20%vào cùng bài đạt. Chuyển tỷ lệ là chuyển dạng/phương pháp riêng.')
add('P3','Tìm phân số của một số','P3','main','3/4 của 80','Mẫu4cho biết chia80thành4phần bằng nhau. Tử3cho biết lấy3phần.','Thanh80chia4khối20, tô3khối; nhãn4ở bướcchia và3ở bướclấy.',[
 step('Tìm một phần','80 ÷ 4 = 20','Chia theo mẫu số trước.','Không chia cho tử3; đó là số phần cần lấy.'),step('Lấy ba phần','20 × 3 = 60','Mỗi phần20, lấy3phần được60.','20là một phần, chưa phải ba phần.')],'2/3 của 90 = 60','Phủ đủ2/3,3/4,2/5,3/5,4/5; giữ cùng ý nghĩa mẫu-chia/tử-nhân, không học một ví dụ rồi đổi công thức.')
add('P5','Tìm phần trăm là bội của5%','P5','percent-general','35% của 240','Dùng một miếng5%làm đơn vị.35%gồm7miếng5%; tìm giá trị một miếng rồi nhân7.','Thanh100%chia20miếng, tô7miếng; mỗi miếng ghi12.35%=7×5%.',[
 step('Tìm10%','240 ÷ 10 = 24','Dùng phép chia10quen thuộc để mở đầu.','24là10%, chưa phải5%.'),step('Tìm một miếng5%','24 ÷ 2 = 12','Một nửa10%là5%; cũng chính là240÷20.','Phải chia đôi giá trị24, không chia đôi tỷ lệ rồi quên đổi giá trị.'),step('Đếm số miếng','35 ÷ 5 = 7','35%gồm7phần5%.','7là số phần,12là giá trị mỗi phần; không hoán đổi ý nghĩa khi giải thích.'),step('Lấy đủ phần','12 × 7 = 84','Lấy7phần, mỗi phần12.','Dừng ở12sẽ chỉ trả lời5%.')],'45% của 240 = 108','p=15–95,bội5; n=60–600,bội20. Bao phủ tỷ lệ cótrên50%; không giới thiệu10%+5%rồi âm thầm chấm theo cách khác.')
for typ,sign in [('tăng','+'),('giảm','−')]:
 add('P6-'+('up' if typ=='tăng' else 'down'),'Tìm giá trị sau khi'+typ,'P6','change-'+typ,f'240 {typ} 15%',f'Tìm phần{typ}trước; sau đó {"cộng vào" if typ=="tăng" else "bớt khỏi"}240ban đầu.','Một thanh240và miếng36'+('gắn thêm' if typ=='tăng' else 'gạch bỏ')+'; hiển thị rõ toàn bộ giá trị mới.',[
 step('Tìm5%','240 ÷ 20 = 12','Có thể chia10rồi chia2:240÷10=24;24÷2=12.','12là5%,15%cần3phần.'),step('Tìm15%','12 × 3 = 36','15%gồm3phần5%.','36mới là mức thay đổi, chưa phải giá trị sau thay đổi.'),step('Tính giá trị mới',f'240 {sign} 36 = {276 if typ=="tăng" else 204}',f'{typ.capitalize()}thì dùng dấu{sign}.','Đừng trả về36; câu hỏi muốn số sau thay đổi.')],f'200 {typ} 20% = {240 if typ=="tăng" else 160}','10,15,20,25,30,40,50%; tách tăng và giảm thành hai kết quả đạt.')
add('P7','Tìm số gốc khi biết một tỷ lệ','P7','main','25% của ? là 60','25%là một phần tư.60chỉ là1trong4phần; muốn tìm toàn bộ thì lấy4lần60.','Thanh toàn bộẩn?, chia4khối bằng nhau; khối đầu60, mở dần3khối60còn lại.',[
 step('Đổi về1%','60 ÷ 25 = 2.4','25phần bằng nhau cótổng60; mỗi1%là2,4. Đây là bước giải nghĩa, không bắt nhập thập phân ở kho số nguyên hiện tại.','Không lấy25%của60;60đã là phần đã biết.'),step('Tính lại theo phần tư','60 × 4 = 240','Với25%, dùng4phần60để có100%, tránh nhập thập phân.','60là1/4, không phải toàn bộ.'),step('Kiểm tra ngược','240 ÷ 4 = 60','Số vừa tìm phải cho ra đúng phần60banđầu.','Kiểm tra không phải là cách tìm: chỉ làm sau khi đã dựng toàn bộ.')],'20% của ? là 80 = 400','10%→nhân10;20%→nhân5;25%→nhân4;50%→nhân2;40/60/75%→chia số phần rồi nhân về100%. Với phần không chia hết, dùng part×100÷p; không ép sinh thập phân giữa bước chấm.','Hiểu phần và toàn bộ. Nên dạy các tỷ lệ đơn giản trước rồi mới40/60/75%.')
# S: tách ba họ; chia mức căn và bình phương là đề xuất cụ thể, không tự coi đã chốt.
add('S1','Nhớ bình phương3–12','S1','main','7²','7²là7×7, nghĩa là hình vuông có7hàng và7cột. Không phải7×2.','Lưới7×7; có thể tách5hàngvà2hàng, tổng49ô.',[
 step('Hiểu ký hiệu','7 × 7 = 49','Số2nhỏ chỉ việc lấy2thừa số7.','Không tính7×2=14; số mũ không phải thừa số đứng bên phải.'),step('Gắn số với kết quả','7² = 49','Giữ cặp7↔49để nhận ra nhanh dần.','Hình7×7có49ô; không chỉ đếm7+7ô ởhai cạnh.')],'8² = 64','3–5→6–9→10–12trong phần học; bài đo đề xuất phủcả10fact3–12.','Bảng nhân.',domain=[3,12],finite=10)
add('S3','Nhớ lũy thừa của2','S3','main','2¹¹','Thêm1vào số mũ thì gấp đôi kết quả trước. Bắt đầu từ2⁶=64làm mốc học, rồi đi đến2¹¹.','Một thẻ64tách đôi thành128; chuỗi128→256→512→1024→2048. Số mũ tăng1trên mỗi mũi tên.',[
 step('Từ mốc64đến2⁷','64 × 2 = 128','2⁶=64; thêm một thừa số2được2⁷.','Không tính2×7hoặc64+2.'),step('Đến2⁸','128 × 2 = 256','Tiếp tục gấp đôi một lần.','Mỗi nấc chỉ gấp đôi đúngmộtlần.'),step('Đến2⁹','256 × 2 = 512','Giữ cặp số mũ và giá trị.','512ứng với9, không ứng với8.'),step('Đến2¹⁰','512 × 2 = 1024','Hai lần512là1024.','Đừng nhầm1024với1000do làm tròn.'),step('Đến2¹¹','1024 × 2 = 2048','Từ2¹⁰sang2¹¹chỉ tăngmộtthừasố2.','2048làđápán;22làkếtquảnhầmkiểu2×11.')],'2⁹ = 512','Bài đích chỉ2⁷–2¹¹.2⁰–2⁶làhỗtrợkhôngtínchỉ; học7–8rồi9–11, sauđómớitrộn.','Nhân đôi.',domain=[7,11],finite=5)
add('S5','Nhớ lập phương3–10','S5','main','4³','4³là4×4×4: một tầng4×4có16ô, xếp4tầng được64khối.','Khối4×4×4, rút một tầng4×4ra trước, sau đó xếp4tầng.',[
 step('Tìm số ô một tầng','4 × 4 = 16','Bình phương là một tầng.','16mới có2thừasố4; lập phương cần3thừasố.'),step('Xếp đủ số tầng','16 × 4 = 64','Thêm thừasố4thứba.','Không nhân4×3=12và khôngdừngở16.'),step('Gắn ký hiệu','4³ = 64','Nhớ cặp4↔64sau khi hiểu khối.','Sốmũ3làsốthừasố, khôngphảisố cộngthêm.')],'5³ = 125','Học3–5→6–8→9–10; bài đođềxuất8fact3–10. Khônglẫnvới bìnhphương/lũythừa2.','Bình phương cơ bản; nhânthêm mộtlần.',domain=[3,10],finite=8)
# Square levels use nearest lower decade; base40for40–49, 50is learned marker.
def square(id,title,sources,lo,hi,n,base,finite=None):
 k=n-base;cross=2*base*k;ks=k*k
 st=[step('Tìm phần hơn mốc',f'{n} − {base} = {k}',f'Cạnh{n}gồm đoạn{base}vàđoạn{k}.','Độchênhchưa phải diện tích; khôngchỉ cộng'+str(k)+'vàobìnhphươngmốc.'),
 step('Tính hai dải cạnh',f'{2*base} × {k} = {cross}',f'Mỗi dải là{base}×{k}; có2dải, nên{base*k}+{base*k}={cross}.','Phải có2dải; chỉ lấy'+str(base*k)+'sẽthiếu mộtphần.'),
 step('Tính ô vuông góc',f'{k} × {k} = {ks}','Góc còn lại có cảhai cạnh bằngđộchênh. Dùng bảngbìnhphương3–12hoặclướinhỏ để tính.','Không bỏôgóc; cũngkhôngdùng2×độchênhthaychođộchênh×chínhnó.'),
 step('Gộp mốc và hai dải',f'{base*base} + {cross} = {base*base+cross}',f'Mốc{base}²={base*base}; giữ kếtquả này để thêmôgóc.','Bìnhphươngmốcchỉlàphầnlớn, chưađủtoànbộhình.'),
 step('Thêm ô góc',f'{base*base+cross} + {ks} = {n*n}','Bốnphần đãlấymỗiphầnđúngmộtlần.','Kiểmtra đủmộtôlớn,haidải,mộtôgóc.')]
 add(id,title,sources,'square',f'{n}²',f'Vẽ hình vuông cạnh{n}. Táchmỗicạnhthành{base}+{k}; tổngdiệntíchgồmmộtôlớn,haidảibêncạnhvàmộtôvuôngnhỏ. Khôngchỉnhớmộtcôngthứcdàikýhiệu.','Hìnhvuôngchia4miền: '+f'{base}×{base}, {base}×{k}, {k}×{base}, {k}×{k}. Tômàu vànghaidải, xanhôgóc; nhãntrùngcácbước.',st,f'{n+1}² = {(n+1)**2}',f'Đềxuất miền{lo}–{hi}. Dùngmốctrònchụcphía dưới; nếuđúngmốcthìnhớtrực tiếpbìnhphươngmốc, khôngtạobước×0. Mốc{base}²đượcdạy trước: {base//10}²×100.','Bình phương cơ bản; nhân sốtrònchục; cộng các phần.',domain=[lo,hi],finite=finite)
square('SQ13-19','Bình phương13–19',['S4'],13,19,17,10,7)
square('SQ20-29','Bình phương20–29',['S4','S7'],20,29,23,20,10)
square('SQ30-39','Bình phương30–39',['S7'],30,39,34,30,10)
square('SQ40-50','Bình phương40–50',['S7'],40,50,43,40,11)
square('S9-square','Bình phương51–99','S9',51,99,63,60)
# căn: tìm khoảng và ứng viên, sau đó mới kiểm tra bằng phép nhân.
def root(id,title,sources,lo,hi,n,finite=None):
 rad=n*n;lower=n//10*10;upper=lower+10
 if n<13:lower=5;upper=15
 candidates=[x for x in range(max(lo,lower),min(hi,upper)+1) if x*x%10==rad%10]
 candtext=', '.join(map(str,candidates))
 st=[step('Khoanh vùng từ các mốc',f'{lower}² = {lower*lower}',f'{upper}²={upper*upper}; {rad}nằmgiữahaibìnhphươngmốc, nêncănởgiữa{lower}và{upper}.','Cần tìm số nào bình phương ra'+str(rad)+', không chia'+str(rad)+'cho2.'),
 step('Chọn ứng viên',f'{n} × {n} = {rad}',f'Trongmiềnđanghọc, cácsố cóbìnhphươngtậncùng{rad%10}là{candtext}. Thử ứngviên bằngcáchtáchbìnhphươngđãhọc; chọn sốkhớpđúng{rad}.','Chữsốcuốichỉgiúp lọcứngviên, khôngđủ đểkếtluận. Ví dụcóthểcóhaiứngviên.'),
 step('Trả lời căn',f'√{rad} = {n}','Đápánlàđộdàicạnh, khôngphảidiệntíchhìnhvuông.','Phépnhânởtrênlàkiểmchứngsaukhitìmứngviên, khôngphảiđưasẵnđápánkhônggiảithích.')]
 add(id,title,sources,'main' if sources!=['S9'] else 'root',f'√{rad}',f'Tìmcạnhcủahìnhvuôngcó{rad}ô. Dùngmốcbìnhphươngđểkhoanhvùng, lọcứngviên theođuôi, rồitínhbìnhphươngđểchọn. Khiđãquen sẽnhớcặpnhanhhơn.','Hìnhvuôngẩnchiềucạnh?, ôdiệntích'+str(rad)+'ởgiữa; bêncạnh2thẻmốcvàdanh sáchứngviên, thửmỗithẻđểso diện tích.',st,f'√{(n+1)**2} = {n+1}',f'Miềncănđềxuất{lo}–{hi}. Điềukiệnđầubàiđãbiếtlàsốchínhphương; chữsốcuối0→căn0,1→1/9,4→2/8,5→5,6→4/6,9→3/7. Luônphốihợpkhoảngvàkiểmtra.','Bìnhphươngcùngmiền. Cóthểxemhọcbìnhphươnggợiý, khôngbắtbuộcphảiđạttrước.',domain=[lo,hi],finite=finite)
root('ROOT6-12','Căn chính phương, căn6–12',['S2'],6,12,8,7)
root('ROOT13-19','Căn chính phương, căn13–19',['S6'],13,19,17,7)
root('ROOT20-25','Căn chính phương, căn20–25',['S6'],20,25,23,6)
root('ROOT26-35','Căn chính phương, căn26–35',['S8'],26,35,28,10)
root('ROOT36-50','Căn chính phương, căn36–50',['S8'],36,50,43,15)
root('S9-root','Căn chính phương, căn51–99',['S9'],51,99,63)
# Tìm ẩn và biểu thức: mỗi hình thức có ví dụ riêng, không đoán nhầm theo cùng nhãn nguồn.
for id,a,total in [('X1',6,14),('X3',27,65)]:
 add(id,'Tìm số hạng còn thiếu'+(' một chữ số' if id=='X1' else ' hai chữ số'),id,'main',f'{a} + ? = {total}',f'Toàn bộ{total}gồmphầnđãbiết{a}vàphầnẩn. Bỏphầnđãbiếtđểtìmphầncònlại.','Thanh tổng'+str(total)+'chiathànhkhối'+str(a)+'vàkhối?; mởphép trừngaybêndưới.',[
 step('Tìm phần thiếu',f'{total} − {a} = {total-a}','Dùng phép tínhngượcvới tổng.','Không lấy'+str(total)+'+'+str(a)+'; nhưvậy sẽthêmphầnđãcó.'),step('Thử lại',f'{a} + {total-a} = {total}','Thay?bằnggiátrịvừatìm.','Cầnđúngtoànbộphéptínhbanđầu.')],f'{a+1} + ? = {total+3} → {total-a+2}','Ẩnởvếtráihoặcvếphảicủadấucộng; giữcùngnghĩaphần-thànhtoàn.')
add('X4','Tìm thừa số còn thiếu','X4','main','? × 6 = 84','Có6nhóm bằng nhau với tổng84. Tìm mỗi nhóm bằng84÷6; hoặc tìm số nhóm trong bảng6.','84ô chia6cột bằngnhau; cạnhchưabiếtlà?.',[
 step('Chia tổng theo phần đã biết','84 ÷ 6 = 14','Dùng60÷6=10và24÷6=4, cộng10+4=14để tìm được thương.','Không nhân84với6; phépnhânngượclàphépchia.'),step('Thử lại','14 × 6 = 84','Lắp14vàovịtrí?đểkiểmtra.','14làgiátrịẩn,84làtổngđãbiết.')],'? × 7 = 91 → 13','NguồnX4thừasốẩn12–29. LeoTháp cóbiếnđổicâuchiathànhẩnnhân: chọnbàitheotácvụđãbiếnđổi, khôngtheotênnguồnthô.')
for typ,sign in [('add','+'),('sub','−')]:
 a=30 if typ=='sub' else 15;prod=12;res=a+prod if typ=='add' else a-prod
 add('X2-'+typ,'Nhân trước, '+('cộng' if typ=='add' else 'trừ')+' sau','X2',f'{sign}(n,×(n,n))',f'{a} {sign} 3 × 4','Nhânđượcưu tiêntrướccộng/trừ. Khoanh3×4, thayphầnđóbằng12rồimớitínhvớisốđứngtrước.','Khungvàngbaoquanh3×4, thảthẻ12thaycảkhung; khôngđitừtráisangphảibấtkểdấu.',[
 step('Nhân trước','3 × 4 = 12','Nhân/chia ưu tiên hơn cộng/trừkhi khôngcóngoặc.','Đừngtính'+str(a)+sign+'3trước.'),step('Tính nốt',f'{a} {sign} 12 = {res}','Giữnguyêndấucộng/trừcủađề.','Thayđúngcụm3×4bằng12, khôngđổi vịtrícác số.')],f'{a+1} {sign} 3 × 5 = {a+1+15 if typ=="add" else a+1-15}','Đổi tích thànhphần nhưng giữcùngcâutrúc; haisignlàhaiphươngphápđượcreviewriêng.')
for typ,sign,a,b,c in [('add','+',18,12,4),('sub','−',25,13,4)]:
 inner=a+b if sign=='+' else a-b
 add('X5-'+typ,'Tính ngoặc '+('cộng' if sign=='+' else 'trừ')+' rồi nhân','X5',f'×({sign}(n,n),n)',f'({a} {sign} {b}) × {c}','Ngoặcnóiphần nàođượclàmtrước. Tínhcảngoặc, thaybằngmộtsố, rồinhânvớisốbênngoài.','Ôngoặcđượctômàu; thẻkếtquảngoặctrượtthayvàođúngvịtrí.',[
 step('Tính trong ngoặc',f'{a} {sign} {b} = {inner}','Ngoặcđượclàmtrướcphépnhânởngoài.','Khôngnhânriêng'+str(b)+'với'+str(c)+'rồibỏcácthànhphầnkhác.'),step('Nhân kết quả',f'{inner} × {c} = {inner*c}','Dùngtoànbộgiátrịtrongngoặc.','Đóngngoặckhôngcónghĩalàkếtthúcphéptính.')],f'({a+1} {sign} {b}) × {c} = {(inner+1)*c}','Phủngoặc ra sốtrònvàkhôngtròn; tíchcóthểphảitáchsốhỗtrợ.')
for typ,sign in [('add','+'),('sub','−')]:
 res=120+25 if sign=='+' else 120-25
 add('X5a-'+typ,'Ngoặc, nhân, rồi '+('cộng' if sign=='+' else 'trừ'),'X5a',f'{sign}(×(+(n,n),n),n)',f'(18 + 12) × 4 {sign} 25','Dùng3chặng: trongngoặc→nhân→cộng/trừphầncuối. Giữmộtkếtquảởmỗichặng.','Baôxếpthànhtuyến; ngoặc30, tích120, rồiôcuốicó25vàdấu.',[
 step('Ngoặc trước','18 + 12 = 30','Ngoặcgộphaisốthànhmộtsố.','Chưacộng/trừ25vàotrongngoặc.'),step('Nhân tiếp','30 × 4 = 120','Dùng30thaycảngoặc.','4nhânvớicả30, khôngchỉvớisố12.'),step('Phần cuối',f'120 {sign} 25 = {res}','Nhânhếtmớixửlýphầncộng/trừ.','Giữđúngdấu'+sign+'củađề.')],f'(19 + 12) × 4 {sign} 25 = {124+25 if sign=="+" else 124-25}','Hai dấu riêng; khônggộpvớidạngchỉcóngoặckhôngcóphầncuối.')
for typ,sign in [('add','+'),('sub','−')]:
 res=42+5 if sign=='+' else 42-5
 add('X6-'+typ,'Nhân và chia rồi '+('cộng' if sign=='+' else 'trừ'),'X6',f'{sign}(×(n,n),÷(n,n))',f'6 × 7 {sign} 20 ÷ 4','Tínhcảhaitích/thươngtrướcrồimớighép. Haitácvụđầuđộclập; giữcả42và5trênmàn.','Haikhung6×7và20÷4cùngmàuvàng; mũitêngộpởdấucộng/trừgiữa.',[
 step('Phép nhân','6 × 7 = 42','Đâylàmộtphầnriêngcủabiểuthức.','Khôngcộng/trừ20ngaykhi20cònnằmtrongphépchia.'),step('Phép chia','20 ÷ 4 = 5','Hoànthànhphépchiatrướckhigộp.','Sốđượcdùngđểgộplà5, khôngphải20.'),step('Ghép hai phần',f'42 {sign} 5 = {res}','Cảhaiphầnnayđãlàmộtsố.','Dùngđúngdấugiữa2cụmtrongđề.')],f'6 × 8 {sign} 24 ÷ 4 = {48+6 if sign=="+" else 48-6}','Khôngcầncốđịnhthứtựgiữanhaivàchiaởlượtgiải; cầncốđịnhcộng/trừsauhaitácvụ.')
add('X7','Nhân hai số cách đều một mốc','X7','main','37 × 23','37và23cáchmốc30cùng7. Hìnhchữnhật37×23cóthểđổithànhhìnhvuông30×30bớtôvuông7×7.','Diện tích30×30trừ7×7, mũitênghép2dảibùnhau; khôngdùng29×11làmvídụmặcdùđúngđẳngthức.',[
 step('Nhận mốc giữa','37 + 23 = 60','Chiatổng60cho2đượcmốc30;37−30=7và30−23=7.','Chỉdùngcách này khichênhhaiphíađềubằng7.'),step('Bình phương mốc','30 × 30 = 900','3×3=9, nhân100được900.','Khôngdùng30×2=60thaychobìnhphương.'),step('Bình phương phần chênh','7 × 7 = 49','Ôvuôngbịbớtcócạnh7, diệntích49.','Bớt49, khôngchỉbớt7hoặc14.'),step('Lấy phần còn lại','900 − 49 = 851','Mốcvuônglớnbớtvuôngnhỏ.','Khôngcộng49: haithừasốcáchđềuvàkhácphíaquanhmốc.')],'46 × 34 = 1564','Mốc20–90bội10, chênh1–9. Cầnhiểubìnhphươngmốcvàbìnhphươngchênhtrước; khôngbỏdạyvìcókho8/9fact.')
add('X8-square-root','Bình phương rồi trừ căn','X8','−(power(n),root(n))','8² − √81','Giảihaikýhiệulũythừa/cănriêng, rồitrừhaigiátrị.','2thẻđộclập8²và√81; thẻ√81cóminhhoạhìnhvuông81ôcạnh9.',[
 step('Bình phương','8 × 8 = 64','8²=8×8, khôngphải8×2.','64làgiátrịcủaphầnđầu.'),step('Tìm căn','√81 = 9','9nằmgiữa5và10; thử9×9=81đểchọnđúngcạnh.','Khônglấy81÷2vàkhôngtrảlạidiệntích81.'),step('Trừ hai phần','64 − 9 = 55','Lúc nàybiểuthứctrởthành64−9.','Khônglấy(8−9)²hoặctrừsố81chưađượclấycăn.')],'9² − √100 = 71','Căn5–15;bìnhphương6–12. Mởhọccăn13–15nếuvướng; khôngbỏqua chỉvìkhoít.')
add('X8-root-square','Căn cộng bình phương rồi trừ','X8','−(+(root(n),power(n)),n)','√81 + 4² − 7','Tínhcăn vàbìnhphươngtrước; cộng/trừcòn lạiđitừtráisangphải.','Haithẻcăn/bìnhphươngđổi thành9và16, sauđótuyến9+16→25→18.',[
 step('Căn','√81 = 9','Khoanh vùng5–10rồi thử9×9=81.','Căntrảvềchiềucạnh9.'),step('Bình phương','4 × 4 = 16','Thay4²bằng16.','Khôngtính4×2.'),step('Cộng trước','9 + 16 = 25','Hai phép+và−cùngưu tiênnênđitừtráisangphải.','Chưatrừ7khigộphaiphầnđầu.'),step('Trừ sau','25 − 7 = 18','Dùng25làkếtquảđanggiữ.','Khôngbỏdấu−hoặcquênsố7.')],'√100 + 5² − 8 = 27','Căn5–15,bìnhphương3–12; đủtừngthànhphần, khônggộpvớinhánhbìnhphươngtrừcăn.')
add('X9','Căn trong ngoặc rồi nhân','X9','×(+(root(n),n),n)','(√144 + 8) × 7','Tìmcăntrongngoặctrước, cộngđủcảngoặc, rồinhânvớisốbênngoài.','3thẻlồngnhau, lầnlượtrút√144→12, ngoặc→20, rồi×7.',[
 step('Căn trong ngoặc','√144 = 12','10²=100,15²=225; ứngviên12có12×12=144.','Khôngbỏkýhiệucănvàrút144vàophépcộng.'),step('Hoàn tất ngoặc','12 + 8 = 20','Ngoặcnaychỉcòncộng.','Khôngnhân8×7trướckhithoátngoặc.'),step('Nhân bên ngoài','20 × 7 = 140','7nhânvớitoànbộgiátrịngoặc20.','140làđápáncuốicủacảbiểuthức.')],'(√169 + 7) × 8 = 160','Căn6–20, sốcộng2–15,hệsố6–19; tíchconkhónêncótáchsốhỗtrợ.')
add('T1-times25-root','Nhân25 cộng căn lớn','T1','+(×(n,n),root(n))','36 × 25 + √1024','Táchhaicụmđộclập: nhân25bằngchia4rồinhân100; căn1024tìmquabìnhphương32; cuốicùngcộng.','Hai cộtcótoàn bộhướngdẫnriêng; giữ900và32trênmàn, nối bằngdấucộng.',[
 step('Chia4','36 ÷ 4 = 9','36÷2=18;18÷2=9.','Đâylàbướcđổicáchnhân25, chưaphảitích.'),step('Nhân100','9 × 100 = 900','25=100/4.','Khôngnhântiếp25saukhinhân100.'),step('Tìm căn','√1024 = 32','30²=900,40²=1600;đuôi4gợi2hoặc8;thử32²=(30+2)²=900+120+4=1024.','Đuôi4khôngtựchođápán2hoặc4; phải ghépvớikhoảngvàkiểmtra.'),step('Cộng hai phần','900 + 32 = 932','Chỉcộngkhicảtíchvàcănđãcógiátrị.','Khôngcộng1024chưalấycăn.')],'40 × 25 + √1089 = 1033','Nhân25cósốnguồn24–96bội4;khorolechỉ19factvẫnphảicódạy. Căn26–50khônggộpđạtchungvớibài căn.')
add('T1-square-product','Bình phương lớn trừ một tích','T1','−(power(n),×(n,n))','34² − 12 × 13','Tínhbìnhphươngvàtíchởhaicột.34²dùngmốc30;12×13tách13thành10+3. Lấyhiệuởcuối.','Bêntráihìnhvuông34tách30+4;bênphảihìnhchữnhật12×13tách10+3; 2thẻkếtquả1156và156.',[
 step('Hai dải của bình phương','60 × 4 = 240','34=30+4;haidải30×4cótổng240.','Khôngquênhaidảihoặcdùngchỉ30×4.'),step('Cộng ô vuông lớn và ô góc','900 + 240 + 16 = 1156','30²=900,4²=16; gộpđủbốnmiền.','Khôngbỏôgóc16.'),step('Nhân phần chục','12 × 10 = 120','Tách13=10+3.','120chưaphảitích12×13.'),step('Nhân phần đơn vị','12 × 3 = 36','Còn3nhóm12.','Khôngcộng3vàotích120.'),step('Gộp tích','120 + 36 = 156','12×13=156.','Giữ156đểtrừkhỏibìnhphương.'),step('Lấy hiệu','1156 − 156 = 1000','Haitácvụlớnđềuđãxong.','Khôngtrừ12hoặc13riêng.')],'35² − 14 × 12 = 1057','Bìnhphương31–50;thừasố12–29và11–29; khônggiảđịnhbìnhphươnglớnlàfactđãthuộcsẵn.')
# Chỉnh nội dung các họ nhiều biến thể và thêm minh họa tình huống khó.
U={u['id']:u for u in units}
U['P7']['steps'][0]=step('Tìm số phần để đủ100%','100 ÷ 25 = 4','25% là một phần tư. Toàn bộ100% có4phần như phần60đã biết.','60 là giá trị của25%, không phải số gốc. Không tiếp tục lấy25%của60.')
U['P7']['retry']='20% của ? là 80 → 400'
U['P7']['supplements']=[{'prompt':'40% của ? là 80','idea':'40% gồm2phần20%. Tìm20% rồi lấy5phần để đủ100%.','equations':['80 ÷ 2 = 40','40 × 5 = 200']},{'prompt':'60% của ? là 120','idea':'60% gồm3phần20%; toàn bộ gồm5phần20%.','equations':['120 ÷ 3 = 40','40 × 5 = 200']},{'prompt':'75% của ? là 150','idea':'75% gồm3phần25%; toàn bộ gồm4phần25%.','equations':['150 ÷ 3 = 50','50 × 4 = 200']}]
U['M8']['supplements']=[{'prompt':'103 × 104','idea':'104 hơn100là4, nên cộng phần hơn thay vì trừ.','equations':['103 × 100 = 10300','103 × 4 = 412','10300 + 412 = 10712']}]
U['C14']['supplements']=[{'prompt':'5023 − 2786','idea':'Tách số trừ để mượn qua0từng bước. Riêng23−6: lùi3đến20, còn3thì lùi tiếp đến17.','equations':['5023 − 2000 = 3023','3023 − 700 = 2323','2323 − 80 = 2243','2243 − 6 = 2237']}]
U['S3']['supplements']=[{'prompt':'2⁷ nghĩa là gì?','idea':'Có7thừa số2. Mốc64đến từ6thừa số2, không phải2×6. Phần này giúp hiểu, không thêm fact2⁶vào bài đích.','equations':['2 × 2 × 2 × 2 × 2 × 2 = 64','64 × 2 = 128']}]
# Giải thích phần dưới bước: tách tích con khó thành các bảng nhân và giá trị hàng.
def eval_expr(s):
 s=s.strip().replace('−','-').replace('×','*').replace('÷','/')
 s=re.sub(r'(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)',lambda m:m[1]+'**'+m[2].translate(str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹','0123456789')),s)
 s=re.sub(r'√(\d+)',lambda m:str(math.isqrt(int(m[1]))),s)
 def ev(n):
  if isinstance(n,ast.Expression):return ev(n.body)
  if isinstance(n,ast.Constant) and isinstance(n.value,(int,float)):return n.value
  if isinstance(n,ast.BinOp) and type(n.op) in [ast.Add,ast.Sub,ast.Mult,ast.Div,ast.Pow]:return {ast.Add:operator.add,ast.Sub:operator.sub,ast.Mult:operator.mul,ast.Div:operator.truediv,ast.Pow:operator.pow}[type(n.op)](ev(n.left),ev(n.right))
  raise ValueError(s)
 return ev(ast.parse(s,mode='eval'))
def microguide(eq):
 lhs=eq.split('=')[0].strip();m=re.fullmatch(r'(\d+) × (\d+)',lhs)
 if not m:return []
 a,b=map(int,m.groups())
 if a<10 and b<10:return []
 if a<b:a,b=b,a
 if b in [10,100,1000]:return [f'{a} × {b} = {a*b}']
 if a>=10 and b>=10 and (a%10==0 or b%10==0):
  da,db=a,b;z=1
  while da%10==0:da//=10;z*=10
  while db%10==0:db//=10;z*=10
  return [f'{da} × {db} = {da*db}',f'{da*db} × {z} = {a*b}']
 parts=[int(c)*10**p for p,c in reversed(list(enumerate(str(a)[::-1]))) if c!='0']
 es=[f'{p} × {b} = {p*b}' for p in parts]
 if len(parts)>1:es.append(' + '.join(str(p*b) for p in parts)+' = '+str(a*b))
 return es if es!=[eq] else []
# Ngắt chữ/số thống nhất; phục hồi khoảng cách cụm từ trong bản thảo.
replacements={
 'đầubài':'đầu bài','cócăn':'có căn','cácsố':'các số','bìnhphương':'bình phương','lũythừa':'lũy thừa','lậpphương':'lập phương','hìnhvuông':'hình vuông','hìnhchữnhật':'hình chữ nhật','sốmũ':'số mũ','sốnguồn':'số nguồn','sốgốc':'số gốc','sốnhóm':'số nhóm','sốchia':'số chia','sốcuối':'số cuối','chữsố':'chữ số','thừasố':'thừa số','phéptính':'phép tính','phépnhân':'phép nhân','phépchia':'phép chia','phépcộng':'phép cộng','phéptrừ':'phép trừ','đẳngthức':'đẳng thức','kýhiệu':'ký hiệu','độchênh':'độ chênh','diệntích':'diện tích','chiềucạnh':'chiều cạnh','chiềudài':'chiều dài','chiềurộng':'chiều rộng','bìnhphươngmốc':'bình phương mốc','bìnhphươngchênh':'bình phương chênh','ứngviên':'ứng viên','kếtquả':'kết quả','đápán':'đáp án','kiểmtra':'kiểm tra','kiểmchứng':'kiểm chứng','hướngdẫn':'hướng dẫn','kiếnthức':'kiến thức','thànhphần':'thành phần','độclập':'độc lập','phươngpháp':'phương pháp','trực tiếp':'trực tiếp','trựctiếp':'trực tiếp','cụthể':'cụ thể','tínchỉ':'tín chỉ','thành tích':'thành tích','bàitheo':'bài theo','bàiđích':'bài đích','bàicăn':'bài căn','miềnsố':'miền số','đầutiên':'đầu tiên','cuốicùng':'cuối cùng','trung gian':'trung gian','trướckhi':'trước khi','saukhitìm':'sau khi tìm','saukhinhân':'sau khi nhân','saukhichia':'sau khi chia','cònlại':'còn lại','cònnằm':'còn nằm','đãbiết':'đã biết','đãcó':'đã có','chưabiết':'chưa biết','chưaphải':'chưa phải','chưalấy':'chưa lấy','đãlấy':'đã lấy','đãxong':'đã xong','toànbộ':'toàn bộ','bênngoài':'bên ngoài','bêntrong':'bên trong','bêntrái':'bên trái','bênphải':'bên phải','bêndưới':'bên dưới','bêncạnh':'bên cạnh','chínhnó':'chính nó','vịtrí':'vị trí','giátrị':'giá trị','lầnnữa':'lần nữa','mỗilần':'mỗi lần','mộtlần':'một lần','mỗiphần':'mỗi phần','mỗichặng':'mỗi chặng','mỗibước':'mỗi bước','lầnlượt':'lần lượt','cùngnhau':'cùng nhau','bằngnhau':'bằng nhau','tương ứng':'tương ứng','gợiý':'gợi ý','minhhoạ':'minh hoạ','vídụ':'ví dụ','đềxuất':'đề xuất','khôngphải':'không phải','khôngcần':'không cần','khôngthể':'không thể','khôngđủ':'không đủ','khôngđổi':'không đổi','khôngdùng':'không dùng','khôngbỏ':'không bỏ','khônggộp':'không gộp','khôngchỉ':'không chỉ','khôngkhớp':'không khớp','nếuvướng':'nếu vướng','cónhớ':'có nhớ','khimới':'khi mới','khiđãquen':'khi đã quen','sốchínhphương':'số chính phương','cầnhiểu':'cần hiểu','cầnđúng':'cần đúng','đượclấy':'được lấy','đượclàm':'được làm','đượcưu':'được ưu','đượctômàu':'được tô màu','tínhcả':'tính cả','tínhcăn':'tính căn','tínhvới':'tính với','tínhlần':'tính lần','tínhbình':'tính bình','tínhvừa':'tính vừa','tìmcạnh':'tìm cạnh','tìmcăn':'tìm căn','tìmtrong':'tìm trong','tìmsố':'tìm số','tìmđúng':'tìm đúng','tìmứng':'tìm ứng','lọcứng':'lọc ứng','dùngmốc':'dùng mốc','dùngbảng':'dùng bảng','dùngđúng':'dùng đúng','dùngcách':'dùng cách','dùngcùng':'dùng cùng','đểtìm':'để tìm','đểchọn':'để chọn','đểso':'để so','đểtrừ':'để trừ','đểcó':'để có','đểđến':'để đến','đểbiết':'để biết','đểnhớ':'để nhớ','đểtính':'để tính','sauđó':'sau đó','rồitính':'rồi tính','rồimới':'rồi mới','rồitrừ':'rồi trừ','rồinhân':'rồi nhân','rồichia':'rồi chia','rồighép':'rồi ghép','rồicộng':'rồi cộng','tráisang':'trái sang','tráisangphải':'trái sang phải','ưu tiênnên':'ưu tiên nên','ưutiên':'ưu tiên','cùngưu':'cùng ưu','đềuđã':'đều đã','sẽthiếu':'sẽ thiếu','thìphải':'thì phải','nhưvậy':'như vậy','nhưphần':'như phần','thaybằng':'thay bằng','thaycả':'thay cả','thayvào':'thay vào','thaycho':'thay cho','địnhnghĩa':'định nghĩa','kíchthước':'kích thước','mũitên':'mũi tên','thànhmột':'thành một','thànhtuyến':'thành tuyến','thànhkhối':'thành khối','vàkhối':'và khối','vàkhác':'và khác','vàthương':'và thương','vàchưa':'và chưa','vàbình':'và bình','vàkiểm':'và kiểm','vàthử':'và thử','vàphần':'và phần','vàmột':'và một','vàđoạn':'và đoạn','vàhình':'và hình','vàgiữ':'và giữ','vànhân':'và nhân','vàođúng':'vào đúng','vàovị':'vào vị','vàotrong':'vào trong','vàotích':'vào tích','vàophép':'vào phép','ởbước':'ở bước','ởgiữa':'ở giữa','ởhai':'ở hai','ởlượt':'ở lượt','ởvế':'ở vế','ởcuối':'ở cuối','ởngoài':'ở ngoài','củađề':'của đề','củacả':'của cả','củaphần':'của phần','củahình':'của hình','củabiểu':'của biểu','biểuthức':'biểu thức','củadấu':'của dấu','haidải':'hai dải','haitích':'hai tích','haicạnh':'hai cạnh','haicột':'hai cột','haithẻ':'hai thẻ','haiphía':'hai phía','haiphần':'hai phần','haithừa':'hai thừa','haibình':'hai bình','haitácvụ':'hai tác vụ','mộtô':'một ô','mộtthừa':'một thừa','mộtcôngthức':'một công thức','mộtsố':'một số','ôgóc':'ô góc','ôlớn':'ô lớn','ôvuông':'ô vuông','mốctròn':'mốc tròn','mốccủa':'mốc của','mốcvà':'mốc và','mốcvẫn':'mốc vẫn','từngbước':'từng bước','từngphần':'từng phần','bướcđang':'bước đang','bướcđổi':'bước đổi','sốđang':'số đang','cònlà':'còn là','làphần':'là phần','làmột':'là một','làgiá':'là giá','làđáp':'là đáp','làsố':'là số','làbước':'là bước','làkiểm':'là kiểm','làkết':'là kết','làmốc':'là mốc','giữcùng':'giữ cùng','giữcả':'giữ cả','giữnguyên':'giữ nguyên','giữđúng':'giữ đúng','chỉlà':'chỉ là','chỉgiúp':'chỉ giúp','chỉđúng':'chỉ đúng','đủcả':'đủ cả','đủtoàn':'đủ toàn','đủđể':'đủ để','phủđủ':'phủ đủ','dạytừng':'dạy từng','đượcdạy':'được dạy','trướcphép':'trước phép','trướcbài':'trước bài','lượtgiải':'lượt giải','lượthọc':'lượt học','đạtchung':'đạt chung','bàichấm':'bài chấm','bàiđo':'bài đo','họccăn':'học căn','họcbình':'học bình','táchsố':'tách số','thêmô':'thêm ô','chọnsố':'chọn số','mởphép':'mở phép','mởhọc':'mở học','sốtròn':'số tròn','sốẩn':'số ẩn','sốban':'số ban','nhómđầu':'nhóm đầu','khungvàng':'khung vàng','trảlời':'trả lời','trảvề':'trả về','trảlại':'trả lại','dấucăn':'dấu căn','dấucộng':'dấu cộng','dấutrừ':'dấu trừ','dấuở':'dấu ở','dấugiữa':'dấu giữa','cặpnhanh':'cặp nhanh','cácthành':'các thành','cácbước':'các bước','cácphần':'các phần','cảbiểu':'cả biểu','cảngoặc':'cả ngoặc','đúngmột':'đúng một','dàiký':'dài ký','nhânriêng':'nhân riêng','nhântiếp':'nhân tiếp','nhântrước':'nhân trước','nhânhết':'nhân hết','nhânvới':'nhân với','gộphaiphần':'gộp hai phần','phầnđầu':'phần đầu','phầncuối':'phần cuối','phầnnhỏ':'phần nhỏ','phầnđó':'phần đó','phầntrăm':'phần trăm','mảngtheo':'mảng theo','cùngmàu':'cùng màu','cùngcâu':'cùng câu','câutrúc':'cấu trúc','tácvụ':'tác vụ','thứtự':'thứ tự','trongđề':'trong đề','trongkho':'trong kho','trongmiền':'trong miền','trongphép':'trong phép','trongngoặc':'trong ngoặc','trongbảng':'trong bảng','đểlấy':'để lấy','cóthể':'có thể','có7':'có 7','vớikhoảng':'với khoảng','dùngmộtsố':'dùng một số','trướcphần':'trước phần','sangphải':'sang phải','phảicó':'phải có','mốcthì':'mốc thì','lấymỗi':'lấy mỗi','phốihợp':'phối hợp','nếucó':'nếu có','đãbiếtlà':'đã biết là','đầubài':'đầu bài','mớilà':'mới là','độchênh×':'độ chênh ×','thứba':'thứ ba','kiểu2':'kiểu 2','khorole':'kho role','vẫnphải':'vẫn phải','nguyêntắc':'nguyên tắc','tínhnhư':'tính như','mớitrộn':'mới trộn','đúngmộtlần':'đúng một lần','đầuđộc':'đầu độc','sốlớn':'số lớn','nhânthêm':'nhân thêm','đượcmốc':'được mốc','tổngđã':'tổng đã','bằngcách':'bằng cách','chỉđược':'chỉ được','mỗithẻ':'mỗi thẻ','mốcvàdanh':'mốc và danh','danh sáchứng':'danh sách ứng','tậncùng':'tận cùng','cóhai':'có hai','cócạnh':'có cạnh','đãbiến':'đã biến','đổiđể':'đổi để','khichênh':'khi chênh','đềubằng':'đều bằng','bỏdạy':'bỏ dạy','sẵnđáp':'sẵn đáp','cósố':'có số','cócùng':'có cùng','đủtừng':'đủ từng','chỉvới':'chỉ với','chỉvì':'chỉ vì','cốđịnh':'cố định','giữanhaivàchia':'giữa nhân và chia','cóngoặc':'có ngoặc','khôngcó':'không có','cầucố':'cần cố','đọcđề':'đọc đề','đến2':'đến 2','đếnkhi':'đến khi','kháctỷ':'khác tỷ','nhậpvào':'nhập vào','lầnđầu':'lần đầu','đềbài':'đề bài','thànhtích':'thành tích','cộng/thương':'cộng/thương'}
# Từ vựng âm tiết từ nội dung tiếng Việt hiện có; chỉ sửa khoảng trắng bản thảo.
_vocab_text=(HUB/'outputs/practice-teaching-audit-2026-10-24/inventory.json').read_text()+(HUB/'docs/product/practice.md').read_text()+(HUB/'outputs/practice-four-prototype-2026-10-24/src/content.js').read_text()
_vocab=set(w.lower() for w in re.findall(r'[A-Za-zÀ-ỹ]+',_vocab_text) if len(w)<=9)
_vocab.update("tìm cạnh của hình vuông có dùng mốc để khoanh vùng lọc ứng viên theo đuôi rồi tính khi đã quen sẽ nhớ cặp nhanh hơn ẩn chiều ô diện tích giữa bên hai thẻ danh sách thử mỗi so nằm nên căn trong miền đang học các số bình phương tận cùng bằng cách tách khớp đúng chữ cuối chỉ giúp không đủ kết luận ví dụ thể là độ dài phải phép nhân ở trên kiểm chứng sau phải đưa sẵn đáp án giải thích nền hỗ trợ cùng xem bắt buộc đạt trước điều kiện đầu bài biết luôn phối hợp khoảng riêng cột giữ màn dấu đây đổi tích gợi tự cho ghép với chỉ cộng cả lấy nguồn bội kho vẫn dạy chung số mũ bậc lớp thứ ba thừa giá trị tổng phần biệt toàn bộ nhân chục nhỏ lớn thẳng cộng trừ trước sau thêm bớt bước mới lượt kiến thức phát sinh minh họa nối nguyên liệu cách ngược tiến độ tốc đúng sai hồi kiểm tra nhập một về theo có thể bởi vừa ban đầu thiếu cần cũng thành phía dưới ra đưa giữa trong ngoài vào tầng lặp đủ dải quanh gấp đoạn dài ngắn đều nhau số gọi này ấy lớp gắn rút nhau bằng ghép với đếm cụm hoàn tất hơn thấp cao ngay chữ ngược lại vẫn bằng khung thể hiện biến thành miếng một thử thứ hai tiếp xuống hình vuông tích trữ vị trí đích đổi tròn chia học chưa kết nếu tômàu như vậy thay vị giữ lần thẻ nhãn tử mẫu đứng mới lượt ngưỡng pass gate fact role".split())
_vocab.update("màu toàn thanh chênh chính tạo hai phương vàng xanh ký tô đừng biểu vụ mặc dù đẳng hoạ họa hoặc lưới nhỏ thước nhóm nay vế trái phải bất kể dấu quả ngoặc trượt thay kết thúc phép tên gộp ở thức trở thành nhầm kiểu lẫn với theo tên nguồn thô dù lồng nhau khi thoát tích con khó nên có tách không quên hai gấp tỷ lệ cùng gợi lên xuống đuôi vẽ cạnh thử duy nhất cột đủ mục đích dịch nét cách hiểu phép toán nguyên tắc dễ khó lẫn sẵn nhẩm bên trên dưới gạch bỏ tất cả nhóm khác vế này đó ngưỡng khoảng chặn chọn giữ tiếp nối lớp góc xếp mỗi lần đôi đơn vị".split())
def segment_word(word):
 low=word.lower()
 if low in _vocab or not re.search(r'[À-ỹ]',word):return word
 n=len(low);dp={0:[]}
 for i in range(n):
  if i not in dp:continue
  for j in range(i+1,min(n,i+9)+1):
   if low[i:j] not in _vocab or (j-i==1 and low[i:j] not in ['ở','ô','ý','á','à']):continue
   candidate=dp[i]+[word[i:j]]
   if j not in dp or len(candidate)<len(dp[j]):dp[j]=candidate
 return ' '.join(dp[n]) if n in dp else word
def clean(s):
 if not isinstance(s,str):return s
 for _ in range(3):
  for a,b in replacements.items():s=s.replace(a,b)
 s=re.sub(r'(?<=[A-Za-zÀ-ỹ])(?=\d)', ' ',s)
 s=re.sub(r'(?<=\d)(?=[A-Za-zÀ-ỹ])', ' ',s)
 s=re.sub(r'(?<=%)(?=[A-Za-zÀ-ỹ])',' ',s)
 s=re.sub(r'(?<=[A-Za-zÀ-ỹ])(?=√)',' ',s)
 s=re.sub(r'(?<=[.!?;:])(?=[A-Za-zÀ-ỹ])',' ',s)
 s=re.sub(r'(?<=[⁰¹²³⁴⁵⁶⁷⁸⁹])(?=[A-Za-zÀ-ỹ])',' ',s)
 s=re.sub(r'(?<=[⁰¹²³⁴⁵⁶⁷⁸⁹])\.(?=\d)', '. ',s)
 s=s.replace('tư.60','tư. 60').replace('haisignlàhaiphương','hai dấu là hai phương')
 s=re.sub(r'[A-Za-zÀ-ỹ]+',lambda m:segment_word(m[0]),s)
 s=re.sub(r'(?<=[,;])(?=\S)',' ',s)
 s=s.replace('Tômàu','Tô màu').replace('chênh×chính','chênh × chính').replace('khôngtạobước×','không tạo bước ×')
 return s

def clean_obj(x):
 if isinstance(x,str):return clean(x)
 if isinstance(x,list):return [clean_obj(v) for v in x]
 if isinstance(x,dict):return {k:clean_obj(v) for k,v in x.items()}
 return x
# Chốt lại diễn giải có tính đặc thù thay vì gợi ý dùng cho mọi miền.
U['M3']['retry']='32 × 3 = 96'
U['X1']['retry']='7 + ? = 16 → 9'
U['M1']['steps']=[step('Tìm hai nhóm','2 × 7 = 14','Hai nhóm, mỗi nhóm7, có14ô.','Không cộng2+7để thay cho hai nhóm7.'),step('Gấp đôi số nhóm','14 + 14 = 28','4nhóm là hai cặp2nhóm; lấy hai lần14.','Phải lấy cả hai cặp, không chỉ dừng ở14.')]
for uid,variant in {
 'M3':'Hai chữ số nhân2–4, không nhớ ở từng hàng; có thể đảo thừa số khi hiển thị nhưng không coi là fact mới.',
 'M4a':'Số10–39nhân3hoặc4; có nhớ ở đơn vị. Tích con chục và đơn vị đều được giải thích.',
 'M7':'Hai thừa số12–19; học tách phần10và đơn vị2–9. Có nhớ khi cộng tích; không đưa số tròn chục vào miền đích.',
 'M9':'Thừa số ba chữ số101–999nhân3–9; phủ chữ số0bên trong và nhớ ở nhiều hàng.',
 'M10':'Hai thừa số23–89, không tròn chục theo nguồn; hai tích con đều có thể tách tiếp.',
 'M11':'Hai thừa số56–99, không tròn chục; phủ tích lớn và cộng có nhớ.',
 'M12':'Thừa số101–899nhân12–49; tách số hai chữ số trước, rồi mở hướng dẫn tích con khi cần.'}.items():U[uid]['variants']=variant
for uid in ['D4','D4a','D5','D6','D7']:
 st=U[uid]['steps'][2];a,b=map(int,re.findall(r'\d+',st['expression'].split('=')[0]));q=a//b
 if b>=10:
  st['why']=f'Thử nhóm nhỏ: 2×{b}={2*b}; gấp đôi được4×{b}={4*b}. So với phần còn lại{a}, tiếp tục thêm/bớt nhóm để chạm đúng tổng; số nhóm cần là{q}.'
 elif q>=10:st['why']=f'{b}×10={b*10}; còn{a-b*10}; {b}×{q-10}={a-b*10}. Có10+{q-10}={q}nhóm.'
 else:st['why']=f'Tìm số nhóm trong bảng{b}: {b}×{q}={a}. Có thể bắt đầu từ5nhóm rồi thêm/bớt từng nhóm.'
# Chỉ áp clean vào nội dung, không đụng ID/method có ý nghĩa máy.
for u in units:
 for k in ['title','idea','visual','prerequisites','variants','prompt','retry','steps','supplements']:
  if k in u:u[k]=clean_obj(u[k])
 for st in u['steps']:
  st['answer']=eval_expr(st['expression'].split('=')[-1]);st['microguide']=microguide(st['expression'])
  detail=[]
  for eq in st['microguide']:
   sub=microguide(eq)
   if sub and sub!=[eq]:detail.extend(sub)
   detail.append(eq)
  st['microguide']=list(dict.fromkeys(detail))
  if len(st['microguide'])==1 and eval_expr(st['microguide'][0].split('=')[0])==st['answer']:st['microguide']=[]
  st['inputTask']=st['expression'].split('=')[0].strip()+' = ?'
# Ánh xạ bài cụ thể trước khi tính nhu cầu/cutoff, có miền và method.
def resolve_target(t):
 source=t['source'];method=t['method'];p=t['prompt'];ans=t['answer']
 if source in ['S1','S3','S5']:return source
 if source in ['S2','S6','S8']:
  for lo,hi in [(6,12),(13,19),(20,25),(26,35),(36,50)]:
   if lo<=ans<=hi:return f'ROOT{lo}-{hi}'
 if source in ['S4','S7']:
  n=int(p[:-1])
  for lo,hi in [(13,19),(20,29),(30,39),(40,50)]:
   if lo<=n<=hi:return f'SQ{lo}-{hi}'
 matches=[u['id'] for u in units if source in u['sources'] and method==u['method'] and u['domain'] is None]
 if source=='S9':return 'S9-root' if method=='root' else 'S9-square'
 assert len(matches)==1,(t,matches)
 return matches[0]
counts={u['id']:0 for u in units};mapped=[]
for t in BANK['targets']:
 uid=resolve_target(t);counts[uid]+=1;mapped.append((t,uid))
for i,u in enumerate(units,1):
 u['order']=i;u['category']={'C':'Cộng & trừ','M':'Nhân','D':'Chia','P':'% & phân số','S':'Bình phương & lũy thừa','R':'Căn chính phương','X':'Biểu thức & tìm số','T':'Câu ghép'}[u['id'][0]]
 u['sourceProfiles']=[SOURCES[s] for s in u['sources']]
 u['compiledPool']=counts[u['id']]
 targets=[t for t,uid in mapped if uid==u['id']]
 u['benchmark']=dict(rule='Từng câu làm thẳng: 60% × max(3000, round(2600 × d)) ms; lấy d của đúng nguồn và tác vụ. Giữ nguồn d khi miền mới đi qua nhiều nguồn.',minMs=min(t['targetMs'] for t in targets),maxMs=max(t['targetMs'] for t in targets),intermediate='Bước giải thích/kiểm tra không có gate thời gian. Bài chấm thao tác mới cần cấu hình lại atom/weight theo phương pháp được duyệt; chưa gán giây mới trong bản nội dung này.')
 if u['id']=='M4':u['existingStageBenchmarks']=[dict(title='Nhân10',targetMs=2100,total=20,min=18),dict(title='Cộng thêm số ban đầu',targetMs=3300,total=20,min=18),dict(title='Làm thẳng',targetMs=3900,total=20,min=18)]
 if u['finite']:
  n=u['finite'];u['assessment']=dict(status='Draft — N và ngưỡng chưa chốt',total=n,min=math.ceil(n*.9),rule=f'Đề xuất bài làm thẳng phủ {n} fact trong miền, cần {math.ceil(n*.9)}/{n} câu đúng và kịp mốc; chưa áp dụng vào game. Không tự dùng N này cho mọi bước con.')
 else:u['assessment']=dict(status='Giữ hợp đồng hiện tại cho bài làm thẳng',total=20,min=18,rule='20 câu / đạt 18 câu đúng và kịp mốc. Không gộp nhánh khác để lấp kho; bước con mới chưa đủ kho phải được review riêng.')
 u['stepAssessmentPolicy']='Các bước luyện có chấm điểm của dạng thường giữ20câu/pass18. Các dòng giải thích hoặc kiểm tra ngược không tự trở thành bài riêng. Với bước mới có kho nhỏ, cấu hình bài chấm còn chờ review; vẫn giữ đủ hướng dẫn.'
 u['flow']=['Vào dạng: thấy cách nhẩm và ví dụ đầy đủ ngay, trước danh sách bước.','Xem hình theo nhóm đại lượng (brief minh hoạ trong bản này, chưa render toàn thư viện).','Thử từng bước không tính giờ; sai thì gợi ý đúng phần đang làm, nhập sửa rồi thử câu khác.','Chọn bước cần luyện; gợi ý bước chưa đạt tiếp theo, luôn cho quay lại bước đã đạt.','Bài chấm làm thẳng giữ phép tính/bàn phím/thanh mốc như game; không hiện lời giải sẵn.','Kết quả tách Sai / Hết giờ / Đúng nhưng chậm. Mở câu để xem đáp án và cách làm.','Đạt bước con chỉ lưu bước; đạt làm thẳng mới hoàn thành đúng mục tiêu của dạng/mức và chế độ.']
 u['generationRule']=dict(source='Giữ generator gốc của các mã nguồn; lọc theo method và miền ở mapping.json. Không sinh thêm miền số chỉ để đủ câu.',worked='Dùng cùng một câu đích cho ví dụ và các bước cấu thành. Sinh câu đích mới trước rồi tính các bước bằng đúng phương pháp đã duyệt.',practice='Bài làm thẳng: lấy đúng một dạng/mức, xáo thứ tự, ưu tiên chưa gặp/gặp lâu. Không chặn luyện lại; không dùng đảo đề để giả tăng số fact.',smallPool='Kho con ít: vẫn dạy và cho thử có hỗ trợ; chưa tự biến thành bài20câu bằng cách kéo nội dung khác vào.',help='Câu được giúp hoặc đã thấy đáp án chỉ tính lượt học; không cấp đạt độc lập. Bài ngắn hữu hạn cần hợp đồng phủ/exposure mới trước khi implement.')
 u['errorFlow']=dict(wrong='Giữ nguyên câu và câu trả lời vừa nhập; hiện đáp án đúng, chỉ rõ bước có thể kiểm tra. Không khẳng định người chơi có một lỗi tư duy cụ thể chỉ từ đáp án.',hint='Mở một gợi ý trước; có thể xem đủ các bước. Khi cần tích con hoặc căn còn khó, mở hướng dẫn con tại chỗ.',repair='Cho nhập sửa không chạy giờ; sau khi hiểu, chuyển câu khác cùng kiểu. Câu đã lộ lời giải không trở thành câu đạt độc lập.',slow='Nếu đúng nhưng chậm: công nhận phần đúng, ghi rõ chưa kịp mốc, không gọi là sai toán.',timeout='Hết thời gian: hiện riêng trạng thái hết giờ, sau đó vẫn mở cách làm; không đoán nguyên nhân.')
 u['practiceStages']=[dict(title=s['title'],sample=s['inputTask'],purpose=s['why'],assessment='Bước học có hướng dẫn. Việc tách thành bài chấm độc lập và kho câu cần review theo dạng; không tự gate20câu cho mọi dòng giải.') for s in u['steps']]+[dict(title='Làm thẳng cả phép tính',sample=u['prompt'],purpose='Tự phối hợp các thao tác, không thấy kết quả trung gian.',assessment=u['assessment']['rule'])]
# Bỏ dòng nhắc ký hiệu/kiểm tra ngược khỏi danh sách bài luyện, giữ chúng trong nội dung học.
for u in units:
 if u['id'] in ['S1','S3','S5','D1','D2','M1','M2','P1-10','P1-50','X1','X3','X4','P7'] or u['id'].startswith('ROOT') or u['id']=='S9-root':
  u['practiceStages']=[dict(title='Thử có hướng dẫn',sample=u['prompt'],purpose='Tự đi qua từng phần có hình/gợi ý; không tính thời gian hoặc cấp đạt.',assessment='Lượt học, không phải bài đo.'),u['practiceStages'][-1]]
 if u['id']=='M4':
  for st,b in zip(u['practiceStages'],u['existingStageBenchmarks']):st['assessment']=f"20 câu, đạt18/20; mốc hiện có{b['targetMs']/1000:g}giây/câu."
# Kiểm tra số học và độ phủ (không giả là QA runtime/giáo dục).
checks=[]
def equation(eq):
 lhs,rhs=eq.split('=');assert math.isclose(eval_expr(lhs),eval_expr(rhs),abs_tol=1e-9),eq;checks.append(eq)
for u in units:
 for st in u['steps']:
  equation(st['expression'])
  for eq in st['microguide']:equation(eq)
 for sup in u.get('supplements',[]):
  for eq in sup['equations']:equation(eq)
 assert u['compiledPool']>0,u['id']
 assert u['steps'] and u['idea'] and u['retry'] and all(st['why'] and st['error'] for st in u['steps'])
assert len(units)==83
assert set(s for u in units for s in u['sources'])==set(SOURCES)
# Kiểm tra mẫu retry của mọi dạng, kể cả phần trăm/tìm ẩn.
def task_answer(p):
 p=p.strip()
 if p.startswith('Dư của '):a,b=map(int,re.findall(r'\d+',p));return a%b
 m=re.fullmatch(r'(\d+)% của (\d+)',p)
 if m:return int(m[1])*int(m[2])/100
 m=re.fullmatch(r'(\d+)/(\d+) của (\d+)',p)
 if m:return int(m[1])*int(m[3])/int(m[2])
 m=re.fullmatch(r'(\d+) (tăng|giảm) (\d+)%',p)
 if m:return int(m[1])*(1+(1 if m[2]=='tăng' else -1)*int(m[3])/100)
 m=re.fullmatch(r'(\d+)% của \? là (\d+)',p)
 if m:return int(m[2])*100/int(m[1])
 if '?' in p:
  lhs,rhs=p.split('=');nums=re.findall(r'\d+',lhs);a=int(nums[0]);r=int(rhs)
  return r/a if '×' in lhs else r-a
 return eval_expr(p)
for u in units:
 u['answer']=task_answer(u['prompt'])
 retry=u['retry']
 if '→' in retry:p,a=retry.rsplit('→',1)
 else:p,a=retry.rsplit('=',1)
 expected=task_answer(p.strip());assert math.isclose(expected,float(a)),(u['id'],retry,expected)
 u['retryTask']=dict(prompt=p.strip(),answer=expected)
 # Whole example matches its last worked expression, except final identity checks of find-unknown.
 if '?' not in u['prompt'] and not u['prompt'].startswith('Dư'):
  assert math.isclose(u['answer'],u['steps'][-1]['answer']),(u['id'],u['answer'],u['steps'][-1])
# X1/X3/X4/P7 final check equals original total/part; lookup value is stored separately.
validation=dict(status='PASS',sourceHead=BANK['head'],sourceCount=len(SOURCES),units=len(units),compiledTargetMappings=len(mapped),uniqueDestinationForEveryCompiledTarget=True,workedEquations=len(checks),retriesChecked=len(units),stages=sum(len(u['steps']) for u in units),limitations=['Độ phủ toàn bộ kho compiler hiện hành, không phải liệt kê hết mọi kết hợp toán học của generator lớn.','Số học/ánh xạ qua, chưa kiểm nghiệm hiệu quả học hoặc visualQA browser.','N/ngưỡng miền nhỏ, miền mức và nấc học đều Draft chờ Huy review.','Chưa thay game/selector/cutoff, chưa deploy.'])
(OUT/'curriculum.json').write_text(json.dumps(dict(status='Authored draft for review',sourceHead=BANK['head'],units=units),ensure_ascii=False,indent=2)+'\n')
(OUT/'mapping.json').write_text(json.dumps(dict(status='Draft, chưa dùng trong selector',resolver='source + actual method + numeric domain, before aggregate/rank/top-K/cutoff',units=[{k:u[k] for k in ['id','sources','method','domain','compiledPool']} for u in units]),ensure_ascii=False,indent=2)+'\n')
(OUT/'validation.json').write_text(json.dumps(validation,ensure_ascii=False,indent=2)+'\n')
forms=OUT/'forms';forms.mkdir(exist_ok=True)
for u in units:
 text=f"# {u['order']:02}. {u['title']}\n\n**{u['status']}** · `{u['id']}` · nguồn {', '.join(u['sources'])}.\n\n## Người chơi thấy đầu tiên\n\n**{u['prompt']} = {u['answer']:g}**\n\n{u['idea']}\n\nMinh họa dự kiến (chưa render): {u['visual']}\n\n## Hướng dẫn từng bước\n\n"
 for j,s in enumerate(u['steps'],1):
  text+=f"### {j}. {s['title']}\n\n**{s['expression']}**\n\n{s['why']}\n\nNếu sai: {s['error']}\n\n"
  if s['microguide']:text+='Tách tiếp nếu phép con còn khó: '+'; '.join(s['microguide'])+'.\n\n'
 for s in u.get('supplements',[]):text+=f"Ví dụ bổ sung **{s['prompt']}**: {s['idea']}\n\n"+' → '.join(s['equations'])+'\n\n'
 text+=f"## Từ học sang luyện\n\nNội dung bước đề xuất để review; một dòng giải thích/kiểm tra không tự trở thành gate bắt buộc.\n\n"+'\n'.join(f"{j}. {s['title']}: {s['sample']} — {s['assessment']}" for j,s in enumerate(u['practiceStages'],1))+f"\n\nCâu thử lại: **{u['retry']}**.\n\nNền hỗ trợ: {u['prerequisites']}\n\nPhạm vi/biến thể: {u['variants']}\n\n## Sinh câu và benchmark\n\n"+'\n\n'.join(u['generationRule'].values())+f"\n\n{u['assessment']['status']}: {u['assessment']['rule']}\n\nMốc làm thẳng hiện có: {u['benchmark']['minMs']/1000:g}–{u['benchmark']['maxMs']/1000:g} giây, theo nguồn. {u['benchmark']['rule']}\n\n{u['benchmark']['intermediate']}\n\n## Xử lý lỗi\n\n"+'\n\n'.join(u['errorFlow'].values())+'\n\n## Huy review\n\n- [ ] Dạng và phạm vi đúng\n- [ ] Cách giải thích dễ hiểu\n- [ ] Các bước có mục đích rõ\n- [ ] Ví dụ/sai/thử lại đủ\n- [ ] Chia bài/N/ngưỡng được duyệt riêng\n\nGóp ý: …\n'
 (forms/(u['id']+'.md')).write_text(text)
index='# Bộ nội dung luyện tập — bản review24/10/2026\n\n83bài/phương pháp đề xuất phủ65mã nguồn hiện có; không phải83generator game mới. Tất cả nội dung biên tập và cấu hình mới chờ Huy duyệt.\n\nNguyên tắc đã chốt: tách3họ lũy thừa; căn/bình phương học dần; các miền hữu hạn này được ít hơn20câu. Số mức/N/ngưỡng cụ thể chưa chốt. Dạng thường giữ20/18ở bài làm thẳng.\n\nMỗi bài có hướng dẫn hiện ngay đầu, mục đích từng bước, gợi ý khi sai, ví dụ khó/biến thể, câu thử lại và nguồn benchmark. Đây là nội dung review, chưa phải thư viện hình minh họa/prototype toàn bộ game.\n\n[Đối chiếu bộ chọn mục tiêu](selector-alignment.md) · [Kiểm tra](validation.json) · [Dữ liệu nội dung](curriculum.json) · [Trang review](review.html)\n\n| # | Bài | Nguồn | Kho compiler | Bài làm thẳng |\n|---|---|---|---:|---|\n'
for u in units:index+=f"|{u['order']}|[{u['title']}](forms/{u['id']}.md)|{', '.join(u['sources'])}|{u['compiledPool']}|{u['assessment']['min']}/{u['assessment']['total']}{' (Draft)' if u['finite'] else ''}|\n"
index+='\n## Kiểm tra đã làm\n\n'+json.dumps(validation,ensure_ascii=False,indent=2)+'\n'
(OUT/'INDEX.md').write_text(index)
print(json.dumps(validation,ensure_ascii=False,indent=2))

"""Builds links.csv + tracker.xlsx for US organic week 1. No player data inside."""
import csv
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.worksheet.datavalidation import DataValidation
BASE='https://apps.apple.com/app/apple-store/id6823474910?pt=129623506&ct={}&mt=8'
TYPES={'k1':'K1 Nhẩm nhanh/mẹo','k2':'K2 Chống thối não','k3':'K3 Đấu với bạn','k4':'K4 Thử thách/fail','k5':'K5 So điểm'}
th=[('P01','01/12','08:00','k2','S6'),('P02','01/12','23:30','k5','S7'),('P03','02/12','08:00','k4','S1'),
('P04','02/12','23:30','k1','video'),('P05','03/12','08:00','k3','S9'),('P06','03/12','23:30','k2','S2'),
('P07','04/12','08:00','k4','S3'),('P08','04/12','23:30','k5','S7'),('P09','05/12','08:00','k1','S10'),
('P10','05/12','23:30','k3','tag'),('P11','06/12','08:00','k1','S10'),('P12','07/12','08:00','k2','quan điểm')]
vid=[('01/12','k2','V2'),('02/12','k4','V4'),('03/12','k3','V3'),('04/12','k1','V1'),('05/12','k5','pause'),('06/12','k2','V2B'),('07/12','k1','mẹo x11')]
xmap={'P02':'k5','P04':'k1','P09':'k1','P11':'k1','P12':'k2'}
rows=[]
for pid,d,t,k,s in th:
    mmdd=d[3:5]+d[0:2]; ab='a' if t=='08:00' else 'b'
    rows.append([pid,d,t,'Threads',TYPES[k],s,f'us_th_{mmdd}{ab}_{k}'])
for d,k,v in vid:
    mmdd=d[3:5]+d[0:2]
    rows.append([f'TT-{d}',d,'08:00','TikTok (bio)',TYPES[k],v,f'us_tt_{mmdd}'])
    rows.append([f'IG-{d}',d,'08:00','Instagram (bio)',TYPES[k],v,f'us_ig_{mmdd}'])
for pid,d,t,k,s in th:
    if pid in xmap:
        mmdd=d[3:5]+d[0:2]
        rows.append([f'X-{pid}',d,t,'X (tùy chọn)',TYPES[k],s,f'us_x_{mmdd}_{k}'])
for r in rows: assert len(r[6])<=40
with open('links.csv','w',newline='') as f:
    w=csv.writer(f); w.writerow(['bai','ngay_VN','gio_VN','kenh','kieu','cau_truc','ct','link'])
    for r in rows: w.writerow(r+[BASE.format(r[6])])

wb=Workbook(); H=Font(bold=True,color='FFFFFF'); HF=PatternFill('solid',fgColor='1F4E79'); IN=PatternFill('solid',fgColor='FFF2CC')
ws=wb.active; ws.title='Theo bài'
cols=['Bài','Ngày VN','Giờ VN','Kênh','Kiểu','Cấu trúc','ct','Link App Store','URL bài (dán)','Xem 24h','Xem 72h','Like','Reply','Repost/Share',
'Xem trang App Store (ASC, US)','Cài lần đầu (ASC, US)','Cài / 1.000 xem','Xem → cài %','Ghi chú']
ws.append(cols)
for c in ws[1]: c.font=H; c.fill=HF; c.alignment=Alignment(wrap_text=True,vertical='top')
for i,r in enumerate(rows,start=2):
    ws.append(r+[BASE.format(r[6]),None,None,None,None,None,None,None,None,
      f'=IF(K{i}>0,P{i}/K{i}*1000,"")',f'=IF(K{i}>0,P{i}/K{i},"")',None])
    ws[f'R{i}'].number_format='0.00%'; ws[f'Q{i}'].number_format='0.0'
    for col in 'IJKLMNOP': ws[f'{col}{i}'].fill=IN
n=len(rows)+1
for col,wd in zip('ABCDEFGHIJKLMNOPQRS',[9,8,7,14,20,10,20,40,30,8,8,7,7,9,12,12,10,10,30]): ws.column_dimensions[col].width=wd
ws.freeze_panes='H2'
dv=DataValidation(type='list',formula1='"'+','.join(TYPES.values())+'"'); ws.add_data_validation(dv); dv.add(f'E2:E{n+60}')

s=wb.create_sheet('Theo kiểu')
s.append(['Kiểu','Số bài','Xem 72h','Cài (ASC)','Cài / 1.000 xem','Xem → cài %','Đạt ≥1%?','Quyết định tuần (giữ / bỏ / thử thêm)'])
for c in s[1]: c.font=H; c.fill=HF; c.alignment=Alignment(wrap_text=True)
for j,t in enumerate(TYPES.values(),start=2):
    s.append([t,f"=COUNTIF('Theo bài'!E:E,A{j})",f"=SUMIF('Theo bài'!E:E,A{j},'Theo bài'!K:K)",f"=SUMIF('Theo bài'!E:E,A{j},'Theo bài'!P:P)",
      f'=IF(C{j}>0,D{j}/C{j}*1000,"")',f'=IF(C{j}>0,D{j}/C{j},"")',f'=IF(C{j}<1000,"chưa đủ xem",IF(D{j}/C{j}>=0.01,"đạt","chưa"))',None])
    s[f'F{j}'].number_format='0.00%'; s[f'E{j}'].number_format='0.0'
for col,wd in zip('ABCDEFGH',[22,8,10,10,12,12,14,36]): s.column_dimensions[col].width=wd
s.append([]); s.append(['Lưu ý: bài TikTok/IG dùng link bio theo ngày; video còn người xem nhiều ngày sau nên số theo ngày chỉ là xấp xỉ. Dưới 1.000 lượt xem/kiểu: chưa kết luận.'])

g=wb.create_sheet('Theo tuần')
g.append(['Tuần','Cài Mỹ/ngày TB (ASC, lọc US)','Tổng xem tuần','Kiểu đạt ≥1%','Người mới lang=en (server)','D1 (giờ New York)','D7','Mốc snapshot VN','Ghi chú'])
for c in g[1]: c.font=H; c.fill=HF; c.alignment=Alignment(wrap_text=True)
g.append(['Nền 17–23/11','Huy kiểm nguồn số 50',None,None,'4 thiết bị/7 ngày (app 1, web 3)','—','—','23/11 23:45:20','snapshot cũ; app/web chưa mặc định tiếng Anh'])
for w in ['T1 01–07/12','T2 08–14/12','T3 15–21/12','T4 22–28/12']: g.append([w])
g.append([]); g.append(['Đích tháng 12 (Draft)','300','~30.000/ngày nếu 1%','≥ 2 kiểu','≥ 200','≥ 35%','≥ 10%'])
for col,wd in zip('ABCDEFGHI',[16,18,14,12,18,14,8,16,40]): g.column_dimensions[col].width=wd

h=wb.create_sheet('Hướng dẫn')
for line in ['Ô vàng: Huy điền. Ô khác tự tính.',
 'Xem 24h/72h, like, reply, share: Insights của bài trên Threads/TikTok/Instagram/X.',
 'Xem trang App Store + Cài lần đầu: App Store Connect → Analytics → Acquisition → Campaigns, lọc Territory = United States, đọc theo từng ct. Apple chậm 1–2 ngày.',
 'Người xem tự tìm tên app trên App Store không được tính vào ct nào → tỷ lệ thật cao hơn bảng.',
 'Thứ Hai: gửi Claude file này + ảnh màn Campaigns. Claude xếp hạng kiểu, giữ 2 tốt nhất, bỏ kiểu kém nhất.',
 'Thêm bài mới: chép một dòng, đổi ct (dạng us_<kênh>_<mmdd><a|b>_<k#>), link tự sinh theo mẫu ở links.csv.']:
    h.append([line])
h.column_dimensions['A'].width=120
wb.save('tracker.xlsx'); print(len(rows),'links')

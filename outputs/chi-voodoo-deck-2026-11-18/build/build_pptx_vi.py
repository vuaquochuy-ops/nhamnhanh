import json,os,copy
from pptx import Presentation
from pptx.util import Inches,Pt,Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN,MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE,XL_TICK_LABEL_POSITION
from pptx.oxml.ns import qn
from lxml import etree
from PIL import Image,ImageDraw
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));A=ROOT+'/assets'
VID=ROOT+'/assets/vi/choi-thu.mp4'
INK=RGBColor(0x1A,0x22,0x38);MUTE=RGBColor(0x4A,0x52,0x70);YEL=RGBColor(0xFF,0xC9,0x3C);RED=RGBColor(0xD8,0x35,0x2A);PALE=RGBColor(0xFF,0xE6,0x80);WH=RGBColor(255,255,255)
# paper background
bg=Image.new('RGB',(1280,720),(0xFB,0xF9,0xEE));d=ImageDraw.Draw(bg)
for k in range(0,1281,32): d.line([(k-1,0),(k-1,720)],fill=(0xE6,0xE1,0xC8))
for k in range(0,721,32): d.line([(0,k-1),(1280,k-1)],fill=(0xE6,0xE1,0xC8))
bg.save(A+'/paper.png')
P=Presentation();P.slide_width=Inches(13.3333);P.slide_height=Inches(7.5)
blank=P.slide_layouts[6]
px=lambda v:Emu(int(v/96*914400))
def slide():
    s=P.slides.add_slide(blank);s.background.fill.solid();s.background.fill.fore_color.rgb=RGBColor(0xFB,0xF9,0xEE);return s
def tb(s,x,y,w,h,runs,size=18,bold=False,color=INK,align=PP_ALIGN.LEFT,ls=None,name=None):
    t=s.shapes.add_textbox(px(x),px(y),px(w),px(h));f=t.text_frame;f.word_wrap=True
    f.margin_left=f.margin_right=f.margin_top=f.margin_bottom=0;f.vertical_anchor=MSO_ANCHOR.TOP
    if name:t.name=name
    paras=runs if isinstance(runs,list) and runs and isinstance(runs[0],list) else [runs if isinstance(runs,list) else [(runs,{})]]
    for i,pr in enumerate(paras):
        p=f.paragraphs[0] if i==0 else f.add_paragraph();p.alignment=align
        if ls:p.line_spacing=ls
        for txt,o in pr:
            r=p.add_run();r.text=txt;r.font.name='Arial';r.font.size=Pt(o.get('size',size)*0.75)
            r.font.bold=o.get('bold',bold);r.font.color.rgb=o.get('color',color)
            if o.get('hl'):
                rPr=r._r.get_or_add_rPr();h=etree.SubElement(rPr,qn('a:highlight'));c=etree.SubElement(h,qn('a:srgbClr'));c.set('val','FFD84D')
                # highlight must precede latin
                lat=rPr.find(qn('a:latin'))
                if lat is not None:rPr.remove(h);lat.addprevious(h)
            if o.get('u'):r.font.underline=True
    return t
def box(s,x,y,w,h,fill=WH,line=INK,shadow=True,radius=0.08):
    if shadow:
        sh=s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,px(x+6),px(y+7),px(w),px(h));sh.fill.solid();sh.fill.fore_color.rgb=INK;sh.line.fill.background();sh.adjustments[0]=radius
    b=s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,px(x),px(y),px(w),px(h));b.fill.solid();b.fill.fore_color.rgb=fill;b.line.color.rgb=line;b.line.width=Pt(2.25);b.adjustments[0]=radius;return b
def head(s,kick,n):
    tb(s,70,44,600,20,[(kick.upper(),{'bold':True,'color':MUTE,'size':15})]);tb(s,1090,44,120,20,[(f'{n} / 4',{'bold':True,'color':MUTE,'size':15})],align=PP_ALIGN.RIGHT)
def foot(s,t,y=672):tb(s,70,y,1140,34,[(t,{'size':13,'color':MUTE})])
def notes(s,t):s.notes_slide.notes_text_frame.text=t

V=A+'/vi/'
vn=lambda n:f'{n:,}'.replace(',','.')
MID=RGBColor(0x2C,0x35,0x50)
def table(s,x,y,widths,rows,rh,spec):
    """rows: list of list of str; spec(r,c)->(size,bold,color,align)"""
    t=s.shapes.add_table(len(rows),len(widths),px(x),px(y),px(sum(widths)),px(rh*len(rows))).table
    tblPr=t._tbl.tblPr
    for a in ('firstRow','bandRow'):tblPr.set(a,'0')
    sid=tblPr.find(qn('a:tableStyleId'))
    if sid is not None:sid.text='{2D5ABB26-0587-4C30-8999-92F81FD0307C}'
    for c,w in enumerate(widths):t.columns[c].width=px(w)
    for r,row in enumerate(rows):
        t.rows[r].height=px(rh)
        for c,val in enumerate(row):
            cell=t.cell(r,c);cell.fill.background();cell.margin_left=cell.margin_right=px(4);cell.margin_top=cell.margin_bottom=px(2);cell.vertical_anchor=MSO_ANCHOR.MIDDLE
            sz,b,col,al=spec(r,c);p=cell.text_frame.paragraphs[0];p.alignment=al
            hlmark=val.startswith('§');val=val.lstrip('§');run=p.add_run();run.text=val;run.font.name='Arial';run.font.size=Pt(sz*0.75);run.font.bold=b;run.font.color.rgb=col
            if hlmark:
                rPr=run._r.get_or_add_rPr();h=etree.SubElement(rPr,qn('a:highlight'));c_=etree.SubElement(h,qn('a:srgbClr'));c_.set('val','FFD84D');lat=rPr.find(qn('a:latin'))
                if lat is not None:rPr.remove(h);lat.addprevious(h)
            tcPr=cell._tc.get_or_add_tcPr()
            for side in ('a:lnL','a:lnR','a:lnT'):
                ln=etree.SubElement(tcPr,qn(side));ln.set('w','0');etree.SubElement(ln,qn('a:noFill'))
            ln=etree.SubElement(tcPr,qn('a:lnB'));ln.set('w','12700' if r==0 else '9525');sf=etree.SubElement(ln,qn('a:solidFill'));cl=etree.SubElement(sf,qn('a:srgbClr'));cl.set('val','1A2238' if r==0 else 'C9C4A8')
            # lnB must come before fill in tcPr: move fill elements after
            for f in tcPr.findall(qn('a:noFill')):
                tcPr.remove(f);tcPr.append(f)
    return t
R=PP_ALIGN.RIGHT;Lf=PP_ALIGN.LEFT
# ---------- slide 1
s=slide();head(s,'Nhẩm Nhanh là game gì',1)
tb(s,68,78,600,100,[('Nhẩm Nhanh',{'bold':True,'size':78})])
tb(s,70,176,575,110,[('Game tính nhẩm: nhẩm càng nhanh, game ',{'bold':True}),('chấm trình theo cấp lớp',{'bold':True,'hl':True}),(' và chê thẳng, không nể.',{'bold':True})],size=24)
modes=[('Nước Rút','20 câu đúng, chạy đua với đồng hồ, 5 bậc'),('Cháy Não','60 giây, tính điểm và combo'),('Leo Tháp','Leo tầng, 3 tim, đánh trùm'),('Đấu hạng','Ghép 1v1 ngẫu nhiên, có điểm hạng và bảng xếp hạng'),('Hành trình','346 màn Lớp 1 đến Thiên tài, vượt màn kiểu Candy Crush'),('Đấu 1v1','Mời bạn bè đấu trực tiếp'),('Đua nhóm','Phòng 2 đến 8 người')]
for i,(a,b) in enumerate(modes):
    tb(s,70,300+i*34,130,26,[(a,{'bold':True,'size':20})]);tb(s,196,302+i*34,430,28,[(b,{'size':16,'color':MID})])
tb(s,70,632,550,24,[('Web  ·  iPhone  ·  iPad (viết tay bằng Apple Pencil)',{'bold':True,'size':16})])
def phone(x,y,w,img=None,video=False):
    h=w*2000/924
    sh=s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,px(x+5),px(y+6),px(w),px(h));sh.fill.solid();sh.fill.fore_color.rgb=INK;sh.line.fill.background();sh.adjustments[0]=0.09
    if video:
        m=s.shapes.add_movie(VID,px(x),px(y),px(w),px(h),poster_frame_image=V+'video_khung.jpg',mime_type='video/mp4');m.name='Video chơi thử Nước Rút'
    else:
        pic=s.shapes.add_picture(img,px(x),px(y),px(w),px(h));pic.line.color.rgb=INK;pic.line.width=Pt(2.25)
phone(650,84,250,video=True)
tb(s,650,632,250,20,[('Video chơi thử Nước Rút (bấm để xem)',{'bold':True,'size':13,'color':MID})],align=PP_ALIGN.CENTER)
phone(930,84,134,V+'anh_cham_ngu.jpg');phone(1078,84,134,V+'anh_ket_qua.jpg')
tb(s,930,382,134,36,[('Cháy Não: sai là bị “NGU”',{'bold':True,'size':13,'color':MID})],align=PP_ALIGN.CENTER)
tb(s,1078,382,134,36,[('Kết quả: chấm “Học sinh lớp 7”',{'bold':True,'size':13,'color':MID})],align=PP_ALIGN.CENTER)
ih=282*659/900
sh=s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,px(935),px(426),px(282),px(ih));sh.fill.solid();sh.fill.fore_color.rgb=INK;sh.line.fill.background();sh.adjustments[0]=0.06
pic=s.shapes.add_picture(V+'ipad_viet_but.jpg',px(930),px(420),px(282),px(ih));pic.line.color.rgb=INK;pic.line.width=Pt(2.25)
tb(s,930,640,282,20,[('iPad: viết đáp án bằng Apple Pencil',{'bold':True,'size':13,'color':MID})],align=PP_ALIGN.CENTER)
foot(s,'Ảnh chụp màn hình thật từ iPhone do em cung cấp; ảnh iPad lấy từ ảnh giới thiệu App Store. Hơn 21 nghìn thiết bị đã chơi (web và iOS, tính theo thiết bị, chưa khử trùng người). Đấu hạng và Hành trình hiện có trên web; bản iOS sẽ có trong bản cập nhật sắp tới.',672)
notes(s,"""Ý CỦA SLIDE: trả lời "game này là game gì": cách chơi, các chế độ, nền tảng. Video chơi thử là phần chính, ảnh chụp là phụ.
CHẾ ĐỘ (docs/product/gameplay.md, hoc-hanh-spec.md, ranked-versus-draft.md): Nước Rút (20 câu đúng, 5 bậc), Cháy Não (60 giây, combo), Leo Tháp (tầng, tim, trùm), Đấu hạng (ghép ngẫu nhiên 1v1, điểm hạng, bảng xếp hạng), Hành trình = Học Hành (346 màn, 25 chặng từ Lớp 1 đến Thiên tài, vượt màn tuần tự, chơi lại thoải mái), Đấu 1v1 mời bạn bằng mã/link, Đua nhóm 2 đến 8 người. "Kiểu Candy Crush" là cách founder mô tả concept.
TRẠNG THÁI: Đấu hạng và Học Hành đã lên production web từ 17/11 (docs/engineering/releases.md). Bản iOS đi cùng bản cập nhật 1.0.2; tại thời điểm làm deck chưa xác nhận phát hành trên App Store (founder cần xác nhận lại câu "bản iOS sẽ có trong bản cập nhật sắp tới" trước khi gửi).
NỀN TẢNG: web nhamnhanh.com, iPhone, iPad. game/app.json có supportsTablet: true; viết tay bằng Apple Pencil có ở bản iPad.
VIDEO VÀ ẢNH: video là bản quay màn hình ScreenRecording 29/10/2026 (iPhone, Nước Rút), nén H.264 720p, bỏ tiếng; có thể là bản build trước thời điểm gửi, không khẳng định trùng bản App Store hiện tại. Hai ảnh chụp thật từ iPhone của founder (Cháy Não với bóng ma 225 điểm; kết quả Nước Rút bậc 1 "Học sinh lớp 7", "kém hơn 84% người chơi bậc 1"); một ảnh có tab hệ thống màu tối ở mép phải đã được che. Ảnh iPad cắt từ ảnh giới thiệu App Store outputs/app-store-creatives-2026-10-29/stills/ipad-01-viet-bang-but.png (chụp thật trong khung iPad, viết "61 × 11 = 671" bằng bút). Không có thông tin cá nhân.
SỐ: "hơn 21 nghìn thiết bị" = 21.914 thiết bị có first_input (nhập số), tích lũy, snapshot 23/11/2026 23:45 giờ VN. Là device ID, không phải người duy nhất; chưa khử trùng web và iOS.""")
# ---------- slide 2
s=slide();head(s,'Người chơi đến từ đâu',2)
tb(s,70,74,1140,60,[('Chủ yếu từ ',{'bold':True,'size':44}),('bài đăng tự nhiên',{'bold':True,'size':44,'hl':True}),(' trên Threads',{'bold':True,'size':44})])
tb(s,70,150,230,70,[('14',{'bold':True,'size':64})]);tb(s,70,222,230,40,[('bài đăng trên Threads, từ 13/10 đến 17/11',{'bold':True,'size':15,'color':MUTE})])
tb(s,320,150,230,70,[('0 đ',{'bold':True,'size':64})]);tb(s,320,222,220,40,[('chi phí UA: chưa chạy quảng cáo trả phí',{'bold':True,'size':15,'color':MUTE})])
rows=[['','Tổng','Web','iOS'],['Đã nhập số (chơi ≥1 lần)',vn(21914),vn(17807),vn(4107)],['Hoàn thành ≥1 ván',vn(18842),vn(15057),vn(3785)]]
def sp2(r,c):
    if r==0:return (15,True,MUTE,R)
    if c==0:return (17,True,INK,Lf)
    if c==1:return (22,True,INK,R)
    return (20,False,MID,R)
table(s,70,290,[210,92,82,86],rows,46,sp2)
tb(s,70,408,470,40,[('Thiết bị có telemetry, tính tích lũy đến 23/11. Không phải số người duy nhất hay số lượt tải App Store.',{'size':14,'color':MUTE})])
tb(s,600,146,610,22,[('Người chơi mới mỗi ngày (lần đầu nhập số), 9/10 đến 22/11',{'bold':True,'size':15,'color':MUTE})])
daily=json.load(open(A+'/daily_new.json'))
import datetime as dt
cats=[dt.date.fromisoformat(d).strftime('%-d/%-m') for d,_,_ in daily]
cd=CategoryChartData();cd.categories=cats;cd.add_series('Web',[w for _,w,_ in daily]);cd.add_series('iOS',[a for _,_,a in daily])
CX,CY,CW,CH=600,170,610,300
gf=s.shapes.add_chart(XL_CHART_TYPE.COLUMN_STACKED,px(CX),px(CY),px(CW),px(CH),cd);gf.name='Người chơi mới mỗi ngày (chart sửa được)'
ch=gf.chart;ch.has_legend=True;ch.legend.include_in_layout=False;ch.legend.font.size=Pt(11);ch.legend.font.name='Arial'
from pptx.enum.chart import XL_LEGEND_POSITION
ch.legend.position=XL_LEGEND_POSITION.BOTTOM
pl=ch.plots[0];pl.gap_width=40;pl.overlap=100
for ser,col in zip(pl.series,(INK,YEL)):
    ser.format.fill.solid();ser.format.fill.fore_color.rgb=col
    if col==YEL:ser.format.line.color.rgb=INK;ser.format.line.width=Pt(0.75)
va=ch.value_axis;va.maximum_scale=5500;va.minimum_scale=0;va.major_unit=1000;va.tick_labels.font.size=Pt(9.5);va.tick_labels.font.name='Arial';va.tick_labels.font.color.rgb=MUTE
va.major_gridlines.format.line.color.rgb=RGBColor(0xD8,0xD4,0xC0);va.format.line.fill.background();va.tick_labels.number_format='#,##0';va.tick_labels.number_format_is_linked=False
ca=ch.category_axis;ca.tick_labels.font.size=Pt(9.5);ca.tick_labels.font.name='Arial';ca.tick_labels.font.color.rgb=MUTE
cax=ca._element;nm=cax.find(qn('c:noMultiLvlLbl'))
for tag,val in (('c:tickLblSkip','7'),('c:tickMarkSkip','1')):
    e=etree.Element(qn(tag));e.set('val',val)
    (nm.addprevious(e) if nm is not None else cax.append(e))
pa=ch._chartSpace.find('.//'+qn('c:plotArea'));lay=pa.find(qn('c:layout'))
if lay is None:
    lay=etree.Element(qn('c:layout'));pa.insert(0,lay)
for c_ in list(lay):lay.remove(c_)
ml=etree.SubElement(lay,qn('c:manualLayout'));LX,LY,LW,LH=0.08,0.17,0.91,0.62
for tag,val in (('c:layoutTarget','inner'),('c:xMode','edge'),('c:yMode','edge'),('c:x',LX),('c:y',LY),('c:w',LW),('c:h',LH)):
    e=etree.SubElement(ml,qn(tag));e.set('val',str(val))
n=len(daily);xat=lambda i:CX+CW*(LX+LW*(i+0.5)/n);idx={d:i for i,(d,_,_) in enumerate(daily)}
for d,lab,anchor in (('2026-10-13','13/10: bắt đầu đăng','l'),('2026-11-05','5/11: có app iOS','r')):
    x=xat(idx[d]);ln=s.shapes.add_connector(1,px(x),px(CY+CH*0.07),px(x),px(CY+CH*(LY+LH)));ln.line.color.rgb=RED;ln.line.width=Pt(1.5);ln.line.dash_style=4
    if anchor=='l':tb(s,x+6,CY+2,200,20,[(lab,{'bold':True,'size':13,'color':RED})])
    else:tb(s,x-206,CY+2,200,20,[(lab,{'bold':True,'size':13,'color':RED})],align=PP_ALIGN.RIGHT)
tot={d:w+a for d,w,a in daily}
for d,dx in (('2026-10-14',16),('2026-10-28',0),('2026-11-03',0),('2026-11-15',-14)):
    x=xat(idx[d]);yv=CY+CH*(LY+LH*(1-tot[d]/5500));tb(s,x-30+dx,yv-20,60,18,[(vn(tot[d]),{'bold':True,'size':13})],align=PP_ALIGN.CENTER)
tb(s,70,518,520,70,[('Kênh chính: ',{'bold':True,'size':18}),('nội dung tự nhiên trên Threads. Em đăng bài, vài bài lên, người vào tăng vọt.',{'size':18})])
tb(s,640,518,570,70,[('Đỉnh rồi hạ trong vài ngày ',{'bold':True,'size':18}),('là bản chất của kênh bài đăng. Em chưa có kênh UA nào lặp lại được.',{'size':18})])
foot(s,'“Đã nhập số” = thiết bị đã nhập đáp án ít nhất một lần. Mốc là hành vi đạt được trong toàn lịch sử, chưa khử trùng người giữa web và iOS (web gồm cả webview). Link bài đăng chưa gắn mã đo nên chưa gán được số người cho từng bài. Snapshot 23/11/2026 23:45 giờ VN. Chưa tính ngày 23/11 (chưa đủ ngày).',650)
notes(s,"""Ý CỦA SLIDE: trả lời "người chơi đến từ đâu" và mốc bắt đầu phân phối.
TỔNG (new-players-2026-11-24, snapshot 23/11/2026 23:45:20 giờ VN, sự kiện cuối 23:40:02; đã loại 209 định danh QA/test, 116 visitor): đã nhập số (first_input) 21.914 = web 17.807 + iOS 4.107; hoàn thành ≥1 ván 18.842 = 15.057 + 3.785; hoàn thành ≥2 ván 13.873 = 10.534 + 3.339. App = browser=native trong sự kiện lõi; web = phần còn lại gồm webview và các visitor thiếu browser. Thiết bị/visitor ≠ tài khoản ≠ người duy nhất ≠ lượt tải App Store. Các mốc là hành vi đạt được trong toàn lịch sử, không phải funnel tuần tự trong một session.
14 BÀI THREADS: số do founder cung cấp cho deck này (khoảng 13/10 đến 17/11); chưa đối chiếu với nguồn trong project. CHI PHÍ UA = 0: founder xác nhận chưa chạy quảng cáo trả phí, toàn bộ là nội dung tự nhiên. CPI, LTV, ROAS, doanh thu: chưa đo.
BIỂU ĐỒ: người chơi mới mỗi ngày = ngày giờ VN của first_input đầu tiên của thiết bị (aggregate.json, cohorts). Chart sửa được (chuột phải, Chỉnh sửa dữ liệu). Chart kéo dài đến 22/11 (23/11 chưa đủ ngày). Đỉnh: 14/10 2.392 (web); 28/10 1.846; 3/11 4.713 (4.711 web + 2 iOS); 15/11 3.579 (2.241 web + 1.338 iOS). Sau 16/11 mới mỗi ngày giảm còn khoảng 130–210 (iOS 54–79, web 75–109 từ 19/11). Mốc do founder: bắt đầu phân phối 13/10, app iOS có từ 5/11; telemetry iOS trước 7/11 chỉ 1 đến 7 thiết bị/ngày (bản sớm/thử), 7/11 có 135.
KÊNH: nội dung tự nhiên, chủ yếu Threads. Founder xác nhận đợt 14 đến 15/11 trùng hai bài Threads (khoảng 2.850 thiết bị app mới và 2.700 người chơi web mới trong hai ngày). Nguồn của các đỉnh 14/10, 28/10, 3/11 chưa kiểm chứng ở đây. Link không gắn mã đo, nên không gán chính xác từng bài. Không được viết "hai bài tạo ra 2.850 lượt cài".
iOS: 4.107 thiết bị native đã nhập số (snapshot 23/11), không phải số tải của Apple; số Apple đã xác minh gần nhất 339 đến 12/11 (đã cũ). Số '14 bài Threads' vẫn là số founder cung cấp đến 17/11, chưa cập nhật/đối chiếu.""")
# ---------- slide 3
s=slide();head(s,'Giữ chân và thời gian chơi',3)
tb(s,70,74,1140,60,[('Người chơi ',{'bold':True,'size':44}),('quay lại',{'bold':True,'size':44,'hl':True}),(' như thế nào',{'bold':True,'size':44})])
tb(s,70,140,560,22,[('Tỷ lệ thiết bị quay lại đúng ngày thứ N (theo cohort)',{'bold':True,'size':15,'color':MUTE})])
rt=[['','Đợt 7–10/11','','Đợt tăng 14–15/11',''],['','iOS (n 256)','Web (n 335)','iOS (n 2.821)','Web (n 3.157)'],
['D1','42,2%','10,2%','§45,0%','§10,7%'],['D2','27,0%','5,7%','30,2%','5,9%'],['D3','25,8%','1,8%','22,0%','4,2%'],['D5','18,0%','2,4%','14,8%','2,1%'],['D7','§17,6%','§1,2%','§10,0%','§1,8%']]
def sp3(r,c):
    if r<2:return (14,True,MUTE,R if c else Lf)
    big=r in (2,6)
    if c==0:return (24 if big else 20,True,INK,Lf)
    return (24 if big else 20,big,INK,R)
t=table(s,70,166,[66,112,112,112,118],rt,40,sp3)
t.cell(0,1).merge(t.cell(0,2));t.cell(0,3).merge(t.cell(0,4))
tb(s,70,486,560,50,[('Tổng chung toàn lịch sử (cohort đã đủ ngày): iOS D1 43,8%, D3 22,3%, D7 10,5%; web D1 9,4%, D3 3,4%, D7 1,6%. Mỗi cột là một cohort riêng, không nối thành một đường.',{'size':14,'color':MUTE})])
tb(s,690,140,520,22,[('Thời gian chơi và độ lặp lại',{'bold':True,'size':15,'color':MUTE})])
pr=[['','iOS','Web'],['Phiên mỗi thiết bị mỗi ngày (trung bình, đến 22/11, tách phiên khi nghỉ từ 30 phút)','§1,7','1,2'],['Trung vị số phút chơi mỗi thiết bị mỗi ngày (trung bình: iOS 10,6, web 7,7)','§4,1','2,7'],['Số ngày chơi trong 7 ngày đầu (cohort 7–10/11)','2,49','1,25'],['Thiết bị từng hoàn thành ≥2 ván (cả lịch sử)','§80%','39%'],['Chơi từ 5 ván trở lên ngay ngày đầu (cả lịch sử)','43%','25%']]
def sp4(r,c):
    if r==0:return (15,True,MUTE,R)
    if c==0:return (15,False,MID,Lf)
    return (28,True,INK if c==1 else MUTE,R)
table(s,690,166,[310,100,100],pr,58,sp4)
tb(s,70,566,1140,50,[('Em chưa hiểu vì sao người chơi quay lại hoặc bỏ đi. ',{'bold':True,'size':17,'color':MID}),('Một giả thuyết chưa kiểm chứng: nhiều người vào web vì tò mò các bài viết kiểu “rage bait”, vào xem trình độ em rồi đi.',{'size':17})])
foot(s,'Đơn vị là thiết bị. D-N = tỷ lệ thiết bị của cohort có hoạt động ở ngày N (giờ VN). Số phút = thời gian hoạt động trong ván (không gồm menu), cộng theo ngày, không phải thời gian foreground. Web và iOS khác người chơi và nguồn vào nên không dùng để kết luận nền tảng nào tốt hơn. Snapshot 23/11/2026 23:45 giờ VN.',650)
notes(s,"""Ý CỦA SLIDE: số giữ chân và thời gian chơi đầy đủ nhất hiện có, không nhằm so web với iOS.
NGUỒN: outputs/new-players-2026-11-24 (deck_numbers.py, deck_numbers.json), snapshot 23/11/2026 23:45:20 giờ VN, sự kiện cuối 23:40:02, cùng bộ lọc QA/flags như funnel.py.
ĐỊNH NGHĨA: đơn vị thiết bị; neo vào ngày VN của first_input đầu tiên. D-N = tỷ lệ cohort có first_input ở ngày N; chỉ tính khi ngày D+N đã hết. Mỗi cột có mẫu số riêng. Cohort 7–10/11: iOS n 256 (D1 42,2; D2 27,0; D3 25,8; D5 18,0; D7 17,6), web n 335 (D1 10,2; D2 5,7; D3 1,8; D5 2,4; D7 1,2). Cohort 14–15/11: iOS n 2.821 (D1 45,0; D2 30,2; D3 22,0; D5 14,8; D7 10,0), web n 3.157 (D1 10,7; D2 5,9; D3 4,2; D5 2,1; D7 1,8). Tổng chung toàn lịch sử: iOS D1 43,75% (1.747/3.993), D3 22,25% (857/3.851), D7 10,54% (334/3.168); web D1 9,42% (1.662/17.647), D3 3,37%, D7 1,64% (267/16.267). D30: không đo.
THỜI GIAN CHƠI (ĐỊNH NGHĨA MỚI so với bản 18/11): phiên = các ván của một thiết bị, nghỉ từ 30 phút thì phiên mới; số phút = activeMs lớn nhất của mỗi ván (thời gian hoạt động trong ván, không gồm menu/thư viện), cộng theo thiết bị-ngày, toàn lịch sử đến 22/11. iOS 4.047 thiết bị, 149.659 ván: 1,68 phiên/thiết bị-ngày; số phút TB 10,6, trung vị 4,1; phiên TB 6,4 phút (trung vị 2,8), 8,9 ván/phiên. Web 17.722 thiết bị, 195.714 ván: 1,21 phiên; số phút TB 7,7, trung vị 2,7. KHÔNG so trực tiếp với 2,0 phiên / trung vị 11,1 phút của bản 18/11 (khác định nghĩa số phút: trước là từ sự kiện đầu đến cuối phiên, và khác cửa sổ). KHÔNG phải thời lượng phiên của hệ điều hành hay thời gian foreground. Hoàn thành ≥2 ván (mẫu số thiết bị đã mở): iOS 3.339/4.195 = 79,6%, web 10.534/27.085 = 38,9%. Chơi ≥5 ván ngày đầu (mẫu số thiết bị có first_input hết ngày đầu): 42,85% và 24,82%. Ngày hoạt động trong 7 ngày đầu (cohort 7–10/11): 2,49 và 1,25.
MAU, DAU/MAU, số ván trung bình mỗi người: chưa tính. DAU/MAU sau đợt tăng đột biến không phải bằng chứng stickiness ổn định. Chơi lại trong một phiên không tự chứng minh thói quen dài hạn.
GIẢ THUYẾT (của founder, chưa kiểm chứng): web có nhiều người vào vì tò mò bài viết kiểu rage bait. Lưu ý: đợt tăng iOS cũng đến từ bài viết cùng kiểu, nên giả thuyết chưa giải thích hết. Cách kiểm chứng: retention theo link nguồn, theo số ván trong phiên đầu. Không suy ra iOS khiến retention cao hơn web vì người chơi và nguồn vào khác nhau.""")
# ---------- slide 4
s=slide();head(s,'Mục tiêu và vấn đề cần input',4)
tb(s,70,88,400,26,[('Mục tiêu của em',{'bold':True,'size':19,'color':MUTE})])
tb(s,66,118,480,120,[('$20K',{'bold':True,'size':112})])
tb(s,70,236,480,40,[('lợi nhuận mỗi tháng, từ game này.',{'bold':True,'size':25})])
tb(s,70,312,430,200,[('Đây là game đầu tiên của em. Em làm một mình, thời gian hữu hạn và chưa có nhiều kinh nghiệm trong ngành game. Doanh thu, CPI, LTV, ROAS ',{'size':17,'color':MID}),('chưa đo',{'size':17,'color':MID,'u':True}),('; chưa bật kiếm tiền; chi phí UA hiện là 0.',{'size':17,'color':MID})],ls=1.15)
tb(s,70,520,430,70,[('Chị chơi thử giúp em: ',{'size':16,'color':MUTE}),('nhamnhanh.com',{'bold':True,'size':16,'color':MUTE}),(' hoặc tìm “Nhẩm Nhanh” trên App Store. Chơi vài ván là đủ.',{'size':16,'color':MUTE})])
tb(s,560,84,660,26,[('NHỮNG VẤN ĐỀ CỐT LÕI EM ĐANG GẶP',{'bold':True,'size':17,'color':MUTE})])
qs=['Chưa biết cách monetize: bắt đầu từ đâu (quảng cáo thưởng, xen kẽ hay mua trong app) và đo thế nào để biết có làm hại retention không.','Chưa biết xây kênh UA lặp lại được ra sao: tiếp tục nội dung tự nhiên hay thử UA trả phí nhỏ, và cần chuẩn bị gì trước.','Nhìn chung không biết mình chưa biết gì, nên ưu tiên việc nào.','Chưa biết các metric retention hiện tại có đủ tốt để nhân ra các thị trường khác không.']
ys=[122,214,306,368]
hs=None
for i,(q,y) in enumerate(zip(qs,ys)):
    tb(s,560,y,44,50,[(str(i+1),{'bold':True,'size':42,'color':RED})]);tb(s,622,y+2,598,80,[(q,{'bold':True,'size':20})],ls=1.0)
box(s,560,478,650,96,fill=PALE,radius=0.1)
tb(s,586,498,600,70,[('Nếu là chị, trong 4–6 tuần tới chị sẽ tập trung vào việc gì?',{'bold':True,'size':27})],ls=1.0)
tb(s,560,600,650,40,[('Đây là một số vấn đề em đang thấy cần có thêm input, mong học từ kinh nghiệm của chị.',{'size':15,'color':MUTE})])
notes(s,"""Ý CỦA SLIDE: mục tiêu cá nhân của founder (khoảng 20.000 USD lợi nhuận mỗi tháng) và các vấn đề cốt lõi cần thêm input. Đây là xin lời khuyên cá nhân, không phải gọi vốn hay hợp tác phát hành.
TRẠNG THÁI: mục tiêu do founder nêu cho cuộc trao đổi này. Bản nháp trong project có mục tiêu doanh thu 500 triệu VND/tháng và mục tiêu lượt cài hằng ngày (outputs/retention-review-2026-11-18/GOALS-DAILY.md): đều là Draft, không phải kết quả hay kế hoạch đã chốt, nên không đưa lên slide.
MONETIZATION: chưa có doanh thu, doanh thu quảng cáo, CPI, LTV, ROAS hay attribution đã xác minh. Chưa đo không đồng nghĩa bằng 0. Quảng cáo thưởng, xen kẽ và mua trong app chỉ là lựa chọn cần input, không phải roadmap. Chi phí UA = 0 vì chưa chạy quảng cáo trả phí (founder).
VẤN ĐỀ 4: retention hiện tại (tổng chung iOS D1 43,8%, D3 22,3%, D7 10,5%; web D1 9,4%, D3 3,4%, D7 1,6%; cohort khác nhau) có đủ tốt để nhân ra thị trường khác hay không. Chưa có số liệu thị trường khác, không có benchmark ngành.
BỐI CẢNH: founder làm một mình, game đầu tiên, chưa có nhiều kinh nghiệm về tối ưu retention, monetization, UA hay publishing.""")
out=ROOT+'/Nham-Nhanh-gui-chi-Chi.pptx';P.save(out);print(out)

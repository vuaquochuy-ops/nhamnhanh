import json,subprocess,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
daily=json.load(open(ROOT+'/assets/daily_new.json'))
def vn(n): return f'{n:,}'.replace(',','.')
# ---- chart ----
W,H=610,300; L,R,T,B=48,8,50,30
pw=W-L-R; ph=H-T-B; n=len(daily); ymax=5500; bw=pw/n
X=lambda i:L+i*bw; Y=lambda v:T+ph-v/ymax*ph
svg=[f'<svg viewBox="0 0 {W} {H}" width="{W}" height="{H}" xmlns="http://www.w3.org/2000/svg" font-family="Helvetica Neue,Arial,sans-serif">']
for v in (0,1000,2000,3000,4000,5000):
    svg.append(f'<line x1="{L}" x2="{W-R}" y1="{Y(v):.1f}" y2="{Y(v):.1f}" stroke="#1A2238" stroke-opacity="{0.4 if v==0 else 0.12}"/>')
    svg.append(f'<text x="{L-6}" y="{Y(v)+4:.1f}" text-anchor="end" font-size="12" fill="#4A5270">{vn(v)}</text>')
for i,(d,w,a) in enumerate(daily):
    svg.append(f'<rect x="{X(i)+bw*0.12:.1f}" y="{Y(w):.1f}" width="{bw*0.76:.1f}" height="{max(0,T+ph-Y(w)):.1f}" fill="#1A2238"/>')
    if a: svg.append(f'<rect x="{X(i)+bw*0.12:.1f}" y="{Y(w+a):.1f}" width="{bw*0.76:.1f}" height="{Y(w)-Y(w+a):.1f}" fill="#FFC93C" stroke="#1A2238" stroke-width="0.8"/>')
idx={d:i for i,(d,_,_) in enumerate(daily)}
for lab,d in (('13/10','2026-10-13'),('27/10','2026-10-27'),('10/11','2026-11-10'),('17/11','2026-11-17')):
    svg.append(f'<text x="{X(idx[d])+bw/2:.1f}" y="{H-8}" text-anchor="middle" font-size="12" fill="#4A5270">{lab}</text>')
tot={d:w+a for d,w,a in daily}
for d,dx in (('2026-10-14',16),('2026-10-28',0),('2026-11-03',0),('2026-11-15',-14)):
    svg.append(f'<text x="{X(idx[d])+bw/2+dx:.1f}" y="{Y(tot[d])-5:.1f}" text-anchor="middle" font-size="13" font-weight="800" fill="#1A2238">{vn(tot[d])}</text>')
for d,lab,anc in (('2026-10-13','13/10: bắt đầu đăng','start'),('2026-11-05','5/11: có app iOS','end')):
    x=X(idx[d])+bw/2
    svg.append(f'<line x1="{x:.1f}" x2="{x:.1f}" y1="{T-14}" y2="{T+ph}" stroke="#D8352A" stroke-width="1.8" stroke-dasharray="4 3"/>')
    svg.append(f'<text x="{x+(6 if anc=="start" else -6):.1f}" y="{T-20}" text-anchor="{anc}" font-size="13" font-weight="800" fill="#D8352A">{lab}</text>')
svg.append('</svg>');chart=''.join(svg)
CSS='''@page{size:1280px 720px;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"Helvetica Neue",Arial,sans-serif;color:#1A2238;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.s{width:1280px;height:720px;position:relative;overflow:hidden;page-break-after:always;background-color:#FBF9EE}
.s:last-child{page-break-after:auto}
.k{position:absolute;left:70px;top:44px;font-size:15px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#4A5270}
.pn{position:absolute;right:70px;top:44px;font-size:15px;font-weight:800;color:#4A5270}
.f{position:absolute;left:70px;bottom:22px;width:1140px;font-size:13px;line-height:1.35;color:#4A5270}
h1{position:absolute;left:70px;top:74px;width:1140px;font-size:44px;line-height:1.1;font-weight:900;letter-spacing:-.02em}
.hl{background:linear-gradient(transparent 58%,#FFD84D 58%);padding:0 4px}
.a{position:absolute}.big{font-weight:900;letter-spacing:-.03em;line-height:.95}
.lab{font-size:15px;font-weight:700;color:#4A5270;line-height:1.3}.sm{font-size:14px;color:#4A5270;line-height:1.35}
.phone{position:absolute;border:3px solid #1A2238;border-radius:20px;overflow:hidden;box-shadow:5px 6px 0 #1A2238;background:#fff}.phone img{display:block;width:100%}
.cap{position:absolute;font-size:14px;font-weight:700;line-height:1.25;color:#2C3550;text-align:center}
table{border-collapse:collapse}td,th{padding:0}
'''
S=[]
# ---- slide 1
modes=[('Nước Rút','20 câu đúng, chạy đua với đồng hồ, 5 bậc'),('Cháy Não','60 giây, tính điểm và combo'),('Leo Tháp','Leo tầng, 3 tim, đánh trùm'),('Đấu hạng','Ghép 1v1 ngẫu nhiên, có điểm hạng và bảng xếp hạng'),('Hành trình','346 màn Lớp 1 đến Thiên tài, vượt màn kiểu Candy Crush'),('Đấu 1v1','Mời bạn bè đấu trực tiếp'),('Đua nhóm','Phòng 2 đến 8 người')]
mrows=''.join(f'<div style="display:flex;gap:14px;align-items:baseline;margin-bottom:9px"><div style="width:112px;flex:none;font-size:20px;font-weight:900">{a}</div><div style="font-size:16px;line-height:1.25;color:#2C3550">{b}</div></div>' for a,b in modes)
S.append(f'''<section class="s"><div class="k">Nhẩm Nhanh là game gì</div><div class="pn">1 / 3</div>
<div class="a big" style="left:68px;top:78px;font-size:78px;white-space:nowrap">Nhẩm Nhanh</div>
<div class="a" style="left:70px;top:176px;width:575px;font-size:24px;font-weight:700;line-height:1.28">Game tính nhẩm: nhẩm càng nhanh, game <span class="hl">chấm trình theo cấp lớp</span> và chê thẳng, không nể.</div>
<div class="a" style="left:70px;top:300px;width:550px">{mrows}</div>
<div class="a" style="left:70px;top:632px;width:550px;font-size:16px;font-weight:800">Web  ·  iPhone  ·  iPad (viết tay bằng Apple Pencil)</div>
<div class="phone" style="left:650px;top:84px;width:250px"><img src="../assets/vi/video_khung.jpg"></div>
<div class="a" style="left:650px;top:84px;width:250px;height:541px;display:flex;align-items:center;justify-content:center"><div style="width:74px;height:74px;border-radius:50%;background:rgba(26,34,56,.82);display:flex;align-items:center;justify-content:center"><div style="margin-left:7px;border-left:26px solid #fff;border-top:16px solid transparent;border-bottom:16px solid transparent"></div></div></div>
<div class="cap" style="left:650px;top:632px;width:250px">Video chơi thử Nước Rút (gửi kèm)</div>
<div class="phone" style="left:930px;top:84px;width:134px;border-radius:14px"><img src="../assets/vi/anh_cham_ngu.jpg"></div>
<div class="phone" style="left:1078px;top:84px;width:134px;border-radius:14px"><img src="../assets/vi/anh_ket_qua.jpg"></div>
<div class="cap" style="left:930px;top:382px;width:134px;font-size:13px">Cháy Não: sai là bị “NGU”</div>
<div class="cap" style="left:1078px;top:382px;width:134px;font-size:13px">Kết quả: chấm “Học sinh lớp 7”</div>
<div class="phone" style="left:930px;top:420px;width:282px;border-radius:12px"><img src="../assets/vi/ipad_viet_but.jpg"></div>
<div class="cap" style="left:930px;top:640px;width:282px;font-size:13px">iPad: viết đáp án bằng Apple Pencil</div>
<div class="f" style="bottom:14px">Ảnh chụp màn hình thật từ iPhone; ảnh iPad lấy từ ảnh giới thiệu App Store. Hơn 20 nghìn thiết bị đã chơi (web và iOS, tính theo thiết bị, chưa khử trùng người). Đấu hạng và Hành trình hiện có trên web; bản iOS sẽ có trong bản cập nhật sắp tới.</div></section>''')
# ---- slide 2: traction (organic + iOS retention)
chart2=chart.replace(f'width="{W}" height="{H}"','style="width:100%;height:auto"')
def rr(d,a,b,bold=False):
    fs='24' if bold else '20'
    return f'<tr style="border-bottom:1px solid #C9C4A8"><td style="font-size:{fs}px;font-weight:900;padding:8px 0;width:70px">{d}</td><td style="font-size:{fs}px;font-weight:900;text-align:right;width:190px">{a}</td><td style="font-size:{fs}px;font-weight:900;text-align:right;width:190px">{b}</td></tr>'
rt2=f'''<table style="width:450px"><tr><td></td><td class="lab" style="text-align:right;padding-bottom:4px;border-bottom:2px solid #1A2238">Đợt 7–10/11<br><span style="font-weight:600">n = 256</span></td><td class="lab" style="text-align:right;padding-bottom:4px;border-bottom:2px solid #1A2238">Đợt tăng 14–16/11<br><span style="font-weight:600">n = {vn(3167)}</span></td></tr>
{rr('D1','42,2%','<span class="hl">44,6%</span>',True)}{rr('D2','27,0%','29,9%')}{rr('D3','25,8%','22,1%*')}{rr('D5','18,0%','–')}<tr><td style="font-size:24px;font-weight:900;padding:8px 0">D7</td><td style="font-size:24px;font-weight:900;text-align:right"><span class="hl">17,2%</span></td><td style="font-size:14px;color:#4A5270;text-align:right;font-weight:600">chưa đủ ngày để đo</td></tr></table>'''
def er(lab,v): return f'<tr style="border-bottom:1px solid #C9C4A8"><td style="font-size:16px;line-height:1.28;color:#2C3550;padding:8px 14px 8px 0;width:340px">{lab}</td><td style="font-size:30px;font-weight:900;text-align:right;width:110px">{v}</td></tr>'
et=f'''<table style="width:450px">{er('Phiên mỗi thiết bị mỗi ngày (15–17/11)','<span class="hl">2,0</span>')}{er('Trung vị số phút chơi mỗi thiết bị mỗi ngày','<span class="hl">11,1</span>')}{er('Thiết bị từng hoàn thành ≥2 ván','<span class="hl">78%</span>')}</table>'''
S.append(f'''<section class="s"><div class="k">Số liệu hiện tại</div><div class="pn">2 / 3</div>
<h1 style="font-size:40px">20K+ thiết bị đã chơi, <span class="hl">hoàn toàn organic</span></h1>
<div class="a lab" style="left:70px;top:146px">Người chơi mới mỗi ngày (lần đầu nhập số), 9/10 đến 17/11</div>
<div class="a" style="left:70px;top:172px;width:560px">{chart2}</div>
<div class="a lab" style="left:70px;top:440px;display:flex;gap:10px;align-items:center"><span style="width:13px;height:13px;background:#1A2238;display:inline-block"></span>Web<span style="width:13px;height:13px;background:#FFC93C;border:1px solid #1A2238;display:inline-block;margin-left:12px"></span>iOS</div>
<div class="a" style="left:70px;top:488px;width:270px"><div class="big" style="font-size:54px">{vn(20749)}</div><div class="lab" style="margin-top:6px">thiết bị đã nhập số (iOS {vn(3683)}, web {vn(17066)})</div></div>
<div class="a" style="left:370px;top:488px;width:260px"><div class="big" style="font-size:54px">14</div><div class="lab" style="margin-top:6px">bài Threads từ 13/10 đến 17/11; chưa chạy quảng cáo trả phí</div></div>
<div class="a lab" style="left:690px;top:146px">Giữ chân trên iOS (tỷ lệ thiết bị quay lại đúng ngày N)</div>
<div class="a" style="left:690px;top:172px">{rt2}</div>
<div class="a sm" style="left:690px;top:446px;width:450px">* Ngày 3 của đợt tăng: chỉ cohort 14/11 (n = 1.482). Mỗi cột là một cohort riêng.</div>
<div class="a lab" style="left:690px;top:486px">Mức độ chơi trên iOS</div>
<div class="a" style="left:690px;top:508px">{et}</div>
<div class="f" style="bottom:14px">Đơn vị là thiết bị, không phải người duy nhất hay lượt tải App Store; chưa khử trùng người giữa web và iOS. D-N tính theo ngày VN. Số phút = từ sự kiện đầu đến cuối mỗi phiên. Retention web (kênh viral, nhiều người xem thử): D1 khoảng 10–11%. Snapshot 18/11/2026.</div></section>''')
# ---- slide 3: proposal
def blk(n,t,b): return f'<div style="display:flex;gap:18px;margin-bottom:22px"><div class="big" style="font-size:44px;color:#D8352A;width:46px;flex:none">{n}</div><div><div style="font-size:23px;font-weight:900;line-height:1.2">{t}</div><div style="font-size:17px;line-height:1.4;color:#2C3550;margin-top:5px">{b}</div></div></div>'
S.append(f'''<section class="s"><div class="k">Đề xuất hợp tác</div><div class="pn">3 / 3</div>
<h1>Test nhỏ trước: <span class="hl">đo CPI và ROAS</span> ở thị trường lớn</h1>
<div class="a" style="left:70px;top:176px;width:700px">
{blk(1,'Chạy test 1–2 thị trường','Ưu tiên US. Ngân sách nhỏ, thời gian ngắn, đo CPI, retention theo từng nguồn user và ROAS.')}
{blk(2,'Apero đồng hành phát hành và UA','Chạy UA, chia sẻ benchmark, góp ý mô hình kiếm tiền (quảng cáo hoặc mua trong app) trước khi chạy test.')}
{blk(3,'Quyết định scale dựa trên số','Thống nhất trước ngưỡng CPI/ROAS. Đạt ngưỡng thì mở rộng thị trường và ngân sách.')}</div>
<div class="a" style="left:830px;top:176px;width:380px;background:#FFE680;border:3px solid #1A2238;border-radius:16px;padding:24px 26px;box-shadow:7px 8px 0 #1A2238">
<div style="font-size:22px;font-weight:900;line-height:1.2;margin-bottom:12px">Sẵn sàng để test</div>
<div style="font-size:17px;line-height:1.5;color:#1A2238">• App iOS đã lên App Store<br>• Bản web chơi ngay trên trình duyệt<br>• Có theo dõi sự kiện để đo funnel và retention<br>• 20K+ thiết bị đã chơi, không tốn quảng cáo</div></div>
<div class="a" style="left:830px;top:440px;width:380px;font-size:17px;line-height:1.5;color:#2C3550">Chơi thử: <b>nhamnhanh.com</b> hoặc tìm “Nhẩm Nhanh” trên App Store.</div>
</section>''')
page=f'<!doctype html><html><head><meta charset="utf-8"><title>Nhẩm Nhanh</title><style>{CSS}</style></head><body>{"".join(S)}</body></html>'
open(ROOT+'/build/deck_apero.html','w').write(page)
CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
subprocess.run([CH,'--headless=new','--disable-gpu','--no-pdf-header-footer','--allow-file-access-from-files',f'--print-to-pdf={ROOT}/Nham-Nhanh-brief-Apero.pdf',f'file://{ROOT}/build/deck_apero.html'],check=True,capture_output=True)
print('ok')

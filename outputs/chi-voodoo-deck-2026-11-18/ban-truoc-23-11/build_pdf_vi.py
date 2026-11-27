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
S.append(f'''<section class="s"><div class="k">Nhẩm Nhanh là game gì</div><div class="pn">1 / 4</div>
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
<div class="f" style="bottom:14px">Ảnh chụp màn hình thật từ iPhone do em cung cấp; ảnh iPad lấy từ ảnh giới thiệu App Store. Hơn 20 nghìn thiết bị đã chơi (web và iOS, tính theo thiết bị, chưa khử trùng người). Đấu hạng và Hành trình hiện có trên web; bản iOS sẽ có trong bản cập nhật sắp tới.</div></section>''')
# ---- slide 2
def row(lab,t,w,i,bold=False): return f'<tr style="border-bottom:1px solid #C9C4A8"><td style="font-size:17px;font-weight:700;padding:9px 0;width:210px;line-height:1.2">{lab}</td><td style="font-size:22px;font-weight:900;text-align:right;width:92px">{t}</td><td style="font-size:20px;text-align:right;width:82px;color:#2C3550">{w}</td><td style="font-size:20px;text-align:right;width:82px;color:#2C3550">{i}</td></tr>'
tbl=f'''<table style="width:470px"><tr style="border-bottom:2px solid #1A2238"><td></td><td class="lab" style="text-align:right;padding-bottom:6px">Tổng</td><td class="lab" style="text-align:right">Web</td><td class="lab" style="text-align:right">iOS</td></tr>
{row('Đã nhập số (chơi ≥1 lần)',vn(20749),vn(17066),vn(3683))}{row('Hoàn thành ≥1 ván',vn(17736),vn(14351),vn(3385))}</table>'''
S.append(f'''<section class="s"><div class="k">Người chơi đến từ đâu</div><div class="pn">2 / 4</div>
<h1>Chủ yếu từ <span class="hl">bài đăng tự nhiên</span> trên Threads</h1>
<div class="a" style="left:70px;top:150px;width:230px"><div class="big" style="font-size:64px">14</div><div class="lab" style="margin-top:4px">bài đăng trên Threads, từ 13/10 đến 17/11</div></div>
<div class="a" style="left:320px;top:150px;width:220px"><div class="big" style="font-size:64px">0 đ</div><div class="lab" style="margin-top:4px">chi phí UA: chưa chạy quảng cáo trả phí</div></div>
<div class="a" style="left:70px;top:290px">{tbl}</div>
<div class="a sm" style="left:70px;top:408px;width:470px">Thiết bị có telemetry, tính tích lũy đến 18/11. Không phải số người duy nhất hay số lượt tải App Store.</div>
<div class="a lab" style="left:600px;top:146px">Người chơi mới mỗi ngày (lần đầu nhập số), 9/10 đến 17/11</div>
<div class="a" style="left:600px;top:170px;width:610px;height:300px">{chart}</div>
<div class="a lab" style="left:600px;top:472px;display:flex;gap:10px;align-items:center"><span style="width:13px;height:13px;background:#1A2238;display:inline-block"></span>Web<span style="width:13px;height:13px;background:#FFC93C;border:1px solid #1A2238;display:inline-block;margin-left:12px"></span>iOS</div>
<div class="a" style="left:70px;top:518px;width:520px;font-size:18px;line-height:1.4"><b>Kênh chính:</b> nội dung tự nhiên trên Threads. Em đăng bài, vài bài lên, người vào tăng vọt.</div>
<div class="a" style="left:640px;top:518px;width:570px;font-size:18px;line-height:1.4"><b>Đỉnh rồi hạ trong vài ngày</b> là bản chất của kênh bài đăng. Em chưa có kênh UA nào lặp lại được.</div>
<div class="f">“Đã nhập số” = thiết bị đã nhập đáp án ít nhất một lần. Mốc là hành vi đạt được trong toàn lịch sử, chưa khử trùng người giữa web và iOS (web gồm cả webview). Link bài đăng chưa gắn mã đo nên chưa gán được số người cho từng bài. Snapshot 18/11/2026 03:39 giờ VN. Chưa tính ngày 18/11 (chưa đủ ngày).</div></section>''')
# ---- slide 3
def tr(d,a,b,c,e,bold=False):
    w='900' if bold else '600';fs='24' if bold else '20'
    return f'<tr style="border-bottom:1px solid #C9C4A8"><td style="font-size:{fs}px;font-weight:900;padding:9px 0;width:70px">{d}</td>'+''.join(f'<td style="font-size:{fs}px;font-weight:{w};text-align:right;width:112px;color:#1A2238">{x}</td>' for x in (a,b,c,e))+'</tr>'
rt=f'''<table style="width:520px"><tr><td></td><td colspan="2" class="lab" style="text-align:center;padding-bottom:2px;border-bottom:2px solid #1A2238">Đợt 7–10/11</td><td colspan="2" class="lab" style="text-align:center;padding-bottom:2px;border-bottom:2px solid #1A2238">Đợt tăng 14–16/11</td></tr>
<tr><td></td><td class="lab" style="text-align:right;padding-top:4px">iOS<br><span style="font-weight:600">n = 256</span></td><td class="lab" style="text-align:right;padding-top:4px">Web<br><span style="font-weight:600">n = 344</span></td><td class="lab" style="text-align:right;padding-top:4px">iOS<br><span style="font-weight:600">n = {vn(3167)}</span></td><td class="lab" style="text-align:right;padding-top:4px">Web<br><span style="font-weight:600">n = {vn(3704)}</span></td></tr>
{tr('D1','42,2%','9,9%','<span class="hl">44,6%</span>','<span class="hl">11,3%</span>',True)}{tr('D2','27,0%','5,5%','29,9%','5,8%')}{tr('D3','25,8%','1,7%','22,1%*','4,8%*')}{tr('D5','18,0%','2,3%','–','–')}<tr><td style="font-size:24px;font-weight:900;padding:9px 0">D7</td><td style="font-size:24px;font-weight:900;text-align:right"><span class="hl">17,2%</span></td><td style="font-size:24px;font-weight:900;text-align:right"><span class="hl">1,2%</span></td><td colspan="2" style="font-size:14px;color:#4A5270;text-align:right;font-weight:600">chưa đủ ngày để đo</td></tr></table>'''
def pr(lab,i,w): return f'<tr style="border-bottom:1px solid #C9C4A8"><td style="font-size:16px;line-height:1.28;color:#2C3550;padding:8px 14px 8px 0;width:300px">{lab}</td><td style="font-size:30px;font-weight:900;text-align:right;width:105px">{i}</td><td style="font-size:30px;font-weight:900;text-align:right;width:105px;color:#4A5270">{w}</td></tr>'
pt=f'''<table style="width:510px"><tr style="border-bottom:2px solid #1A2238"><td></td><td class="lab" style="text-align:right;padding-bottom:4px">iOS</td><td class="lab" style="text-align:right">Web</td></tr>
{pr('Phiên mỗi thiết bị mỗi ngày (15–17/11, tách phiên khi nghỉ từ 30 phút)','<span class="hl">2,0</span>','1,5')}
{pr('Trung vị số phút mỗi thiết bị mỗi ngày (iOS trung bình 26,2)','<span class="hl">11,1</span>','6,6')}
{pr('Số ngày chơi trong 7 ngày đầu (cohort 7–10/11)','2,49','1,24')}
{pr('Thiết bị từng hoàn thành ≥2 ván (cả lịch sử)','<span class="hl">78%</span>','39%')}
{pr('Chơi từ 5 ván trở lên ngay ngày đầu (cả lịch sử)','43%','24%')}</table>'''
S.append(f'''<section class="s"><div class="k">Giữ chân và thời gian chơi</div><div class="pn">3 / 4</div>
<h1>Người chơi <span class="hl">quay lại</span> như thế nào</h1>
<div class="a lab" style="left:70px;top:140px">Tỷ lệ thiết bị quay lại đúng ngày thứ N (theo cohort)</div>
<div class="a" style="left:70px;top:166px">{rt}</div>
<div class="a sm" style="left:70px;top:496px;width:560px">* Ngày 3: chỉ cohort 14/11 (iOS n = 1.482, web n = 943). D7 của đợt tăng 14–15/11 chưa quan sát được. Mỗi cột là một cohort riêng, không nối thành một đường.</div>
<div class="a lab" style="left:690px;top:140px">Thời gian chơi và độ lặp lại</div>
<div class="a" style="left:690px;top:166px">{pt}</div>
<div class="a" style="left:70px;top:566px;width:1140px;font-size:17px;line-height:1.4;color:#2C3550"><b>Em chưa hiểu vì sao người chơi quay lại hoặc bỏ đi.</b> Một giả thuyết chưa kiểm chứng: nhiều người vào web vì tò mò các bài viết kiểu “rage bait”, vào xem trình độ em rồi đi.</div>
<div class="f" style="bottom:20px">Đơn vị là thiết bị. D-N = tỷ lệ thiết bị của cohort có hoạt động ở ngày N (giờ VN). Số phút = từ sự kiện đầu đến sự kiện cuối mỗi phiên, cộng theo ngày, không phải thời gian foreground. Web và iOS khác người chơi và nguồn vào nên không dùng để kết luận nền tảng nào tốt hơn. Snapshot 18/11/2026 16:19 giờ VN.</div></section>''')
# ---- slide 4
S.append('''<section class="s"><div class="k">Mục tiêu và vấn đề cần input</div><div class="pn">4 / 4</div>
<div class="a lab" style="left:70px;top:88px;font-size:19px">Mục tiêu của em</div>
<div class="a big" style="left:66px;top:118px;font-size:112px">$20K</div>
<div class="a" style="left:70px;top:236px;font-size:25px;font-weight:900;line-height:1.2">lợi nhuận mỗi tháng, từ game này.</div>
<div class="a" style="left:70px;top:312px;width:430px;font-size:17px;line-height:1.5;color:#2C3550">Đây là game đầu tiên của em. Em làm một mình, thời gian hữu hạn và chưa có nhiều kinh nghiệm trong ngành game. Doanh thu, CPI, LTV, ROAS <u>chưa đo</u>; chưa bật kiếm tiền; chi phí UA hiện là 0.</div>
<div class="a" style="left:70px;top:520px;width:430px;font-size:16px;line-height:1.45;color:#4A5270">Chị chơi thử giúp em: <b>nhamnhanh.com</b> hoặc tìm “Nhẩm Nhanh” trên App Store. Chơi vài ván là đủ.</div>
<div class="a" style="left:560px;top:84px;width:660px;font-size:17px;font-weight:800;letter-spacing:.04em;color:#4A5270">NHỮNG VẤN ĐỀ CỐT LÕI EM ĐANG GẶP</div>
<div class="a" style="left:560px;top:122px;width:660px">
<div style="display:flex;gap:18px;margin-bottom:16px"><div class="big" style="font-size:42px;color:#D8352A;width:44px;flex:none">1</div><div style="font-size:20px;line-height:1.3;font-weight:700">Chưa biết cách monetize: bắt đầu từ đâu (quảng cáo thưởng, xen kẽ hay mua trong app) và đo thế nào để biết có làm hại retention không.</div></div>
<div style="display:flex;gap:18px;margin-bottom:16px"><div class="big" style="font-size:42px;color:#D8352A;width:44px;flex:none">2</div><div style="font-size:20px;line-height:1.3;font-weight:700">Chưa biết xây kênh UA lặp lại được ra sao: tiếp tục nội dung tự nhiên hay thử UA trả phí nhỏ, và cần chuẩn bị gì trước.</div></div>
<div style="display:flex;gap:18px;margin-bottom:16px"><div class="big" style="font-size:42px;color:#D8352A;width:44px;flex:none">3</div><div style="font-size:20px;line-height:1.3;font-weight:700">Nhìn chung không biết mình chưa biết gì, nên ưu tiên việc nào.</div></div>
<div style="display:flex;gap:18px"><div class="big" style="font-size:42px;color:#D8352A;width:44px;flex:none">4</div><div style="font-size:20px;line-height:1.3;font-weight:700">Chưa biết các metric retention hiện tại có đủ tốt để nhân ra các thị trường khác không.</div></div></div>
<div class="a" style="left:560px;top:478px;width:650px;background:#FFE680;border:3px solid #1A2238;border-radius:16px;padding:20px 26px;box-shadow:7px 8px 0 #1A2238"><div style="font-size:27px;font-weight:900;line-height:1.2">Nếu là chị, trong 4–6 tuần tới chị sẽ tập trung vào việc gì?</div></div>
<div class="a" style="left:560px;top:600px;width:650px;font-size:15px;line-height:1.4;color:#4A5270">Đây là một số vấn đề em đang thấy cần có thêm input, mong học từ kinh nghiệm của chị.</div>
</section>''')
page=f'<!doctype html><html><head><meta charset="utf-8"><title>Nhẩm Nhanh</title><style>{CSS}</style></head><body>{"".join(S)}</body></html>'
open(ROOT+'/build/deck_vi.html','w').write(page)
CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
subprocess.run([CH,'--headless=new','--disable-gpu','--no-pdf-header-footer','--allow-file-access-from-files',f'--print-to-pdf={ROOT}/build/deck_vi.pdf',f'file://{ROOT}/build/deck_vi.html'],check=True,capture_output=True)
print('ok')

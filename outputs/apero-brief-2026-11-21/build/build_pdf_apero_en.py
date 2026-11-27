import json,subprocess,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
daily=json.load(open(ROOT+'/assets/daily_new.json'))
def vn(n): return f'{n:,}'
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
for lab,d in (('Oct 13','2026-10-13'),('Oct 27','2026-10-27'),('Nov 10','2026-11-10'),('Nov 22','2026-11-22')):
    svg.append(f'<text x="{X(idx[d])+bw/2:.1f}" y="{H-8}" text-anchor="{'end' if lab=='Nov 22' else 'middle'}" font-size="12" fill="#4A5270">{lab}</text>')
tot={d:w+a for d,w,a in daily}
for d,dx in (('2026-10-14',16),('2026-10-28',0),('2026-11-03',0),('2026-11-15',-14)):
    svg.append(f'<text x="{X(idx[d])+bw/2+dx:.1f}" y="{Y(tot[d])-5:.1f}" text-anchor="middle" font-size="13" font-weight="800" fill="#1A2238">{vn(tot[d])}</text>')
for d,lab,anc in (('2026-10-13','Oct 13: posting starts','start'),('2026-11-05','Nov 5: iOS app live','end')):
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
modes=[('Sprint','20 correct answers, race the clock, 5 tiers'),('Blitz','60 seconds, score and combos'),('Tower','Climb floors with 3 hearts, beat the bosses'),('Ranked','Random 1v1 matching, rating points and leaderboard'),('Journey','346 levels from Grade 1 to Genius, Candy Crush-style progression'),('1v1','Challenge a friend head-to-head'),('Group race','Rooms of 2 to 8 players')]
mrows=''.join(f'<div style="display:flex;gap:14px;align-items:baseline;margin-bottom:9px"><div style="width:112px;flex:none;font-size:20px;font-weight:900">{a}</div><div style="font-size:16px;line-height:1.25;color:#2C3550">{b}</div></div>' for a,b in modes)
S.append(f'''<section class="s"><div class="k">What Nhẩm Nhanh is</div><div class="pn">1 / 3</div>
<div class="a big" style="left:68px;top:78px;font-size:78px;white-space:nowrap">Nhẩm Nhanh</div>
<div class="a" style="left:70px;top:176px;width:575px;font-size:24px;font-weight:700;line-height:1.28">A mental-math game: the faster you calculate, the more it <span class="hl">grades your level by school grade</span> and roasts you, no mercy.</div>
<div class="a" style="left:70px;top:300px;width:550px">{mrows}</div>
<div class="a" style="left:70px;top:632px;width:550px;font-size:16px;font-weight:800">Web  ·  iPhone  ·  iPad (handwriting with Apple Pencil)</div>
<div class="phone" style="left:650px;top:84px;width:250px"><img src="../assets/vi/video_khung.jpg"></div>
<div class="a" style="left:650px;top:84px;width:250px;height:541px;display:flex;align-items:center;justify-content:center"><div style="width:74px;height:74px;border-radius:50%;background:rgba(26,34,56,.82);display:flex;align-items:center;justify-content:center"><div style="margin-left:7px;border-left:26px solid #fff;border-top:16px solid transparent;border-bottom:16px solid transparent"></div></div></div>
<div class="cap" style="left:650px;top:632px;width:250px">Sprint gameplay video (attached)</div>
<div class="phone" style="left:930px;top:84px;width:134px;border-radius:14px"><img src="../assets/vi/anh_cham_ngu.jpg"></div>
<div class="phone" style="left:1078px;top:84px;width:134px;border-radius:14px"><img src="../assets/vi/anh_ket_qua.jpg"></div>
<div class="cap" style="left:930px;top:382px;width:134px;font-size:13px">Blitz: wrong = “NGU” (dumb)</div>
<div class="cap" style="left:1078px;top:382px;width:134px;font-size:13px">Result: graded “Grade 7 student”</div>
<div class="phone" style="left:930px;top:420px;width:282px;border-radius:12px"><img src="../assets/vi/ipad_viet_but.jpg"></div>
<div class="cap" style="left:930px;top:640px;width:282px;font-size:13px">iPad: write answers with Apple Pencil</div>
<div class="f" style="bottom:14px">Real iPhone screenshots (the game UI is in Vietnamese); the iPad image is from the App Store promo. Over 21K devices have played (web and iOS, counted by device, not deduplicated by person). Ranked and Journey are live on web; the iOS version will come in an upcoming update.</div></section>''')
# ---- slide 2: traction (organic + iOS retention)
chart2=chart.replace(f'width="{W}" height="{H}"','style="width:100%;height:auto"')
def rr(d,a,b,bold=False):
    fs='24' if bold else '20'
    return f'<tr style="border-bottom:1px solid #C9C4A8"><td style="font-size:{fs}px;font-weight:900;padding:8px 0;width:70px">{d}</td><td style="font-size:{fs}px;font-weight:900;text-align:right;width:190px">{a}</td><td style="font-size:{fs}px;font-weight:900;text-align:right;width:190px">{b}</td></tr>'
rt2=f'''<table style="width:450px"><tr><td></td><td class="lab" style="text-align:right;padding-bottom:4px;border-bottom:2px solid #1A2238">Nov 7–10 cohort<br><span style="font-weight:600">n = 256</span></td><td class="lab" style="text-align:right;padding-bottom:4px;border-bottom:2px solid #1A2238">Nov 14–15 surge<br><span style="font-weight:600">n = {vn(2821)}</span></td></tr>
{rr('D1','42.2%','<span class="hl">45.0%</span>',True)}{rr('D2','27.0%','30.2%')}{rr('D3','25.8%','22.0%')}{rr('D5','18.0%','14.8%')}{rr('D7','<span class="hl">17.6%</span>','<span class="hl">10.0%</span>',True)}</table>'''
def er(lab,v): return f'<tr style="border-bottom:1px solid #C9C4A8"><td style="font-size:16px;line-height:1.28;color:#2C3550;padding:8px 14px 8px 0;width:340px">{lab}</td><td style="font-size:30px;font-weight:900;text-align:right;width:110px">{v}</td></tr>'
et=f'''<table style="width:450px">{er('Sessions per device per day (average, through Nov 22)','<span class="hl">1.7</span>')}{er('Minutes played per device per day (average; median 4.1)','<span class="hl">10.6</span>')}{er('Devices that ever completed ≥2 games','<span class="hl">80%</span>')}</table>'''
S.append(f'''<section class="s"><div class="k">Current numbers</div><div class="pn">2 / 3</div>
<h1 style="font-size:40px">21K+ devices have played, <span class="hl">fully organic</span></h1>
<div class="a lab" style="left:70px;top:146px">New players per day (first answer entered), Oct 9 to Nov 22</div>
<div class="a" style="left:70px;top:172px;width:560px">{chart2}</div>
<div class="a lab" style="left:70px;top:440px;display:flex;gap:10px;align-items:center"><span style="width:13px;height:13px;background:#1A2238;display:inline-block"></span>Web<span style="width:13px;height:13px;background:#FFC93C;border:1px solid #1A2238;display:inline-block;margin-left:12px"></span>iOS</div>
<div class="a" style="left:70px;top:488px;width:270px"><div class="big" style="font-size:54px">{vn(21914)}</div><div class="lab" style="margin-top:6px">devices that entered an answer (iOS {vn(4107)}, web {vn(17807)})</div></div>
<div class="a" style="left:370px;top:488px;width:260px"><div class="big" style="font-size:54px">14</div><div class="lab" style="margin-top:6px">Threads posts from Oct 13 to Nov 17; no paid ads run</div></div>
<div class="a lab" style="left:690px;top:146px">iOS retention (share of devices returning exactly on day N)</div>
<div class="a" style="left:690px;top:172px">{rt2}</div>
<div class="a sm" style="left:690px;top:446px;width:450px">iOS overall: D1 43.8%, D3 22.3%, D7 10.5%.</div>
<div class="a lab" style="left:690px;top:486px">iOS play depth</div>
<div class="a" style="left:690px;top:508px">{et}</div>
<div class="f" style="bottom:14px">Unit is the device, not unique people or App Store downloads; web and iOS are not deduplicated. D-N counted by Vietnam-time day. Minutes = active time inside a game (menus excluded). Web retention (viral channel, many people just trying it): D1 about 9–11%. Snapshot Nov 23, 2026, 23:45 Vietnam time.</div></section>''')
# ---- slide 3: proposal
def blk(n,t,b): return f'<div style="display:flex;gap:18px;margin-bottom:22px"><div class="big" style="font-size:44px;color:#D8352A;width:46px;flex:none">{n}</div><div><div style="font-size:23px;font-weight:900;line-height:1.2">{t}</div><div style="font-size:17px;line-height:1.4;color:#2C3550;margin-top:5px">{b}</div></div></div>'
S.append(f'''<section class="s"><div class="k">Partnership proposal</div><div class="pn">3 / 3</div>
<h1 style="font-size:38px">Small test first: <span class="hl">measure CPI and ROAS</span> in a large market</h1>
<div class="a" style="left:70px;top:176px;width:700px">
{blk(1,'Run a test in 1–2 markets','Prioritize the US. Small budget, short period; measure CPI, retention by user source, and ROAS.')}
{blk(2,'Apero supports launch and UA','Run UA, share benchmarks, and advise on the monetization model (ads or in-app purchase) before the test starts.')}
{blk(3,'Decide on scaling based on the numbers','Agree CPI/ROAS thresholds up front. If they are met, expand markets and budget.')}</div>
<div class="a" style="left:830px;top:176px;width:380px;background:#FFE680;border:3px solid #1A2238;border-radius:16px;padding:24px 26px;box-shadow:7px 8px 0 #1A2238">
<div style="font-size:22px;font-weight:900;line-height:1.2;margin-bottom:12px">Ready to test</div>
<div style="font-size:17px;line-height:1.5;color:#1A2238">• iOS app is live on the App Store<br>• Web version plays instantly in the browser<br>• Event tracking in place to measure funnel and retention<br>• 21K+ devices have played, with no ad spend</div></div>
<div class="a" style="left:830px;top:490px;width:380px;font-size:17px;line-height:1.5;color:#2C3550">Try it: <b>nhamnhanh.com</b> or search “Nhẩm Nhanh” on the App Store.</div>
</section>''')
page=f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Nhẩm Nhanh</title><style>{CSS}</style></head><body>{"".join(S)}</body></html>'
open(ROOT+'/build/deck_apero_en.html','w').write(page)
CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
subprocess.run([CH,'--headless=new','--disable-gpu','--no-pdf-header-footer','--allow-file-access-from-files',f'--print-to-pdf={ROOT}/Nham-Nhanh-brief-EN.pdf',f'file://{ROOT}/build/deck_apero_en.html'],check=True,capture_output=True)
print('ok')

"""Hình ảnh nổi bật Google Play 1024×500 (dựng 2048×1000 rồi thu nhỏ) + icon 512, theo concept bộ App Store đã chốt."""
import pathlib, subprocess
HERE = pathlib.Path(__file__).resolve().parent
ST = HERE.parents[2] / "app-store-creatives-2026-10-29/stills"
CAP = (HERE / "captures-android").as_uri()
OUT = HERE.parent
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
HTML = f'''<!doctype html><html lang="vi"><head><meta charset="utf-8">
<link rel="stylesheet" href="{(ST/'template/pop.css').as_uri()}">
<style>
html,body{{width:2048px!important;height:1000px!important}}
.frame{{width:2048px!important;height:1000px!important;
 background-image:radial-gradient(ellipse 620px 520px at 1560px 520px,rgba(255,228,92,.45) 0%,rgba(255,228,92,0) 70%),
 linear-gradient(var(--grid-major) 3px,transparent 3px),linear-gradient(90deg,var(--grid-major) 3px,transparent 3px),
 linear-gradient(var(--grid) 2px,transparent 2px),linear-gradient(90deg,var(--grid) 2px,transparent 2px)!important}}
.logo{{top:150px;left:150px;right:auto;justify-content:flex-start;gap:26px}}
.logo img{{width:118px;height:118px;border-radius:28px;box-shadow:0 0 0 5px var(--ink),7px 8px 0 5px var(--ink)}}
.logo .word{{font-size:92px;letter-spacing:-3px}}
.head{{position:absolute;left:150px;top:330px;width:1050px}}
.head h1{{font-size:138px;font-weight:900;letter-spacing:-5px;line-height:.95;color:var(--ink);text-shadow:6px 8px 0 #fff;white-space:nowrap}}
.head p{{margin-top:34px;font-size:62px;font-weight:700;color:var(--ink)}}
.head p em{{font-style:italic;color:var(--red)}}
.wave{{height:250px}}
.pop.bare{{padding:0;border:0;background:transparent;box-shadow:none;overflow:visible}}
.eq{{position:absolute;transform:rotate(var(--r));background:#fff;border:6px solid var(--ink);border-radius:26px;padding:4px 16px;box-shadow:9px 11px 0 0 var(--ink)}}
.eq img{{display:block;height:var(--h)}}
.phone{{border-radius:calc(var(--w,760px)*.10)!important;padding:calc(var(--w,760px)*.026)!important}}.phone img{{border-radius:calc(var(--w,760px)*.075)!important}}
</style></head><body><div class="frame band-yellow">
<div class="wave"><svg viewBox="0 0 2048 250" preserveAspectRatio="none"><path d="M0 170 C 600 140, 1300 30, 2048 20 L2048 250 L0 250Z" fill="#FFE45C"/><path d="M0 170 C 600 140, 1300 30, 2048 20" fill="none" stroke="#1C2A4A" stroke-width="7"/></svg></div>
<div class="logo"><img src="{CAP}/icon.png" alt=""><span class="word">Nhẩm Nhanh<i>.</i></span></div>
<div class="head"><h1>CHỐNG THỐI NÃO</h1><p>Lướt ít thôi, <em>nhẩm tí đi.</em></p></div>
<div class="phone" style="--w:430px;--r:7deg;left:1460px;top:80px"><img src="{CAP}/sprint-combo19.png" alt=""></div>
<div class="eq" style="--r:-7deg;--h:80px;left:1230px;top:250px"><img src="{CAP}/eq2.png" alt=""></div>
<div class="eq" style="--r:5deg;--h:80px;left:1260px;top:650px"><img src="{CAP}/eq4.png" alt=""></div>
<div class="eq" style="--r:-4deg;--h:74px;left:1640px;top:20px"><img src="{CAP}/eq1.png" alt=""></div>
<div class="key yellow" style="--s:120px;--r:-10deg;left:1890px;top:560px">×</div>
<div class="key red" style="--s:96px;--r:12deg;left:1140px;top:70px">÷</div>
<div class="burst" style="left:1280px;top:470px;width:46px;height:46px;--r:10deg"></div>
<div class="burst red" style="left:1890px;top:500px;width:38px;height:38px;--r:10deg"></div>
</div></body></html>'''
tmp = HERE / "_feature.html"; tmp.write_text(HTML, encoding="utf-8")
raw = HERE / "_feature.png"
subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                "--window-size=2048,1000", f"--screenshot={raw}", tmp.as_uri()], check=True, capture_output=True)
subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "92", "-z", "500", "1024", str(raw), "--out", str(OUT / "feature-graphic-1024x500.jpg")], check=True, capture_output=True)
subprocess.run(["sips", "-z", "512", "512", str(ST / "captures/icon.png"), "--out", str(OUT / "icon-512.png")], check=True, capture_output=True)
print("ok")

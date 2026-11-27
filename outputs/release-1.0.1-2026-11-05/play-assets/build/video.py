"""Video YouTube 1920×1080 cho Google Play: nền vở ô ly + chữ bên trái, video App Preview iPhone đã chốt (886×1920) bên phải."""
import pathlib, subprocess
HERE = pathlib.Path(__file__).resolve().parent
ST = HERE.parents[2] / "app-store-creatives-2026-10-29"
CAP = (HERE / "captures-android").as_uri()
SRCV = ST / "final/app-preview/iphone-886x1920.mp4"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
VH = 1000; VW = round(886 * VH / 1920 / 2) * 2; VX, VY = 1200, 40
HTML = f'''<!doctype html><html lang="vi"><head><meta charset="utf-8">
<link rel="stylesheet" href="{(ST/'stills/template/pop.css').as_uri()}">
<style>
html,body{{width:1920px!important;height:1080px!important}}
.frame{{width:1920px!important;height:1080px!important;
 background-image:radial-gradient(ellipse 560px 600px at {VX+VW//2}px 540px,rgba(255,228,92,.5) 0%,rgba(255,228,92,0) 70%),
 linear-gradient(var(--grid-major) 3px,transparent 3px),linear-gradient(90deg,var(--grid-major) 3px,transparent 3px),
 linear-gradient(var(--grid) 2px,transparent 2px),linear-gradient(90deg,var(--grid) 2px,transparent 2px)!important}}
.logo{{top:250px;left:150px;right:auto;justify-content:flex-start;gap:24px}}
.logo img{{width:110px;height:110px;border-radius:26px;box-shadow:0 0 0 5px var(--ink),7px 8px 0 5px var(--ink)}}
.logo .word{{font-size:86px;letter-spacing:-3px}}
.head{{position:absolute;left:150px;top:420px}}
.head h1{{font-size:106px;font-weight:900;letter-spacing:-5px;line-height:.95;color:var(--ink);text-shadow:6px 8px 0 #fff;white-space:nowrap}}
.head p{{margin-top:30px;font-size:56px;font-weight:700;color:var(--ink)}}
.head p em{{font-style:italic;color:var(--red)}}
.wave{{height:230px}}
.slot{{position:absolute;left:{VX-14}px;top:{VY-14}px;width:{VW+28}px;height:{VH+28}px;background:var(--ink);border-radius:48px;box-shadow:16px 18px 0 0 rgba(28,42,74,.85)}}
.phone{{border-radius:calc(var(--w,760px)*.10)!important;padding:calc(var(--w,760px)*.026)!important}}.phone img{{border-radius:calc(var(--w,760px)*.075)!important}}
</style></head><body><div class="frame band-yellow">
<div class="wave"><svg viewBox="0 0 1920 230" preserveAspectRatio="none"><path d="M0 150 C 560 120, 1200 30, 1920 20 L1920 230 L0 230Z" fill="#FFE45C"/><path d="M0 150 C 560 120, 1200 30, 1920 20" fill="none" stroke="#1C2A4A" stroke-width="7"/></svg></div>
<div class="logo"><img src="{CAP}/icon.png" alt=""><span class="word">Nhẩm Nhanh<i>.</i></span></div>
<div class="head"><h1>CHỐNG THỐI NÃO</h1><p>Lướt ít thôi, <em>nhẩm tí đi.</em></p></div>
<div class="slot"></div>
<div class="key yellow" style="--s:120px;--r:-10deg;left:1720px;top:180px">×</div>
<div class="key red" style="--s:96px;--r:12deg;left:1010px;top:120px">÷</div>
</div></body></html>'''
tmp = HERE / "_video-bg.html"; tmp.write_text(HTML, encoding="utf-8")
bg = HERE / "_video-bg.png"
# Khung phủ: viền mực bo tròn che 4 góc vuông của video, để màn hình có góc bo như máy Android.
FR = f'''<!doctype html><html><head><style>html,body{{margin:0;width:1920px;height:1080px;background:transparent}}
.f{{position:absolute;left:{VX-14}px;top:{VY-14}px;width:{VW+28}px;height:{VH+28}px;box-sizing:border-box;border:16px solid #1C2A4A;border-radius:48px}}</style></head>
<body><div class="f"></div></body></html>'''
fr_html = HERE / "_video-frame-ov.html"; fr_html.write_text(FR, encoding="utf-8")
fr = HERE / "_video-frame-ov.png"
subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--default-background-color=00000000",
                "--window-size=1920,1080", f"--screenshot={fr}", fr_html.as_uri()], check=True, capture_output=True)
subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                "--window-size=1920,1080", f"--screenshot={bg}", tmp.as_uri()], check=True, capture_output=True)
out = HERE.parent / "video" / "nham-nhanh-youtube-1920x1080.mp4"; out.parent.mkdir(exist_ok=True)
from android_captures import bar, boxes, fill_chain
SC = 886 / 1320
bar("#1C1B1F", 886, 121, SC, HERE / "_bar-video.png")
chain, cur = fill_chain(boxes("sprint-combo19", SC), 8)
chain = chain.replace("[0:v]split", "[1:v]format=rgb24,split")
subprocess.run(["/opt/homebrew/bin/ffmpeg", "-loglevel", "error", "-y", "-loop", "1", "-i", str(bg), "-i", str(SRCV), "-i", str(HERE / "_bar-video.png"), "-i", str(fr),
  "-filter_complex", chain + f"{cur}[2:v]overlay=0:0,scale={VW}:{VH}[v];[0:v][v]overlay={VX}:{VY}:shortest=1[w];[w][3:v]overlay=0:0,format=yuv420p[o]",
  "-map", "[o]", "-map", "1:a", "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-r", "30", "-c:a", "aac", "-b:a", "192k",
  "-movflags", "+faststart", str(out)], check=True)
subprocess.run(["/opt/homebrew/bin/ffmpeg", "-loglevel", "error", "-y", "-ss", "3", "-i", str(out), "-frames:v", "1", str(HERE / "_video-frame.png")], check=True)
print(out)

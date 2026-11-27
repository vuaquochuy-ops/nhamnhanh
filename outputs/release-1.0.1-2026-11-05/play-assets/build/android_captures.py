"""Đổi màn chụp iPhone sang dáng Android: xoá giờ/Dynamic Island/biểu tượng iOS, vẽ thanh trạng thái Android
(giờ bên trái, camera đục lỗ ở giữa, sóng/wifi/pin bên phải). Nội dung game giữ nguyên."""
import pathlib, subprocess, shutil
HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE.parents[2] / "app-store-creatives-2026-10-29/stills/captures"
DST = HERE / "captures-android"; DST.mkdir(exist_ok=True)
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
FF = "/opt/homebrew/bin/ffmpeg"
FULL = "catalog chaynao cungban home leothap now prep-nhan11 result-vai sprint-27p37 sprint-combo19 suggestions temple-blur temple versus-combo11 versus-live versus-push versus-result".split()
ISLAND = {"result-vai", "sprint-27p37", "sprint-combo19"}
DARK = {"temple", "temple-blur"}

def bar(color, W, H, scale, out):
    s = scale
    html = f'''<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@500&display=swap" rel="stylesheet">
<style>html,body{{margin:0;width:{W}px;height:{H}px;background:transparent;overflow:hidden}}
.t{{position:absolute;left:{round(80*s)}px;top:{round(52*s)}px;font:500 {round(46*s)}px Roboto,"Helvetica Neue",Arial,sans-serif;color:{color};letter-spacing:{0.5*s}px}}
.cam{{position:absolute;left:{round(W/2-24*s)}px;top:{round(54*s)}px;width:{round(48*s)}px;height:{round(48*s)}px;border-radius:50%;background:#000}}
.ic{{position:absolute;right:{round(70*s)}px;top:{round(58*s)}px;display:flex;gap:{round(14*s)}px;align-items:center}}
svg{{display:block}}</style></head><body>
<div class="t">9:41</div><div class="cam"></div>
<div class="ic">
<svg width="{round(44*s)}" height="{round(44*s)}" viewBox="0 0 24 24"><path fill="{color}" d="M12 21.5 23.6 7A16.4 16.4 0 0 0 12 2.5 16.4 16.4 0 0 0 .4 7Z"/></svg>
<svg width="{round(40*s)}" height="{round(40*s)}" viewBox="0 0 24 24"><path fill="{color}" d="M2 22h20V2Z"/></svg>
<svg width="{round(30*s)}" height="{round(48*s)}" viewBox="0 0 12 20"><rect x="3.5" y="0" width="5" height="2" rx=".6" fill="{color}"/><rect x="0" y="1.6" width="12" height="18.4" rx="2.2" fill="{color}"/></svg>
</div></body></html>'''
    p = HERE / "_bar.html"; p.write_text(html, encoding="utf-8")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                    "--default-background-color=00000000", f"--window-size={W},{H}", f"--screenshot={out}", p.as_uri()],
                   check=True, capture_output=True)

def boxes(name, s=1.0):
    b = [(140, 28, 210, 140), (905, 28, 320, 140)]          # giờ iOS, cụm biểu tượng iOS (x, y, w, h) theo 1320 px
    if name in ISLAND: b.append((460, 28, 400, 140))       # Dynamic Island
    return [tuple(round(v * s) for v in x) for x in b]

def fill_chain(bx, src_row):
    """Lấp từng ô bằng đúng hàng pixel sạch phía trên (nền + vạch dọc ô ly) kéo giãn theo chiều cao."""
    parts, last = [], "[0:v]"
    n = len(bx)
    parts.append(f"[0:v]split={n+1}[base]" + "".join(f"[s{i}]" for i in range(n)) + ";")
    for i, (x, y, w, h) in enumerate(bx):
        parts.append(f"[s{i}]crop={w}:1:{x}:{src_row},scale={w}:{h}:flags=neighbor[p{i}];")
    cur = "[base]"
    for i, (x, y, w, h) in enumerate(bx):
        parts.append(f"{cur}[p{i}]overlay={x}:{y}[b{i}];"); cur = f"[b{i}]"
    return "".join(parts), cur

if __name__ == "__main__":
    bar("#1C1B1F", 1320, 180, 1.0, HERE / "_bar-dark.png")
    bar("#FFFFFF", 1320, 180, 1.0, HERE / "_bar-light.png")
    for f in SRC.iterdir():
        if f.suffix == ".png" and f.stem not in FULL: shutil.copy2(f, DST / f.name)
    for n in FULL:
        chain, cur = fill_chain(boxes(n), 12)
        ov = HERE / ("_bar-light.png" if n in DARK else "_bar-dark.png")
        fc = chain + f"{cur}[1:v]overlay=0:0,format=rgb24[o]"
        subprocess.run([FF, "-loglevel", "error", "-y", "-i", str(SRC / f"{n}.png"), "-i", str(ov), "-filter_complex", fc,
                        "-map", "[o]", str(DST / f"{n}.png")], check=True)
        print(n)

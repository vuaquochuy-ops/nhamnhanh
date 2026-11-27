"""Video App Preview tiếng Anh từ ván quay thật (QuickTime, app English).
Tăng tốc dần 14 bậc, màn kết quả + WOW 1x, tiếng thật atempo + chèn vai.wav lúc con dấu đập (bản quay không ghi tiếng này).
python3 app-preview-en-build.py iphone|ipad OUT.mp4"""
import subprocess, sys, os
CFG = {
    "iphone": dict(src="~/Downloads/Sprint.mov", T0=12.75, RES=47.5, STAMP=48.75, END=50.8, size="886:1920"),
    "ipad":   dict(src="~/Downloads/Ipad.mov",   T0=1.25,  RES=44.25, STAMP=46.0, END=48.0, size="1200:1600"),
}
VAI = "/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/work/app-practice-key-fix-20261029/assets/sounds/vai.wav"
c = CFG[sys.argv[1]]; OUT = sys.argv[2]
SRC = os.path.expanduser(c["src"]); T0, RES, STAMP, END = c["T0"], c["RES"], c["STAMP"], c["END"]
BUDGET, N = 29.45, 14
L = RES - T0; g = BUDGET - (END - RES); seg = L / N
def total(a): return sum(seg / (1 + a * (i + .5) * seg) for i in range(N))
lo, hi = 0.0, 1.0
for _ in range(60):
    m = (lo + hi) / 2
    lo, hi = (m, hi) if total(m) > g else (lo, m)
a = (lo + hi) / 2
parts = [(T0 + i * seg, T0 + (i + 1) * seg, 1 + a * (i + .5) * seg) for i in range(N)] + [(RES, END, 1.0)]
stamp_out = sum((e - s) / v for s, e, v in parts[:-1]) + (STAMP - RES)
fc, cat = [], ""
for i, (s, e, v) in enumerate(parts):
    fc.append(f"[0:v]trim={s:.4f}:{e:.4f},setpts=(PTS-STARTPTS)/{v:.5f},fps=30[v{i}]")
    fc.append(f"[0:a]atrim={s:.4f}:{e:.4f},asetpts=PTS-STARTPTS,atempo={v:.5f}[a{i}]")
    cat += f"[v{i}][a{i}]"
fc.append(f"{cat}concat=n={len(parts)}:v=1:a=1[vc][ac]")
if sys.argv[1] == "ipad":  # ngày status bar tiếng Việt -> "Tue 9 Jan": che bằng dải nền bên cạnh rồi đặt chữ
    fc.append("[vc]split[vb][vs];[vs]crop=150:28:240:0[pat];[vb][pat]overlay=62:0[vp];[vp][2:v]overlay=62:0:shortest=1[vd]")
    fc.append(f"[vd]scale={c['size']}:flags=lanczos,setsar=1,format=yuv420p[v]")
else:
    fc.append(f"[vc]scale={c['size']}:flags=lanczos,setsar=1,format=yuv420p[v]")
fc.append(f"[ac]aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=11,volume='if(between(t,{stamp_out-0.05:.3f},{stamp_out+1.55:.3f}),0.35,1)':eval=frame[bg]")
fc.append(f"[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0,volume=2.2,adelay={int((stamp_out-0.05)*1000)}:all=1[vai]")
fc.append("[bg][vai]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.79:level=0[a]")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-i", VAI, "-loop", "1", "-t", "60", "-i", os.path.join(os.path.dirname(os.path.abspath(__file__)), "en-date-tue9jan.png"), "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]",
                "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", "16", "-r", "30",
                "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", OUT], check=True)
print(f"max speed x{parts[-2][2]:.2f}, stamp at {stamp_out:.2f}s")

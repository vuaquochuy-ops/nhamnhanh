"""Video iPad: ipadfinal.mov (QuickTime, 1200×1600 dọc) → ≤30s, tăng tốc dần theo bậc, màn VÃI! 1x, tiếng thật atempo."""
import subprocess, sys, os
SRC = os.path.expanduser("~/Downloads/Ipaddocfinal.mov")
OUT = sys.argv[1]
T0, RES, END, BUDGET, N = 0.0, 44.5, 48.5, 29.45, 14
L = RES - T0; tail = END - RES; g = BUDGET - tail
seg = L / N
def total(a): return sum(seg / (1 + a * (T0 + (i + .5) * seg - T0)) for i in range(N))
lo, hi = 0.0, 1.0
for _ in range(60):
    m = (lo + hi) / 2
    lo, hi = (m, hi) if total(m) > g else (lo, m)
a = (lo + hi) / 2
parts = [(T0 + i * seg, T0 + (i + 1) * seg, 1 + a * (i + .5) * seg) for i in range(N)] + [(RES, END, 1.0)]
fc, cat = [], ""
for i, (s, e, v) in enumerate(parts):
    fc.append(f"[0:v]trim={s:.4f}:{e:.4f},setpts=(PTS-STARTPTS)/{v:.5f},fps=30[v{i}]")
    fc.append(f"[0:a]atrim={s:.4f}:{e:.4f},asetpts=PTS-STARTPTS,atempo={v:.5f}[a{i}]")
    cat += f"[v{i}][a{i}]"
fc.append(f"{cat}concat=n={len(parts)}:v=1:a=1[vc][ac]")
fc.append("[vc]scale=1200:1600:flags=lanczos,setsar=1,format=yuv420p[v]")
fc.append("[ac]aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=11[a]")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]",
                "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", "16", "-r", "30",
                "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", OUT], check=True)
for s, e, v in parts: print(f"{s:6.2f}-{e:6.2f} x{v:.2f}")

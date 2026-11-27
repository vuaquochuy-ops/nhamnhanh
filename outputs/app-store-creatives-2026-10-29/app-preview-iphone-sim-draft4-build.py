import math,subprocess,sys
S,A,O=sys.argv[1],sys.argv[2],sys.argv[3]
T0=0.4; RES=43.767; END=47.5
L=RES-T0; TAIL=END-RES; BUDGET=29.45
# solve v1: L*ln(v1)/(v1-1)=BUDGET-TAIL
g=BUDGET-TAIL; lo,hi=1.0001,10
for _ in range(80):
    m=(lo+hi)/2
    if L*math.log(m)/(m-1)>g: lo=m
    else: hi=m
v1=(lo+hi)/2; a=(v1-1)/L
def out(bt):
    s=bt-T0
    return math.log(1+a*s)/a if s<L else math.log(1+a*L)/a+(s-L)
DUR=out(END)
print('v1=%.3f dur=%.3f'%(v1,DUR))
# video
subprocess.run(['ffmpeg','-v','error','-y','-ss','7.0','-i',f'{S}/base60.mp4','-frames:v','1','-vf','crop=1320:170:0:0',f'{S}/cleanstrip_unused.png'],check=True)
vf=(f"[0:v][2:v]overlay=0:0:enable='lt(t,2.4)'[f0];[f0][1:v]overlay=0:0:enable='between(t,2.4,5.8)',trim=start={T0}:end={END},setpts=PTS-STARTPTS,"
    f"setpts='if(lt(T,{L:.4f}),log(1+{a:.6f}*T)/{a:.6f},{math.log(1+a*L)/a:.4f}+(T-{L:.4f}))/TB',"
    f"fps=30,scale=886:1920:flags=lanczos,setsar=1,format=yuv420p,trim=duration={DUR:.3f}[v]")
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{S}/base60.mp4','-loop','1','-i',f'{S}/cleanstrip_a.png','-loop','1','-i',f'{S}/cleanstrip_flat.png','-filter_complex',vf,'-map','[v]','-c:v','libx264','-profile:v','high','-preset','slow','-crf','16','-an',f'{S}/ramp_v.mp4'],check=True)
# audio events (base time)
answers=[3.267,4.133,5.633,6.933,8.833,10.533,11.7,13.567,15.967,17.067,19.033,20.333,22.467,23.2,25.833,27.1,32.933,36.167,39.333,43.733]
inkplus=[2.667,5.233,6.5,8.3,9.933,12.7,15.633,16.833,18.233,18.4,19.833,21.933,24.733,26.733,32.367,35.6,35.867,38.9,43.067,43.233]
counts=[0.4,1.033,1.7]
VAI=45.3; STAMP=RES+0.99
STEPS=[5,10,15,20,30]
def feel(n):
    st=sum(1 for s in STEPS if n>=s); lo_=STEPS[st-1] if st else 0; up=STEPS[st] if st<len(STEPS) else lo_+10
    pr=min(1,(n-lo_)/(up-lo_)); return st,pr,min(1,(st+pr)/5)
ev=[];ducks=[]
for t in counts: ev.append((out(t),'count',1,1))
for t in inkplus: ev.append((out(t),'key',0.35,1))
for i,t in enumerate(answers):
    combo=i+1; st,pr,pw=feel(combo); ot=out(t)
    ev.append((ot,'key',0.35,1))
    if combo%5==0: ev.append((ot,'combo',0.85,1+st*0.035)); ducks.append((ot,ot+0.26))
    else:
        name=f'comboStage{st}' if st else f'correct{min(max(combo-1,0),7)}'
        ev.append((ot,name,0.64+pw*0.16 if st<2 else 0.72+pw*0.10,1+pr*(0.12 if st<2 else 0.035)))
ev.append((out(STAMP),'stamp',1,1)); ev.append((out(VAI),'vai',1,1)); ducks.append((out(VAI),out(VAI)+1.6))
files={'key':'key','combo':'combo','stamp':'stamp','vai':'vai','count':'count'}
for k in range(8): files[f'correct{k}']=f'correct{k}'
for k in range(1,6): files[f'comboStage{k}']=f'combo-stage{k}'
def k_of(c): st,pr,_=feel(c); return st+pr*0.6
segs=[(0,k_of(0))]+[(out(t),k_of(i+1)) for i,t in enumerate(answers)]
ORES=out(RES)
def layer(k,i):
    k=min(5.6,max(0,k)); return [0.45,0.5+k*0.035,min(0.62,k*0.16),max(0,min(0.95,(k-1)*0.24))][i]
MENU=[0.45,0,0.12,0]
def expr(i):
    s=f'{MENU[i]*0.5:.4f}'
    bounds=[p[0] for p in segs[1:]]+[ORES]
    for (t0,k),tb in reversed(list(zip(segs,bounds))):
        s=f'if(lt(t,{tb:.3f}),{layer(k,i)*0.5:.4f},{s})'
    duck='*'.join(f'(1-0.7*between(t,{x:.3f},{y:.3f}))' for x,y in ducks)
    return f'({s})*{duck}'
inputs=[];fc=[]
for i,n in enumerate(['music-a','music-b','music-c','music-d']):
    inputs+=['-stream_loop','-1','-i',f'{A}/music/{n}.wav']
    fc.append(f"[{i}:a]atrim=0:{DUR:.3f},aresample=48000,volume='{expr(i)}':eval=frame[m{i}]")
names=sorted(set(e[1] for e in ev)); idx={}
for j,n in enumerate(names): inputs+=['-i',f'{A}/sounds/{files[n]}.wav']; idx[n]=4+j
cnt={n:sum(1 for e in ev if e[1]==n) for n in names}
for n in names:
    fc.append(f"[{idx[n]}:a]aresample=44100,asplit={cnt[n]}"+''.join(f'[{n}_{k}]' for k in range(cnt[n])) if cnt[n]>1 else f"[{idx[n]}:a]aresample=44100,anull[{n}_0]")
used={n:0 for n in names};labels=[]
for j,(t,n,v,r) in enumerate(ev):
    k=used[n];used[n]+=1
    fc.append(f"[{n}_{k}]asetrate={int(44100*r)},aresample=48000,volume={v:.3f},adelay={int(round(t*1000))}:all=1[e{j}]"); labels.append(f'[e{j}]')
fc.append(''.join(f'[m{i}]' for i in range(4))+''.join(labels)+f"amix=inputs={4+len(labels)}:normalize=0:dropout_transition=0,atrim=0:{DUR:.3f},volume=1.5,alimiter=limit=0.8:level=0,pan=stereo|c0=c0|c1=c0[aout]")
open(f'{S}/ramp.fc','w').write(';\n'.join(fc))
subprocess.run(['ffmpeg','-v','error','-y',*inputs,'-/filter_complex',f'{S}/ramp.fc','-map','[aout]','-c:a','pcm_s16le','-ar','48000',f'{S}/ramp.wav'],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{S}/ramp_v.mp4','-i',f'{S}/ramp.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-shortest','-movflags','+faststart',f'{O}/app-preview-iphone-sim-draft4.mp4'],check=True)
print('VAI out=%.3f RES out=%.3f'%(out(VAI),ORES))
for x in [0,5,10,15,20,25,30,35,40,43.4]: print('src %.1f -> out %.2f speed %.2f'%(x+T0,out(x+T0),1+a*x))

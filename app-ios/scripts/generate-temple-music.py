import math,wave,struct,random
from array import array
from pathlib import Path
# Lớp nhạc Ngôi đền: hợp xướng "aah", đàn lia và chuông đền trong vang lớn.
# Dài đúng 16 giây như music-a..d để chạy khớp pha cùng các lớp khác và lặp không vết nối.
# Tổng hợp thuần Python (không cần thư viện ngoài), giống các script âm thanh khác.
out=Path(__file__).resolve().parent.parent/'assets'/'music'/'music-temple.wav'
sr=22050
LOOP=16
N=sr*LOOP
random.seed(7)

def q(f):
 # Làm tròn tần số về bội của 1/16 Hz: mọi sóng sin khép kín sau đúng 16 giây.
 return round(f*LOOP)/LOOP
def hz(midi):return 440*2**((midi-69)/12)

# Dm – C – Bb – A: vòng hợp âm cổ, kết ở A trưởng cho cảm giác thần thoại.
CHORDS=[[50,57,62,65,69],[48,55,60,64,67],[46,53,58,62,65],[45,52,57,61,64]]
SLOT=LOOP/len(CHORDS)
dry=array('d',[0.0])*N

# Hợp xướng: bảng sóng một chu kỳ, hài âm nhấn theo formant nguyên âm "a".
TABLE=2048
def formant(fr):
 return sum(a*math.exp(-((fr-c)/w)**2) for c,w,a in [(730,140,1),(1090,160,.55),(2440,260,.18)])
def voice_table(f):
 t=array('d',[0.0])*TABLE
 for h in range(1,int(4000/f)+1):
  amp=formant(h*f)/h**.35+.04/h
  for i in range(TABLE):t[i]+=amp*math.sin(2*math.pi*h*i/TABLE)
 m=max(abs(x) for x in t) or 1
 return array('d',(x/m for x in t))

def window(t,start):
 # Mỗi hợp âm vào/ra bằng nửa chu kỳ cos, chồng 1 giây với hợp âm kế; tuần hoàn 16 giây.
 fade=1.0
 d=(t-start)%LOOP
 if d<fade:return .5-.5*math.cos(math.pi*d/fade)
 if d<SLOT:return 1
 if d<SLOT+fade:return .5+.5*math.cos(math.pi*(d-SLOT)/fade)
 return 0
envs=[[window(i/sr,ci*SLOT-.5) for i in range(0,N,32)] for ci in range(len(CHORDS))]
for ci,chord in enumerate(CHORDS):
 for midi in chord:
  tab=voice_table(hz(midi))
  gain=(.55 if midi<52 else .32)/len(chord)
  for detune in (-.006,0,.0055):
   f=q(hz(midi)*(1+detune))
   vib=random.choice([4.75,5,5.25]);depth=.0035
   ph=random.random()
   for i in range(N):
    e=envs[ci][i>>5]
    if e<=0:
     ph+=f/sr;continue
    t=i/sr
    ph+=f*(1+depth*math.sin(2*math.pi*vib*t))/sr
    dry[i]+=gain*e*tab[int((ph%1)*TABLE)]

# Trầm nền: nốt D rất thấp, thở chậm 4 lần mỗi vòng.
fd=q(hz(38))
for i in range(N):
 t=i/sr
 dry[i]+=.11*(.75+.25*math.sin(2*math.pi*t/4))*math.sin(2*math.pi*fd*t)

def add_wrapped(start,samples):
 base=int(start*sr)
 for k,v in enumerate(samples):dry[(base+k)%N]+=v

# Đàn lia: Karplus-Strong, gảy thưa theo nốt hợp âm ở quãng cao.
def pluck(f,dur=3.2,gain=.32):
 n=int(sr/f);buf=[random.uniform(-1,1) for _ in range(n)]
 # Lọc nhẹ lúc gảy để dây ấm, không chói.
 for k in range(1,n):buf[k]=.5*(buf[k]+buf[k-1])
 res=[];idx=0;prev=0.0
 for k in range(int(sr*dur)):
  cur=buf[idx];nxt=buf[(idx+1)%n]
  buf[idx]=.4985*(cur+nxt)
  res.append(gain*cur*min(1,k/40));idx=(idx+1)%n
 return res
PATTERN=[(0,0),(.5,1),(1,2),(1.5,3),(2.5,2),(3,4),(3.25,3)]
for ci,chord in enumerate(CHORDS):
 tones=[m+12 for m in chord[1:]]+[chord[2]+24]
 for at,step in PATTERN:
  add_wrapped(ci*SLOT+at,pluck(hz(tones[step%len(tones)]),gain=.2 if step else .26))

# Chuông đền: hài âm lệch như chuông đồng, ngân dài ở đầu mỗi nửa vòng.
def bell(f,dur=6,gain=.22):
 parts=[(1,1,2.6),(2.01,.55,1.9),(2.76,.35,1.3),(5.4,.18,.7),(.5,.4,3.2)]
 return [gain*min(1,k/60)*sum(a*math.exp(-(k/sr)/d)*math.sin(2*math.pi*f*r*k/sr) for r,a,d in parts) for k in range(int(sr*dur))]
add_wrapped(0,bell(q(hz(62))))
add_wrapped(8,bell(q(hz(57)),gain=.16))

# Vang kiểu Schroeder trên 3 vòng nối nhau; lấy vòng cuối để đuôi vang đã vào trạng thái ổn định.
long_=array('d',dry)*3
def comb(x,delay,fb,damp=.3):
 b=[0.0]*delay;y=array('d',[0.0])*len(x);idx=0;lp=0.0
 for i,v in enumerate(x):
  o=b[idx];lp=o*(1-damp)+lp*damp;b[idx]=v+lp*fb;y[i]=o;idx=(idx+1)%delay
 return y
def allpass(x,delay,g=.5):
 b=[0.0]*delay;y=array('d',[0.0])*len(x);idx=0
 for i,v in enumerate(x):
  o=b[idx];b[idx]=v+o*g;y[i]=o-v*g;idx=(idx+1)%delay
 return y
wet=array('d',[0.0])*len(long_)
for d in (1557,1617,1491,1422):
 c=comb(long_,d,.87)
 for i in range(len(wet)):wet[i]+=c[i]/4
for d in (225,556):wet=allpass(wet,d)
mix=[.62*long_[i]+.55*wet[i] for i in range(2*N,3*N)]
peak=max(abs(v) for v in mix)
with wave.open(str(out),'wb') as w:
 w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr)
 w.writeframes(b''.join(struct.pack('<h',int(v/peak*.72*32767)) for v in mix))
print(out,f'{len(mix)/sr:.1f}s')

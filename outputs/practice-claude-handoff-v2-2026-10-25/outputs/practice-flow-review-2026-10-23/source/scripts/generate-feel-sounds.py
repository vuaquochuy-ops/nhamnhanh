import math,wave,struct,random
from pathlib import Path
# Âm phản hồi ngắn, tái tạo từ tổng hợp để không cần thư viện ngoài.
out=Path(__file__).resolve().parent.parent/'assets'/'sounds';out.mkdir(parents=True,exist_ok=True)
sr=22050
for stage in range(1,6):
 dur=.188 if stage==1 else .24
 vals=[]
 for i in range(int(sr*dur)):
  t=i/sr
  if stage == 1:
   # Combo 5–9: ba nốt hợp âm trưởng đi lên, tiếng trong; không có tiếng trầm đi xuống như báo sai.
   s=0
   for onset,f in [(0,523.25),(.035,659.25),(.070,783.99)]:
    age=t-onset
    if age>=0:
     bell=min(1,age/.004)*math.exp(-age/.045)
     s+=(math.sin(2*math.pi*f*age)+.18*math.sin(2*math.pi*2*f*age))*bell
  else:
   # Cùng chất chuông C–E–G của tầng 5–9, dịch lên nhẹ và thêm nốt cao cuối.
   # Không méo/saturate: giữ sóng sin sạch để tránh cảm giác tiếng cộp.
   ratio={2:1.18,3:1.32,4:1.48,5:1.66}[stage]
   s=0
   for onset,f,gain in [(0,523.25,1),(.035,659.25,1),(.070,783.99,1),(.105,1046.5,.65)]:
    age=t-onset
    if age>=0:
     bell=min(1,age/.004)*math.exp(-age/.048)
     # Vuốt đuôi về 0 để kết thúc file không tạo tiếng bật.
     tail=min(1,max(0,(dur-t)/.016))
     s+=gain*(math.sin(2*math.pi*f*ratio*age)+.18*math.sin(2*math.pi*2*f*ratio*age))*bell*tail
  vals.append(s)
 peak=max(abs(x) for x in vals)
 if stage==1: vals=[x/peak*.68 for x in vals]
 else:
  # Cân độ đầy bằng gain tuyến tính, không nén/méo sóng để ép âm lượng.
  rms=math.sqrt(sum(x*x for x in vals)/len(vals))
  vals=[x*(.221/rms) for x in vals]
  assert max(abs(x) for x in vals)<.87, 'Cần chừa khoảng đỉnh cho tiếng mốc'
 with wave.open(str(out/f'combo-stage{stage}.wav'),'wb') as w:w.setparams((1,2,sr,0,'NONE','not compressed'));w.writeframes(struct.pack('<'+'h'*len(vals),*(round(x*32767) for x in vals)))
# Tiếng thưởng mốc 10+ là chuông cao trong; tách khỏi âm mốc 5 cũ.
vals=[];dur=.28
for i in range(int(sr*dur)):
 t=i/sr;s=0
 for onset,f in [(0,1046.5),(.045,1318.5),(.09,1567.98)]:
  age=t-onset
  if age>=0:
   env=min(1,age/.008)*math.exp(-age/.062)*min(1,max(0,(dur-t)/.02))
   s+=(math.sin(2*math.pi*f*age)+.10*math.sin(2*math.pi*2*f*age))*env
 vals.append(s)
peak=max(abs(x) for x in vals)
with wave.open(str(out/'combo-chime.wav'),'wb') as w:
 w.setparams((1,2,sr,0,'NONE','not compressed'));w.writeframes(struct.pack('<'+'h'*len(vals),*(round(x/peak*.60*32767) for x in vals)))
for name,dur,power in [('wrong-clear',.24,.7),('combo-break',.38,.76)]:
 rng=random.Random(19);vals=[]
 for i in range(int(sr*dur)):
  t=i/sr;env=min(1,t/.003)*math.exp(-t/(dur*.3))
  s=(math.sin(2*math.pi*(330*t-220*t*t))+.55*math.sin(2*math.pi*247*t)+(.28 if name=='combo-break' else .10)*(rng.random()*2-1))*env
  vals.append(s)
 peak=max(abs(x) for x in vals)
 with wave.open(str(out/f'{name}.wav'),'wb') as w:w.setparams((1,2,sr,0,'NONE','not compressed'));w.writeframes(struct.pack('<'+'h'*len(vals),*(round(x/peak*power*32767) for x in vals)))
print('Đã tạo 8 tiếng phản hồi ngắn, tổng',sum((out/name).stat().st_size for name in [*(f'combo-stage{n}.wav' for n in range(1,6)),'wrong-clear.wav','combo-break.wav','combo-chime.wav']),'byte')

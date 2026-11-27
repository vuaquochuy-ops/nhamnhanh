"""Đề xuất mốc giây/câu Học Hành theo tỷ lệ qua thực tế. Chỉ đọc, chỉ in số tổng hợp.
Chạy từ hub: python3 -I outputs/hoc-hanh-timing-2026-11-26/calibrate.py

Nguồn: hoc_hanh_finish (config hoc-hanh-draft-20261116g) trong snapshot local; config production 0152d0f.
Mục tiêu qua/lượt (quyết định 15–16/11): Thành thạo 88%, Tốc độ 60%, Kiểm tra giữa/cuối kỳ 50%, Thi 40%.
Ràng buộc Huy 26/11: mốc Tốc độ/Kiểm tra/Thi sau chỉnh không vượt mốc Thành thạo của cùng nấc.
Quy tắc đề xuất: nới tới khi đạt mục tiêu (tối đa trần Thành thạo); màn dễ quá chỉ siết tối đa 15% (luật ±15%/lần).

Phản thực tế từng lượt (khớp đúng 100% thực tế khi giữ mốc cũ):
- lượt có n câu, cho phép trượt tối đa n - ceil(0.8n) câu; lượt dừng sớm được ngoại suy theo tỷ lệ của chính nó;
- thời gian trả lời ~ lognormal σ=0.46 (độ phân tán log-giờ trung vị theo dạng trong skill_stats),
  trung vị của màn chọn để P(T>t0) = tỷ lệ hết giờ / (1 - tỷ lệ sai);
- nới mốc t0→t1: phần hết giờ được cứu = 1 - P(T>t1)/P(T>t0), câu được cứu đúng theo tỷ lệ đúng của màn;
- siết mốc: phần câu đã tính bị thành hết giờ = P(t1<T≤t0)/P(T≤t0).
"""
import sqlite3,json,math,re,collections as C
from pathlib import Path
from statistics import NormalDist
ROOT=Path(__file__).resolve().parents[2]
CFG=json.load(open(ROOT/'work/doi-ten-client-error-20261124/server/hocHanh/config.json'))
NAC={n['id']:n for n in CFG['nac']};LV={l['no']:l for l in CFG['levels']}
TARGET={'thanh_thao':.88,'toc_do':.60,'kiem_tra_giua_ky':.50,'kiem_tra_cuoi_ky':.50,'thi':.40}
SIG=.46;ND=NormalDist();MIN_ATT=30;MAX_TIGHTEN=.85
db=sqlite3.connect((ROOT/'work/analytics/latest.sqlite').as_uri()+'?mode=ro',uri=True)
bad={r[0] for r in db.execute('select identity from research_flags where is_test=1')}
bad|=set(re.findall(r'\b[0-9a-f]{32}\b',(ROOT/'work/analytics/qa-test-identities.txt').read_text()))
A=C.defaultdict(list);dev=C.defaultdict(lambda:C.defaultdict(list))
for v,u,d in db.execute("select visitor,user_id,data from research_events where type='hoc_hanh_finish' and json_extract(data,'$.configVersion')='hoc-hanh-draft-20261116g' order by occurred"):
    if v in bad or u in bad:continue
    x=json.loads(d);no=x.get('levelNo');a=x.get('answered') or 0
    if not no or not a:continue
    c=x.get('counted') or 0;t=(x.get('timeout') or 0)+(x.get('late') or 0)
    A[no].append(dict(n=x.get('n') or 20,a=a,c=c,t=t,w=max(0,a-c-t),p=x.get('result')=='pass'));dev[no][u or v].append(x.get('result')=='pass')
def counterfactual(rows,scale):
    a=sum(r['a'] for r in rows);W=sum(r['w'] for r in rows)/a;T=sum(r['t'] for r in rows)/a
    acc=sum(r['c'] for r in rows)/max(1,sum(r['c']+r['w'] for r in rows))
    s0=min(max(T/max(1e-9,1-W),1e-4),1-1e-4);z0=ND.inv_cdf(1-s0);s1=1-ND.cdf(z0+math.log(scale)/SIG)
    save=1-s1/s0 if scale>=1 else 0;lose=(s1-s0)/(1-s0) if scale<1 else 0
    ok=0
    for r in rows:
        allow=r['n']-math.ceil(.8*r['n'])
        ext=r['n']/r['a'] if r['a']<r['n'] and not r['p'] else 1   # dừng sớm: ngoại suy
        miss0=(r['w']+r['t'])*ext;miss=(r['w']+r['t']*(1-save*acc)+r['c']*lose)*ext
        if r['p']:ok+=miss<=allow+1e-9 if scale<1 else 1
        elif miss0>allow+1e-9:ok+=miss<=allow+1e-9   # trượt vì sai/hết giờ mới có thể được cứu
        # trượt do thoát giữa chừng / rời màn: giữ nguyên là trượt
    return ok/len(rows)
def cap(l):
    if l['kind']=='thanh_thao':return None
    if 'nac' in l:return NAC[l['nac']]['mocCau']['thanh_thao']/l['mocCau']
    return min(NAC[k]['mocCau']['thanh_thao']/v for k,v in l['mocCauTheoNac'].items())
out=[]
for no,rows in sorted(A.items()):
    l=LV[no];kind=l['kind'];obs=sum(r['p'] for r in rows)/len(rows);a=sum(r['a'] for r in rows)
    first=[ps[0] for ps in dev[no].values()];ever=[any(ps) for ps in dev[no].values()]
    row=dict(no=no,kind=kind,name=l['name'],moc=l.get('mocCau') or l.get('mocCauTheoNac'),attempts=len(rows),devices=len(first),
        pass_rate=round(obs,3),first_try=round(sum(first)/len(first),3),ever_passed=round(sum(ever)/len(ever),3),
        timeout_share=round(sum(r['t'] for r in rows)/a,3),wrong_share=round(sum(r['w'] for r in rows)/a,3))
    if len(rows)>=MIN_ATT and kind in TARGET:
        tgt=TARGET[kind];cp=cap(l);assert abs(counterfactual(rows,1.0)-obs)<1e-9
        top=cp if cp else 2.0  # trần: mốc Thành thạo cùng nấc; riêng Thành thạo tối đa ×2
        best=counterfactual(rows,top)
        if obs<tgt:
            s=1.0
            while counterfactual(rows,s)<tgt and s<top:s=round(s+.05,2)
            s=min(s,top);status='nới' if counterfactual(rows,s)>=tgt else 'nới tới mức còn có ích, chưa đủ mục tiêu'
            if status!='nới':  # chỉ nới tới mức đạt gần hết lợi ích (trong 1 điểm % của mức tối đa)
                s=1.0
                while counterfactual(rows,s)<best-.01 and s<top:s=round(s+.05,2)
                s=min(s,top)
            if s==1.0:status='giữ'
            if best-obs<.05:s=1.0;status='giữ — trượt do sai, thêm giờ không giúp'
        else:
            s=1.0
            while s>MAX_TIGHTEN+1e-9 and counterfactual(rows,round(s-.05,2))>=tgt:s=round(s-.05,2)
            status='siết' if s<1 else 'giữ'
        row['curve']={str(k):round(counterfactual(rows,k),3) for k in (.85,1,1.25,1.5,2,2.5,3)}
        row.update(scale=s,predicted=round(counterfactual(rows,s),3),best_at_cap=round(best,3),cap=round(cp,2) if cp else None,status=status)
        if isinstance(row['moc'],dict):row['new']={k:round(min(v*s,NAC[k]['mocCau']['thanh_thao']),1) for k,v in row['moc'].items()}
        else:row['new']=round(row['moc']*s,1) if kind=='thanh_thao' else round(min(row['moc']*s,NAC[l['nac']]['mocCau']['thanh_thao']),1)
    out.append(row)
res=dict(snapshotAtVN='2026-11-26T12:04:23+07:00',config='hoc-hanh-draft-20261116g',targets=TARGET,sigma=SIG,maxTighten=MAX_TIGHTEN,levels=out)
Path(__file__).with_name('calibrate.json').write_text(json.dumps(res,ensure_ascii=False,indent=1)+'\n')
print('levels with data',len(out),'calibrated',sum('scale' in r for r in out),C.Counter(r.get('status') for r in out if 'status' in r))

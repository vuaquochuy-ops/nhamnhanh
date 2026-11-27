"""Daily growth targets for the 90-day plan. All inputs are ASSUMPTIONS (Draft) except baselines from the 11/11 snapshot.
Run: python3 -I daily_plan.py > daily_plan.json"""
import json,math,datetime as dt
P=dict(
 start=dt.date(2026,11,13), days=90,
 dau0=439,            # web 372 + native 67 weekly avg DAU, 04-10/11 (snapshot 11/11 14:13:51 VN)
 organic=200,         # installs/day from organic/viral (≈1.433 new players/week ÷ 7 ≈ 205)
 dau_g3=4500, dau_end=6600,   # G3 (day 56) 4-5K; "mục tiêu" tier at day 90
 cpi=0.15, fee=0.15, other_month=1000, cash0=2000,
 ret_target=(0.30,0.565),     # D1 30%, D7 10%
 ret_now=(0.086,0.864),       # web D1 8.6%, D7 1.6% (snapshot 11/11)
 ads_live_day=14, arpdau=[(14,0.03),(56,0.05),(90,0.058)],
 gates={14:'G1',28:'G2',56:'G3',84:'G4'})
def R(k,ab):return 1.0 if k==0 else ab[0]*k**-ab[1]
def dau_target(t):
    if t<=56:return P['dau0']*(P['dau_g3']/P['dau0'])**(t/56)
    return P['dau_g3']+(P['dau_end']-P['dau_g3'])*(t-56)/34
def legacy(t):return P['dau0']*math.exp(-t/7)
def arpdau(t):
    if t<P['ads_live_day']:return 0.0
    pts=P['arpdau']
    for (t0,v0),(t1,v1) in zip(pts,pts[1:]):
        if t0<=t<=t1:return v0+(v1-v0)*(t-t0)/(t1-t0)
    return pts[-1][1]
def required(ab):
    I=[];
    for t in range(P['days']+1):
        past=sum(I[t-k]*R(k,ab) for k in range(1,t+1))
        I.append(max(0.0,dau_target(t)-legacy(t)-past) if t>0 else 0.0)
    return I
Ireq=required(P['ret_target']); Inow=required(P['ret_now'])
# cash-feasible simulation (retention target, spend limited by cash)
cash=P['cash0'];If=[0.0];feas=[];rows=[]
for t in range(P['days']+1):
    paid_req=max(0.0,Ireq[t]-P['organic']) if t>0 else 0.0
    paid=min(paid_req,max(0.0,cash)/P['cpi']) if t>0 else 0.0
    inst=(P['organic']+paid) if t>0 else 0.0
    if t>0:If.append(inst)
    past=sum(If[t-k]*R(k,P['ret_target']) for k in range(1,t+1)) if t>0 else 0
    dau_f=(legacy(t)+past+(inst if t>0 else 0)) if t>0 else P['dau0']
    rev=dau_f*arpdau(t); spend=paid*P['cpi']
    cash+=rev*(1-P['fee'])-spend-P['other_month']/30
    d=P['start']+dt.timedelta(days=t)
    paid_n=max(0.0,Inow[t]-P['organic']) if t>0 else 0.0
    rows.append(dict(day=t,date=str(d),gate=P['gates'].get(t,''),dau_target=round(dau_target(t)),
      installs_needed=round(Ireq[t]),paid_installs_needed=round(paid_req),spend_needed=round(paid_req*P['cpi'],1),
      installs_needed_if_retention_stays=round(Inow[t]),paid_installs_if_retention_stays=round(paid_n),spend_if_retention_stays=round(paid_n*P['cpi'],1),
      arpdau=round(arpdau(t),3),revenue_at_target=round(dau_target(t)*arpdau(t),1),
      spend_feasible=round(spend,1),dau_feasible=round(dau_f),cash_end=round(cash,1)))
print(json.dumps(dict(params={k:(str(v) if isinstance(v,dt.date) else v) for k,v in P.items()},rows=rows),ensure_ascii=False))

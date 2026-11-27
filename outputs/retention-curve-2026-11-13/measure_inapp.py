"""Kiểm đo in-app: ID khách (visitor) có giữ giữa các ngày ở webview không? Chỉ đọc, in aggregate.
Dùng: python3 -I measure_inapp.py <latest.sqlite> <snapshotAt_ms>
Phép 1 (tài khoản): với user_id đăng nhập, ngày sau có dùng lại visitor id đã thấy ở ngày trước không, theo nhóm browser.
Phép 2 (escape): visitor in-app chuyển sang Safari qua vé (escape_redemptions) -> D1/D7 của in-app nếu cộng ngày hoạt động của visitor đích."""
import sqlite3, json, sys, collections, datetime as dt
from pathlib import Path
VN = dt.timezone(dt.timedelta(hours=7))
day = lambda ms: dt.datetime.fromtimestamp(ms/1000, VN).date()
dbp = Path(sys.argv[1]).resolve(); snap = int(sys.argv[2]); today = day(snap)
db = sqlite3.connect(dbp.as_uri()+'?mode=ro', uri=True)
bad = {r[0] for r in db.execute('select identity from research_flags where is_test=1')}
try: bad |= {l.strip() for l in open(dbp.parent/'qa-test-identities.txt') if l.strip() and not l.startswith('#')}
except Exception: pass
START = int(dt.datetime(2026,10,14,tzinfo=VN).timestamp()*1000)
pct = lambda a,n: None if not n else round(100*a/n,1)
rows = db.execute("""select visitor,user_id,occurred,coalesce(json_extract(data,'$.browser'),'unknown'),device
from research_events where type='first_input' and visitor is not null order by occurred""").fetchall()
rows = [r for r in rows if r[0] not in bad and not (r[1] and r[1] in bad)]
vdays = collections.defaultdict(set); vbr = {}; first = {}
for v,u,t,b,d in rows:
    vdays[v].add(day(t)); vbr.setdefault(v,b); first.setdefault(v,t)
grp = lambda b: b if b in ('chrome','safari','other','unknown','native') else 'khác'
out = dict(snapshotVN=str(dt.datetime.fromtimestamp(snap/1000, VN)))
# Phép 1
byu = collections.defaultdict(list)
for v,u,t,b,d in rows:
    if u: byu[u].append((day(t),v,grp(b),d))
stat = collections.defaultdict(lambda:[0,0,0])  # nhóm -> [ngày-sau-ngày-đầu, dùng lại visitor cũ, dùng visitor mới]
users_multi = collections.defaultdict(lambda:[0,0])
for u,ev in byu.items():
    ev.sort()
    groups = {e[2] for e in ev}
    if len(groups)!=1: continue  # chỉ tài khoản chỉ dùng một nhóm browser (tránh đổi máy/trình duyệt)
    g = ev[0][2]; devs = {e[3] for e in ev}
    if len(devs)!=1: continue
    seen=set(); firstday=ev[0][0]
    for d,v,_,_ in ev:
        if d>firstday:
            stat[g][0]+=1
            if v in seen: stat[g][1]+=1
            else: stat[g][2]+=1
        seen.add(v)
    users_multi[g][0]+=1; users_multi[g][1]+= 1 if len({e[1] for e in ev})>1 and len({e[0] for e in ev})>1 else 0
out['account_id_reuse']={g:dict(account_day_after_first=a,reused_visitor_pct=pct(r,a),new_visitor_pct=pct(n,a),
    accounts=users_multi[g][0],accounts_with_several_visitor_ids_pct=pct(users_multi[g][1],users_multi[g][0])) for g,(a,r,n) in stat.items() if a>=20}
# Phép 2
esc = db.execute("select source_visitor,destination_visitor,in_app,created,redeemed from escape_redemptions").fetchall()
esc = [e for e in esc if e[0] not in bad and e[1] not in bad]
out['escape']=dict(rows=len(esc),redeemed=sum(1 for e in esc if e[4]),in_app=dict(collections.Counter(e[2] for e in esc).most_common(6)))
dest = collections.defaultdict(set)
for s,d,a,c,rdm in esc:
    if rdm and d: dest[s].add(d)
def adj(ps,k):
    el=[p for p in ps if (today-day(first[p])).days>=k+1]
    base=sum(1 for p in el if day(first[p])+dt.timedelta(days=k) in vdays[p])
    withlink=sum(1 for p in el if any(day(first[p])+dt.timedelta(days=k) in vdays.get(d,()) for d in dest.get(p,())))
    both=sum(1 for p in el if (day(first[p])+dt.timedelta(days=k) in vdays[p]) or any(day(first[p])+dt.timedelta(days=k) in vdays.get(d,()) for d in dest.get(p,())))
    return dict(n=len(el),visitor_only_pct=pct(base,len(el)),with_linked_safari_pct=pct(both,len(el)),extra_people=both-base)
coh = [v for v in first if first[v]>=START]
for g in ('other','unknown','safari','chrome'):
    ps=[v for v in coh if grp(vbr[v])==g]
    out.setdefault('escape_adjusted',{})[g]=dict(n=len(ps),linked_to_safari=sum(1 for p in ps if p in dest),D1=adj(ps,1),D7=adj(ps,7))
print(json.dumps(out,ensure_ascii=False,indent=1,default=str))

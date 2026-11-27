"""Read-only rough viral coefficient 06-12/11. Aggregates only. No inviter->invitee link exists; K is a ratio, not a measured chain. Visitor != person."""
import sqlite3,json,re,datetime as dt,collections
from pathlib import Path
R=Path(__file__).resolve().parents[2]
c=sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro',uri=True)
m=json.loads(c.execute('select json from analytics_manifest').fetchone()[0]);cut=m['snapshotAt']
VN=dt.timezone(dt.timedelta(hours=7));D=lambda t:dt.datetime.fromtimestamp(t/1000,VN).date()
W0,W1=dt.date(2026,11,6),dt.date(2026,11,12)
qa={r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b',(R/'work/analytics/qa-test-identities.txt').read_text()))
first={};bad=set();inv=collections.defaultdict(list);src=collections.defaultdict(list);act=set()
for v,u,t,o,mode,s,a in c.execute("select visitor,user_id,type,occurred,mode,source,json_extract(data,'$.action') from research_events where received<=? and occurred<=?",(cut,cut)):
    if not v:continue
    if u in qa or v in qa:bad.add(v)
    if t=='first_input':
        first[v]=min(first.get(v,o),o)
        if W0<=D(o)<=W1:act.add(v)
    if t=='room_create':inv[v].append((o,'create_'+str(mode)))
    if t=='versus_invite' and a in('invite_share','invite_copy_link','invite_shared'):inv[v].append((o,'share_versus'))
    if s and '"medium":"' in s and 'invite' in s:src[v].append(o)
inw=lambda o:W0<=D(o)<=W1
new=[v for v,o in first.items() if v not in bad and inw(o)]
invitees=[v for v in new if any(first[v]-86400000<=o<=first[v]+86400000 for o in src.get(v,[]))]
def users(kinds):return {v for v,l in inv.items() if v not in bad and any(inw(o) and k in kinds for o,k in l)}
A=users({'create_versus','create_group'});B=users({'share_versus'});Av=users({'create_versus'});Ag=users({'create_group'})
n=len(invitees);active=[v for v in act|{v for v,o in first.items() if v not in bad}]  # placeholder
# second generation: invitees who themselves created a room or shared within 7 days of their first input
def gen2(v):return any(first[v]<=o<=first[v]+7*86400000 and (cut>=first[v]+7*86400000 or True) for o,k in inv.get(v,[]))
g2=sum(gen2(v) for v in invitees)
out=dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000,VN).isoformat(),window=[str(W0),str(W1)],new_invitees=n,
 inviters_created_room=len(A),inviters_created_versus=len(Av),inviters_created_group=len(Ag),inviters_shared_versus_link=len(B),
 K_per_room_creator=round(n/len(A),3),K_per_versus_link_sharer=round(n/len(B),3) if B else None,
 invitees_who_created_or_shared=g2,share_of_invitees_who_invite=round(g2/n,3),
 new_players_all=len(new),invitee_share_of_new=round(n/len(new),3))
print(json.dumps(out,ensure_ascii=False,indent=1))

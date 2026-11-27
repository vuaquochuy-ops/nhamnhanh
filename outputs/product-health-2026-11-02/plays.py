# Build play-level pickle: per visitor ordered plays with outcome + PB flags; plus misc timeline events
import sqlite3,json,sys,collections,pickle,datetime as dt
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
P=collections.defaultdict(dict); X=collections.defaultdict(list)
for vis,play,t,mode,o,data,uid,ses in db.execute("select visitor,play,type,mode,occurred,data,user_id,session from research_events where visitor!='' and type in ('start','finish','quit','first_input','result_action','mastery_promote','library_flow','practice_flow','room_create','room_join','share','auth_flow','screen_view','session_end') order by occurred"):
    x=json.loads(data) if data else {}
    if t in ('start','finish','quit','first_input') and play:
        p=P[vis].setdefault(play,dict(mode=mode,rules=x.get('rules'),t0=o,inp=None,end=None,out=None,ms=None,score=None,floor=None,err=None,combo=None,entry=None,origin=None,ses=ses,uid=bool(uid)))
        if t=='start': p['t0']=min(p['t0'],o); p['entry']=x.get('entry'); p['origin']=x.get('origin')
        elif t=='first_input': p['inp']=p['inp'] or o
        elif t=='finish' and p['out']!='finish':
            p.update(out='finish',end=o,ms=x.get('ms'),score=x.get('score'),floor=x.get('floor'),err=x.get('errors'),combo=x.get('maxCombo'),correct=x.get('correct'),wrong=x.get('wrong'))
        elif t=='quit' and p['out'] is None:
            p.update(out='q_'+(x.get('reason') or '?'),end=o,err=x.get('errors'),qno=x.get('questionNo'))
        if uid: p['uid']=True
    else:
        k=x.get('action') or x.get('status') or ''
        if t=='mastery_promote': k=str(x.get('sprintTier'))
        if t=='auth_flow' and x.get('status')!='success': continue
        if t=='screen_view': k=x.get('screen'); 
        if t in('library_flow','practice_flow'):
            lib=x.get('library') or x.get('practice') or {}
            k=(lib.get('action') or '') if isinstance(lib,dict) else ''
            if k in ('load','checkpoint','entry_visible','background','foreground'): continue
        X[vis].append((o,t,k,mode,x.get('rules')))
out={v:sorted(ps.values(),key=lambda p:p['t0']) for v,ps in P.items()}
pickle.dump((out,dict(X)),open(sys.argv[2],'wb'))
print(len(out), sum(len(x) for x in out.values()))

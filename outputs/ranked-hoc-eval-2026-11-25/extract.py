import sqlite3, json, sys
db = sqlite3.connect("file:work/analytics/latest.sqlite?mode=ro", uri=True)
out = open(sys.argv[1], "w")
q = """select visitor,user_id,type,mode,occurred,device,data from research_events
where type like 'ranked%' or type like 'hoc_hanh%'"""
keep = ("bot","rankedAction","rankedResult","rankedMatch","rankedPool","rankedGap","rankedDifficulty","rankedPage","rankedOrigin","rankedPromoted","rankedPlacedNow","rankedWaitMs","rankedCancelVia","rankedReason","rankedRole","rankedBlock","correct","wrong","ms","rankedMeanMs","rankedSkipped","app","browser","auth","levelNo","attemptNo","nacId","kind","n","counted","result","passedBefore","timeout","answered","score2","hocAction","hocView","hocOrigin","grade","tries","waitMs","fromHistory","lang","hocError","loadMs","step","steps","viewMs")
for v,u,t,m,o,d,data in db.execute(q):
    try: j = json.loads(data) if data else {}
    except Exception: j = {}
    rec = {"v":v,"u":u,"t":t,"m":m,"o":o,"d":d}
    for k in keep:
        if j.get(k) is not None: rec[k]=j[k]
    out.write(json.dumps(rec,ensure_ascii=False)+"\n")

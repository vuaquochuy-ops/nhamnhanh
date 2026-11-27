"""Full-population round-trip check on the newly pulled analytics snapshot."""
import hashlib,json,sys,time
from gzip_sqlite import open_gzip
from trial import pack,unpack,feed

t=time.monotonic();vfs,db=open_gzip(sys.argv[1])
manifest=json.loads(db.execute('SELECT json FROM analytics_manifest').get)
assert not manifest['missing']
raw=stored=n=compressed=0;before=hashlib.sha256();after=hashlib.sha256()
for rowid,data in db.execute('SELECT rowid,data FROM research_events ORDER BY rowid'):
    encoded=pack(data);decoded=unpack(encoded);assert decoded==data
    feed(before,(rowid,data));feed(after,(rowid,decoded))
    raw+=len(data.encode());stored+=len(encoded.encode() if isinstance(encoded,str) else encoded)
    n+=1;compressed+=isinstance(encoded,bytes)
assert n==manifest['counts']['research_events'] and before.digest()==after.digest()
report={'snapshotAt':manifest['snapshotAt'],'lastReceivedAt':manifest['lastReceivedAt'],'rows':n,'rawPayloadBytes':raw,'compressedPayloadBytes':stored,'savedPercent':round((1-stored/raw)*100,2),'compressedCells':compressed,'beforeSHA256':before.hexdigest(),'afterSHA256':after.hexdigest(),'allPayloadBytesMatch':True,'seconds':round(time.monotonic()-t,2),'researchFlags':db.execute('SELECT count(*) FROM research_flags').get,'scope':'payload-only measurement; excludes SQLite metadata/indexes; all rows including QA'}
db.close();open(sys.argv[2],'w').write(json.dumps(report,indent=2)+'\n');print(json.dumps(report))

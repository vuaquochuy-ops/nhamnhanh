"""Export minimal private parity inputs from the immutable full backup."""
import json
import os
import sys
from gzip_sqlite import open_gzip

os.umask(0o077)
vfs,db=open_gzip(sys.argv[1])
n=0;seen=set()
with open(sys.argv[2],'x') as out:
    for owner,state in db.execute('SELECT owner,state FROM training_owners ORDER BY owner'):
        out.write(json.dumps({'kind':'owner','owner':owner,'state':state})+'\n');n+=1
    for order in ['created ASC','created DESC','length(response) DESC','rowid ASC']:
        for owner,rid,body,response in db.execute('SELECT owner,id,body,response FROM training_requests ORDER BY '+order+' LIMIT 250'):
            if (owner,rid) in seen:continue
            seen.add((owner,rid));out.write(json.dumps({'kind':'request','owner':owner,'id':rid,'body':body,'response':response})+'\n')
summary={'trainingOwners':n,'requestFixtures':len(seen),'lastReceivedAt':db.execute('SELECT max(received) FROM research_events').get}
db.close()
print(json.dumps(summary))

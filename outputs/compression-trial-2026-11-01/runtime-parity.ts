/** Offline read-only display/receipt parity. Inputs/IDs stay in private files. */
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,writeFileSync} from 'node:fs';
import {inflateSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {libraryState} from './source/server/trainingLibrary';
import {masteryState} from './source/server/sprintMastery';

const [dbPath,fixturePath,outPath]=process.argv.slice(2);
const db=new DatabaseSync(dbPath,{readOnly:true});
const magic=Buffer.from([78,78,90,49,0]);
const decode=(v:unknown)=>{
 if(v instanceof Uint8Array){const b=Buffer.from(v);if(!b.subarray(0,5).equals(magic))throw Error('Unknown codec');return inflateSync(b.subarray(5)).toString('utf8');}
 return v;
};
db.function('nn_unpack',{deterministic:true},decode as any);
for(const [table,targets]of Object.entries({research_events:['data'],training_requests:['body','response']})){
 const cols=db.prepare(`PRAGMA table_info(${table})`).all().map(r=>String(r.name));
 db.exec(`CREATE TEMP VIEW ${table} AS SELECT rowid AS rowid,${cols.map(c=>targets.includes(c)?`nn_unpack("${c}") AS "${c}"`:`"${c}"`).join(',')} FROM main.${table}`);
}
db.exec('PRAGMA query_only=ON');
let owners=0,courses=0,requests=0;
const fingerprint=createHash('sha256');
for(const line of readFileSync(fixturePath,'utf8').trim().split('\n')){
 const f=JSON.parse(line);
 if(f.kind==='owner'){
  const stored=db.prepare('SELECT state FROM training_owners WHERE owner=?').get(f.owner) as any;
  const original=JSON.parse(f.state),actual=JSON.parse(stored.state);
  if(!isDeepStrictEqual(original,actual))throw Error('Owner state mismatch');
  const ids=[undefined,...Object.keys(original.libraryV2?.sessions??{})];
  for(const id of ids){const a=libraryState(original,id),b=libraryState(actual,id);if(!isDeepStrictEqual(a,b))throw Error('Library display mismatch');fingerprint.update(JSON.stringify(b));courses++;}
  owners++;
 }else if(f.kind==='request'){
  const r=db.prepare('SELECT body,response FROM training_requests WHERE owner=? AND id=?').get(f.owner,f.id) as any;
  if(r.body!==f.body||r.response!==f.response)throw Error('Replay bytes mismatch');
  if(!isDeepStrictEqual(JSON.parse(r.response),JSON.parse(f.response)))throw Error('Replay JSON mismatch');requests++;
 }
}
// All mastery outputs from unchanged source tables, before/after connection reopen.
const masteryOwners=db.prepare('SELECT owner FROM sprint_mastery_state ORDER BY owner').all();
const before=masteryOwners.map(r=>JSON.stringify(masteryState(db,String(r.owner))));
const sqlRows=db.prepare("SELECT data,length(data) AS n,json_valid(data) AS valid FROM research_events ORDER BY rowid").all();
for(const r of sqlRows)if(r.valid!==1||r.n!==Array.from(String(r.data)).length)throw Error('SQL text/JSON adapter mismatch');
if(db.prepare('SELECT total_changes() AS n').get()!.n!==0)throw Error('Unexpected write');
db.close();
const reopened=new DatabaseSync(dbPath,{readOnly:true});reopened.exec('PRAGMA query_only=ON');
for(let i=0;i<masteryOwners.length;i++)if(before[i]!==JSON.stringify(masteryState(reopened,String(masteryOwners[i].owner))))throw Error('Mastery reopen mismatch');
reopened.close();
// Explicit corruption rejection: a damaged compressed payload must not become {}.
let corruptionRejected=false;try{decode(Buffer.concat([magic,Buffer.from('damaged')]))}catch{corruptionRejected=true;}
if(!corruptionRejected)throw Error('Corruption accepted');
writeFileSync(outPath,JSON.stringify({ok:true,trainingOwners:owners,libraryViews:courses,replayedRequests:requests,masteryOwners:masteryOwners.length,masteryReopenMatch:true,sqlTextAndJSONRows:sqlRows.length,totalChanges:0,corruptionRejected,librarySHA256:fingerprint.digest('hex'),scope:'read-only codec adapter on local copy; no migration or write-path implementation'},null,2));
console.log(JSON.stringify({ok:true,trainingOwners:owners,libraryViews:courses,replayedRequests:requests,masteryOwners:masteryOwners.length,corruptionRejected}));

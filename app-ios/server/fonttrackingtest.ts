import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {initResearch,ingestEvents} from './research';
import {systemFontScaleMeta} from '../src/engine/fontScale';
import {APP_NATIVE_RELEASE,ENGAGEMENT_VERSION} from '../src/engine/engagement';
import {TRACKING_VERSION} from '../src/engine/research';
const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE events(visitor TEXT,user_id TEXT,type TEXT,mode TEXT,created INTEGER,device TEXT,ms INTEGER,score INTEGER,correct INTEGER,floor INTEGER,level INTEGER,wrong INTEGER)');initResearch(db);let seq=0;const id=()=> (++seq).toString(16).padStart(32,'0');
function send(scale:unknown,browser='native',type='visit',app=APP_NATIVE_RELEASE,extra:Record<string,unknown>={}){
 const event=id(),now=Date.now();ingestEvents(db,[{event,visitor:'a'.repeat(32),session:'b'.repeat(32),play:null,type,mode:null,occurred:now,version:TRACKING_VERSION,source:{},device:'mobile',data:{schema:ENGAGEMENT_VERSION,app,browser,fontScale:scale,...extra}}],null,now);
 return JSON.parse(String(db.prepare('SELECT data FROM research_events WHERE event=?').get(event)!.data));
}
assert.deepEqual(systemFontScaleMeta('ios',1.354),{fontScale:1.35});assert.deepEqual(systemFontScaleMeta('android',1.3),{fontScale:1.3});assert.deepEqual(systemFontScaleMeta('web',1.35),{});
assert.equal(send(1.354).fontScale,1.35);assert.equal(send(.5).fontScale,.5);assert.equal(send(5).fontScale,5);
for(const v of ['1.35',null,-1,0,5.01,Infinity,NaN,{},[1.35]])assert(!('fontScale' in send(v)));
assert(!('fontScale'in send(1.35,'safari')));assert(!('fontScale'in send(1.35,'native','screen_view')));
for(const app of [APP_NATIVE_RELEASE,'2026-10-16-group-throne','2026-10-14-engagement-layout'])assert.equal(send(1.35,'native','visit',app).app,app);
const ota={updateId:'11111111-2222-4333-8444-555555555555',runtimeVersion:'a'.repeat(40),channel:'production',isEmbeddedLaunch:false};
for(const [key,value]of Object.entries(ota))assert.equal(send(1.35,'native','visit',APP_NATIVE_RELEASE,ota)[key],value);
const unsafe=send(1,'native','visit',APP_NATIVE_RELEASE,{updateId:'secret-value',runtimeVersion:'https://private',channel:'arbitrary-secret',isEmbeddedLaunch:1,manifest:{token:'secret'}});
for(const key of ['updateId','runtimeVersion','channel','isEmbeddedLaunch','manifest'])assert(!(key in unsafe));
for(const key of Object.keys(ota))assert(!(key in send(1,'safari','visit',APP_NATIVE_RELEASE,ota)),'web tracking unchanged');
db.close();console.log('PASS system font scale: native-only finite numeric visit metadata, rounding/bounds, consent-tested client, old app labels preserved');

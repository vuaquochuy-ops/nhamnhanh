// Real production-mode HTTP server, actual API/retry client, disposable DB.
const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),os=require('node:os'),fs=require('node:fs'),{spawn}=require('node:child_process'),{DatabaseSync}=require('node:sqlite'),esbuild=require('esbuild');
const root=path.join(__dirname,'..'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'practice-connection-')),dbPath=path.join(dir,'test.sqlite');
let output='',db,child;
(async()=>{
 const bundle=await esbuild.build({entryPoints:[path.join(root,'src/training/library/connection.js')],bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'api-platform-only',setup(b){b.onResolve({filter:/domRuntime$/},()=>({path:path.join(root,'src/account/api.ts')}));b.onResolve({filter:/^react-native$|\/net\/serverUrl$|\/i18n\/core$/},a=>({path:a.path,namespace:'host'}));b.onLoad({filter:/.*/,namespace:'host'},a=>({loader:'js',contents:a.path==='react-native'?`export const Platform={OS:'web'};`:a.path.includes('i18n')?`export const getLanguage=()=> 'vi';`:`export const serverUrl=()=>'';`}))}}]});
 child=spawn(process.execPath,['--import','tsx','boot.ts'],{cwd:__dirname,env:{...process.env,NODE_ENV:'production',APP_ENV:'production',TRAINING_LIBRARY_ENABLED:'1',DB_PATH:dbPath,PORT:'0'},stdio:['ignore','pipe','pipe']});child.stderr.on('data',b=>output+=b);
 const port=await new Promise((yes,no)=>{const timer=setTimeout(()=>no(Error(output.slice(-1500))),45000);child.stdout.on('data',b=>{output+=b;const m=output.match(/Kiểm thử ở cổng (\d+)/);if(m){clearTimeout(timer);yes(+m[1])}});child.once('exit',code=>{clearTimeout(timer);no(Error('exit '+code+output.slice(-1500)))})});
 const base=`http://127.0.0.1:${port}`;let cookie='',fault=null,requests=[];
 const box={module:{exports:{}},console,Promise,Map,Set,Date,Math,AbortController,setTimeout,clearTimeout,window:{location:{protocol:'https:'},localStorage:{getItem(){return null},setItem(){}}},fetch:async(url,options)=>{
  const body=options.body?JSON.parse(options.body):null;requests.push({action:body?.action??'HUB',body});
  if(fault==='before'){fault=null;return new Response('Temporary upstream failure',{status:502});}
  const headers=new Headers(options.headers);headers.set('origin','https://nham-nhanh.vercel.app');if(cookie)headers.set('cookie',cookie);
  const r=await fetch(base+url,{...options,headers});const cookies=r.headers.getSetCookie();if(cookies.length)cookie=cookies.map(s=>s.split(';')[0]).join('; ');
  assert.ok(r.headers.get('server-timing'),'training phase timings are present');assert.match(r.headers.get('x-nham-request-id'),/^c[a-z0-9-]+$/);
  if(fault==='after'){fault=null;await r.arrayBuffer();return new Response('Lost response after server commit',{status:503});}
  return r;
 }};
 vm.runInNewContext(bundle.outputFiles[0].text,box);const {LibraryConnection}=box.module.exports,c=new LibraryConnection(()=>{},undefined,async()=>{});
 fault='before';const hub=await c.load();assert.equal(requests.length,2);assert.deepEqual(Object.keys(hub).sort(),['environment','libraryHome','libraryV2']);assert.equal(hub.libraryHome.directions.length,0);assert.ok(JSON.stringify(hub).length<1000);
 db=new DatabaseSync(dbPath,{readOnly:true});
 fault='after';const opened=await c.request({action:'OPEN',courseId:'S1',source:'free'});let r=opened.libraryV2.sessions.S1;
 let pair=requests.slice(-2);assert.equal(pair[0].body.requestId,pair[1].body.requestId);assert.equal(db.prepare('SELECT count(*) n FROM training_requests WHERE id=?').get(pair[0].body.requestId).n,1);assert.equal(r.revision,1);
 fault='before';const started=await c.request({action:'START',courseId:'S1',phase:'exam',revision:r.revision,epoch:r.epoch,token:r.state.runId});r=started.libraryV2.sessions.S1;
 pair=requests.slice(-2);assert.equal(pair[0].body.requestId,pair[1].body.requestId);assert.equal(r.revision,2);
 r=(await c.request({action:'BEGIN',courseId:'S1',revision:r.revision,epoch:r.epoch,token:r.state.runId})).libraryV2.sessions.S1;
 const E=await import(path.join(__dirname,'practiceLibrary/engine.js')),P=await import(path.join(__dirname,'practiceLibrary/assessment-policy.js')),data=P.applyAssessmentPolicy(JSON.parse(fs.readFileSync(path.join(__dirname,'practiceLibrary/learning-library.json'),'utf8'))),answer=String(E.question(data,r.state).answer),oldRevision=r.revision;
 fault='after';const batched=await c.request({action:'BATCH',courseId:'S1',revision:r.revision,epoch:r.epoch,batch:[{action:'SUBMIT',token:r.state.runId,typedInput:answer,answer,elapsed:1},{action:'EXAM_NEXT',token:r.state.runId}]});r=batched.libraryV2.sessions.S1;
 pair=requests.slice(-2);assert.equal(JSON.stringify(pair[0].body),JSON.stringify(pair[1].body));assert.equal(r.state.examRows.length,1,'lost batch response did not count the answer twice');assert.equal(r.revision,oldRevision+2);assert.equal(r.state.examRows[0].qualified,true);
 const replay=await fetch(base+'/api/training',{method:'POST',headers:{cookie,origin:'https://nham-nhanh.vercel.app','x-nham-client':'1','content-type':'application/json'},body:JSON.stringify(pair[0].body)});assert.equal(replay.status,200);assert.equal((await replay.json()).libraryV2.sessions.S1.state.examRows.length,1);
 const full=await fetch(base+'/api/training?hub=1',{headers:{cookie}}),legacy=await full.json(),compact=await c.load();assert.ok(legacy.catalog&&legacy.operationCatalog,'old hub contract preserved');assert.equal(JSON.stringify(compact.libraryHome),JSON.stringify(legacy.libraryHome));assert.equal(JSON.stringify(compact.libraryV2.completion),JSON.stringify(legacy.libraryV2.completion));assert.ok(Object.values(compact.libraryV2.completion).every(c=>!c.exam),'network retries never infer Master');
 // New journal protocol on actual HTTP, in addition to the legacy client path above.
 r=(await c.request({action:'OPEN',courseId:'M3',journalVersion:1})).libraryV2.sessions.M3;
 r=(await c.request({action:'START',courseId:'M3',phase:'exam',journalVersion:1,revision:r.revision,epoch:r.epoch})).libraryV2.sessions.M3;
 let jseq=0,ms=0;
 const journalStep=(action,more={})=>({action,token:r.state.runId,...more,journal:{id:r.journal.id,seq:++jseq,ms}});
 const begin=journalStep('BEGIN');await new Promise(resolve=>setTimeout(resolve,2300));ms=2300;
 const answerStep=journalStep('SUBMIT',{answer:String(E.question(data,r.state).answer),elapsed:2300});
 fault='after';r=(await c.request({action:'BATCH',courseId:'M3',revision:r.revision,epoch:r.epoch,batch:[begin,answerStep,journalStep('EXAM_NEXT')]})).libraryV2.sessions.M3;
 assert.equal(r.state.examRows[0].kind,'qualified');assert.equal(r.state.index,1);
 const beginTimeout=journalStep('BEGIN'),budget=E.timing(data,r.state).budget;await new Promise(resolve=>setTimeout(resolve,budget));ms+=budget;
 r=(await c.request({action:'BATCH',courseId:'M3',revision:r.revision,epoch:r.epoch,batch:[beginTimeout,journalStep('TIMEOUT'),journalStep('EXAM_NEXT')]})).libraryV2.sessions.M3;
 assert.equal(r.state.examRows.length,2);assert.equal(r.state.examRows[1].kind,'timeout');assert.equal(r.state.index,2);assert.ok(!r.state.completion.M3?.exam);
 assert.ok(output.includes('"event":"training_request"'));assert.ok(!output.includes(cookie));c.dispose();
 console.log(JSON.stringify({status:'PASS',requests:requests.length+2,checks:['compact hub and legacy compatibility','HTTP502 before commit retries','HTTP503 after OPEN commit replays idempotently','lost BATCH response retains same id/body','answer counted once','revision progresses once','phase timings/correlation ids','no inferred Master','journal BEGIN/SUBMIT2300ms in one packet','journal BEGIN/TIMEOUT in one packet','lost journal receipt is idempotent'],scope:'actual production HTTP and real client API/retry, synthetic guest, disposable DB'}));
})().catch(e=>{console.error(output.slice(-1200));console.error(e);process.exitCode=1}).finally(async()=>{db?.close();if(child?.exitCode===null&&child?.signalCode===null){const exited=new Promise(r=>child.once('exit',r));child.kill();await exited;}fs.rmSync(dir,{recursive:true,force:true});});

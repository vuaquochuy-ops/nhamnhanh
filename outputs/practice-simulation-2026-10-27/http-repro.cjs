const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const repo=path.resolve('work/versus-retire-b-20261027');
(async()=>{const{DatabaseSync}=require('node:sqlite');const E=await import(path.join(repo,'server/practiceLibrary/engine.js')),lib=await import(path.join(repo,'server/trainingLibrary.ts'));
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nham-practice-audit-')),dbPath=path.join(dir,'temporary.sqlite');let log='',seq=0,checks=[];
 const child=spawn(process.execPath,['--import','tsx','boot.ts'],{cwd:path.join(repo,'server'),env:{...process.env,PORT:'0',DB_PATH:dbPath,NODE_ENV:'production',APP_ENV:'production',TRAINING_LIBRARY_ENABLED:'1'},stdio:['ignore','pipe','pipe']});child.stderr.on('data',b=>log+=b);
 let db;
 try{
  const port=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error(log)),30000);child.stdout.on('data',b=>{log+=b;const m=log.match(/Kiểm thử ở cổng (\d+)/);if(m){clearTimeout(timer);resolve(+m[1])}});child.on('exit',c=>{clearTimeout(timer);reject(Error(log))})});
  const base='http://127.0.0.1:'+port,first=await fetch(base+'/api/training?hub=1&view=library-v2'),cookie=first.headers.get('set-cookie').split(';')[0];assert.equal(first.status,200);db=new DatabaseSync(dbPath,{readOnly:true});let r;
  async function request(body){const response=await fetch(base+'/api/training',{method:'POST',headers:{cookie,origin:'https://nham-nhanh.vercel.app','content-type':'application/json','x-nham-client':'1'},body:JSON.stringify(body)});return{status:response.status,data:await response.json()};}
  async function act(action,more={}){const response=await request({policyVersion:lib.LIBRARY_POLICY,requestId:'http-sim-'+(++seq),courseId:'M3',action,...(r?{revision:r.revision,epoch:r.epoch,token:r.state.runId}:{}),...more});assert.equal(response.status,200,JSON.stringify(response.data));r=response.data.libraryV2.sessions.M3;return response;}
  await act('OPEN');await act('START',{phase:'exam'});const q=E.question(lib.libraryData,r.state),tm=E.timing(lib.libraryData,r.state),elapsed=2300;assert(elapsed<tm.target);
  const answered=await act('BATCH',{batch:[{action:'BEGIN',token:r.state.runId},{action:'SUBMIT',token:r.state.runId,answer:String(q.answer),elapsed}]});
  checks.push({scenario:'BEGIN+correct SUBMIT in batch',status:answered.status,elapsed,targetMs:tm.target,actual:r.state.result.kind,expected:'qualified'});assert.equal(r.state.result.kind,'interrupted');
  await act('EXAM_NEXT');const requestId='timeout-batch-stable',body={policyVersion:lib.LIBRARY_POLICY,requestId,courseId:'M3',action:'BATCH',revision:r.revision,epoch:r.epoch,batch:[{action:'BEGIN',token:r.state.runId},{action:'TIMEOUT',token:r.state.runId}]};
  const before=db.prepare('SELECT state FROM training_owners').get().state;
  for(let i=0;i<3;i++){const x=await request(body);assert.equal(x.status,409);assert.match(x.data.error,/chưa hết giờ/);assert.equal(db.prepare('SELECT state FROM training_owners').get().state,before);checks.push({scenario:'BEGIN+TIMEOUT retry '+(i+1),status:x.status,error:x.data.error,transactionUnchanged:true});}
  await act('FINISH');assert(!r.state.completion.M3?.exam);
  fs.writeFileSync(path.join(__dirname,'http-repro.json'),JSON.stringify({at:new Date().toISOString(),source:'9755d0c',scope:'Production flags, real HTTP server and disposable synthetic SQLite only',checks},null,2));console.log(JSON.stringify(checks,null,2));
 }finally{db?.close();if(child.exitCode===null){const ended=new Promise(r=>child.once('exit',r));child.kill();await ended;}fs.writeFileSync(path.join(__dirname,'http-repro-server.log'),log);fs.rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1});

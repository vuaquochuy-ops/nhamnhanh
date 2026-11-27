const assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm'),esbuild=require('esbuild');
const root=path.resolve(__dirname,'..');
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return{promise,resolve,reject};};
const command={policyVersion:'practice-library-v2',requestId:'stable-id',action:'OPEN',courseId:'M4'};
(async()=>{
 const built=await esbuild.build({stdin:{contents:"export * from './src/training/nativeGateway';export * as dom from './src/training/domRuntime';export {LibraryConnection} from './src/training/library/connection';",resolveDir:root,loader:'ts'},bundle:true,write:false,format:'cjs',platform:'node'});
 const box={module:{exports:{}},AbortController,Promise,Math,Date,setTimeout,clearTimeout,document:{hidden:false}};
 vm.runInNewContext(built.outputFiles[0].text,box);const {NativePracticeGateway,dom,LibraryConnection}=box.module.exports;
 let owner='account-a',calls=[];
 const gateway=new NativePracticeGateway(owner,()=>owner,(p,b,o)=>{const d=deferred();calls.push({p,b,o,...d});return d.promise;});
 let flight=gateway.request('read-1','training?hub=1&view=library-v2',null,99999);assert.equal(calls[0].p,'training?hub=1&view=library-v2');assert.equal(calls[0].o.timeoutMs,8000);calls[0].resolve({libraryHome:{directions:[]}});assert((await flight).ok);
 for(const [id,p,b]of[['bad/id','training',command],['ok','me',null],['ok','training-fixtures',{}],['ok','training',null],['ok','training',{...command,policyVersion:'other'}],['ok','training',{...command,typedInput:'x'.repeat(65536)}]]){
  await assert.rejects(gateway.request(id,p,b,8000));
 }
 flight=gateway.request('command-1','training',command,8000);assert.equal(calls.at(-1).b,command);calls.at(-1).reject(Object.assign(Error('temporary'),{status:502,code:'API_TRANSPORT',secret:'never-cross'}));let reply=await flight;assert(!reply.ok);assert.equal(reply.error.status,502);assert.equal(reply.error.code,'API_TRANSPORT');assert(!JSON.stringify(reply).includes('secret'));
 flight=gateway.request('command-2','training',command,8000);const rejected=assert.rejects(flight,e=>e.name==='AbortError');gateway.cancel('command-2');assert(calls.at(-1).o.signal.aborted);calls.at(-1).resolve({libraryV2:{}});await rejected;
 flight=gateway.request('command-3','training',command,8000);const stale=assert.rejects(flight,e=>e.name==='AbortError');owner='account-b';calls.at(-1).resolve({private:'old-owner'});await stale;await assert.rejects(gateway.request('command-4','training',command,8000));gateway.dispose();
 let requestArgs,cancelledId,effects=[];const pending=deferred();
 dom.configurePracticeRuntime({request:(...args)=>{requestArgs=args;return pending.promise;},cancel:async id=>{cancelledId=id;},effect:async e=>effects.push(e),active:true,sound:true});
 const abort=new AbortController(),apiFlight=dom.api('training',command,{signal:abort.signal});const aborted=assert.rejects(apiFlight,e=>e.name==='AbortError');abort.abort();await aborted;assert.equal(cancelledId,requestArgs[0]);pending.resolve({ok:true,data:{}});
 dom.configurePracticeRuntime({request:async()=>({ok:false,error:{message:'Conflict',status:409}}),cancel:async()=>{},effect:async e=>effects.push(e),active:false,sound:false});assert(dom.practiceHidden());assert.equal(dom.isSoundOn(),false);await assert.rejects(dom.api('training',command),e=>e.status===409);
 let attempts=0,payloads=[];
 const native=new NativePracticeGateway(null,()=>null,async(p,b)=>{payloads.push(b);if(++attempts===1)throw Object.assign(Error('lost response'),{status:502});return {libraryV2:{sessions:{M4:{revision:1,epoch:1,state:{courseId:'M4'}}}},libraryHome:{directions:[]}};});
 dom.configurePracticeRuntime({request:(...args)=>native.request(...args),cancel:async id=>native.cancel(id),effect:async e=>effects.push(e),active:true,sound:true});
 const connection=new LibraryConnection(()=>{},dom.api,async()=>{});await connection.request({action:'OPEN',courseId:'M4',source:'free'});assert.equal(attempts,2);assert.equal(payloads[0].requestId,payloads[1].requestId);assert.equal(payloads[0].source,'free');assert.equal(connection.snapshot.libraryV2.sessions.M4.revision,1);connection.dispose();native.dispose();
 dom.play('win');dom.playCorrect(5);dom.haptic('light');await dom.setSoundOn(false);assert.equal(dom.isSoundOn(),false);assert.equal(effects.length,4);assert.equal(effects.at(-1).kind,'mute');
 // The embedded document must not bundle native account/audio/storage or use remote page navigation.
 const domBuild=await esbuild.build({entryPoints:[path.join(root,'src/training/PracticeDom.tsx')],bundle:true,write:false,format:'esm',platform:'browser',metafile:true,outfile:'practice.js',jsx:'automatic'});
 const modules=Object.keys(domBuild.metafile.inputs);assert(!modules.some(p=>/src\/(account\/api|audio\/|pencil\/)|node_modules\/react-native\//.test(p)),modules.filter(p=>/src\/audio/.test(p)));
 console.log('PASS actual native/DOM gateway: allowlisted APIs, owner guards, aborts, serialized error status, idempotent retries, lifecycle visibility, audio actions and native-free packaged document.');
})().catch(e=>{console.error(e);process.exitCode=1;});

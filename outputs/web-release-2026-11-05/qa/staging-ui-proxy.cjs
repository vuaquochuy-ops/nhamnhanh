// QA-only localhost origin: live staging artifacts/backend, isolated browser storage.
const http=require('node:http'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),repo=path.join(root,'work/web-release-20261105'),{WebSocket,WebSocketServer}=require(path.join(repo,'server/node_modules/ws'));
const upstream='https://nham-practice-web-staging.up.railway.app',seeded=new Set(),log=path.join(__dirname,'staging-ui-http.jsonl');
const save=o=>fs.appendFileSync(log,JSON.stringify({...o,at_vn:new Date().toLocaleString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'})})+'\n');
const id=()=>crypto.randomBytes(16).toString('hex');
const server=http.createServer(async(req,res)=>{try{
 const chunks=[];for await(const c of req)chunks.push(c);const body=Buffer.concat(chunks),headers={'x-nham-client':'1','content-type':req.headers['content-type']||'application/json',origin:upstream};if(req.headers.cookie)headers.cookie=req.headers.cookie;
 if(req.url==='/api/research/events'&&body.length){for(const e of JSON.parse(body).events||[]){if(!seeded.has(e.visitor)){
  seeded.add(e.visitor);const now=Date.now();const seed=await fetch(upstream+'/api/research/events',{method:'POST',headers,body:JSON.stringify({events:[{event:id(),visitor:e.visitor,session:id(),play:id(),type:'first_input',mode:'sprint',occurred:now-86400000,version:'distribution-v1',source:{campaign:'qa-web-release-20261105'},device:'desktop',data:{}}]})});if(!seed.ok)throw new Error('Staging QA seed failed '+seed.status);save({qaPriorDaySeed:true,status:seed.status});
 }} }
 const r=await fetch(upstream+req.url,{method:req.method,headers,body:['GET','HEAD'].includes(req.method)?undefined:body,redirect:'manual',signal:AbortSignal.timeout(20000)});
 const outHeaders={};for(const [k,v]of r.headers)if(!['content-encoding','content-length','transfer-encoding','connection','set-cookie'].includes(k))outHeaders[k]=v;
 const cookies=r.headers.getSetCookie();if(cookies.length)outHeaders['set-cookie']=cookies.map(c=>c.replace(/;\s*Secure/ig,''));
 const out=Buffer.from(await r.arrayBuffer());res.writeHead(r.status,outHeaders);res.end(out);
 if(req.url==='/api/research/return-survey'){const input=JSON.parse(body),output=JSON.parse(out);save({action:input.action,status:r.status,eligible:output.eligible,suppressReason:output.suppressReason,choices:output.choices?.length});}
 if(req.url==='/api/research/events'){for(const e of JSON.parse(body).events||[])if(e.type==='prompt_suppressed')save({event:e.type,reason:e.data?.suppressReason});}
 }catch(e){save({proxyError:e.message});res.writeHead(502);res.end('QA proxy failure');}});
const wss=new WebSocketServer({server});wss.on('connection',client=>{const remote=new WebSocket(upstream.replace('https:','wss:'),{origin:upstream});const queue=[];remote.on('open',()=>queue.splice(0).forEach(v=>remote.send(v)));client.on('message',v=>remote.readyState===1?remote.send(v):queue.push(v));remote.on('message',v=>client.readyState===1&&client.send(v));remote.on('close',()=>client.close());client.on('close',()=>remote.close());remote.on('error',()=>client.close());client.on('error',()=>remote.close());});
server.listen(39267,'127.0.0.1',()=>console.log('QA live staging proxy http://127.0.0.1:39267 — only staging is writable'));

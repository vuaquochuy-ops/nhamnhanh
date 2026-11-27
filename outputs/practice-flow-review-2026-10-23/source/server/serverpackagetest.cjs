/** Verify the actual Docker COPY boundary, not a checkout with every client file present. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),esbuild=require('esbuild');
(async()=>{
 const dockerfile=process.env.TEST_PACKAGE_DOCKERFILE??'Dockerfile',staging=dockerfile==='Dockerfile.staging';
 const root=path.join(__dirname,'..'),docker=fs.readFileSync(path.join(__dirname,dockerfile),'utf8'),copies=[...docker.matchAll(/^COPY (.+) (\.\/[^\n]+)$/gm)].flatMap(m=>m[1].split(' ')).filter(s=>!s.includes('*'));
 const out=await esbuild.build({entryPoints:[path.join(__dirname,'boot.ts'),path.join(__dirname,'index.ts'),path.join(__dirname,'reportWorker.ts'),path.join(__dirname,'analyticsWorker.ts'),path.join(__dirname,'backupWorker.ts')],bundle:true,platform:'node',format:'esm',packages:'external',write:false,outdir:'/unused',metafile:true});
 for(const f of Object.keys(out.metafile.inputs)){
  const abs=path.resolve(f),rel=path.relative(root,abs).split(path.sep).join('/');
  assert(copies.some(c=>rel===c||rel.startsWith(c+'/')),`Server runtime dependency missing from Docker COPY: ${rel}`);
 }
 // Also start from a minimal image-shaped filesystem. No DB/config from the real checkout is copied.
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'nham-package-'));
 try{
  fs.cpSync(__dirname,path.join(tmp,'server'),{recursive:true,filter:s=>!s.includes('node_modules')&&!/\.(sqlite|db)(-|$)/.test(s)});
  fs.cpSync(path.join(root,'src/engine'),path.join(tmp,'src/engine'),{recursive:true});
  for(const f of copies.filter(c=>c.startsWith('src/')&&c!=='src/engine')){const dest=path.join(tmp,f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,f),dest);}
  fs.symlinkSync(fs.realpathSync(path.join(__dirname,'node_modules')),path.join(tmp,'server/node_modules'),'dir');
  const {spawn}=require('node:child_process'),child=spawn(process.execPath,['--import','tsx','boot.ts'],{cwd:path.join(tmp,'server'),env:{...process.env,...(staging?{APP_ENV:'staging'}:{}),DB_PATH:path.join(tmp,staging?'test-staging.sqlite':'test.sqlite'),PORT:process.env.TEST_PACKAGE_PORT??'39161',NODE_ENV:'development'},stdio:['ignore','pipe','pipe']});
  let output='';child.stdout.on('data',d=>output+=d);child.stderr.on('data',d=>output+=d);
  await new Promise((resolve,reject)=>{
   let finished=false,checking=false;const done=(error)=>{if(finished)return;finished=true;clearTimeout(timer);clearInterval(tick);child.kill();child.once('exit',()=>error?reject(error):resolve());};
   const timer=setTimeout(()=>done(Error('Packaged server did not start: '+output.slice(-1500))),10000);
   const tick=setInterval(async()=>{if(checking||finished)return;checking=true;try{const r=await fetch('http://127.0.0.1:'+(process.env.TEST_PACKAGE_PORT??'39161')+'/health');if(r.ok)done();}catch{}finally{checking=false;}},100);
   child.on('exit',code=>{if(!finished){finished=true;clearTimeout(timer);clearInterval(tick);reject(Error('Packaged server exited '+code+': '+output.slice(-1500)));}});
  });
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
 console.log(`PASS ${dockerfile} package: ${Object.keys(out.metafile.inputs).length} runtime dependencies covered by Docker COPY; minimal packaged filesystem starts successfully.`);
})().catch(e=>{console.error(e);process.exitCode=1});

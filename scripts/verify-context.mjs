import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import cp from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'sources/MANIFEST.json'),'utf8'));
const badHashes=[],missingLinks=[],secrets=[],badJSON=[];
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const rules=[/nnr_[a-f0-9]{64}/, /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/gh[pousr]_[A-Za-z0-9]{30,}/,/sk-proj-[A-Za-z0-9_-]{30,}/,/AKIA[0-9A-Z]{16}/];
const walk=(dir,out=[])=>{for(const d of fs.readdirSync(dir,{withFileTypes:true})){if(['.git','game'].includes(d.name)||d.isSymbolicLink())continue;const p=path.join(dir,d.name);if(d.isDirectory())walk(p,out);else out.push(p);}return out;};
const files=walk(root);
for(const f of manifest.files){const p=path.join(root,f.snapshot);if(!fs.existsSync(p)||sha(fs.readFileSync(p))!==f.sha256)badHashes.push(f.snapshot);}
for(const p of files){
 if(/\.(?:md|json|ts|html|txt)$/i.test(p)){
  const text=fs.readFileSync(p,'utf8');if(rules.some(r=>r.test(text)))secrets.push(path.relative(root,p));
  if(p.endsWith('.json'))try{JSON.parse(text);}catch{badJSON.push(path.relative(root,p));}
 }
 if(p.endsWith('.md')&&!p.includes('/sources/')){
  const text=fs.readFileSync(p,'utf8');
  for(const m of text.matchAll(/\]\(([^)]+)\)/g)){
   const href=m[1].replace(/^<|>$/g,'');if(/^(?:[a-z][a-z0-9+.-]*:|#)/i.test(href))continue;
   const target=decodeURIComponent(href.split('#')[0]);if(target&&!fs.existsSync(path.resolve(path.dirname(p),target)))missingLinks.push({file:path.relative(root,p),target});
  }
 }
}
const review=path.join(root,'sources/practice-approved/ui/nham-free-practice-shared-flow.html');
const html=fs.readFileSync(review,'utf8');
const match=html.match(/(?:const|let) rows\s*=\s*(\[[\s\S]*?\]);let device/);
const missingImages=[];let uiStates=null;
if(match){const rows=JSON.parse(match[1]);uiStates=rows.length;for(const row of rows){const img=path.join(path.dirname(review),'nham-free-practice-renders',row.device+'-'+row.key.replaceAll('/','-')+'.png');if(!fs.existsSync(img))missingImages.push(path.relative(root,img));}}
const git=(args)=>cp.execFileSync('git',['-C',path.join(root,'game'),...args],{encoding:'utf8'}).trim();
const result={verifiedAt:new Date().toISOString(),scope:'Hub integrity and references; no application suites or live infrastructure checks run.',snapshotFiles:manifest.files.length,inventoryFiles:JSON.parse(fs.readFileSync(path.join(root,'docs/sources/file-inventory.json'),'utf8')).files.length,threads:JSON.parse(fs.readFileSync(path.join(root,'docs/sources/threads.json'),'utf8')).threads.length,snapshotHashErrors:badHashes,authoredMarkdownLinkErrors:missingLinks,detectedSecretPatterns:secrets,jsonParseErrors:badJSON,uiStates,missingUIImages:missingImages,code:{head:git(['rev-parse','HEAD']),workingTree:git(['status','--porcelain']),staging:git(['rev-parse','origin/codex/practice-staging-20261022']),native:git(['rev-parse','origin/codex/native-parity'])}};
console.log(JSON.stringify(result,null,2));
if(badHashes.length||missingLinks.length||secrets.length||badJSON.length||missingImages.length||uiStates===null)process.exitCode=1;

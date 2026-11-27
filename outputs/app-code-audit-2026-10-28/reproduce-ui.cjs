const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const repo=path.resolve(__dirname,'../../work/app-code-audit-20261028');
const ts=require(path.join(repo,'node_modules/typescript')),esbuild=require(path.join(repo,'server/node_modules/esbuild'));
const results=[];
const text=fs.readFileSync(path.join(repo,'src/native/NativeHomeScreen.tsx'),'utf8');
const tree=ts.createSourceFile('home.tsx',text,99,true,4);let hook;
tree.forEachChild(n=>{if(ts.isFunctionDeclaration(n)&&n.name?.text==='usePracticeSuggestion')hook=n.getText(tree)});
function host(){
 let cursor=0,pending=[],slots=[],value;const calls=[];
 const c={Date,console,api:()=>new Promise(resolve=>calls.push(resolve)),useState(initial){const i=cursor++;if(!(i in slots))slots[i]=typeof initial==='function'?initial():initial;return [slots[i],v=>slots[i]=typeof v==='function'?v(slots[i]):v]},useEffect(fn,deps){const i=cursor++;if(!slots[i]||deps.some((v,j)=>v!==slots[i].deps[j])){slots[i]?.cleanup?.();slots[i]={deps};pending.push(()=>slots[i].cleanup=fn())}}};
 vm.createContext(c);vm.runInContext(ts.transpileModule("const suggestionCache={owner:'',at:0,value:undefined};"+hook+';globalThis.test=usePracticeSuggestion;', {compilerOptions:{target:99,module:1}}).outputText,c);
 return {calls,render(owner,ready){cursor=0;value=c.test(true,owner,ready);while(pending.length)pending.shift()();return value}};
}
(async()=>{
 const h=host();h.render('account-A',true);h.calls[0]({libraryHome:{directions:[{id:'M4',skill:'Nhân với 11'}]}});await Promise.resolve();await Promise.resolve();
 assert.equal(h.render('account-A',true),'Nhân với 11');
 const changed=h.render('account-B',false),after=h.render('account-B',false);
 assert.equal(changed,'Nhân với 11');assert.equal(after,'Nhân với 11');
 results.push({finding:'home suggestion survives owner change while session not ready',actualAfterOwnerChange:after,expected:'hidden or loading for new owner'});
 const b=await esbuild.build({stdin:{contents:"export {t,setTranslationLanguage} from './src/i18n/core';export {practiceText} from './src/training/localized/text';",resolveDir:repo,loader:'ts'},bundle:true,write:false,platform:'node',format:'cjs'});
 const box={module:{exports:{}},console};vm.runInNewContext(b.outputFiles[0].text,box);const copy=box.module.exports;copy.setTranslationLanguage('en');
 const line=copy.t('Gợi ý cho bạn: {0}',{'0':'Nhân với 11'});assert(line.includes('Nhân với 11'));
 results.push({finding:'English Home suggestion retains untranslated course title',actual:line,expectedCourseTitle:copy.practiceText('Nhân với 11','en')});
 // Run the exact preparation expressions rather than duplicating their logic.
 const player=fs.readFileSync(path.join(repo,'src/training/library/App.jsx'),'utf8');
 const c={s:{phase:'exam',hasSession:true,completion:{M4:{learn:true}},view:'prep'},id:'M4',pick:null};vm.createContext(c);
 const recommended=player.match(/const done=s\.completion\[id\][^;]+;/)[0];
 const chosen=player.match(/const chosen=[^;]+;/)[0];
 vm.runInContext(recommended+chosen+";globalThis.selection=chosen;globalThis.resume=s.hasSession&&(pick===null||pick===s.phase);",c);
 assert.equal(c.selection,'practice');assert.equal(c.resume,true);
 results.push({finding:'prep selected radio and primary continue action disagree for resumed exam',selectedRadio:c.selection,continuedPhase:c.s.phase,expected:'selected radio matches the session continued by the CTA'});
 fs.writeFileSync(path.join(__dirname,'ui-reproductions.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});

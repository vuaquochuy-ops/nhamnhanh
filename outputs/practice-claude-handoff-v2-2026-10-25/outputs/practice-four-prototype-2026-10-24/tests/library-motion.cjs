const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),test=require('node:test');
const ts=require(path.resolve(__dirname,'../../../work/tower-practice-staging/node_modules/typescript')),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const orig=require.extensions['.js'];for(const ext of ['.js','.jsx'])require.extensions[ext]=(mod,file)=>{if(!file.includes('/src/library/'))return orig(mod,file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file)};
const data=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../public/learning-library.json'))),E=require('../src/library/engine.js'),M=require('../src/library/motion.js'),{CoursePlayer}=require('../src/library/App.jsx');
const source=fs.readFileSync(path.resolve(__dirname,'../src/library/motion.js'),'utf8');
const player=s=>renderToStaticMarkup(React.createElement(CoursePlayer,{data,id:s.courseId,startingState:s,persist:false,onBack(){},notes:{},setNotes(){}}));

test('motion layer is visual only: no dispatch, no expected answer, no timer or completion writes',()=>{
 for(const banned of [/\bsend\(/,/dispatch\(/,/task\??\.value/,/\.answer\b/,/question\(/,/completion/,/setTimeout/,/localStorage/])assert.ok(!banned.test(source),'motion.js must not use '+banned);
 assert.match(source,/s\.values\[key\]/,'flying numbers come from accepted values');
});
test('a replaced CTA ignores taps until armed, then runs the original action once',()=>{
 const realNow=performance.now.bind(performance);let now=1000,guard=null,calls=0;performance.now=()=>now;
 try{
  function Probe({k}){guard=M.useArmedAction(k);return null}
  renderToStaticMarkup(React.createElement(Probe,{k:'learn:0:solved'}));
  const click=guard(()=>calls++);click({preventDefault(){}});assert.equal(calls,0);
  now+=M.MOTION.arm+1;click({preventDefault(){}});assert.equal(calls,1);
 }finally{performance.now=realNow}
});
test('exam feedback pop sits in the timer track with game colours and labels; practice has none',()=>{
 for(const [answer,kind,cls] of [[null,'qualified','is-good'],[1,'wrong','is-bad']]){
  let s=E.reduce(data,E.initial('M3'),{type:'START',phase:'exam'});s=E.reduce(data,s,{type:'BEGIN'});
  s=E.reduce(data,s,{type:'SUBMIT',answer:answer??E.question(data,s).answer,elapsed:100});
  assert.equal(s.result.kind,kind);
  const h=player(s),pop=h.match(/<div class="timer-track"><span class="lib-exam-pop ([^"]+)"[^>]*>([^<]+)<\/span>/);
  assert.ok(pop,'pop is the first child of the timer track');assert.equal(pop[1],cls);
 }
 const learn=E.reduce(data,E.initial('M3'),{type:'START',phase:'learn'});assert.ok(!player(learn).includes('lib-exam-pop'));
});
test('player source keeps the input guards: no duplicate wrong submit, keypad taps never steal Enter focus',()=>{
 const app=fs.readFileSync(path.resolve(__dirname,'../src/library/App.jsx'),'utf8');
 assert.match(app,/const submit=\(\)=>\{if\(canType&&s\.input&&!s\.error\)/);
 assert.match(app,/onMouseDown=\{e=>e\.preventDefault\(\)\}/);
 for(const action of ['EXAM_NEXT','BEGIN'])assert.match(app,new RegExp("guard\\(\\(\\)=>send\\(\\{type:'"+action+"'"),action+' is armed');
 // Huy 26/10: finished questions advance by themselves (no "Câu tiếp theo" button); the timer is cleared on change.
 assert.match(app,/setTimeout\(\(\)=>send\(\{type:'NEXT'\}\),ADVANCE_MS\.solved\)/);assert.match(app,/return\(\)=>clearTimeout\(timer\)/);
 assert.ok(!/type:'NEXT'\}\)\)\}>/.test(app),'no manual next button for a solved question');
 assert.match(app,/CHOOSE_MULTIPLE/,'v2 product choices are kept');
});
test('motion source marks product choices as a fly source and cancels overlays on hide/unmount',()=>{
 assert.match(source,/lib-multiple-choices button/);assert.match(source,/visibilitychange/);assert.match(source,/useEffect\(\(\)=>cancel,\[\]\)/);
});
test('voice pop: praise on a correct step, DỐT → THẾ MÀ VẪN SAI → KÉM → NGU on repeated misses; exam keeps NGU! HẾT GIỜ',()=>{
 const V=require('../src/library/feedback-voice.js');
 assert.deepEqual([1,2,3,4,9].map(V.wrongText),['DỐT!','THẾ MÀ VẪN SAI','KÉM!','NGU!','NGU!']);
 for(const x of ['Cũng được đấy','Giỏi!','Ok quá nhờ'])assert.ok(V.PRAISE.includes(x));
 assert.equal(V.examText('timeout',0,3),'NGU! HẾT GIỜ');assert.equal(V.examText('wrong',2,0),'THẾ MÀ VẪN SAI');assert.equal(V.pick(V.PRAISE,7),V.pick(V.PRAISE,7));
});
test('play screen uses the game geometry: NumPad labels/key formula, answer slots, auto-check only for one exact answer',()=>{
 const app=fs.readFileSync(path.resolve(__dirname,'../src/library/App.jsx'),'utf8');
 assert.match(app,/Math\.max\(44,Math\.min\(64,Math\.floor\(\(landscape\?v\.h-160:v\.h-340\)\/4\)\)\)/);
 assert.match(app,/compact&&free<195\?38:compact\?48:64/);
 assert.match(app,/k==='clear'\?'Xoá':k==='del'\?'⌫':k/);
 assert.match(app,/!\['select','multiple'\]\.includes\(t\.role\)/,'free multiples keep an explicit check');
 const s=E.reduce(data,E.initial('M3'),{type:'START',phase:'learn'}),h=player(s);
 assert.ok(h.includes('class="lp-slot"'));assert.ok(!h.includes('>Kiểm tra<'),'exact steps are auto-checked');assert.ok(!h.includes('overflow'));assert.ok(h.includes('class="lp-fit"'));
});
test('fitting order: component density first, collapse finished work next, uniform scale last',()=>{
 const app=fs.readFileSync(path.resolve(__dirname,'../src/library/App.jsx'),'utf8'),css=fs.readFileSync(path.resolve(__dirname,'../src/library/styles.css'),'utf8');
 assert.match(app,/for\(;level<DENSITY_LEVELS;level\+\+\)\{nodes\.forEach\(n=>n\.dataset\.density=String\(level\)\);if\(fits\(\)\)break\}/);
 // The box is sized for the tallest step still ahead and locked for the question (no shrinking step after step).
 assert.match(app,/const ahead=useMemo/);assert.match(app,/locked\.current=\{key:stableKey,h:o\.clientHeight,w:o\.clientWidth/);
 assert.ok(app.indexOf('dataset.density')<app.indexOf('scale(${k})'),'scale only after density levels');
 assert.match(css,/\[data-density="3"\] \.chain-stage-done \.chain-history\{display:none\}/,'collapse happens only at level 3');
 assert.ok(!/data-density="1"[^{]*\{[^}]*display:none/.test(css.split('[data-density="3"]')[0].replace(/:is\(\[data-density="1"\],\[data-density="2"\],\[data-density="3"\]\)[^{]*\{[^}]*\}/g,'')),'level 1 never hides content');
});
test('C1 asks how many dots fill ten and shows the blank as … (no box)',()=>{
 const s=E.reduce(data,E.initial('C1'),{type:'START',phase:'learn'}),h=player(s);
 assert.ok(h.includes('Lấy mấy chấm vàng để làm đầy 10?'));assert.ok(!/class="lp-question">[^<]*□/.test(h));assert.match(h,/class="lp-question">[^<]*…/);
});
test('test screen shows the race to the pass mark (target 18 for normal tests, the set size for small domains)',()=>{
 let s=E.reduce(data,E.initial('M3'),{type:'START',phase:'exam'});s=E.reduce(data,s,{type:'BEGIN'});let h=player(s);
 assert.match(h,/class="lp-race"/);assert.match(h,/<b>0<\/b>\/18 câu đạt/);assert.match(h,/>ĐẠT</);assert.ok(!h.includes('lp-dot'),'old dots removed');
 s=E.reduce(data,s,{type:'SUBMIT',answer:E.question(data,s).answer,elapsed:100});h=player(s);assert.match(h,/<b>1<\/b>\/18/);
 const small=data.courses.find(c=>c.assessment.pending);let p=E.reduce(data,E.initial(small.id),{type:'START',phase:'exam'});p=E.reduce(data,p,{type:'BEGIN'});
 assert.match(player(p),new RegExp('<b>0</b>/'+small.assessment.count+' câu<'));assert.ok(!player(p).includes('>ĐẠT<'),'no pass podium where minQualified is still null');
});
test('practice summary shows a badge by clean answers; the race runner speeds up with a streak',()=>{
 const course=data.courses.find(c=>c.id==='M3');const base={...E.reduce(data,E.initial('M3'),{type:'START',phase:'practice'}),view:'practiceDone',hasSession:false};
 const rows=(clean,total)=>Array.from({length:total},(_,i)=>({index:i,level:1,mistakes:i<clean?0:1,helps:0,question:course.questions[0]}));
 for(const [clean,total,name] of [[8,8,'Thần đồng'],[6,8,'Học sinh cấp 3'],[4,8,'Học sinh cấp 2'],[2,8,'NGU']]){const h=player({...base,rows:rows(clean,total)});assert.match(h,/class="lp-badge is-/);assert.ok(h.includes('>'+name+'<'),name);assert.ok(h.includes('<b>'+clean+'</b>/'+total+' câu tự làm sạch'))}
 assert.ok(!player({...base,view:'learnDone'}).includes('lp-badge'),'no badge after the worked example');
 let s=E.reduce(data,E.initial('M3'),{type:'START',phase:'exam'});for(let i=0;i<4;i++){s=E.reduce(data,s,{type:'BEGIN'});s=E.reduce(data,s,{type:'SUBMIT',answer:E.question(data,s).answer,elapsed:100});if(i<3)s=E.reduce(data,s,{type:'EXAM_NEXT'})}
 const h=player(s);assert.match(h,/class="lp-race is-fast-2"/);assert.ok(h.includes('×4'));
});
test('mastery journey counts passed tests over forms with a pass mark and points to the next unmastered form',()=>{
 const {libraryMastery,LibraryApp}=require('../src/library/App.jsx');const store={};global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
 try{
  const save=(id,done)=>store['nham-library-review-v1:'+id]=JSON.stringify({...E.initial(id),completion:{[id]:done}});
  save('M3',{learn:true,practice:true,exam:true});save('C1',{learn:true,practice:true,exam:true});save('D7',{learn:true,practice:true});
  const pending=data.courses.filter(c=>c.assessment.pending);save(pending[0].id,{learn:true,practice:true,exam:true});
  const m=libraryMastery(data);assert.equal(m.total,data.courses.length-pending.length);assert.equal(m.mastered,2,'small-domain completion never counts as mastered');assert.equal(m.practiced,1);assert.equal(m.pending,pending.length);assert.equal(m.next.id,'D7');
  assert.notEqual(libraryMastery(data,{id:'D7',completion:{learn:true,practice:true}}).next.id,'D7','next form is never the one just finished');
  const h=renderToStaticMarkup(React.createElement(LibraryApp,{data}));assert.match(h,/HÀNH TRÌNH MASTER/);assert.match(h,/<b>2<\/b>\/71 dạng|<b>2<\/b>\/\d+ dạng/);assert.ok(h.includes('Chưa master'));assert.match(h,/lp-card-medal is-mastered/);
 }finally{delete global.localStorage}
});
test('every course still renders its learn and exam entry with the motion layer mounted',()=>{
 for(const c of data.courses){
  for(const phase of ['learn','exam']){const s=E.reduce(data,E.initial(c.id),{type:'START',phase});assert.ok(player(s).includes('gm-dock'),c.id+' '+phase)}
 }
});
test('practice home: six directions with mode tags (a form may carry two) and the mastery board',()=>{
 const {LibraryApp,HOME_SUGGESTIONS,HOME_MODES}=require('../src/library/App.jsx');const store={};global.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
 store['nham-library-review-v1:C8']=JSON.stringify({completion:{C8:{learn:true,practice:true,exam:true}}});
 try{
  assert.equal(HOME_SUGGESTIONS.length,6);assert.ok(HOME_SUGGESTIONS.some(x=>x.modes.length===2));assert.equal(HOME_SUGGESTIONS.filter(x=>x.top).length,1);
  for(const x of HOME_SUGGESTIONS){const c=data.courses.find(c=>c.id===x.id);assert.ok(c,x.id);assert.ok(x.modes.every(m=>HOME_MODES[m]))}
  global.location={hash:'',search:'?view=home'};const h=renderToStaticMarkup(React.createElement(LibraryApp,{data}));
  assert.equal((h.match(/class="lp-home-card/g)||[]).length,6);assert.ok(!h.includes('course-card'),'home is not the catalog');
  assert.match(h,/HÀNH TRÌNH MASTER/);assert.match(h,/<b>1<\/b>\/71 dạng/);assert.ok(h.includes('🏅 Đã master'),'mastered suggestion shows its medal');
  for(const m of Object.values(HOME_MODES))assert.ok(h.includes('>'+m+'<'),m);assert.ok(!/Tổng hợp/.test(h),'no per-mode goal tabs');
  global.location={hash:'',search:''};assert.ok(renderToStaticMarkup(React.createElement(LibraryApp,{data})).includes('course-card'),'plain library.html stays the catalog');
 }finally{delete global.location;delete global.localStorage}
});
test('passing the test mounts the fireworks/fanfare celebration with a sound toggle; a fail or small domain does not',()=>{
 const run=(id,correct)=>{let s=E.reduce(data,E.initial(id),{type:'START',phase:'exam'});for(let n=0;n<200&&s.view!=='result';n++){if(!s.active&&!s.result)s=E.reduce(data,s,{type:'BEGIN'});else if(s.result)s=E.reduce(data,s,{type:'EXAM_NEXT'});else s=E.reduce(data,s,{type:'SUBMIT',answer:E.question(data,s).answer+(correct?0:1),elapsed:100})}return player(s)};
 const pass=run('M3',true);assert.match(pass,/lp-result is-pass/);assert.ok(pass.includes('lp-celebrate'));assert.ok(pass.includes('lp-sound-toggle'));
 const fail=run('M3',false);assert.match(fail,/lp-result is-fail/);assert.ok(!fail.includes('lp-celebrate')&&!fail.includes('lp-sound-toggle'));
 const small=run('S1',true);assert.match(small,/lp-result is-done/);assert.ok(!small.includes('lp-sound-toggle'));
 const src=fs.readFileSync(path.resolve(__dirname,'../src/library/celebrate.jsx'),'utf8');for(const banned of [/dispatch\(/,/\bsend\(/,/completion/,/\.answer\b/])assert.ok(!banned.test(src),'celebration must stay visual/sound only: '+banned);
});

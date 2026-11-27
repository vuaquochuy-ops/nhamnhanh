/** Kiểm kê copy và chặn thiếu bản dịch; chỉ đọc source, không sửa engine/giao thức. */
const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.join(__dirname,'..'),accent=/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const ascii=new Set(['NGU','VÃI','NGU!','VÃI!','3 tim','tim ·','tim','Xong','Sai','SAI!','sai','{0} sai','Ba','Hai']);
const files=[],keys=new Map(),boundaries=[];
// This adapter translates composed practice copy before forwarding it to native Text.
const nativeTextAdapters=new Set(['src/training/localized/ui.tsx']);
function walk(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,item.name);if(item.isDirectory()){if(item.name!=='i18n')walk(file);}else if(/\.tsx?$/.test(file))files.push(file);}}
walk(path.join(root,'src'));files.push(path.join(root,'App.tsx'),path.join(root,'src/i18n/LanguageSettings.tsx'));
for(const name of ['accounts','recovery','passwordReset','manualRecovery','contacts','runStorage','verifyRun','deleteAccount','index'])files.push(path.join(root,'server',name+'.ts'));
const norm=s=>s.replace(/\s+/g,' ').trim();
function add(s,file){
 s=norm(s);if(/^(UPDATE|SELECT|INSERT|DELETE) /.test(s))return;
 if(file==='src/engine/towerContent.ts'||file==='src/engine/skills.ts'&&!s.includes('{'))return;
 if(s&&(accent.test(s)||ascii.has(s))&&!s.includes('<html')&&s.length<1600){const rows=keys.get(s)??[];if(!rows.includes(file))rows.push(file);keys.set(s,rows);}
}
for(const file of files){if(!fs.existsSync(file))continue;const source=fs.readFileSync(file,'utf8'),sf=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,file.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS),relative=path.relative(root,file);
 function visit(n){
  if(ts.isTemplateExpression(n))add(n.head.text+n.templateSpans.map((part,i)=>`{${i}}`+part.literal.text).join(''),relative);
  if(ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n)||ts.isJsxText(n))add(n.text,relative);
  if(ts.isBinaryExpression(n)&&n.operatorToken.kind===ts.SyntaxKind.PlusToken&&!(ts.isBinaryExpression(n.parent)&&n.parent.operatorToken.kind===ts.SyntaxKind.PlusToken)){
   let index=0;function parts(v){if(ts.isBinaryExpression(v)&&v.operatorToken.kind===ts.SyntaxKind.PlusToken)return parts(v.left)+parts(v.right);if(ts.isStringLiteral(v)||ts.isNoSubstitutionTemplateLiteral(v))return v.text;return `{${index++}}`;}
   add(parts(n),relative);
  }
  if(relative.endsWith('.tsx')&&!nativeTextAdapters.has(relative)&&!relative.startsWith('server/')&&ts.isImportDeclaration(n)&&ts.isStringLiteral(n.moduleSpecifier)&&n.moduleSpecifier.text==='react-native'&&n.importClause?.namedBindings&&ts.isNamedImports(n.importClause.namedBindings)&&!n.importClause.isTypeOnly){
   for(const e of n.importClause.namedBindings.elements)if(!e.isTypeOnly&&(e.propertyName?.text??e.name.text)==='Text')boundaries.push(relative);
  }
  ts.forEachChild(n,visit);
 }visit(sf);
}
if(process.argv.includes('--inventory')){const file=process.argv[process.argv.indexOf('--inventory')+1];fs.writeFileSync(file,JSON.stringify(Object.fromEntries([...keys].sort((a,b)=>a[0].localeCompare(b[0]))),null,2)+'\n');}
if(process.argv.includes('--check')){
 const en=require('../src/i18n/en.json'),missing=[...keys].filter(([key])=>!en[key]);console.log(`${keys.size} copy keys; ${missing.length} untranslated`);
 for(const[key,files]of missing.slice(0,100))console.log(JSON.stringify(key),files[0]);
 for(const file of boundaries)console.log('Text chưa qua biên ngôn ngữ:',file);
 if(missing.length||boundaries.length)process.exitCode=1;
}
module.exports={keys};

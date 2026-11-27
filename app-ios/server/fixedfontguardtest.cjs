const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),allowed=new Set(['src/i18n/ui.tsx','src/training/localized/ui.tsx']);
function violations(name,text){
 const file=ts.createSourceFile(name,text,ts.ScriptTarget.Latest,true,name.endsWith('x')?ts.ScriptKind.TSX:ts.ScriptKind.TS),bad=[];
 function visit(n){
  if(ts.isImportDeclaration(n)&&n.moduleSpecifier.text==='react-native'){
   const bindings=n.importClause?.namedBindings;
   if(bindings&&ts.isNamedImports(bindings))for(const i of bindings.elements){
    if(['Text','TextInput'].includes((i.propertyName??i.name).text)&&!i.isTypeOnly&&!n.importClause.isTypeOnly&&!allowed.has(name))bad.push('raw text import');
   }
   if(bindings&&ts.isNamespaceImport(bindings))bad.push('namespace react-native import');
  }
  if(ts.isJsxAttribute(n)&&['allowFontScaling','maxFontSizeMultiplier'].includes(n.name.text)){
   const value=n.initializer?.expression?.getText(file);
   if(n.name.text==='allowFontScaling'&&value!=='false')bad.push('scaling enabled');
   if(n.name.text==='maxFontSizeMultiplier'&&value!=='1')bad.push('scaling cap lifted');
  }
  if(ts.isPropertyAccessExpression(n)&&['Text','TextInput'].includes(n.name.text)&&n.expression.getText(file)==='Animated')bad.push('raw Animated.Text');
  if(ts.isPropertyAssignment(n)&&n.name.getText(file)==='allowFontScaling'&&n.initializer.kind!==ts.SyntaxKind.FalseKeyword)bad.push('scaling object');
  ts.forEachChild(n,visit);
 }
 visit(file);return bad;
}
function* files(dir){for(const f of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,f.name);if(f.isDirectory())yield*files(p);else if(/\.[jt]sx?$/.test(f.name))yield p;}}
let count=0;for(const f of [...files(path.join(root,'src')),...files(path.join(root,'dev'))]){count++;const rel=path.relative(root,f);assert.deepEqual(violations(rel,fs.readFileSync(f,'utf8')),[],rel);}
for(const code of ["import {Text as Escaped} from 'react-native'", "import {TextInput} from 'react-native'", "import * as RN from 'react-native'",'<Text allowFontScaling/>','<Text allowFontScaling={true}/>','<Text maxFontSizeMultiplier={2}/>','<Animated.Text/>','const p={allowFontScaling:true}'])assert(violations('src/escape.tsx',code).length,code);
assert.equal(violations('src/safe.tsx',"import {type Text} from 'react-native'").length,0);
console.log(`PASS fixed-font static guard: ${count} source files, aliases/namespace/Animated/prop bypass mutations rejected`);

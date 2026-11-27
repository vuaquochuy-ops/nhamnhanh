import assert from 'node:assert/strict';
const base=(process.env.TEST_SERVER_URL??'ws://127.0.0.1:39159').replace(/^ws/,'http')+'/api/';
function client(){let cookie='';return async(path:string,data?:unknown)=>{const response=await fetch(base+path,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Nham-Client':'1',...(cookie?{Cookie:cookie}:{})},body:data===undefined?undefined:JSON.stringify(data)});const set=response.headers.get('set-cookie');if(set)cookie=set.split(';')[0];return{status:response.status,data:await response.json() as any};};}
async function main(){
 const a=client(),b=client(),guest=client(),fresh=client(),suffix=Date.now().toString(36),password='local-test-password-123';
 const first=await a('register',{username:'lang_a_'+suffix,name:'Người thử',password,email:'lang-a-'+suffix+'@example.com'});assert.equal(first.status,200);assert.equal(first.data.language,'vi');const owner=first.data.user.id;
 const second=await b('register',{username:'lang_b_'+suffix,name:'Other',password,email:'lang-b-'+suffix+'@example.com',language:'en'});assert.equal(second.status,200);assert.equal(second.data.language,'en','Registration preserves an explicit guest choice');
 assert.equal((await guest('account-language',{language:'en',account:owner})).status,401);
 assert.equal((await a('account-language',{language:'en',account:second.data.user.id})).status,409,'A stale session cannot change the new account');
 for(const invalid of ['fr','EN','',null,{},['en']])assert.equal((await a('account-language',{language:invalid,account:owner})).status,400);
 assert.equal((await a('account-language',{language:'en',account:owner})).status,200);assert.equal((await a('me')).data.language,'en');assert.equal((await b('me')).data.language,'en','Accounts are isolated');
 const restored=await fresh('login',{username:'lang_a_'+suffix,password});assert.equal(restored.data.language,'en','Choice restores on another session/device');
 assert.equal((await fresh('account-language',{language:'auto',account:owner})).status,200);assert.equal((await a('me')).data.language,'vi','Legacy auto writes normalize to Vietnamese');
 assert.equal((await fresh('account-language',{language:'vi',account:owner})).data.language,'vi');
 assert.deepEqual((await a('me')).data.records,first.data.records,'Preference does not modify records');
 assert.equal((await a('delete-account',{password,confirmation:'XOA TAI KHOAN'})).status,200,'Preference row must not prevent deletion');
 assert.equal((await a('me')).data.user,null);assert.equal((await b('me')).data.language,'en');
 console.log('PASS: language preference auth/validation/session binding/default/isolation/cross-device restore/reset/deletion, with existing records unchanged.');
}
main().catch(e=>{console.error(e);process.exit(1);});

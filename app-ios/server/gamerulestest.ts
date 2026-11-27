import assert from 'node:assert/strict';
import {gameRules,WEB_RULES} from '../src/engine/gameRules';
import {PENALTY,MODES} from '../src/engine/modes';
import {emptyMastery,tierConfig} from '../src/engine/sprintMastery';
import {t,setTranslationLanguage} from '../src/i18n/core';
for(const mode of ['sprint','blitz','zen'] as const){
 assert.deepEqual(gameRules(mode),WEB_RULES[mode],'web rules unchanged');
 for(const [,head,body]of gameRules(mode,true,emptyMastery())){
  assert.notEqual(t(head,undefined,'en'),head,head);assert.notEqual(t(body,undefined,'en'),body,body);
 }
}
assert.deepEqual(gameRules('blitz',true),WEB_RULES.blitz);
assert(gameRules('sprint',true)[0][2].includes(String(MODES.sprint.target)));
assert(gameRules('sprint',true).some(l=>l[2].includes(String(PENALTY.sprintWrongMs/1000))));
for(let tier=1;tier<=5;tier++)assert(gameRules('sprint',true,{...emptyMastery(),tier}).at(-1)![2].includes(String(tierConfig(tier).seconds)));
assert(gameRules('zen',true).every(l=>!l[2].includes('thành tích cũ')));
setTranslationLanguage('en');
for(const mode of ['sprint','blitz','zen'] as const)for(const [,head,body]of gameRules(mode,true,emptyMastery()))assert(!/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(t(body)),head+' native English');
setTranslationLanguage('vi');
console.log('PASS native Home/first-run rules source, engine penalties/tier targets, t4 copy, VI/EN, web legacy rows retained');

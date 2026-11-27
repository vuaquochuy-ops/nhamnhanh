import {writeFileSync} from 'node:fs';
import {config} from './hocHanh/config';
import {pool} from '../src/hocHanh/pools';
import {buildQuestions} from '../src/hocHanh/attempt';
const sizes=[];
for(const n of config.nac){const start=performance.now(),p=pool(n.id);sizes.push({nacId:n.id,name:n.name,poolSize:p.length,N:Math.max(8,Math.min(20,p.length)),poolEstimate:n.poolEstimate});console.log(n.id,p.length,Math.round(performance.now()-start)+'ms');}
for(const level of config.levels)for(let seed=0;seed<10;seed++){
 const qs=buildQuestions(level,seed);if(qs.some((q,i)=>i>0&&q.factKey===qs[i-1].factKey))throw Error('adjacent '+level.no);
}
writeFileSync(new URL('./hocHanh/pool-sizes.json',import.meta.url),JSON.stringify({configVersion:config.version,nacCount:sizes.length,sizes},null,2)+'\n');
console.log('346 levels × 10 seeds passed');

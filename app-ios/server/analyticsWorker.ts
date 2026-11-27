import {exportAnalytics} from './analyticsExport';
import {createReadStream,createWriteStream} from 'node:fs';
import {createGzip} from 'node:zlib';
import {pipeline} from 'node:stream/promises';
try{
 const file=process.env.ANALYTICS_OUTPUT!;
 const manifest=exportAnalytics(process.env.ANALYTICS_SOURCE!,file);
 await pipeline(createReadStream(file),createGzip(),createWriteStream(file+'.gz',{mode:0o600}));
 process.send?.({ok:true,manifest},()=>process.exit(0));
}catch{process.send?.({ok:false},()=>process.exit(1));}

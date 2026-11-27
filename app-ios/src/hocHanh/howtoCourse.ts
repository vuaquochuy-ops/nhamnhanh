import library from './learn-items.json';
import drafts from './howto-new.json';
import type {Nac} from './types';
/** Chọn bài "Xem cách làm" cho một nấc (tách khỏi màn hình để test bản dịch đọc được). */
const selection:Record<string,string>={'M5.1':'M5-5','M5.2':'M5-25','P1.1':'P1-10','P1.2':'P1-50','P2.1':'P2-25','P2.2':'P2-20','P2.3':'P2-75','P4.1':'P4-5','P4.2':'P4-15','P6.1':'P6-up','P6.2':'P6-down','C12.1':'C12-add','C12.2':'C12-chain','S2':'ROOT6-12','S4.1':'SQ13-19','S4.2':'SQ20-29','S6.1':'ROOT13-19','S6.2':'ROOT20-25','S7.1':'SQ30-39','S7.2':'SQ40-50','S8.1':'ROOT26-35','S8.2':'ROOT36-50','S9.1':'S9-square','S9.2':'S9-root','X2.1':'X2-add','X2.2':'X2-sub','X5.1':'X5-add','X5.2':'X5-sub','X5a':'X5a-add','X6':'X6-sub','X8.1':'X8-square-root','X8.2':'X8-root-square','T1.1':'T1-times25-root','T1.2':'T1-square-product'};
export function howtoCourse(nac:Nac):any{
 const draft=drafts.find(x=>x.nac===nac.id);if(draft)return {id:'HH-'+nac.id,group:'procedure',idea:draft.intro,questions:[draft],learnIndex:0,practiceIndices:[0],examIndices:[0]};
 return library.courses.find(c=>c.id===(selection[nac.id]??nac.parent))??library.courses.find(c=>c.sourceIds.includes(nac.parent));
}

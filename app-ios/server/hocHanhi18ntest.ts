// Học Hành đủ chữ ở mọi ngôn ngữ đã đăng ký (không phải tiếng Việt): dữ liệu màn, câu hỏi sinh ra,
// "Xem cách làm", giấy khen và các câu có chỗ trống. Thêm ngôn ngữ mới thì test này tự kiểm luôn.
import assert from 'node:assert/strict';
import {config} from './hocHanh/config';
import {buildQuestions} from '../src/hocHanh/attempt';
import {t} from '../src/i18n/core';
import {hocHanhContent} from '../src/i18n/content';
import {hocHanhText,TITLE_ID,STAGE_ID,GRADE_VI} from '../src/hocHanh/i18n';
import {howtoCourse} from '../src/hocHanh/howtoCourse';
import {awardFor} from '../src/hocHanh/awards';
import type {Config,Progress} from '../src/hocHanh/types';
import type {Language as Locale} from '../src/i18n/core';

const cfg=config as unknown as Config;
const VI=/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]|\b(của|hoặc|giờ|phút|giảm|tăng|Dư|nấc|màn|câu|Lớp)\b/i;
const vietnamese=(s:string)=>VI.test(s.replace(/Nhẩm Nhanh/g,''));
const locales=Object.keys(hocHanhContent) as Locale[];
assert.ok(locales.length>0,'Chưa đăng ký ngôn ngữ nội dung nào');
// Các câu có chỗ trống được dùng trong màn Học Hành (giá trị mẫu là số hoặc chữ đã dịch).
const TEMPLATES:[string,Record<string,string|number>][]=[
 ['Còn {0} màn nữa là nhận {1}',{0:3,1:'X'}],['{0} · Bạn đang ở đây',{0:'X'}],['{0} màn · {1} bài kiểm tra',{0:14,1:2}],['Đã nhận · {0}',{0:'X'}],
 ['Đạt hết {0} màn {1}',{0:14,1:'X'}],['{0} · {1} màn',{0:'X',1:14}],['Chơi màn {0}',{0:3}],['Chơi lại màn {0}',{0:3}],['Màn {0} · {1}',{0:3,1:'X'}],
 ['Màn {0} · {1} · {2}',{0:3,1:'X',2:'Y'}],['Màn {0}',{0:3}],['Màn {0} · Xem lại',{0:3}],['{0} câu · {1} mỗi câu',{0:20,1:'3s'}],
 ['{0} câu · {1} mỗi câu · cao nhất {2}',{0:20,1:'3s',2:'9,5'}],['Theo câu',{}],['Đủ cả {0} câu được tính!',{0:20}],['Lên 10 cần cả {0} câu được tính: {1}.',{0:20,1:'X'}],
 ['làm nhanh hơn ở {0} câu chậm',{0:2}],['làm đúng {0} câu sai',{0:2}],['và',{}],['Cần thêm {0} câu nữa là đạt.',{0:2}],['Xem cả {0} câu',{0:20}],
];
const progress:Progress={unlocked:1,configVersion:cfg.version,levels:cfg.levels.map(l=>({level_no:l.no,best_score:9.5,best_T_ms:1,attempts:1,passes:1,first_pass_at:1,last_played_at:1,failStreak:0}))};
let checked=0;
for(const locale of locales){
 const T=hocHanhText(locale),c=hocHanhContent[locale]!,missing:string[]=[];
 const check=(where:string,s:string|null|undefined)=>{checked++;if(s&&vietnamese(s))missing.push(`${where}: ${s}`);};
 for(const vi of new Set(cfg.levels.map(l=>l.title)))assert.ok(TITLE_ID[vi]&&c.title[TITLE_ID[vi]],`${locale}: thiếu loại màn "${vi}"`);
 for(const vi of new Set(cfg.levels.map(l=>l.stage)))assert.ok(STAGE_ID[vi]&&c.stage[STAGE_ID[vi]],`${locale}: thiếu cấp học "${vi}"`);
 for(const l of cfg.levels){
  assert.equal(GRADE_VI[l.grade-1],l.gradeLabel,`Bảng nhãn lớp lệch dữ liệu ở lớp ${l.grade}`);
  check(`màn ${l.no} tên`,T.name(l));check(`màn ${l.no} ví dụ`,T.example(l));check(`màn ${l.no} loại`,T.title(l.title));
  check(`màn ${l.no} lớp`,T.grade(l.grade,l.gradeLabel));check(`màn ${l.no} cấp`,T.stage(l.stage));check(`màn ${l.no} cấp ngắn`,T.stageShort(l.stage));
  if(!l.nac)continue;
  for(const seed of [1,2])for(const q of buildQuestions(l,seed)){check(`câu ${l.nac}`,t(q.text,undefined,locale));check(`nhãn câu ${l.nac}`,T.promptLabel(q.nacId,q.promptLabel));}
 }
 const seen=new Set<string>();
 const walk=(o:unknown,k:string,where:string)=>{if(typeof o==='string'){if(['idea','intro','label','why','promptLabel'].includes(k))check(`cách làm ${where}.${k}`,T.howto(o));}else if(Array.isArray(o))o.forEach(x=>walk(x,k,where));else if(o&&typeof o==='object')for(const [kk,v] of Object.entries(o))walk(v,kk,where);};
 for(const n of cfg.nac){check(`nấc ${n.id}`,T.nacName(n));const course=howtoCourse(n);assert.ok(course,`Không có bài cách làm cho ${n.id}`);if(seen.has(course.id))continue;seen.add(course.id);walk(course,'',course.id);}
 for(let g=1;g<=25;g++){const a=awardFor(g,cfg,progress,locale);for(const f of ['title','line','stamp','name','honor','rank','label'] as const)check(`giấy khen lớp ${g}.${f}`,a[f]);}
 for(const [key,values] of TEMPLATES)check(`câu mẫu "${key}"`,t(key,values,locale));
 assert.deepEqual(missing,[],`${locale}: còn ${missing.length} chữ tiếng Việt:\n${missing.slice(0,40).join('\n')}`);
}
console.log(JSON.stringify({status:'PASS',locales,checked}));

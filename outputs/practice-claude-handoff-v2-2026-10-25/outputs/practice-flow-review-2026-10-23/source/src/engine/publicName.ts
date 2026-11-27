/** Public names are free-form. Only clear racial slurs trigger content rejection. */
export const PUBLIC_NAME_ERROR='Tên có từ ngữ phân biệt chủng tộc. Chọn tên khác nhé.';
// Latin/Vietnamese word boundaries without lookbehind or Unicode-property regex APIs.
const boundary='a-z0-9\\u00c0-\\u024f\\u1e00-\\u1eff';
// Keep the list narrow: ambiguous words and ordinary profanity are intentionally allowed.
const racialSlurs=['nigger','nigga','chink','wetback','raghead'];
const letters:Record<string,string>={i:'[i1!]',e:'[e3]',a:'[a4]'};
const slurPatterns=racialSlurs.map(word=>new RegExp(`(?:^|[^${boundary}])${[...word].map(c=>letters[c]??c).join('[\\s._-]*')}(?![${boundary}])`,'u'));
// Match accented phrases, not accent-stripped Vietnamese: “mới đến” must stay valid.
const racialPhrases=/(?:^|[^a-z0-9\u00c0-\u024f\u1e00-\u1eff])(?:mọi[\s._-]+(?:da[\s._-]+)?đen|khỉ[\s._-]+da[\s._-]+đen|(?:bọn|lũ)[\s._-]+mọi)(?![a-z0-9\u00c0-\u024f\u1e00-\u1eff])/u;
export function objectionableName(value:string){
 const text=value.normalize('NFKC').toLowerCase().replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g,'');
 const latin=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 return racialPhrases.test(text)||slurPatterns.some(pattern=>pattern.test(latin));
}
function publicName(value:unknown,fallback='Người chơi'){
 // Remove layout/control characters without treating them as a content-policy violation.
 return String(value??'').replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,16)||fallback;
}
export function requirePublicName(value:unknown,fallback='Người chơi'){
 const name=publicName(value,fallback);
 if(objectionableName(name))throw Error(PUBLIC_NAME_ERROR);
 return name;
}
export function safePublicName(value:unknown){const name=publicName(value);return objectionableName(name)?'Người chơi':name;}

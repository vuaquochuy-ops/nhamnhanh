import english from './en.json';

export type Language = 'vi' | 'en';
export type LanguageChoice = Language;
export const validChoice = (v: unknown): v is LanguageChoice => v === 'vi' || v === 'en';
// Compatibility with the earlier, unreleased automatic-language preference.
export const normalizeChoice = (value: unknown): LanguageChoice | null => value === 'auto' ? 'vi' : validChoice(value) ? value : null;
export const normalizeCopy = (s: string) => s.replace(/\s+/g, ' ').trim();
const catalog = english as Record<string, string>;
const uppercaseCopy = new Map(Object.entries(catalog).map(([key,value])=>[key.toLocaleUpperCase('vi-VN'),value.toLocaleUpperCase('en-US')]));
let language: Language = 'vi';
export const getLanguage = () => language;
export const setTranslationLanguage = (value: Language) => { language = value; cache.clear(); };
export const localeTag = () => language === 'vi' ? 'vi-VN' : 'en-US';
const single:Record<string,string>={questions:'question',games:'game',seconds:'second',minutes:'minute',players:'player',hearts:'heart',points:'point',matches:'match',times:'time',runs:'run',brains:'brain','penalty questions':'penalty question','first places':'first place'};
export function singularUnit(text:string){return text.replace(/^(\s*)(penalty questions|first places|questions|games|seconds|minutes|players|hearts|points|matches|times|runs|brains)\b/,(_,space,unit)=>space+single[unit]);}
function interpolate(text:string,values:Record<string,string|number>,locale:Language){
  // A tier label is not the quantity of the following unit (e.g. Tier 1 players).
  if(locale==='en')text=text.replace(/\{(\w+)\} (penalty questions|first places|questions|games|seconds|minutes|players|hearts|points|matches|times|runs|brains)\b/g,(all,name,unit,offset)=>text.slice(Math.max(0,offset-5),offset)==='Tier '?all:String(values[name])==='1'?`{${name}} ${single[unit]}`:all);
  return text.replace(/\{(\w+)\}/g,(all,name)=>values[name]===undefined?all:String(values[name]));
}
// Hai ô này là copy lỗi/nhãn trường từ server, không phải tên hoặc nội dung người chơi.
const localizedSlots:Record<string,string[]>={
  'Bạn là người đầu tiên ở {0}.':['0'],
  'Chưa ai ở {0} hơn bạn.':['0'],
  '{0}/{1} người chơi {2} hơn bạn.':['2'],
  'Bạn hơn {0}/{1} người chơi {2}.':['2'],
  'Bạn kém hơn {0}% người chơi {1}.':['1'],
  'Bạn hơn {0}% người chơi {1}.':['1'],
  'Chưa được xếp hạng: {0}. Nhật ký vẫn giữ trên máy.':['0'],
  '{0} chưa đúng định dạng.':['0'],
};
function copyValues(key:string,values:Record<string,string|number>,locale:Language){
  if(!localizedSlots[key])return values;
  const result={...values};for(const name of localizedSlots[key])if(result[name]!==undefined)result[name]=t(String(result[name]),undefined,locale);return result;
}
const cache = new Map<string, string>();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Chỉ dịch copy đã đóng gói. Các giá trị nội suy (tên, email, mã phòng…) được giữ nguyên.
const patterns = Object.entries(catalog).filter(([key]) => /\{\w+\}/.test(key)).map(([key, value]) => {
  const names: string[] = [], seen = new Map<string, number>();
  let start = 0, expression = '^';
  for (const part of key.matchAll(/\{(\w+)\}/g)) {
    expression += escape(key.slice(start, part.index));
    const previous = seen.get(part[1]);
    if (previous) expression += `\\${previous}`;
    else { names.push(part[1]); seen.set(part[1], names.length); expression += '(.+?)'; }
    start = part.index! + part[0].length;
  }
  expression += escape(key.slice(start)) + '$';
  return { key, value, names, prefix:key.slice(0,key.indexOf('{')),suffix:key.slice(key.lastIndexOf('}')+1),regex: new RegExp(expression), weight: key.replace(/\{\w+\}/g, '').length };
}).sort((a,b) => b.weight-a.weight);

export function t(source: string, values?: Record<string, string | number>, locale: Language = language): string {
  if(locale==='vi')return values?interpolate(source,values,locale):source;
  const key = normalizeCopy(source);
  if (!key) return source;
  let result: string | undefined = catalog[key];
  if(result === undefined && key === key.toLocaleUpperCase('vi-VN')) result = uppercaseCopy.get(key);
  if (result === undefined) {
    result = cache.get(key);
    if (result === undefined) {
      result = key;
      // Số/phép tính không đi qua dò mẫu; việc gõ không phải trả chi phí dịch toàn catalog.
      if (/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(key) || /\bsai\b/.test(key)) for (const p of patterns) {
        if(p.prefix&&!key.startsWith(p.prefix)||p.suffix&&!key.endsWith(p.suffix))continue;
        const match = p.regex.exec(key);
        if (match) { result = interpolate(p.value,copyValues(p.key,Object.fromEntries(p.names.map((name,i)=>[name,match[i+1]])),locale),locale); break; }
      }
      if (cache.size >= 1200) cache.clear();
      cache.set(key, result);
    }
  }
  if (values) result = interpolate(result,copyValues(key,values,locale),locale);
  if(result===key&&!values)return source;
  return (source.match(/^\s+/)?.[0] ?? '') + result + (source.match(/\s+$/)?.[0] ?? '');
}

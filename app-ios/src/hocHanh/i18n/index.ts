import {t} from '../../i18n/core';
import type {Language as Locale} from '../../i18n/core';
import {hocHanhContent} from '../../i18n/content';
import {practiceText} from '../../training/localized/text';
import type {Level,Nac} from '../types';
/** Mã ổn định cho các loại màn và cấp học (dữ liệu gốc chỉ có chữ tiếng Việt). */
export const TITLE_ID:Record<string,string>={'Thành thạo':'thanh_thao','Tốc độ':'toc_do','Kiểm tra giữa kỳ':'kiem_tra_giua_ky','Kiểm tra cuối kỳ':'kiem_tra_cuoi_ky','Thi chuyển cấp':'thi_chuyen_cap','Thi tốt nghiệp':'thi_tot_nghiep','Bảo vệ':'bao_ve'};
export const STAGE_ID:Record<string,string>={'Tiểu học':'tieu_hoc','THCS':'thcs','THPT':'thpt','Đại học':'dai_hoc','Sau đại học':'sau_dai_hoc','Học hàm':'hoc_ham','Thiên tài':'thien_tai'};
const SHORT_VI:Record<string,string>={'Sau đại học':'Sau ĐH'};
/** Nhãn lớp gốc theo số lớp 1–25 (ô Home chỉ lưu nhãn). */
export const GRADE_VI=['Lớp 1','Lớp 2','Lớp 3','Lớp 4','Lớp 5','Lớp 6','Lớp 7','Lớp 8','Lớp 9','Lớp 10','Lớp 11','Lớp 12','Đại học năm 1','Đại học năm 2','Đại học năm 3','Đại học năm 4','Thạc sĩ năm 1','Thạc sĩ năm 2','Nghiên cứu sinh năm 1','Nghiên cứu sinh năm 2','Nghiên cứu sinh năm 3','Tiến sĩ','Phó giáo sư','Giáo sư','Thiên tài'];
/** Chữ hiển thị của dữ liệu Học Hành theo ngôn ngữ; tiếng Việt trả nguyên dữ liệu. Logic (so sánh, chỉ số) luôn dùng dữ liệu gốc. */
export function hocHanhText(locale:Locale){
 const c=locale==='vi'?undefined:hocHanhContent[locale];
 const nacText=(id:string|undefined,field:'name'|'example'|'promptLabel')=>id?c?.nac[id]?.[field]:undefined;
 return {
  title:(vi:string)=>c?.title[TITLE_ID[vi]]??vi,
  stage:(vi:string)=>c?.stage[STAGE_ID[vi]]??vi,
  stageShort:(vi:string)=>c?(c.stageShort?.[STAGE_ID[vi]]??c.stage[STAGE_ID[vi]]??vi):SHORT_VI[vi]??vi,
  grade:(grade:number,vi:string)=>c?.grade[String(grade)]??vi,
  gradeLabel:(vi:string)=>{const i=GRADE_VI.indexOf(vi);return i<0?vi:c?.grade[String(i+1)]??vi;},
  name:(l:Pick<Level,'no'|'nac'|'name'>)=>(l.nac?nacText(l.nac,'name'):c?.level[String(l.no)]?.name)??l.name,
  example:(l:Pick<Level,'nac'|'example'>)=>nacText(l.nac,'example')??l.example,
  nacName:(n:Pick<Nac,'id'|'name'>)=>nacText(n.id,'name')??n.name,
  promptLabel:(nacId:string|undefined,vi:string|null|undefined)=>vi?nacText(nacId,'promptLabel')??t(vi,undefined,locale):vi,
  /** Hướng dẫn: bộ chữ Học Hành, rồi bộ dịch Luyện tập (cùng thư viện bài), rồi bộ dịch chung. */
  howto:(vi:string)=>{if(!c||!vi)return vi;const own=c.howto[vi];if(own)return own;const p=practiceText(vi,locale);return p!==vi?p:t(vi,undefined,locale);},
 };
}

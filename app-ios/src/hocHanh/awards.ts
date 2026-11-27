import type {Config,Progress} from './types';
import type {Language as Locale} from '../i18n/core';
import {t} from '../i18n/core';
import {hocHanhText} from './i18n';
/** Chữ trên giấy khen theo ngôn ngữ: câu đầy đủ có chỗ trống ({0}), không ghép mảnh. */
export function awardFor(grade:number,config:Config,progress:Progress,locale:Locale='vi'){
 const L=(vi:string,v?:Record<string,string>)=>t(vi,v,locale);
 const levels=config.levels.filter(l=>l.grade===grade),label=hocHanhText(locale).grade(grade,levels[0].gradeLabel),scores=levels.map(l=>progress.levels.find(p=>p.level_no===l.no)?.best_score??0),average=scores.reduce((a,b)=>a+b,0)/scores.length,rankVi=average>=9.5?'Xuất sắc':average>=9?'Giỏi':'Khá',rank=L(rankVi);
 let type='khen',title=L('GIẤY KHEN'),line=L('đã hoàn thành {0}',{0:label}),stamp=L(grade<=12?'LÊN LỚP':'LÊN NĂM'),name=L('Giấy khen {0}',{0:label});
 if(grade===5){type='cn';title=L('GIẤY CHỨNG NHẬN');line=L('đã hoàn thành chương trình Tiểu học');stamp=L('TỐT NGHIỆP');name=L('Giấy chứng nhận hoàn thành Tiểu học');}
 if(grade===9||grade===12){type='tn';title=L('BẰNG TỐT NGHIỆP');line=L(grade===9?'Trung học cơ sở':'Trung học phổ thông');stamp=L('TỐT NGHIỆP');name=L(grade===9?'Bằng tốt nghiệp THCS':'Bằng tốt nghiệp THPT');}
 if([16,18,22].includes(grade)){type='bang';const degree=grade===16?'Cử nhân':grade===18?'Thạc sĩ':'Tiến sĩ';title=L('BẰNG '+degree.toLocaleUpperCase('vi'));line=L(degree+' Nhẩm học');stamp=L(grade===16?'TỐT NGHIỆP':'BẢO VỆ XONG');name=L('Bằng '+degree.toLocaleLowerCase('vi'));}
 if(grade===23||grade===24){type='qd';title=L('QUYẾT ĐỊNH CÔNG NHẬN');line=L('chức danh {0}',{0:label});stamp=L('CÔNG NHẬN');name=L('Chức danh {0}',{0:label});}
 if(grade===25){type='tt';title=L('VINH DANH');line=L('đã chinh phục Thiên tài');stamp=L('PHÁ ĐẢO');name=L('Danh hiệu Thiên tài');}
 const prefix=grade<=12?'Học sinh':grade<=16?'Sinh viên':grade<=18?'Học viên':'Nghiên cứu sinh';
 return {type,title,line,stamp,name,average,rank,honor:grade===25?L('Thiên tài Nhẩm Nhanh'):['khen','cn'].includes(type)?L(prefix+' '+rankVi):L('Xếp loại {0}',{0:rank}),completed:scores.every(s=>s>=8),label,count:levels.length};
}

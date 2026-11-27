export const REVIEWED_IDS=['C1','C3','C4','C5a','C7','C9','C11','C12-chain','C14','M1','M2','M3','M4','M4a','M5-25','M5-5','M6','M7','M8','M9','M10','M11','M12','D1','D2','D3','D4','D4a','D5','D6','D7','S1','S3','S5','SQ13-19','SQ20-29','SQ30-39','SQ40-50','S9-square','ROOT6-12','ROOT13-19','ROOT20-25','ROOT26-35','ROOT36-50','S9-root','X1','X3','X4','X5a-add','X5a-sub','X6-add','X6-sub','X7','X8-square-root','X8-root-square','X9','T1-times25-root','T1-square-product'];
export const usesReviewedLayout=id=>REVIEWED_IDS.includes(id);
export function reviewedIntro(id,q){
 if(id==='M4')return '11 = 10 + 1. Lấy 10 lần số ban đầu, rồi thêm một lần chính số đó.';
 if(['M3','M4a','M6'].includes(id))return 'Tách số hai chữ số thành chục và đơn vị. Bước 1 nhân phần chục, bước 2 nhân phần đơn vị, rồi cộng hai kết quả.';
 if(id==='M7')return 'Tách thừa số thứ hai thành chục và đơn vị. Bước 1 nhân phần chục với thừa số thứ nhất, bước 2 nhân phần đơn vị, rồi cộng hai kết quả.';
 if(id==='C12-chain')return `Làm hai bước: cộng ${q.nodes[0].args[1]} trước, rồi trừ ${q.nodes[1].args[1]}. Trong mỗi bước, tách số theo từng hàng.`;
 if(['M1','M2'].includes(id))return 'Thử thay số hàng và số cột. Nhìn tổng số ô bên cạnh để thấy phép nhân thay đổi.';
 if(['D1','D2'].includes(id)){const [a,b]=q.prompt.match(/\d+/g).map(Number);return `Có ${a} ô, mỗi nhóm có ${b} ô. Đếm số nhóm để hiểu phép chia.`;}
 if(id==='C1')return 'Giữ số lớn hơn. Nếu qua 10, lấy một phần của số còn lại để làm đầy 10, rồi cộng phần còn dư.';
 if(id==='S3')return 'Bắt đầu từ 2 và gấp đôi từng lần. Mỗi lần nhân 2 làm số mũ tăng thêm 1.';
 if(id==='S5')return 'Một khối lập phương có các tầng hình vuông bằng nhau. Tính số ô của một tầng, rồi nhân với số tầng.';
 if(id==='D3'){const [a,b]=q.prompt.match(/\d+/g).map(Number);return `Tìm số lớn nhất để ${b} nhân số đó không vượt ${a}. Lấy phần chia hết ra, phần còn lại là số dư.`;}
 return null;
}

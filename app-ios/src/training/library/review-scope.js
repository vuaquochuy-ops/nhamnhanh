export const REVIEWED_IDS=['C1','C3','C4','C5a','C7','C9','C11','C12-chain','C14','M1','M2','M3','M4','M4a','M5-25','M5-5','M6','M7','M8','M9','M10','M11','M12','D1','D2','D3','D4','D4a','D5','D6','D7','S1','S3','S5','SQ13-19','SQ20-29','SQ30-39','SQ40-50','S9-square','ROOT6-12','ROOT13-19','ROOT20-25','ROOT26-35','ROOT36-50','S9-root','X1','X3','X4','X5a-add','X5a-sub','X6-add','X6-sub','X7','X8-square-root','X8-root-square','X9','T1-times25-root','T1-square-product'];
export const usesReviewedLayout=id=>REVIEWED_IDS.includes(id);
export function reviewedIntro(id,q){
 if(id.startsWith('X5a'))return `Tính trong ngoặc trước, nhân kết quả vừa tìm, rồi ${id.endsWith('sub')?'trừ':'cộng'} phần cuối. Trong mỗi chặng, tách theo chục và đơn vị như các bài đã luyện.`;
 if(id==='T1-times25-root')return 'Có hai cụm độc lập. Nhân 25 bằng chia 4 rồi nhân 100; chia 4 là hai lần chia đôi. Tìm căn bằng cạnh × cạnh, rồi cộng hai kết quả.';
 if(id==='T1-square-product')return 'Tính bình phương bằng bốn mảnh diện tích. Tính tích còn lại theo chục và đơn vị, rồi lấy kết quả bình phương trừ tích. Hai cụm có thể làm theo thứ tự nào cũng được.';
 if(['SQ13-19','SQ20-29','SQ30-39','SQ40-50','S9-square'].includes(id))return 'Tách mỗi cạnh theo mốc chục. Tính ô vuông mốc, hai dải chữ nhật bằng nhau và ô góc; cộng đủ bốn mảnh.';
 if(id==='M8'){const [a,b]=q.prompt.match(/\d+/g).map(Number),gap=Math.abs(100-b);return `${b} là 100 ${b<100?'bớt':'thêm'} ${gap}. Tính 100 lần ${a}, rồi ${b<100?'bớt':'thêm'} ${gap} lần ${a}.`;}
 if(id==='M9')return 'Tách số ba chữ số thành trăm, chục và đơn vị. Nhân từng phần, rồi cộng các kết quả.';
 if(['M10','M11','M12'].includes(id))return 'Tách thừa số thứ hai thành chục và đơn vị. Nhân từng phần với số đầu, rồi cộng hai kết quả.';
 if(id==='M4')return '11 = 10 + 1. Lấy 10 lần số ban đầu, rồi thêm một lần chính số đó.';
 if(['M3','M4a','M6'].includes(id))return 'Tách số hai chữ số thành chục và đơn vị. Bước 1 nhân phần chục, bước 2 nhân phần đơn vị, rồi cộng hai kết quả.';
 if(id==='M7')return 'Tách thừa số thứ hai thành chục và đơn vị. Bước 1 nhân phần chục với thừa số thứ nhất, bước 2 nhân phần đơn vị, rồi cộng hai kết quả.';
 if(id==='C12-chain')return `Làm hai bước: cộng ${q.nodes[0].args[1]} trước, rồi trừ ${q.nodes[1].args[1]}. Trong mỗi bước, tách số theo từng hàng.`;
 if(['M1','M2'].includes(id))return 'Thử thay số hàng và số cột. Nhìn tổng số ô bên cạnh để thấy phép nhân thay đổi.';
 if(['D1','D2'].includes(id)){const [a,b]=q.prompt.match(/\d+/g).map(Number);return `Có ${a} ô, chia đều thành ${b} cụm. Mỗi cụm có bao nhiêu ô?`;}
 if(id==='C1')return 'Giữ số lớn hơn. Nếu qua 10, lấy một phần của số còn lại để làm đầy 10, rồi cộng phần còn dư.';
 if(id==='S3')return 'Bắt đầu từ 2 và gấp đôi từng lần. Mỗi lần nhân 2 làm số mũ tăng thêm 1.';
 if(id==='S1')return 'Bình phương là nhân một số với chính nó. Thử đổi cạnh: số hàng và số ô mỗi hàng luôn bằng nhau.';
 if(id==='S5'){const a=Number(q.prompt.match(/\d+/)[0]);return `${a}³ = ${a} × ${a} × ${a}. Tính một tầng hình vuông trước, rồi nhân với ${a} tầng bằng nhau.`;}
 if(['D4','D4a','D5','D6','D7'].includes(id))return 'Thử các bội tròn gần tổng. Chọn một bội không vượt tổng. Nếu bằng tổng, đã có thương; nếu nhỏ hơn, chia phần còn lại rồi cộng hai phần thương.';
 if(id==='D3'){const {a,b}=q.config;return `Tìm bội lớn nhất của ${b} không vượt ${a}. Trừ phần chia hết ấy khỏi ${a}, phần còn lại là số dư.`;}
 return null;
}

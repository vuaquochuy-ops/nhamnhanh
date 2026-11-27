import {SKILLS} from '../../src/engine/skills';
import type {CatalogItem,Stage} from '../../src/training/types';

export interface ExtendedStage {id:string;title:string;method:string;types:string[]}
const stage=(id:string,title:string,method:string,types:string[]):ExtendedStage=>({id,title,method,types});
const split='Tách theo giá trị hàng, tính từng phần rồi ghép kết quả. Giữ kết quả trung gian khi có nhớ.';
const divide='Tìm một bội tròn chục của số chia, trừ phần đã chia rồi chia phần còn lại; cộng hai phần thương.';
const square='Tách số thành chục và đơn vị. Bình phương bằng số đó nhân chính nó; cộng hai tích phần đúng giá trị hàng.';
const root='Tìm số không âm mà bình phương bằng số dưới dấu căn; dùng các bình phương đã biết để kiểm tra.';
/** Authored against skills.ts. A type is a meaningful partition, never a seed. */
export const EXTENDED_STAGES:Record<string,ExtendedStage[]>={
 C9a:[stage('A','Nhớ đơn vị làm qua trăm',split,['A1','A2']),stage('B','Nhớ cả đơn vị và hàng chục',split,['B1','B2'])],
 C10:[stage('A','Cộng ba chữ số, kết quả dưới nghìn',split,['A1','A2']),stage('B','Cộng qua một nghìn',split,['B1'])],
 C11:[stage('A','Mượn ở hàng đơn vị',split,['A1']),stage('B','Mượn qua hàng trăm',split,['B1','B2'])],
 C12:[stage('A','Cộng số bốn chữ số với ba chữ số',split,['A1','A2']),stage('B','Cộng rồi trừ trong chuỗi ba số','Cộng hai số đầu, giữ tổng rồi trừ số cuối.',['B1','B2'])],
 C13:[stage('A','Cộng hai số bốn chữ số',split,['A1','A2']),stage('B','Kết quả qua mười nghìn',split,['B1'])],
 C14:[stage('A','Trừ bốn chữ số, không mượn tiếp ở chục',split,['A1']),stage('B','Trừ có mượn qua nhiều hàng',split,['B1','B2'])],
 M7:[stage('A','Nhân các số 12–19, tổng đơn vị nhỏ','Lấy 100, thêm mười lần tổng hai đơn vị, rồi thêm tích hai đơn vị.',['A1','A2']),stage('B','Nhân các số 12–19, tổng đơn vị lớn','Vẫn giữ ba phần: 100, mười lần tổng đơn vị và tích đơn vị; cộng thay vì ghép chữ số.',['B1','B2'])],
 M8:[stage('A','Hai số cùng phía của 100','Dùng 100 làm mốc, cộng hoặc trừ các phần chênh lệch rồi ghép tích nhỏ.',['A1','A2']),stage('B','Một số dưới và một số trên 100','Nhân phần mốc 100 rồi trừ tích hai phần chênh lệch.',['B1'])],
 M9:[stage('A','Nhân ba chữ số, đơn vị chưa cần nhớ',split,['A1','A2']),stage('B','Nhân ba chữ số có nhớ từ đơn vị',split,['B1','B2'])],
 M10:[stage('A','Nhân hai chữ số bằng hai tích phần','Tách thừa số thứ hai thành chục và đơn vị, nhân riêng rồi cộng.',['A1','A2'])],
 M11:[stage('A','Nhân hai số lớn có hai chữ số','Tách thừa số thứ hai thành chục và đơn vị; không ghép hai tích như chuỗi chữ số.',['A1','A2'])],
 M12:[stage('A','Ba chữ số nhỏ nhân hai chữ số',split,['A1','A2']),stage('B','Ba chữ số lớn nhân hai chữ số',split,['B1','B2'])],
 D3:[stage('A','Tìm số dư khi chia cho 3–5','Tìm bội lớn nhất của số chia không vượt số bị chia, rồi lấy phần còn lại.',['A1','A2']),stage('B','Tìm số dư khi chia cho 6–9','Số dư bằng số bị chia trừ bội vừa tìm; luôn nhỏ hơn số chia.',['B1','B2'])],
 D4:[stage('A','Chia được thương 13–19',divide,['A1','A2']),stage('B','Chia được thương 21–29',divide,['B1','B2'])],
 D4a:[stage('A','Chia được thương 31–49',divide,['A1','A2']),stage('B','Chia được thương 51–79',divide,['B1','B2'])],
 D5:[stage('A','Chia ba chữ số, thương hai chữ số',divide,['A1','A2']),stage('B','Chia ba chữ số, thương ba chữ số',divide,['B1','B2'])],
 D6:[stage('A','Chia cho số 11–19',divide,['A1','A2']),stage('B','Chia cho số 20–29',divide,['B1','B2'])],
 D7:[stage('A','Chia bốn chữ số, thương dưới 50',divide,['A1','A2']),stage('B','Chia bốn chữ số, thương từ 50',divide,['B1','B2'])],
 P4:[stage('A','Tính 5%','5% là một phần hai mươi: chia số ban đầu cho 20.',['A1','A2']),stage('B','Tính 15%','Tìm 5% bằng cách chia 20, rồi nhân 3.',['B1','B2'])],
 P5:[stage('A','Tỷ lệ từ 15% đến 45%','Tìm 5% bằng cách chia 20. Tỷ lệ cần tìm có bao nhiêu phần 5% thì nhân bấy nhiêu.',['A1','A2']),stage('B','Tỷ lệ từ 50% đến 95%','Giữ phần 5% đã tính, nhân số phần cần lấy; có thể đối chiếu với 100%.',['B1','B2'])],
 P6:[stage('A','Tăng một tỷ lệ phần trăm','Tính phần tăng, rồi cộng vào số ban đầu.',['A1','A2']),stage('B','Giảm một tỷ lệ phần trăm','Tính phần giảm, rồi trừ khỏi số ban đầu.',['B1','B2'])],
 P7:[stage('A','Tìm số gốc từ một phần đơn giản','Đổi tỷ lệ sang phân số; chia phần đã cho theo tử, rồi nhân mẫu để tìm toàn bộ.',['A10','A20','A25','A50']),stage('B','Tìm số gốc từ 40%, 60%, 75%','40%=2/5, 60%=3/5, 75%=3/4: chia tử rồi nhân mẫu.',['B40','B60','B75'])],
 S3:[stage('A','Lũy thừa 2⁷ đến 2¹¹','Bắt đầu từ 2⁶=64, mỗi lần tăng số mũ thì gấp đôi kết quả. Giữ số mũ và kết quả sau mỗi lần.',['A1','B1'])],
 S4:[stage('A','Bình phương 13–19',square,['A1']),stage('B','Bình phương 20–25',square,['B1'])],
 S5:[stage('A','Lập phương 3–5','n³=n²×n: tìm bình phương rồi nhân thêm n, không nhân n với 3.',['A1']),stage('B','Lập phương 6–10','Giữ bình phương vừa tính, nhân tiếp với chính số đó.',['B1'])],
 S6:[stage('A','Căn của các bình phương 13–19',root,['A1']),stage('B','Căn của các bình phương 20–25',root,['B1'])],
 S7:[stage('A','Bình phương 26–39',square,['A1']),stage('B','Bình phương 40–50',square,['B1'])],
 S8:[stage('A','Căn của các bình phương 26–39',root,['A1']),stage('B','Căn của các bình phương 40–50',root,['B1'])],
 S9:[stage('square-A','Bình phương 51–74',square,['A1']),stage('square-B','Bình phương 75–99',square,['A2']),stage('root-A','Căn của các bình phương 51–74',root,['B1']),stage('root-B','Căn của các bình phương 75–99',root,['B2'])],
 X4:[stage('A','Tìm thừa số trong phép nhân, số thiếu 12–19','Lấy tích chia thừa số đã biết; vẫn phải tự chọn phép chia từ đề tìm ẩn.',['A1','A2']),stage('B','Tìm thừa số, số thiếu 20–29','Lấy tích chia thừa số đã biết. '+divide,['B1','B2'])],
 X5a:[stage('A','Ngoặc chưa nhớ, rồi nhân và cộng/trừ','Ngoặc trước, nhân tiếp, cuối cùng mới cộng hoặc trừ số ngoài ngoặc.',['A1','A2']),stage('B','Ngoặc có nhớ, rồi nhân và cộng/trừ','Giữ kết quả từng tầng; không cộng số cuối trước khi nhân.',['B1','B2'])],
 X6:[stage('A','Nhân và chia trước, rồi cộng','Tính riêng tích và thương, giữ cả hai rồi cộng.',['A1','A2']),stage('B','Nhân và chia trước, rồi trừ','Tính riêng tích và thương, rồi lấy tích trừ thương.',['B1','B2'])],
 X7:[stage('A','Nhận ra hiệu hai bình phương','Hai số cách đều một số tròn chục: tích bằng bình phương số ở giữa trừ bình phương độ lệch.',['A1','A2'])],
 X8:[stage('A','Bình phương trừ căn','Tính bình phương và căn riêng rồi trừ, không gộp số dưới dấu căn với số ngoài.',['A1','A2']),stage('B','Căn cộng bình phương rồi trừ','Tính căn và bình phương trước, cộng hai kết quả rồi trừ số cuối.',['B1','B2'])],
 X9:[stage('A','Căn trong ngoặc rồi nhân một chữ số','Lấy căn, cộng trong ngoặc rồi nhân.',['A1','A2']),stage('B','Căn trong ngoặc rồi nhân hai chữ số','Giữ kết quả ngoặc; tách phép nhân hai chữ số thành hai tích phần.',['B1','B2'])],
 T1:[stage('A','Nhân 25 rồi cộng căn lớn','Chia 4 rồi nhân 100, tính căn riêng, sau đó cộng.',['A1','A2']),stage('B','Bình phương trừ một tích','Tính bình phương và tích riêng, rồi trừ; giữ kết quả trung gian của cả hai nhánh.',['B1','B2'])],
};

export function extendedItem(id:string,examples:Record<string,{q:string;a:number}>):CatalogItem {
 const skill=SKILLS.find(s=>s.id===id)!;
 const stages:Stage[]=EXTENDED_STAGES[id].map(st=>({...st,kind:'distinct_types',example:examples[st.types[0]]}));
 const ids=stages.flatMap(st=>st.types);
 return {id,title:skill.name,group:({C:'Cộng & trừ',M:'Nhân',D:'Chia',P:'% & phân số',S:'Dạng khác',X:'Dạng khác',T:'Dạng khác'} as const)[skill.track],
  example:stages[0].example,stages,benchmark:null,benchmarks:[],
  speedBlueprint:Array.from({length:8},(_,i)=>[ids[i%ids.length]]),
  speedUnavailable:'Chưa có benchmark Nước Rút cùng phạm vi. Có thể chọn mục tiêu tốc độ Cháy Não.'};
}
